/**
 * Moteur pur — Estimation de l'alcoolémie & de l'élimination de l'éthanol (Widmark / Watson).
 * Cinétique d'ordre 0 (élimination linéaire indépendante de la demi-vie).
 * Outil pédagogique & d'anticipation — ne remplace JAMAIS un éthylomètre ou une alcoolémie veineuse.
 * Sources : Widmark (1932), Watson PE et al. (J Stud Alcohol 1980), Goldfrank's Toxicologic Emergencies (11e éd.).
 */

import { formatClockOffset } from './toxPkEngine';

export interface AlcoholDrinkPreset {
  id: string;
  label: string;
  shortLabel: string;
  volumeCl: number;
  abvPercent: number;
}

export const ALCOHOL_DRINK_PRESETS: readonly AlcoholDrinkPreset[] = [
  { id: 'beer-25', label: 'Demi bière (25 cL · 5°)', shortLabel: 'Demi 25 cL', volumeCl: 25, abvPercent: 5 },
  { id: 'beer-50', label: 'Pinte bière (50 cL · 5°)', shortLabel: 'Pinte 50 cL', volumeCl: 50, abvPercent: 5 },
  { id: 'beer-strong', label: 'Bière forte (50 cL · 8°)', shortLabel: 'Bière 8° 50 cL', volumeCl: 50, abvPercent: 8 },
  { id: 'wine-12', label: 'Verre de vin (12 cL · 12°)', shortLabel: 'Vin 12 cL', volumeCl: 12, abvPercent: 12 },
  { id: 'spirit-4', label: 'Dose spiritueux / shot (4 cL · 40°)', shortLabel: 'Shot 4 cL', volumeCl: 4, abvPercent: 40 },
  { id: 'wine-bottle', label: 'Bouteille de vin (75 cL · 12°)', shortLabel: 'Bouteille 75 cL', volumeCl: 75, abvPercent: 12 },
];

export interface AlcoholDrinkEntry {
  id: string;
  label: string;
  volumeCl: number;
  abvPercent: number;
  count: number;
}

export interface AlcoholPkInput {
  sex: 'male' | 'female';
  weightKg: number;
  ageYears?: number;
  heightCm?: number;
  fasting: boolean;
  chronicHeavyDrinker: boolean;
  hoursSinceFirstDrink: number;
  hoursSinceLastDrink: number;
  drinks: readonly AlcoholDrinkEntry[];
  nowDate?: Date;
}

export interface AlcoholTimelinePoint {
  hourOffset: number;
  clockLabel: string;
  standardGPerL: number;
  conservativeGPerL: number;
}

export interface AlcoholPkResult {
  error?: string;
  formulaUsed: 'Watson (âge + taille + poids)' | 'Widmark standard';
  diffusionCoeffR: number;
  totalGrams: number;
  standardUnits: number;
  peakTheoreticalGPerL: number;
  currentGPerLStandard: number;
  currentGPerLConservative: number;
  eliminationRateStandard: number;
  eliminationRateConservative: number;
  absorptionStillOngoing: boolean;
  peakDelayH: number;
  hoursTo050Standard: number;
  hoursTo050Conservative: number;
  clockTo050Standard: string;
  clockTo050Conservative: string;
  hoursTo020Standard: number;
  hoursTo020Conservative: number;
  clockTo020Standard: string;
  clockTo020Conservative: string;
  hoursTo000Standard: number;
  hoursTo000Conservative: number;
  clockTo000Standard: string;
  clockTo000Conservative: string;
  timeline: AlcoholTimelinePoint[];
}

function clamp(v: number, min: number, max: number): number {
  if (!Number.isFinite(v)) return min;
  return Math.min(max, Math.max(min, v));
}

export function computeGramsOfEthanol(
  volumeCl: number,
  abvPercent: number,
  count: number,
): number {
  if (
    !Number.isFinite(volumeCl) ||
    !Number.isFinite(abvPercent) ||
    !Number.isFinite(count) ||
    volumeCl <= 0 ||
    abvPercent <= 0 ||
    count <= 0
  ) {
    return 0;
  }
  // volumeCl * 10 = mL ; densité de l'éthanol ≈ 0,80 g/mL
  return count * volumeCl * 10 * (abvPercent / 100) * 0.8;
}

function round2(n: number): number {
  if (!Number.isFinite(n)) return 0;
  return Math.round(n * 100) / 100;
}

