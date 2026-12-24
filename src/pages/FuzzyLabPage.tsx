import React, { useState } from 'react';
import { Calculator, Check, Lightbulb, RotateCcw } from 'lucide-react';
import {
  FUZZY_COLORS,
  FuzzyInferenceResult,
  VARIABLES,
} from '../utils/fuzzyLogic';
import { PageId } from '../types/navigation';
import { OutputGauge } from '../components/OutputGauge';
import { MembershipGraph } from '../components/MembershipGraph';
import { InferencePipeline } from '../components/InferencePipeline';
import { ExplanationPanel } from '../components/ExplanationPanel';

interface FuzzyLabPageProps {
  occupancy: number;
  consumption: number;
  temperature: number;
  result: FuzzyInferenceResult;
  onChangeOccupancy: (val: number) => void;
  onChangeConsumption: (val: number) => void;
  onChangeTemperature: (val: number) => void;
  onReset: () => void;
  onSaveEvaluation: () => void;
  onNavigate: (page: PageId) => void;
}

const SCENARIO_PRESETS = [
  { label: 'Default (5 ppl, 50 kWh, 28 °C)', occupancy: 5, consumption: 50, temperature: 28 },
  { label: 'Empty & Hot Peak (1 ppl, 90 kWh, 36 °C)', occupancy: 1, consumption: 90, temperature: 36 },
  { label: 'Overlap Test (3 ppl, 30 kWh, 22 °C)', occupancy: 3, consumption: 30, temperature: 22 },
  { label: 'Full House & High Load (9 ppl, 85 kWh, 33 °C)', occupancy: 9, consumption: 85, temperature: 33 },
];

