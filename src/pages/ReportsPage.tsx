import React, { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Download,
  Eye,
  FileText,
  FlaskConical,
  GitCompare,
  Printer,
  Trash2,
  X,
} from 'lucide-react';
import { FUZZY_COLORS, runMamdaniInference } from '../utils/fuzzyLogic';
import { EvaluationRecord } from '../utils/storage';
import { PageId } from '../types/navigation';

interface ReportsPageProps {
  evaluations: EvaluationRecord[];
  onLoadEvaluation: (record: EvaluationRecord) => void;
  onDeleteEvaluation: (id: string) => void;
  onNavigate: (page: PageId) => void;
}

export const ReportsPage: React.FC<ReportsPageProps> = ({
  evaluations,
  onLoadEvaluation,
  onDeleteEvaluation,
  onNavigate,
}) => {
  const [selectedDetailId, setSelectedDetailId] = useState<string | null>(null);
  const [compareAId, setCompareAId] = useState<string>(evaluations[0]?.id ?? '');
  const [compareBId, setCompareBId] = useState<string>(
    evaluations[1]?.id ?? evaluations[0]?.id ?? ''
  );

  const detailRecord = useMemo(
    () => evaluations.find((e) => e.id === selectedDetailId) ?? null,
    [evaluations, selectedDetailId]
  );

  const detailInference = useMemo(() => {
    if (!detailRecord) return null;
    return runMamdaniInference(
      detailRecord.occupancy,
      detailRecord.consumption,
      detailRecord.temperature
    );
  }, [detailRecord]);

  const resolvedCompareA = useMemo(
    () => evaluations.find((e) => e.id === compareAId) ?? evaluations[0] ?? null,
    [evaluations, compareAId]
  );

  const resolvedCompareB = useMemo(
    () =>
      evaluations.find((e) => e.id === compareBId) ??
      evaluations[1] ??
      evaluations[0] ??
      null,
    [evaluations, compareBId]
  );

  const handleExportCSV = () => {
    const headers = [
      'ID',
      'Label',
      'Data Source',
      'Timestamp',
      'Occupancy (People)',
      'Consumption (kWh/day)',
      'Temperature (C)',
      'Energy Saving Level (%)',
      'Classification',
      'Activated Rules',
    ];

    const escapeCsv = (val: string | number) => {
      const s = String(val);
      return `"${s.replace(/"/g, '""')}"`;
    };

    const rows = evaluations.map((rec) =>
      [
        rec.id,
        rec.label || 'Fuzzy Lab Evaluation',
        rec.isSimulatedSample ? 'Simulated Sample Data' : 'User Evaluation',
        rec.timestamp,
        rec.occupancy,
        rec.consumption,
        rec.temperature,
        rec.crispOutput.toFixed(2),
        rec.classification,
        rec.activatedRuleIds.join('; '),
      ]
        .map(escapeCsv)
        .join(',')
    );

    const csvContent = [headers.map(escapeCsv).join(','), ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `wattwise-energy-report-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handlePrint = () => {
    window.print();
  };

  // Chart data (chronological order for chart, max 12 recent items)
  const chartItems = useMemo(() => {
    return [...evaluations].slice(0, 12).reverse();
  }, [evaluations]);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="border-b border-slate-200 dark:border-slate-800 pb-4 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-mono font-semibold text-blue-700 dark:text-blue-400">
            WattWise · Evaluation History & Export
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-100 mt-1">
            Analysis & Reports
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 max-w-3xl">
            Review saved fuzzy evaluations, compare scenarios side by side, and print or export
            structured reports.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 no-print">
          <button
            type="button"
            onClick={handleExportCSV}
            disabled={evaluations.length === 0}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-45 disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </button>
          <button
            type="button"
            onClick={handlePrint}
            disabled={evaluations.length === 0}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg bg-slate-900 dark:bg-blue-600 text-white hover:bg-slate-800 dark:hover:bg-blue-500 disabled:opacity-45 disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            Print / Save as PDF
          </button>
        </div>
      </div>

      {/* Local Storage & Simulated Data Notice */}
      <div className="bg-slate-50/95 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <FileText className="w-4 h-4 text-blue-600 dark:text-blue-400 mt-0.5 shrink-0" />
          <div className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            <strong className="text-slate-900 dark:text-slate-100">Local Browser Storage:</strong>{' '}
            Evaluation records are stored locally in your browser via{' '}
            <code className="font-mono text-[11px]">localStorage</code> (not on a remote server).
            Initial sample entries are clearly labelled as <strong>Simulated Sample Data</strong>.
          </div>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('lab')}
          className="no-print inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer shrink-0"
        >
          <FlaskConical className="w-3.5 h-3.5" />
          New Evaluation in Lab
        </button>
      </div>

      {/* Trend Chart */}
      {chartItems.length > 0 && (
        <section className="bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                Energy Saving Level Trend ({chartItems.length}{' '}
                {chartItems.length === 1 ? 'Evaluation' : 'Evaluations'})
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Chronological comparison of calculated Energy Saving Level (0–100%)
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs font-mono">
              <span className="text-blue-700 dark:text-blue-300">Low (0–39%)</span>
              <span className="text-amber-700 dark:text-amber-300">Medium (40–69%)</span>
              <span className="text-emerald-700 dark:text-emerald-300">High (70–100%)</span>
            </div>
          </div>

          <div className="w-full overflow-x-auto">
            <svg
              viewBox="0 0 760 220"
              className="w-full min-w-[520px] h-auto"
              role="img"
              aria-label="Bar chart of saved Energy Saving Level evaluations"
            >
              {/* Threshold horizontal guides */}
              {[0, 40, 70, 100].map((val) => {
                const y = 180 - (val / 100) * 150;
                return (
                  <g key={val}>
                    <line
                      x1="44"
                      y1={y}
                      x2="740"
                      y2={y}
                      className="stroke-slate-200 dark:stroke-slate-800"
                      strokeDasharray={val === 40 || val === 70 ? '4 4' : undefined}
                      strokeWidth="1"
                    />
                    <text
                      x="38"
                      y={y + 4}
                      textAnchor="end"
                      className="fill-slate-500 dark:fill-slate-400 font-mono text-[10px]"
                    >
                      {val}%
                    </text>
                  </g>
                );
              })}

              {chartItems.map((rec, idx) => {
                const slotW = 680 / Math.max(chartItems.length, 1);
                const barW = Math.min(44, Math.max(16, slotW * 0.55));
                const cx = 52 + slotW * idx + slotW / 2;
                const barH = (rec.crispOutput / 100) * 150;
                const y = 180 - barH;
                const fillColor = FUZZY_COLORS[rec.classification].stroke;

                return (
                  <g key={rec.id}>
                    <rect
                      x={cx - barW / 2}
                      y={y}
                      width={barW}
                      height={Math.max(2, barH)}
                      rx="4"
                      fill={fillColor}
                      opacity="0.88"
                    />
                    <text
                      x={cx}
                      y={y - 6}
                      textAnchor="middle"
                      className="fill-slate-800 dark:fill-slate-200 font-mono text-[10px] font-semibold"
                    >
                      {rec.crispOutput.toFixed(1)}%
                    </text>
                    <text
                      x={cx}
                      y={198}
                      textAnchor="middle"
                      className="fill-slate-500 dark:fill-slate-400 font-mono text-[10px]"
                    >
                      #{idx + 1}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </section>
      )}

      {/* Evaluation History Table */}
      <section className="bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Saved Evaluation Records ({evaluations.length})
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Select any record to inspect its full rule firing breakdown or reload it into the
              Fuzzy Laboratory
            </p>
          </div>
        </div>

        {evaluations.length === 0 ? (
          <div className="p-8 text-center space-y-3">
            <p className="text-sm text-slate-600 dark:text-slate-400">
              No evaluation records found. Run a calculation in the Fuzzy Laboratory to record your
              first analysis.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('lab')}
              className="no-print inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-slate-900 dark:bg-blue-600 text-white cursor-pointer"
            >
              <FlaskConical className="w-3.5 h-3.5" />
              Open Fuzzy Laboratory
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-slate-50/90 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-600 dark:text-slate-400">
                  <th className="py-3 px-4">Scenario / Source</th>
                  <th className="py-3 px-4">Date & Time</th>
                  <th className="py-3 px-4 text-right">Occupancy</th>
                  <th className="py-3 px-4 text-right">Consumption</th>
                  <th className="py-3 px-4 text-right">Temp</th>
                  <th className="py-3 px-4 text-right">Saving Level</th>
                  <th className="py-3 px-4">Classification</th>
                  <th className="py-3 px-4 text-right no-print">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                {evaluations.map((rec) => {
                  const isSelected = detailRecord?.id === rec.id;
                  return (
                    <tr
                      key={rec.id}
                      className={`transition-colors ${
                        isSelected
                          ? 'bg-blue-50/60 dark:bg-blue-950/30'
                          : 'hover:bg-slate-50/70 dark:hover:bg-slate-800/40'
                      }`}
                    >
                      <td className="py-3 px-4">
                        <div className="font-medium text-slate-900 dark:text-slate-100">
                          {rec.label || 'Fuzzy Lab Evaluation'}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">
                          {rec.isSimulatedSample ? 'Simulated Sample Data' : 'User Evaluation'}
                        </div>
                      </td>
                      <td className="py-3 px-4 font-mono tabular-nums text-slate-600 dark:text-slate-400 whitespace-nowrap">
                        {new Date(rec.timestamp).toLocaleString()}
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-900 dark:text-slate-100">
                        {rec.occupancy} ppl
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-900 dark:text-slate-100">
                        {rec.consumption} kWh
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-900 dark:text-slate-100">
                        {rec.temperature} °C
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums font-bold text-slate-900 dark:text-slate-100">
                        {rec.crispOutput.toFixed(2)}%
                      </td>
                      <td className="py-3 px-4 font-semibold">
                        <span className={FUZZY_COLORS[rec.classification].text}>
                          {rec.classification}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right no-print">
                        <div className="inline-flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              setSelectedDetailId(isSelected ? null : rec.id)
                            }
                            className="inline-flex items-center gap-1 px-2 py-1 rounded border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                            title="View calculation details"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>{isSelected ? 'Hide' : 'Details'}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              onLoadEvaluation(rec);
                              onNavigate('lab');
                            }}
                            className="inline-flex items-center gap-1 px-2 py-1 rounded border border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-300 hover:bg-blue-50 dark:hover:bg-blue-950/50 cursor-pointer"
                            title="Load inputs into Fuzzy Laboratory"
                          >
                            <ArrowUpRight className="w-3.5 h-3.5" />
                            <span>Load</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              if (selectedDetailId === rec.id) {
                                setSelectedDetailId(null);
                              }
                              onDeleteEvaluation(rec.id);
                            }}
                            className="inline-flex items-center p-1 rounded border border-rose-200 dark:border-rose-900/60 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
                            aria-label={`Delete evaluation ${rec.label || rec.id}`}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Detailed Record Inspection Panel */}
      {detailRecord && detailInference && (
        <section className="bg-white/95 dark:bg-slate-900/95 border border-blue-200 dark:border-blue-900 rounded-xl p-5 sm:p-6 space-y-5">
          <div className="flex items-start justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
            <div>
              <p className="text-xs font-mono font-semibold text-blue-700 dark:text-blue-400">
                Detailed Evaluation Breakdown ·{' '}
                {detailRecord.isSimulatedSample ? 'Simulated Sample Data' : 'User Evaluation'}
              </p>
              <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
                {detailRecord.label || 'Fuzzy Lab Evaluation'}
              </h3>
              <p className="text-xs font-mono text-slate-500 dark:text-slate-400 mt-0.5">
                Recorded: {new Date(detailRecord.timestamp).toLocaleString()}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSelectedDetailId(null)}
              className="no-print p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-slate-900 dark:hover:text-slate-100 cursor-pointer"
              aria-label="Close details"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs font-mono tabular-nums">
            <div className="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
              <div className="text-slate-500 dark:text-slate-400 font-sans">Occupancy</div>
              <div className="text-lg font-bold text-slate-900 dark:text-slate-100 mt-0.5">
                {detailRecord.occupancy} ppl
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                L:{detailInference.occupancyDegrees.Low.toFixed(2)} · M:
                {detailInference.occupancyDegrees.Medium.toFixed(2)} · H:
                {detailInference.occupancyDegrees.High.toFixed(2)}
              </div>
            </div>
            <div className="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
              <div className="text-slate-500 dark:text-slate-400 font-sans">Consumption</div>
              <div className="text-lg font-bold text-slate-900 dark:text-slate-100 mt-0.5">
                {detailRecord.consumption} kWh/day
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                L:{detailInference.consumptionDegrees.Low.toFixed(2)} · M:
                {detailInference.consumptionDegrees.Medium.toFixed(2)} · H:
                {detailInference.consumptionDegrees.High.toFixed(2)}
              </div>
            </div>
            <div className="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
              <div className="text-slate-500 dark:text-slate-400 font-sans">Indoor Temp</div>
              <div className="text-lg font-bold text-slate-900 dark:text-slate-100 mt-0.5">
                {detailRecord.temperature} °C
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                L:{detailInference.temperatureDegrees.Low.toFixed(2)} · M:
                {detailInference.temperatureDegrees.Medium.toFixed(2)} · H:
                {detailInference.temperatureDegrees.High.toFixed(2)}
              </div>
            </div>
            <div className="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
              <div className="text-slate-500 dark:text-slate-400 font-sans">Energy Saving Level</div>
              <div className="text-lg font-bold text-slate-900 dark:text-slate-100 mt-0.5">
                {detailInference.crispOutput.toFixed(2)}%
              </div>
              <div
                className={`text-[11px] font-sans font-semibold mt-1 ${FUZZY_COLORS[detailInference.classification].text}`}
              >
                {detailInference.classification} ({detailInference.classificationRange})
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <h4 className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Activated Fuzzy Rules ({detailInference.activatedRules.length} of 27)
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {detailInference.activatedRules.map((rule) => (
                <div
                  key={rule.id}
                  className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 text-xs flex items-center justify-between gap-2"
                >
                  <span className="text-slate-700 dark:text-slate-300">
                    <strong className="font-mono text-slate-900 dark:text-slate-100">
                      {rule.id}
                    </strong>
                    : {rule.occupancy} / {rule.consumption} / {rule.temperature} →{' '}
                    <strong className={FUZZY_COLORS[rule.saving].text}>{rule.saving}</strong>
                  </span>
                  <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100 shrink-0">
                    α={rule.firingStrength.toFixed(3)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Side-by-Side Comparison */}
      {evaluations.length >= 2 && resolvedCompareA && resolvedCompareB && (
        <section className="bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
            <div className="flex items-center gap-2">
              <GitCompare className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              <div>
                <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                  Side-by-Side Scenario Comparison
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Compare any two saved evaluations to measure input and Energy Saving Level deltas
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 no-print">
            <div>
              <label
                htmlFor="compare-a"
                className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5"
              >
                Evaluation A (Baseline)
              </label>
              <select
                id="compare-a"
                value={resolvedCompareA.id}
                onChange={(e) => setCompareAId(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
              >
                {evaluations.map((rec) => (
                  <option key={rec.id} value={rec.id}>
                    {rec.label || 'Fuzzy Lab Evaluation'} — {rec.crispOutput.toFixed(2)}% (
                    {rec.occupancy} ppl, {rec.consumption} kWh, {rec.temperature}°C)
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label
                htmlFor="compare-b"
                className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5"
              >
                Evaluation B (Target)
              </label>
              <select
                id="compare-b"
                value={resolvedCompareB.id}
                onChange={(e) => setCompareBId(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
              >
                {evaluations.map((rec) => (
                  <option key={rec.id} value={rec.id}>
                    {rec.label || 'Fuzzy Lab Evaluation'} — {rec.crispOutput.toFixed(2)}% (
                    {rec.occupancy} ppl, {rec.consumption} kWh, {rec.temperature}°C)
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                  <th className="py-2.5 pr-4">Metric</th>
                  <th className="py-2.5 px-4 text-right">Evaluation A</th>
                  <th className="py-2.5 px-4 text-right">Evaluation B</th>
                  <th className="py-2.5 pl-4 text-right">Delta (B − A)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-mono tabular-nums">
                <tr>
                  <td className="py-2.5 pr-4 font-sans font-medium text-slate-800 dark:text-slate-200">
                    Household Occupancy
                  </td>
                  <td className="py-2.5 px-4 text-right text-slate-900 dark:text-slate-100">
                    {resolvedCompareA.occupancy} ppl
                  </td>
                  <td className="py-2.5 px-4 text-right text-slate-900 dark:text-slate-100">
                    {resolvedCompareB.occupancy} ppl
                  </td>
                  <td className="py-2.5 pl-4 text-right text-slate-600 dark:text-slate-300">
                    {resolvedCompareB.occupancy - resolvedCompareA.occupancy >= 0 ? '+' : ''}
                    {resolvedCompareB.occupancy - resolvedCompareA.occupancy} ppl
                  </td>
                </tr>
                <tr>
                  <td className="py-2.5 pr-4 font-sans font-medium text-slate-800 dark:text-slate-200">
                    Electricity Consumption
                  </td>
                  <td className="py-2.5 px-4 text-right text-slate-900 dark:text-slate-100">
                    {resolvedCompareA.consumption} kWh/day
                  </td>
                  <td className="py-2.5 px-4 text-right text-slate-900 dark:text-slate-100">
                    {resolvedCompareB.consumption} kWh/day
                  </td>
                  <td className="py-2.5 pl-4 text-right text-slate-600 dark:text-slate-300">
                    {resolvedCompareB.consumption - resolvedCompareA.consumption >= 0 ? '+' : ''}
                    {resolvedCompareB.consumption - resolvedCompareA.consumption} kWh
                  </td>
                </tr>
                <tr>
                  <td className="py-2.5 pr-4 font-sans font-medium text-slate-800 dark:text-slate-200">
                    Indoor Temperature
                  </td>
                  <td className="py-2.5 px-4 text-right text-slate-900 dark:text-slate-100">
                    {resolvedCompareA.temperature} °C
                  </td>
                  <td className="py-2.5 px-4 text-right text-slate-900 dark:text-slate-100">
                    {resolvedCompareB.temperature} °C
                  </td>
                  <td className="py-2.5 pl-4 text-right text-slate-600 dark:text-slate-300">
                    {resolvedCompareB.temperature - resolvedCompareA.temperature >= 0 ? '+' : ''}
                    {resolvedCompareB.temperature - resolvedCompareA.temperature} °C
                  </td>
                </tr>
                <tr className="bg-slate-50/70 dark:bg-slate-800/40">
                  <td className="py-3 pr-4 font-sans font-semibold text-slate-900 dark:text-slate-100">
                    Energy Saving Level
                  </td>
                  <td className="py-3 px-4 text-right font-bold text-slate-900 dark:text-slate-100">
                    {resolvedCompareA.crispOutput.toFixed(2)}%{' '}
                    <span className={`font-sans ${FUZZY_COLORS[resolvedCompareA.classification].text}`}>
                      ({resolvedCompareA.classification})
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right font-bold text-slate-900 dark:text-slate-100">
                    {resolvedCompareB.crispOutput.toFixed(2)}%{' '}
                    <span className={`font-sans ${FUZZY_COLORS[resolvedCompareB.classification].text}`}>
                      ({resolvedCompareB.classification})
                    </span>
                  </td>
                  <td className="py-3 pl-4 text-right font-bold text-slate-900 dark:text-slate-100">
                    {resolvedCompareB.crispOutput - resolvedCompareA.crispOutput >= 0 ? '+' : ''}
                    {(resolvedCompareB.crispOutput - resolvedCompareA.crispOutput).toFixed(2)}%
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
};
