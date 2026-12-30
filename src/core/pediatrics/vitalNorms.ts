import type { EvidenceSource } from '../types/knowledge';

/**
 * Normes pédiatriques dynamiques par tranche d'âge (fonctions pures, zéro UI, zéro persistance).
 *
 * Ces données servent à piloter instantanément les repères de constantes vitales,
 * d'ECG et de biologie lorsque le Mode Pédiatrie est actif.
 *
 * Sources EBM de référence :
 * - Fleming S et al., The Lancet 2011 (centiles de FC et FR chez l'enfant)
 * - AHA PALS 2020 / ERC Paediatric Life Support Guidelines 2021 (seuils tensionnels & TSV)
 */

export type PediatricAgeBandId =
  | 'neonate'
  | 'infant_1_3m'
  | 'infant_3_12m'
  | 'toddler_1_2y'
  | 'preschool_2_5y'
  | 'school_5_12y'
  | 'adolescent_12_18y';

export interface PediatricAgeBand {
  id: PediatricAgeBandId;
  shortLabel: string;
  label: string;
  ageRangeLabel: string;
  estimatedWeightKg: {
    typical: number;
    range: string;
  };
  hr: {
    normalRange: string;
    tachycardiaThreshold: number;
    bradycardiaThreshold: number;
    svtAlertThreshold: number;
  };
  rr: {
    normalRange: string;
    tachypneaThreshold: number;
  };
  sbp: {
    normalRange: string;
    hypotensionThreshold: number;
  };
  ecg: {
    prRangeMs: string;
    qrsMaxMs: number;
    axisNote: string;
  };
  bio: {
    creatinineRange: string;
    ureaRange: string;
    hbLowerLimit: string;
    mcvLowerHint: string;
  };
  clinicalAlerts: string[];
}

export const PEDIATRIC_NORMS_SOURCES: EvidenceSource[] = [
  {
    title: 'Normal ranges of heart rate and respiratory rate in children from birth to 18 years of age: a systematic review of observational studies',
    organizationOrJournal: 'The Lancet (Fleming et al.)',
    publicationYear: 2011,
    evidenceType: 'meta-analyse',
    pmidOrDoi: '10.1016/S0140-6736(10)62226-X',
  },
  {
    title: 'European Resuscitation Council Guidelines 2021: Paediatric Life Support',
    organizationOrJournal: 'Resuscitation (ERC)',
    publicationYear: 2021,
    evidenceType: 'recommandation',
    pmidOrDoi: '10.1016/j.resuscitation.2021.02.015',
  },
];

