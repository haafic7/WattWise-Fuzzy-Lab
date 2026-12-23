import React from 'react';
import { FUZZY_COLORS, FuzzyLabel } from '../utils/fuzzyLogic';

interface OutputGaugeProps {
  crispOutput: number;
  classification: FuzzyLabel;
}

export const OutputGauge: React.FC<OutputGaugeProps> = ({ crispOutput, classification }) => {
  const clamped = Math.max(0, Math.min(100, crispOutput));
  const cx = 160;
  const cy = 148;
  const r = 114;

  // Map 0..100% to 180deg..0deg (left to right semicircle)
  const angleForPercent = (pct: number) => Math.PI - (pct / 100) * Math.PI;

  const arcPath = (startPct: number, endPct: number, radius: number) => {
    const a1 = angleForPercent(startPct);
    const a2 = angleForPercent(endPct);
    const x1 = cx + radius * Math.cos(a1);
    const y1 = cy - radius * Math.sin(a1);
    const x2 = cx + radius * Math.cos(a2);
    const y2 = cy - radius * Math.sin(a2);
    const largeArc = Math.abs(endPct - startPct) > 50 ? 1 : 0;
    return `M ${x1.toFixed(2)} ${y1.toFixed(2)} A ${radius} ${radius} 0 ${largeArc} 1 ${x2.toFixed(2)} ${y2.toFixed(2)}`;
  };

  const needleAngle = angleForPercent(clamped);
  const needleLen = r - 12;
  const nx = cx + needleLen * Math.cos(needleAngle);
  const ny = cy - needleLen * Math.sin(needleAngle);

  return (
    <div className="w-full flex flex-col items-center">
      <svg
        viewBox="0 0 320 176"
        className="w-full max-w-[320px] h-auto select-none"
        role="img"
        aria-label={`Energy Saving Level gauge at ${clamped.toFixed(2)}%`}
      >
        {/* Zone Arcs: Low (0-39%), Medium (40-69%), High (70-100%) */}
        <path
          d={arcPath(0, 39.5, r)}
          fill="none"
          stroke={FUZZY_COLORS.Low.stroke}
          strokeOpacity={classification === 'Low' ? 0.95 : 0.25}
          strokeWidth="16"
          strokeLinecap="butt"
        />
        <path
          d={arcPath(40.5, 69.5, r)}
          fill="none"
          stroke={FUZZY_COLORS.Medium.stroke}
          strokeOpacity={classification === 'Medium' ? 0.95 : 0.25}
          strokeWidth="16"
          strokeLinecap="butt"
        />
        <path
          d={arcPath(70.5, 100, r)}
          fill="none"
          stroke={FUZZY_COLORS.High.stroke}
          strokeOpacity={classification === 'High' ? 0.95 : 0.25}
          strokeWidth="16"
          strokeLinecap="butt"
        />

        {/* Tick labels */}
        {[0, 20, 40, 60, 70, 80, 100].map((tick) => {
          const a = angleForPercent(tick);
          const tx = cx + (r - 24) * Math.cos(a);
          const ty = cy - (r - 24) * Math.sin(a);
          if (tick === 60 || tick === 80) return null;
          return (
            <text
              key={tick}
              x={tx}
              y={ty + 4}
              textAnchor="middle"
              className="fill-slate-500 dark:fill-slate-400 font-mono text-[10px]"
            >
              {tick}%
            </text>
          );
        })}

        {/* Needle */}
        <line
          x1={cx}
          y1={cy}
          x2={nx}
          y2={ny}
          className="stroke-slate-900 dark:stroke-slate-100"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <circle cx={cx} cy={cy} r="6.5" className="fill-slate-900 dark:fill-slate-100" />
        <circle cx={cx} cy={cy} r="2.5" className="fill-white dark:fill-slate-900" />

        {/* Zone bounds legend inside SVG bottom */}
        <text x="26" y="168" className="fill-blue-700 dark:fill-blue-400 font-mono text-[10px] font-medium">
          Low (0–39%)
        </text>
        <text x="160" y="168" textAnchor="middle" className="fill-amber-700 dark:fill-amber-400 font-mono text-[10px] font-medium">
          Medium (40–69%)
        </text>
        <text x="294" y="168" textAnchor="end" className="fill-emerald-700 dark:fill-emerald-400 font-mono text-[10px] font-medium">
          High (70–100%)
        </text>
      </svg>
    </div>
  );
};
