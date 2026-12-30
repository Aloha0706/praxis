import type { CalculatorBrick } from '../../core/types/knowledge';
import { formatClinicalNumber } from '../../core/units/converter';

/**
 * Pack Ions & Néphrologie (7 calculateurs purs, unités SI canoniques).
 * Contenus marqués `isDemoPhase0: true` jusqu'à validation clinique humaine finale.
 */

export const CALC_NA_CORRECTED: CalculatorBrick = {
  id: 'calc-na-corrected',
  type: 'calculator',
  module: 'scores',
  category: 'formule',
  callableInline: true,
  title: 'Natrémie corrigée (hyperglycémie)',
  shortTitle: 'Na⁺ corrigée',
  subtitle: 'Corrige la hyponatrémie de translocation osmotique (formules de Katz & Hillier)',
  keywords: [
    'na', 'natremie', 'natremie corrigee', 'hyponatremie', 'hyperglycemie', 'katz', 'hillier',
    'acidocetose', 'ehh', 'diabete', 'ions', 'ionogramme',
  ],
  specialties: ['nephro', 'endocrino', 'rea-anesth'],
  contexts: ['urgences', 'ambulatoire', 'rea-bloc'],
  population: 'both',
  isDemoPhase0: true,
  sources: [
    {
      title: 'Hyperglycemia-induced hyponatremia — calculation of expected serum sodium depression',
      organizationOrJournal: 'New England Journal of Medicine (Katz MA)',
      publicationYear: 1973,
      evidenceType: 'article-princeps',
    },
    {
      title: 'Hyponatremia: evaluating the correction factor for hyperglycemia',
      organizationOrJournal: 'American Journal of Medicine (Hillier TA et al.)',
      publicationYear: 1999,
      evidenceType: 'cohorte',
    },
  ],
  lastVerifiedAt: '2026-12-28',
  fields: [
    {
      kind: 'number',
      id: 'na',
      label: 'Natrémie mesurée',
      canonicalUnit: 'mmol/L',
      selectableUnits: ['mmol/L'],
      min: 100,
      max: 190,
      step: 1,
      placeholder: 'ex. 128',
      required: true,
    },
    {
      kind: 'number',
      id: 'glucose',
      label: 'Glycémie veineuse',
      canonicalUnit: 'mmol/L',
      selectableUnits: ['mmol/L', 'g/L', 'mg/dL'],
      analyteContext: 'glucose',
      min: 0.5,
      max: 120,
      step: 0.1,
      placeholder: 'ex. 28',
      required: true,
    },
  ],
  compute: (values) => {
    const na = values.na;
    const gly = values.glucose;
    if (typeof na !== 'number' || typeof gly !== 'number') {
      return { status: 'incomplete', missingLabels: ['Natrémie mesurée', 'Glycémie'] };
    }

    const deltaSteps = Math.max(0, (gly - 5.55) / 5.55);
    const katz = na + 1.6 * deltaSteps;
    const hillier = na + 2.4 * deltaSteps;

    const useHillier = gly > 22.2;
    const primary = useHillier ? hillier : katz;
    const primaryName = useHillier ? 'Hillier (×2,4)' : 'Katz (×1,6)';

    let severity: 'low' | 'moderate' | 'high' | 'critical' = 'low';
    let headline = `Natrémie corrigée normale (${formatClinicalNumber(primary, 1)} mmol/L)`;
    let interpretation =
      'Une fois l’hyperglycémie corrigée, la natrémie est attendue dans la norme (135–145 mmol/L).';

    if (gly <= 5.55) {
      severity = na < 135 || na > 145 ? 'moderate' : 'low';
      headline = `Pas de correction nécessaire (${formatClinicalNumber(na, 1)} mmol/L)`;
      interpretation = 'Glycémie ≤ 5,55 mmol/L (≤ 1 g/L) : aucune dilution osmotique liée au glucose.';
    } else if (primary < 125) {
      severity = 'critical';
      headline = `Vraie hyponatrémie sévère persistante (${formatClinicalNumber(primary, 1)} mmol/L)`;
      interpretation =
        'Même après correction, déficit sodé majeur / excès d’eau libre : risque neurologique, surveiller la vitesse de correction.';
    } else if (primary < 135) {
      severity = 'moderate';
      headline = `Vraie hyponatrémie associée (${formatClinicalNumber(primary, 1)} mmol/L)`;
      interpretation =
        'La baisse de natrémie n’est pas expliquée par la seule hyperglycémie : rechercher une cause associée.';
    } else if (primary > 150) {
      severity = 'critical';
      headline = `Hypernatrémie vraie sévère démasquée (${formatClinicalNumber(primary, 1)} mmol/L)`;
      interpretation =
        'Déficit majeur en eau libre (classique dans l’état hyperosmolaire) : la correction de la glycémie fera remonter la natrémie mesurée !';
    } else if (primary > 145) {
      severity = 'high';
      headline = `Hypernatrémie vraie démasquée (${formatClinicalNumber(primary, 1)} mmol/L)`;
      interpretation =
        'Anticiper une remontée de la natrémie mesurée lors de l’insulinothérapie et hydrater prudemment.';
    }

    return {
      status: 'ok',
      value: formatClinicalNumber(primary, 1),
      unit: 'mmol/L',
      secondaryValues: [
        { label: 'Katz (×1,6 / 5,55 mmol/L)', value: `${formatClinicalNumber(katz, 1)} mmol/L` },
        { label: 'Hillier (×2,4 / 5,55 mmol/L)', value: `${formatClinicalNumber(hillier, 1)} mmol/L` },
        { label: 'Formule retenue', value: primaryName },
        { label: 'Glycémie SI', value: `${formatClinicalNumber(gly, 1)} mmol/L` },
      ],
      severity,
      headline,
      interpretation,
      limits: [
        'Formule de Hillier (×2,4) plus fidèle lorsque la glycémie dépasse 22,2 mmol/L (4 g/L).',
        'Ne remplace pas le suivi rapproché de la natrémie et de l’osmolalité efficace pendant le traitement d’une ACD / d’un EHH.',
      ],
      formulaText:
        'Katz : Na + 1,6 × ((Gly[mmol/L] − 5,55) / 5,55). Hillier : Na + 2,4 × ((Gly[mmol/L] − 5,55) / 5,55).',
      suggestedToolIds: ['calc-osmolality'],
    };
  },
};

