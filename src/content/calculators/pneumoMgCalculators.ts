import type { CalculatorBrick } from '../../core/types/knowledge';
import { formatClinicalNumber } from '../../core/units/converter';

/**
 * Pack Pneumologie & Ambulatoire / MG (4 calculateurs purs).
 * Contenus marqués `isDemoPhase0: true` jusqu'à validation clinique humaine finale.
 */

export const CALC_MCISAAC: CalculatorBrick = {
  id: 'calc-mcisaac',
  type: 'calculator',
  module: 'scores',
  category: 'decision',
  callableInline: true,
  title: 'Score de McIsaac (Angine — Centor modifié)',
  shortTitle: 'McIsaac',
  subtitle: 'Estime la probabilité d’angine à streptocoque A (SGA) et guide le recours au TDR',
  keywords: ['mcisaac', 'macisaac', 'centor', 'angine', 'pharyngite', 'tdr', 'streptocoque', 'orl', 'mg'],
  specialties: ['orl-ophtalmo', 'infectio', 'general', 'pediatrie'],
  contexts: ['ambulatoire', 'urgences', 'pediatrie'],
  population: 'both',
  isDemoPhase0: true,
  sources: [
    {
      title: 'A clinical score to reduce unnecessary antibiotic use in patients with sore throat',
      organizationOrJournal: 'CMAJ (McIsaac WJ et al.)',
      publicationYear: 1998,
      evidenceType: 'cohorte',
      pmidOrDoi: '9475905',
    },
    {
      title: 'Empirical validation of guidelines for the management of pharyngitis in children and adults',
      organizationOrJournal: 'JAMA (McIsaac WJ et al.)',
      publicationYear: 2004,
      evidenceType: 'cohorte',
      pmidOrDoi: '15069046 / 10.1001/jama.291.13.1587',
    },
  ],
  lastVerifiedAt: '2026-12-28',
  fields: [
    {
      kind: 'boolean',
      id: 'fever',
      label: 'Fièvre > 38 °C (mesurée ou rapportée)',
      pointsBadge: '+1',
    },
    {
      kind: 'boolean',
      id: 'noCough',
      label: 'Absence de toux',
      pointsBadge: '+1',
    },
    {
      kind: 'boolean',
      id: 'tenderNodes',
      label: 'Adénopathies cervicales antérieures douloureuses',
      pointsBadge: '+1',
    },
    {
      kind: 'boolean',
      id: 'tonsillarExudate',
      label: 'Exsudat ou tuméfaction amygdalienne',
      pointsBadge: '+1',
    },
    {
      kind: 'select',
      id: 'ageGroup',
      label: 'Tranche d’âge',
      defaultValue: '15-44',
      options: [
        { value: '3-14', label: '3 à 14 ans', badge: '+1' },
        { value: '15-44', label: '15 à 44 ans', badge: '0' },
        { value: '45+', label: '≥ 45 ans', badge: '−1' },
      ],
    },
  ],
  compute: (values) => {
    let score = 0;
    if (values.fever) score += 1;
    if (values.noCough) score += 1;
    if (values.tenderNodes) score += 1;
    if (values.tonsillarExudate) score += 1;
    if (values.ageGroup === '3-14') score += 1;
    if (values.ageGroup === '45+') score -= 1;

    if (score <= 1) {
      return {
        status: 'ok',
        value: score,
        unit: 'pts',
        severity: 'low',
        headline: 'Probabilité faible de SGA — Pas de TDR ni d’antibiothérapie',
        interpretation:
          'Origine virale très probable (risque SGA ≈ 2–10 %). Traitement symptomatique seul ; réévaluer si aggravation ou signes de complication.',
        limits: [
          'En France, chez l’enfant < 3 ans, le SGA est exceptionnel (TDR non recommandé).',
          'Ne s’applique pas devant des signes de gravité (trismus, phlegmon, dysphagie majeure, dyspnée).',
        ],
        formulaText: 'Somme de −1 à +5 pts (4 critères de Centor + ajustement âge McIsaac).',
      };
    }

    if (score <= 3) {
      return {
        status: 'ok',
        value: score,
        unit: 'pts',
        severity: 'moderate',
        headline: 'Probabilité intermédiaire — Réaliser un TDR (TROD angine)',
        interpretation:
          'Risque SGA ≈ 15–35 %. Antibiothérapie (amoxicilline en 1re intention hors allergie) uniquement si le TDR est positif.',
        limits: [
          'En cas de facteur de risque de RAA ou d’immunodépression, adapter selon les recommandations locales.',
        ],
        formulaText: 'Somme de −1 à +5 pts (4 critères de Centor + ajustement âge McIsaac).',
      };
    }

    return {
      status: 'ok',
      value: score,
      unit: 'pts',
      severity: 'high',
      headline: 'Forte probabilité de SGA (≥ 4) — TDR recommandé puis antibiothérapie',
      interpretation:
        'Risque SGA ≈ 50–55 %. En France, réaliser un TDR pour confirmer avant d’antibiother (ou discuter ATB probabiliste si contexte clinique sévère sans TDR disponible).',
      limits: [
        'Toujours rechercher un phlegmon péri-amygdalien (trismus, bombement unilatéral) ou une mononucléose infectieuse.',
      ],
      formulaText: 'Somme de −1 à +5 pts (4 critères de Centor + ajustement âge McIsaac).',
    };
  },
};

