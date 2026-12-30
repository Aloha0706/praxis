import type { CalculatorBrick } from '../../core/types/knowledge';
import { formatClinicalNumber } from '../../core/units/converter';

/**
 * Scores & calculateurs de Rhumatologie (EBM : EULAR / ACR / ASAS).
 * - DAS28 (CRP ou VS) : Prevoo MLL et al., Arthritis Rheum 1995 / EULAR
 * - ACR/EULAR 2010 (Polyarthrite rhumatoïde) : Aletaha D et al., Ann Rheum Dis 2010
 * - ASDAS-CRP (Spondyloarthrite axiale) : Lukas C et al., Ann Rheum Dis 2009
 */

export const CALC_DAS28: CalculatorBrick = {
  id: 'calc-das28',
  type: 'calculator',
  module: 'scores',
  category: 'gravite',
  toolKind: 'score',
  callableInline: true,
  title: 'DAS28 (CRP ou VS — Polyarthrite rhumatoïde)',
  shortTitle: 'DAS28 (PR)',
  subtitle: 'Score d’activité de la polyarthrite rhumatoïde (Prevoo 1995 / EULAR) : rémission, faible, modérée, forte',
  keywords: ['das28', 'das 28', 'pr', 'polyarthrite', 'rhumato', 'eular', 'nad', 'nag', 'crp', 'vs'],
  specialties: ['locomoteur', 'general'],
  contexts: ['ambulatoire', 'urgences'],
  population: 'adult',
  isDemoPhase0: true,
  sources: [
    {
      title: 'Modified disease activity scores that include twenty-eight-joint counts (DAS28)',
      organizationOrJournal: 'Arthritis & Rheumatism (Prevoo MLL et al.)',
      publicationYear: 1995,
      evidenceType: 'cohorte',
    },
  ],
  lastVerifiedAt: '2026-12-29',
  fields: [
    {
      kind: 'select',
      id: 'variant',
      label: 'Marqueur inflammatoire',
      defaultValue: 'crp',
      options: [
        { value: 'crp', label: 'DAS28-CRP (CRP en mg/L)' },
        { value: 'vs', label: 'DAS28-VS (VS en mm/h)' },
      ],
    },
    {
      kind: 'number',
      id: 'tjc',
      label: 'NAD (articulations douloureuses, 0–28)',
      canonicalUnit: 'pts',
      selectableUnits: ['pts'],
      min: 0,
      max: 28,
      placeholder: '0 à 28',
    },
    {
      kind: 'number',
      id: 'sjc',
      label: 'NAG (articulations gonflées, 0–28)',
      canonicalUnit: 'pts',
      selectableUnits: ['pts'],
      min: 0,
      max: 28,
      placeholder: '0 à 28',
    },
    {
      kind: 'number',
      id: 'eva',
      label: 'Évaluation globale patient (EVA, 0–100 mm)',
      canonicalUnit: 'pts',
      selectableUnits: ['pts'],
      min: 0,
      max: 100,
      placeholder: '0 à 100',
    },
    {
      kind: 'number',
      id: 'marker',
      label: 'CRP (mg/L) ou VS (mm/h)',
      helper: 'Selon le marqueur choisi ci-dessus.',
      canonicalUnit: 'mg/L',
      selectableUnits: ['mg/L'],
      min: 0.1,
      max: 500,
      placeholder: 'ex. 12',
    },
  ],
  compute: (v) => {
    const variant = v.variant === 'vs' ? 'vs' : 'crp';
    const tjc = v.tjc as number | undefined;
    const sjc = v.sjc as number | undefined;
    const eva = v.eva as number | undefined;
    const marker = v.marker as number | undefined;
    const missing: string[] = [];
    if (tjc === undefined) missing.push('NAD');
    if (sjc === undefined) missing.push('NAG');
    if (eva === undefined) missing.push('EVA patient');
    if (marker === undefined) missing.push(variant === 'vs' ? 'VS' : 'CRP');
    if (missing.length > 0) return { status: 'incomplete', missingLabels: missing };

    if (marker! <= 0 || tjc! < 0 || sjc! < 0 || eva! < 0) {
      return { status: 'invalid', reason: 'Les valeurs doivent être positives (CRP/VS > 0).' };
    }

    const score =
      variant === 'vs'
        ? 0.56 * Math.sqrt(tjc!) + 0.28 * Math.sqrt(sjc!) + 0.7 * Math.log(marker!) + 0.014 * eva!
        : 0.56 * Math.sqrt(tjc!) + 0.28 * Math.sqrt(sjc!) + 0.36 * Math.log(marker! + 1) + 0.014 * eva! + 0.96;

    const severity =
      score < 2.6 ? 'low' : score <= 3.2 ? 'info' : score <= 5.1 ? 'moderate' : 'high';
    const headline =
      score < 2.6
        ? 'Rémission (< 2,6)'
        : score <= 3.2
          ? 'Activité faible (2,6 – 3,2)'
          : score <= 5.1
            ? 'Activité modérée (3,2 – 5,1)'
            : 'Activité forte (> 5,1)';

    return {
      status: 'ok',
      value: formatClinicalNumber(score, 2),
      unit: variant === 'vs' ? 'DAS28-VS' : 'DAS28-CRP',
      severity,
      headline,
      interpretation:
        score > 3.2
          ? 'Activité insuffisamment contrôlée : réévaluer le traitement de fond (DMARD) avec le rhumatologue.'
          : 'Contrôle satisfaisant (objectif treat-to-target EULAR : rémission ou activité faible).',
      limits: [
        'Ne compte ni les pieds/chevilles ni les hanches.',
        'La fibromyalgie ou une infection aiguë peuvent gonfler artificiellement l’EVA ou la CRP/VS.',
      ],
      formulaText:
        variant === 'vs'
          ? '0,56√NAD + 0,28√NAG + 0,70·ln(VS) + 0,014·EVA'
          : '0,56√NAD + 0,28√NAG + 0,36·ln(CRP+1) + 0,014·EVA + 0,96',
    };
  },
};

