import React, { useState } from 'react';
import { FUZZY_COLORS, FuzzyInferenceResult, FuzzyLabel } from '../utils/fuzzyLogic';
import { AggregationCentroidGraph } from './AggregationCentroidGraph';
import { CogCalculationPanel } from './CogCalculationPanel';

interface InferencePipelineProps {
  result: FuzzyInferenceResult;
}

const LABELS: FuzzyLabel[] = ['Low', 'Medium', 'High'];

export const InferencePipeline: React.FC<InferencePipelineProps> = ({ result }) => {
  const [showAllRules, setShowAllRules] = useState(false);

  const rulesToShow = showAllRules ? result.evaluatedRules : result.activatedRules;

  return (
    <section id="inference" className="space-y-6">
      <div className="border-b border-slate-200 dark:border-slate-800 pb-4">
        <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
          Mamdani Fuzzy Inference System · 5-Step Mathematical Trace
        </p>
        <h2 className="text-2xl font-semibold text-slate-900 dark:text-slate-100 mt-1">
          Fuzzy Inference Calculations
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 max-w-3xl">
          Live mathematical trace through Fuzzification (3 inputs), Rule Evaluation (27 rules via
          MIN), Mamdani MIN Implication, MAX Aggregation, and Centre of Gravity (COG) Defuzzification.
        </p>
      </div>

      {/* Stage 1 & Stage 2 Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Stage 1: Fuzzification */}
        <div className="lg:col-span-5 bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-5">
          <div>
            <p className="text-xs font-mono font-semibold text-blue-700 dark:text-blue-400">Step 1</p>
            <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
              Fuzzification (3 Inputs)
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Converting crisp inputs into membership degrees μ ∈ [0, 1]
            </p>
          </div>

          {[
            {
              title: 'Household Occupancy',
              value: `${result.occupancy} ${result.occupancy === 1 ? 'Person' : 'People'}`,
              degrees: result.occupancyDegrees,
              keyPrefix: 'occ',
            },
            {
              title: 'Electricity Consumption (Daily)',
              value: `${result.consumption} kWh/day`,
              degrees: result.consumptionDegrees,
              keyPrefix: 'cons',
            },
            {
              title: 'Indoor Temperature',
              value: `${result.temperature} °C`,
              degrees: result.temperatureDegrees,
              keyPrefix: 'temp',
            },
          ].map((input) => (
            <div
              key={input.keyPrefix}
              className="space-y-2.5 pt-3 border-t border-slate-100 dark:border-slate-800"
            >
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium text-slate-800 dark:text-slate-200">{input.title}</span>
                <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100">
                  {input.value}
                </span>
              </div>
              <div className="space-y-2">
                {LABELS.map((label) => {
                  const val = input.degrees[label];
                  return (
                    <div key={`${input.keyPrefix}-${label}`} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className={`font-medium ${FUZZY_COLORS[label].text}`}>{label}</span>
                        <span className="font-mono tabular-nums text-slate-700 dark:text-slate-300 font-semibold">
                          μ = {val.toFixed(4)}
                        </span>
                      </div>
                      <div className="h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-150"
                          style={{
                            width: `${val * 100}%`,
                            backgroundColor: FUZZY_COLORS[label].stroke,
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {/* Stage 2: Rule Evaluation */}
        <div className="lg:col-span-7 bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-xs font-mono font-semibold text-blue-700 dark:text-blue-400">Step 2</p>
              <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                Rule Evaluation (MIN Operator)
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Firing strength αᵢ = min(μ_Occupancy, μ_Consumption, μ_Temperature)
              </p>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs font-mono tabular-nums text-slate-600 dark:text-slate-400">
                Activated: <strong className="text-slate-900 dark:text-slate-100">{result.activatedRules.length}</strong> / 27
              </span>
              <button
                type="button"
                onClick={() => setShowAllRules((prev) => !prev)}
                className="px-2.5 py-1 text-xs font-medium rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors cursor-pointer whitespace-nowrap"
              >
                {showAllRules ? 'Show Activated Only' : 'Show All 27'}
              </button>
            </div>
          </div>

          <div className="overflow-x-auto max-h-[420px] overflow-y-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead className="sticky top-0 bg-white dark:bg-slate-900 z-10">
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                  <th className="py-2 pr-3 font-semibold">Rule</th>
                  <th className="py-2 px-2 font-semibold">MIN(Occ, Cons, Temp)</th>
                  <th className="py-2 px-2 font-semibold">Consequent</th>
                  <th className="py-2 pl-2 text-right font-semibold">Firing Strength (α)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-mono tabular-nums">
                {rulesToShow.map((rule) => (
                  <tr
                    key={`eval-${rule.id}`}
                    className={
                      rule.activated
                        ? 'bg-blue-50/50 dark:bg-blue-950/30 text-slate-900 dark:text-slate-100'
                        : 'text-slate-400 dark:text-slate-500'
                    }
                  >
                    <td className="py-2.5 pr-3 font-semibold">{rule.id}</td>
                    <td className="py-2.5 px-2 whitespace-nowrap">
                      min({rule.occupancyDegree.toFixed(2)}, {rule.consumptionDegree.toFixed(2)},{' '}
                      {rule.temperatureDegree.toFixed(2)})
                    </td>
                    <td className="py-2.5 px-2 font-sans whitespace-nowrap">
                      <span
                        className={`font-medium ${
                          rule.activated ? FUZZY_COLORS[rule.saving].text : 'text-slate-400 dark:text-slate-500'
                        }`}
                      >
                        Saving = {rule.saving}
                      </span>
                    </td>
                    <td className="py-2.5 pl-2 text-right">
                      <div className="inline-flex items-center gap-2">
                        <div className="w-16 h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden hidden sm:block">
                          <div
                            className="h-full rounded-full"
                            style={{
                              width: `${rule.firingStrength * 100}%`,
                              backgroundColor: rule.activated
                                ? FUZZY_COLORS[rule.saving].stroke
                                : '#CBD5E1',
                            }}
                          />
                        </div>
                        <span className={rule.activated ? 'font-bold text-slate-900 dark:text-slate-100' : ''}>
                          {rule.firingStrength.toFixed(4)}
                        </span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Stage 3, 4 & 5: Implication, Aggregation & COG Defuzzification */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-8">
          <AggregationCentroidGraph result={result} />
        </div>

        <div className="lg:col-span-4 bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex flex-col justify-between gap-5">
          <div className="space-y-4">
            <div>
              <p className="text-xs font-mono font-semibold text-blue-700 dark:text-blue-400">
                Steps 3, 4 & 5
              </p>
              <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                Implication, Aggregation & COG
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Mamdani MIN clipping, MAX union, and discrete Centre of Gravity (COG) summation
              </p>
            </div>

            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
              <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Steps 3 & 4: MAX Clipped Output Levels
              </div>
              <div className="grid grid-cols-3 gap-2 font-mono tabular-nums text-xs">
                {LABELS.map((label) => (
                  <div
                    key={`agg-${label}`}
                    className="bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-lg p-2 text-center"
                  >
                    <div className={`font-semibold ${FUZZY_COLORS[label].text}`}>{label}</div>
                    <div className="text-slate-900 dark:text-slate-100 font-bold mt-0.5">
                      {result.clippedHeights[label].toFixed(3)}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-3">
              <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Step 5: Centre of Gravity (COG)
              </div>

              <div className="bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-lg p-3 font-mono text-xs text-slate-800 dark:text-slate-200 space-y-1.5">
                <div className="text-slate-500 dark:text-slate-400">Formula:</div>
                <div className="font-semibold">
                  COG = Σ μ_A(x) · x / Σ μ_A(x)
                </div>
              </div>

              <div className="space-y-2 text-xs font-mono tabular-nums">
                <div className="flex items-center justify-between py-1 border-b border-slate-100 dark:border-slate-800">
                  <span className="text-slate-600 dark:text-slate-400">Numerator (Σ μ·x)</span>
                  <span className="font-semibold text-slate-900 dark:text-slate-100">
                    {result.numeratorAreaMoment.toFixed(2)}
                  </span>
                </div>
                <div className="flex items-center justify-between py-1 border-b border-slate-100 dark:border-slate-800">
                  <span className="text-slate-600 dark:text-slate-400">Denominator (Σ μ)</span>
                  <span className="font-semibold text-slate-900 dark:text-slate-100">
                    {result.denominatorArea.toFixed(4)}
                  </span>
                </div>
                <div className="flex items-center justify-between py-1 border-b border-slate-100 dark:border-slate-800">
                  <span className="text-slate-600 dark:text-slate-400">Sampling Step (Δz)</span>
                  <span className="text-slate-700 dark:text-slate-300">
                    {result.sampleStep}% ({result.sampleCount} pts)
                  </span>
                </div>
                <div className="flex items-center justify-between pt-1">
                  <span className="text-slate-700 dark:text-slate-200 font-sans font-semibold">
                    Final COG Output
                  </span>
                  <span className="text-base font-bold text-slate-900 dark:text-slate-100">
                    {result.crispOutput.toFixed(2)}%
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            Because{' '}
            <span className="font-mono font-semibold text-slate-900 dark:text-slate-100">
              {result.crispOutput.toFixed(2)}%
            </span>{' '}
            falls within <span className="font-mono">{result.classificationRange}</span>, the output
            is classified as{' '}
            <strong className={FUZZY_COLORS[result.classification].text}>
              {result.classification}
            </strong>{' '}
            ({result.classificationDescription})
          </div>
        </div>
      </div>

      {/* Real-Time Full COG (Centre of Gravity) Formula & Worked Calculation */}
      <CogCalculationPanel result={result} />
    </section>
  );
};
