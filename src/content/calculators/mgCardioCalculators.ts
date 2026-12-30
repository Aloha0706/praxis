import type { CalculatorBrick } from '../../core/types/knowledge';
import { formatClinicalNumber } from '../../core/units/converter';

/**
 * Pack Médecine Générale, Cardio & Urgences :
 * - Score HEART (douleur thoracique hors STEMI/OMI)
 * - SCORE2 (ESC 2021 — risque CV à 10 ans, 40–69 ans, 4 régions européennes dont France)
 * - Score CRB-65 (pneumopathie aiguë communautaire en ville)
 * - Score PHQ-9 (dépistage & sévérité de la dépression + alerte item 9 suicidaire)
 *
 * Contenus marqués `isDemoPhase0: true` jusqu'à validation clinique humaine finale.
 * Sources strictement EBM (hors ECN/EDN) — aucun PMID/DOI inventé.
 */

export const CALC_HEART: CalculatorBrick = {
  id: 'calc-heart',
  type: 'calculator',
  module: 'scores',
  category: 'probabilite',
  toolKind: 'score',
  callableInline: true,
  title: 'Score HEART (Douleur thoracique)',
  shortTitle: 'HEART',
  subtitle: 'Stratification du risque de MACE à 6 semaines aux urgences / soins primaires (hors STEMI/OMI)',
  keywords: [
    'heart', 'douleur thoracique', 'sca', 'nstemi', 'mace', 'troponine',
    'cardio', 'urgences', 'mg', 'coronarien', 'ecg',
  ],
  specialties: ['cardio', 'general'],
  contexts: ['urgences', 'ambulatoire'],
  population: 'adult',
  isDemoPhase0: true,
  sources: [
    {
      title: 'Chest pain in the emergency room: value of the HEART score',
      organizationOrJournal: 'Netherlands Heart Journal (Six AJ, Backus BE, Kelder JC)',
      publicationYear: 2008,
      evidenceType: 'article-princeps',
    },
    {
      title: 'A prospective validation of the HEART score for chest pain patients at the emergency department',
      organizationOrJournal: 'International Journal of Cardiology (Backus BE et al.)',
      publicationYear: 2013,
      evidenceType: 'cohorte',
    },
  ],
  lastVerifiedAt: '2026-12-29',
  fields: [
    {
      kind: 'select',
      id: 'history',
      label: 'H — Histoire / anamnèse clinique',
      defaultValue: '0',
      options: [
        { value: '0', label: 'Peu suspecte', badge: '0' },
        { value: '1', label: 'Modérément suspecte', badge: '+1' },
        { value: '2', label: 'Fortement suspecte', badge: '+2' },
      ],
    },
    {
      kind: 'select',
      id: 'ecg',
      label: 'E — ECG 12 dérivations',
      defaultValue: '0',
      options: [
        { value: '0', label: 'Normal', badge: '0' },
        {
          value: '1',
          label: 'Anomalie non spécifique de repolarisation / BBG / pacemaker',
          badge: '+1',
        },
        { value: '2', label: 'Sous-décalage ST significatif (hors STEMI/OMI)', badge: '+2' },
      ],
    },
    {
      kind: 'select',
      id: 'age',
      label: 'A — Âge',
      defaultValue: '0',
      options: [
        { value: '0', label: '< 45 ans', badge: '0' },
        { value: '1', label: '45 – 64 ans', badge: '+1' },
        { value: '2', label: '≥ 65 ans', badge: '+2' },
      ],
    },
    {
      kind: 'select',
      id: 'riskFactors',
      label: 'R — Facteurs de risque cardiovasculaire',
      helper: 'HTA, diabète, hypercholestérolémie, tabagisme, obésité (IMC > 30), ATCD familiaux précoces',
      defaultValue: '0',
      options: [
        { value: '0', label: 'Aucun facteur de risque connu', badge: '0' },
        { value: '1', label: '1 ou 2 facteurs de risque', badge: '+1' },
        { value: '2', label: '≥ 3 facteurs de risque OU ATCD athéromateux connu', badge: '+2' },
      ],
    },
    {
      kind: 'select',
      id: 'troponin',
      label: 'T — Troponine initiale (par rapport à la LSN)',
      defaultValue: '0',
      options: [
        { value: '0', label: '≤ limite supérieure de la normale (LSN)', badge: '0' },
        { value: '1', label: '1 à 3 × LSN', badge: '+1' },
        { value: '2', label: '> 3 × LSN', badge: '+2' },
      ],
    },
  ],
  compute: (values) => {
    const score =
      Number(values.history ?? 0) +
      Number(values.ecg ?? 0) +
      Number(values.age ?? 0) +
      Number(values.riskFactors ?? 0) +
      Number(values.troponin ?? 0);

    const limits = [
      'Ne s’applique JAMAIS devant un sus-décalage ST / équivalent OMI à l’ECG ni une instabilité hémodynamique.',
      'Ne remplace pas la cinétique troponine hs ESC 2023 (0h/1h ou 0h/2h) ni l’exclusion des autres « Can’t Miss » (EP, dissection aortique, tamponnade).',
    ];
    const formulaText = 'HEART = Histoire (0–2) + ECG (0–2) + Âge (0–2) + FDR (0–2) + Troponine (0–2).';

    if (score <= 3) {
      return {
        status: 'ok',
        value: score,
        unit: '/10',
        severity: 'low',
        headline: 'Risque faible (0–3) — MACE à 6 semaines ≈ 0,9 – 1,7 %',
        interpretation:
          'Retour à domicile envisageable avec réévaluation rapide en ambulatoire APRÈS ECG non ischémique et cinétique troponine hs négative (algorithme ESC 2023) si aucune autre cause grave suspectée.',
        limits,
        formulaText,
        suggestedToolIds: ['calc-troponin-esc'],
      };
    }

    if (score <= 6) {
      return {
        status: 'ok',
        value: score,
        unit: '/10',
        severity: 'high',
        headline: 'Risque intermédiaire (4–6) — MACE à 6 semaines ≈ 12 – 16,6 %',
        interpretation:
          'Surveillance hospitalière (UHCD / cardiologie), cinétique troponine hs ESC 2023, ECG répétés et discussion d’imagerie fonctionnelle / coroscanner selon contexte.',
        limits,
        formulaText,
        suggestedToolIds: ['calc-troponin-esc'],
      };
    }

    return {
      status: 'ok',
      value: score,
      unit: '/10',
      severity: 'critical',
      headline: 'Risque élevé (7–10) — MACE à 6 semaines ≈ 50 – 65 %',
      interpretation:
        'Filière SCA / avis cardiologique urgent et hospitalisation en USIC. Discuter traitement antithrombotique et stratégie invasive précoce selon l’évaluation complète.',
      limits,
      formulaText,
      suggestedToolIds: ['calc-troponin-esc'],
    };
  },
};

