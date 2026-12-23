import React, { useState } from 'react';
import { Calculator, Check, Lightbulb, RotateCcw, SlidersHorizontal } from 'lucide-react';
import {
  FUZZY_COLORS,
  FuzzyInferenceResult,
  FuzzyLabel,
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
    <div className="space-y-10">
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
            Adjust Household Occupancy, Daily Electricity Consumption, and Indoor Temperature.
            Outputs update immediately, and clicking Calculate records the evaluation to Analysis &
            Reports.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('recommendations')}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap"
        >
          <Lightbulb className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
          View Recommendations
        </button>
      </div>

      {/* Controls + Final Output Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left: 3 Interactive Input Sliders */}
        <div className="lg:col-span-6 bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-800 rounded-xl p-6 flex flex-col justify-between gap-6">
          <div className="space-y-5">
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
              <div>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Interactive Inputs (3 Variables)
                </p>
                <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100 mt-0.5 flex items-center gap-2">
                  <SlidersHorizontal className="w-4 h-4 text-slate-600 dark:text-slate-400" />
                  Input Controls
                </h2>
              </div>
              <button
                type="button"
                onClick={onReset}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors cursor-pointer shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset
              </button>
            </div>

            {/* Slider 1: Occupancy */}
            <div className="space-y-2.5">
              <div className="flex items-baseline justify-between gap-2">
                <label
                  htmlFor="lab-occupancy-slider"
                  className="text-sm font-semibold text-slate-900 dark:text-slate-100"
                >
                  1. Household Occupancy
                </label>
                <div className="font-mono tabular-nums text-right">
                  <span className="text-2xl font-bold text-slate-900 dark:text-slate-100">
                    {occupancy}
                  </span>
                  <span className="text-xs text-slate-500 dark:text-slate-400 ml-1.5">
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
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-mono tabular-nums text-slate-600 dark:text-slate-400">
                {(['Low', 'Medium', 'High'] as FuzzyLabel[]).map((label) => (
                  <span key={label}>
                    <span className={FUZZY_COLORS[label].text}>{label}:</span>{' '}
                    <strong className="text-slate-900 dark:text-slate-100">
                      {result.occupancyDegrees[label].toFixed(3)}
                    </strong>
                  </span>
                ))}
              </div>
            </div>

            {/* Slider 2: Consumption */}
            <div className="space-y-2.5 pt-4 border-t border-slate-100 dark:border-slate-800">
              <div className="flex items-baseline justify-between gap-2">
                <div>
                  <label
                    htmlFor="lab-consumption-slider"
                    className="text-sm font-semibold text-slate-900 dark:text-slate-100"
                  >
                    2. Electricity Consumption (Daily)
                  </label>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    24-hour household electricity usage (0–100 kWh/day)
                  </p>
                </div>
                <div className="font-mono tabular-nums text-right shrink-0">
                  <span className="text-2xl font-bold text-slate-900 dark:text-slate-100">
                    {consumption}
                  </span>
                  <span className="text-xs text-slate-500 dark:text-slate-400 ml-1.5">kWh</span>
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
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-mono tabular-nums text-slate-600 dark:text-slate-400">
                {(['Low', 'Medium', 'High'] as FuzzyLabel[]).map((label) => (
                  <span key={label}>
                    <span className={FUZZY_COLORS[label].text}>{label}:</span>{' '}
                    <strong className="text-slate-900 dark:text-slate-100">
                      {result.consumptionDegrees[label].toFixed(3)}
                    </strong>
                  </span>
                ))}
              </div>
            </div>

            {/* Slider 3: Indoor Temperature */}
            <div className="space-y-2.5 pt-4 border-t border-slate-100 dark:border-slate-800">
              <div className="flex items-baseline justify-between gap-2">
                <div>
                  <label
                    htmlFor="lab-temperature-slider"
                    className="text-sm font-semibold text-slate-900 dark:text-slate-100"
                  >
                    3. Indoor Temperature
                  </label>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Ambient indoor thermal reading (16–40 °C)
                  </p>
                </div>
                <div className="font-mono tabular-nums text-right shrink-0">
                  <span className="text-2xl font-bold text-slate-900 dark:text-slate-100">
                    {temperature}
                  </span>
                  <span className="text-xs text-slate-500 dark:text-slate-400 ml-1.5">°C</span>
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
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-mono tabular-nums text-slate-600 dark:text-slate-400">
                {(['Low', 'Medium', 'High'] as FuzzyLabel[]).map((label) => (
                  <span key={label}>
                    <span className={FUZZY_COLORS[label].text}>{label}:</span>{' '}
                    <strong className="text-slate-900 dark:text-slate-100">
                      {result.temperatureDegrees[label].toFixed(3)}
                    </strong>
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Calculate Action + Presets */}
          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-4">
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleCalculateAndRecord}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-lg bg-slate-900 dark:bg-blue-600 text-white hover:bg-slate-800 dark:hover:bg-blue-500 transition-colors cursor-pointer whitespace-nowrap"
              >
                {savedNotice ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-400 dark:text-white" />
                    Calculated & Saved to History
                  </>
                ) : (
                  <>
                    <Calculator className="w-4 h-4" />
                    Calculate Energy Saving Level
                  </>
                )}
              </button>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                Live preview updates as you drag; click Calculate to save a snapshot.
              </span>
            </div>

            <div className="space-y-1.5">
              <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Quick Demonstration Presets
              </div>
              <div className="flex flex-wrap gap-2">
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
                      className={`px-2.5 py-1 text-xs font-medium rounded-md border transition-colors cursor-pointer ${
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
            </div>
          </div>
        </div>

        {/* Right: Final Output */}
        <div className="lg:col-span-6 bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-800 rounded-xl p-6 flex flex-col justify-between gap-6">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Centroid Defuzzification Result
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

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
            <div className="sm:col-span-5 space-y-2">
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
              {/* Progress Bar Indicator */}
              <div className="pt-2 space-y-1">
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

            <div className="sm:col-span-7">
              <OutputGauge
                crispOutput={result.crispOutput}
                classification={result.classification}
              />
            </div>
          </div>

          {/* Activated Rules Summary */}
          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-700 dark:text-slate-300">
                Activated Rules ({result.activatedRules.length} of 27)
              </span>
              <span className="font-mono text-slate-500 dark:text-slate-400">
                AND = MIN · Aggregation = MAX · Centroid
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-44 overflow-y-auto pr-1">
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
      </div>

      {/* Live Input Membership Visualisation */}
      <div className="space-y-4">
        <div className="border-b border-slate-200 dark:border-slate-800 pb-3">
          <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100">
            Input Membership Degree Visualisation
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
            Real-time fuzzification across all three input variables
          </p>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <MembershipGraph
            variable={VARIABLES.occupancy}
            currentValue={occupancy}
            degrees={result.occupancyDegrees}
            markerLabel="Current Input"
          />
          <MembershipGraph
            variable={VARIABLES.consumption}
            currentValue={consumption}
            degrees={result.consumptionDegrees}
            markerLabel="Current Input"
          />
          <MembershipGraph
            variable={VARIABLES.temperature}
            currentValue={temperature}
            degrees={result.temperatureDegrees}
            markerLabel="Current Input"
          />
        </div>
      </div>

      {/* Detailed Inference & Aggregation */}
      <InferencePipeline result={result} />

      {/* Explanation Panel */}
      <ExplanationPanel result={result} />
    </div>
  );
};