export const CALC_ACR_EULAR_RA: CalculatorBrick = {
  id: 'calc-acr-eular-ra',
  type: 'calculator',
  module: 'scores',
  category: 'probabilite',
  toolKind: 'score',
  callableInline: true,
  title: 'Critères ACR/EULAR 2010 (Polyarthrite rhumatoïde)',
  shortTitle: 'ACR/EULAR 2010 (PR)',
  subtitle: 'Classification diagnostique de la PR devant ≥ 1 synovite clinique non expliquée (≥ 6/10)',
  keywords: ['acr', 'eular', '2010', 'pr', 'polyarthrite', 'fr', 'anti-ccp', 'acpa', 'rhumato'],
  specialties: ['locomoteur', 'general'],
  contexts: ['ambulatoire', 'urgences'],
  population: 'adult',
  isDemoPhase0: true,
  sources: [
    {
      title: '2010 Rheumatoid arthritis classification criteria: an ACR/EULAR collaborative initiative',
      organizationOrJournal: 'Annals of the Rheumatic Diseases (Aletaha D et al.)',
      publicationYear: 2010,
      evidenceType: 'recommandation',
    },
  ],
  lastVerifiedAt: '2026-12-29',
  fields: [
    {
      kind: 'select',
      id: 'joints',
      label: 'A. Atteinte articulaire (synovites)',
      defaultValue: '0',
      options: [
        { value: '0', label: '1 grosse articulation', badge: '0' },
        { value: '1', label: '2 à 10 grosses articulations', badge: '+1' },
        { value: '2', label: '1 à 3 petites articulations (± grosses)', badge: '+2' },
        { value: '3', label: '4 à 10 petites articulations (± grosses)', badge: '+3' },
        { value: '5', label: '> 10 articulations (dont ≥ 1 petite)', badge: '+5' },
      ],
    },
    {
      kind: 'select',
      id: 'serology',
      label: 'B. Sérologie (FR / anti-CCP [ACPA])',
      defaultValue: '0',
      options: [
        { value: '0', label: 'FR et anti-CCP négatifs', badge: '0' },
        { value: '2', label: 'Faiblement positifs (≤ 3× LSN)', badge: '+2' },
        { value: '3', label: 'Fortement positifs (> 3× LSN)', badge: '+3' },
      ],
    },
    {
      kind: 'select',
      id: 'acute',
      label: 'C. Syndrome inflammatoire (CRP / VS)',
      defaultValue: '0',
      options: [
        { value: '0', label: 'CRP et VS normales', badge: '0' },
        { value: '1', label: 'CRP ou VS anormale', badge: '+1' },
      ],
    },
    {
      kind: 'select',
      id: 'duration',
      label: 'D. Durée des symptômes',
      defaultValue: '0',
      options: [
        { value: '0', label: '< 6 semaines', badge: '0' },
        { value: '1', label: '≥ 6 semaines', badge: '+1' },
      ],
    },
  ],
  compute: (v) => {
    const total =
      Number(v.joints ?? 0) +
      Number(v.serology ?? 0) +
      Number(v.acute ?? 0) +
      Number(v.duration ?? 0);
    const isRA = total >= 6;
    return {
      status: 'ok',
      value: `${total} / 10`,
      severity: isRA ? 'high' : 'low',
      headline: isRA
        ? 'Polyarthrite rhumatoïde définie (≥ 6/10)'
        : 'Score < 6/10 : ne remplit pas encore les critères ACR/EULAR 2010',
      interpretation: isRA
        ? 'Orientation rhumatologie rapide pour confirmation diagnostique et discussion d’introduction d’un traitement de fond (méthotrexate).'
        : 'Réévaluer l’évolution et écarter les diagnostics différentiels (arthrite virale, microcristalline, rhumatisme psoriasique, connectivite).',
      limits: [
        'Applicable uniquement s’il existe ≥ 1 synovite clinique non mieux expliquée par un autre diagnostic.',
      ],
      formulaText: 'A (0–5) + B (0–3) + C (0–1) + D (0–1) ; seuil PR définie ≥ 6/10',
    };
  },
};

