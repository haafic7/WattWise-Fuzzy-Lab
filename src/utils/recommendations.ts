import { FuzzyInferenceResult, FuzzyLabel } from './fuzzyLogic';

export interface EnergyRecommendation {
  id: string;
  category: 'Electricity Consumption' | 'Indoor Temperature' | 'Household Occupancy' | 'Overall Strategy';
  priority: 'High Priority' | 'Recommended' | 'Maintain';
  title: string;
  action: string;
  reason: string;
}

function getDominantLabel(degrees: { Low: number; Medium: number; High: number }): FuzzyLabel {
  if (degrees.High >= degrees.Medium && degrees.High >= degrees.Low) return 'High';
  if (degrees.Medium >= degrees.Low) return 'Medium';
  return 'Low';
}

export function generateEnergyRecommendations(
  result: FuzzyInferenceResult
): EnergyRecommendation[] {
  const recs: EnergyRecommendation[] = [];

  const occDom = getDominantLabel(result.occupancyDegrees);
  const consDom = getDominantLabel(result.consumptionDegrees);
  const tempDom = getDominantLabel(result.temperatureDegrees);

  // 1. Electricity Consumption Recommendations
  if (consDom === 'High' || result.consumptionDegrees.High > 0.25) {
    recs.push({
      id: 'cons-high-1',
      category: 'Electricity Consumption',
      priority: 'High Priority',
      title: 'Turn off unused electrical appliances',
      action:
        'Power down idle televisions, desktop computers, and room appliances that are not actively serving household members.',
      reason: `Electricity consumption is ${result.consumption} kWh/day (High membership: ${result.consumptionDegrees.High.toFixed(2)}), which significantly lowers the calculated Energy Saving Level.`,
    });
    recs.push({
      id: 'cons-high-2',
      category: 'Electricity Consumption',
      priority: 'High Priority',
      title: 'Reduce standby phantom power & prioritise efficient appliances',
      action:
        'Unplug or switch off chargers and standby electronics at the wall socket, and run high-efficiency appliances during off-peak periods where practical.',
      reason:
        'Eliminating unnecessary standby loads directly curbs baseline daily kWh usage without reducing household comfort.',
    });
  } else if (consDom === 'Medium') {
    recs.push({
      id: 'cons-med-1',
      category: 'Electricity Consumption',
      priority: 'Recommended',
      title: 'Stagger high-draw household appliances',
      action:
        'Avoid running heavy loads such as washing machines, dryers, and water heaters simultaneously when daily usage approaches moderate-to-high levels.',
      reason: `Electricity consumption is ${result.consumption} kWh/day (Medium membership: ${result.consumptionDegrees.Medium.toFixed(2)}), offering opportunities to keep daily demand controlled.`,
    });
  } else {
    recs.push({
      id: 'cons-low-1',
      category: 'Electricity Consumption',
      priority: 'Maintain',
      title: 'Maintain low daily consumption habits',
      action:
        'Continue using natural daylight during daytime hours and keeping energy-efficient appliances on eco modes.',
      reason: `Electricity consumption is currently low at ${result.consumption} kWh/day (Low membership: ${result.consumptionDegrees.Low.toFixed(2)}).`,
    });
  }

  // 2. Indoor Temperature Recommendations
  if (tempDom === 'High' || result.temperatureDegrees.High > 0.25) {
    recs.push({
      id: 'temp-high-1',
      category: 'Indoor Temperature',
      priority: 'High Priority',
      title: 'Improve natural ventilation & pair with ceiling/standing fans',
      action:
        'Use cross-ventilation during cooler periods and run fans to circulate air comfortably before relying solely on heavy cooling.',
      reason: `Indoor temperature is ${result.temperature} °C (High membership: ${result.temperatureDegrees.High.toFixed(2)}), increasing thermal cooling demand.`,
    });
    recs.push({
      id: 'temp-high-2',
      category: 'Indoor Temperature',
      priority: 'Recommended',
      title: 'Set air-conditioning thoughtfully & seal cooled rooms',
      action:
        'Set air-conditioning to a comfortable, reasonable temperature (such as 24–26 °C) and keep windows and doors closed while cooling is active.',
      reason:
        'Preventing cool air leakage reduces compressor runtime while preserving safe, comfortable indoor conditions.',
    });
  } else if (tempDom === 'Medium') {
    recs.push({
      id: 'temp-med-1',
      category: 'Indoor Temperature',
      priority: 'Recommended',
      title: 'Use blinds and fans to stabilise indoor comfort',
      action:
        'Close curtains on sun-facing windows during peak afternoon heat and use low-power fans before activating air-conditioning.',
      reason: `Indoor temperature is moderate at ${result.temperature} °C (Medium membership: ${result.temperatureDegrees.Medium.toFixed(2)}).`,
    });
  } else {
    recs.push({
      id: 'temp-low-1',
      category: 'Indoor Temperature',
      priority: 'Maintain',
      title: 'Minimise artificial cooling when indoor air is already cool',
      action:
        'Keep air-conditioning switched off and rely on gentle natural airflow while maintaining healthy, comfortable warmth.',
      reason: `Indoor temperature is cool at ${result.temperature} °C (Low membership: ${result.temperatureDegrees.Low.toFixed(2)}), requiring minimal cooling energy.`,
    });
  }

  // 3. Household Occupancy Recommendations
  if (occDom === 'Low') {
    recs.push({
      id: 'occ-low-1',
      category: 'Household Occupancy',
      priority: result.classification === 'Low' ? 'High Priority' : 'Recommended',
      title: 'Switch off lighting & cooling in unoccupied rooms',
      action:
        'Check bedrooms, dining areas, and spare spaces so lights, fans, and AC units only run in rooms currently being used.',
      reason: `Household occupancy is low (${result.occupancy} ${result.occupancy === 1 ? 'person' : 'people'}, Low membership: ${result.occupancyDegrees.Low.toFixed(2)}), so whole-house loads are unnecessary.`,
    });
  } else if (occDom === 'High') {
    recs.push({
      id: 'occ-high-1',
      category: 'Household Occupancy',
      priority: 'Recommended',
      title: 'Encourage shared spaces & coordinated appliance use',
      action:
        'Gather in shared living areas for lighting and cooling where comfortable, and coordinate batch cooking or laundry.',
      reason: `Household occupancy is high (${result.occupancy} people, High membership: ${result.occupancyDegrees.High.toFixed(2)}), making shared energy use more efficient per person.`,
    });
  } else {
    recs.push({
      id: 'occ-med-1',
      category: 'Household Occupancy',
      priority: 'Recommended',
      title: 'Zone lighting and cooling to active household areas',
      action:
        'Keep shared family spaces well-managed with LED lighting and zone cooling only to occupied rooms.',
      reason: `Household occupancy is moderate (${result.occupancy} people, Medium membership: ${result.occupancyDegrees.Medium.toFixed(2)}).`,
    });
  }

  // 4. Overall Strategy Summary
  if (result.classification === 'Low') {
    recs.push({
      id: 'overall-low',
      category: 'Overall Strategy',
      priority: 'High Priority',
      title: 'Immediate efficiency review recommended',
      action:
        'Focus first on turning off idle loads in empty rooms and reducing heavy cooling or standby power while keeping occupants comfortable.',
      reason: `The Mamdani fuzzy model calculated ${result.crispOutput.toFixed(2)}% (Low Energy Saving Level), indicating high consumption relative to occupancy and temperature.`,
    });
  } else if (result.classification === 'Medium') {
    recs.push({
      id: 'overall-med',
      category: 'Overall Strategy',
      priority: 'Recommended',
      title: 'Balanced usage with room to optimise',
      action:
        'Small adjustments to cooling thermostat settings, room zoning, and standby switching can lift your household into the High saving tier.',
      reason: `The Mamdani fuzzy model calculated ${result.crispOutput.toFixed(2)}% (Medium Energy Saving Level).`,
    });
  } else {
    recs.push({
      id: 'overall-high',
      category: 'Overall Strategy',
      priority: 'Maintain',
      title: 'Strong energy-saving balance achieved',
      action:
        'Keep monitoring daily kWh consumption and thermal comfort so efficiency stays high even as occupancy changes.',
      reason: `The Mamdani fuzzy model calculated ${result.crispOutput.toFixed(2)}% (High Energy Saving Level).`,
    });
  }

  return recs;
}