export const CALC_CA_CORRECTED: CalculatorBrick = {
  id: 'calc-ca-corrected',
  type: 'calculator',
  module: 'scores',
  category: 'formule',
  callableInline: true,
  title: 'Calcémie corrigée (albuminémie)',
  shortTitle: 'Ca²⁺ corrigée',
  subtitle: 'Ajuste la calcémie totale selon l’albumine (Payne) — préférer le calcium ionisé en réa',
  keywords: [
    'calcium', 'calcemie', 'calcemie corrigee', 'ca', 'albumine', 'payne',
    'hypercalcemie', 'hypocalcemie', 'ions', 'ionogramme',
  ],
  specialties: ['nephro', 'endocrino', 'rea-anesth'],
  contexts: ['urgences', 'ambulatoire', 'rea-bloc'],
  population: 'both',
  isDemoPhase0: true,
  sources: [
    {
      title: 'Interpretation of serum calcium in patients with abnormal serum proteins',
      organizationOrJournal: 'British Medical Journal (Payne RB et al.)',
      publicationYear: 1973,
      evidenceType: 'cohorte',
    },
  ],
  lastVerifiedAt: '2026-12-28',
  fields: [
    {
      kind: 'number',
      id: 'ca',
      label: 'Calcémie totale mesurée',
      canonicalUnit: 'mmol/L',
      selectableUnits: ['mmol/L', 'mg/L', 'mg/dL'],
      analyteContext: 'calcium',
      min: 1.0,
      max: 5.0,
      step: 0.05,
      placeholder: 'ex. 2,05',
      required: true,
    },
    {
      kind: 'number',
      id: 'albumin',
      label: 'Albuminémie',
      canonicalUnit: 'g/L',
      selectableUnits: ['g/L', 'g/dL'],
      min: 5,
      max: 65,
      step: 1,
      placeholder: 'ex. 26',
      required: true,
    },
  ],
  compute: (values) => {
    const ca = values.ca;
    const alb = values.albumin;
    if (typeof ca !== 'number' || typeof alb !== 'number') {
      return { status: 'incomplete', missingLabels: ['Calcémie totale', 'Albuminémie'] };
    }

    const caCorr = ca + 0.02 * (40 - alb);
    const caCorrMgL = caCorr * 40.078;

    let severity: 'low' | 'moderate' | 'high' | 'critical' = 'low';
    let headline = 'Calcémie corrigée normale (2,15 – 2,55 mmol/L)';
    let interpretation = 'Calcémie totale ajustée dans les valeurs usuelles.';

    if (caCorr < 1.9) {
      severity = 'critical';
      headline = 'Hypocalcémie sévère (< 1,90 mmol/L)';
      interpretation =
        'Urgence : ECG immédiat (allongement QTc !), recherche de tétanie/Chvostek/Trousseau/convulsions et supplémentation IV sur scope.';
    } else if (caCorr < 2.15) {
      severity = 'high';
      headline = 'Hypocalcémie (< 2,15 mmol/L)';
      interpretation =
        'Vérifier calcium ionisé, magnésémie, PTH, vitamine D, fonction rénale et QTc à l’ECG.';
    } else if (caCorr >= 3.5) {
      severity = 'critical';
      headline = 'Hypercalcémie maligne critique (≥ 3,50 mmol/L)';
      interpretation =
        'Urgence vitale : hydratation massive NaCl 0,9 %, ECG (QT court !), bisphosphonate / calcitonine et avis réanimation.';
    } else if (caCorr >= 3.0) {
      severity = 'high';
      headline = 'Hypercalcémie sévère (3,00 – 3,49 mmol/L)';
      interpretation =
        'Hydratation IV, ECG (QT court, troubles du rythme), recherche étiologique (PTH, néoplasie, myélome) et avis spécialisé.';
    } else if (caCorr > 2.55) {
      severity = 'moderate';
      headline = 'Hypercalcémie modérée (> 2,55 mmol/L)';
      interpretation =
        'Confirmer sur calcium ionisé ; rechercher hyperparathyroïdie primaire, néoplasie, médicaments (thiazidiques, lithium) ou déshydratation.';
    }

    return {
      status: 'ok',
      value: formatClinicalNumber(caCorr, 2),
      unit: 'mmol/L',
      secondaryValues: [
        { label: 'Équivalent mg/L', value: `${formatClinicalNumber(caCorrMgL, 0)} mg/L` },
        { label: 'Correction appliquée', value: `${caCorr >= ca ? '+' : ''}${formatClinicalNumber(caCorr - ca, 2)} mmol/L` },
      ],
      severity,
      headline,
      interpretation,
      limits: [
        'Limite majeure : en réanimation, acidose/alcalose aiguë, IRC avancée ou hypoalbuminémie sévère (< 25 g/L), la formule de Payne perd en fiabilité — le CALCIUM IONISÉ (GDS) prime toujours.',
      ],
      formulaText: 'Payne (SI) : Ca corrigée [mmol/L] = Ca mesurée [mmol/L] + 0,02 × (40 − Albumine [g/L]).',
      suggestedToolIds: ['calc-qtc'],
    };
  },
};

