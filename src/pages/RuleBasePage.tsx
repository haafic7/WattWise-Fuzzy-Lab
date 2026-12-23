import React from 'react';
import { FuzzyInferenceResult } from '../utils/fuzzyLogic';
import { RulesSection } from '../components/RulesSection';

interface RuleBasePageProps {
  result: FuzzyInferenceResult;
}

export const RuleBasePage: React.FC<RuleBasePageProps> = ({ result }) => {
  return (
    <div className="space-y-8">
      <div className="border-b border-slate-200 dark:border-slate-800 pb-4">
        <p className="text-xs font-mono font-semibold text-blue-700 dark:text-blue-400">
          Fuzzy Rule Base
        </p>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-100 mt-1">
          27 IF-THEN Fuzzy Rules
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 max-w-3xl">
          Complete 3-input Mamdani rule base organised by Low, Medium, and High Household Occupancy,
          showing live firing strengths for your current simulator settings.
        </p>
      </div>

      {/* How Rules Contribute Card */}
      <div className="bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-800 rounded-xl p-6 grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="space-y-1.5">
          <div className="text-xs font-mono font-semibold text-blue-700 dark:text-blue-400">
            1. Antecedent Evaluation (MIN)
          </div>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            Each rule joins Occupancy, Consumption, and Temperature with logical{' '}
            <strong>AND</strong>. Its firing strength is{' '}
            <span className="font-mono text-xs">min(μ_Occ, μ_Cons, μ_Temp)</span>.
          </p>
        </div>

        <div className="space-y-1.5 md:border-l md:border-slate-200 dark:md:border-slate-800 md:pl-6">
          <div className="text-xs font-mono font-semibold text-amber-700 dark:text-amber-400">
            2. Implication & Aggregation (MAX)
          </div>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            Activated rules (strength &gt; 0) clip their consequent Energy Saving Level curve, and
            all clipped shapes are merged via the <strong>MAX</strong> operator.
          </p>
        </div>

        <div className="space-y-1.5 md:border-l md:border-slate-200 dark:md:border-slate-800 md:pl-6">
          <div className="text-xs font-mono font-semibold text-emerald-700 dark:text-emerald-400">
            3. Overlapping Rule Blending
          </div>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            When inputs fall in overlapping regions, up to 8 rules activate simultaneously,
            producing smooth transitions instead of sudden jumps.
          </p>
        </div>
      </div>

      <RulesSection evaluatedRules={result.evaluatedRules} />
    </div>
  );
};