export const CALC_ASDAS_CRP: CalculatorBrick = {
  id: 'calc-asdas-crp',
  type: 'calculator',
  module: 'scores',
  category: 'gravite',
  toolKind: 'score',
  callableInline: true,
  title: 'ASDAS-CRP (Spondyloarthrite axiale)',
  shortTitle: 'ASDAS-CRP (SpA)',
  subtitle: 'Score d’activité de référence ASAS-EULAR intégrant la CRP (remplace progressivement le BASDAI seul)',
  keywords: ['asdas', 'spa', 'spondyloarthrite', 'axspa', 'basdai', 'crp', 'asas', 'rhumato'],
  specialties: ['locomoteur', 'general'],
  contexts: ['ambulatoire', 'urgences'],
  population: 'adult',
  isDemoPhase0: true,
  sources: [
    {
      title: 'Development of an ASAS-endorsed disease activity score (ASDAS) in patients with ankylosing spondylitis',
      organizationOrJournal: 'Annals of the Rheumatic Diseases (Lukas C et al.)',
      publicationYear: 2009,
      evidenceType: 'cohorte',
    },
  ],
  lastVerifiedAt: '2026-12-29',
  fields: [
    { kind: 'number', id: 'backPain', label: 'Douleur rachidienne (0–10)', canonicalUnit: 'pts', selectableUnits: ['pts'], min: 0, max: 10 },
    { kind: 'number', id: 'morning', label: 'Durée raideur matinale (0–10)', canonicalUnit: 'pts', selectableUnits: ['pts'], min: 0, max: 10 },
    { kind: 'number', id: 'global', label: 'Évaluation globale patient (0–10)', canonicalUnit: 'pts', selectableUnits: ['pts'], min: 0, max: 10 },
    { kind: 'number', id: 'periph', label: 'Douleur / gonflement périphérique (0–10)', canonicalUnit: 'pts', selectableUnits: ['pts'], min: 0, max: 10 },
    { kind: 'number', id: 'crp', label: 'CRP (mg/L)', helper: 'Plancher ASAS : 2 mg/L si CRP < 2 mg/L.', canonicalUnit: 'mg/L', selectableUnits: ['mg/L'], min: 0, max: 500 },
  ],
  compute: (v) => {
    const bp = v.backPain as number | undefined;
    const m = v.morning as number | undefined;
    const g = v.global as number | undefined;
    const p = v.periph as number | undefined;
    const crp = v.crp as number | undefined;
    const missing: string[] = [];
    if (bp === undefined) missing.push('Douleur rachidienne');
    if (m === undefined) missing.push('Raideur matinale');
    if (g === undefined) missing.push('Évaluation globale');
    if (p === undefined) missing.push('Douleur périphérique');
    if (crp === undefined) missing.push('CRP');
    if (missing.length > 0) return { status: 'incomplete', missingLabels: missing };

    const crpEff = Math.max(2, crp!);
    const score = 0.12 * bp! + 0.06 * m! + 0.11 * g! + 0.07 * p! + 0.58 * Math.log(crpEff + 1);
    const severity =
      score < 1.3 ? 'low' : score < 2.1 ? 'info' : score <= 3.5 ? 'moderate' : 'high';
    const headline =
      score < 1.3
        ? 'Maladie inactive (< 1,3)'
        : score < 2.1
          ? 'Activité faible (1,3 – < 2,1)'
          : score <= 3.5
            ? 'Activité forte (2,1 – 3,5)'
            : 'Activité très forte (> 3,5)';

    return {
      status: 'ok',
      value: formatClinicalNumber(score, 2),
      unit: 'ASDAS-CRP',
      severity,
      headline,
      interpretation:
        score >= 2.1
          ? 'Maladie active (≥ 2,1) : critère clé ASAS-EULAR pour réévaluer le traitement (biothérapie / anti-TNF ou anti-IL17).'
          : 'Activité contrôlée.',
      limits: ['Convention ASAS : si CRP < 2 mg/L, utiliser 2 mg/L dans la formule.'],
      formulaText: '0,12·Rachis + 0,06·Raideur + 0,11·Global + 0,07·Périph + 0,58·ln(max(CRP,2)+1)',
    };
  },
};

export const RHUMATO_CALCULATORS: CalculatorBrick[] = [
  CALC_DAS28,
  CALC_ACR_EULAR_RA,
  CALC_ASDAS_CRP,
];