export const CALC_ANION_GAP: CalculatorBrick = {
  id: 'calc-anion-gap',
  type: 'calculator',
  module: 'scores',
  category: 'formule',
  callableInline: true,
  title: 'Trou anionique, TA corrigé & Delta ratio',
  shortTitle: 'Trou anionique',
  subtitle: 'Classe les acidoses métaboliques (normochlorémique vs hyperchlorémique) avec correction Figge',
  keywords: [
    'ta', 'trou anionique', 'anion gap', 'figge', 'delta ratio', 'delta gap',
    'acidose metabolique', 'goldmark', 'lactates', 'cetose', 'ions', 'albumine',
  ],
  specialties: ['nephro', 'rea-anesth', 'endocrino'],
  contexts: ['urgences', 'rea-bloc'],
  population: 'both',
  isDemoPhase0: true,
  sources: [
    {
      title: 'Anion gap and hypoalbuminemia',
      organizationOrJournal: 'Critical Care Medicine (Figge J et al.)',
      publicationYear: 1998,
      evidenceType: 'cohorte',
    },
  ],
  lastVerifiedAt: '2026-12-28',
  fields: [
    {
      kind: 'number',
      id: 'na',
      label: 'Natrémie (Na⁺)',
      canonicalUnit: 'mmol/L',
      selectableUnits: ['mmol/L'],
      min: 100,
      max: 190,
      step: 1,
      placeholder: 'ex. 140',
      required: true,
    },
    {
      kind: 'number',
      id: 'cl',
      label: 'Chlorémie (Cl⁻)',
      canonicalUnit: 'mmol/L',
      selectableUnits: ['mmol/L'],
      min: 60,
      max: 150,
      step: 1,
      placeholder: 'ex. 102',
      required: true,
    },
    {
      kind: 'number',
      id: 'hco3',
      label: 'Bicarbonates (HCO₃⁻)',
      canonicalUnit: 'mmol/L',
      selectableUnits: ['mmol/L'],
      min: 2,
      max: 60,
      step: 0.5,
      placeholder: 'ex. 14',
      required: true,
    },
    {
      kind: 'number',
      id: 'albumin',
      label: 'Albuminémie (facultatif — correction de Figge)',
      helper: 'Indispensable en réa / dénutrition : chaque −10 g/L d’albumine abaisse le TA de 2,5 mmol/L',
      canonicalUnit: 'g/L',
      selectableUnits: ['g/L', 'g/dL'],
      min: 5,
      max: 65,
      step: 1,
      placeholder: 'ex. 25',
      required: false,
    },
  ],
  compute: (values) => {
    const na = values.na;
    const cl = values.cl;
    const hco3 = values.hco3;
    const alb = typeof values.albumin === 'number' ? values.albumin : undefined;

    if (typeof na !== 'number' || typeof cl !== 'number' || typeof hco3 !== 'number') {
      return { status: 'incomplete', missingLabels: ['Na⁺', 'Cl⁻', 'HCO₃⁻'] };
    }

    const rawAg = na - (cl + hco3);
    const corrAg = alb !== undefined ? rawAg + 0.25 * (40 - alb) : undefined;
    const effAg = corrAg ?? rawAg;

    const secondaryValues: Array<{ label: string; value: string }> = [
      { label: 'TA brut (Na − Cl − HCO₃)', value: `${formatClinicalNumber(rawAg, 1)} mmol/L` },
    ];
    if (corrAg !== undefined) {
      secondaryValues.push({
        label: 'TA corrigé (Figge)',
        value: `${formatClinicalNumber(corrAg, 1)} mmol/L`,
      });
    }

    let deltaText = '';
    if (effAg > 12 && hco3 < 24) {
      const deltaRatio = (effAg - 12) / (24 - hco3);
      secondaryValues.push({
        label: 'Delta ratio (ΔTA / ΔHCO₃)',
        value: formatClinicalNumber(deltaRatio, 2),
      });
      if (deltaRatio < 0.4) {
        deltaText = ' · Delta ratio < 0,4 : acidose hyperchlorémique (TA normal) prédominante.';
      } else if (deltaRatio < 0.8) {
        deltaText = ' · Delta ratio 0,4–0,8 : association probable TA élevé + acidose à TA normal (ex. diarrhée ou dilution).';
      } else if (deltaRatio <= 2.0) {
        deltaText = ' · Delta ratio 0,8–2,0 : compatible avec une acidose à TA élevé pure (lactate / cétose).';
      } else {
        deltaText = ' · Delta ratio > 2,0 : suspecter une ALCALOSE métabolique surajoutée ou une hypercapnie chronique compensée !';
      }
    }

    let severity: 'low' | 'moderate' | 'high' | 'critical' = 'low';
    let headline = `Trou anionique normal (${formatClinicalNumber(effAg, 1)} mmol/L)`;
    let interpretation =
      'TA ≤ 12 mmol/L (sans potassium). Si acidose métabolique présente → acidose hyperchlorémique à TA normal (pertes digestives, acidose tubulaire rénale, dilution NaCl).';

    if (effAg > 20) {
      severity = 'critical';
      headline = `Trou anionique franchement élevé (${formatClinicalNumber(effAg, 1)} mmol/L)`;
      interpretation = `Accumulation d’acides organiques : passer en revue GOLDMARK (Glycols, Oxoproline, L-lactate, D-lactate, Méthanol, Aspirine, Rénale, Kétoacidose).${deltaText}`;
    } else if (effAg > 12) {
      severity = 'high';
      headline = `Trou anionique élevé (> 12 mmol/L)`;
      interpretation = `Rechercher en priorité lactates, cétonémie, insuffisance rénale ou toxiques (GOLDMARK).${deltaText}`;
    } else if (effAg < 3) {
      severity = 'moderate';
      headline = `Trou anionique bas (${formatClinicalNumber(effAg, 1)} mmol/L)`;
      interpretation =
        'Vérifier l’albuminémie (hypoalbuminémie ?), une erreur analytique, une gammapathie monoclonale (IgG) ou une hypercalcémie/intoxication au lithium.';
    }

    return {
      status: 'ok',
      value: formatClinicalNumber(effAg, 1),
      unit: 'mmol/L',
      secondaryValues,
      severity,
      headline,
      interpretation,
      limits: [
        'Valeurs normales sans potassium : ≈ 8–12 mmol/L (variables selon les automates).',
        'Ne jamais interpréter un TA sans connaître l’albuminémie chez le patient grave ou dénutri.',
      ],
      formulaText:
        'TA = Na⁺ − (Cl⁻ + HCO₃⁻). Figge : TA_corr = TA + 0,25 × (40 − Alb[g/L]). Δratio = (TA_eff − 12) / (24 − HCO₃⁻).',
      suggestedToolIds: ['calc-osmolality'],
    };
  },
};