export const CALC_PEAK_FLOW: CalculatorBrick = {
  id: 'calc-peak-flow',
  type: 'calculator',
  module: 'scores',
  category: 'formule',
  callableInline: true,
  title: 'Peak Flow (DEP théorique & % mesuré)',
  shortTitle: 'Peak Flow (DEP)',
  subtitle: 'Valeur théorique adulte (Nunn & Gregg) et stratification de la crise d’asthme (% du meilleur/théo)',
  keywords: ['peak flow', 'dep', 'debit expiratoire pointe', 'asthme', 'nunn gregg', 'aag', 'pneumo', 'mg'],
  specialties: ['pneumo', 'general'],
  contexts: ['ambulatoire', 'urgences'],
  population: 'adult',
  isDemoPhase0: true,
  sources: [
    {
      title: 'New regression equations for predicting peak expiratory flow in adults',
      organizationOrJournal: 'BMJ (Nunn AJ, Gregg I)',
      publicationYear: 1989,
      evidenceType: 'cohorte',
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
        { value: 'male', label: 'Homme' },
        { value: 'female', label: 'Femme' },
      ],
    },
    {
      kind: 'number',
      id: 'age',
      label: 'Âge (15 à 85 ans)',
      canonicalUnit: 'ans',
      selectableUnits: ['ans'],
      min: 15,
      max: 85,
      step: 1,
      placeholder: 'ex. 35',
      required: true,
    },
    {
      kind: 'number',
      id: 'height',
      label: 'Taille',
      canonicalUnit: 'cm',
      selectableUnits: ['cm'],
      min: 130,
      max: 220,
      step: 1,
      placeholder: 'ex. 175',
      required: true,
    },
    {
      kind: 'number',
      id: 'measured',
      label: 'DEP mesuré au débitmètre (facultatif — meilleur de 3 essais)',
      canonicalUnit: 'L/min',
      selectableUnits: ['L/min'],
      min: 40,
      max: 900,
      step: 10,
      placeholder: 'ex. 320',
      required: false,
    },
    {
      kind: 'number',
      id: 'personalBest',
      label: 'Meilleur DEP personnel connu (facultatif — prioritaire selon GINA)',
      canonicalUnit: 'L/min',
      selectableUnits: ['L/min'],
      min: 100,
      max: 900,
      step: 10,
      placeholder: 'ex. 520',
      required: false,
    },
  ],
  compute: (values) => {
    const sex = String(values.sex ?? 'male');
    const age = values.age;
    const height = values.height;
    const measured = typeof values.measured === 'number' ? values.measured : undefined;
    const personalBest = typeof values.personalBest === 'number' ? values.personalBest : undefined;

    if (typeof age !== 'number' || typeof height !== 'number') {
      return { status: 'incomplete', missingLabels: ['Âge', 'Taille'] };
    }

    const predictedRaw =
      sex === 'male'
        ? Math.exp(0.544 * Math.log(age) - 0.0151 * age - 74.7 / height + 5.48)
        : Math.exp(0.376 * Math.log(age) - 0.0121 * age - 58.8 / height + 5.63);
    const predicted = Math.round(predictedRaw);

    const refValue = personalBest ?? predicted;
    const refLabel = personalBest !== undefined ? 'meilleur DEP personnel' : 'DEP théorique (Nunn & Gregg)';

    const secondaryValues: Array<{ label: string; value: string }> = [
      { label: 'DEP théorique (Nunn & Gregg)', value: `${predicted} L/min` },
      { label: 'Seuil jaune (< 80 %)', value: `${Math.round(refValue * 0.8)} L/min` },
      { label: 'Seuil rouge AAG (< 50 %)', value: `${Math.round(refValue * 0.5)} L/min` },
    ];

    if (measured === undefined) {
      return {
        status: 'ok',
        value: predicted,
        unit: 'L/min (théo)',
        secondaryValues,
        severity: 'info',
        headline: `DEP théorique attendu ≈ ${predicted} L/min`,
        interpretation:
          'Saisir le DEP mesuré (meilleur de 3 souffles corrects) pour calculer le % et stratifier la crise d’asthme.',
        limits: [
          'Équations Nunn & Gregg calibrées initialement sur l’échelle Wright ; les débitmètres européens actuels utilisent l’échelle EU (EN 13826) avec des écarts possibles de quelques dizaines de L/min.',
          'Chez l’asthmatique suivi, GINA recommande de comparer au meilleur DEP personnel plutôt qu’au théorique.',
        ],
        formulaText:
          'H : exp(0,544·ln(âge) − 0,0151·âge − 74,7/taille + 5,48) · F : exp(0,376·ln(âge) − 0,0121·âge − 58,8/taille + 5,63).',
      };
    }

    const pct = Math.round((measured / refValue) * 100);
    let severity: 'low' | 'moderate' | 'critical' = 'low';
    let headline = `Zone verte (${pct} % du ${refLabel})`;
    let interpretation = 'Débit expiratoire préservé (≥ 80 %). Corréler à la clinique (parole, FR, SpO₂).';

    if (pct < 50) {
      severity = 'critical';
      headline = `Zone rouge — Asthme aigu grave (${pct} % du ${refLabel})`;
      interpretation =
        'Urgence vitale : β2-mimétiques + anticholinergiques nébulisés continus/répétés, corticoïdes systémiques, O₂ titré, discuter MgSO₄ IV et avis réanimation !';
    } else if (pct < 80) {
      severity = 'moderate';
      headline = `Zone jaune — Obstruction modérée (${pct} % du ${refLabel})`;
      interpretation =
        'Exacerbation modérée à sévère : bronchodilatateurs, corticoïdes oraux/systémiques selon clinique et réévaluation rapprochée du DEP.';
    }

    return {
      status: 'ok',
      value: `${pct} %`,
      unit: `(${measured}/${refValue} L/min)`,
      secondaryValues,
      severity,
      headline,
      interpretation,
      limits: [
        'Ne JAMAIS retarder le traitement d’une crise sévère pour obtenir un DEP — un patient épuisé peut être incapable de souffler.',
        'Écart possible entre échelle Wright d’origine (Nunn & Gregg 1989) et échelle européenne EN 13826.',
      ],
      formulaText: `DEP (%) = (DEP mesuré / ${refLabel}) × 100.`,
    };
  },
};

