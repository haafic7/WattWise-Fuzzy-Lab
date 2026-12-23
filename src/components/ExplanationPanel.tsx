import React from 'react';
import { FUZZY_COLORS, FuzzyInferenceResult, FuzzyLabel } from '../utils/fuzzyLogic';

interface ExplanationPanelProps {
  result: FuzzyInferenceResult;
}

function describeNonZeroDegrees(degrees: Record<FuzzyLabel, number>): string {
  const active = (['Low', 'Medium', 'High'] as FuzzyLabel[])
    .filter((k) => degrees[k] > 0)
    .map((k) => `${k} (${degrees[k].toFixed(3)})`);
  return active.join(' and ');
}

export const ExplanationPanel: React.FC<ExplanationPanelProps> = ({ result }) => {
  const {
    occupancy,
    consumption,
    temperature,
    occupancyDegrees,
    consumptionDegrees,
    temperatureDegrees,
    activatedRules,
    clippedHeights,
    numeratorAreaMoment,
    denominatorArea,
    crispOutput,
    classification,
    classificationRange,
    classificationDescription,
  } = result;

  const activeOutputSets = (['Low', 'Medium', 'High'] as FuzzyLabel[]).filter(
    (k) => clippedHeights[k] > 0
  );

  return (
    <section id="explanation" className="space-y-6">
      <div className="border-b border-slate-200 dark:border-slate-800 pb-4">
        <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
          Interactive Educational Walkthrough
        </p>
        <h2 className="text-2xl font-semibold text-slate-900 dark:text-slate-100 mt-1">
          How Was This Output Produced?
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 max-w-3xl">
          Step-by-step explanation of how WattWise processed your three inputs across 27 Mamdani
          IF-THEN rules to generate the final Energy Saving Level.
        </p>
      </div>

      <div className="bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-800 rounded-xl p-6 md:p-8 space-y-6">
        {/* Step 1: Current Crisp Inputs */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pb-6 border-b border-slate-100 dark:border-slate-800">
          <div className="space-y-1.5">
            <div className="text-xs font-mono font-semibold text-slate-500 dark:text-slate-400">
              01. Input 1 — Household Occupancy
            </div>
            <div className="text-lg font-semibold text-slate-900 dark:text-slate-100 font-mono tabular-nums">
              {occupancy} {occupancy === 1 ? 'person' : 'people'}
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Evaluated within the 0–10 people domain.
            </p>
          </div>

          <div className="space-y-1.5">
            <div className="text-xs font-mono font-semibold text-slate-500 dark:text-slate-400">
              02. Input 2 — Electricity Consumption (Daily)
            </div>
            <div className="text-lg font-semibold text-slate-900 dark:text-slate-100 font-mono tabular-nums">
              {consumption} kWh/day
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Daily 24-hour energy use within the 0–100 kWh/day domain.
            </p>
          </div>

          <div className="space-y-1.5">
            <div className="text-xs font-mono font-semibold text-slate-500 dark:text-slate-400">
              03. Input 3 — Indoor Temperature
            </div>
            <div className="text-lg font-semibold text-slate-900 dark:text-slate-100 font-mono tabular-nums">
              {temperature} °C
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Ambient indoor temperature within the 16–40 °C domain.
            </p>
          </div>
        </div>

        {/* Step 2: Fuzzification */}
        <div className="space-y-3 pb-6 border-b border-slate-100 dark:border-slate-800">
          <div className="text-xs font-mono font-semibold text-slate-500 dark:text-slate-400">
            04. Fuzzification & Membership Degrees (Low, Medium, High)
          </div>
          <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
            Each crisp input is mapped onto its Low, Medium, and High membership functions to
            obtain membership degrees between 0 and 1:
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1">
            {[
              {
                name: `Household Occupancy (${occupancy} ppl)`,
                degrees: occupancyDegrees,
              },
              {
                name: `Electricity Consumption (${consumption} kWh/day)`,
                degrees: consumptionDegrees,
              },
              {
                name: `Indoor Temperature (${temperature} °C)`,
                degrees: temperatureDegrees,
              },
            ].map((item) => (
              <div
                key={item.name}
                className="bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-lg p-4 space-y-2"
              >
                <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {item.name}
                </div>
                <div className="grid grid-cols-3 gap-2 font-mono tabular-nums text-xs">
                  <div>
                    <span className="text-blue-700 dark:text-blue-400 font-semibold">Low:</span>{' '}
                    {item.degrees.Low.toFixed(3)}
                  </div>
                  <div>
                    <span className="text-amber-700 dark:text-amber-400 font-semibold">Med:</span>{' '}
                    {item.degrees.Medium.toFixed(3)}
                  </div>
                  <div>
                    <span className="text-emerald-700 dark:text-emerald-400 font-semibold">High:</span>{' '}
                    {item.degrees.High.toFixed(3)}
                  </div>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  Active sets: <strong>{describeNonZeroDegrees(item.degrees)}</strong>.
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Step 3: Activated Rules & Implication */}
        <div className="space-y-3 pb-6 border-b border-slate-100 dark:border-slate-800">
          <div className="text-xs font-mono font-semibold text-slate-500 dark:text-slate-400">
            05. Activated IF-THEN Rules & Mamdani MIN Implication
          </div>
          <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
            Out of the 27 fuzzy rules,{' '}
            <strong>
              {activatedRules.length} {activatedRules.length === 1 ? 'rule is' : 'rules are'}
            </strong>{' '}
            activated using the <strong>MIN</strong> operator across all three input conditions:
          </p>

          <ul className="grid grid-cols-1 md:grid-cols-2 gap-2.5 pt-1">
            {activatedRules.map((rule) => (
              <li
                key={`exp-${rule.id}`}
                className="bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-lg p-3.5 text-sm text-slate-700 dark:text-slate-300 space-y-1"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-semibold text-slate-900 dark:text-slate-100 text-xs">
                    {rule.id}: {rule.occupancy} / {rule.consumption} / {rule.temperature} →{' '}
                    <span className={FUZZY_COLORS[rule.saving].text}>{rule.saving}</span>
                  </span>
                  <span className="font-mono tabular-nums text-xs font-semibold text-slate-900 dark:text-slate-100">
                    min({rule.occupancyDegree.toFixed(2)}, {rule.consumptionDegree.toFixed(2)},{' '}
                    {rule.temperatureDegree.toFixed(2)}) = {rule.firingStrength.toFixed(3)}
                  </span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  Clips the <strong>{rule.saving}</strong> output fuzzy set at{' '}
                  <span className="font-mono">{rule.firingStrength.toFixed(3)}</span>.
                </p>
              </li>
            ))}
          </ul>
        </div>

        {/* Step 4 & 5: Aggregation & Centroid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-6 border-b border-slate-100 dark:border-slate-800">
          <div className="space-y-2">
            <div className="text-xs font-mono font-semibold text-slate-500 dark:text-slate-400">
              06. Output Aggregation (MAX Operator)
            </div>
            <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              The clipped output sets (currently{' '}
              <strong>{activeOutputSets.join(', ') || 'None'}</strong>) are merged into a single
              composite curve across 0–100% by taking the <strong>MAX</strong> height at every
              point.
            </p>
            <div className="text-xs font-mono text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-lg p-3">
              Max clipped heights — Low: {clippedHeights.Low.toFixed(3)} · Medium:{' '}
              {clippedHeights.Medium.toFixed(3)} · High: {clippedHeights.High.toFixed(3)}
            </div>
          </div>

          <div className="space-y-2">
            <div className="text-xs font-mono font-semibold text-slate-500 dark:text-slate-400">
              07. Centroid Defuzzification (Center of Area)
            </div>
            <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              Integrating the aggregated area at a 0.05% step resolution determines its exact
              geometric balance point:
            </p>
            <div className="text-xs font-mono text-slate-800 dark:text-slate-200 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-lg p-3 tabular-nums">
              z* = {numeratorAreaMoment.toFixed(2)} / {denominatorArea.toFixed(4)} ={' '}
              <strong className="text-slate-900 dark:text-slate-100">
                {crispOutput.toFixed(2)}%
              </strong>
            </div>
          </div>
        </div>

        {/* Final Classification */}
        <div className="space-y-2">
          <div className="text-xs font-mono font-semibold text-slate-500 dark:text-slate-400">
            08. Final Energy Saving Classification
          </div>
          <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
            The final crisp Energy Saving Level is{' '}
            <strong className="font-mono text-slate-900 dark:text-slate-100">
              {crispOutput.toFixed(2)}%
            </strong>
            , placing it within the <strong>{classificationRange}</strong> band and classifying it as{' '}
            <strong className={FUZZY_COLORS[classification].text}>{classification}</strong> (
            {classificationDescription}).
          </p>
        </div>
      </div>
    </section>
  );
};
