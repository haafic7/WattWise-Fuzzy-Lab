import React, { useMemo } from 'react';
import {
  evaluateMembership,
  FUZZY_COLORS,
  FuzzyInferenceResult,
  FuzzyLabel,
  VARIABLES,
} from '../utils/fuzzyLogic';

interface AggregationCentroidGraphProps {
  result: FuzzyInferenceResult;
}

const LABELS: FuzzyLabel[] = ['Low', 'Medium', 'High'];

export const AggregationCentroidGraph: React.FC<AggregationCentroidGraphProps> = ({
  result,
}) => {
  const width = 680;
  const height = 326;
  const pad = { top: 24, right: 24, bottom: 76, left: 54 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const toSvgX = (z: number) => pad.left + (z / 100) * plotW;
  const toSvgY = (deg: number) => pad.top + (1 - deg) * plotH;

  const { basePaths, clippedPaths, aggregatedAreaPath, aggregatedLinePath } = useMemo(() => {
    const base: Record<FuzzyLabel, string> = { Low: '', Medium: '', High: '' };

    // Base unclipped reference curves (dashed)
    for (const label of LABELS) {
      const pts: string[] = [];
      for (let z = 0; z <= 100; z += 1) {
        const mu = evaluateMembership(z, VARIABLES.saving.sets[label]);
        pts.push(`${toSvgX(z).toFixed(2)},${toSvgY(mu).toFixed(2)}`);
      }
      base[label] = `M ${pts.join(' L ')}`;
    }

    const curve = result.aggregationCurve;

    const buildClippedArea = (key: 'lowClipped' | 'mediumClipped' | 'highClipped') => {
      const pts = curve.map(
        (p) => `${toSvgX(p.z).toFixed(2)},${toSvgY(p[key]).toFixed(2)}`
      );
      return `M ${toSvgX(0).toFixed(2)},${toSvgY(0).toFixed(2)} L ${pts.join(' L ')} L ${toSvgX(100).toFixed(2)},${toSvgY(0).toFixed(2)} Z`;
    };

    const aggLinePts = curve.map(
      (p) => `${toSvgX(p.z).toFixed(2)},${toSvgY(p.aggregated).toFixed(2)}`
    );

    const aggArea = `M ${toSvgX(0).toFixed(2)},${toSvgY(0).toFixed(2)} L ${aggLinePts.join(' L ')} L ${toSvgX(100).toFixed(2)},${toSvgY(0).toFixed(2)} Z`;
    const aggLine = `M ${aggLinePts.join(' L ')}`;

    return {
      basePaths: base,
      clippedPaths: {
        Low: buildClippedArea('lowClipped'),
        Medium: buildClippedArea('mediumClipped'),
        High: buildClippedArea('highClipped'),
      },
      aggregatedAreaPath: aggArea,
      aggregatedLinePath: aggLine,
    };
  }, [result.aggregationCurve]);

  const cogX = toSvgX(result.crispOutput);
  const clampedBoxX = Math.min(Math.max(cogX, pad.left + 44), pad.left + plotW - 44);
  const yTicks = [0, 0.2, 0.4, 0.6, 0.8, 1];
  const xTicks = [0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100];

  return (
    <div className="bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex flex-col gap-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h4 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Aggregated Output & COG Defuzzification
          </h4>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            MAX-aggregated envelope with vertical white sample lines at each 10% point and COG
            marker
          </p>
        </div>
        <div className="flex items-center gap-4 text-xs font-mono tabular-nums">
          <div>
            <span className="text-slate-500 dark:text-slate-400">COG = </span>
            <span className="font-semibold text-slate-900 dark:text-slate-100">
              {result.crispOutput.toFixed(2)}%
            </span>
          </div>
          <div>
            <span className="text-slate-500 dark:text-slate-400">Class: </span>
            <span className={`font-semibold ${FUZZY_COLORS[result.classification].text}`}>
              {result.classification}
            </span>
          </div>
        </div>
      </div>

      <div className="w-full overflow-hidden">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto select-none"
          role="img"
          aria-label="Aggregated fuzzy output membership function with vertical white sample lines and COG marker"
        >
          {/* Plot border frame matching textbook graph */}
          <rect
            x={pad.left}
            y={pad.top}
            width={plotW}
            height={plotH}
            fill="none"
            className="stroke-slate-300 dark:stroke-slate-700"
            strokeWidth="1"
          />

          {/* Subtle horizontal gridlines */}
          {yTicks.map((tick) => {
            const y = toSvgY(tick);
            return (
              <g key={tick}>
                <line
                  x1={pad.left}
                  y1={y}
                  x2={pad.left + plotW}
                  y2={y}
                  className="stroke-slate-200 dark:stroke-slate-800"
                  strokeDasharray={tick === 0 || tick === 1 ? undefined : '3 3'}
                />
                <line
                  x1={pad.left - 5}
                  y1={y}
                  x2={pad.left}
                  y2={y}
                  className="stroke-slate-500 dark:stroke-slate-400"
                  strokeWidth="1"
                />
                <text
                  x={pad.left - 9}
                  y={y + 4}
                  textAnchor="end"
                  className="fill-slate-600 dark:fill-slate-400 font-mono text-[11px]"
                >
                  {tick.toFixed(1)}
                </text>
              </g>
            );
          })}

          {/* Horizontal reference clip lines (like textbook horizontal bars across plot) */}
          {LABELS.map((label) =>
            result.clippedHeights[label] > 0 ? (
              <line
                key={`hclip-${label}`}
                x1={pad.left}
                y1={toSvgY(result.clippedHeights[label])}
                x2={pad.left + plotW}
                y2={toSvgY(result.clippedHeights[label])}
                stroke={FUZZY_COLORS[label].stroke}
                strokeOpacity="0.35"
                strokeWidth="1"
              />
            ) : null
          )}

          {/* Reference Unclipped Curves (Dashed) */}
          {LABELS.map((label) => (
            <path
              key={`base-${label}`}
              d={basePaths[label]}
              fill="none"
              stroke={FUZZY_COLORS[label].stroke}
              strokeOpacity="0.3"
              strokeWidth="1.25"
              strokeDasharray="4 4"
            />
          ))}

          {/* Individual Clipped Consequent Fills */}
          {LABELS.map((label) =>
            result.clippedHeights[label] > 0 ? (
              <path
                key={`clip-${label}`}
                d={clippedPaths[label]}
                fill={FUZZY_COLORS[label].fill}
              />
            ) : null
          )}

          {/* MAX-Aggregated Composite Shaded Area (medium-slate so white vertical lines stand out crisply) */}
          <path
            d={aggregatedAreaPath}
            className="fill-slate-500/45 dark:fill-slate-300/35"
          />

          {/* Vertical White Sample Lines inside the shaded area at each 10% discrete COG point */}
          {result.discreteSamples.map((sample) => {
            if (sample.mu <= 1e-6 || sample.z === 0 || sample.z === 100) return null;
            const x = toSvgX(sample.z);
            const yTop = toSvgY(sample.mu);
            const yBottom = toSvgY(0);
            return (
              <line
                key={`white-sample-${sample.z}`}
                x1={x}
                y1={yBottom}
                x2={x}
                y2={yTop}
                stroke="#FFFFFF"
                strokeWidth="2"
                strokeLinecap="butt"
              />
            );
          })}

          {/* Bold Aggregated Outer Envelope */}
          <path
            d={aggregatedLinePath}
            fill="none"
            className="stroke-slate-900 dark:stroke-slate-100"
            strokeWidth="2"
            strokeLinejoin="round"
          />

          {/* Left & Bottom Axis Lines */}
          <line
            x1={pad.left}
            y1={pad.top}
            x2={pad.left}
            y2={pad.top + plotH}
            className="stroke-slate-700 dark:stroke-slate-300"
            strokeWidth="1.3"
          />
          <line
            x1={pad.left}
            y1={pad.top + plotH}
            x2={pad.left + plotW}
            y2={pad.top + plotH}
            className="stroke-slate-700 dark:stroke-slate-300"
            strokeWidth="1.3"
          />

          {/* X-Axis Ticks & Labels */}
          {xTicks.map((tick) => {
            const x = toSvgX(tick);
            return (
              <g key={tick}>
                <line
                  x1={x}
                  y1={pad.top + plotH}
                  x2={x}
                  y2={pad.top + plotH + 5}
                  className="stroke-slate-500 dark:stroke-slate-400"
                  strokeWidth="1"
                />
                <text
                  x={x}
                  y={pad.top + plotH + 18}
                  textAnchor="middle"
                  className="fill-slate-600 dark:fill-slate-400 font-mono text-[11px]"
                >
                  {tick}
                </text>
              </g>
            );
          })}

          {/* Axis Titles */}
          <text
            x={pad.left + plotW / 2}
            y={height - 6}
            textAnchor="middle"
            className="fill-slate-500 dark:fill-slate-400 text-[11px] font-medium"
          >
            Energy Saving Level (%) — Z →
          </text>
          <text
            x={15}
            y={pad.top + plotH / 2}
            textAnchor="middle"
            transform={`rotate(-90 15 ${pad.top + plotH / 2})`}
            className="fill-slate-500 dark:fill-slate-400 text-[11px] font-medium"
          >
            Degree of Membership μ(z)
          </text>

          {/* COG Indicator: crisp downward white triangle, arrow stem, and boxed COG value */}
          <g>
            {/* Subtle vertical guide from curve down to pointer */}
            <line
              x1={cogX}
              y1={pad.top}
              x2={cogX}
              y2={pad.top + plotH - 14}
              stroke="#DC2626"
              strokeWidth="1.5"
              strokeDasharray="4 3"
              strokeOpacity="0.65"
            />
            {/* Stem crossing x-axis to COG value box */}
            <line
              x1={cogX}
              y1={pad.top + plotH - 8}
              x2={cogX}
              y2={pad.top + plotH + 26}
              className="stroke-slate-900 dark:stroke-slate-100"
              strokeWidth="1.6"
            />
            {/* Arrowhead pointing down into COG box */}
            <polygon
              points={`${cogX - 3.5},${pad.top + plotH + 24} ${cogX + 3.5},${pad.top + plotH + 24} ${cogX},${pad.top + plotH + 30}`}
              className="fill-slate-900 dark:fill-slate-100"
            />
            {/* Textbook downward white triangle marker above axis */}
            <polygon
              points={`${cogX - 6},${pad.top + plotH - 18} ${cogX + 6},${pad.top + plotH - 18} ${cogX},${pad.top + plotH - 7}`}
              fill="#FFFFFF"
              stroke="#0F172A"
              strokeWidth="1.4"
            />
            {/* Boxed COG Result Label */}
            <g transform={`translate(${clampedBoxX}, ${pad.top + plotH + 31})`}>
              <rect
                x="-44"
                y="0"
                width="88"
                height="22"
                rx="3"
                className="fill-white dark:fill-slate-950 stroke-slate-900 dark:stroke-slate-200"
                strokeWidth="1.3"
              />
              <text
                x="0"
                y="14.5"
                textAnchor="middle"
                className="fill-slate-900 dark:fill-slate-100 font-mono text-[11px] font-bold"
              >
                COG: {result.crispOutput.toFixed(2)}%
              </text>
            </g>
          </g>
        </svg>
      </div>

      {/* Legend & Clipped Heights */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
        <div className="flex flex-wrap items-center gap-4 text-slate-600 dark:text-slate-400">
          <span className="flex items-center gap-1.5">
            <span className="inline-block w-4 h-0.5 bg-slate-900 dark:bg-slate-100" />
            Aggregated Envelope
          </span>
          <span className="flex items-center gap-1.5">
            <span className="inline-flex items-center justify-center w-4 h-3.5 bg-slate-500/55 rounded-[2px]">
              <span className="inline-block w-[2px] h-full bg-white" />
            </span>
            Sampled Points (Δz = 10%)
          </span>
          <span className="flex items-center gap-1.5">
            <span className="inline-block w-0.5 h-3.5 bg-red-600/80" />
            COG Marker
          </span>
        </div>

        <div className="flex items-center gap-3 font-mono tabular-nums text-slate-700 dark:text-slate-300">
          {LABELS.map((label) => (
            <span key={label}>
              <span className={FUZZY_COLORS[label].text}>{label}</span> max α:{' '}
              <strong>{result.clippedHeights[label].toFixed(3)}</strong>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
};