export const CALC_OSMOLALITY: CalculatorBrick = {
  id: 'calc-osmolality',
  type: 'calculator',
  module: 'scores',
  category: 'formule',
  callableInline: true,
  title: 'Osmolalité plasmatique & Trou osmolaire',
  shortTitle: 'Osmolalité / TO',
  subtitle: 'Calcule osmolalité totale, osmolalité efficace (tonicité) et trou osmolaire toxique',
  keywords: [
    'osmolalite', 'osmolarite', 'trou osmolaire', 'tonicite', 'methanol', 'ethylene glycol',
    'ethanol', 'hyponatremie', 'ehh', 'toxico', 'ions',
  ],
  specialties: ['nephro', 'toxico', 'rea-anesth'],
  contexts: ['urgences', 'rea-bloc'],
  population: 'both',
  isDemoPhase0: true,
  sources: [
    {
      title: 'Physiological approach to assessment of acid-base disturbances',
      organizationOrJournal: 'New England Journal of Medicine (Berend K et al.)',
      publicationYear: 2014,
      evidenceType: 'revue',
    },
  ],
  lastVerifiedAt: '2026-12-28',
  fields: [
    {
      kind: 'number',
      id: 'na',
      label: 'Natrémie (Na⁺)',
      canonicalUnit: 'mmol/L',
      selectableUnits: ['mmol/L'],
      min: 100,
      max: 190,
      step: 1,
      placeholder: 'ex. 140',
      required: true,
    },
    {
      kind: 'number',
      id: 'glucose',
      label: 'Glycémie',
      canonicalUnit: 'mmol/L',
      selectableUnits: ['mmol/L', 'g/L', 'mg/dL'],
      analyteContext: 'glucose',
      min: 0.5,
      max: 120,
      step: 0.1,
      placeholder: 'ex. 5,5',
      required: true,
    },
    {
      kind: 'number',
      id: 'urea',
      label: 'Urée sanguine',
      canonicalUnit: 'mmol/L',
      selectableUnits: ['mmol/L', 'g/L'],
      analyteContext: 'urea',
      min: 0.5,
      max: 120,
      step: 0.1,
      placeholder: 'ex. 5,0',
      required: true,
    },
    {
      kind: 'number',
      id: 'measuredOsm',
      label: 'Osmolalité mesurée au labo (facultatif — calcul du trou osmolaire)',
      canonicalUnit: 'mOsm/kg',
      selectableUnits: ['mOsm/kg'],
      min: 200,
      max: 500,
      step: 1,
      placeholder: 'ex. 312',
      required: false,
    },
  ],
  compute: (values) => {
    const na = values.na;
    const gly = values.glucose;
    const urea = values.urea;
    const meas = typeof values.measuredOsm === 'number' ? values.measuredOsm : undefined;

    if (typeof na !== 'number' || typeof gly !== 'number' || typeof urea !== 'number') {
      return { status: 'incomplete', missingLabels: ['Na⁺', 'Glycémie', 'Urée'] };
    }

    const osmCalc = 2 * na + gly + urea;
    const osmEff = 2 * na + gly;
    const osmGap = meas !== undefined ? meas - osmCalc : undefined;

    const secondaryValues: Array<{ label: string; value: string }> = [
      { label: 'Osmolalité efficace (tonicité)', value: `${formatClinicalNumber(osmEff, 1)} mOsm/kg` },
      { label: 'Osmolalité calculée', value: `${formatClinicalNumber(osmCalc, 1)} mOsm/kg` },
    ];

    if (osmGap !== undefined) {
      secondaryValues.push({
        label: 'Trou osmolaire (mesurée − calc)',
        value: `${formatClinicalNumber(osmGap, 1)} mOsm/kg`,
      });
    }

    if (osmGap !== undefined && osmGap > 10) {
      return {
        status: 'ok',
        value: formatClinicalNumber(osmGap, 1),
        unit: 'mOsm/kg (TO)',
        secondaryValues,
        severity: osmGap > 20 ? 'critical' : 'high',
        headline: `Trou osmolaire élevé (${formatClinicalNumber(osmGap, 1)} mOsm/kg > 10)`,
        interpretation:
          'Présence probable d’osmoles non mesurées : éthanol (doser alcoolémie !), méthanol, éthylène glycol, isopropanol, mannitol ou propylène glycol.',
        limits: [
          'Un trou osmolaire normal n’élimine pas une intoxication tardive au méthanol ou à l’éthylène glycol (déjà métabolisés en acides → trou anionique élevé !).',
        ],
        formulaText:
          'Osm_calc = 2 × Na⁺ + Glucose + Urée (mmol/L). TO = Osm_mesurée − Osm_calc.',
        suggestedToolIds: ['calc-anion-gap'],
      };
    }

    let severity: 'low' | 'moderate' | 'high' = 'low';
    let headline = 'Osmolalité calculée normale (275 – 295 mOsm/kg)';
    let interpretation = 'Équilibre osmotique usuel.';

    if (osmCalc < 275) {
      severity = 'moderate';
      headline = 'Hypo-osmolalité calculée (< 275 mOsm/kg)';
      interpretation =
        'En faveur d’une vraie hyponatrémie hypotonique (vérifier également l’osmolalité efficace = tonicité).';
    } else if (osmCalc > 295) {
      severity = osmEff > 320 ? 'high' : 'moderate';
      headline = 'Hyperosmolalité calculée (> 295 mOsm/kg)';
      interpretation =
        'Rechercher hypernatrémie / déficit en eau libre, hyperglycémie (EHH si Osm efficace > 320) ou élévation isolée de l’urée (osmole inactive).';
    }

    return {
      status: 'ok',
      value: formatClinicalNumber(osmCalc, 1),
      unit: 'mOsm/kg',
      secondaryValues,
      severity,
      headline,
      interpretation,
      limits: [
        'Pour évaluer un état hyperosmolaire ou une vraie hyponatrémie, privilégier la tonicité (osmolalité efficace = 2 × Na⁺ + Glycémie).',
      ],
      formulaText:
        'Osm_calc = 2 × Na⁺ + Glucose + Urée (mmol/L). Osm_eff = 2 × Na⁺ + Glucose.',
    };
  },
};

