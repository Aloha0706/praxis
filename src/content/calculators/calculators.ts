import type { CalculatorBrick } from '../../core/types/knowledge';
import { formatClinicalNumber } from '../../core/units/converter';
import { IONS_CALCULATORS } from './ionsCalculators';
import { PNEUMO_MG_CALCULATORS } from './pneumoMgCalculators';
import { URGENCES_REA_CALCULATORS } from './urgencesReaCalculators';
import { PHARMA_CARDIO_CALCULATORS } from './pharmaCardioCalculators';
import { MG_CARDIO_CALCULATORS } from './mgCardioCalculators';
import { RHUMATO_CALCULATORS } from './rhumatoCalculators';

/**
 * Moteur 1 — Calculateurs témoins Phase 0 (fonctions pures isolées de l'UI).
 * Tous les contenus sont marqués `isDemoPhase0: true` en attente de validation clinique.
 */

export const CALC_FIO2_ESTIMATE: CalculatorBrick = {
  id: 'calc-fio2-estimate',
  type: 'calculator',
  module: 'scores',
  category: 'estimation',
  callableInline: true,
  title: 'Estimation FiO₂ (interface & débit O₂)',
  shortTitle: 'Estimer FiO₂',
  subtitle: 'Approximation rapide de la FiO₂ délivrée hors ventilateur (lunettes, masque, MHC)',
  keywords: [
    'fio2',
    'o2',
    'oxygene',
    'lunettes',
    'masque',
    'mhc',
    'haute concentration',
    'debit',
    'hypoxie',
    'respiratoire',
  ],
  specialties: ['pneumo', 'rea-anesth'],
  contexts: ['urgences', 'rea-bloc'],
  population: 'both',
  isDemoPhase0: true,
  sources: [
    {
      title: 'BTS Guideline for Oxygen Use in Adults in Healthcare and Emergency Settings',
      organizationOrJournal: 'British Thoracic Society (Thorax)',
      publicationYear: 2017,
      evidenceType: 'recommandation',
      pmidOrDoi: '10.1136/thoraxjnl-2016-209729',
    },
  ],
  lastVerifiedAt: '2026-12-28',
  fields: [
    {
      kind: 'select',
      id: 'interface',
      label: "Interface d'oxygénothérapie",
      defaultValue: 'nasal',
      options: [
        { value: 'room-air', label: 'Air ambiant', badge: '21 %' },
        {
          value: 'nasal',
          label: 'Lunettes nasales',
          helper: '1 à 6 L/min (règle ≈ 20 + 4 × débit)',
        },
        {
          value: 'simple-mask',
          label: 'Masque simple',
          helper: '5 à 10 L/min (jamais < 5 L/min : risque de réinhalation CO₂)',
        },
        {
          value: 'nrb-mask',
          label: 'Masque haute concentration (MHC)',
          helper: '10 à 15 L/min avec réservoir gonflé',
        },
      ],
    },
    {
      kind: 'number',
      id: 'flow',
      label: "Débit d'O₂ (si hors air ambiant)",
      helper: 'Laisser vide en air ambiant',
      canonicalUnit: 'L/min',
      selectableUnits: ['L/min'],
      min: 0,
      max: 15,
      step: 0.5,
      placeholder: 'ex. 4',
      required: false,
    },
  ],
  compute: (values) => {
    const iface = String(values.interface ?? 'nasal');
    const flow = typeof values.flow === 'number' ? values.flow : undefined;

    if (iface === 'room-air') {
      return {
        status: 'ok',
        value: 21,
        unit: '%',
        secondaryValues: [{ label: 'Fraction (FiO₂)', value: '0,21' }],
        severity: 'neutral',
        headline: 'Air ambiant — FiO₂ fixe à 21 %',
        interpretation: "Utiliser 0,21 (21 %) pour calculer un rapport PaO₂/FiO₂ en air ambiant.",
        limits: ['FiO₂ réelle constante à 21 % au niveau de la mer.'],
        formulaText: 'Air ambiant : FiO₂ = 21 % (0,21).',
        suggestedToolIds: ['calc-pf-ratio'],
      };
    }

    if (flow === undefined) {
      return {
        status: 'incomplete',
        missingLabels: ["Débit d'O₂ (L/min)"],
      };
    }

    if (iface === 'nasal') {
      if (flow < 0.5 || flow > 6) {
        return {
          status: 'invalid',
          fieldId: 'flow',
          reason:
            'Aux lunettes nasales, la règle d’estimation est valable entre 0,5 et 6 L/min (au-delà, changer d’interface).',
        };
      }
      const estimated = Math.min(44, Math.round(20 + 4 * flow));
      return {
        status: 'ok',
        value: estimated,
        unit: '%',
        secondaryValues: [
          { label: 'Fraction (FiO₂)', value: formatClinicalNumber(estimated / 100, 2) },
        ],
        severity: flow >= 5 ? 'moderate' : 'info',
        headline: `FiO₂ estimée ≈ ${estimated} % sous lunettes (${formatClinicalNumber(flow, 1)} L/min)`,
        interpretation:
          'Estimation indicative : la FiO₂ inspirée réelle diminue fortement en cas de tachypnée ou de respiration buccale.',
        limits: [
          'Très dépendante du débit inspiratoire de pointe du patient (respiration rapide = dilution par l’air ambiant).',
          'À > 4–6 L/min, inconfort nasal marqué : envisager masque simple, MHC ou OHD.',
        ],
        formulaText: 'Approximation classique lunettes : FiO₂ (%) ≈ 20 + (4 × débit en L/min).',
        suggestedToolIds: ['calc-pf-ratio'],
      };
    }

    if (iface === 'simple-mask') {
      if (flow < 5 || flow > 10) {
        return {
          status: 'invalid',
          fieldId: 'flow',
          reason:
            'Masque simple : débit requis entre 5 et 10 L/min (< 5 L/min expose à une réinhalation de CO₂).',
        };
      }
      // Approximation linéaire indicative 40% à 5 L/min -> 60% à 10 L/min
      const estimated = Math.round(40 + ((flow - 5) / 5) * 20);
      return {
        status: 'ok',
        value: estimated,
        unit: '%',
        secondaryValues: [
          { label: 'Fourchette usuelle', value: '40–60 %' },
          { label: 'Fraction', value: formatClinicalNumber(estimated / 100, 2) },
        ],
        severity: 'moderate',
        headline: `FiO₂ estimée ≈ ${estimated} % sous masque simple (${formatClinicalNumber(flow, 1)} L/min)`,
        interpretation:
          'Ordre de grandeur utilisable pour un P/F estimatif au lit du malade, en gardant à l’esprit l’imprécision de l’interface.',
        limits: [
          'Ne jamais descendre sous 5 L/min (risque de réinhalation de CO₂ dans le masque).',
          'FiO₂ variable selon l’étanchéité et la ventilation minute du patient.',
        ],
        formulaText: 'Masque simple (5–10 L/min) : FiO₂ estimée entre 40 % et 60 %.',
        suggestedToolIds: ['calc-pf-ratio'],
      };
    }

    // Masque haute concentration (MHC)
    if (flow < 10 || flow > 15) {
      return {
        status: 'invalid',
        fieldId: 'flow',
        reason:
          'Masque haute concentration : régler entre 10 et 15 L/min pour maintenir le ballon réservoir gonflé.',
      };
    }
    const estimated = flow >= 15 ? 85 : Math.round(70 + ((flow - 10) / 5) * 15);
    return {
      status: 'ok',
      value: estimated,
      unit: '%',
      secondaryValues: [
        { label: 'Fourchette réelle rapportée', value: '60–85 % (rarement > 85 %)' },
        { label: 'Fraction estimée', value: formatClinicalNumber(estimated / 100, 2) },
      ],
      severity: 'high',
      headline: `FiO₂ estimée ≈ ${estimated} % sous MHC (${formatClinicalNumber(flow, 1)} L/min)`,
      interpretation:
        'Un patient nécessitant un MHC présente une hypoxémie sévère : anticiper l’escalade (OHD, VNI, intubation) et réévaluer rapidement.',
      limits: [
        'Même à 15 L/min, la FiO₂ réelle atteint rarement 100 % (fuites autour du masque, débit inspiratoire élevé).',
        'Toujours vérifier que le sac réservoir reste gonflé avant pose et en cours d’utilisation.',
      ],
      formulaText: 'MHC (10–15 L/min, réservoir gonflé) : FiO₂ estimée ≈ 70–85 %.',
      suggestedToolIds: ['calc-pf-ratio'],
    };
  },
};

