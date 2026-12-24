export type FuzzyLabel = 'Low' | 'Medium' | 'High';

export interface MembershipDegrees {
  Low: number;
  Medium: number;
  High: number;
}

export interface TrapezoidParams {
  type: 'trapezoidal';
  points: [number, number, number, number];
}

export interface TriangleParams {
  type: 'triangular';
  points: [number, number, number];
}

export type MembershipFunctionDef = TrapezoidParams | TriangleParams;

export interface VariableConfig {
  id: 'occupancy' | 'consumption' | 'temperature' | 'saving';
  name: string;
  unit: string;
  min: number;
  max: number;
  step: number;
  defaultValue: number;
  description: string;
  sets: Record<FuzzyLabel, MembershipFunctionDef>;
}

export interface FuzzyRule {
  id: string;
  number: number;
  occupancy: FuzzyLabel;
  consumption: FuzzyLabel;
  temperature: FuzzyLabel;
  saving: FuzzyLabel;
  statement: string;
}

export interface EvaluatedRule extends FuzzyRule {
  occupancyDegree: number;
  consumptionDegree: number;
  temperatureDegree: number;
  firingStrength: number;
  activated: boolean;
}

export interface AggregationPoint {
  z: number;
  lowClipped: number;
  mediumClipped: number;
  highClipped: number;
  aggregated: number;
}

export interface DiscreteSamplePoint {
  z: number;
  mu: number;
}

export interface FuzzyInferenceResult {
  occupancy: number;
  consumption: number;
  temperature: number;
  occupancyDegrees: MembershipDegrees;
  consumptionDegrees: MembershipDegrees;
  temperatureDegrees: MembershipDegrees;
  evaluatedRules: EvaluatedRule[];
  activatedRules: EvaluatedRule[];
  clippedHeights: MembershipDegrees;
  aggregationCurve: AggregationPoint[];
  discreteSamples: DiscreteSamplePoint[];
  numeratorAreaMoment: number;
  denominatorArea: number;
  sampleStep: number;
  sampleCount: number;
  crispOutput: number;
  classification: FuzzyLabel;
  classificationRange: string;
  classificationDescription: string;
}

export const FUZZY_COLORS: Record<
  FuzzyLabel,
  {
    stroke: string;
    fill: string;
    badgeBg: string;
    text: string;
    border: string;
    label: string;
  }
> = {
  Low: {
    stroke: '#2563EB',
    fill: 'rgba(37, 99, 235, 0.16)',
    badgeBg: 'bg-blue-50 dark:bg-blue-950/50',
    text: 'text-blue-700 dark:text-blue-300',
    border: 'border-blue-200 dark:border-blue-800',
    label: 'Low',
  },
  Medium: {
    stroke: '#D97706',
    fill: 'rgba(217, 119, 6, 0.16)',
    badgeBg: 'bg-amber-50 dark:bg-amber-950/50',
    text: 'text-amber-700 dark:text-amber-300',
    border: 'border-amber-200 dark:border-amber-800',
    label: 'Medium',
  },
  High: {
    stroke: '#059669',
    fill: 'rgba(5, 150, 105, 0.16)',
    badgeBg: 'bg-emerald-50 dark:bg-emerald-950/50',
    text: 'text-emerald-700 dark:text-emerald-300',
    border: 'border-emerald-200 dark:border-emerald-800',
    label: 'High',
  },
};

export const VARIABLES: Record<
  'occupancy' | 'consumption' | 'temperature' | 'saving',
  VariableConfig
> = {
  occupancy: {
    id: 'occupancy',
    name: 'Household Occupancy',
    unit: 'People',
    min: 0,
    max: 10,
    step: 1,
    defaultValue: 5,
    description: 'Number of occupants currently present in the household (0–10 people).',
    sets: {
      Low: { type: 'trapezoidal', points: [0, 0, 2, 4] },
      Medium: { type: 'triangular', points: [2, 5, 8] },
      High: { type: 'trapezoidal', points: [6, 8, 10, 10] },
    },
  },
  consumption: {
    id: 'consumption',
    name: 'Electricity Consumption',
    unit: 'kWh/day',
    min: 0,
    max: 100,
    step: 1,
    defaultValue: 50,
    description: 'Daily household electricity usage measured per 24-hour day (0–100 kWh).',
    sets: {
      Low: { type: 'trapezoidal', points: [0, 0, 20, 40] },
      Medium: { type: 'triangular', points: [20, 50, 80] },
      High: { type: 'trapezoidal', points: [60, 80, 100, 100] },
    },
  },
  temperature: {
    id: 'temperature',
    name: 'Indoor Temperature',
    unit: '°C',
    min: 16,
    max: 40,
    step: 1,
    defaultValue: 28,
    description: 'Indoor ambient temperature in degrees Celsius (16–40 °C).',
    sets: {
      Low: { type: 'trapezoidal', points: [16, 16, 20, 24] },
      Medium: { type: 'triangular', points: [20, 28, 34] },
      High: { type: 'trapezoidal', points: [30, 34, 40, 40] },
    },
  },
  saving: {
    id: 'saving',
    name: 'Energy Saving Level',
    unit: '%',
    min: 0,
    max: 100,
    step: 1,
    defaultValue: 50,
    description: 'Calculated household energy-saving intensity percentage (0–100%).',
    sets: {
      Low: { type: 'trapezoidal', points: [0, 0, 20, 40] },
      Medium: { type: 'triangular', points: [30, 50, 70] },
      High: { type: 'trapezoidal', points: [60, 80, 100, 100] },
    },
  },
};