export const CALC_SPIROMETRY_GOLD: CalculatorBrick = {
  id: 'calc-spirometry-gold',
  type: 'calculator',
  module: 'scores',
  category: 'decision',
  toolKind: 'calcul',
  callableInline: true,
  title: 'Spirométrie (Tiffeneau) & GOLD (BPCO)',
  shortTitle: 'Tiffeneau / GOLD',
  subtitle: 'Calcule VEMS/CVF post-BD, grade GOLD 1–4 et groupe thérapeutique ABE (GOLD 2024)',
  keywords: ['tiffeneau', 'vems', 'cvf', 'gold', 'bpco', 'spirometrie', 'tvo', 'efr', 'pneumo'],
  specialties: ['pneumo', 'general'],
  contexts: ['ambulatoire', 'urgences'],
  population: 'adult',
  isDemoPhase0: true,
  sources: [
    {
      title: 'Global Strategy for the Diagnosis, Management, and Prevention of Chronic Obstructive Pulmonary Disease (2024 Report)',
      organizationOrJournal: 'Global Initiative for Chronic Obstructive Lung Disease (GOLD)',
      publicationYear: 2024,
      evidenceType: 'recommandation',
    },
  ],
  lastVerifiedAt: '2026-12-28',
  fields: [
    {
      kind: 'number',
      id: 'fev1',
      label: 'VEMS post-bronchodilatateur',
      canonicalUnit: 'L',
      selectableUnits: ['L'],
      min: 0.2,
      max: 8.0,
      step: 0.05,
      placeholder: 'ex. 1,65',
      required: true,
    },
    {
      kind: 'number',
      id: 'fvc',
      label: 'CVF post-bronchodilatateur',
      canonicalUnit: 'L',
      selectableUnits: ['L'],
      min: 0.3,
      max: 10.0,
      step: 0.05,
      placeholder: 'ex. 3,10',
      required: true,
    },
    {
      kind: 'number',
      id: 'fev1PctPred',
      label: 'VEMS en % de la valeur théorique (facultatif — stade GOLD 1–4)',
      canonicalUnit: 'percent',
      selectableUnits: ['percent'],
      min: 10,
      max: 150,
      step: 1,
      placeholder: 'ex. 58',
      required: false,
    },
    {
      kind: 'select',
      id: 'exacerbations',
      label: 'Exacerbations dans les 12 derniers mois',
      defaultValue: 'low',
      options: [
        { value: 'low', label: '0 ou 1 modérée (sans hospitalisation)' },
        { value: 'high', label: '≥ 2 modérées OU ≥ 1 hospitalisation' },
      ],
    },
    {
      kind: 'select',
      id: 'symptoms',
      label: 'Symptômes (mMRC / CAT)',
      defaultValue: 'low',
      options: [
        { value: 'low', label: 'Peu symptomatique (mMRC 0–1 et CAT < 10)' },
        { value: 'high', label: 'Symptomatique (mMRC ≥ 2 ou CAT ≥ 10)' },
      ],
    },
  ],
  compute: (values) => {
    const fev1 = values.fev1;
    const fvc = values.fvc;
    const fev1Pct = typeof values.fev1PctPred === 'number' ? values.fev1PctPred : undefined;
    const exac = String(values.exacerbations ?? 'low');
    const symp = String(values.symptoms ?? 'low');

    if (typeof fev1 !== 'number' || typeof fvc !== 'number') {
      return { status: 'incomplete', missingLabels: ['VEMS', 'CVF'] };
    }
    if (fev1 > fvc) {
      return {
        status: 'invalid',
        fieldId: 'fev1',
        reason: 'Incohérence spirométrique : le VEMS ne peut pas être supérieur à la CVF. Vérifiez vos valeurs.',
      };
    }

    const tiffeneau = fev1 / fvc;
    const tiffeneauPct = Math.round(tiffeneau * 100);
    const hasTvo = tiffeneau < 0.7;

    let goldGrade = 'Non renseigné';
    if (fev1Pct !== undefined) {
      if (fev1Pct >= 80) goldGrade = 'GOLD 1 (léger ≥ 80 %)';
      else if (fev1Pct >= 50) goldGrade = 'GOLD 2 (modéré 50–79 %)';
      else if (fev1Pct >= 30) goldGrade = 'GOLD 3 (sévère 30–49 %)';
      else goldGrade = 'GOLD 4 (très sévère < 30 %)';
    }

    const abeGroup = exac === 'high' ? 'E' : symp === 'high' ? 'B' : 'A';
    const abeAdvice =
      abeGroup === 'A'
        ? 'Groupe A : bronchodilatateur de courte ou longue durée.'
        : abeGroup === 'B'
          ? 'Groupe B : double bronchodilatation LABA + LAMA recommandée.'
          : 'Groupe E : LABA + LAMA (discuter CSI en trithérapie si éosinophiles ≥ 300/µL).';

    if (!hasTvo) {
      return {
        status: 'ok',
        value: `${tiffeneauPct} %`,
        unit: '(VEMS/CVF)',
        secondaryValues: [
          { label: 'Trouble obstructif', value: 'Non (< 70 % absent)' },
          { label: 'Grade spirométrique', value: goldGrade },
        ],
        severity: 'low',
        headline: `Rapport de Tiffeneau normal (${tiffeneauPct} % ≥ 70 %)`,
        interpretation:
          'Pas de trouble ventilatoire obstructif (TVO) au seuil fixe post-bronchodilatateur 0,70 : le diagnostic spirométrique de BPCO n’est pas confirmé (rechercher autre cause / trouble restrictif si CVF basse).',
        limits: [
          'Chez le sujet très âgé, le seuil fixe 0,70 peut surdiagnostiquer ; chez le sujet jeune, préférer également la limite inférieure de la normale (LIN).',
        ],
        formulaText: 'Tiffeneau = VEMS / CVF post-bronchodilatateur. TVO si < 0,70 (70 %).',
      };
    }

    const severity =
      abeGroup === 'E' || (fev1Pct !== undefined && fev1Pct < 30)
        ? 'high'
        : abeGroup === 'B' || (fev1Pct !== undefined && fev1Pct < 50)
          ? 'moderate'
          : 'info';

    return {
      status: 'ok',
      value: `${tiffeneauPct} %`,
      unit: `GOLD ${abeGroup}`,
      secondaryValues: [
        { label: 'TVO post-BD', value: 'Confirmé (< 70 %)' },
        { label: 'Stade GOLD (VEMS %)', value: goldGrade },
        { label: 'Groupe ABE (2024)', value: `Groupe ${abeGroup}` },
      ],
      severity,
      headline: `TVO confirmé (Tiffeneau ${tiffeneauPct} %) — BPCO Groupe ${abeGroup}`,
      interpretation: `${abeAdvice} Toujours associer sevrage tabagique, vaccinations, réhabilitation respiratoire et vérification de la technique d’inhalation.`,
      limits: [
        'Le diagnostic de BPCO exige une mesure post-bronchodilatateur et un contexte clinique compatible.',
        'En cas de réversibilité majeure, discuter un asthme ou un chevauchement asthme-BPCO.',
      ],
      formulaText: 'Tiffeneau = VEMS / CVF < 0,70. Groupes GOLD 2024 : A / B / E.',
    };
  },
};