export const CALC_PF_RATIO: CalculatorBrick = {
  id: 'calc-pf-ratio',
  type: 'calculator',
  module: 'scores',
  category: 'gravite',
  callableInline: true,
  title: 'Rapport PaO₂ / FiO₂ (P/F)',
  shortTitle: 'PaO₂ / FiO₂',
  subtitle: "Quantifie la sévérité d'une hypoxémie et participe à la stratification du SDRA",
  keywords: [
    'pf',
    'p/f',
    'pao2',
    'fio2',
    'sdra',
    'ards',
    'hypoxie',
    'hypoxemie',
    'gds',
    'gaz du sang',
    'berlin',
  ],
  specialties: ['pneumo', 'rea-anesth'],
  contexts: ['urgences', 'rea-bloc'],
  population: 'both',
  isDemoPhase0: true,
  sources: [
    {
      title: 'Acute Respiratory Distress Syndrome: The Berlin Definition',
      organizationOrJournal: 'JAMA (ARDS Definition Task Force)',
      publicationYear: 2012,
      evidenceType: 'recommandation',
      pmidOrDoi: '10.1001/jama.2012.5669',
    },
    {
      title: 'A New Global Definition of Acute Respiratory Distress Syndrome',
      organizationOrJournal: 'Am J Respir Crit Care Med (Matthay et al.)',
      publicationYear: 2024,
      evidenceType: 'recommandation',
      pmidOrDoi: '10.1164/rccm.202303-0558WS',
    },
  ],
  lastVerifiedAt: '2026-12-28',
  fields: [
    {
      kind: 'number',
      id: 'pao2',
      label: 'PaO₂ (gaz du sang artériel)',
      canonicalUnit: 'mmHg',
      selectableUnits: ['mmHg', 'kPa'],
      min: 15,
      max: 650,
      step: 1,
      placeholder: 'ex. 68',
      required: true,
    },
    {
      kind: 'number',
      id: 'fio2',
      label: 'FiO₂ administrée',
      helper: 'En % (21–100) ou en fraction (0,21–1,00)',
      canonicalUnit: 'fraction',
      selectableUnits: ['percent', 'fraction'],
      min: 0.21,
      max: 1.0,
      step: 1,
      placeholder: 'ex. 40',
      required: true,
      helperToolId: 'calc-fio2-estimate',
      helperToolLabel: 'Estimer la FiO₂ (lunettes / MHC)',
    },
  ],
  compute: (values) => {
    const pao2 = values.pao2;
    const fio2 = values.fio2;
    if (typeof pao2 !== 'number' || typeof fio2 !== 'number') {
      return { status: 'incomplete', missingLabels: ['PaO₂', 'FiO₂'] };
    }
    if (fio2 <= 0) {
      return { status: 'invalid', fieldId: 'fio2', reason: 'La FiO₂ doit être strictement positive.' };
    }

    const pf = Math.round(pao2 / fio2);

    if (pf > 400) {
      return {
        status: 'ok',
        value: pf,
        unit: 'mmHg',
        severity: 'low',
        headline: 'Hématose normale (P/F > 400)',
        interpretation:
          'Rapport PaO₂/FiO₂ dans les limites normales (attendu ≈ 400–500 mmHg chez un sujet sain).',
        limits: [
          'Un P/F normal n’élimine pas une hypercapnie, une anémie sévère ni une intoxication au CO.',
        ],
        formulaText: 'P/F = PaO₂ (mmHg) / FiO₂ (fraction 0,21–1,00).',
      };
    }

    if (pf > 300) {
      return {
        status: 'ok',
        value: pf,
        unit: 'mmHg',
        severity: 'info',
        headline: 'Altération légère de l’oxygénation (300 < P/F ≤ 400)',
        interpretation:
          'Trouble de l’hématose modeste, au-dessus du seuil de définition du SDRA (≤ 300 mmHg).',
        limits: [
          'Interpréter avec la clinique, la capnie (PaCO₂) et l’interface utilisée (FiO₂ estimée vs mesurée).',
        ],
        formulaText: 'P/F = PaO₂ (mmHg) / FiO₂ (fraction 0,21–1,00).',
      };
    }

    if (pf > 200) {
      return {
        status: 'ok',
        value: pf,
        unit: 'mmHg',
        severity: 'moderate',
        headline: 'Hypoxémie significative — palier SDRA léger (200 < P/F ≤ 300)',
        interpretation:
          'Échange gazeux altéré. Si critères cliniques et radiologiques de SDRA présents sous PEP ≥ 5 cmH₂O (ou OHD ≥ 30 L/min selon définition globale 2024) : SDRA léger.',
        limits: [
          'Le P/F seul ne pose pas le diagnostic de SDRA (exclure OAP cardiogénique pur, vérifier imagerie bilatérale et délai < 7 j).',
          'Sous lunettes/MHC, la FiO₂ étant estimée, le P/F reste une approximation utile mais imprécise.',
        ],
        formulaText: 'P/F = PaO₂ (mmHg) / FiO₂ (fraction 0,21–1,00).',
      };
    }

    if (pf > 100) {
      return {
        status: 'ok',
        value: pf,
        unit: 'mmHg',
        severity: 'high',
        headline: 'Hypoxémie sévère — palier SDRA modéré (100 < P/F ≤ 200)',
        interpretation:
          'Atteinte respiratoire sévère nécessitant une surveillance rapprochée et une discussion précoce de support ventilatoire / avis réanimation.',
        limits: [
          'La stratification Berlin suppose une PEP/CPAP ≥ 5 cmH₂O.',
          'Toujours corréler aux signes de lutte, à l’épuisement respiratoire et à l’acidose respiratoire.',
        ],
        formulaText: 'P/F = PaO₂ (mmHg) / FiO₂ (fraction 0,21–1,00).',
      };
    }

    return {
      status: 'ok',
      value: pf,
      unit: 'mmHg',
      severity: 'critical',
      headline: 'Hypoxémie critique — palier SDRA sévère (P/F ≤ 100)',
      interpretation:
        'Détresse respiratoire majeure : avis réanimation immédiat, préparation à la sécurisation des voies aériennes / ventilation protectrice selon contexte.',
      limits: [
        'Vérifier la nature bien artérielle du prélèvement (et non veineuse) et la FiO₂ réellement administrée.',
      ],
      formulaText: 'P/F = PaO₂ (mmHg) / FiO₂ (fraction 0,21–1,00).',
    };
  },
};