const RAW_RULE_TABLE: Array<[FuzzyLabel, FuzzyLabel, FuzzyLabel, FuzzyLabel]> = [
  // Low Household Occupancy (R1–R9)
  ['Low', 'Low', 'Low', 'High'],
  ['Low', 'Low', 'Medium', 'High'],
  ['Low', 'Low', 'High', 'Medium'],
  ['Low', 'Medium', 'Low', 'High'],
  ['Low', 'Medium', 'Medium', 'Medium'],
  ['Low', 'Medium', 'High', 'Low'],
  ['Low', 'High', 'Low', 'Medium'],
  ['Low', 'High', 'Medium', 'Low'],
  ['Low', 'High', 'High', 'Low'],
  // Medium Household Occupancy (R10–R18)
  ['Medium', 'Low', 'Low', 'High'],
  ['Medium', 'Low', 'Medium', 'High'],
  ['Medium', 'Low', 'High', 'High'],
  ['Medium', 'Medium', 'Low', 'High'],
  ['Medium', 'Medium', 'Medium', 'High'],
  ['Medium', 'Medium', 'High', 'Medium'],
  ['Medium', 'High', 'Low', 'Medium'],
  ['Medium', 'High', 'Medium', 'Medium'],
  ['Medium', 'High', 'High', 'Low'],
  // High Household Occupancy (R19–R27)
  ['High', 'Low', 'Low', 'High'],
  ['High', 'Low', 'Medium', 'High'],
  ['High', 'Low', 'High', 'High'],
  ['High', 'Medium', 'Low', 'High'],
  ['High', 'Medium', 'Medium', 'High'],
  ['High', 'Medium', 'High', 'High'],
  ['High', 'High', 'Low', 'Medium'],
  ['High', 'High', 'Medium', 'Medium'],
  ['High', 'High', 'High', 'Medium'],
];

export const FUZZY_RULES: FuzzyRule[] = RAW_RULE_TABLE.map(
  ([occupancy, consumption, temperature, saving], idx) => {
    const number = idx + 1;
    return {
      id: `R${number}`,
      number,
      occupancy,
      consumption,
      temperature,
      saving,
      statement: `IF Household Occupancy is ${occupancy} AND Electricity Consumption is ${consumption} AND Indoor Temperature is ${temperature} THEN Energy Saving Level is ${saving}.`,
    };
  }
);

/**
 * Evaluates a trapezoidal membership function (a, b, c, d) at value x.
 * Handles shoulder trapezoids cleanly when a === b or c === d.
 */
export function trapezoidalMF(x: number, [a, b, c, d]: [number, number, number, number]): number {
  if (x < a || x > d) return 0;
  if (x >= b && x <= c) return 1;
  if (x >= a && x < b) {
    return b === a ? 1 : (x - a) / (b - a);
  }
  if (x > c && x <= d) {
    return d === c ? 1 : (d - x) / (d - c);
  }
  return 0;
}

/**
 * Evaluates a triangular membership function (a, b, c) at value x.
 */
export function triangularMF(x: number, [a, b, c]: [number, number, number]): number {
  if (x <= a || x >= c) return 0;
  if (x === b) return 1;
  if (x > a && x < b) {
    return b === a ? 1 : (x - a) / (b - a);
  }
  return c === b ? 1 : (c - x) / (c - b);
}

export function evaluateMembership(x: number, def: MembershipFunctionDef): number {
  const raw =
    def.type === 'trapezoidal' ? trapezoidalMF(x, def.points) : triangularMF(x, def.points);
  return Number.isFinite(raw) ? Math.max(0, Math.min(1, raw)) : 0;
}

export function fuzzifyVariable(x: number, config: VariableConfig): MembershipDegrees {
  return {
    Low: evaluateMembership(x, config.sets.Low),
    Medium: evaluateMembership(x, config.sets.Medium),
    High: evaluateMembership(x, config.sets.High),
  };
}

export function classifyEnergySaving(crispPercent: number): {
  classification: FuzzyLabel;
  range: string;
  description: string;
} {
  if (crispPercent < 40) {
    return {
      classification: 'Low',
      range: '0–39%',
      description: 'Low energy-saving level.',
    };
  }
  if (crispPercent < 70) {
    return {
      classification: 'Medium',
      range: '40–69%',
      description: 'Moderate energy-saving level.',
    };
  }
  return {
    classification: 'High',
    range: '70–100%',
    description: 'High energy-saving level.',
  };
}

