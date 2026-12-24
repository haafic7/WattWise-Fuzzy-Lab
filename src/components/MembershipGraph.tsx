import React, { useMemo, useState } from 'react';
import {
  evaluateMembership,
  formatMFParams,
  FUZZY_COLORS,
  FuzzyLabel,
  MembershipDegrees,
  VariableConfig,
} from '../utils/fuzzyLogic';

interface MembershipGraphProps {
  variable: VariableConfig;
  currentValue: number;
  degrees: MembershipDegrees;
  markerLabel?: string;
  embedded?: boolean;
}

const LABELS: FuzzyLabel[] = ['Low', 'Medium', 'High'];

const LABEL_TEXT_FILL: Record<FuzzyLabel, string> = {
  Low: 'fill-blue-700 dark:fill-blue-300',
  Medium: 'fill-amber-700 dark:fill-amber-300',
  High: 'fill-emerald-700 dark:fill-emerald-300',
};

interface ResolvedLabelItem {
  label: FuzzyLabel;
  deg: number;
  dotY: number;
  labelY: number;
}

function resolveVerticalCollisions(
  items: Array<{ label: FuzzyLabel; deg: number; dotY: number }>,
  minY: number,
  maxY: number,
  minGap: number
): ResolvedLabelItem[] {
  if (items.length === 0) return [];
  const sorted: ResolvedLabelItem[] = [...items]
    .sort((a, b) => a.dotY - b.dotY)
    .map((item) => ({ ...item, labelY: item.dotY }));

  // Symmetric nudge for close pairs
  for (let pass = 0; pass < 3; pass++) {
    for (let i = 0; i < sorted.length - 1; i++) {
      const gap = sorted[i + 1].labelY - sorted[i].labelY;
      if (gap < minGap) {
        const push = (minGap - gap) / 2;
        sorted[i].labelY -= push;
        sorted[i + 1].labelY += push;
      }
    }
    // Clamp inside bounds
    for (const item of sorted) {
      item.labelY = Math.max(minY, Math.min(maxY, item.labelY));
    }
  }

  // Forward pass to enforce strict separation
  for (let i = 1; i < sorted.length; i++) {
    if (sorted[i].labelY - sorted[i - 1].labelY < minGap) {
      sorted[i].labelY = sorted[i - 1].labelY + minGap;
    }
  }
  // Backward pass if pushed past bottom edge
  if (sorted[sorted.length - 1].labelY > maxY) {
    sorted[sorted.length - 1].labelY = maxY;
    for (let i = sorted.length - 2; i >= 0; i--) {
      if (sorted[i + 1].labelY - sorted[i].labelY < minGap) {
        sorted[i].labelY = Math.max(minY, sorted[i + 1].labelY - minGap);
      }
    }
  }

  return sorted;
}