export const CALC_WELLS_PE: CalculatorBrick = {
  id: 'calc-wells-pe',
  type: 'calculator',
  module: 'scores',
  category: 'probabilite',
  callableInline: true,
  title: 'Score de Wells — Embolie pulmonaire',
  shortTitle: 'Wells EP',
  subtitle: "Probabilité clinique pré-test d'embolie pulmonaire (stratification 2 et 3 niveaux)",
  keywords: [
    'wells',
    'ep',
    'embolie pulmonaire',
    'tvp',
    'd-dimeres',
    'ddimeres',
    'tachycardie',
    'dyspnee',
    'douleur thoracique',
  ],
  specialties: ['cardio', 'pneumo'],
  contexts: ['urgences', 'ambulatoire'],
  population: 'adult',
  isDemoPhase0: true,
  sources: [
    {
      title: 'Derivation of a simple clinical model to categorize patients probability of pulmonary embolism',
      organizationOrJournal: 'Thrombosis and Haemostasis (Wells et al.)',
      publicationYear: 2000,
      evidenceType: 'article-princeps',
      pmidOrDoi: '10744147',
    },
    {
      title: '2019 ESC Guidelines for the diagnosis and management of acute pulmonary embolism',
      organizationOrJournal: 'European Heart Journal (ESC / ERS)',
      publicationYear: 2019,
      evidenceType: 'recommandation',
      pmidOrDoi: '10.1093/eurheartj/ehz405',
    },
  ],
  lastVerifiedAt: '2026-12-28',
  fields: [
    {
      kind: 'boolean',
      id: 'dvtSigns',
      label: 'Signes cliniques de TVP (œdème unilatéral, douleur à la palpation veineuse)',
      pointsBadge: '+3',
    },
    {
      kind: 'boolean',
      id: 'altDiagLessLikely',
      label: 'Diagnostic alternatif moins probable que l’embolie pulmonaire',
      pointsBadge: '+3',
    },
    {
      kind: 'boolean',
      id: 'hrOver100',
      label: 'Fréquence cardiaque > 100 /min',
      pointsBadge: '+1,5',
    },
    {
      kind: 'boolean',
      id: 'immobOrSurgery',
      label: 'Immobilisation ≥ 3 jours ou chirurgie dans les 4 dernières semaines',
      pointsBadge: '+1,5',
    },
    {
      kind: 'boolean',
      id: 'prevDvtPe',
      label: 'Antécédent objectif de TVP ou d’EP',
      pointsBadge: '+1,5',
    },
    {
      kind: 'boolean',
      id: 'hemoptysis',
      label: 'Hémoptysie',
      pointsBadge: '+1',
    },
    {
      kind: 'boolean',
      id: 'malignancy',
      label: 'Cancer actif (traité dans les 6 derniers mois ou soins palliatifs)',
      pointsBadge: '+1',
    },
  ],
  compute: (values) => {
    let score = 0;
    if (values.dvtSigns) score += 3;
    if (values.altDiagLessLikely) score += 3;
    if (values.hrOver100) score += 1.5;
    if (values.immobOrSurgery) score += 1.5;
    if (values.prevDvtPe) score += 1.5;
    if (values.hemoptysis) score += 1;
    if (values.malignancy) score += 1;

    const twoTier = score <= 4 ? 'EP peu probable (≤ 4)' : 'EP probable (> 4)';
    const threeTier =
      score < 2
        ? 'Faible (< 2)'
        : score <= 6
          ? 'Intermédiaire (2–6)'
          : 'Élevée (> 6)';

    if (score < 2) {
      return {
        status: 'ok',
        value: formatClinicalNumber(score, 1),
        unit: 'pts',
        secondaryValues: [
          { label: 'Modèle 2 niveaux', value: twoTier },
          { label: 'Modèle 3 niveaux', value: threeTier },
        ],
        severity: 'low',
        headline: 'Probabilité clinique faible (EP peu probable)',
        interpretation:
          'Vérifier la règle PERC si patient éligible ; sinon dosage des D-dimères haute sensibilité (seuil ajusté à l’âge après 50 ans : âge × 10 ng/mL).',
        limits: [
          'Non applicable en cas d’instabilité hémodynamique / état de choc (algorithme EP à haut risque).',
          'Item « diagnostic alternatif moins probable » subjectif : le score de Genève révisé est entièrement objectif.',
          'Non validé chez la femme enceinte (algorithme YEARS adapté grossesse).',
        ],
        formulaText:
          'Somme pondérée (0 à 12,5 pts). 2 niveaux : ≤ 4 peu probable, > 4 probable. 3 niveaux : < 2 faible, 2–6 modérée, > 6 élevée.',
      };
    }

    if (score <= 4) {
      return {
        status: 'ok',
        value: formatClinicalNumber(score, 1),
        unit: 'pts',
        secondaryValues: [
          { label: 'Modèle 2 niveaux', value: twoTier },
          { label: 'Modèle 3 niveaux', value: threeTier },
        ],
        severity: 'moderate',
        headline: 'EP peu probable (2 niveaux) / Probabilité intermédiaire (3 niveaux)',
        interpretation:
          'Dosage des D-dimères haute sensibilité indiqué (seuil ajusté à l’âge si > 50 ans). Si positifs → angioscanner thoracique (ou scintigraphie V/Q).',
        limits: [
          'En cas de choc ou hypotension persistante : ne pas attendre les D-dimères, imagerie urgente.',
          'Non validé pendant la grossesse.',
        ],
        formulaText:
          'Somme pondérée (0 à 12,5 pts). 2 niveaux : ≤ 4 peu probable, > 4 probable. 3 niveaux : < 2 faible, 2–6 modérée, > 6 élevée.',
      };
    }

    return {
      status: 'ok',
      value: formatClinicalNumber(score, 1),
      unit: 'pts',
      secondaryValues: [
        { label: 'Modèle 2 niveaux', value: twoTier },
        { label: 'Modèle 3 niveaux', value: threeTier },
      ],
      severity: score > 6 ? 'critical' : 'high',
      headline:
        score > 6
          ? 'Probabilité clinique élevée (> 6) — Imagerie directe'
          : 'EP probable (> 4) — Imagerie diagnostique directe',
      interpretation:
        'Les D-dimères ne permettent PAS d’exclure le diagnostic : réaliser directement un angioscanner thoracique (et discuter anticoagulation probabiliste en l’absence de contre-indication si délai).',
      limits: [
        'Si instabilité hémodynamique : ETT au lit du malade si angioscanner non immédiatement réalisable (ESC 2019).',
      ],
      formulaText:
        'Somme pondérée (0 à 12,5 pts). > 4 pts (2 niveaux) ou > 6 pts (3 niveaux) : indication directe à l’imagerie.',
    };
  },
};

