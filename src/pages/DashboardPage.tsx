import React from 'react';
import { ArrowRight, FlaskConical, Thermometer, Users, Zap } from 'lucide-react';
import { FUZZY_COLORS, FuzzyInferenceResult } from '../utils/fuzzyLogic';
import { EvaluationRecord } from '../utils/storage';
import { PageId } from '../types/navigation';
import { OutputGauge } from '../components/OutputGauge';
import { AggregationCentroidGraph } from '../components/AggregationCentroidGraph';

interface DashboardPageProps {
  currentResult: FuzzyInferenceResult;
  evaluations: EvaluationRecord[];
  onNavigate: (page: PageId) => void;
  onLoadEvaluation: (record: EvaluationRecord) => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({
  currentResult,
  evaluations,
  onNavigate,
  onLoadEvaluation,
}) => {
  const latestEval = evaluations[0] ?? null;

  return (
    <div className="space-y-8">
      {/* Welcome Header */}
      <div className="bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-7 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1.5 max-w-2xl">
          <p className="text-xs font-mono font-semibold text-blue-700 dark:text-blue-400">
            WattWise Dashboard · Simulation Overview
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Welcome to WattWise Household Energy Management
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Monitor your active fuzzy simulation state, review recent evaluation records, and jump
            directly into the 3-input Fuzzy Laboratory. All figures below come from local model
            simulations rather than live hardware sensors.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('lab')}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-lg bg-slate-900 dark:bg-blue-600 text-white hover:bg-slate-800 dark:hover:bg-blue-500 transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <FlaskConical className="w-4 h-4" />
          Open Fuzzy Laboratory
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* 4 Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        <div className="bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Household Occupancy</span>
            <Users className="w-4 h-4 text-blue-600 dark:text-blue-400" />
          </div>
          <div className="text-3xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
            {currentResult.occupancy}
            <span className="text-sm font-normal text-slate-500 dark:text-slate-400 ml-1.5">
              {currentResult.occupancy === 1 ? 'Person' : 'People'}
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Simulated input · Domain 0–10 people
          </p>
        </div>

        <div className="bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Electricity Consumption</span>
            <Zap className="w-4 h-4 text-amber-600 dark:text-amber-400" />
          </div>
          <div className="text-3xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
            {currentResult.consumption}
            <span className="text-sm font-normal text-slate-500 dark:text-slate-400 ml-1.5">
              kWh/day
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Daily simulated input · Domain 0–100 kWh
          </p>
        </div>

        <div className="bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Indoor Temperature</span>
            <Thermometer className="w-4 h-4 text-rose-600 dark:text-rose-400" />
          </div>
          <div className="text-3xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
            {currentResult.temperature}
            <span className="text-sm font-normal text-slate-500 dark:text-slate-400 ml-1.5">
              °C
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Simulated input · Domain 16–40 °C
          </p>
        </div>

        <div className="bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Latest Energy Saving Level</span>
            <span className={`font-semibold ${FUZZY_COLORS[currentResult.classification].text}`}>
              {currentResult.classification}
            </span>
          </div>
          <div className="text-3xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
            {currentResult.crispOutput.toFixed(2)}
            <span className="text-sm font-normal text-slate-500 dark:text-slate-400 ml-0.5">%</span>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            {currentResult.classificationDescription} ({currentResult.classificationRange})
          </p>
        </div>
      </div>

      {/* Visual Overview of Latest Evaluation */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-5 bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-800 rounded-xl p-6 flex flex-col justify-between gap-4">
          <div className="flex items-start justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
            <div>
              <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                Active Evaluation Gauge
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {currentResult.activatedRules.length} of 27 fuzzy rules activated
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('recommendations')}
              className="text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline cursor-pointer whitespace-nowrap"
            >
              View Advice →
            </button>
          </div>

          <OutputGauge
            crispOutput={currentResult.crispOutput}
            classification={currentResult.classification}
          />

          <div className="grid grid-cols-3 gap-2 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs font-mono tabular-nums">
            <div className="text-center">
              <div className="text-slate-500 dark:text-slate-400">Occupancy</div>
              <div className="font-semibold text-slate-900 dark:text-slate-100">
                {currentResult.occupancy} ppl
              </div>
            </div>
            <div className="text-center">
              <div className="text-slate-500 dark:text-slate-400">Consumption</div>
              <div className="font-semibold text-slate-900 dark:text-slate-100">
                {currentResult.consumption} kWh
              </div>
            </div>
            <div className="text-center">
              <div className="text-slate-500 dark:text-slate-400">Temp</div>
              <div className="font-semibold text-slate-900 dark:text-slate-100">
                {currentResult.temperature} °C
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          <AggregationCentroidGraph result={currentResult} />
        </div>
      </div>

      {/* Recent Evaluation History */}
      <div className="bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Recent Analysis History
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {latestEval
                ? 'Stored locally in your browser (simulated sample records are clearly marked)'
                : 'No evaluations logged yet'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('reports')}
            className="text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
          >
            Open Analysis & Reports →
          </button>
        </div>

        {evaluations.length === 0 ? (
          <div className="p-8 text-center space-y-3">
            <p className="text-sm text-slate-600 dark:text-slate-400">
              No saved evaluations in history yet.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('lab')}
              className="px-4 py-2 text-xs font-semibold rounded-lg bg-slate-900 dark:bg-blue-600 text-white cursor-pointer"
            >
              Run Evaluation in Fuzzy Lab
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-slate-50/80 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-600 dark:text-slate-400">
                  <th className="py-2.5 px-4">Evaluation</th>
                  <th className="py-2.5 px-4">Date & Time</th>
                  <th className="py-2.5 px-4 text-right">Occupancy</th>
                  <th className="py-2.5 px-4 text-right">Consumption</th>
                  <th className="py-2.5 px-4 text-right">Temp</th>
                  <th className="py-2.5 px-4 text-right">Saving Level</th>
                  <th className="py-2.5 px-4">Class</th>
                  <th className="py-2.5 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-mono tabular-nums text-xs">
                {evaluations.slice(0, 5).map((rec) => (
                  <tr key={rec.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                    <td className="py-3 px-4 font-sans text-slate-900 dark:text-slate-100">
                      <div className="font-medium">
                        {rec.label || 'Fuzzy Lab Evaluation'}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        {rec.isSimulatedSample ? 'Simulated Sample Data' : 'User Evaluation'}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-slate-600 dark:text-slate-400 whitespace-nowrap">
                      {new Date(rec.timestamp).toLocaleString()}
                    </td>
                    <td className="py-3 px-4 text-right text-slate-900 dark:text-slate-100">
                      {rec.occupancy} ppl
                    </td>
                    <td className="py-3 px-4 text-right text-slate-900 dark:text-slate-100">
                      {rec.consumption} kWh
                    </td>
                    <td className="py-3 px-4 text-right text-slate-900 dark:text-slate-100">
                      {rec.temperature} °C
                    </td>
                    <td className="py-3 px-4 text-right font-bold text-slate-900 dark:text-slate-100">
                      {rec.crispOutput.toFixed(2)}%
                    </td>
                    <td className="py-3 px-4 font-sans font-semibold">
                      <span className={FUZZY_COLORS[rec.classification].text}>
                        {rec.classification}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right font-sans">
                      <button
                        type="button"
                        onClick={() => {
                          onLoadEvaluation(rec);
                          onNavigate('lab');
                        }}
                        className="text-blue-600 dark:text-blue-400 font-medium hover:underline cursor-pointer whitespace-nowrap"
                      >
                        Load in Lab
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
