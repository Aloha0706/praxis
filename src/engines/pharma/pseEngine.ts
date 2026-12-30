export type PseUnit = 'mcg_kg_min' | 'mg_kg_h' | 'mg_h' | 'mcg_min';

export interface PsePreset {
  id: string;
  label: string;
  drugAmountMg: number;
  volumeMl: number;
  defaultUnit: PseUnit;
  defaultDose: number;
  note: string;
}

export const PSE_UNIT_LABELS: Record<PseUnit, string> = {
  mcg_kg_min: 'µg/kg/min',
  mg_kg_h: 'mg/kg/h',
  mg_h: 'mg/h',
  mcg_min: 'µg/min',
};

export function pseUnitRequiresWeight(unit: PseUnit): boolean {
  return unit === 'mcg_kg_min' || unit === 'mg_kg_h';
}

export const PSE_PRESETS: PsePreset[] = [
  {
    id: 'noradrenaline-8',
    label: 'Noradrénaline 8 mg / 50 mL',
    drugAmountMg: 8,
    volumeMl: 50,
    defaultUnit: 'mcg_kg_min',
    defaultDose: 0.2,
    note: 'Dilution standard adulte (0,16 mg/mL = 160 µg/mL). Doubler à 16 mg/50 mL si besoin > 15–20 mL/h.',
  },
  {
    id: 'noradrenaline-16',
    label: 'Noradrénaline 16 mg / 50 mL',
    drugAmountMg: 16,
    volumeMl: 50,
    defaultUnit: 'mcg_kg_min',
    defaultDose: 0.3,
    note: 'Forte concentration (0,32 mg/mL = 320 µg/mL), idéal VVC en choc sévère.',
  },
  {
    id: 'adrenaline-5',
    label: 'Adrénaline 5 mg / 50 mL',
    drugAmountMg: 5,
    volumeMl: 50,
    defaultUnit: 'mcg_kg_min',
    defaultDose: 0.1,
    note: 'Concentration 0,1 mg/mL (100 µg/mL).',
  },
  {
    id: 'dobutamine-250',
    label: 'Dobutamine 250 mg / 50 mL',
    drugAmountMg: 250,
    volumeMl: 50,
    defaultUnit: 'mcg_kg_min',
    defaultDose: 5,
    note: 'Concentration 5 mg/mL (5 000 µg/mL). Usual : 2,5 à 20 µg/kg/min.',
  },
  {
    id: 'nicardipine-50',
    label: 'Nicardipine 50 mg / 50 mL',
    drugAmountMg: 50,
    volumeMl: 50,
    defaultUnit: 'mg_h',
    defaultDose: 5,
    note: 'Concentration 1 mg/mL (pur ou dilué selon protocole). Usual : 2 à 15 mg/h.',
  },
  {
    id: 'propofol-500',
    label: 'Propofol 1 % (500 mg / 50 mL)',
    drugAmountMg: 500,
    volumeMl: 50,
    defaultUnit: 'mg_kg_h',
    defaultDose: 2,
    note: 'Pur 10 mg/mL. Usual sédation réa : 0,5 à 4 mg/kg/h (vigilance PRIS > 4 mg/kg/h prolongé).',
  },
  {
    id: 'ketamine-250',
    label: 'Kétamine 250 mg / 50 mL',
    drugAmountMg: 250,
    volumeMl: 50,
    defaultUnit: 'mg_kg_h',
    defaultDose: 0.5,
    note: 'Concentration 5 mg/mL. Analgésie : 0,1–0,3 mg/kg/h ; sédation : 0,5–2 mg/kg/h.',
  },
  {
    id: 'amiodarone-300',
    label: 'Amiodarone 300 mg / 50 mL',
    drugAmountMg: 300,
    volumeMl: 50,
    defaultUnit: 'mg_h',
    defaultDose: 37.5,
    note: 'Diluer impérativement dans G5 % (jamais NaCl 0,9 % !). Ex. 900 mg / 24 h = 37,5 mg/h.',
  },
];

export interface PseForwardInput {
  dose: number;
  unit: PseUnit;
  drugAmountMg: number;
  volumeMl: number;
  weightKg?: number;
}

export interface PseReverseInput {
  rateMlPerH: number;
  unit: PseUnit;
  drugAmountMg: number;
  volumeMl: number;
  weightKg?: number;
}