export function evaluateAlcoholPk(input: AlcoholPkInput): AlcoholPkResult {
  const nowDate = input.nowDate ?? new Date();
  const emptyError = (error: string): AlcoholPkResult => ({
    error,
    formulaUsed: 'Widmark standard',
    diffusionCoeffR: input.sex === 'male' ? 0.68 : 0.55,
    totalGrams: 0,
    standardUnits: 0,
    peakTheoreticalGPerL: 0,
    currentGPerLStandard: 0,
    currentGPerLConservative: 0,
    eliminationRateStandard: input.chronicHeavyDrinker ? 0.2 : 0.15,
    eliminationRateConservative: 0.1,
    absorptionStillOngoing: false,
    peakDelayH: input.fasting ? 0.75 : 1.5,
    hoursTo050Standard: 0,
    hoursTo050Conservative: 0,
    clockTo050Standard: '—',
    clockTo050Conservative: '—',
    hoursTo020Standard: 0,
    hoursTo020Conservative: 0,
    clockTo020Standard: '—',
    clockTo020Conservative: '—',
    hoursTo000Standard: 0,
    hoursTo000Conservative: 0,
    clockTo000Standard: '—',
    clockTo000Conservative: '—',
    timeline: [],
  });

  if (!Number.isFinite(input.weightKg) || input.weightKg < 25 || input.weightKg > 300) {
    return emptyError('Poids invalide (attendu : 25 à 300 kg).');
  }
  if (
    !Number.isFinite(input.hoursSinceFirstDrink) ||
    input.hoursSinceFirstDrink < 0 ||
    input.hoursSinceFirstDrink > 72
  ) {
    return emptyError('Délai depuis le début invalide (attendu : 0 à 72 h).');
  }
  if (
    !Number.isFinite(input.hoursSinceLastDrink) ||
    input.hoursSinceLastDrink < 0 ||
    input.hoursSinceLastDrink > 72
  ) {
    return emptyError('Délai depuis le dernier verre invalide (attendu : 0 à 72 h).');
  }

  let totalGrams = 0;
  for (const d of input.drinks) {
    totalGrams += computeGramsOfEthanol(d.volumeCl, d.abvPercent, d.count);
  }
  if (totalGrams <= 0) {
    return emptyError('Ajoute au moins une consommation alcoolisée pour lancer l’estimation.');
  }

  // Coefficient de diffusion r (Watson 1980 si âge + taille valides, sinon Widmark standard)
  let diffusionCoeffR = input.sex === 'male' ? 0.68 : 0.55;
  let formulaUsed: AlcoholPkResult['formulaUsed'] = 'Widmark standard';

  const hasValidAge =
    input.ageYears !== undefined &&
    Number.isFinite(input.ageYears) &&
    input.ageYears >= 15 &&
    input.ageYears <= 110;
  const hasValidHeight =
    input.heightCm !== undefined &&
    Number.isFinite(input.heightCm) &&
    input.heightCm >= 120 &&
    input.heightCm <= 230;

  if (hasValidAge && hasValidHeight) {
    const tbw =
      input.sex === 'male'
        ? 2.447 - 0.09156 * input.ageYears! + 0.1074 * input.heightCm! + 0.3362 * input.weightKg
        : -2.097 + 0.1069 * input.heightCm! + 0.2466 * input.weightKg;
    if (Number.isFinite(tbw) && tbw > 0) {
      diffusionCoeffR = clamp(tbw / (0.8 * input.weightKg), 0.45, 0.85);
      formulaUsed = 'Watson (âge + taille + poids)';
    }
  }

  const peakTheoreticalGPerL = totalGrams / (input.weightKg * diffusionCoeffR);
  const eliminationRateStandard = input.chronicHeavyDrinker ? 0.2 : 0.15;
  const eliminationRateConservative = 0.1;

  const elapsedForElim = Math.max(input.hoursSinceFirstDrink, input.hoursSinceLastDrink);
  const peakDelayH = input.fasting ? 0.75 : 1.5;
  const absorptionStillOngoing = input.hoursSinceLastDrink < peakDelayH;

  const currentGPerLStandard = Math.max(
    0,
    peakTheoreticalGPerL - eliminationRateStandard * elapsedForElim,
  );
  const currentGPerLConservative = Math.max(
    0,
    peakTheoreticalGPerL - eliminationRateConservative * elapsedForElim,
  );

  const timeToTarget = (current: number, target: number, rate: number): number =>
    current > target ? (current - target) / rate : 0;

  const hoursTo050Standard = timeToTarget(currentGPerLStandard, 0.5, eliminationRateStandard);
  const hoursTo050Conservative = timeToTarget(currentGPerLConservative, 0.5, eliminationRateConservative);
  const hoursTo020Standard = timeToTarget(currentGPerLStandard, 0.2, eliminationRateStandard);
  const hoursTo020Conservative = timeToTarget(currentGPerLConservative, 0.2, eliminationRateConservative);
  const hoursTo000Standard = timeToTarget(currentGPerLStandard, 0, eliminationRateStandard);
  const hoursTo000Conservative = timeToTarget(currentGPerLConservative, 0, eliminationRateConservative);

  const maxTimelineH = Math.min(24, Math.max(1, Math.ceil(hoursTo000Conservative)));
  const timeline: AlcoholTimelinePoint[] = [];
  for (let h = 0; h <= maxTimelineH; h += 1) {
    timeline.push({
      hourOffset: h,
      clockLabel: formatClockOffset(nowDate, h),
      standardGPerL: round2(Math.max(0, currentGPerLStandard - eliminationRateStandard * h)),
      conservativeGPerL: round2(Math.max(0, currentGPerLConservative - eliminationRateConservative * h)),
    });
  }

  return {
    formulaUsed,
    diffusionCoeffR: round2(diffusionCoeffR),
    totalGrams: Math.round(totalGrams * 10) / 10,
    standardUnits: Math.round((totalGrams / 10) * 10) / 10,
    peakTheoreticalGPerL: round2(peakTheoreticalGPerL),
    currentGPerLStandard: round2(currentGPerLStandard),
    currentGPerLConservative: round2(currentGPerLConservative),
    eliminationRateStandard,
    eliminationRateConservative,
    absorptionStillOngoing,
    peakDelayH,
    hoursTo050Standard,
    hoursTo050Conservative,
    clockTo050Standard: formatClockOffset(nowDate, hoursTo050Standard),
    clockTo050Conservative: formatClockOffset(nowDate, hoursTo050Conservative),
    hoursTo020Standard,
    hoursTo020Conservative,
    clockTo020Standard: formatClockOffset(nowDate, hoursTo020Standard),
    clockTo020Conservative: formatClockOffset(nowDate, hoursTo020Conservative),
    hoursTo000Standard,
    hoursTo000Conservative,
    clockTo000Standard: formatClockOffset(nowDate, hoursTo000Standard),
    clockTo000Conservative: formatClockOffset(nowDate, hoursTo000Conservative),
    timeline,
  };
}