export const CALC_QTC: CalculatorBrick = {
  id: 'calc-qtc',
  type: 'calculator',
  module: 'ecg',
  category: 'formule',
  callableInline: true,
  title: 'Calculateur QTc (Fridericia & Bazett)',
  shortTitle: 'QTc',
  subtitle: 'Correction de l’intervalle QT selon la fréquence cardiaque (Fridericia privilégié si FC extrême)',
  keywords: [
    'qtc',
    'qt',
    'bazett',
    'fridericia',
    'framingham',
    'ecg',
    'torsade',
    'allongement qt',
    'frachi',
  ],
  specialties: ['cardio', 'rea-anesth'],
  contexts: ['urgences', 'ambulatoire', 'rea-bloc'],
  population: 'both',
  isDemoPhase0: true,
  sources: [
    {
      title: 'AHA/ACCF/HRS Recommendations for the Standardization and Interpretation of the Electrocardiogram (Part IV)',
      organizationOrJournal: 'Journal of the American College of Cardiology (AHA/ACCF/HRS)',
      publicationYear: 2009,
      evidenceType: 'recommandation',
      pmidOrDoi: '10.1016/j.jacc.2008.12.016',
    },
    {
      title: 'Which QTc formula is best? Comparison of Bazett, Fridericia, Framingham and Hodges',
      organizationOrJournal: 'Journal of the American Heart Association (Vandenberk et al.)',
      publicationYear: 2016,
      evidenceType: 'cohorte',
      pmidOrDoi: '10.1161/JAHA.116.003264',
    },
  ],
  lastVerifiedAt: '2026-12-28',
  fields: [
    {
      kind: 'number',
      id: 'qt',
      label: 'QT mesuré (manuellement, méthode de la tangente)',
      helper: 'Mesurer en DII ou V5-V6 (1 petit carreau = 40 ms à 25 mm/s)',
      canonicalUnit: 'ms',
      selectableUnits: ['ms', 's'],
      min: 200,
      max: 800,
      step: 10,
      placeholder: 'ex. 400',
      required: true,
    },
    {
      kind: 'number',
      id: 'hr',
      label: 'Fréquence cardiaque',
      canonicalUnit: 'bpm',
      selectableUnits: ['bpm'],
      min: 25,
      max: 250,
      step: 1,
      placeholder: 'ex. 75',
      required: true,
    },
    {
      kind: 'select',
      id: 'sex',
      label: 'Seuil de référence',
      defaultValue: 'male',
      options: [
        { value: 'male', label: 'Homme', badge: '< 450 ms' },
        { value: 'female', label: 'Femme', badge: '< 460 ms' },
      ],
    },
  ],
  compute: (values) => {
    const qtMs = values.qt;
    const hr = values.hr;
    const sex = String(values.sex ?? 'male');

    if (typeof qtMs !== 'number' || typeof hr !== 'number') {
      return { status: 'incomplete', missingLabels: ['QT mesuré', 'Fréquence cardiaque'] };
    }

    const rrSec = 60 / hr;
    const bazett = Math.round(qtMs / Math.sqrt(rrSec));
    const fridericia = Math.round(qtMs / Math.cbrt(rrSec));
    const framingham = Math.round(qtMs + 154 * (1 - rrSec));
    const hodges = Math.round(qtMs + 1.75 * (hr - 60));

    // Fridericia est plus fiable quand FC < 60 ou > 100 /min (Bazett sur/sous-corrige)
    const extremeHr = hr < 60 || hr > 100;
    const primary = extremeHr ? fridericia : bazett;
    const primaryName = extremeHr ? 'Fridericia' : 'Bazett';
    const upperNormal = sex === 'female' ? 460 : 450;

    let severity: 'low' | 'moderate' | 'high' | 'critical' = 'low';
    let headline = `QTc (${primaryName}) normal (${primary} ms)`;
    let interpretation = `Dans la norme (< ${upperNormal} ms).${
      extremeHr
        ? ' Fridericia retenu en priorité car la FC est hors de la plage 60–100 /min (Bazett surestime en tachycardie et sous-estime en bradycardie).'
        : ''
    }`;

    if (primary >= 500) {
      severity = 'critical';
      headline = `QTc très allongé ≥ 500 ms (${primary} ms — risque de torsades de pointes)`;
      interpretation =
        'Seuil à haut risque rythmique : vérifier immédiatement kaliémie, magnésémie, calcémie, revoir les médicaments allongeant le QT et monitorer par scope.';
    } else if (primary > upperNormal) {
      severity = 'high';
      headline = `QTc allongé (${primary} ms > ${upperNormal} ms)`;
      interpretation =
        'Rechercher une cause réversible (hypokaliémie, hypomagnésémie, hypocalcémie, médicaments allongeant le QT, ischémie, bradycardie).';
    } else if (primary < 340) {
      severity = 'moderate';
      headline = `QTc court (${primary} ms < 340 ms)`;
      interpretation =
        'Vérifier la mesure manuelle ; peut évoquer une hypercalcémie, une hyperkaliémie, une imprégnation digitalique ou un syndrome du QT court.';
    }

    return {
      status: 'ok',
      value: primary,
      unit: 'ms',
      secondaryValues: [
        { label: 'Fridericia (QT / ∛RR)', value: `${fridericia} ms` },
        { label: 'Bazett (QT / √RR)', value: `${bazett} ms` },
        { label: 'Framingham', value: `${framingham} ms` },
        { label: 'Hodges', value: `${hodges} ms` },
        { label: 'Intervalle RR', value: `${Math.round(rrSec * 1000)} ms` },
      ],
      severity,
      headline,
      interpretation,
      limits: [
        'En cas de QRS large (≥ 120 ms, bloc de branche ou rythme électro-entraîné), le QT est artificiellement allongé : envisager la correction de Bogossian ou la mesure du JT.',
        'En fibrillation atriale, moyenner sur plusieurs complexes ou utiliser le RR précédent.',
      ],
      formulaText:
        'RR (s) = 60 / FC. Fridericia = QT / RR^(1/3) ; Bazett = QT / √RR ; Framingham = QT + 154 × (1 − RR).',
    };
  },
};

