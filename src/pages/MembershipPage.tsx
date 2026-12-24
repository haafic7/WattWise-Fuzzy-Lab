import React from 'react';
import {
  formatMFParams,
  FUZZY_COLORS,
  fuzzifyVariable,
  FuzzyInferenceResult,
  FuzzyLabel,
  VARIABLES,
} from '../utils/fuzzyLogic';
import { MembershipGraph } from '../components/MembershipGraph';

interface MembershipPageProps {
  result: FuzzyInferenceResult;
}

const LABELS: FuzzyLabel[] = ['Low', 'Medium', 'High'];

const SECTIONS: Array<{
  key: 'occupancy' | 'consumption' | 'temperature' | 'saving';
  number: string;
  role: string;
  explanation: string;
}> = [
  {
    key: 'occupancy',
    number: '1',
    role: 'Input Variable 1',
    explanation:
      'Models the number of people in the household (0–10). Low occupancy uses a left-shoulder trapezoid (0, 0, 2, 4), Medium peaks smoothly at 5 people with a triangle (2, 5, 8), and High uses a right-shoulder trapezoid (6, 8, 10, 10). Overlapping zones at 2–4 and 6–8 allow gradual transitions.',
  },
  {
    key: 'consumption',
    number: '2',
    role: 'Input Variable 2',
    explanation:
      'Models daily household electricity consumption (0–100 kWh/day). Low consumption covers 0–40 kWh, Medium peaks at 50 kWh (20, 50, 80), and High captures heavy loads from 60 to 100 kWh.',
  },
  {
    key: 'temperature',
    number: '3',
    role: 'Input Variable 3',
    explanation:
      'Models indoor ambient temperature (16–40 °C). Low temperature (16, 16, 20, 24) represents cool conditions needing minimal cooling, Medium (20, 28, 34) represents comfortable-to-warm indoor temperatures, and High (30, 34, 40, 40) captures hot conditions that raise cooling demand.',
  },
  {
    key: 'saving',
    number: '4',
    role: 'Output Variable',
    explanation:
      'Models the recommended Energy Saving Level (0–100%). Low (0, 0, 20, 40), Medium (30, 50, 70), and High (60, 80, 100, 100) are clipped during Mamdani implication, combined with MAX aggregation, and defuzzified using the Centre of Gravity (COG) method.',
  },
];

export const MembershipPage: React.FC<MembershipPageProps> = ({ result }) => {
  const degreesMap = {
    occupancy: result.occupancyDegrees,
    consumption: result.consumptionDegrees,
    temperature: result.temperatureDegrees,
    saving: fuzzifyVariable(result.crispOutput, VARIABLES.saving),
  };

  const currentMap = {
    occupancy: result.occupancy,
    consumption: result.consumption,
    temperature: result.temperature,
    saving: result.crispOutput,
  };

  return (
    <div className="space-y-8">
      <div className="border-b border-slate-200 dark:border-slate-800 pb-4">
        <p className="text-xs font-mono font-semibold text-blue-700 dark:text-blue-400">
          Fuzzy Sets & Curves
        </p>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-100 mt-1">
          Membership Functions
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 max-w-3xl">
          Interactive trapezoidal and triangular membership functions for all three input variables
          and the output variable. Hover over any graph to inspect membership degrees along the axis.
        </p>
      </div>

      <div className="space-y-8">
        {SECTIONS.map((sec) => {
          const variable = VARIABLES[sec.key];
          return (
            <section
              key={sec.key}
              className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
            >
              <div className="lg:col-span-7">
                <MembershipGraph
                  variable={variable}
                  currentValue={currentMap[sec.key]}
                  degrees={degreesMap[sec.key]}
                  markerLabel={sec.key === 'saving' ? 'COG Output' : 'Current Input'}
                />
              </div>

              <div className="lg:col-span-5 bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
                <div>
                  <div className="text-xs font-mono font-semibold text-slate-500 dark:text-slate-400">
                    {sec.number}. {sec.role}
                  </div>
                  <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
                    {variable.name}
                  </h2>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mt-2">
                    {sec.explanation}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
                  <div className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
                    Exact Engine Parameters ({variable.min}–{variable.max} {variable.unit})
                  </div>
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                        <th className="py-2 pr-2">Category</th>
                        <th className="py-2 px-2">Type</th>
                        <th className="py-2 pl-2 text-right">Parameters</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-mono tabular-nums">
                      {LABELS.map((label) => {
                        const def = variable.sets[label];
                        return (
                          <tr key={label}>
                            <td className={`py-2 pr-2 font-sans font-semibold ${FUZZY_COLORS[label].text}`}>
                              {label}
                            </td>
                            <td className="py-2 px-2 font-sans text-slate-700 dark:text-slate-300 capitalize">
                              {def.type}
                            </td>
                            <td className="py-2 pl-2 text-right text-slate-900 dark:text-slate-100">
                              {formatMFParams(def).replace(/^(Trapezoidal|Triangular)\s*/, '')}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
};