export type PseOutcome =
  | { status: 'error'; reason: string }
  | {
      status: 'ok';
      rateMlPerH: number;
      doseInUnit: number;
      unit: PseUnit;
      concentrationMgPerMl: number;
      concentrationMcgPerMl: number;
      dosePerHourMg: number;
      autonomyHours: number;
    };

function validateCommon(drugAmountMg: number, volumeMl: number, unit: PseUnit, weightKg?: number): string | null {
  if (!Number.isFinite(drugAmountMg) || drugAmountMg <= 0) {
    return 'La quantité de médicament (mg) doit être > 0.';
  }
  if (!Number.isFinite(volumeMl) || volumeMl <= 0) {
    return 'Le volume total de la seringue (mL) doit être > 0.';
  }
  if (pseUnitRequiresWeight(unit)) {
    if (!Number.isFinite(weightKg) || (weightKg ?? 0) <= 0 || (weightKg ?? 0) > 300) {
      return 'Renseigne un poids valide (entre 1 et 300 kg) pour cette unité.';
    }
  }
  return null;
}

function doseToMgPerHour(dose: number, unit: PseUnit, weightKg = 0): number {
  switch (unit) {
    case 'mcg_kg_min':
      return (dose * weightKg * 60) / 1000;
    case 'mg_kg_h':
      return dose * weightKg;
    case 'mg_h':
      return dose;
    case 'mcg_min':
      return (dose * 60) / 1000;
  }
}

function mgPerHourToDose(mgPerHour: number, unit: PseUnit, weightKg = 0): number {
  switch (unit) {
    case 'mcg_kg_min':
      return (mgPerHour * 1000) / (weightKg * 60);
    case 'mg_kg_h':
      return mgPerHour / weightKg;
    case 'mg_h':
      return mgPerHour;
    case 'mcg_min':
      return (mgPerHour * 1000) / 60;
  }
}

export function computePseRate(input: PseForwardInput): PseOutcome {
  const err = validateCommon(input.drugAmountMg, input.volumeMl, input.unit, input.weightKg);
  if (err) return { status: 'error', reason: err };
  if (!Number.isFinite(input.dose) || input.dose <= 0) {
    return { status: 'error', reason: 'La dose prescrite doit être > 0.' };
  }

  const concentrationMgPerMl = input.drugAmountMg / input.volumeMl;
  const concentrationMcgPerMl = concentrationMgPerMl * 1000;
  const dosePerHourMg = doseToMgPerHour(input.dose, input.unit, input.weightKg);
  const rateMlPerH = dosePerHourMg / concentrationMgPerMl;
  if (!Number.isFinite(rateMlPerH) || rateMlPerH <= 0) {
    return { status: 'error', reason: 'Résultat hors bornes calculables.' };
  }

  return {
    status: 'ok',
    rateMlPerH,
    doseInUnit: input.dose,
    unit: input.unit,
    concentrationMgPerMl,
    concentrationMcgPerMl,
    dosePerHourMg,
    autonomyHours: input.volumeMl / rateMlPerH,
  };
}

export function computePseDoseFromRate(input: PseReverseInput): PseOutcome {
  const err = validateCommon(input.drugAmountMg, input.volumeMl, input.unit, input.weightKg);
  if (err) return { status: 'error', reason: err };
  if (!Number.isFinite(input.rateMlPerH) || input.rateMlPerH <= 0) {
    return { status: 'error', reason: 'Le débit PSE (mL/h) doit être > 0.' };
  }

  const concentrationMgPerMl = input.drugAmountMg / input.volumeMl;
  const concentrationMcgPerMl = concentrationMgPerMl * 1000;
  const dosePerHourMg = input.rateMlPerH * concentrationMgPerMl;
  const doseInUnit = mgPerHourToDose(dosePerHourMg, input.unit, input.weightKg);
  if (!Number.isFinite(doseInUnit) || doseInUnit <= 0) {
    return { status: 'error', reason: 'Résultat hors bornes calculables.' };
  }

  return {
    status: 'ok',
    rateMlPerH: input.rateMlPerH,
    doseInUnit,
    unit: input.unit,
    concentrationMgPerMl,
    concentrationMcgPerMl,
    dosePerHourMg,
    autonomyHours: input.volumeMl / input.rateMlPerH,
  };
}