export const CALC_ECG_AXIS: CalculatorBrick = {
  id: 'calc-ecg-axis',
  type: 'calculator',
  module: 'ecg',
  category: 'decision',
  callableInline: true,
  title: 'Axe électrique ECG (DI / aVF ± DII)',
  shortTitle: 'Axe ECG',
  subtitle: 'Détermination rapide du quadrant axial frontal des QRS à partir de DI, aVF et DII',
  keywords: [
    'axe',
    'axe electrique',
    'd1',
    'di',
    'avf',
    'd2',
    'dii',
    'deviation axiale',
    'dag',
    'dad',
    'ecg',
    'frachi',
    'hbag',
    'hbpg',
  ],
  specialties: ['cardio', 'rea-anesth'],
  contexts: ['urgences', 'ambulatoire', 'rea-bloc'],
  population: 'both',
  isDemoPhase0: true,
  sources: [
    {
      title: 'AHA/ACCF/HRS Recommendations for the Standardization and Interpretation of the Electrocardiogram (Part I & III)',
      organizationOrJournal: 'Journal of the American College of Cardiology (AHA/ACCF/HRS)',
      publicationYear: 2009,
      evidenceType: 'recommandation',
      pmidOrDoi: '10.1016/j.jacc.2008.12.013',
    },
  ],
  lastVerifiedAt: '2026-12-28',
  fields: [
    {
      kind: 'select',
      id: 'd1',
      label: 'Polarité nette du QRS en DI (D1)',
      helper: 'Comparer l’amplitude de l’onde R vs la somme Q + S',
      defaultValue: 'positive',
      options: [
        { value: 'positive', label: 'Positif (R > S)', badge: '+' },
        { value: 'equiphasic', label: 'Équiphasique (R ≈ S)', badge: '±' },
        { value: 'negative', label: 'Négatif (S > R)', badge: '−' },
      ],
    },
    {
      kind: 'select',
      id: 'avf',
      label: 'Polarité nette du QRS en aVF',
      helper: 'Comparer l’amplitude de l’onde R vs la somme Q + S',
      defaultValue: 'positive',
      options: [
        { value: 'positive', label: 'Positif (R > S)', badge: '+' },
        { value: 'equiphasic', label: 'Équiphasique (R ≈ S)', badge: '±' },
        { value: 'negative', label: 'Négatif (S > R)', badge: '−' },
      ],
    },
    {
      kind: 'select',
      id: 'd2',
      label: 'Polarité nette du QRS en DII (D2)',
      helper: 'Utile pour départager 0° à -30° (normal) vs déviation axiale gauche (< -30°)',
      defaultValue: 'unknown',
      options: [
        { value: 'unknown', label: 'Non renseigné', badge: '?' },
        { value: 'positive', label: 'Positif (R > S)', badge: '+' },
        { value: 'negative', label: 'Négatif (S > R)', badge: '−' },
      ],
    },
  ],
  compute: (values) => {
    const d1 = String(values.d1 ?? 'positive');
    const avf = String(values.avf ?? 'positive');
    const d2 = String(values.d2 ?? 'unknown');

    const limits = [
      'En cas de déviation axiale droite ou d’axe extrême, vérifier d’abord le bon placement des électrodes (inversion bras droit / bras gauche).',
      'Chez le nouveau-né et le nourrisson, une déviation axiale droite est physiologique.',
      'L’axe seul n’établit pas un diagnostic : corréler à la morphologie QRS, à la clinique et aux ECG antérieurs.',
    ];
    const formulaText =
      'Quadrants frontaux : DI+ / aVF+ = 0° à +90° ; DI+ / aVF− = 0° à -90° (DII+ → 0° à -30°, DII− → < -30°) ; DI− / aVF+ = +90° à +180° ; DI− / aVF− = -90° à -180°.';

    // Cas équiphasiques (lignes frontières)
    if (d1 === 'equiphasic' && avf === 'equiphasic') {
      return {
        status: 'ok',
        value: 'Indéterminé',
        severity: 'info',
        headline: 'Axe indéterminé (DI et aVF équiphasiques)',
        interpretation:
          'L’axe est perpendiculaire au plan frontal (aspect S1S2S3) ou résulte d’une annulation des forces : vérifier les électrodes et le reste du tracé.',
        limits,
        formulaText,
      };
    }

    if (d1 === 'equiphasic' && avf === 'positive') {
      return {
        status: 'ok',
        value: '+90°',
        severity: 'low',
        headline: 'Axe vertical limite droite (≈ +90°)',
        interpretation:
          'Limite supérieure de la normale chez l’adulte jeune/longiligne. Si apparition nouvelle, surveiller un début de surcharge droite.',
        limits,
        formulaText,
      };
    }

    if (d1 === 'equiphasic' && avf === 'negative') {
      return {
        status: 'ok',
        value: '-90°',
        severity: 'high',
        headline: 'Déviation axiale gauche sévère / frontière extrême (≈ -90°)',
        interpretation:
          'Évoquer un hémibloc antérieur gauche marqué, une séquelle d’infarctus inférieur, un trouble ionique ou un rythme ectopique.',
        limits,
        formulaText,
      };
    }

    if (d1 === 'positive' && avf === 'equiphasic') {
      return {
        status: 'ok',
        value: '0°',
        severity: 'low',
        headline: 'Axe horizontal normal (≈ 0°)',
        interpretation: 'Dans la plage normale de l’adulte (-30° à +90°).',
        limits,
        formulaText,
      };
    }

    if (d1 === 'negative' && avf === 'equiphasic') {
      return {
        status: 'ok',
        value: '±180°',
        severity: 'high',
        headline: 'Déviation axiale droite marquée / limite extrême (≈ ±180°)',
        interpretation:
          'Éliminer d’abord une inversion d’électrodes, puis rechercher une surcharge VD sévère, un HBPG ou un rythme ventriculaire si QRS larges.',
        limits,
        formulaText,
      };
    }

    // 4 quadrants principaux
    if (d1 === 'positive' && avf === 'positive') {
      return {
        status: 'ok',
        value: '0° à +90°',
        severity: 'low',
        headline: 'Axe normal',
        interpretation: 'Orientation frontale physiologique des QRS chez l’adulte.',
        limits,
        formulaText,
      };
    }

    if (d1 === 'positive' && avf === 'negative') {
      if (d2 === 'positive') {
        return {
          status: 'ok',
          value: '0° à -30°',
          severity: 'low',
          headline: 'Axe normal gauche (physiologique)',
          interpretation:
            'DII positif confirme un axe compris entre 0° et -30°, encore dans la norme (fréquent chez le sujet âgé ou bréviligne).',
          limits,
          formulaText,
        };
      }
      if (d2 === 'negative') {
        return {
          status: 'ok',
          value: '-30° à -90°',
          severity: 'moderate',
          headline: 'Déviation axiale gauche (DAG < -30°)',
          interpretation:
            'Causes principales : hémibloc antérieur gauche (HBAG : qR en DI/aVL, rS en DII/DIII/aVF), HVG, séquelle d’infarctus inférieur ou bloc de branche gauche.',
          limits,
          formulaText,
        };
      }
      return {
        status: 'ok',
        value: '0° à -90°',
        severity: 'info',
        headline: 'Zone charnière gauche — renseigner DII pour trancher',
        interpretation:
          'DI positif et aVF négatif ne suffisent pas seuls : si DII est positif → axe normal (0° à -30°) ; si DII est négatif → déviation axiale gauche (< -30°).',
        limits,
        formulaText,
      };
    }

    if (d1 === 'negative' && avf === 'positive') {
      return {
        status: 'ok',
        value: '+90° à +180°',
        severity: 'high',
        headline: 'Déviation axiale droite (DAD)',
        interpretation:
          'Vérifier en priorité une inversion d’électrodes bras droit / bras gauche (onde P négative en DI). Sinon : surcharge VD / embolie pulmonaire, HVD, BPCO sévère, hémibloc postérieur gauche (diagnostic d’élimination) ou physiologique chez le nourrisson.',
        limits,
        formulaText,
      };
    }

    // DI- / aVF-
    return {
      status: 'ok',
      value: '-90° à -180°',
      severity: 'critical',
      headline: 'Axe extrême (« No man’s land »)',
      interpretation:
        'Alerte majeure : sur une tachycardie à QRS larges, fort argument en faveur d’une tachycardie ventriculaire (TV). Sinon vérifier inversion d’électrodes, hyperkaliémie sévère, rythme électro-entraîné ou dextrocardie.',
      limits,
      formulaText,
    };
  },
};

export const ALL_CALCULATORS: CalculatorBrick[] = [
  CALC_PF_RATIO,
  CALC_FIO2_ESTIMATE,
  CALC_WELLS_PE,
  CALC_QTC,
  CALC_ECG_AXIS,
  ...IONS_CALCULATORS,
  ...PNEUMO_MG_CALCULATORS,
  ...URGENCES_REA_CALCULATORS,
  ...PHARMA_CARDIO_CALCULATORS,
  ...MG_CARDIO_CALCULATORS,
  ...RHUMATO_CALCULATORS,
];

export {
  IONS_CALCULATORS,
  PNEUMO_MG_CALCULATORS,
  URGENCES_REA_CALCULATORS,
  MG_CARDIO_CALCULATORS,
};