export const CALC_FENA: CalculatorBrick = {
  id: 'calc-fena',
  type: 'calculator',
  module: 'scores',
  category: 'decision',
  toolKind: 'calcul',
  callableInline: true,
  title: 'Fraction d’excrétion du sodium (FENa)',
  shortTitle: 'FENa',
  subtitle: 'Aide à distinguer IRA pré-rénale (< 1 %) et nécrose tubulaire aiguë (> 2 %) hors diurétiques',
  keywords: ['fena', 'fraction excretion sodium', 'ira', 'prerenale', 'nta', 'organique', 'diuretiques', 'ions', 'ionogramme urinaire'],
  specialties: ['nephro', 'rea-anesth'],
  contexts: ['urgences', 'rea-bloc'],
  population: 'both',
  isDemoPhase0: true,
  sources: [
    {
      title: 'KDIGO Clinical Practice Guideline for Acute Kidney Injury',
      organizationOrJournal: 'Kidney International Supplements (KDIGO)',
      publicationYear: 2012,
      evidenceType: 'recommandation',
      pmidOrDoi: '10.1038/kisup.2012.1',
    },
  ],
  lastVerifiedAt: '2026-12-28',
  fields: [
    {
      kind: 'boolean',
      id: 'onDiuretics',
      label: 'Patient sous diurétiques (anse ou thiazidiques récents) ?',
      helper: 'Bloque l’interprétation de la FENa et réoriente directement vers la FEurée.',
      pointsBadge: 'Filtre',
      defaultValue: false,
    },
    {
      kind: 'number',
      id: 'uNa',
      label: 'Natriurèse (Na urinaire)',
      canonicalUnit: 'mmol/L',
      selectableUnits: ['mmol/L'],
      min: 1,
      max: 300,
      step: 1,
      placeholder: 'ex. 12',
      required: false,
    },
    {
      kind: 'number',
      id: 'pNa',
      label: 'Natrémie (Na plasmatique)',
      canonicalUnit: 'mmol/L',
      selectableUnits: ['mmol/L'],
      min: 100,
      max: 190,
      step: 1,
      placeholder: 'ex. 138',
      required: false,
    },
    {
      kind: 'number',
      id: 'pCreat',
      label: 'Créatininémie (plasma)',
      canonicalUnit: 'umol/L',
      selectableUnits: ['umol/L', 'mg/L', 'mg/dL'],
      analyteContext: 'creatinine',
      min: 15,
      max: 3000,
      step: 1,
      placeholder: 'ex. 180',
      required: false,
    },
    {
      kind: 'number',
      id: 'uCreat',
      label: 'Créatininurie (urine)',
      helper: 'Attention à l’unité labo : souvent mmol/L (ex. 8 mmol/L = 8 000 µmol/L)',
      canonicalUnit: 'umol/L',
      selectableUnits: ['mmol/L', 'umol/L'],
      min: 100,
      max: 60000,
      step: 0.5,
      placeholder: 'ex. 8',
      required: false,
    },
  ],
  compute: (values) => {
    if (values.onDiuretics === true) {
      return {
        status: 'ok',
        value: 'Ininterprétable',
        severity: 'critical',
        headline: 'FENa ININTERPRÉTABLE sous diurétiques — Utiliser la FEurée !',
        interpretation:
          'Les diurétiques de l’anse et thiazidiques forcent la natriurèse et élèvent artificiellement la FENa (> 2 %) même en cas d’hypovolémie sévère. Basculez immédiatement sur la Fraction d’Excrétion de l’Urée (FEurée, seuil ≤ 35 % en faveur d’une IRA pré-rénale).',
        limits: [
          'Filtre de sécurité actif : ne jamais conclure à une NTA sur la base d’une FENa chez un patient exposé aux diurétiques.',
          'Éliminer également tout obstacle urinaire (échographie / BladderScan) avant d’interpréter un ionogramme urinaire.',
        ],
        formulaText: 'FENa bloquée sous diurétiques → utiliser FEurée (%) = 100 × (Urée_u × Créat_p) / (Urée_p × Créat_u).',
        suggestedToolIds: ['calc-feurea'],
      };
    }

    const uNa = values.uNa;
    const pNa = values.pNa;
    const pCreat = values.pCreat;
    const uCreat = values.uCreat;
    const missingLabels: string[] = [];
    if (typeof uNa !== 'number') missingLabels.push('Na urinaire');
    if (typeof pNa !== 'number') missingLabels.push('Na plasmatique');
    if (typeof pCreat !== 'number') missingLabels.push('Créat plasma');
    if (typeof uCreat !== 'number') missingLabels.push('Créat urine');

    if (missingLabels.length > 0) {
      return {
        status: 'incomplete',
        missingLabels,
      };
    }

    const fena =
      (100 * ((uNa as number) * (pCreat as number))) /
      ((pNa as number) * (uCreat as number));

    let severity: 'info' | 'moderate' | 'high' = 'moderate';
    let headline = 'Zone intermédiaire (1 – 2 %) — non discriminante seule';
    let interpretation =
      'Chevauchement entre IRA pré-rénale, IRA organique débutante ou IRC sous-jacente : corréler à la volémie et l’échographie rénale.';

    if (fena < 1) {
      severity = 'info';
      headline = 'FENa < 1 % : en faveur d’une IRA pré-rénale (fonctionnelle)';
      interpretation =
        'Réabsorption tubulaire sodée avidement conservée (hypovolémie, choc, insuffisance cardiaque, syndrome hépatorénal). Attention : aussi < 1 % dans certaines glomérulonéphrites aiguës, produits de contraste ou rhabdomyolyse !';
    } else if (fena > 2) {
      severity = 'high';
      headline = 'FENa > 2 % : en faveur d’une atteinte tubulaire organique (NTA)';
      interpretation =
        'Perte de capacité tubulaire à réabsorber le sodium. Avant de conclure, s’assurer de l’ABSENCE de diurétiques récents (sinon utiliser la FEurée).';
    }

    return {
      status: 'ok',
      value: formatClinicalNumber(fena, 2),
      unit: '%',
      severity,
      headline,
      interpretation,
      limits: [
        'ININTERPRÉTABLE sous diurétiques (faussement > 2 % malgré hypovolémie !) → préférer la FEurée.',
        'Non fiable en cas d’IRC sévère, d’alcalose métabolique (bicarbonaturie) ou d’IRA obstructive évoluée.',
      ],
      formulaText: 'FENa (%) = 100 × (Na_u × Créat_p) / (Na_p × Créat_u) [unités homogènes].',
      suggestedToolIds: ['calc-feurea'],
    };
  },
};

