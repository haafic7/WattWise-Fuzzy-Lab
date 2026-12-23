import { FuzzyLabel, runMamdaniInference } from './fuzzyLogic';

export interface EvaluationRecord {
  id: string;
  timestamp: string;
  occupancy: number;
  consumption: number;
  temperature: number;
  crispOutput: number;
  classification: FuzzyLabel;
  activatedRuleIds: string[];
  isSimulatedSample: boolean;
  label?: string;
}

export interface WattWiseSettings {
  theme: 'light' | 'dark';
  animatedBackground: boolean;
  cursorTrail: boolean;
  compactLayout: boolean;
}

export const DEFAULT_SETTINGS: WattWiseSettings = {
  theme: 'light',
  animatedBackground: true,
  cursorTrail: true,
  compactLayout: false,
};

const EVALUATIONS_KEY = 'wattwise_evaluations_v1';
const SETTINGS_KEY = 'wattwise_settings_v1';

export function buildSimulatedSampleEvaluations(): EvaluationRecord[] {
  const scenarios: Array<{
    label: string;
    occupancy: number;
    consumption: number;
    temperature: number;
    minutesAgo: number;
  }> = [
    {
      label: 'Simulated Baseline Household',
      occupancy: 5,
      consumption: 50,
      temperature: 28,
      minutesAgo: 180,
    },
    {
      label: 'Simulated Low Occupancy Peak AC Load',
      occupancy: 1,
      consumption: 85,
      temperature: 36,
      minutesAgo: 120,
    },
    {
      label: 'Simulated Evening Family Overlap',
      occupancy: 7,
      consumption: 65,
      temperature: 31,
      minutesAgo: 45,
    },
  ];

  return scenarios.map((sc, index) => {
    const res = runMamdaniInference(sc.occupancy, sc.consumption, sc.temperature);
    const dt = new Date(Date.now() - sc.minutesAgo * 60_000);
    return {
      id: `sample-${index + 1}`,
      timestamp: dt.toISOString(),
      occupancy: sc.occupancy,
      consumption: sc.consumption,
      temperature: sc.temperature,
      crispOutput: Number(res.crispOutput.toFixed(2)),
      classification: res.classification,
      activatedRuleIds: res.activatedRules.map((r) => r.id),
      isSimulatedSample: true,
      label: sc.label,
    };
  });
}

export function loadEvaluations(): EvaluationRecord[] {
  try {
    const raw = localStorage.getItem(EVALUATIONS_KEY);
    if (!raw) {
      const seeded = buildSimulatedSampleEvaluations();
      localStorage.setItem(EVALUATIONS_KEY, JSON.stringify(seeded));
      return seeded;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed;
    }
  } catch {
    // Ignore storage read errors
  }
  return buildSimulatedSampleEvaluations();
}

export function saveEvaluations(records: EvaluationRecord[]): void {
  try {
    localStorage.setItem(EVALUATIONS_KEY, JSON.stringify(records));
  } catch {
    // Ignore storage write errors
  }
}

export function loadSettings(): WattWiseSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw);
    return {
      theme: parsed.theme === 'dark' ? 'dark' : 'light',
      animatedBackground:
        typeof parsed.animatedBackground === 'boolean' ? parsed.animatedBackground : true,
      cursorTrail: typeof parsed.cursorTrail === 'boolean' ? parsed.cursorTrail : true,
      compactLayout: typeof parsed.compactLayout === 'boolean' ? parsed.compactLayout : false,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: WattWiseSettings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage write errors
  }
}

export function resetAllLocalData(): {
  evaluations: EvaluationRecord[];
  settings: WattWiseSettings;
} {
  const evaluations = buildSimulatedSampleEvaluations();
  const settings = { ...DEFAULT_SETTINGS };
  try {
    localStorage.setItem(EVALUATIONS_KEY, JSON.stringify(evaluations));
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage errors
  }
  return { evaluations, settings };
}