type Score2Region = 'low' | 'moderate' | 'high' | 'very-high';

const SCORE2_SCALES: Record<
  Score2Region,
  { male: { scale1: number; scale2: number }; female: { scale1: number; scale2: number } }
> = {
  low: {
    male: { scale1: -0.5699, scale2: 0.7476 },
    female: { scale1: -0.738, scale2: 0.7019 },
  },
  moderate: {
    male: { scale1: -0.1565, scale2: 0.8009 },
    female: { scale1: -0.3143, scale2: 0.7701 },
  },
  high: {
    male: { scale1: 0.3207, scale2: 0.936 },
    female: { scale1: 0.571, scale2: 0.9369 },
  },
  'very-high': {
    male: { scale1: 0.5836, scale2: 0.8294 },
    female: { scale1: 0.9412, scale2: 0.8329 },
  },
};

const DEFAULT_SCORE2_SCALE = {
  male: { scale1: -0.5699, scale2: 0.7476 },
  female: { scale1: -0.738, scale2: 0.7019 },
};

export const CALC_SCORE2: CalculatorBrick = {
  id: 'calc-score2',
  type: 'calculator',
  module: 'scores',
  category: 'probabilite',
  toolKind: 'score',
  callableInline: true,
  title: 'SCORE2 (ESC 2021 — Risque CV à 10 ans)',
  shortTitle: 'SCORE2 (ESC)',
  subtitle: 'Moteur officiel de HeartScore® ESC — risque d’événement CV fatal et non fatal à 10 ans (40–69 ans, prévention primaire)',
  keywords: [
    'score2', 'score 2', 'heartscore', 'heart score', 'esc', 'esc 2021', 'risque cardiovasculaire', 'rcv',
    'cholesterol', 'non-hdl', 'statine', 'prevention primaire', 'mg', 'cardio', 'hta', 'tabac',
  ],
  specialties: ['cardio', 'general'],
  contexts: ['ambulatoire'],
  population: 'adult',
  isDemoPhase0: true,
  sources: [
    {
      title: 'SCORE2 risk prediction algorithms: new models to estimate 10-year risk of cardiovascular disease in Europe',
      organizationOrJournal: 'European Heart Journal (SCORE2 Working Group & ESC)',
      publicationYear: 2021,
      evidenceType: 'cohorte',
    },
    {
      title: '2021 ESC Guidelines on cardiovascular disease prevention in clinical practice',
      organizationOrJournal: 'European Heart Journal (Visseren FLJ et al. / ESC)',
      publicationYear: 2021,
      evidenceType: 'recommandation',
    },
  ],
  lastVerifiedAt: '2026-12-29',
  fields: [
    {
      kind: 'select',
      id: 'region',
      label: 'Région européenne ESC',
      defaultValue: 'low',
      options: [
        { value: 'low', label: 'Faible risque (France, Belgique, Suisse, Espagne…)', badge: 'France' },
        { value: 'moderate', label: 'Risque modéré (Allemagne, Autriche, Grèce…)' },
        { value: 'high', label: 'Risque élevé (Croatie, Hongrie…)' },
        { value: 'very-high', label: 'Risque très élevé (Russie, Ukraine…)' },
      ],
    },
    {
      kind: 'select',
      id: 'sex',
      label: 'Sexe',
      defaultValue: 'male',
      options: [
        { value: 'male', label: 'Homme' },
        { value: 'female', label: 'Femme' },
      ],
    },
    {
      kind: 'number',
      id: 'age',
      label: 'Âge (40 – 69 ans)',
      canonicalUnit: 'ans',
      selectableUnits: ['ans'],
      min: 40,
      max: 69,
      step: 1,
      placeholder: 'ex. 55',
      required: true,
    },
    {
      kind: 'boolean',
      id: 'smoking',
      label: 'Tabagisme actif',
    },
    {
      kind: 'number',
      id: 'sbp',
      label: 'Pression artérielle systolique (PAS)',
      canonicalUnit: 'mmHg',
      selectableUnits: ['mmHg'],
      min: 90,
      max: 220,
      step: 1,
      placeholder: 'ex. 135',
      required: true,
    },
    {
      kind: 'number',
      id: 'totalChol',
      label: 'Cholestérol total',
      canonicalUnit: 'mmol/L',
      selectableUnits: ['g/L', 'mmol/L'],
      analyteContext: 'cholesterol',
      min: 2.0,
      max: 12.0,
      step: 0.1,
      placeholder: 'ex. 2,1 g/L ou 5,4 mmol/L',
      required: true,
    },
    {
      kind: 'number',
      id: 'hdlChol',
      label: 'Cholestérol HDL',
      canonicalUnit: 'mmol/L',
      selectableUnits: ['g/L', 'mmol/L'],
      analyteContext: 'cholesterol',
      min: 0.4,
      max: 4.0,
      step: 0.05,
      placeholder: 'ex. 0,55 g/L ou 1,4 mmol/L',
      required: true,
    },
  ],
  compute: (values) => {
    const missing: string[] = [];
    const age = typeof values.age === 'number' ? values.age : undefined;
    const sbp = typeof values.sbp === 'number' ? values.sbp : undefined;
    const totalChol = typeof values.totalChol === 'number' ? values.totalChol : undefined;
    const hdlChol = typeof values.hdlChol === 'number' ? values.hdlChol : undefined;

    if (age === undefined) missing.push('Âge');
    if (sbp === undefined) missing.push('PAS');
    if (totalChol === undefined) missing.push('Cholestérol total');
    if (hdlChol === undefined) missing.push('Cholestérol HDL');
    if (missing.length > 0) {
      return { status: 'incomplete', missingLabels: missing };
    }

    if (age! < 40 || age! > 69) {
      return {
        status: 'invalid',
        fieldId: 'age',
        reason: 'SCORE2 s’applique uniquement entre 40 et 69 ans (au-delà : SCORE2-OP).',
      };
    }
    if (hdlChol! >= totalChol!) {
      return {
        status: 'invalid',
        fieldId: 'hdlChol',
        reason: 'Le cholestérol HDL doit être strictement inférieur au cholestérol total.',
      };
    }

    const sex = values.sex === 'female' ? 'female' : 'male';
    const regionKey = String(values.region ?? 'low') as Score2Region;
    const smoking = values.smoking ? 1 : 0;

    const cage = (age! - 60) / 5;
    const csbp = (sbp! - 120) / 20;
    const ctchol = totalChol! - 6;
    const chdl = (hdlChol! - 1.3) / 0.5;

    const lp =
      sex === 'male'
        ? 0.3742 * cage +
          0.6012 * smoking +
          0.2777 * csbp +
          0.1458 * ctchol -
          0.2698 * chdl -
          0.0755 * cage * smoking -
          0.0255 * cage * csbp -
          0.0281 * cage * ctchol +
          0.0426 * cage * chdl
        : 0.4648 * cage +
          0.7744 * smoking +
          0.3131 * csbp +
          0.1002 * ctchol -
          0.2606 * chdl -
          0.1088 * cage * smoking -
          0.0277 * cage * csbp -
          0.0226 * cage * ctchol +
          0.0613 * cage * chdl;

    const s0 = sex === 'male' ? 0.9605 : 0.9776;
    const riskUncal = 1 - Math.pow(s0, Math.exp(lp));
    const clampedUncal = Math.min(0.999999, Math.max(0.000001, riskUncal));

    const regionScales = SCORE2_SCALES[regionKey] ?? DEFAULT_SCORE2_SCALE;
    const { scale1, scale2 } = regionScales[sex];
    const riskCal =
      1 - Math.exp(-Math.exp(scale1 + scale2 * Math.log(-Math.log(1 - clampedUncal))));
    const riskPct = Math.round(Math.min(100, Math.max(0, riskCal * 100)) * 10) / 10;

    const nonHdlMmol = totalChol! - hdlChol!;
    const nonHdlGL = nonHdlMmol / 2.5863;

    const isYounger = age! < 50;
    const highThreshold = isYounger ? 2.5 : 5.0;
    const veryHighThreshold = isYounger ? 7.5 : 10.0;

    let severity: 'low' | 'high' | 'critical' = 'low';
    let headline = '';
    let interpretation = '';

    if (riskPct < highThreshold) {
      severity = 'low';
      headline = `Risque faible à modéré (${formatClinicalNumber(riskPct, 1)} % — seuil ${isYounger ? '< 2,5 %' : '< 5,0 %'})`;
      interpretation =
        'Mesures hygiéno-diététiques prioritaires (arrêt tabac, activité physique, alimentation, contrôle tensionnel). Traitement hypolipémiant généralement non recommandé sauf modificateur majeur.';
    } else if (riskPct < veryHighThreshold) {
      severity = 'high';
      headline = `Risque élevé (${formatClinicalNumber(riskPct, 1)} % — seuil ${isYounger ? '2,5–7,4 %' : '5,0–9,9 %'})`;
      interpretation =
        'Discuter l’intensification des mesures préventives et l’instauration d’une statine (objectif ESC 2021 : LDL-c < 0,7 g/L [1,8 mmol/L] selon décision partagée) et contrôle tensionnel.';
    } else {
      severity = 'critical';
      headline = `Risque très élevé (${formatClinicalNumber(riskPct, 1)} % — seuil ${isYounger ? '≥ 7,5 %' : '≥ 10,0 %'})`;
      interpretation =
        'Traitement préventif recommandé (statine ± ézétimibe pour cible LDL-c < 0,55 g/L [1,4 mmol/L], sevrage tabagique, contrôle strict de la PA) après discussion partagée avec le patient.';
    }

    return {
      status: 'ok',
      value: formatClinicalNumber(riskPct, 1),
      unit: '%',
      secondaryValues: [
        {
          label: 'Cholestérol non-HDL',
          value: `${formatClinicalNumber(nonHdlMmol, 2)} mmol/L (${formatClinicalNumber(nonHdlGL, 2)} g/L)`,
        },
        {
          label: 'Tranche ESC 2021',
          value: isYounger ? '40–49 ans' : '50–69 ans',
        },
      ],
      severity,
      headline,
      interpretation,
      limits: [
        'Ne s’applique PAS en prévention secondaire (MCV athéromateuse connue), diabète (→ SCORE2-Diabetes), hypercholestérolémie familiale ou IRC sévère.',
        'Au-delà de 69 ans, utiliser SCORE2-OP (risque compétitif non cardiovasculaire).',
        'Toujours intégrer les modificateurs de risque (ATCD familiaux précoces, statut socio-économique, maladie inflammatoire chronique, Lp(a), CAC).',
      ],
      formulaText:
        'SCORE2 ESC 2021 : modèle de Cox sexe-spécifique (âge, tabac, PAS, CT, HDL, interactions âge) recalibré par région européenne (scale1 / scale2).',
    };
  },
};

