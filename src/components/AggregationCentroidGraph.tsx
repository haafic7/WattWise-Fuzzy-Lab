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

export const AggregationCentroidGraph: React.FC<AggregationCentroidGraphProps> = ({ result }) => {
  const width = 680;
  const height = 295;
  const pad = { top: 28, right: 24, bottom: 46, left: 50 };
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

    // Subsample aggregation curve every 4 points (0.2% step -> 501 points) for crisp fast SVG rendering
    const sampled = result.aggregationCurve.filter((_, idx) => idx % 4 === 0);

    const buildClippedArea = (key: 'lowClipped' | 'mediumClipped' | 'highClipped') => {
      const pts = sampled.map(
        (p) => `${toSvgX(p.z).toFixed(2)},${toSvgY(p[key]).toFixed(2)}`
      );
      return `M ${toSvgX(0).toFixed(2)},${toSvgY(0).toFixed(2)} L ${pts.join(' L ')} L ${toSvgX(100).toFixed(2)},${toSvgY(0).toFixed(2)} Z`;
    };

    const aggLinePts = sampled.map(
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

  const centroidX = toSvgX(result.crispOutput);
  const yTicks = [0, 0.25, 0.5, 0.75, 1];
  const xTicks = [0, 20, 40, 60, 80, 100];

  return (
    <div className="bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex flex-col gap-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h4 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Aggregated Output & Centroid Defuzzification
          </h4>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            MAX-aggregated envelope of clipped consequents with Center of Area (z*)
          </p>
        </div>
        <div className="flex items-center gap-4 text-xs font-mono tabular-nums">
          <div>
            <span className="text-slate-500 dark:text-slate-400">z* = </span>
            <span className="font-semibold text-slate-900 dark:text-slate-100">{result.crispOutput.toFixed(2)}%</span>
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
          aria-label="Aggregated fuzzy output membership function and centroid marker"
        >
          {/* Classification Zone Bands along bottom */}
          <rect
            x={toSvgX(0)}
            y={pad.top + plotH - 4}
            width={toSvgX(40) - toSvgX(0)}
            height={4}
            fill={FUZZY_COLORS.Low.stroke}
            fillOpacity="0.35"
          />
          <rect
            x={toSvgX(40)}
            y={pad.top + plotH - 4}
            width={toSvgX(70) - toSvgX(40)}
            height={4}
            fill={FUZZY_COLORS.Medium.stroke}
            fillOpacity="0.35"
          />
          <rect
            x={toSvgX(70)}
            y={pad.top + plotH - 4}
            width={toSvgX(100) - toSvgX(70)}
            height={4}
            fill={FUZZY_COLORS.High.stroke}
            fillOpacity="0.35"
          />

          {/* Grid */}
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
                  strokeDasharray={tick === 0 ? undefined : '3 3'}
                />
                <text
                  x={pad.left - 8}
                  y={y + 4}
                  textAnchor="end"
                  className="fill-slate-500 dark:fill-slate-400 font-mono text-[11px]"
                >
                  {tick.toFixed(2).replace(/\.00$/, '.0')}
                </text>
              </g>
            );
          })}

          {xTicks.map((tick) => {
            const x = toSvgX(tick);
            return (
              <g key={tick}>
                <line x1={x} y1={pad.top} x2={x} y2={pad.top + plotH} className="stroke-slate-100 dark:stroke-slate-800/70" />
                <text
                  x={x}
                  y={pad.top + plotH + 18}
                  textAnchor="middle"
                  className="fill-slate-600 dark:fill-slate-400 font-mono text-[11px]"
                >
                  {tick}%
                </text>
              </g>
            );
          })}

          {/* Reference Unclipped Curves (Dashed) */}
          {LABELS.map((label) => (
            <path
              key={`base-${label}`}
              d={basePaths[label]}
              fill="none"
              stroke={FUZZY_COLORS[label].stroke}
              strokeOpacity="0.35"
              strokeWidth="1.5"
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

          {/* MAX-Aggregated Composite Shaded Area & Bold Envelope */}
          <path d={aggregatedAreaPath} className="fill-slate-900/10 dark:fill-slate-100/15" />
          <path
            d={aggregatedLinePath}
            fill="none"
            className="stroke-slate-900 dark:stroke-slate-100"
            strokeWidth="2.75"
            strokeLinejoin="round"
          />

          {/* Axes */}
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

          {/* Axis Titles */}
          <text
            x={pad.left + plotW / 2}
            y={height - 6}
            textAnchor="middle"
            className="fill-slate-500 text-[11px] font-medium"
          >
            Energy Saving Level (%)
          </text>
          <text
            x={14}
            y={pad.top + plotH / 2}
            textAnchor="middle"
            transform={`rotate(-90 14 ${pad.top + plotH / 2})`}
            className="fill-slate-500 text-[11px] font-medium"
          >
            Aggregated μ(z)
          </text>

          {/* Centroid Vertical Line & Callout */}
          <line
            x1={centroidX}
            y1={pad.top - 4}
            x2={centroidX}
            y2={pad.top + plotH}
            stroke="#DC2626"
            strokeWidth="2"
          />
          <circle cx={centroidX} cy={pad.top + plotH} r={4.5} fill="#DC2626" />
          <g
            transform={`translate(${Math.min(
              Math.max(centroidX, pad.left + 58),
              pad.left + plotW - 58
            )}, ${pad.top - 8})`}
          >
            <rect
              x="-52"
              y="-16"
              width="104"
              height="20"
              rx="4"
              fill="#0F172A"
            />
            <text
              x="0"
              y="-2.5"
              textAnchor="middle"
              className="fill-white font-mono text-[11px] font-semibold"
            >
              Centroid: {result.crispOutput.toFixed(2)}%
            </text>
          </g>
        </svg>
      </div>

      {/* Legend & Clipped Heights */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
        <div className="flex flex-wrap items-center gap-4 text-slate-600 dark:text-slate-400">
          <span className="flex items-center gap-1.5">
            <span className="inline-block w-4 h-0.5 bg-slate-900 dark:bg-slate-100" />
            MAX Aggregated Envelope
          </span>
          <span className="flex items-center gap-1.5">
            <span className="inline-block w-4 h-0.5 border-t-2 border-dashed border-slate-400" />
            Unclipped Output Sets
          </span>
          <span className="flex items-center gap-1.5">
            <span className="inline-block w-0.5 h-3.5 bg-red-600" />
            Centroid (z*)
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