export const CALC_FEUREA: CalculatorBrick = {
  id: 'calc-feurea',
  type: 'calculator',
  module: 'scores',
  category: 'decision',
  toolKind: 'calcul',
  callableInline: true,
  title: 'Fraction d’excrétion de l’urée (FEurée)',
  shortTitle: 'FEurée',
  subtitle: 'Alternative à la FENa qui reste interprétable sous diurétiques (seuil ≤ 35 %)',
  keywords: ['feurea', 'feuree', 'fraction excretion uree', 'ira', 'diuretiques', 'prerenale', 'nta', 'ions'],
  specialties: ['nephro', 'rea-anesth'],
  contexts: ['urgences', 'rea-bloc'],
  population: 'both',
  isDemoPhase0: true,
  sources: [
    {
      title: 'Significance of the fractional excretion of urea in the differential diagnosis of acute renal failure',
      organizationOrJournal: 'Kidney International (Carvounis CP et al.)',
      publicationYear: 2002,
      evidenceType: 'cohorte',
    },
  ],
  lastVerifiedAt: '2026-12-28',
  fields: [
    {
      kind: 'number',
      id: 'uUrea',
      label: 'Urée urinaire',
      canonicalUnit: 'mmol/L',
      selectableUnits: ['mmol/L'],
      min: 5,
      max: 1000,
      step: 1,
      placeholder: 'ex. 120',
      required: true,
    },
    {
      kind: 'number',
      id: 'pUrea',
      label: 'Urée plasmatique',
      canonicalUnit: 'mmol/L',
      selectableUnits: ['mmol/L', 'g/L'],
      analyteContext: 'urea',
      min: 0.5,
      max: 120,
      step: 0.1,
      placeholder: 'ex. 14',
      required: true,
    },
    {
      kind: 'number',
      id: 'pCreat',
      label: 'Créatininémie (plasma)',
      canonicalUnit: 'umol/L',
      selectableUnits: ['umol/L', 'mg/L', 'mg/dL'],
      analyteContext: 'creatinine',
      min: 15,
      max: 3000,
      step: 1,
      placeholder: 'ex. 180',
      required: true,
    },
    {
      kind: 'number',
      id: 'uCreat',
      label: 'Créatininurie (urine)',
      canonicalUnit: 'umol/L',
      selectableUnits: ['mmol/L', 'umol/L'],
      min: 100,
      max: 60000,
      step: 0.5,
      placeholder: 'ex. 6',
      required: true,
    },
  ],
  compute: (values) => {
    const uUrea = values.uUrea;
    const pUrea = values.pUrea;
    const pCreat = values.pCreat;
    const uCreat = values.uCreat;
    if (
      typeof uUrea !== 'number' ||
      typeof pUrea !== 'number' ||
      typeof pCreat !== 'number' ||
      typeof uCreat !== 'number'
    ) {
      return {
        status: 'incomplete',
        missingLabels: ['Urée urinaire', 'Urée plasma', 'Créat plasma', 'Créat urine'],
      };
    }

    const feurea = (100 * (uUrea * pCreat)) / (pUrea * uCreat);

    let severity: 'info' | 'moderate' | 'high' = 'moderate';
    let headline = 'Zone intermédiaire (35 – 50 %) — à corréler à la clinique';
    let interpretation = 'Ne permet pas seule de trancher entre mécanisme pré-rénal et organique.';

    if (feurea <= 35) {
      severity = 'info';
      headline = 'FEurée ≤ 35 % : en faveur d’une IRA pré-rénale (même sous diurétiques)';
      interpretation =
        'La réabsorption proximale d’urée reste élevée malgré les diurétiques de l’anse : oriente vers une hypoperfusion rénale.';
    } else if (feurea > 50) {
      severity = 'high';
      headline = 'FEurée > 50 % : en faveur d’une nécrose tubulaire aiguë (organique)';
      interpretation =
        'Perte de capacité tubulaire à réabsorber l’urée : rechercher une agression néphrotoxique, ischémique ou septique prolongée.';
    }

    return {
      status: 'ok',
      value: formatClinicalNumber(feurea, 1),
      unit: '%',
      severity,
      headline,
      interpretation,
      limits: [
        'Sensibilité/spécificité réduites en cas de sepsis sévère ou d’IRA sur IRC avancée.',
        'Ne dispense jamais d’éliminer un obstacle urinaire par échographie / BladderScan.',
      ],
      formulaText: 'FEurée (%) = 100 × (Urée_u × Créat_p) / (Urée_p × Créat_u) [unités homogènes].',
    };
  },
};

export const CALC_CKD_EPI: CalculatorBrick = {
  id: 'calc-ckd-epi',
  type: 'calculator',
  module: 'scores',
  category: 'formule',
  callableInline: true,
  title: 'DFG estimé — CKD-EPI 2021',
  shortTitle: 'CKD-EPI 2021',
  subtitle: 'Équation créatinine sans facteur ethnique (Inker, NEJM 2021) & stades KDIGO',
  keywords: ['dfg', 'egfr', 'ckd-epi', 'ckd epi', 'clairance', 'creatinine', 'rein', 'irc', 'kdigo'],
  specialties: ['nephro', 'general'],
  contexts: ['urgences', 'ambulatoire', 'rea-bloc'],
  population: 'adult',
  isDemoPhase0: true,
  sources: [
    {
      title: 'New Creatinine- and Cystatin C–Based Equations to Estimate GFR without Race',
      organizationOrJournal: 'New England Journal of Medicine (Inker LA et al.)',
      publicationYear: 2021,
      evidenceType: 'cohorte',
      pmidOrDoi: '34554658 / 10.1056/NEJMoa2102953',
    },
  ],
  lastVerifiedAt: '2026-12-28',
  fields: [
    {
      kind: 'number',
      id: 'creat',
      label: 'Créatininémie (IDMS)',
      canonicalUnit: 'umol/L',
      selectableUnits: ['umol/L', 'mg/L', 'mg/dL'],
      analyteContext: 'creatinine',
      min: 15,
      max: 2000,
      step: 1,
      placeholder: 'ex. 88',
      required: true,
    },
    {
      kind: 'number',
      id: 'age',
      label: 'Âge',
      canonicalUnit: 'ans',
      selectableUnits: ['ans'],
      min: 18,
      max: 110,
      step: 1,
      placeholder: 'ex. 65',
      required: true,
    },
    {
      kind: 'select',
      id: 'sex',
      label: 'Sexe biologique',
      defaultValue: 'male',
      options: [
        { value: 'male', label: 'Homme', badge: 'κ = 0,9' },
        { value: 'female', label: 'Femme', badge: 'κ = 0,7' },
      ],
    },
  ],
  compute: (values) => {
    const creatUmol = values.creat;
    const age = values.age;
    const sex = String(values.sex ?? 'male');
    if (typeof creatUmol !== 'number' || typeof age !== 'number') {
      return { status: 'incomplete', missingLabels: ['Créatininémie', 'Âge'] };
    }

    const scrMgDl = creatUmol / 88.402;
    const isFemale = sex === 'female';
    const kappa = isFemale ? 0.7 : 0.9;
    const alpha = isFemale ? -0.241 : -0.302;
    const egfr =
      142 *
      Math.pow(Math.min(scrMgDl / kappa, 1), alpha) *
      Math.pow(Math.max(scrMgDl / kappa, 1), -1.2) *
      Math.pow(0.9938, age) *
      (isFemale ? 1.012 : 1);

    const rounded = Math.round(egfr);
    let stage = 'G1 (≥ 90)';
    let severity: 'low' | 'info' | 'moderate' | 'high' | 'critical' = 'low';
    let headline = 'Fonction rénale normale ou élevée (Stade G1)';
    let interpretation = 'Normal si absence d’albuminurie / anomalie morphologique rénale.';

    if (rounded < 15) {
      stage = 'G5 (< 15)';
      severity = 'critical';
      headline = 'Insuffisance rénale terminale (Stade G5)';
      interpretation = 'Avis néphrologique urgent / projet de suppléance, adaptation stricte de tous les médicaments.';
    } else if (rounded < 30) {
      stage = 'G4 (15–29)';
      severity = 'high';
      headline = 'Insuffisance rénale sévère (Stade G4)';
      interpretation = 'Contre-indication / adaptation majeure (metformine, AOD, HBPM, AINS, iodés). Suivi néphro spécialisé.';
    } else if (rounded < 45) {
      stage = 'G3b (30–44)';
      severity = 'moderate';
      headline = 'Insuffisance rénale modérée à sévère (Stade G3b)';
      interpretation = 'Réduire les posologies des médicaments à élimination rénale et éviter les néphrotoxiques.';
    } else if (rounded < 60) {
      stage = 'G3a (45–59)';
      severity = 'moderate';
      headline = 'Insuffisance rénale légère à modérée (Stade G3a)';
      interpretation = 'Contrôler le rapport albuminurie/créatininurie, protéger le rein et adapter certains traitements.';
    } else if (rounded < 90) {
      stage = 'G2 (60–89)';
      severity = 'info';
      headline = 'Légère diminution (Stade G2)';
      interpretation = 'Souvent physiologique avec l’âge en l’absence d’albuminurie ou de marqueur d’atteinte rénale.';
    }

    return {
      status: 'ok',
      value: rounded,
      unit: 'mL/min/1,73 m²',
      secondaryValues: [
        { label: 'Stade KDIGO (si stable > 3 mois)', value: stage },
        { label: 'Créatinine (mg/dL)', value: formatClinicalNumber(scrMgDl, 2) },
      ],
      severity,
      headline,
      interpretation,
      limits: [
        'Non valide en insuffisance rénale aiguë (état instable) !',
        'Imprécis en cas de masse musculaire extrême (sarcopénie sévère, amputation, bodybuilder) ou de grossesse.',
        'Non validé < 18 ans (utiliser Schwartz en pédiatrie).',
      ],
      formulaText:
        'eGFR = 142 × min(Scr/κ, 1)^α × max(Scr/κ, 1)^(−1,200) × 0,9938^âge × (1,012 si F) [Scr en mg/dL].',
    };
  },
};