export const CALC_CRB65: CalculatorBrick = {
  id: 'calc-crb65',
  type: 'calculator',
  module: 'scores',
  category: 'gravite',
  toolKind: 'score',
  callableInline: true,
  title: 'Score CRB-65 / CURB-65 (Pneumopathie)',
  shortTitle: 'CRB-65 / CURB-65',
  subtitle: 'Orientation ambulatoire vs hospitalisation d’une PAC — sans biologie (CRB-65 /4) ou avec urée optionnelle (CURB-65 /5)',
  keywords: [
    'crb65', 'crb-65', 'curb65', 'curb-65', 'uree', 'pneumopathie', 'pac', 'poumon',
    'mg', 'ambulatoire', 'hospitalisation', 'fievre', 'toux',
  ],
  specialties: ['pneumo', 'infectio', 'general'],
  contexts: ['ambulatoire', 'urgences'],
  population: 'adult',
  isDemoPhase0: true,
  sources: [
    {
      title: 'Defining community acquired pneumonia severity on presentation to hospital: an international derivation and validation study',
      organizationOrJournal: 'Thorax (Lim WS et al.)',
      publicationYear: 2003,
      evidenceType: 'cohorte',
    },
  ],
  lastVerifiedAt: '2026-12-29',
  fields: [
    {
      kind: 'boolean',
      id: 'confusion',
      label: 'C — Confusion aiguë (ou désorientation temps/espace)',
      pointsBadge: '+1',
    },
    {
      kind: 'select',
      id: 'urea',
      label: 'U — Urée sanguine (optionnel : passe en CURB-65)',
      defaultValue: 'not-done',
      options: [
        { value: 'not-done', label: 'Non dosée (calculer CRB-65 /4)', badge: 'CRB-65' },
        { value: 'normal', label: '≤ 7 mmol/L (≤ 0,42 g/L)', badge: '0' },
        { value: 'high', label: '> 7 mmol/L (> 0,42 g/L)', badge: '+1' },
      ],
    },
    {
      kind: 'boolean',
      id: 'respRate',
      label: 'R — Fréquence respiratoire ≥ 30 /min',
      pointsBadge: '+1',
    },
    {
      kind: 'boolean',
      id: 'lowBp',
      label: 'B — PAS < 90 mmHg ou PAD ≤ 60 mmHg',
      pointsBadge: '+1',
    },
    {
      kind: 'boolean',
      id: 'age65',
      label: '65 — Âge ≥ 65 ans',
      pointsBadge: '+1',
    },
  ],
  compute: (values) => {
    const ureaMode = String(values.urea ?? 'not-done');
    const isCurb65 = ureaMode === 'normal' || ureaMode === 'high';
    const baseScore =
      (values.confusion ? 1 : 0) +
      (values.respRate ? 1 : 0) +
      (values.lowBp ? 1 : 0) +
      (values.age65 ? 1 : 0);
    const score = baseScore + (ureaMode === 'high' ? 1 : 0);

    const limits = [
      'Ne prend pas en compte la SpO₂, l’étendue radiologique, les comorbidités décompensées ni l’isolement social.',
      'Toujours réévaluer cliniquement le patient à 48–72 h en ambulatoire.',
    ];

    if (isCurb65) {
      const formulaText = 'CURB-65 = Confusion + (Urée > 7 mmol/L) + (FR ≥ 30) + (PAS < 90 ou PAD ≤ 60) + (Âge ≥ 65).';
      if (score <= 1) {
        return {
          status: 'ok',
          value: score,
          unit: '/5',
          severity: 'low',
          headline: `CURB-65 = ${score} — Risque faible (mortalité < 3 %)`,
          interpretation:
            'Traitement ambulatoire envisageable si SpO₂ ≥ 92 %, absence de comorbidité décompensée, de vomissements ou de précarité / isolement empêchant le suivi.',
          limits,
          formulaText,
        };
      }
      if (score === 2) {
        return {
          status: 'ok',
          value: score,
          unit: '/5',
          severity: 'high',
          headline: 'CURB-65 = 2 — Risque intermédiaire (mortalité ≈ 9 %)',
          interpretation:
            'Évaluation hospitalière / courte hospitalisation ou UHCD recommandée (ou ambulatoire étroitement encadré si patient stable sans hypoxémie ni fragilité).',
          limits,
          formulaText,
        };
      }
      return {
        status: 'ok',
        value: score,
        unit: '/5',
        severity: 'critical',
        headline: `CURB-65 = ${score} — Risque élevé (mortalité ≈ 15 – 40 %)`,
        interpretation:
          'Hospitalisation URGENTE et avis réanimation / soins intensifs si score ≥ 4, sepsis ou détresse respiratoire.',
        limits,
        formulaText,
      };
    }

    const formulaText = 'CRB-65 = Confusion + (FR ≥ 30) + (PAS < 90 ou PAD ≤ 60) + (Âge ≥ 65).';

    if (score === 0) {
      return {
        status: 'ok',
        value: score,
        unit: '/4',
        severity: 'low',
        headline: 'CRB-65 = 0 — Risque faible (mortalité ≈ 1 %)',
        interpretation:
          'Traitement ambulatoire envisageable si SpO₂ ≥ 92 %, absence de comorbidité instable, de vomissements ou de précarité / isolement empêchant la prise du traitement.',
        limits,
        formulaText,
      };
    }

    if (score <= 2) {
      return {
        status: 'ok',
        value: score,
        unit: '/4',
        severity: 'high',
        headline: `CRB-65 = ${score} — Risque intermédiaire`,
        interpretation:
          'Évaluation hospitalière / discussion d’hospitalisation recommandée (surtout si hypoxémie, comorbidités, échec d’antibiothérapie ou terrain fragile).',
        limits,
        formulaText,
      };
    }

    return {
      status: 'ok',
      value: score,
      unit: '/4',
      severity: 'critical',
      headline: `CRB-65 = ${score} — Risque élevé`,
      interpretation:
        'Hospitalisation URGENTE et avis réanimation / soins intensifs si signes de sepsis, choc ou détresse respiratoire.',
      limits,
      formulaText,
    };
  },
};