export const PEDIATRIC_AGE_BANDS: readonly PediatricAgeBand[] = [
  {
    id: 'neonate',
    shortLabel: '< 1 mois',
    label: 'Nouveau-né (< 1 mois)',
    ageRangeLabel: '0 à 28 jours',
    estimatedWeightKg: { typical: 3.5, range: '2,5 – 4,5 kg' },
    hr: {
      normalRange: '110 – 160 /min',
      tachycardiaThreshold: 160,
      bradycardiaThreshold: 100,
      svtAlertThreshold: 220,
    },
    rr: {
      normalRange: '30 – 60 /min',
      tachypneaThreshold: 60,
    },
    sbp: {
      normalRange: '60 – 90 mmHg',
      hypotensionThreshold: 60,
    },
    ecg: {
      prRangeMs: '80 – 120 ms',
      qrsMaxMs: 80,
      axisNote: 'Déviation axiale droite physiologique (+60° à +160°, prépondérance VD).',
    },
    bio: {
      creatinineRange: '25 – 75 µmol/L (influence maternelle les premiers jours)',
      ureaRange: '1,4 – 4,5 mmol/L',
      hbLowerLimit: '< 14 g/dL (selon âge exact en jours)',
      mcvLowerHint: 'Physiologiquement macrocytaire (VGM 95 – 115 fL).',
    },
    clinicalAlerts: [
      'Toute fièvre ≥ 38,0 °C = urgence pédiatrique / bilan infectieux complet et hospitalisation.',
      'Hypoglycémie et déshydratation rapides ; poids exact obligatoire en mg/kg.',
      'Vomissements bilieux = volvulus du grêle jusqu’à preuve du contraire.',
    ],
  },
  {
    id: 'infant_1_3m',
    shortLabel: '1–3 mois',
    label: 'Nourrisson (1 – 3 mois)',
    ageRangeLabel: '1 à 3 mois',
    estimatedWeightKg: { typical: 5, range: '4 – 6 kg' },
    hr: {
      normalRange: '105 – 155 /min',
      tachycardiaThreshold: 155,
      bradycardiaThreshold: 95,
      svtAlertThreshold: 220,
    },
    rr: {
      normalRange: '30 – 55 /min',
      tachypneaThreshold: 55,
    },
    sbp: {
      normalRange: '70 – 100 mmHg',
      hypotensionThreshold: 70,
    },
    ecg: {
      prRangeMs: '85 – 130 ms',
      qrsMaxMs: 80,
      axisNote: 'Axe encore dévié à droite physiologiquement (+30° à +130°).',
    },
    bio: {
      creatinineRange: '15 – 40 µmol/L (une créat à 60 µmol/L est déjà très élevée !)',
      ureaRange: '1,5 – 5,0 mmol/L',
      hbLowerLimit: '< 9,5 – 10,5 g/dL (nadir physiologique vers 2–3 mois)',
      mcvLowerHint: 'VGM usuel ≈ 80 – 100 fL.',
    },
    clinicalAlerts: [
      'Fièvre ≥ 38,0 °C < 3 mois = zone rouge (risque d’infection bactérienne invasive).',
      'Risque d’apnées en cas de bronchiolite (VRS) ou coqueluche.',
      'Sténose hypertrophique du pylore (pic 2–8 semaines) : vomissements en jet non bilieux.',
    ],
  },
  {
    id: 'infant_3_12m',
    shortLabel: '3–12 mois',
    label: 'Nourrisson (3 – 12 mois)',
    ageRangeLabel: '3 à 12 mois',
    estimatedWeightKg: { typical: 8, range: '6 – 10 kg' },
    hr: {
      normalRange: '100 – 150 /min',
      tachycardiaThreshold: 150,
      bradycardiaThreshold: 90,
      svtAlertThreshold: 220,
    },
    rr: {
      normalRange: '25 – 50 /min',
      tachypneaThreshold: 50,
    },
    sbp: {
      normalRange: '72 – 104 mmHg',
      hypotensionThreshold: 70,
    },
    ecg: {
      prRangeMs: '90 – 140 ms',
      qrsMaxMs: 85,
      axisNote: 'Axe en transition (+10° à +120°).',
    },
    bio: {
      creatinineRange: '18 – 38 µmol/L',
      ureaRange: '1,8 – 5,5 mmol/L',
      hbLowerLimit: '< 10,5 – 11,0 g/dL',
      mcvLowerHint: 'VGM limite basse ≈ 70 fL.',
    },
    clinicalAlerts: [
      'Pic de bronchiolite sévère et début de la fenêtre d’invagination intestinale aiguë (IIA).',
      'Toute tachycardie > 220 /min régulière doit faire suspecter une TSV.',
      'Pyélonéphrite aiguë : cause fréquente de fièvre isolée sans signe urinaire.',
    ],
  },
  {
    id: 'toddler_1_2y',
    shortLabel: '1–2 ans',
    label: 'Petit enfant (1 – 2 ans)',
    ageRangeLabel: '12 à 24 mois',
    estimatedWeightKg: { typical: 11, range: '10 – 13 kg' },
    hr: {
      normalRange: '95 – 140 /min',
      tachycardiaThreshold: 140,
      bradycardiaThreshold: 85,
      svtAlertThreshold: 180,
    },
    rr: {
      normalRange: '22 – 40 /min',
      tachypneaThreshold: 40,
    },
    sbp: {
      normalRange: '80 – 106 mmHg',
      hypotensionThreshold: 72,
    },
    ecg: {
      prRangeMs: '95 – 150 ms',
      qrsMaxMs: 90,
      axisNote: 'Axe se rapprochant progressivement de la norme enfant (+10° à +110°).',
    },
    bio: {
      creatinineRange: '20 – 42 µmol/L',
      ureaRange: '1,8 – 6,0 mmol/L',
      hbLowerLimit: '< 11,0 g/dL',
      mcvLowerHint: 'VGM limite basse ≈ 71 – 72 fL (70 + âge).',
    },
    clinicalAlerts: [
      'Fenêtre à risque d’inhalation de corps étranger (cacahuète, petite pièce).',
      'Invagination intestinale aiguë : accès de pleurs paroxystiques avec pâleur.',
      'PALS hypotension : PAS < 70 + (2 × âge en années) mmHg.',
    ],
  },
  {
    id: 'preschool_2_5y',
    shortLabel: '2–5 ans',
    label: 'Âge préscolaire (2 – 5 ans)',
    ageRangeLabel: '2 à 5 ans',
    estimatedWeightKg: { typical: 15, range: '12 – 19 kg' },
    hr: {
      normalRange: '80 – 125 /min',
      tachycardiaThreshold: 125,
      bradycardiaThreshold: 75,
      svtAlertThreshold: 180,
    },
    rr: {
      normalRange: '20 – 34 /min',
      tachypneaThreshold: 34,
    },
    sbp: {
      normalRange: '86 – 112 mmHg',
      hypotensionThreshold: 74,
    },
    ecg: {
      prRangeMs: '100 – 160 ms',
      qrsMaxMs: 90,
      axisNote: 'Axe habituellement entre 0° et +100°.',
    },
    bio: {
      creatinineRange: '25 – 48 µmol/L',
      ureaRange: '2,0 – 6,0 mmol/L',
      hbLowerLimit: '< 11,0 g/dL',
      mcvLowerHint: 'VGM limite basse ≈ 72 – 75 fL (70 + âge).',
    },
    clinicalAlerts: [
      'Laryngite aiguë striduleuse fréquente ; garder en tête l’épiglottite si non vacciné.',
      'Tachycardie > 180 /min régulière : suspecter une TSV.',
      'Contre-indication AINS (ibuprofène) si varicelle ou infection ORL/cutanée sévère.',
    ],
  },
  {
    id: 'school_5_12y',
    shortLabel: '5–12 ans',
    label: 'Enfant scolaire (5 – 12 ans)',
    ageRangeLabel: '5 à 12 ans',
    estimatedWeightKg: { typical: 26, range: '19 – 40 kg' },
    hr: {
      normalRange: '70 – 110 /min',
      tachycardiaThreshold: 110,
      bradycardiaThreshold: 65,
      svtAlertThreshold: 180,
    },
    rr: {
      normalRange: '16 – 25 /min',
      tachypneaThreshold: 25,
    },
    sbp: {
      normalRange: '94 – 120 mmHg',
      hypotensionThreshold: 80,
    },
    ecg: {
      prRangeMs: '110 – 170 ms',
      qrsMaxMs: 100,
      axisNote: 'Axe proche de l’adulte (-10° à +100°).',
    },
    bio: {
      creatinineRange: '32 – 65 µmol/L',
      ureaRange: '2,2 – 6,5 mmol/L',
      hbLowerLimit: '< 11,5 g/dL',
      mcvLowerHint: 'VGM limite basse ≈ 75 – 80 fL (70 + âge).',
    },
    clinicalAlerts: [
      'PALS hypotension jusqu’à 10 ans : PAS < 70 + (2 × âge en années) mmHg.',
      'Vérifier la persistance éventuelle d’ondes T négatives en V1–V3 (aspect juvénile physiologique).',
    ],
  },
  {
    id: 'adolescent_12_18y',
    shortLabel: '12–18 ans',
    label: 'Adolescent (12 – 18 ans)',
    ageRangeLabel: '12 à 18 ans',
    estimatedWeightKg: { typical: 55, range: '40 – 70 kg' },
    hr: {
      normalRange: '60 – 100 /min',
      tachycardiaThreshold: 100,
      bradycardiaThreshold: 55,
      svtAlertThreshold: 150,
    },
    rr: {
      normalRange: '12 – 20 /min',
      tachypneaThreshold: 20,
    },
    sbp: {
      normalRange: '105 – 130 mmHg',
      hypotensionThreshold: 90,
    },
    ecg: {
      prRangeMs: '120 – 200 ms',
      qrsMaxMs: 110,
      axisNote: 'Axe identique à l’adulte (-30° à +90°).',
    },
    bio: {
      creatinineRange: '45 – 95 µmol/L (proche adulte selon masse musculaire)',
      ureaRange: '2,5 – 7,5 mmol/L',
      hbLowerLimit: '< 12 g/dL (F) · < 13 g/dL (H)',
      mcvLowerHint: 'VGM usuel ≈ 80 – 98 fL.',
    },
    clinicalAlerts: [
      'Seuil d’hypotension type adulte (PAS < 90 mmHg) et posologies plafonnées aux doses adultes.',
      'Penser systématiquement aux toxiques / grossesse selon contexte.',
    ],
  },
];

