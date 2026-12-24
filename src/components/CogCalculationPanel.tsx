import React, { useMemo, useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { FUZZY_COLORS, FuzzyInferenceResult } from '../utils/fuzzyLogic';

interface CogCalculationPanelProps {
  result: FuzzyInferenceResult;
}

interface GroupedTerm {
  zs: number[];
  mu: number;
}

function formatMu(val: number): string {
  const fixed = Number(val.toFixed(4));
  return fixed.toString();
}

export const CogCalculationPanel: React.FC<CogCalculationPanelProps> = ({ result }) => {
  const [showTable, setShowTable] = useState(false);

  // Active discrete sample points (μ > 0) and consecutive groups sharing the same μ
  // so the formula matches the exact textbook layout:
  //   COG = (0 + 10 + 20) × 0.1 + (30 + 40 + 50 + 60) × 0.2 + ...
  //         ------------------------------------------------------- = 67.40%
  //         0.1 + 0.1 + 0.1 + 0.2 + 0.2 + 0.2 + 0.2 + ...
  const { activeSamples, groupedTerms } = useMemo(() => {
    const active = result.discreteSamples.filter((s) => s.mu > 1e-6);
    const groups: GroupedTerm[] = [];

    for (const sample of active) {
      const last = groups[groups.length - 1];
      if (last && Math.abs(last.mu - sample.mu) < 1e-6) {
        last.zs.push(sample.z);
      } else {
        groups.push({ zs: [sample.z], mu: sample.mu });
      }
    }

    return { activeSamples: active, groupedTerms: groups };
  }, [result.discreteSamples]);

  return (
    <div className="bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
        <div className="space-y-1">
          <p className="text-xs font-mono font-semibold text-blue-700 dark:text-blue-400">
            Step 5 · Centre of Gravity (COG) Worked Calculation
          </p>
          <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
            Real-Time Full COG Derivation
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-2xl">
            Exact discrete Centre of Gravity calculation sampled at each vertical white line on the
            graph above (z = 0, 10, 20, …, 100).
          </p>
        </div>

        <div className="text-right font-mono tabular-nums shrink-0">
          <div className="text-[11px] font-sans text-slate-500 dark:text-slate-400">
            Sampling Step (Δz)
          </div>
          <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            {result.sampleStep}% ({result.sampleCount} pts)
          </div>
        </div>
      </div>

      {/* Formula Reference + Single Final COG Output */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* COG Formula */}
        <div className="lg:col-span-6 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl p-5 flex flex-col justify-center gap-3">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Centre of Gravity (COG) Formula
          </div>

          <div
            className="flex items-center justify-center gap-3 py-2 text-slate-900 dark:text-slate-100"
            aria-label="COG equals sum of mu A of x times x divided by sum of mu A of x"
          >
            <span className="font-serif italic text-xl font-medium">COG</span>
            <span className="text-lg">=</span>
            <div className="inline-flex flex-col items-center">
              <div className="flex items-center gap-1.5 pb-1.5 px-2">
                <span className="text-2xl font-serif leading-none">∑</span>
                <span className="font-serif italic text-base whitespace-nowrap">
                  μ<sub className="text-[10px]">A</sub>(x) · x
                </span>
              </div>
              <div className="w-full h-[1.5px] bg-slate-800 dark:bg-slate-200" />
              <div className="flex items-center gap-1.5 pt-1.5 px-2">
                <span className="text-2xl font-serif leading-none">∑</span>
                <span className="font-serif italic text-base whitespace-nowrap">
                  μ<sub className="text-[10px]">A</sub>(x)
                </span>
              </div>
            </div>
          </div>

          <div className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400 text-center">
            x ∈ {'{'}0, 10, 20, …, 100{'}'} · μ_A(x) = max(Low, Medium, High)
          </div>
        </div>

        {/* Single Authoritative Final COG Output */}
        <div className="lg:col-span-6 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl p-5 flex flex-col justify-between gap-4">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Final COG Output (Δz = {result.sampleStep}%)
          </div>

          <div className="flex flex-wrap items-baseline justify-between gap-4">
            <div className="text-4xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
              {result.crispOutput.toFixed(2)}
              <span className="text-xl text-slate-500 dark:text-slate-400 ml-0.5">%</span>
            </div>
            <div className="text-right">
              <div className="text-[11px] text-slate-500 dark:text-slate-400">Classification</div>
              <div className={`text-base font-bold ${FUZZY_COLORS[result.classification].text}`}>
                {result.classification} ({result.classificationRange})
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-3 border-t border-slate-200 dark:border-slate-700 text-xs font-mono tabular-nums">
            <div>
              <div className="font-sans text-slate-500 dark:text-slate-400">
                Numerator (Σ μ_A(x) · x)
              </div>
              <div className="font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
                {result.numeratorAreaMoment.toFixed(2)}
              </div>
            </div>
            <div>
              <div className="font-sans text-slate-500 dark:text-slate-400">
                Denominator (Σ μ_A(x))
              </div>
              <div className="font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
                {result.denominatorArea.toFixed(4)}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Full Worked COG Substitution Box (Matching Exact Textbook Style) */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            Full Detailed COG Calculation ({activeSamples.length} active sample points with μ &gt; 0)
          </div>
          <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
            Grouped numerator · expanded denominator
          </span>
        </div>

        <div className="border-2 border-slate-800 dark:border-slate-300 rounded-md bg-white dark:bg-slate-950 p-4 sm:p-6 overflow-x-auto">
          {activeSamples.length === 0 ? (
            <div className="text-sm text-slate-500 dark:text-slate-400 text-center py-2">
              No active sample points with μ_A(x) &gt; 0.
            </div>
          ) : (
            <div className="inline-flex items-center gap-3 min-w-max mx-auto text-slate-900 dark:text-slate-100">
              <span className="font-serif italic text-xl font-medium shrink-0">COG</span>
              <span className="text-lg font-serif shrink-0">=</span>

              <div className="inline-flex flex-col items-center">
                {/* Grouped Numerator: (0 + 10 + 20) × 0.1 + (30 + 40 + 50 + 60) × 0.2 + ... */}
                <div className="font-serif text-sm sm:text-base tabular-nums pb-2 px-3 whitespace-nowrap">
                  {groupedTerms.map((group, idx) => (
                    <React.Fragment key={`grp-${group.zs[0]}`}>
                      {idx > 0 && <span className="mx-1.5">+</span>}
                      <span>
                        {group.zs.length > 1
                          ? `(${group.zs.join(' + ')})`
                          : `${group.zs[0]}`}
                        <span className="mx-1">×</span>
                        <span className="font-semibold">{formatMu(group.mu)}</span>
                      </span>
                    </React.Fragment>
                  ))}
                </div>

                {/* Fraction Bar */}
                <div className="w-full h-[1.5px] bg-slate-900 dark:bg-slate-100" />

                {/* Expanded Denominator: 0.1 + 0.1 + 0.1 + 0.2 + 0.2 + ... */}
                <div className="font-serif text-sm sm:text-base tabular-nums pt-2 px-3 whitespace-nowrap text-slate-800 dark:text-slate-200">
                  {activeSamples.map((sample, idx) => (
                    <React.Fragment key={`den-${sample.z}`}>
                      {idx > 0 && <span className="mx-1.5">+</span>}
                      <span title={`μ_A(${sample.z})`}>{formatMu(sample.mu)}</span>
                    </React.Fragment>
                  ))}
                </div>
              </div>

              <span className="text-lg font-serif shrink-0">=</span>
              <span className="font-serif tabular-nums text-xl font-bold text-slate-900 dark:text-slate-100 shrink-0">
                {result.crispOutput.toFixed(2)}%
              </span>
            </div>
          )}
        </div>

        {activeSamples.length > 0 && (
          <div className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400 text-right">
            = {result.numeratorAreaMoment.toFixed(2)} / {result.denominatorArea.toFixed(4)} ={' '}
            <strong className="text-slate-900 dark:text-slate-100">
              {result.crispOutput.toFixed(2)}%
            </strong>
          </div>
        )}
      </div>

      {/* Collapsible Sample Points Verification Table */}
      <div className="space-y-2">
        <button
          type="button"
          onClick={() => setShowTable((prev) => !prev)}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:text-blue-700 dark:hover:text-blue-400 transition-colors cursor-pointer"
        >
          {showTable ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          {showTable
            ? 'Hide sample points table'
            : 'Show sample points breakdown (0, 10, 20, …, 100)'}
        </button>

        {showTable && (
          <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-lg">
            <table className="w-full text-left border-collapse text-xs font-mono tabular-nums">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400">
                  <th className="py-2 px-3">Sample z (%)</th>
                  <th className="py-2 px-3 text-right">μ_A(z)</th>
                  <th className="py-2 px-3 text-right">z × μ_A(z)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {result.discreteSamples.map((sample) => (
                  <tr
                    key={sample.z}
                    className={
                      sample.mu > 1e-6
                        ? 'text-slate-900 dark:text-slate-100'
                        : 'text-slate-400 dark:text-slate-600'
                    }
                  >
                    <td className="py-1.5 px-3 font-semibold">{sample.z}%</td>
                    <td className="py-1.5 px-3 text-right">{formatMu(sample.mu)}</td>
                    <td className="py-1.5 px-3 text-right">
                      {(sample.z * sample.mu).toFixed(2)}
                    </td>
                  </tr>
                ))}
                <tr className="bg-slate-50 dark:bg-slate-800/70 font-bold text-slate-900 dark:text-slate-100">
                  <td className="py-2 px-3 font-sans">Totals (Σ)</td>
                  <td className="py-2 px-3 text-right">{result.denominatorArea.toFixed(4)}</td>
                  <td className="py-2 px-3 text-right">{result.numeratorAreaMoment.toFixed(2)}</td>
                </tr>
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Single Authoritative Conclusion Statement */}
      <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 p-4 text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
        <strong className="text-slate-900 dark:text-slate-100">Conclusion:</strong> When
        Household Occupancy is{' '}
        <strong className="font-mono tabular-nums text-slate-900 dark:text-slate-100">
          {result.occupancy} {result.occupancy === 1 ? 'person' : 'people'}
        </strong>
        , Electricity Consumption is{' '}
        <strong className="font-mono tabular-nums text-slate-900 dark:text-slate-100">
          {result.consumption} kWh/day
        </strong>
        , and Indoor Temperature is{' '}
        <strong className="font-mono tabular-nums text-slate-900 dark:text-slate-100">
          {result.temperature} °C
        </strong>
        , the Energy Saving Level is{' '}
        <strong className="font-mono tabular-nums text-slate-900 dark:text-slate-100">
          {result.crispOutput.toFixed(2)}%
        </strong>{' '}
        (
        <strong className={FUZZY_COLORS[result.classification].text}>
          {result.classification}
        </strong>
        ).
      </div>
    </div>
  );
};