export const CALC_COCKCROFT: CalculatorBrick = {
  id: 'calc-cockcroft',
  type: 'calculator',
  module: 'scores',
  category: 'formule',
  toolKind: 'calcul',
  callableInline: true,
  title: 'Clairance de la créatinine (Cockcroft-Gault)',
  shortTitle: 'Cockcroft-Gault',
  subtitle: 'Référence pour l’adaptation rénale des anticoagulants (HBPM, AOD) et médicaments (1976)',
  keywords: [
    'cockcroft', 'gault', 'clcr', 'clairance', 'creatinine', 'rein', 'hbpm', 'aod',
    'adaptation', 'posologie', 'anticoagulation', 'irc',
  ],
  specialties: ['nephro', 'hemato', 'cardio', 'rea-anesth', 'general'],
  contexts: ['urgences', 'ambulatoire', 'rea-bloc'],
  population: 'adult',
  isDemoPhase0: true,
  sources: [
    {
      title: 'Prediction of creatinine clearance from serum creatinine',
      organizationOrJournal: 'Nephron (Cockcroft DW, Gault MH)',
      publicationYear: 1976,
      evidenceType: 'article-princeps',
      pmidOrDoi: '1244564',
    },
  ],
  lastVerifiedAt: '2026-12-28',
  fields: [
    {
      kind: 'select',
      id: 'sex',
      label: 'Sexe biologique',
      defaultValue: 'male',
      options: [
        { value: 'male', label: 'Homme', badge: '× 1,23' },
        { value: 'female', label: 'Femme', badge: '× 1,04' },
      ],
    },
    {
      kind: 'number',
      id: 'age',
      label: 'Âge',
      canonicalUnit: 'ans',
      selectableUnits: ['ans'],
      min: 18,
      max: 110,
      step: 1,
      placeholder: 'ex. 72',
      required: true,
    },
    {
      kind: 'number',
      id: 'weight',
      label: 'Poids réel',
      canonicalUnit: 'kg',
      selectableUnits: ['kg'],
      min: 30,
      max: 200,
      step: 1,
      placeholder: 'ex. 70',
      required: true,
    },
    {
      kind: 'number',
      id: 'creat',
      label: 'Créatininémie',
      canonicalUnit: 'umol/L',
      selectableUnits: ['umol/L', 'mg/L', 'mg/dL'],
      analyteContext: 'creatinine',
      min: 15,
      max: 2000,
      step: 1,
      placeholder: 'ex. 110',
      required: true,
    },
  ],
  compute: (values) => {
    const sex = String(values.sex ?? 'male');
    const age = values.age;
    const weight = values.weight;
    const creat = values.creat;
    if (typeof age !== 'number' || typeof weight !== 'number' || typeof creat !== 'number') {
      return { status: 'incomplete', missingLabels: ['Âge', 'Poids', 'Créatininémie'] };
    }

    const coef = sex === 'male' ? 1.23 : 1.04;
    const clcr = ((140 - age) * weight * coef) / creat;
    const rounded = Math.round(clcr);

    let severity: 'low' | 'moderate' | 'critical' = 'low';
    let headline = `Fonction rénale satisfaisante (ClCr ≈ ${rounded} mL/min)`;
    let interpretation = 'Pas d’adaptation rénale standard des HBPM (surveiller si poids extrême ou âge > 75 ans).';

    if (rounded < 15) {
      severity = 'critical';
      headline = `Insuffisance rénale terminale (ClCr < 15 mL/min)`;
      interpretation =
        'Contre-indication pratique aux HBPM curatives et à la plupart des AOD : privilégier HNF et avis néphrologique urgent.';
    } else if (rounded < 30) {
      severity = 'critical';
      headline = `Insuffisance rénale sévère (ClCr 15–29 mL/min) — Seuil CI HBPM curatives !`;
      interpretation =
        'Seuil critique des anticoagulants : privilégier HNF en curatif (ou adaptation spécialisée + anti-Xa obligatoire). En préventif, énoxaparine réduite à 2 000 UI/j.';
    } else if (rounded < 60) {
      severity = 'moderate';
      headline = `Insuffisance rénale modérée (ClCr 30–59 mL/min)`;
      interpretation =
        'HBPM autorisées avec prudence : contrôler la fonction rénale régulièrement et doser l’activité anti-Xa au pic en cas de traitement curatif ou prolongé.';
    }

    return {
      status: 'ok',
      value: rounded,
      unit: 'mL/min',
      secondaryValues: [
        { label: 'Coefficient SI', value: `${coef}` },
        { label: 'Créatinine SI', value: `${Math.round(creat)} µmol/L` },
      ],
      severity,
      headline,
      interpretation,
      limits: [
        'À ne pas utiliser pour le staging de l’IRC (utiliser CKD-EPI 2021) ni en IRA instable.',
        'Sujet obèse : surestime la clairance réelle (poids ajusté souvent discuté selon la molécule).',
        'Non validé < 18 ans.',
      ],
      formulaText: 'ClCr (mL/min) = [(140 − âge) × poids[kg] × k] / Créat[µmol/L] (k = 1,23 H · 1,04 F).',
      suggestedToolIds: ['calc-hbpm'],
    };
  },
};