export const CALC_PBW_VENTILATION: CalculatorBrick = {
  id: 'calc-pbw-ventilation',
  type: 'calculator',
  module: 'scores',
  category: 'formule',
  callableInline: true,
  title: 'Poids idéal théorique (PBW) & Volume courant',
  shortTitle: 'PBW / Vt ARDSNet',
  subtitle: 'Calcule le poids prédit sur la taille (seul valide pour régler le ventilateur — jamais le poids réel !)',
  keywords: ['pbw', 'poids ideal', 'ardsnet', 'volume courant', 'vt', 'ventilation', 'sdra', 'rea', 'intubation'],
  specialties: ['rea-anesth', 'pneumo'],
  contexts: ['rea-bloc', 'urgences'],
  population: 'adult',
  isDemoPhase0: true,
  sources: [
    {
      title: 'Ventilation with Lower Tidal Volumes as Compared with Traditional Tidal Volumes for Acute Lung Injury and the ARDS',
      organizationOrJournal: 'New England Journal of Medicine (ARDSNet)',
      publicationYear: 2000,
      evidenceType: 'essai-randomise',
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
        { value: 'male', label: 'Homme', badge: '50 + ...' },
        { value: 'female', label: 'Femme', badge: '45,5 + ...' },
      ],
    },
    {
      kind: 'number',
      id: 'height',
      label: 'Taille mesurée (toise / mètre-ruban)',
      helper: 'Ne jamais estimer à l’œil — une erreur de 10 cm fausse le Vt de ~55 mL !',
      canonicalUnit: 'cm',
      selectableUnits: ['cm'],
      min: 130,
      max: 220,
      step: 1,
      placeholder: 'ex. 172',
      required: true,
    },
  ],
  compute: (values) => {
    const sex = String(values.sex ?? 'male');
    const height = values.height;
    if (typeof height !== 'number') {
      return { status: 'incomplete', missingLabels: ['Taille (cm)'] };
    }

    const base = sex === 'male' ? 50 : 45.5;
    const pbw = base + 0.91 * (height - 152.4);
    const vt6 = Math.round(pbw * 6);
    const vt7 = Math.round(pbw * 7);
    const vt8 = Math.round(pbw * 8);

    return {
      status: 'ok',
      value: formatClinicalNumber(pbw, 1),
      unit: 'kg (PBW)',
      secondaryValues: [
        { label: 'Vt 6 mL/kg (SDRA)', value: `${vt6} mL` },
        { label: 'Vt 7 mL/kg', value: `${vt7} mL` },
        { label: 'Vt 8 mL/kg (poumon sain)', value: `${vt8} mL` },
      ],
      severity: 'info',
      headline: `Cible ventilatoire protectrice : ${vt6} – ${vt8} mL`,
      interpretation:
        'La taille des poumons dépend de la taille corporelle (et non du poids réel) : régler le Vt à 6 mL/kg de PBW en cas de SDRA (maintenir Pplat < 30 cmH₂O et driving pressure < 15 cmH₂O).',
      limits: [
        'Formule validée chez l’adulte (≥ 152 cm idéalement ; prudence aux extrêmes de taille).',
        'Ne pas utiliser le PBW pour les posologies médicamenteuses (utiliser poids réel ou ajusté selon la molécule).',
      ],
      formulaText:
        'H : 50 + 0,91 × (taille[cm] − 152,4) · F : 45,5 + 0,91 × (taille[cm] − 152,4).',
    };
  },
};

