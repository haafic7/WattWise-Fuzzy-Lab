import React from 'react';
import { AlertCircle, ArrowRight, CheckCircle2, Info, ShieldCheck } from 'lucide-react';
import { FUZZY_COLORS, FuzzyInferenceResult } from '../utils/fuzzyLogic';
import { generateEnergyRecommendations } from '../utils/recommendations';
import { PageId } from '../types/navigation';

interface RecommendationsPageProps {
  result: FuzzyInferenceResult;
  onNavigate: (page: PageId) => void;
}

export const RecommendationsPage: React.FC<RecommendationsPageProps> = ({
  result,
  onNavigate,
}) => {
  const recommendations = generateEnergyRecommendations(result);

  return (
    <div className="space-y-8">
      <div className="border-b border-slate-200 dark:border-slate-800 pb-4 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-mono font-semibold text-blue-700 dark:text-blue-400">
            Actionable Guidance
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-100 mt-1">
            Energy Recommendations
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 max-w-3xl">
            Practical, comfort-safe household recommendations generated dynamically from your active
            fuzzy inference inputs and Energy Saving Level classification.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('lab')}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-slate-900 dark:bg-blue-600 text-white hover:bg-slate-800 dark:hover:bg-blue-500 transition-colors cursor-pointer whitespace-nowrap"
        >
          Adjust Inputs in Lab
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Current Model State Banner */}
      <div className="bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-800 rounded-xl p-5 grid grid-cols-2 sm:grid-cols-4 gap-4 items-center">
        <div>
          <div className="text-xs text-slate-500 dark:text-slate-400">Household Occupancy</div>
          <div className="text-lg font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
            {result.occupancy} {result.occupancy === 1 ? 'Person' : 'People'}
          </div>
        </div>
        <div>
          <div className="text-xs text-slate-500 dark:text-slate-400">Electricity Consumption</div>
          <div className="text-lg font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
            {result.consumption} kWh/day
          </div>
        </div>
        <div>
          <div className="text-xs text-slate-500 dark:text-slate-400">Indoor Temperature</div>
          <div className="text-lg font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
            {result.temperature} °C
          </div>
        </div>
        <div>
          <div className="text-xs text-slate-500 dark:text-slate-400">Calculated Output</div>
          <div className="text-lg font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
            {result.crispOutput.toFixed(2)}%{' '}
            <span className={`text-sm font-sans ${FUZZY_COLORS[result.classification].text}`}>
              ({result.classification})
            </span>
          </div>
        </div>
      </div>

      {/* Recommendation Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {recommendations.map((rec) => {
          const priorityStyles =
            rec.priority === 'High Priority'
              ? 'text-rose-700 dark:text-rose-400'
              : rec.priority === 'Recommended'
                ? 'text-amber-700 dark:text-amber-400'
                : 'text-emerald-700 dark:text-emerald-400';

          const PriorityIcon =
            rec.priority === 'High Priority'
              ? AlertCircle
              : rec.priority === 'Recommended'
                ? Info
                : CheckCircle2;

          return (
            <article
              key={rec.id}
              className="bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-mono font-medium text-slate-500 dark:text-slate-400">
                    {rec.category}
                  </span>
                  <span className={`inline-flex items-center gap-1 font-semibold ${priorityStyles}`}>
                    <PriorityIcon className="w-3.5 h-3.5 shrink-0" />
                    {rec.priority}
                  </span>
                </div>
                <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                  {rec.title}
                </h2>
                <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                  {rec.action}
                </p>
              </div>

              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                <strong className="text-slate-800 dark:text-slate-200">Why suggested:</strong>{' '}
                {rec.reason}
              </div>
            </article>
          );
        })}
      </div>

      {/* Model Disclaimer */}
      <div className="bg-slate-100/90 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 rounded-xl p-4 flex items-start gap-3 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
        <ShieldCheck className="w-4 h-4 text-slate-700 dark:text-slate-300 shrink-0 mt-0.5" />
        <div>
          <strong className="text-slate-900 dark:text-slate-100">Simulation Disclaimer:</strong>{' '}
          These recommendations are generated dynamically from the WattWise fuzzy logic model to
          support general household efficiency awareness without compromising occupant health,
          safety, or necessary comfort. They are advisory outputs and are not proof of actual
          measured electricity or utility bill savings.
        </div>
      </div>
    </div>
  );
};