export const DEFAULT_PEDIATRIC_BAND_ID: PediatricAgeBandId = 'preschool_2_5y';

export function getPediatricBand(id: PediatricAgeBandId): PediatricAgeBand {
  return (
    PEDIATRIC_AGE_BANDS.find((band) => band.id === id) ?? PEDIATRIC_AGE_BANDS[4]!
  );
}

/**
 * Convertit un âge saisi numériquement (en mois ou années) vers la tranche correspondante.
 * Rejette explicitement NaN, Infinity, valeurs négatives ou > 18 ans.
 */
export function resolveAgeBandFromAge(
  value: number,
  unit: 'months' | 'years',
): PediatricAgeBandId | null {
  if (!Number.isFinite(value) || value < 0) {
    return null;
  }
  const ageMonths = unit === 'years' ? value * 12 : value;
  if (ageMonths > 18 * 12) {
    return null;
  }
  if (ageMonths < 1) return 'neonate';
  if (ageMonths < 3) return 'infant_1_3m';
  if (ageMonths < 12) return 'infant_3_12m';
  if (ageMonths < 24) return 'toddler_1_2y';
  if (ageMonths < 60) return 'preschool_2_5y';
  if (ageMonths < 144) return 'school_5_12y';
  return 'adolescent_12_18y';
}