const PHQ9_OPTIONS = [
  { value: '0', label: 'Jamais (0)', badge: '0' },
  { value: '1', label: 'Plusieurs jours (1)', badge: '+1' },
  { value: '2', label: 'Plus de la moitié des jours (2)', badge: '+2' },
  { value: '3', label: 'Presque tous les jours (3)', badge: '+3' },
];

export const CALC_PHQ9: CalculatorBrick = {
  id: 'calc-phq9',
  type: 'calculator',
  module: 'scores',
  category: 'gravite',
  toolKind: 'score',
  callableInline: true,
  title: 'Score PHQ-9 (Dépression — MG)',
  shortTitle: 'PHQ-9',
  subtitle: 'Dépistage et suivi de sévérité d’un épisode dépressif sur les 2 dernières semaines (+ alerte item 9)',
  keywords: [
    'phq9', 'phq-9', 'depression', 'ed', 'edc', 'humeur', 'suicide', 'rud',
    'psychiatrie', 'psy', 'mg', 'ambulatoire',
  ],
  specialties: ['psychiatrie', 'general'],
  contexts: ['ambulatoire', 'urgences'],
  population: 'adult',
  isDemoPhase0: true,
  sources: [
    {
      title: 'The PHQ-9: validity of a brief depression severity measure',
      organizationOrJournal: 'Journal of General Internal Medicine (Kroenke K, Spitzer RL, Williams JB)',
      publicationYear: 2001,
      evidenceType: 'cohorte',
    },
  ],
  lastVerifiedAt: '2026-12-29',
  fields: [
    { kind: 'select', id: 'q1', label: '1. Peu d’intérêt ou de plaisir à faire les choses', defaultValue: '0', options: PHQ9_OPTIONS },
    { kind: 'select', id: 'q2', label: '2. Se sentir triste, déprimé(e) ou désespéré(e)', defaultValue: '0', options: PHQ9_OPTIONS },
    { kind: 'select', id: 'q3', label: '3. Difficultés à s’endormir, rester endormi(e) ou dormir trop', defaultValue: '0', options: PHQ9_OPTIONS },
    { kind: 'select', id: 'q4', label: '4. Se sentir fatigué(e) ou avoir peu d’énergie', defaultValue: '0', options: PHQ9_OPTIONS },
    { kind: 'select', id: 'q5', label: '5. Peu d’appétit ou trop manger', defaultValue: '0', options: PHQ9_OPTIONS },
    { kind: 'select', id: 'q6', label: '6. Mauvaise opinion de soi-même / sentiment d’échec', defaultValue: '0', options: PHQ9_OPTIONS },
    { kind: 'select', id: 'q7', label: '7. Difficultés de concentration (lecture, télévision)', defaultValue: '0', options: PHQ9_OPTIONS },
    { kind: 'select', id: 'q8', label: '8. Ralentissement ou agitation psychomotrice visible', defaultValue: '0', options: PHQ9_OPTIONS },
    {
      kind: 'select',
      id: 'q9',
      label: '9. Pensées qu’il vaudrait mieux être mort(e) ou idées d’automutilation',
      helper: 'Alerte sécurité : dès ≥ 1, évaluation immédiate du risque suicidaire (RUD) !',
      defaultValue: '0',
      options: PHQ9_OPTIONS,
    },
  ],
  compute: (values) => {
    const q9 = Number(values.q9 ?? 0);
    const score =
      Number(values.q1 ?? 0) +
      Number(values.q2 ?? 0) +
      Number(values.q3 ?? 0) +
      Number(values.q4 ?? 0) +
      Number(values.q5 ?? 0) +
      Number(values.q6 ?? 0) +
      Number(values.q7 ?? 0) +
      Number(values.q8 ?? 0) +
      q9;

    const limits = [
      'Outil de dépistage et de suivi longitudinal — ne remplace pas l’entretien clinique (recherche de bipolarité, retentissement fonctionnel, cause organique/toxique).',
    ];
    const formulaText = 'PHQ-9 = somme des 9 items sur les 14 derniers jours (0 à 27 pts).';

    const suicideAlert =
      q9 >= 1
        ? 'ALERTE ITEM 9 POSITIF : évaluation IMMÉDIATE du risque suicidaire (Risque / Urgence / Dangerosité — RUD) et sécurisation indispensable, quel que soit le score total ! '
        : '';

    let severity: 'low' | 'info' | 'high' | 'critical' = 'low';
    let label = 'Symptômes minimaux / absents (0–4)';
    let rec = 'Aucun traitement antidépresseur indiqué sur ce seul score ; réévaluer selon la clinique.';

    if (score >= 20) {
      severity = 'critical';
      label = 'Symptômes sévères (20–27)';
      rec = 'Prise en charge active immédiate : psychothérapie + antidépresseur et/ou avis psychiatrique spécialisé, évaluation du risque suicidaire.';
    } else if (score >= 15) {
      severity = 'high';
      label = 'Symptômes modérément sévères (15–19)';
      rec = 'Prise en charge active recommandée (psychothérapie ± antidépresseur) avec suivi rapproché.';
    } else if (score >= 10) {
      severity = 'high';
      label = 'Symptômes modérés (10–14)';
      rec = 'Discuter psychothérapie et/ou traitement antidépresseur selon retentissement fonctionnel et préférences du patient.';
    } else if (score >= 5) {
      severity = 'info';
      label = 'Symptômes légers (5–9)';
      rec = 'Soutien psychologique, hygiène de vie et réévaluation rapprochée (refaire PHQ-9).';
    }

    if (q9 >= 1) {
      severity = 'critical';
    }

    return {
      status: 'ok',
      value: score,
      unit: '/27',
      secondaryValues: [
        { label: 'Item 9 (idées suicidaires)', value: q9 >= 1 ? `POSITIF (${q9})` : '0' },
      ],
      severity,
      headline: q9 >= 1 ? `${label} — ALERTE ITEM 9` : label,
      interpretation: `${suicideAlert}${rec}`,
      limits,
      formulaText,
    };
  },
};

export const MG_CARDIO_CALCULATORS: CalculatorBrick[] = [
  CALC_HEART,
  CALC_SCORE2,
  CALC_CRB65,
  CALC_PHQ9,
];
