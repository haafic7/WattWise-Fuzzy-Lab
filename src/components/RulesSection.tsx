import React, { useMemo, useState } from 'react';
import { CheckCircle2, CircleDashed, Search } from 'lucide-react';
import { EvaluatedRule, FUZZY_COLORS, FuzzyLabel } from '../utils/fuzzyLogic';

interface RulesSectionProps {
  evaluatedRules: EvaluatedRule[];
  title?: string;
  subtitle?: string;
}

const OCCUPANCY_GROUPS: Array<{ label: FuzzyLabel; heading: string; range: string }> = [
  { label: 'Low', heading: 'Low Household Occupancy', range: 'Rules R1–R9' },
  { label: 'Medium', heading: 'Medium Household Occupancy', range: 'Rules R10–R18' },
  { label: 'High', heading: 'High Household Occupancy', range: 'Rules R19–R27' },
];

export const RulesSection: React.FC<RulesSectionProps> = ({
  evaluatedRules,
  title = 'IF-THEN Fuzzy Rules (27 Rules)',
  subtitle = 'Complete Mamdani rule base mapping Household Occupancy, Electricity Consumption, and Indoor Temperature to an Energy Saving Level using the MIN operator.',
}) => {
  const [activationFilter, setActivationFilter] = useState<'all' | 'activated'>('all');
  const [occupancyFilter, setOccupancyFilter] = useState<'All' | FuzzyLabel>('All');
  const [searchQuery, setSearchQuery] = useState('');

  const activatedCount = evaluatedRules.filter((r) => r.activated).length;

  const filteredRules = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return evaluatedRules.filter((rule) => {
      if (activationFilter === 'activated' && !rule.activated) return false;
      if (occupancyFilter !== 'All' && rule.occupancy !== occupancyFilter) return false;
      if (q) {
        const hay = `${rule.id} ${rule.statement}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [evaluatedRules, activationFilter, occupancyFilter, searchQuery]);

  const groupsToRender = OCCUPANCY_GROUPS.filter((g) => {
    if (occupancyFilter !== 'All' && g.label !== occupancyFilter) return false;
    return filteredRules.some((r) => r.occupancy === g.label);
  });

  return (
    <section id="rules" className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Mamdani Rule Base · 3 Inputs × 3 Fuzzy Sets = 27 Rules
          </p>
          <h2 className="text-2xl font-semibold text-slate-900 dark:text-slate-100 mt-1">{title}</h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 max-w-3xl">{subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter rules (e.g. R14, High)..."
              aria-label="Search fuzzy rules"
              className="pl-8 pr-3 py-1.5 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/30 w-48"
            />
          </div>

          <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700">
            {(['All', 'Low', 'Medium', 'High'] as const).map((grp) => (
              <button
                key={grp}
                type="button"
                onClick={() => setOccupancyFilter(grp)}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  occupancyFilter === grp
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                {grp === 'All' ? 'All Groups' : grp}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700">
            <button
              type="button"
              onClick={() => setActivationFilter('all')}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activationFilter === 'all'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              All 27
            </button>
            <button
              type="button"
              onClick={() => setActivationFilter('activated')}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activationFilter === 'activated'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              Activated ({activatedCount})
            </button>
          </div>
        </div>
      </div>

      {groupsToRender.length === 0 ? (
        <div className="bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-800 rounded-xl p-8 text-center space-y-2">
          <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
            No fuzzy rules match your current search or filter.
          </p>
          <button
            type="button"
            onClick={() => {
              setActivationFilter('all');
              setOccupancyFilter('All');
              setSearchQuery('');
            }}
            className="text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
          >
            Reset rule filters
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {groupsToRender.map((group) => {
            const groupRules = filteredRules.filter((r) => r.occupancy === group.label);
            const groupActiveCount = groupRules.filter((r) => r.activated).length;

            return (
              <div
                key={group.label}
                className="bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden"
              >
                <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 bg-slate-50/80 dark:bg-slate-800/50">
                  <div className="flex items-center gap-2.5">
                    <span className={`text-sm font-semibold ${FUZZY_COLORS[group.label].text}`}>
                      {group.heading}
                    </span>
                    <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
                      · {group.range}
                    </span>
                  </div>
                  <span className="text-xs font-mono tabular-nums text-slate-600 dark:text-slate-400">
                    {groupActiveCount} active in view
                  </span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-sm">
                    <thead>
                      <tr className="border-b border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-600 dark:text-slate-400">
                        <th className="py-2.5 px-4">Rule</th>
                        <th className="py-2.5 px-4">Occupancy</th>
                        <th className="py-2.5 px-4">Consumption</th>
                        <th className="py-2.5 px-4">Temperature</th>
                        <th className="py-2.5 px-4">Energy Saving Level</th>
                        <th className="py-2.5 px-4 hidden xl:table-cell">IF-THEN Condition</th>
                        <th className="py-2.5 px-4 text-right">Strength (α)</th>
                        <th className="py-2.5 px-4">State</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                      {groupRules.map((rule) => (
                        <tr
                          key={rule.id}
                          className={`transition-colors ${
                            rule.activated
                              ? 'bg-blue-50/50 dark:bg-blue-950/30 text-slate-900 dark:text-slate-100'
                              : 'text-slate-500 dark:text-slate-400'
                          }`}
                        >
                          <td className="py-2.5 px-4 font-mono font-semibold text-slate-900 dark:text-slate-100">
                            {rule.id}
                          </td>
                          <td className="py-2.5 px-4 whitespace-nowrap">
                            <span className={`font-medium ${FUZZY_COLORS[rule.occupancy].text}`}>
                              {rule.occupancy}
                            </span>
                            <span className="ml-1 font-mono tabular-nums text-xs text-slate-500 dark:text-slate-400">
                              ({rule.occupancyDegree.toFixed(2)})
                            </span>
                          </td>
                          <td className="py-2.5 px-4 whitespace-nowrap">
                            <span className={`font-medium ${FUZZY_COLORS[rule.consumption].text}`}>
                              {rule.consumption}
                            </span>
                            <span className="ml-1 font-mono tabular-nums text-xs text-slate-500 dark:text-slate-400">
                              ({rule.consumptionDegree.toFixed(2)})
                            </span>
                          </td>
                          <td className="py-2.5 px-4 whitespace-nowrap">
                            <span className={`font-medium ${FUZZY_COLORS[rule.temperature].text}`}>
                              {rule.temperature}
                            </span>
                            <span className="ml-1 font-mono tabular-nums text-xs text-slate-500 dark:text-slate-400">
                              ({rule.temperatureDegree.toFixed(2)})
                            </span>
                          </td>
                          <td className="py-2.5 px-4 whitespace-nowrap">
                            <span className={`font-semibold ${FUZZY_COLORS[rule.saving].text}`}>
                              {rule.saving}
                            </span>
                          </td>
                          <td className="py-2.5 px-4 text-xs hidden xl:table-cell max-w-md">
                            {rule.statement}
                          </td>
                          <td className="py-2.5 px-4 text-right font-mono tabular-nums">
                            <span
                              className={`font-semibold ${
                                rule.activated
                                  ? 'text-slate-900 dark:text-slate-100'
                                  : 'text-slate-400 dark:text-slate-500'
                              }`}
                            >
                              {rule.firingStrength.toFixed(3)}
                            </span>
                          </td>
                          <td className="py-2.5 px-4 whitespace-nowrap">
                            {rule.activated ? (
                              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                                Activated
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1.5 text-xs text-slate-400 dark:text-slate-500">
                                <CircleDashed className="w-3.5 h-3.5 shrink-0" />
                                Inactive
                              </span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};