export const CALC_BASDAI: CalculatorBrick = {
  id: 'calc-basdai',
  type: 'calculator',
  module: 'scores',
  category: 'gravite',
  toolKind: 'score',
  callableInline: true,
  title: 'Score BASDAI (Spondylarthrite axiale / SpA)',
  shortTitle: 'BASDAI',
  subtitle: 'Auto-évaluation d’activité de la spondylarthrite ankylosante (seuil maladie active ≥ 4 / 10)',
  keywords: [
    'basdai', 'spa', 'spondylarthrite', 'ankylosante', 'rhumato', 'vs', 'crp',
    'biotherapie', 'raideur matinale', 'enthesite',
  ],
  specialties: ['locomoteur', 'general'],
  contexts: ['ambulatoire'],
  population: 'adult',
  isDemoPhase0: true,
  sources: [
    {
      title: 'A new approach to defining disease status in ankylosing spondylitis: the Bath Ankylosing Spondylitis Disease Activity Index',
      organizationOrJournal: 'Journal of Rheumatology (Garrett S et al.)',
      publicationYear: 1994,
      evidenceType: 'article-princeps',
      pmidOrDoi: '7699630',
    },
  ],
  lastVerifiedAt: '2026-12-28',
  fields: [
    {
      kind: 'number',
      id: 'q1',
      label: 'Q1 · Niveau global de fatigue (0 à 10)',
      canonicalUnit: 'pts',
      selectableUnits: ['pts'],
      min: 0,
      max: 10,
      step: 0.5,
      placeholder: '0 – 10',
      required: true,
    },
    {
      kind: 'number',
      id: 'q2',
      label: 'Q2 · Douleurs rachidiennes (cou, dos, hanches) (0 à 10)',
      canonicalUnit: 'pts',
      selectableUnits: ['pts'],
      min: 0,
      max: 10,
      step: 0.5,
      placeholder: '0 – 10',
      required: true,
    },
    {
      kind: 'number',
      id: 'q3',
      label: 'Q3 · Douleurs / gonflements articulaires périphériques (0 à 10)',
      canonicalUnit: 'pts',
      selectableUnits: ['pts'],
      min: 0,
      max: 10,
      step: 0.5,
      placeholder: '0 – 10',
      required: true,
    },
    {
      kind: 'number',
      id: 'q4',
      label: 'Q4 · Zones sensibles à la pression / enthésites (0 à 10)',
      canonicalUnit: 'pts',
      selectableUnits: ['pts'],
      min: 0,
      max: 10,
      step: 0.5,
      placeholder: '0 – 10',
      required: true,
    },
    {
      kind: 'number',
      id: 'q5',
      label: 'Q5 · Intensité de la raideur matinale (0 à 10)',
      canonicalUnit: 'pts',
      selectableUnits: ['pts'],
      min: 0,
      max: 10,
      step: 0.5,
      placeholder: '0 – 10',
      required: true,
    },
    {
      kind: 'number',
      id: 'q6',
      label: 'Q6 · Durée de la raideur matinale (0 = 0 min · 5 = 1 h · 10 = ≥ 2 h)',
      canonicalUnit: 'pts',
      selectableUnits: ['pts'],
      min: 0,
      max: 10,
      step: 0.5,
      placeholder: '0 – 10',
      required: true,
    },
  ],
  compute: (values) => {
    const q1 = values.q1;
    const q2 = values.q2;
    const q3 = values.q3;
    const q4 = values.q4;
    const q5 = values.q5;
    const q6 = values.q6;
    if (
      typeof q1 !== 'number' ||
      typeof q2 !== 'number' ||
      typeof q3 !== 'number' ||
      typeof q4 !== 'number' ||
      typeof q5 !== 'number' ||
      typeof q6 !== 'number'
    ) {
      return {
        status: 'incomplete',
        missingLabels: ['Les 6 questions (0 à 10)'],
      };
    }

    const score = (q1 + q2 + q3 + q4 + (q5 + q6) / 2) / 5;
    const rounded = Math.round(score * 100) / 100;

    if (rounded >= 4) {
      return {
        status: 'ok',
        value: formatClinicalNumber(rounded, 1),
        unit: '/ 10',
        severity: 'high',
        headline: 'Maladie active (BASDAI ≥ 4 / 10)',
        interpretation:
          'Activité inflammatoire élevée : discuter une optimisation thérapeutique (AINS, réévaluation spécialisée rhumatologique / biothérapie) selon l’ASDAS-CRP et l’imagerie.',
        limits: [
          'Score purement déclaratif (auto-questionnaire sur la semaine écoulée) : sensible à la douleur nociplastique / fibromyalgie associée.',
          'Les sociétés de rhumatologie complètent volontiers par l’ASDAS (qui intègre CRP ou VS).',
        ],
        formulaText: 'BASDAI = [Q1 + Q2 + Q3 + Q4 + ((Q5 + Q6) / 2)] / 5 (Garrett, J Rheumatol 1994).',
      };
    }

    return {
      status: 'ok',
      value: formatClinicalNumber(rounded, 1),
      unit: '/ 10',
      severity: 'low',
      headline: 'Activité faible à modérée (BASDAI < 4 / 10)',
      interpretation:
        'Contrôle symptomatique satisfaisant au seuil usuel ; poursuivre le suivi régulier, l’exercice physique adapté et réévaluer si poussée clinique.',
      limits: [
        'Toujours confronter à la clinique (uvéite, psoriasis, MICI, mobilité rachidienne) et aux marqueurs inflammatoires (CRP / VS).',
      ],
      formulaText: 'BASDAI = [Q1 + Q2 + Q3 + Q4 + ((Q5 + Q6) / 2)] / 5 (Garrett, J Rheumatol 1994).',
    };
  },
};

export const PNEUMO_MG_CALCULATORS: CalculatorBrick[] = [
  CALC_MCISAAC,
  CALC_PEAK_FLOW,
  CALC_SPIROMETRY_GOLD,
  CALC_PBW_VENTILATION,
  CALC_BASDAI,
];