export const FuzzyLabPage: React.FC<FuzzyLabPageProps> = ({
  occupancy,
  consumption,
  temperature,
  result,
  onChangeOccupancy,
  onChangeConsumption,
  onChangeTemperature,
  onReset,
  onSaveEvaluation,
  onNavigate,
}) => {
  const [savedNotice, setSavedNotice] = useState(false);

  const handleCalculateAndRecord = () => {
    onSaveEvaluation();
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2600);
  };

  const occPct =
    ((occupancy - VARIABLES.occupancy.min) /
      (VARIABLES.occupancy.max - VARIABLES.occupancy.min)) *
    100;
  const consPct =
    ((consumption - VARIABLES.consumption.min) /
      (VARIABLES.consumption.max - VARIABLES.consumption.min)) *
    100;
  const tempPct =
    ((temperature - VARIABLES.temperature.min) /
      (VARIABLES.temperature.max - VARIABLES.temperature.min)) *
    100;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="border-b border-slate-200 dark:border-slate-800 pb-4 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-mono font-semibold text-blue-700 dark:text-blue-400">
            WattWise · 3-Input, 27-Rule Mamdani Simulator
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-100 mt-1">
            Fuzzy Laboratory
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 max-w-3xl">
            Adjust Household Occupancy, Daily Electricity Consumption, and Indoor Temperature to
            watch each variable&apos;s membership degrees update directly beneath its control.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Inputs
          </button>
          <button
            type="button"
            onClick={() => onNavigate('recommendations')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Lightbulb className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
            View Recommendations
          </button>
        </div>
      </div>

      {/* Merged Input Controls + Live Membership Visualisation (3 Columns) */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5 items-stretch">
        {/* Card 1: Household Occupancy */}
        <section className="bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex flex-col gap-4">
          <div className="space-y-2.5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <label
                  htmlFor="lab-occupancy-slider"
                  className="text-sm font-semibold text-slate-900 dark:text-slate-100"
                >
                  1. Household Occupancy
                </label>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  People currently at home (0–10)
                </p>
              </div>
              <div className="font-mono tabular-nums text-right shrink-0">
                <span className="text-2xl font-bold text-slate-900 dark:text-slate-100">
                  {occupancy}
                </span>
                <span className="text-xs text-slate-500 dark:text-slate-400 ml-1">
                  {occupancy === 1 ? 'Person' : 'People'}
                </span>
              </div>
            </div>

            <input
              id="lab-occupancy-slider"
              type="range"
              min={VARIABLES.occupancy.min}
              max={VARIABLES.occupancy.max}
              step={VARIABLES.occupancy.step}
              value={occupancy}
              onChange={(e) => onChangeOccupancy(Number(e.target.value))}
              className="fuzzy-slider w-full"
              style={{
                background: `linear-gradient(to right, #2563eb 0%, #2563eb ${occPct}%, rgba(148,163,184,0.35) ${occPct}%, rgba(148,163,184,0.35) 100%)`,
                borderRadius: '9999px',
                height: '8px',
              }}
            />

            <div className="flex justify-between text-[11px] font-mono text-slate-400 px-0.5">
              {[0, 2, 4, 6, 8, 10].map((t) => (
                <span key={t}>{t}</span>
              ))}
            </div>
          </div>

          <MembershipGraph
            variable={VARIABLES.occupancy}
            currentValue={occupancy}
            degrees={result.occupancyDegrees}
            markerLabel="Current Input"
            embedded
          />
        </section>

        {/* Card 2: Electricity Consumption */}
        <section className="bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex flex-col gap-4">
          <div className="space-y-2.5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <label
                  htmlFor="lab-consumption-slider"
                  className="text-sm font-semibold text-slate-900 dark:text-slate-100"
                >
                  2. Electricity Consumption
                </label>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Daily 24h usage (0–100 kWh/day)
                </p>
              </div>
              <div className="font-mono tabular-nums text-right shrink-0">
                <span className="text-2xl font-bold text-slate-900 dark:text-slate-100">
                  {consumption}
                </span>
                <span className="text-xs text-slate-500 dark:text-slate-400 ml-1">kWh</span>
              </div>
            </div>

            <input
              id="lab-consumption-slider"
              type="range"
              min={VARIABLES.consumption.min}
              max={VARIABLES.consumption.max}
              step={VARIABLES.consumption.step}
              value={consumption}
              onChange={(e) => onChangeConsumption(Number(e.target.value))}
              className="fuzzy-slider w-full"
              style={{
                background: `linear-gradient(to right, #d97706 0%, #d97706 ${consPct}%, rgba(148,163,184,0.35) ${consPct}%, rgba(148,163,184,0.35) 100%)`,
                borderRadius: '9999px',
                height: '8px',
              }}
            />

            <div className="flex justify-between text-[11px] font-mono text-slate-400 px-0.5">
              {[0, 20, 40, 60, 80, 100].map((t) => (
                <span key={t}>{t}</span>
              ))}
            </div>
          </div>

          <MembershipGraph
            variable={VARIABLES.consumption}
            currentValue={consumption}
            degrees={result.consumptionDegrees}
            markerLabel="Current Input"
            embedded
          />
        </section>

        {/* Card 3: Indoor Temperature */}
        <section className="bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex flex-col gap-4">
          <div className="space-y-2.5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <label
                  htmlFor="lab-temperature-slider"
                  className="text-sm font-semibold text-slate-900 dark:text-slate-100"
                >
                  3. Indoor Temperature
                </label>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Ambient indoor reading (16–40 °C)
                </p>
              </div>
              <div className="font-mono tabular-nums text-right shrink-0">
                <span className="text-2xl font-bold text-slate-900 dark:text-slate-100">
                  {temperature}
                </span>
                <span className="text-xs text-slate-500 dark:text-slate-400 ml-1">°C</span>
              </div>
            </div>

            <input
              id="lab-temperature-slider"
              type="range"
              min={VARIABLES.temperature.min}
              max={VARIABLES.temperature.max}
              step={VARIABLES.temperature.step}
              value={temperature}
              onChange={(e) => onChangeTemperature(Number(e.target.value))}
              className="fuzzy-slider w-full"
              style={{
                background: `linear-gradient(to right, #059669 0%, #059669 ${tempPct}%, rgba(148,163,184,0.35) ${tempPct}%, rgba(148,163,184,0.35) 100%)`,
                borderRadius: '9999px',
                height: '8px',
              }}
            />

            <div className="flex justify-between text-[11px] font-mono text-slate-400 px-0.5">
              {[16, 20, 24, 28, 32, 36, 40].map((t) => (
                <span key={t}>{t}°C</span>
              ))}
            </div>
          </div>

          <MembershipGraph
            variable={VARIABLES.temperature}
            currentValue={temperature}
            degrees={result.temperatureDegrees}
            markerLabel="Current Input"
            embedded
          />
        </section>
      </div>

      {/* Presets & Save Toolbar */}
      <div className="bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-800 rounded-xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400 mr-1">
            Presets:
          </span>
          {SCENARIO_PRESETS.map((preset) => {
            const active =
              occupancy === preset.occupancy &&
              consumption === preset.consumption &&
              temperature === preset.temperature;
            return (
              <button
                key={preset.label}
                type="button"
                onClick={() => {
                  onChangeOccupancy(preset.occupancy);
                  onChangeConsumption(preset.consumption);
                  onChangeTemperature(preset.temperature);
                }}
                className={`px-2.5 py-1.5 text-xs font-medium rounded-md border transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-slate-900 dark:bg-blue-600 text-white border-slate-900 dark:border-blue-600'
                    : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700'
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={handleCalculateAndRecord}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg bg-slate-900 dark:bg-blue-600 text-white hover:bg-slate-800 dark:hover:bg-blue-500 transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          {savedNotice ? (
            <>
              <Check className="w-4 h-4 text-emerald-400 dark:text-white" />
              Calculated & Saved
            </>
          ) : (
            <>
              <Calculator className="w-4 h-4" />
              Calculate & Save Snapshot
            </>
          )}
        </button>
      </div>

      {/* Final Energy Saving Level Output */}
      <section className="bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Centre of Gravity (COG) Result
            </p>
            <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
              Energy Saving Level Output
            </h2>
          </div>
          <div className="text-right">
            <div className="text-xs text-slate-500 dark:text-slate-400">Fuzzy Classification</div>
            <div className={`text-base font-bold ${FUZZY_COLORS[result.classification].text}`}>
              {result.classification} ({result.classificationRange})
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-3 space-y-2">
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Crisp Energy Saving Level
            </div>
            <div className="text-5xl font-bold font-mono tabular-nums tracking-tight text-slate-900 dark:text-slate-100">
              {result.crispOutput.toFixed(2)}
              <span className="text-2xl text-slate-500 dark:text-slate-400 ml-0.5">%</span>
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              {result.classificationDescription}
            </p>
            <div className="pt-2">
              <div className="h-2.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-150"
                  style={{
                    width: `${result.crispOutput}%`,
                    backgroundColor: FUZZY_COLORS[result.classification].stroke,
                  }}
                />
              </div>
            </div>
          </div>

          <div className="lg:col-span-4">
            <OutputGauge
              crispOutput={result.crispOutput}
              classification={result.classification}
            />
          </div>

          <div className="lg:col-span-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-slate-700 dark:text-slate-300">
                Activated Rules ({result.activatedRules.length} of 27)
              </span>
              <span className="font-mono text-slate-500 dark:text-slate-400">
                MIN · MAX · COG
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-48 overflow-y-auto pr-1">
              {result.activatedRules.map((rule) => (
                <div
                  key={`lab-rule-${rule.id}`}
                  className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-xs"
                >
                  <span className="font-medium text-slate-800 dark:text-slate-200 truncate">
                    <strong className="font-mono text-slate-900 dark:text-slate-100">
                      {rule.id}
                    </strong>
                    : {rule.occupancy}/{rule.consumption}/{rule.temperature} →{' '}
                    <strong className={FUZZY_COLORS[rule.saving].text}>{rule.saving}</strong>
                  </span>
                  <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100 shrink-0">
                    α={rule.firingStrength.toFixed(2)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Detailed Inference & Aggregation */}
      <InferencePipeline result={result} />

      {/* Explanation Panel */}
      <ExplanationPanel result={result} />
    </div>
  );
};