/**
 * Executes the 5-step Mamdani Fuzzy Inference System for 3 inputs and 27 rules:
 * 1. Fuzzification
 * 2. Rule Evaluation (MIN operator for AND)
 * 3. Implication (Mamdani MIN clipping)
 * 4. Aggregation (MAX operator)
 * 5. Defuzzification (Discrete Centre of Gravity / COG at z = 0, 10, ..., 100)
 */
export function runMamdaniInference(
  occupancy: number,
  consumption: number,
  temperature: number = VARIABLES.temperature.defaultValue
): FuzzyInferenceResult {
  // 1. Fuzzification
  const occupancyDegrees = fuzzifyVariable(occupancy, VARIABLES.occupancy);
  const consumptionDegrees = fuzzifyVariable(consumption, VARIABLES.consumption);
  const temperatureDegrees = fuzzifyVariable(temperature, VARIABLES.temperature);

  // 2. Rule Evaluation (MIN for AND)
  const evaluatedRules: EvaluatedRule[] = FUZZY_RULES.map((rule) => {
    const occupancyDegree = occupancyDegrees[rule.occupancy];
    const consumptionDegree = consumptionDegrees[rule.consumption];
    const temperatureDegree = temperatureDegrees[rule.temperature];
    const firingStrength = Math.min(occupancyDegree, consumptionDegree, temperatureDegree);
    return {
      ...rule,
      occupancyDegree,
      consumptionDegree,
      temperatureDegree,
      firingStrength,
      activated: firingStrength > 0,
    };
  });

  const activatedRules = evaluatedRules.filter((r) => r.activated);

  // 3. Implication max clipped height per consequent fuzzy set
  const clippedHeights: MembershipDegrees = {
    Low: 0,
    Medium: 0,
    High: 0,
  };
  for (const rule of activatedRules) {
    if (rule.firingStrength > clippedHeights[rule.saving]) {
      clippedHeights[rule.saving] = rule.firingStrength;
    }
  }

  // 4. Aggregation (MAX) across 0..100% at smooth plotting resolution (0.5% step = 201 pts)
  const plotStep = 0.5;
  const plotSteps = Math.round((VARIABLES.saving.max - VARIABLES.saving.min) / plotStep);
  const aggregationCurve: AggregationPoint[] = [];

  for (let i = 0; i <= plotSteps; i++) {
    const z = Number((VARIABLES.saving.min + i * plotStep).toFixed(2));
    const muLow = evaluateMembership(z, VARIABLES.saving.sets.Low);
    const muMedium = evaluateMembership(z, VARIABLES.saving.sets.Medium);
    const muHigh = evaluateMembership(z, VARIABLES.saving.sets.High);

    const lowClipped = Math.min(clippedHeights.Low, muLow);
    const mediumClipped = Math.min(clippedHeights.Medium, muMedium);
    const highClipped = Math.min(clippedHeights.High, muHigh);

    const aggregated = Math.max(lowClipped, mediumClipped, highClipped);

    aggregationCurve.push({
      z,
      lowClipped,
      mediumClipped,
      highClipped,
      aggregated,
    });
  }

  // 5. Defuzzification: Discrete Centre of Gravity (COG) at step = 10% (0, 10, 20, ..., 100)
  //    COG = Σ [ z_i · μ_A(z_i) ] / Σ [ μ_A(z_i) ]
  const sampleStep = 10;
  const discreteSamples: DiscreteSamplePoint[] = [];
  let numeratorAreaMoment = 0;
  let denominatorArea = 0;

  for (let z = VARIABLES.saving.min; z <= VARIABLES.saving.max; z += sampleStep) {
    const muLow = evaluateMembership(z, VARIABLES.saving.sets.Low);
    const muMedium = evaluateMembership(z, VARIABLES.saving.sets.Medium);
    const muHigh = evaluateMembership(z, VARIABLES.saving.sets.High);

    const mu = Math.max(
      Math.min(clippedHeights.Low, muLow),
      Math.min(clippedHeights.Medium, muMedium),
      Math.min(clippedHeights.High, muHigh)
    );

    discreteSamples.push({ z, mu });
    numeratorAreaMoment += z * mu;
    denominatorArea += mu;
  }

  const rawOutput =
    denominatorArea > 1e-9 ? numeratorAreaMoment / denominatorArea : 0;
  const crispOutput = Number.isFinite(rawOutput)
    ? Math.max(0, Math.min(100, rawOutput))
    : 0;
  const { classification, range, description } = classifyEnergySaving(crispOutput);

  return {
    occupancy,
    consumption,
    temperature,
    occupancyDegrees,
    consumptionDegrees,
    temperatureDegrees,
    evaluatedRules,
    activatedRules,
    clippedHeights,
    aggregationCurve,
    discreteSamples,
    numeratorAreaMoment,
    denominatorArea,
    sampleStep,
    sampleCount: discreteSamples.length,
    crispOutput,
    classification,
    classificationRange: range,
    classificationDescription: description,
  };
}

export function formatMFParams(def: MembershipFunctionDef): string {
  return def.type === 'trapezoidal'
    ? `Trapezoidal (${def.points.join(', ')})`
    : `Triangular (${def.points.join(', ')})`;
}
