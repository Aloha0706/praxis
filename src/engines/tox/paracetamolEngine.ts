/**
 * Moteur pur — Intoxication au paracétamol : Nomogramme de Rumack-Matthew & Protocoles NAC IV.
 * Zéro donnée stockée. Zéro NaN / Infinity.
 * Sources EBM :
 * - Rumack BH, Matthew H. Pediatrics 1975 (courbes exponentielles t½ = 4 h).
 * - Pettie JM et al. SNAP 12h regimen. Lancet 2019.
 * - SRLF / SFMU 2017 — Intoxications médicamenteuses graves.
 */

export type ParacetamolUnit = 'mg/L' | 'umol/L';
export type ParacetamolIngestionMode = 'single-known' | 'repeated-or-unknown';
export type ParacetamolStatus =
  | 'below-line'
  | 'treat-standard'
  | 'treat-high'
  | 'too-early'
  | 'inapplicable';

/** MW paracétamol = 151,16 g/mol → 1 mg/L (µg/mL) = 6,6155 µmol/L */
export const PARACETAMOL_MG_L_TO_UMOL_L = 6.6155;

export function convertParacetamolToMgL(value: number, unit: ParacetamolUnit): number {
  if (!Number.isFinite(value) || value < 0) return NaN;
  return unit === 'umol/L' ? value / PARACETAMOL_MG_L_TO_UMOL_L : value;
}

export function convertParacetamolMgLToUmolL(mgL: number): number {
  if (!Number.isFinite(mgL) || mgL < 0) return 0;
  return mgL * PARACETAMOL_MG_L_TO_UMOL_L;
}

/**
 * Seuil exact de la courbe de Rumack-Matthew à l'heure `hours` (valide de 4 h à 24 h).
 * Formule : Ligne × 2^(-(t - 4) / 4) (décroissance exponentielle de demi-vie 4 h).
 */
export function rumackThresholdMgL(hours: number, line: 100 | 150 | 200): number {
  if (!Number.isFinite(hours)) return 0;
  const clampedH = Math.max(4, Math.min(24, hours));
  return line * Math.pow(2, -(clampedH - 4) / 4);
}

export interface NacBagStep {
  order: number;
  label: string;
  doseMgKg: number;
  doseGrams: number;
  diluent: string;
  duration: string;
}

export interface NacRegimen {
  protocolId: 'prescott-21h' | 'snap-12h';
  title: string;
  effectiveWeightKg: number;
  weightCapped: boolean;
  totalGrams: number;
  steps: NacBagStep[];
}

export function computeNacRegimen(
  weightKg: number,
  protocolId: 'prescott-21h' | 'snap-12h',
): NacRegimen {
  const safeWeight = Number.isFinite(weightKg) ? Math.max(3, Math.min(250, weightKg)) : 70;
  const weightCapped = safeWeight > 110;
  const effW = Math.min(110, safeWeight);
  const round2 = (n: number) => Math.round(n * 100) / 100;

  if (protocolId === 'snap-12h') {
    const g1 = round2((effW * 100) / 1000);
    const g2 = round2((effW * 200) / 1000);
    return {
      protocolId: 'snap-12h',
      title: 'Protocole 12 h — SNAP (2 poches, Lancet 2019)',
      effectiveWeightKg: effW,
      weightCapped,
      totalGrams: round2(g1 + g2),
      steps: [
        {
          order: 1,
          label: 'Poche 1 (charge)',
          doseMgKg: 100,
          doseGrams: g1,
          diluent: '200 mL G5 % (ou NaCl 0,9 %)',
          duration: '2 h',
        },
        {
          order: 2,
          label: 'Poche 2 (entretien)',
          doseMgKg: 200,
          doseGrams: g2,
          diluent: '1 000 mL G5 % (ou NaCl 0,9 %)',
          duration: '10 h',
        },
      ],
    };
  }

  const g1 = round2((effW * 150) / 1000);
  const g2 = round2((effW * 50) / 1000);
  const g3 = round2((effW * 100) / 1000);
  return {
    protocolId: 'prescott-21h',
    title: 'Protocole classique 21 h — Prescott (3 poches)',
    effectiveWeightKg: effW,
    weightCapped,
    totalGrams: round2(g1 + g2 + g3),
    steps: [
      {
        order: 1,
        label: 'Poche 1 (charge)',
        doseMgKg: 150,
        doseGrams: g1,
        diluent: '200 mL G5 % (ou NaCl 0,9 %)',
        duration: '1 h',
      },
      {
        order: 2,
        label: 'Poche 2',
        doseMgKg: 50,
        doseGrams: g2,
        diluent: '500 mL G5 % (ou NaCl 0,9 %)',
        duration: '4 h',
      },
      {
        order: 3,
        label: 'Poche 3',
        doseMgKg: 100,
        doseGrams: g3,
        diluent: '1 000 mL G5 % (ou NaCl 0,9 %)',
        duration: '16 h',
      },
    ],
  };
}