export const CALC_FREE_WATER_DEFICIT: CalculatorBrick = {
  id: 'calc-free-water-deficit',
  type: 'calculator',
  module: 'scores',
  category: 'formule',
  toolKind: 'calcul',
  callableInline: true,
  title: 'Déficit en eau libre (Hypernatrémie)',
  shortTitle: 'Déficit en eau',
  subtitle: 'Estime le volume d’eau libre à compenser selon l’eau corporelle totale (Adrogué & Madias, NEJM 2000)',
  keywords: ['deficit en eau', 'eau libre', 'hypernatremie', 'adrogue', 'madias', 'g5', 'deshydratation', 'ions', 'rea'],
  specialties: ['nephro', 'rea-anesth', 'endocrino'],
  contexts: ['urgences', 'rea-bloc'],
  population: 'adult',
  isDemoPhase0: true,
  sources: [
    {
      title: 'Hypernatremia',
      organizationOrJournal: 'New England Journal of Medicine (Adrogué HJ, Madias NE)',
      publicationYear: 2000,
      evidenceType: 'revue',
      pmidOrDoi: '10816188',
    },
  ],
  lastVerifiedAt: '2026-12-28',
  fields: [
    {
      kind: 'select',
      id: 'profile',
      label: 'Profil patient (fraction d’eau corporelle totale)',
      defaultValue: 'male',
      options: [
        { value: 'male', label: 'Homme adulte', badge: '× 0,60' },
        { value: 'female', label: 'Femme adulte', badge: '× 0,50' },
        { value: 'elderly-male', label: 'Homme âgé (> 65 ans)', badge: '× 0,50' },
        { value: 'elderly-female', label: 'Femme âgée (> 65 ans)', badge: '× 0,45' },
      ],
    },
    {
      kind: 'number',
      id: 'weight',
      label: 'Poids réel',
      canonicalUnit: 'kg',
      selectableUnits: ['kg'],
      min: 30,
      max: 200,
      step: 1,
      placeholder: 'ex. 70',
      required: true,
    },
    {
      kind: 'number',
      id: 'na',
      label: 'Natrémie actuelle (Na⁺)',
      canonicalUnit: 'mmol/L',
      selectableUnits: ['mmol/L'],
      min: 140,
      max: 200,
      step: 1,
      placeholder: 'ex. 154',
      required: true,
    },
    {
      kind: 'number',
      id: 'targetNa',
      label: 'Natrémie cible (facultatif — défaut 140)',
      canonicalUnit: 'mmol/L',
      selectableUnits: ['mmol/L'],
      min: 135,
      max: 155,
      step: 1,
      placeholder: '140',
      required: false,
    },
  ],
  compute: (values) => {
    const profile = String(values.profile ?? 'male');
    const weight = values.weight;
    const na = values.na;
    const targetNa = typeof values.targetNa === 'number' ? values.targetNa : 140;

    if (typeof weight !== 'number' || typeof na !== 'number') {
      return { status: 'incomplete', missingLabels: ['Poids (kg)', 'Natrémie actuelle (Na⁺)'] };
    }
    if (na <= targetNa) {
      return {
        status: 'ok',
        value: '0 L',
        severity: 'low',
        headline: 'Aucun déficit en eau libre par rapport à la cible choisie',
        interpretation: `La natrémie actuelle (${na} mmol/L) est inférieure ou égale à la cible (${targetNa} mmol/L).`,
        limits: ['Vérifier la volémie clinique et l’osmolalité efficace.'],
        formulaText: 'Déficit (L) = ACT × poids × [(Na⁺ / Na⁺_cible) − 1].',
      };
    }

    const coef =
      profile === 'male' ? 0.6 : profile === 'elderly-female' ? 0.45 : 0.5;
    const deficitL = coef * weight * (na / targetNa - 1);
    const deltaNa = na - targetNa;
    const minHours = Math.ceil((deltaNa / 10) * 24);
    const maxSafePer24hL = Math.round((deficitL / Math.max(1, deltaNa / 10)) * 10) / 10;

    return {
      status: 'ok',
      value: formatClinicalNumber(deficitL, 2),
      unit: 'L',
      secondaryValues: [
        { label: 'Baisse totale visée', value: `−${formatClinicalNumber(deltaNa, 1)} mmol/L` },
        { label: 'Durée minimale (≤ 10 mmol/L/24 h)', value: `≥ ${minHours} h` },
        { label: 'Eau libre / 24 h (repère)', value: `≈ ${formatClinicalNumber(maxSafePer24hL, 1)} L + pertes en cours` },
      ],
      severity: deltaNa >= 15 || na >= 160 ? 'critical' : 'high',
      headline: `Déficit estimé ≈ ${formatClinicalNumber(deficitL, 2)} L — Corriger LENTEMENT !`,
      interpretation:
        'Alerte œdème cérébral : ne PAS dépasser −0,5 mmol/L/h (max −10 mmol/L par 24 h si hypernatrémie chronique ou d’ancienneté inconnue). Voie PO / SNG (eau libre) à privilégier, sinon G5 % ou NaCl 0,45 %. Contrôler Na⁺ toutes les 4–6 h !',
      limits: [
        'N’inclut PAS les pertes insensibles / digestives / urinaires en cours (à ajouter au bilan).',
        'En cas de choc / hypovolémie extracellulaire associée : réanimer d’abord par cristalloïde isotonique (NaCl 0,9 % / équilibré).',
      ],
      formulaText: `Déficit (L) = ${coef} × poids[kg] × [(Na⁺ / ${targetNa}) − 1] (Adrogué & Madias, NEJM 2000).`,
      suggestedToolIds: ['calc-osmolality', 'calc-na-corrected'],
    };
  },
};

export const IONS_CALCULATORS: CalculatorBrick[] = [
  CALC_NA_CORRECTED,
  CALC_CA_CORRECTED,
  CALC_ANION_GAP,
  CALC_OSMOLALITY,
  CALC_FREE_WATER_DEFICIT,
  CALC_FENA,
  CALC_FEUREA,
  CALC_CKD_EPI,
  CALC_COCKCROFT,
];