export const MembershipGraph: React.FC<MembershipGraphProps> = ({
  variable,
  currentValue,
  degrees,
  markerLabel,
  embedded = false,
}) => {
  const [hoverX, setHoverX] = useState<number | null>(null);

  const width = 520;
  const height = embedded ? 236 : 278;
  const pad = { top: embedded ? 18 : 24, right: 20, bottom: embedded ? 44 : 48, left: 62 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const toSvgX = (val: number) =>
    pad.left + ((val - variable.min) / (variable.max - variable.min)) * plotW;
  const toSvgY = (deg: number) => pad.top + (1 - deg) * plotH;

  // Generate smooth polyline points and closed area paths for each fuzzy set
  const { paths, overlapLowMedPath, overlapMedHighPath } = useMemo(() => {
    const sampleCount = 200;
    const xs: number[] = [];
    for (let i = 0; i <= sampleCount; i++) {
      xs.push(variable.min + (i / sampleCount) * (variable.max - variable.min));
    }

    const buildSetPaths = (label: FuzzyLabel) => {
      const def = variable.sets[label];
      const lineCoords = xs.map((x) => {
        const y = evaluateMembership(x, def);
        return `${toSvgX(x).toFixed(2)},${toSvgY(y).toFixed(2)}`;
      });
      const areaCoords = [
        `${toSvgX(variable.min).toFixed(2)},${toSvgY(0).toFixed(2)}`,
        ...lineCoords,
        `${toSvgX(variable.max).toFixed(2)},${toSvgY(0).toFixed(2)}`,
      ];
      return {
        line: `M ${lineCoords.join(' L ')}`,
        area: `M ${areaCoords.join(' L ')} Z`,
      };
    };

    const buildOverlapArea = (a: FuzzyLabel, b: FuzzyLabel) => {
      const coords = xs.map((x) => {
        const ya = evaluateMembership(x, variable.sets[a]);
        const yb = evaluateMembership(x, variable.sets[b]);
        const minY = Math.min(ya, yb);
        return `${toSvgX(x).toFixed(2)},${toSvgY(minY).toFixed(2)}`;
      });
      return `M ${toSvgX(variable.min).toFixed(2)},${toSvgY(0).toFixed(2)} L ${coords.join(' L ')} L ${toSvgX(variable.max).toFixed(2)},${toSvgY(0).toFixed(2)} Z`;
    };

    return {
      paths: {
        Low: buildSetPaths('Low'),
        Medium: buildSetPaths('Medium'),
        High: buildSetPaths('High'),
      },
      overlapLowMedPath: buildOverlapArea('Low', 'Medium'),
      overlapMedHighPath: buildOverlapArea('Medium', 'High'),
    };
  }, [variable]);

  const xTicks = useMemo(() => {
    const span = variable.max - variable.min;
    const count = span === 24 ? 6 : 5;
    const arr: number[] = [];
    for (let i = 0; i <= count; i++) {
      arr.push(variable.min + (i / count) * span);
    }
    return arr;
  }, [variable.min, variable.max]);

  const yTicks = [0, 0.25, 0.5, 0.75, 1];

  const handleMouseMove = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const scaleX = width / rect.width;
    const svgX = (e.clientX - rect.left) * scaleX;
    const clampedSvgX = Math.max(pad.left, Math.min(pad.left + plotW, svgX));
    const domainVal =
      variable.min + ((clampedSvgX - pad.left) / plotW) * (variable.max - variable.min);
    setHoverX(domainVal);
  };

  const isHovering = hoverX !== null;
  const activeX = isHovering ? hoverX : currentValue;
  const activeDegrees: MembershipDegrees = useMemo(() => {
    if (hoverX === null) return degrees;
    return {
      Low: evaluateMembership(hoverX, variable.sets.Low),
      Medium: evaluateMembership(hoverX, variable.sets.Medium),
      High: evaluateMembership(hoverX, variable.sets.High),
    };
  }, [hoverX, degrees, variable]);

  const activeSvgX = toSvgX(activeX);
  const flipDotLabelsLeft = activeSvgX > pad.left + plotW - 96;

  // Resolve vertical positions for active curves (μ > 0) so overlapping dots/axis tags stay readable
  const resolvedActiveLabels = useMemo(() => {
    const activeItems = LABELS.filter((label) => activeDegrees[label] > 0).map((label) => ({
      label,
      deg: activeDegrees[label],
      dotY: toSvgY(activeDegrees[label]),
    }));
    return resolveVerticalCollisions(activeItems, pad.top + 8, pad.top + plotH - 9, 18);
  }, [activeDegrees, pad.top, plotH]);

  const activeXText = isHovering
    ? hoverX.toFixed(variable.max <= 10 ? 1 : 0)
    : variable.id === 'saving'
      ? currentValue.toFixed(2)
      : String(currentValue);
  const xTagW = Math.max(30, activeXText.length * 7.2 + 12);
  const xTagCenterX = Math.min(
    Math.max(activeSvgX, pad.left + xTagW / 2),
    pad.left + plotW - xTagW / 2
  );

  const patternId = `overlap-hatch-${variable.id}`;

  return (
    <div
      className={
        embedded
          ? 'pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-col gap-3'
          : 'bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex flex-col gap-4'
      }
    >
      {!embedded ? (
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              {variable.name}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Range: {variable.min}–{variable.max} {variable.unit}
            </p>
          </div>
          <div className="text-right font-mono tabular-nums">
            <div className="text-xs text-slate-500 dark:text-slate-400">
              {isHovering ? 'Inspecting' : markerLabel || 'Current'}
            </div>
            <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              {activeXText} {variable.unit}
            </div>
          </div>
        </div>
      ) : (
        <div className="flex items-center justify-between gap-2 text-[11px]">
          <span className="font-medium text-slate-500 dark:text-slate-400">
            Membership degree (μ)
          </span>
          <span className="font-mono tabular-nums text-slate-600 dark:text-slate-300">
            {isHovering ? `Inspect: ${activeXText} ${variable.unit}` : 'Hover curve to probe'}
          </span>
        </div>
      )}

      {/* SVG Graph */}
      <div className="w-full overflow-hidden">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto select-none cursor-crosshair"
          onMouseMove={handleMouseMove}
          onMouseLeave={() => setHoverX(null)}
          role="img"
          aria-label={`${variable.name} membership function graph`}
        >
          <defs>
            <pattern
              id={patternId}
              width="6"
              height="6"
              patternTransform="rotate(45 0 0)"
              patternUnits="userSpaceOnUse"
            >
              <line
                x1="0"
                y1="0"
                x2="0"
                y2="6"
                stroke="#475569"
                strokeWidth="1.2"
                strokeOpacity="0.24"
              />
            </pattern>
          </defs>

          {/* Horizontal Grid Lines & Static Y-Axis Ticks */}
          {yTicks.map((tick) => {
            const y = toSvgY(tick);
            const obscuredByActive = resolvedActiveLabels.some(
              (item) => Math.abs(item.labelY - y) < 11
            );
            return (
              <g key={tick}>
                <line
                  x1={pad.left}
                  y1={y}
                  x2={pad.left + plotW}
                  y2={y}
                  className="stroke-slate-200 dark:stroke-slate-800"
                  strokeDasharray={tick === 0 ? undefined : '3 3'}
                  strokeWidth="1"
                />
                <text
                  x={pad.left - 8}
                  y={y + 4}
                  textAnchor="end"
                  className={`fill-slate-500 dark:fill-slate-400 font-mono text-[10.5px] transition-opacity ${
                    obscuredByActive ? 'opacity-0' : 'opacity-100'
                  }`}
                >
                  {tick.toFixed(2).replace(/\.00$/, '.0')}
                </text>
              </g>
            );
          })}

          {/* Vertical Grid Lines & Static X-Axis Ticks */}
          {xTicks.map((tick) => {
            const x = toSvgX(tick);
            const obscuredByActive = Math.abs(x - xTagCenterX) < xTagW * 0.55 + 10;
            return (
              <g key={tick}>
                <line
                  x1={x}
                  y1={pad.top}
                  x2={x}
                  y2={pad.top + plotH}
                  className="stroke-slate-100 dark:stroke-slate-800/70"
                  strokeWidth="1"
                />
                <text
                  x={x}
                  y={pad.top + plotH + 17}
                  textAnchor="middle"
                  className={`fill-slate-600 dark:fill-slate-400 font-mono text-[10.5px] transition-opacity ${
                    obscuredByActive ? 'opacity-0' : 'opacity-100'
                  }`}
                >
                  {Number.isInteger(tick) ? tick : tick.toFixed(1)}
                </text>
              </g>
            );
          })}

          {/* Axis Labels */}
          <text
            x={pad.left + plotW / 2}
            y={height - 6}
            textAnchor="middle"
            className="fill-slate-500 dark:fill-slate-400 text-[11px] font-medium"
          >
            {variable.name} ({variable.unit})
          </text>
          <text
            x={13}
            y={pad.top + plotH / 2}
            textAnchor="middle"
            transform={`rotate(-90 13 ${pad.top + plotH / 2})`}
            className="fill-slate-500 dark:fill-slate-400 text-[11px] font-medium"
          >
            Membership Degree (μ)
          </text>

          {/* Translucent Set Areas */}
          {LABELS.map((label) => (
            <path key={`area-${label}`} d={paths[label].area} fill={FUZZY_COLORS[label].fill} />
          ))}

          {/* Overlapping Regions Highlight */}
          <path d={overlapLowMedPath} fill={`url(#${patternId})`} />
          <path d={overlapMedHighPath} fill={`url(#${patternId})`} />

          {/* Crisp Membership Function Curves */}
          {LABELS.map((label) => (
            <path
              key={`line-${label}`}
              d={paths[label].line}
              fill="none"
              stroke={FUZZY_COLORS[label].stroke}
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
          ))}

          {/* Axes Border */}
          <line
            x1={pad.left}
            y1={pad.top}
            x2={pad.left}
            y2={pad.top + plotH}
            stroke="#94A3B8"
            strokeWidth="1.2"
          />
          <line
            x1={pad.left}
            y1={pad.top + plotH}
            x2={pad.left + plotW}
            y2={pad.top + plotH}
            stroke="#94A3B8"
            strokeWidth="1.2"
          />

          {/* Current / Hover Indicator Vertical Line */}
          <line
            x1={activeSvgX}
            y1={pad.top}
            x2={activeSvgX}
            y2={pad.top + plotH}
            className={
              isHovering
                ? 'stroke-slate-600 dark:stroke-slate-300'
                : 'stroke-slate-900 dark:stroke-slate-100'
            }
            strokeWidth="1.75"
            strokeDasharray="4 3"
          />

          {/* Horizontal Projection Lines & Intersection Dots */}
          {LABELS.map((label) => {
            const deg = activeDegrees[label];
            const cy = toSvgY(deg);
            return (
              <g key={`dot-${label}`}>
                {deg > 0 && (
                  <line
                    x1={pad.left}
                    y1={cy}
                    x2={activeSvgX}
                    y2={cy}
                    stroke={FUZZY_COLORS[label].stroke}
                    strokeWidth="1.1"
                    strokeDasharray="2.5 3"
                    strokeOpacity="0.72"
                  />
                )}
                <circle
                  cx={activeSvgX}
                  cy={cy}
                  r={deg > 0 ? 5 : 3.5}
                  fill={deg > 0 ? FUZZY_COLORS[label].stroke : '#FFFFFF'}
                  stroke={FUZZY_COLORS[label].stroke}
                  strokeWidth="2"
                />
              </g>
            );
          })}

          {/* Highlighted Active X-Axis Value Callout */}
          <g aria-label={`Active X value ${activeXText}`}>
            <line
              x1={activeSvgX}
              y1={pad.top + plotH}
              x2={activeSvgX}
              y2={pad.top + plotH + 5}
              className="stroke-slate-900 dark:stroke-slate-100"
              strokeWidth="1.5"
            />
            <rect
              x={xTagCenterX - xTagW / 2}
              y={pad.top + plotH + 5}
              width={xTagW}
              height={17}
              rx="3"
              className="fill-slate-900 dark:fill-slate-100"
            />
            <text
              x={xTagCenterX}
              y={pad.top + plotH + 17}
              textAnchor="middle"
              className="fill-white dark:fill-slate-900 font-mono text-[10.5px] font-bold"
            >
              {activeXText}
            </text>
          </g>

          {/* Highlighted Active Y-Axis Value Callouts (only μ > 0) */}
          {resolvedActiveLabels.map((item) => {
            const yText = item.deg.toFixed(3);
            const yTagW = 36;
            const yTagX = pad.left - yTagW - 4;
            const isNudged = Math.abs(item.labelY - item.dotY) > 1.5;
            return (
              <g key={`y-axis-tag-${item.label}`}>
                {isNudged ? (
                  <path
                    d={`M ${pad.left - 4} ${item.labelY} L ${pad.left - 2} ${item.dotY} L ${pad.left} ${item.dotY}`}
                    fill="none"
                    stroke={FUZZY_COLORS[item.label].stroke}
                    strokeWidth="1"
                    strokeOpacity="0.8"
                  />
                ) : (
                  <line
                    x1={pad.left - 4}
                    y1={item.dotY}
                    x2={pad.left}
                    y2={item.dotY}
                    stroke={FUZZY_COLORS[item.label].stroke}
                    strokeWidth="1.4"
                  />
                )}
                <rect
                  x={yTagX}
                  y={item.labelY - 7.5}
                  width={yTagW}
                  height={15}
                  rx="3"
                  className="fill-white dark:fill-slate-900"
                  stroke={FUZZY_COLORS[item.label].stroke}
                  strokeWidth="1.2"
                />
                <text
                  x={yTagX + yTagW / 2}
                  y={item.labelY + 3.5}
                  textAnchor="middle"
                  className={`font-mono text-[9.5px] font-bold ${LABEL_TEXT_FILL[item.label]}`}
                >
                  {yText}
                </text>
              </g>
            );
          })}

          {/* Beside-Dot Live Coordinate Labels (only μ > 0, flipped near right edge, nudged on overlap) */}
          {resolvedActiveLabels.map((item) => {
            const dotLabelText = `${item.label} ${item.deg.toFixed(3)}`;
            const boxW = Math.max(66, dotLabelText.length * 6.05 + 10);
            const boxH = 16;
            const boxX = flipDotLabelsLeft ? activeSvgX - 9 - boxW : activeSvgX + 9;
            const boxY = item.labelY - boxH / 2;
            const edgeX = flipDotLabelsLeft ? boxX + boxW : boxX;
            const isNudged = Math.abs(item.labelY - item.dotY) > 1.5;

            return (
              <g key={`dot-label-${item.label}`} className="pointer-events-none">
                {isNudged && (
                  <line
                    x1={activeSvgX + (flipDotLabelsLeft ? -5 : 5)}
                    y1={item.dotY}
                    x2={edgeX}
                    y2={item.labelY}
                    stroke={FUZZY_COLORS[item.label].stroke}
                    strokeWidth="1"
                    strokeOpacity="0.65"
                  />
                )}
                <rect
                  x={boxX}
                  y={boxY}
                  width={boxW}
                  height={boxH}
                  rx="3"
                  className="fill-white/95 dark:fill-slate-900/95"
                  stroke={FUZZY_COLORS[item.label].stroke}
                  strokeWidth="1"
                />
                <text
                  x={boxX + boxW / 2}
                  y={item.labelY + 3.5}
                  textAnchor="middle"
                  className={`font-mono text-[9.5px] font-bold ${LABEL_TEXT_FILL[item.label]}`}
                >
                  {dotLabelText}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Legend + Parameter & Live Degree Readout */}
      <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
        {LABELS.map((label) => {
          const deg = activeDegrees[label];
          const isPositive = deg > 0;
          return (
            <div
              key={label}
              className={`rounded-lg px-2.5 py-2 border transition-colors ${
                isPositive
                  ? `${FUZZY_COLORS[label].badgeBg} ${FUZZY_COLORS[label].border}`
                  : 'bg-slate-50/70 dark:bg-slate-800/40 border-slate-200/80 dark:border-slate-800'
              }`}
            >
              <div className="flex items-center justify-between gap-1">
                <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-800 dark:text-slate-200">
                  <span
                    className="inline-block w-2.5 h-2.5 rounded-xs shrink-0"
                    style={{ backgroundColor: FUZZY_COLORS[label].stroke }}
                  />
                  {label}
                </span>
                <span
                  className={`font-mono tabular-nums text-xs font-semibold ${
                    isPositive ? FUZZY_COLORS[label].text : 'text-slate-400 dark:text-slate-500'
                  }`}
                >
                  {deg.toFixed(3)}
                </span>
              </div>
              <div
                className="text-[11px] font-mono text-slate-500 dark:text-slate-400 mt-1 truncate"
                title={formatMFParams(variable.sets[label])}
              >
                {variable.sets[label].type === 'trapezoidal' ? 'Trap' : 'Tri'} (
                {variable.sets[label].points.join(', ')})
              </div>
            </div>
          );
        })}
      </div>

      {!embedded && (
        <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
          <span className="flex items-center gap-1.5">
            <span className="inline-block w-3 h-3 rounded-xs border border-slate-300 dark:border-slate-700 bg-slate-200/70 dark:bg-slate-700/70" />
            Hatched areas indicate overlapping fuzzy sets
          </span>
          <span className="font-mono text-slate-400 dark:text-slate-500">
            Hover graph to probe
          </span>
        </div>
      )}
    </div>
  );
};