export interface ParacetamolInput {
  ingestionMode: ParacetamolIngestionMode;
  hoursSinceIngestion: number;
  concentrationRaw: number;
  unit: ParacetamolUnit;
  highRiskTerrain: boolean;
  weightKg?: number;
}

export interface ParacetamolResult {
  error?: string;
  status: ParacetamolStatus;
  severity: 'low' | 'info' | 'high' | 'critical';
  headline: string;
  interpretation: string;
  concMgL: number;
  concUmolL: number;
  hours: number;
  activeLine: 100 | 150;
  line100AtT: number;
  line150AtT: number;
  line200AtT: number;
  isMassiveOverdoseAlert: boolean;
  showOnChart: boolean;
  nacPrescott?: NacRegimen;
  nacSnap?: NacRegimen;
  alerts: string[];
}

export function evaluateParacetamol(input: ParacetamolInput): ParacetamolResult {
  const activeLine: 100 | 150 = input.highRiskTerrain ? 100 : 150;

  const makeError = (error: string): ParacetamolResult => ({
    error,
    status: 'inapplicable',
    severity: 'info',
    headline: 'Paramètres invalides',
    interpretation: error,
    concMgL: 0,
    concUmolL: 0,
    hours: 0,
    activeLine,
    line100AtT: 0,
    line150AtT: 0,
    line200AtT: 0,
    isMassiveOverdoseAlert: false,
    showOnChart: false,
    alerts: [],
  });

  if (
    !Number.isFinite(input.hoursSinceIngestion) ||
    input.hoursSinceIngestion < 0 ||
    input.hoursSinceIngestion > 168
  ) {
    return makeError('Délai depuis l’ingestion invalide (attendu : 0 à 168 h).');
  }

  const concMgL = convertParacetamolToMgL(input.concentrationRaw, input.unit);
  if (!Number.isFinite(concMgL) || concMgL < 0 || concMgL > 2000) {
    return makeError('Paracétamolémie invalide (attendue : 0 à 2 000 mg/L).');
  }

  if (
    input.weightKg !== undefined &&
    (!Number.isFinite(input.weightKg) || input.weightKg < 3 || input.weightKg > 250)
  ) {
    return makeError('Poids invalide (attendu : 3 à 250 kg).');
  }

  const concUmolL = convertParacetamolMgLToUmolL(concMgL);
  const weight = input.weightKg ?? 70;
  const nacPrescott = computeNacRegimen(weight, 'prescott-21h');
  const nacSnap = computeNacRegimen(weight, 'snap-12h');

  const line100AtT = rumackThresholdMgL(input.hoursSinceIngestion, 100);
  const line150AtT = rumackThresholdMgL(input.hoursSinceIngestion, 150);
  const line200AtT = rumackThresholdMgL(input.hoursSinceIngestion, 200);
  const line300AtT = line150AtT * 2;
  const isMassiveOverdoseAlert =
    input.ingestionMode === 'single-known' &&
    input.hoursSinceIngestion >= 4 &&
    input.hoursSinceIngestion <= 24 &&
    concMgL >= line300AtT;

  const alerts: string[] = [];
  if (isMassiveOverdoseAlert) {
    alerts.push(
      'INGESTION MASSIVE (≥ ligne doublée 300 mg/L à H4) : haut risque d’échec du schéma standard → avis Centre Antipoison / réanimation pour discuter doublement de la dernière poche de NAC (et surveillance lactates / acidose).',
    );
  }

  if (input.ingestionMode === 'repeated-or-unknown' || input.hoursSinceIngestion > 24) {
    alerts.push(
      'Le nomogramme de Rumack-Matthew NE S’APPLIQUE PAS en cas de prises répétées, d’heure inconnue, de forme LP ou au-delà de H24.',
    );
    return {
      status: 'inapplicable',
      severity: 'high',
      headline: 'Nomogramme inapplicable — Bilan hépatique & discussion NAC',
      interpretation:
        'Doser ASAT, ALAT, TP/INR, bilirubine, créatinine et lactates. Débuter la N-acétylcystéine (NAC) IV sans attendre dès qu’il existe une paracétamolémie détectable, une cytolyse hépatique ou une dose ingérée toxique (> 150 mg/kg ou > 7,5–10 g).',
      concMgL,
      concUmolL,
      hours: input.hoursSinceIngestion,
      activeLine,
      line100AtT,
      line150AtT,
      line200AtT,
      isMassiveOverdoseAlert,
      showOnChart: false,
      nacPrescott,
      nacSnap,
      alerts,
    };
  }

  if (input.hoursSinceIngestion < 4) {
    alerts.push(
      'Ne JAMAIS interpréter le nomogramme avant H4 : l’absorption digestive peut encore être incomplète.',
    );
    return {
      status: 'too-early',
      severity: 'info',
      headline: `Prélèvement trop précoce (H${input.hoursSinceIngestion.toFixed(1).replace(/\.0$/, '')} < H4)`,
      interpretation:
        'Reprélever une paracétamolémie à H4 exactes post-ingestion pour utiliser le nomogramme de Rumack-Matthew. Discuter l’initiation probabiliste de la NAC sans attendre si ingestion massive (> 150–200 mg/kg) ou délai réel potentiellement > 8 h.',
      concMgL,
      concUmolL,
      hours: input.hoursSinceIngestion,
      activeLine,
      line100AtT,
      line150AtT,
      line200AtT,
      isMassiveOverdoseAlert: false,
      showOnChart: false,
      nacPrescott,
      nacSnap,
      alerts,
    };
  }

  const activeThreshold = input.highRiskTerrain ? line100AtT : line150AtT;

  if (concMgL >= line200AtT) {
    return {
      status: 'treat-high',
      severity: 'critical',
      headline: 'AU-DESSUS de la ligne 200 mg/L — NAC IV IMMÉDIATE',
      interpretation:
        'Toxicité hépatique probable en l’absence de traitement. Débuter la N-acétylcystéine (NAC) IV sans délai, prélever ASAT/ALAT, TP/INR, créatinine et lactates.',
      concMgL,
      concUmolL,
      hours: input.hoursSinceIngestion,
      activeLine,
      line100AtT,
      line150AtT,
      line200AtT,
      isMassiveOverdoseAlert,
      showOnChart: true,
      nacPrescott,
      nacSnap,
      alerts,
    };
  }

  if (concMgL >= activeThreshold) {
    return {
      status: 'treat-standard',
      severity: 'high',
      headline: `AU-DESSUS du seuil ${activeLine} mg/L — NAC IV INDIQUÉE`,
      interpretation: `Zone de traitement (${input.highRiskTerrain ? 'terrain à risque : seuil abaissé à 100 mg/L à H4' : 'seuil standard de sécurité : 150 mg/L à H4'}). Débuter la N-acétylcystéine (NAC) IV immédiatement et contrôler bilan hépatique / INR.`,
      concMgL,
      concUmolL,
      hours: input.hoursSinceIngestion,
      activeLine,
      line100AtT,
      line150AtT,
      line200AtT,
      isMassiveOverdoseAlert,
      showOnChart: true,
      nacPrescott,
      nacSnap,
      alerts,
    };
  }

  return {
    status: 'below-line',
    severity: 'low',
    headline: `SOUS le seuil ${activeLine} mg/L — Risque hépatique très faible`,
    interpretation:
      'En cas d’ingestion aiguë unique à heure certaine (non LP, non échelonnée), la NAC n’est habituellement pas indiquée. Vérifier l’absence de co-ingestion et contrôler le bilan selon la clinique.',
    concMgL,
    concUmolL,
    hours: input.hoursSinceIngestion,
    activeLine,
    line100AtT,
    line150AtT,
    line200AtT,
    isMassiveOverdoseAlert: false,
    showOnChart: true,
    nacPrescott,
    nacSnap,
    alerts,
  };
}
