import type {
  EcgCoronaryTerritory,
  EcgMeasurementGuide,
  EcgPatternGuide,
  EcgStemiEquivalent,
  EvidenceSource,
  FrachiStep,
} from '../../core/types/knowledge';

/**
 * Moteur 4 — Contenu témoin ECG Phase 0 :
 * 1) Mesures objectives ("comment mesurer" + normes adulte/pédiatrie)
 * 2) Parcours systématique FRACHI (F-R-A-C-H-I) en nœuds fractals
 */

export const ECG_SOURCES: EvidenceSource[] = [
  {
    title: 'AHA/ACCF/HRS Recommendations for the Standardization and Interpretation of the Electrocardiogram',
    organizationOrJournal: 'Journal of the American College of Cardiology (AHA/ACCF/HRS)',
    publicationYear: 2009,
    evidenceType: 'recommandation',
    pmidOrDoi: '10.1016/j.jacc.2008.12.016',
  },
  {
    title: '2023 ESC Guidelines for the management of acute coronary syndromes',
    organizationOrJournal: 'European Heart Journal (ESC)',
    publicationYear: 2023,
    evidenceType: 'recommandation',
    pmidOrDoi: '10.1093/eurheartj/ehad191',
  },
  {
    title: 'European Resuscitation Council Guidelines 2021: Cardiac arrest in special circumstances',
    organizationOrJournal: 'Resuscitation (ERC)',
    publicationYear: 2021,
    evidenceType: 'recommandation',
    pmidOrDoi: '10.1016/j.resuscitation.2021.02.011',
  },
  {
    title: 'Characteristic electrocardiographic pattern indicating a critical stenosis high in left anterior descending coronary artery (Wellens syndrome)',
    organizationOrJournal: 'American Heart Journal (de Zwaan C, Bär FWHM, Wellens HJJ)',
    publicationYear: 1982,
    evidenceType: 'article-princeps',
  },
  {
    title: 'A new ECG sign of proximal LAD occlusion (de Winter pattern)',
    organizationOrJournal: 'New England Journal of Medicine (de Winter RJ et al.)',
    publicationYear: 2008,
    evidenceType: 'article-princeps',
  },
  {
    title: 'Diagnosis of ST-elevation myocardial infarction in the presence of left bundle branch block using the ST-elevation to S-wave ratio in a modified Sgarbossa rule',
    organizationOrJournal: 'Annals of Emergency Medicine (Smith SW et al.)',
    publicationYear: 2012,
    evidenceType: 'cohorte',
  },
];

export const ECG_MEASUREMENTS: EcgMeasurementGuide[] = [
  {
    id: 'ecg-hr',
    symbol: 'FC / RR',
    title: 'Fréquence cardiaque & Intervalle RR',
    howToMeasure:
      'À 25 mm/s (1 grand carreau = 200 ms, 1 petit = 40 ms) : si rythme régulier, FC ≈ 300 / nombre de grands carreaux entre 2 pics R. Si irrégulier, compter le nombre de complexes sur 10 s (tracé complet standard) × 6.',
    adultNorm: '60 – 100 /min (RR : 600 – 1000 ms)',
    pediatricNorm: 'Nouveau-né 110–160 · 1–3 ans 95–140 · 5–10 ans 75–115 · Ado 60–100 /min',
    redFlags: ['FC < 40 /min symptomatique', 'FC > 150 /min à QRS larges ou mal tolérée'],
  },
  {
    id: 'ecg-pr',
    symbol: 'PR',
    title: 'Intervalle PR',
    howToMeasure:
      'Du tout début de l’onde P jusqu’au tout début du complexe QRS (onde Q ou R), mesuré dans la dérivation où il est le plus net (souvent DII).',
    adultNorm: '120 – 200 ms (3 à 5 petits carreaux)',
    pediatricNorm: 'Plus court chez l’enfant : 90 – 160 ms selon l’âge',
    redFlags: ['PR > 200 ms (BAV 1) ou dissociation AV (BAV 3)', 'PR < 120 ms + onde delta (WPW)'],
  },
  {
    id: 'ecg-qrs',
    symbol: 'QRS',
    title: 'Durée du complexe QRS',
    howToMeasure:
      'Du début de l’onde Q (ou R si pas de Q) jusqu’à la fin de l’onde S (point J), mesuré dans la dérivation la plus large.',
    adultNorm: '< 120 ms (< 3 petits carreaux, idéalement ≤ 100 ms)',
    pediatricNorm: 'Plus fin : < 80 ms (nourrisson) à < 100 ms (enfant)',
    redFlags: ['QRS ≥ 120 ms avec tachycardie (TV ?)', 'Élargissement aigu + ondes T amples (hyperkaliémie / effet stabilisant de membrane !)'],
  },
  {
    id: 'ecg-qt',
    symbol: 'QT / QTc',
    title: 'Intervalle QT & QTc',
    howToMeasure:
      'Du début du QRS jusqu’à la fin de l’onde T (méthode de la tangente sur la pente descendante de T, en DII ou V5-V6 ; ne pas inclure une onde U séparée). Toujours corriger à la FC.',
    adultNorm: 'QTc < 450 ms (H) · < 460 ms (F) · Seuil critique ≥ 500 ms',
    pediatricNorm: 'QTc < 450 ms (légèrement plus long possible dans les premiers jours de vie)',
    redFlags: ['QTc ≥ 500 ms : haut risque de torsades de pointes'],
    invokeToolId: 'calc-qtc',
  },
  {
    id: 'ecg-axis',
    symbol: 'Axe',
    title: 'Axe électrique frontal des QRS',
    howToMeasure:
      'Méthode rapide DI + aVF : DI positif et aVF positif → axe normal (0° à +90°). DI positif / aVF négatif → regarder DII (si DII positif : normal jusqu’à -30° ; si DII négatif : déviation axiale gauche).',
    adultNorm: '-30° à +90°',
    pediatricNorm: 'Déviation axiale droite physiologique chez le nouveau-né et le nourrisson (prépondérance VD)',
    redFlags: ['Déviation axiale droite nouvelle (EP, cœur pulmonaire, inversion d’électrodes)'],
    invokeToolId: 'calc-ecg-axis',
  },
];

export const FRACHI_STEPS: FrachiStep[] = [
  {
    letter: 'F',
    title: 'Fréquence',
    coreQuestion: 'Bradycardie (< 50–60), normale (60–100) ou tachycardie (> 100 /min) ?',
    nodes: [
      {
        id: 'frachi-f-1',
        title: 'Vérifier l’étalonnage avant de conclure',
        summary: 'Standard : 25 mm/s et 10 mm/mV (sinon toutes les mesures de durée/amplitude sont fausses).',
      },
      {
        id: 'frachi-f-tol',
        title: 'Signes de mauvaise tolérance potentiels (tachycardie OU bradycardie)',
        badge: 'Priorité absolue',
        severity: 'critical',
        summary: 'Toujours évaluer la tolérance clinique AVANT de disséquer le tracé : tout signe grave = prise en charge immédiate (ERC 2021).',
        details: [
          'Choc / hypotension (PAS < 90 mmHg, marbrures, TRC allongé).',
          'Syncope, lipothymie, confusion ou altération de conscience.',
          'Douleur thoracique ischémique (angor, sus/sous-ST).',
          'Insuffisance cardiaque aiguë / OAP (dyspnée, crépitants, désaturation).',
        ],
      },
      {
        id: 'frachi-f-brady',
        title: 'Si bradycardie (< 50–60 /min)',
        summary: 'Chercher d’abord un BAV 2 Mobitz II / BAV 3, une hyperkaliémie, un surdosage βB/ICa/digoxine, une hypothermie ou une ischémie inférieure.',
        linkToId: 'sheet-brash',
      },
      {
        id: 'frachi-f-2',
        title: 'Si tachycardie > 100 /min',
        summary: 'Ouvrir la démarche Point d’appel Tachycardie.',
        linkToId: 'sheet-tachycardie',
      },
    ],
  },
  {
    letter: 'R',
    title: 'Rythme',
    coreQuestion: 'Régulier ou irrégulier ? Sinusal (P devant chaque QRS ET QRS précédé d’une P) ?',
    nodes: [
      {
        id: 'frachi-r-1',
        title: 'Critères de rythme sinusal (double verrou)',
        summary: 'Chaque onde P est suivie d’un QRS ET chaque QRS est précédé d’une onde P ; axe normal (positive en DI, DII, aVF ; négative en aVR), PR constant.',
      },
      {
        id: 'frachi-r-flutter',
        title: 'Flutter atrial vs Fibrillation atriale (FA)',
        details: [
          'Flutter atrial typique : oreillettes à ~300/min en aspect de « toit d’usine » / dents de scie (ondes F, bien visibles en DII/DIII/aVF). Conduction AV habituellement en sous-multiples : 2:1 (≈ 150/min), 3:1 (≈ 100/min), 4:1 (≈ 75/min) — ou variable !',
          'Piège : toute tachycardie régulière à ~150/min = flutter 2:1 jusqu’à preuve du contraire (manœuvres vagales / adénosine démasquent les ondes F).',
          'FA : rythme irrégulièrement irrégulier, AUCUNE onde P organisée (trémulation anarchique de la ligne de base).',
        ],
      },
    ],
  },
  {
    letter: 'A',
    title: 'Axe',
    coreQuestion: 'L’axe des QRS est-il entre -30° et +90° ?',
    invokeToolIds: ['calc-ecg-axis'],
    nodes: [
      {
        id: 'frachi-a-1',
        title: 'Déviation axiale gauche (< -30°)',
        summary: 'Hémibloc antérieur gauche (HBAG), HVG, séquelle d’infarctus inférieur.',
      },
      {
        id: 'frachi-a-2',
        title: 'Déviation axiale droite (> +90°)',
        summary: 'Penser d’abord à une inversion des électrodes bras D/G, puis surcharge VD (EP, BPCO), HVD, hémibloc postérieur gauche.',
      },
    ],
  },
  {
    letter: 'C',
    title: 'Conduction',
    coreQuestion: 'PR normal ? QRS fins (< 120 ms) ? QTc normal ? (Guide pragmatique BAV / Blocs / Hémiblocs)',
    invokeToolIds: ['calc-qtc'],
    nodes: [
      {
        id: 'frachi-c-bav',
        title: '1. BAV (Auriculo-ventriculaires) — regarder le couple P / QRS en DII',
        details: [
          'BAV 1 : PR > 200 ms (> 5 petits carreaux) CONSTANT, chaque onde P conduit (bénin isolé).',
          'BAV 2 Mobitz I (Wenckebach) : le PR s’allonge progressivement puis une onde P n’est pas suivie de QRS (bloc nodal, souvent bénin).',
          'BAV 2 Mobitz II : PR CONSTANT puis une onde P est brutalement bloquée (bloc sous-hisien GRAVE → risque d’asystolie !).',
          'BAV 3 (complet) : dissociation totale entre ondes P (régulières) et QRS (échappement lent régulier, jonctionnel fin ou ventriculaire large) → URGENCE.',
        ],
      },
      {
        id: 'frachi-c-bb',
        title: '2. Blocs de branche complets (QRS ≥ 120 ms = ≥ 3 petits carreaux)',
        children: [
          {
            id: 'frachi-c-bbd',
            title: 'BBD (Bloc de branche droit) — penser « V1 en M »',
            summary: 'QRS ≥ 120 ms + aspect rSR’ (« oreilles de lapin » / M) en V1–V2 + grande onde S large et empâtée en V6 et DI.',
            details: [
              'Incomplet si même morphologie mais QRS < 120 ms (souvent variante normale).',
              'Un BBD nouveau + dyspnée/hypotension doit faire évoquer une surcharge VD aiguë (EP !).',
            ],
          },
          {
            id: 'frachi-c-bbg',
            title: 'BBG (Bloc de branche gauche) — penser « V1 en W, V6 en M »',
            severity: 'warning',
            summary: 'QRS ≥ 120 ms + aspect QS ou rS profond/large en V1 + grande onde R large crochetée en V5–V6/DI/aVL (sans onde Q !).',
            details: [
              'Toujours pathologique : rechercher cardiopathie sous-jacente (ischémie, HVG, cardiomyopathie).',
              'Si douleur thoracique : appliquer immédiatement les critères de Smith modifiés (onglet Territoires / lettre I) !',
            ],
          },
        ],
      },
      {
        id: 'frachi-c-hb',
        title: '3. Hémiblocs (QRS fins ou < 120 ms, c’est l’AXE qui trahit !)',
        children: [
          {
            id: 'frachi-c-hbag',
            title: 'HBAG (Hémibloc antérieur gauche — le plus fréquent)',
            summary: 'Axe hypergauche (< -45° : DI positif, DII et aVF très négatifs) + petit qR en DI/aVL + rS profond en DII/DIII/aVF.',
          },
          {
            id: 'frachi-c-hbpg',
            title: 'HBPG (Hémibloc postérieur gauche — rare, diagnostic d’exclusion)',
            summary: 'Axe hyperdroit (> +110° : DI négatif, DII/aVF très positifs) + rS en DI/aVL + qR en DII/DIII/aVF — uniquement après avoir écarté HVD, EP, BPCO et inversion d’électrodes !',
          },
        ],
      },
      {
        id: 'frachi-c-qt',
        title: '4. Mesurer et corriger le QT (QTc)',
        summary: 'Alerte rouge si QTc ≥ 500 ms.',
        invokeToolIds: ['calc-qtc'],
      },
    ],
  },
  {
    letter: 'H',
    title: 'Hypertrophie',
    coreQuestion: 'Critères d’hypertrophie ventriculaire (HVG/HVD) ou atriale ?',
    nodes: [
      {
        id: 'frachi-h-sokolow',
        title: 'Indice de Sokolow-Lyon (HVG)',
        badge: 'Classique',
        summary: 'S (V1) + R (V5 ou V6) ≥ 35 mm (3,5 mV).',
        details: [
          'Spécifique mais peu sensible ; faux positifs fréquents chez le sujet jeune/mince.',
          'Rechercher une surcharge systolique associée (sous-décalage ST + onde T négative asymétrique en V5-V6, DI, aVL).',
        ],
      },
      {
        id: 'frachi-h-cornell',
        title: 'Indice de Cornell (HVG)',
        summary: 'R (aVL) + S (V3) > 28 mm chez l’homme, > 20 mm chez la femme.',
      },
      {
        id: 'frachi-h-hvd',
        title: 'Hypertrophie ventriculaire droite (HVD)',
        summary: 'R/S > 1 en V1, déviation axiale droite, ondes T négatives en V1-V3.',
      },
    ],
  },
  {
    letter: 'I',
    title: 'Ischémie (et pièges vitaux)',
    coreQuestion: 'Sus-décalage ST ? Miroir ? Ondes T hyperaiguës ou inversées ? Ondes Q ?',
    nodes: [
      {
        id: 'frachi-i-stemi',
        title: 'Critères de sus-décalage ST significatif (ESC 2023)',
        badge: "Can't miss",
        severity: 'critical',
        summary: 'Sus-décalage au point J dans ≥ 2 dérivations contiguës.',
        details: [
          '≥ 1 mm (0,1 mV) dans toutes les dérivations sauf V2-V3.',
          'En V2-V3 : ≥ 2 mm chez l’homme ≥ 40 ans, ≥ 2,5 mm chez l’homme < 40 ans, ≥ 1,5 mm chez la femme.',
          'Toujours chercher le miroir (sous-décalage dans le territoire opposé) et faire V7-V8-V9 / V3R-V4R si SCA inférieur.',
        ],
      },
      {
        id: 'frachi-i-pieges',
        title: 'Équivalents / Pièges à ne pas rater',
        severity: 'warning',
        summary: 'Sgarbossa modifié (sur BBG), syndrome de Wellens, ondes de de Winter, sus-décalage aVR + sous-décalage diffus, hyperkaliémie.',
      },
    ],
  },
];

export const ECG_PATTERNS: EcgPatternGuide[] = [
  {
    id: 'ecg-pat-hyperk',
    title: 'Hyperkaliémie (cascade de gravité)',
    category: 'electrolytes',
    badge: 'Urgence vitale',
    summary:
      'Progression électrique classiquement séquentielle : un élargissement des QRS signe déjà un stade PRÉ-TERMINAL !',
    stages: [
      {
        stage: 'Palier 1 · ≈ 5,5 – 6,5 mmol/L',
        severity: 'info',
        signs: 'Ondes T amples, pointues, symétriques, à base étroite (« en tente »), surtout en précordiales (V2–V4).',
        actionHint: 'Confirmer K⁺, scope continu, arrêter les apports / hyperkaliémiants.',
      },
      {
        stage: 'Palier 2 · ≈ 6,5 – 7,5 mmol/L',
        severity: 'warning',
        signs: 'Allongement du PR, aplatissement puis disparition de l’onde P (paralysie atriale), bradycardie ou BAV.',
        actionHint: 'Cardioprotection + insuline-glucose / β2-mimétiques sans attendre.',
      },
      {
        stage: 'Palier 3 · ≈ 7,5 – 8,5 mmol/L (PRÉ-TERMINAL)',
        severity: 'critical',
        signs: 'Élargissement progressif des QRS (aspect de bloc atypique ou pseudo-BBG/BBD) — les signes antérieurs auraient déjà dû alerter !',
        actionHint: 'CALCIUM IV IMMÉDIAT (gluconate ou chlorure) dans la minute, sans attendre la biologie !',
      },
      {
        stage: 'Palier 4 · > 8,5 – 9 mmol/L (ACR imminent)',
        severity: 'critical',
        signs: 'Aspect sinusoïdal (fusion QRS + onde T) → fibrillation ventriculaire ou asystolie.',
        actionHint: 'Chariot d’urgence au pied du lit, calcium IV répété, bicarbonates si acidose, dialyse en urgence.',
      },
    ],
    pearls: [
      'Piège mortel : les stades ne sont pas toujours linéaires et peuvent sauter une étape.',
      'Un ECG normal n’élimine JAMAIS une hyperkaliémie biologique sévère ; à l’inverse, tout QRS élargi avec contexte compatible impose le calcium IV immédiat.',
    ],
    linkToIds: ['bio-k'],
  },
  {
    id: 'ecg-pat-hypok',
    title: 'Hypokaliémie',
    category: 'electrolytes',
    badge: 'Torsades',
    summary:
      'Aplatissement des ondes T, onde U proéminente et pseudo-allongement du QT exposant aux torsades de pointes.',
    stages: [
      {
        stage: 'Début · ≈ 2,8 – 3,4 mmol/L',
        severity: 'info',
        signs: 'Diminution d’amplitude puis aplatissement ou inversion des ondes T, sous-décalage ST discret.',
      },
      {
        stage: 'Modérée à sévère · < 2,8 mmol/L',
        severity: 'warning',
        signs: 'Apparition d’une onde U proéminente (surtout V2–V3), allongement apparent du QT (en réalité intervalle QU).',
        actionHint: 'Recharger K⁺ sur scope et vérifier systématiquement la magnésémie.',
      },
      {
        stage: 'Critique',
        severity: 'critical',
        signs: 'ESV fréquentes (phénomène R/T), salves de TV polymorphe / torsades de pointes, FV.',
        actionHint: 'KCl IV contrôlé + sulfate de magnésium IV immédiat si torsades.',
      },
    ],
    pearls: [
      'Toujours doser et corriger le magnésium : une hypomagnésémie entretient l’hypokaliémie et favorise les torsades.',
    ],
    invokeToolIds: ['calc-qtc'],
    linkToIds: ['bio-k'],
  },
  {
    id: 'ecg-pat-hyperca',
    title: 'Hypercalcémie',
    category: 'electrolytes',
    badge: 'QTc court',
    summary: 'Accélération de la repolarisation ventriculaire avec raccourcissement du segment ST et du QTc.',
    stages: [
      {
        stage: 'Typique',
        severity: 'warning',
        signs: 'QTc court (par raccourcissement du segment ST ; onde T parfois accolée directement au QRS).',
        actionHint: 'Vérifier calcium ionisé, hydratation NaCl 0,9 %.',
      },
      {
        stage: 'Sévère (≥ 3,5 mmol/L)',
        severity: 'critical',
        signs: 'Allongement du PR / QRS, onde J d’Osborn possible, bradycardie ou troubles du rythme ventriculaires.',
      },
    ],
    pearls: [
      'Devant un QTc court mesuré automatiquement, toujours vérifier manuellement et doser calcémie/kaliémie (et penser aux digitaliques).',
    ],
    invokeToolIds: ['calc-qtc', 'calc-ca-corrected'],
  },
  {
    id: 'ecg-pat-hypoca',
    title: 'Hypocalcémie',
    category: 'electrolytes',
    badge: 'QTc long',
    summary: 'Allongement franc du segment ST isoélectrique et du QTc avec onde T souvent morphologiquement normale.',
    stages: [
      {
        stage: 'Typique',
        severity: 'warning',
        signs: 'Allongement du QTc aux dépens du segment ST (contrairement à l’hypokaliémie qui ajoute une onde U).',
        actionHint: 'Confirmer sur calcium ionisé et rechercher signes neuromusculaires (tétanie, Trousseau).',
      },
      {
        stage: 'Critique (< 1,9 mmol/L)',
        severity: 'critical',
        signs: 'Risque de torsades de pointes, BAV 2:1, dysfonction myocardique / hypotension réfractaire.',
        actionHint: 'Supplémentation calcique IV sur scope.',
      },
    ],
    pearls: ['Une hypocalcémie aiguë peut aussi mimer un sus-décalage ST ou être majorée par une alcalose (hyperventilation).'],
    invokeToolIds: ['calc-qtc', 'calc-ca-corrected'],
  },
  {
    id: 'ecg-pat-pe',
    title: 'Embolie pulmonaire (S1Q3T3 & surcharge VD)',
    category: 'syndromes',
    badge: 'S1Q3T3 / VD',
    summary:
      'Aucun signe ECG n’est sensible ni spécifique : la tachycardie sinusale et l’ECG normal restent les aspects les plus fréquents.',
    stages: [
      {
        stage: 'Aspects les plus fréquents',
        severity: 'info',
        signs: 'Tachycardie sinusale (> 100/min) ou ECG totalement normal. Possible FA/flutter récent par distension atriale droite.',
      },
      {
        stage: 'Signes classiques de cœur pulmonaire aigu',
        severity: 'warning',
        signs: 'S1Q3T3 (onde S profonde en DI, onde Q et T négative en DIII — présent seulement dans ≈ 15–25 %, non spécifique !), déviation axiale droite, BBD complet ou incomplet nouveau.',
      },
      {
        stage: 'Meilleur marqueur électrique de dysfonction VD',
        severity: 'critical',
        signs: 'Ondes T négatives en précordiales droites/antérieures (V1–V4 ± DIII), traduisant la surcharge / ischémie VD (corrélé au pronostic).',
        actionHint: 'Croiser avec probabilité clinique (Wells / Genève / YEARS) et échographie cardiaque.',
      },
    ],
    pearls: [
      'Un ECG normal n’exclut JAMAIS une embolie pulmonaire.',
      'La présence simultanée d’ondes T négatives en V1–V4 ET en DIII/aVF oriente nettement plus vers une EP qu’un SCA antérieur.',
    ],
    invokeToolIds: ['calc-wells-pe', 'calc-ecg-axis'],
    linkToIds: ['sheet-ep'],
  },
  {
    id: 'ecg-pat-pericarditis',
    title: 'Péricardite aiguë (Sous-PQ & Sus-ST concave diffus)',
    category: 'syndromes',
    badge: 'Sous-PQ + ST',
    summary:
      'Sus-décalage ST CONCAVE vers le haut (« en selle ») diffus + sous-décalage du segment PQ (PR) — à ne JAMAIS confondre avec l’onde de Pardee (STEMI) !',
    stages: [
      {
        stage: 'Stade 1 (phase aiguë — le plus spécifique)',
        severity: 'warning',
        signs: 'Sus-décalage ST CONCAVE diffus (DII, DIII, aVF, V2–V6) sans territoire coronaire ni miroir + SOUS-DÉCALAGE du segment PQ/PR (souvent très net en DII). En aVR et V1 : image en miroir (sus-PQ + sous-ST).',
      },
      {
        stage: 'Stades 2 à 4 (évolution de Spodick)',
        severity: 'info',
        signs: 'Stade 2 : retour du ST à la ligne isoélectrique, aplatissement des T. Stade 3 : inversion diffuse des ondes T. Stade 4 : normalisation (semaines).',
      },
      {
        stage: 'Diagnostic différentiel CRITIQUE : Onde de Pardee (STEMI)',
        severity: 'critical',
        signs: 'STEMI = sus-décalage ST CONVEXE en dôme (« onde de Pardee »), systématisé à un territoire coronaire, AVEC sous-décalage ST en miroir et parfois ondes Q naissantes.',
        actionHint: 'En cas de doute : ECG répétés + troponine hs + ETT (trouble cinétique segmentaire vs épanchement).',
      },
    ],
    pearls: [
      'Un sous-décalage du PQ est un signe très spécifique de péricardite aiguë, parfois plus précoce que le sus-décalage ST.',
      'Piège : une myocardite / myopéricardite peut mimer un STEMI focal avec troponine élevée.',
    ],
    linkToIds: ['sheet-chest-pain'],
  },
  {
    id: 'ecg-pat-wpw',
    title: 'Wolff-Parkinson-White (PR court + Onde Delta)',
    category: 'syndromes',
    badge: 'Onde Delta',
    summary:
      'Pré-excitation ventriculaire via un faisceau accessoire (Kent) : risque mortel en cas de fibrillation atriale pré-excitée !',
    stages: [
      {
        stage: 'Aspect basal en rythme sinusal (triade classique)',
        severity: 'info',
        signs: 'PR court (< 120 ms) + empâtement initial du QRS (onde delta) + QRS élargi (≥ 120 ms) et troubles secondaires de repolarisation.',
      },
      {
        stage: 'URGENCE ABSOLUE : FA pré-excitée',
        severity: 'critical',
        signs: 'Tachycardie TRÈS rapide (> 200/min), IRRÉGULIÈRE, à QRS larges d’amplitude/largeur variables (conduction via le faisceau accessoire).',
        actionHint: 'CARDIOVERSION ÉLECTRIQUE synchronisée immédiate si instable (ou procaïnamide IV si stable).',
      },
    ],
    pearls: [
      'CONTRE-INDICATION ABSOLUE des bloqueurs du nœud AV en FA pré-excitée : adénosine, amiodarone, β-bloquants, inhibiteurs calciques, digoxine (risque de FV !).',
      'L’onde delta négative (ex. DIII/aVF) peut mimer une onde Q de nécrose (pseudo-infarctus).',
    ],
    linkToIds: ['sheet-antiarrhythmics'],
  },
  {
    id: 'ecg-pat-brugada',
    title: 'Syndrome de Brugada (Type 1 V1–V2)',
    category: 'syndromes',
    badge: 'Type 1 V1–V2',
    summary:
      'Canalopathie sodique à risque de mort subite — seul le Type 1 (« en dôme / coved ») est diagnostique !',
    stages: [
      {
        stage: 'Type 1 (seul aspect diagnostique)',
        severity: 'critical',
        signs: 'Sus-décalage ST ≥ 2 mm en dôme (coved) en V1–V2 (parfois placées plus haut au 2e/3e EIC) suivi d’une onde T négative.',
        actionHint: 'Avis rythmologique urgent (surtout si syncope ou ATCD familial de mort subite).',
      },
      {
        stage: 'Type 2 (« en selle » — non diagnostique seul)',
        severity: 'warning',
        signs: 'Sus-décalage ST en selle (saddleback) ≥ 1–2 mm avec onde T positive/biphasique → nécessite confirmation (dérivations hautes / test pharmacologique spécialisé).',
      },
    ],
    pearls: [
      'Facteur démasquant n°1 : LA FIÈVRE ! Toujours traiter activement une fièvre (paracétamol) chez un patient Brugada.',
      'Autres déclencheurs : antiarythmiques classe I, tricycliques, cocaïne, alcool massif, hypokaliémie.',
    ],
    linkToIds: ['sheet-syncope'],
  },
  {
    id: 'ecg-pat-tamponade',
    title: 'Tamponnade / Épanchement péricardique abondant',
    category: 'syndromes',
    badge: 'Microvoltage',
    summary:
      'Triade électrique évocatrice mais inconstante — le diagnostic est échographique (ETT / POCUS) !',
    stages: [
      {
        stage: 'Aspect évocateur',
        severity: 'warning',
        signs: 'Tachycardie sinusale + microvoltage diffus (QRS < 5 mm en dérivations périphériques et < 10 mm en précordiales).',
      },
      {
        stage: 'Signe très spécifique : alternance électrique',
        severity: 'critical',
        signs: 'Variation cyclique d’amplitude (1 battement sur 2) des complexes QRS par balancement mécanique du cœur dans l’épanchement.',
        actionHint: 'POCUS immédiat et préparation drainage péricardique si choc / signe clinique de tamponnade.',
      },
    ],
    pearls: [
      'Autres causes de microvoltage : obésité, emphysème/BPCO, pneumothorax, myxœdème, amylose cardiaque.',
    ],
  },
  {
    id: 'ecg-pat-hypothermia',
    title: 'Onde J d’Osborn (Hypothermie & différentiels)',
    category: 'toxique-physique',
    badge: 'Osborn ≠ Pardee',
    summary:
      'Crochetage positif au point J — classique de l’hypothermie mais NON pathognomonique ! Ne pas confondre avec l’onde de Pardee (STEMI).',
    stages: [
      {
        stage: 'Hypothermie légère à modérée (30 – 35 °C)',
        severity: 'warning',
        signs: 'Bradycardie sinusale, allongement PR/QRS/QT, artéfacts de frisson musculaire, onde J d’Osborn (crochetage positif au point J, maximale en V4–V6 / DII–DIII–aVF).',
      },
      {
        stage: 'Hypothermie sévère (< 30 °C)',
        severity: 'critical',
        signs: 'FA lente fréquente, disparition des frissons, haut risque de FV (même lors d’une mobilisation brusque) puis asystolie (< 24–28 °C).',
        actionHint: 'Manipulation ultra-douce, réchauffement contrôlé (ERC 2021).',
      },
      {
        stage: 'Distinction clé : Onde J d’Osborn vs Onde de Pardee',
        severity: 'info',
        signs: 'Onde J d’Osborn = crochetage/bosse au point J (hypothermie, hypercalcémie, HSA…). Onde de Pardee = sus-décalage ST convexe en dôme de l’infarctus transmural aigu (STEMI).',
      },
    ],
    pearls: [
      'L’onde J d’Osborn n’est PAS pathognomonique de l’hypothermie ! Autres causes : hypercalcémie sévère, lésion cérébrale aiguë / hémorragie sous-arachnoïdienne, ischémie / vasospasme, repolarisation précoce bénigne, Brugada (V1–V2).',
    ],
  },
  {
    id: 'ecg-pat-digoxin',
    title: 'Digitaliques : Imprégnation vs Intoxication',
    category: 'toxique-physique',
    badge: 'Cupule ≠ Tox',
    summary:
      'La célèbre cupule digitalique signe une imprégnation thérapeutique normale — les vrais signes d’intoxication sont rythmiques !',
    stages: [
      {
        stage: 'Imprégnation normale (non toxique)',
        severity: 'info',
        signs: 'Cupule digitalique : sous-décalage ST concave descendant (« moustache de Dalí » / cuillère) en précordiales latérales, QTc raccourci, aplatissement de T.',
      },
      {
        stage: 'Intoxication digitalique',
        severity: 'critical',
        signs: 'Tachycardie atriale avec bloc AV, FA qui se « régularise » brutalement (= BAV complet + rythme jonctionnel !), ESV polymorphes, TV bidirectionnelle.',
        actionHint: 'Doser digoxinémie + K⁺ (hyperkaliémie = critère de gravité majeur !) et discuter fragments Fab (DigiFab).',
      },
    ],
    pearls: [
      'L’intoxication digitalique aiguë associe classiquement hyperkaliémie sévère et troubles du rythme/conduction : les anticorps Fab spécifiques sont le traitement de référence.',
    ],
  },
  {
    id: 'ecg-pat-esm',
    title: 'Effet stabilisant de membrane (ESM)',
    category: 'toxique-physique',
    badge: 'Toxico critique',
    summary: 'Blocage des canaux sodiques rapides (tricycliques, antiarythmiques classe I, cocaïne, bêtabloquants lipophiles, chloroquine…).',
    stages: [
      {
        stage: 'Alerte (QRS ≥ 100 – 120 ms)',
        severity: 'critical',
        signs: 'Élargissement des QRS (> 100 ms : risque convulsif · > 120 ms : risque rythmique majeur), déviation axiale droite, onde R ample en aVR (> 3 mm), rapport R/S en aVR > 0,7.',
        actionHint: 'Bicarbonates de sodium molaires (alcalinisation + charge sodée) + avis réa / CAPTV immédiat.',
      },
      {
        stage: 'Décompensation',
        severity: 'critical',
        signs: 'Tachycardie à QRS larges / TV, hypotension réfractaire, arrêt cardiaque.',
      },
    ],
    pearls: [
      'Un QRS fin normalise rarement la situation si l’ingestion est très récente : répéter l’ECG en surveillance toxique.',
    ],
    invokeToolIds: ['calc-ecg-axis'],
  },
];

export const ECG_CORONARY_TERRITORIES: EcgCoronaryTerritory[] = [
  {
    id: 'terr-anteroseptal',
    name: 'Antéro-septal',
    leads: ['V1', 'V2'],
    artery: 'IVA proximale / branches septales',
    mirrorLeads: 'Souvent absent (parfois DII, DIII, aVF)',
    clinicalPearls: [
      'Surveiller la survenue de troubles conductifs (BBD, BAV) par atteinte du septum.',
    ],
    severity: 'critical',
  },
  {
    id: 'terr-anterior',
    name: 'Antérieur (apical)',
    leads: ['V3', 'V4'],
    artery: 'IVA moyenne',
    mirrorLeads: 'DII, DIII, aVF',
    clinicalPearls: [
      'Vérifier la persistance ou l’extension vers V1–V2 et V5–V6 (antérieur étendu).',
    ],
    severity: 'critical',
  },
  {
    id: 'terr-extensive-ant',
    name: 'Antérieur étendu',
    leads: ['V1', 'V2', 'V3', 'V4', 'V5', 'V6', 'DI', 'aVL'],
    artery: 'IVA proximale',
    mirrorLeads: 'DII, DIII, aVF',
    clinicalPearls: [
      'Haut risque de choc cardiogénique, d’insuffisance cardiaque aiguë et de troubles du rythme ventriculaires.',
    ],
    severity: 'critical',
  },
  {
    id: 'terr-lateral-low',
    name: 'Latéral bas',
    leads: ['V5', 'V6'],
    artery: 'Circonflexe (Cx) ou diagonale / IVA distale',
    mirrorLeads: 'V1, V2',
    clinicalPearls: ['Souvent associé à un territoire inférieur ou antérieur.'],
    severity: 'warning',
  },
  {
    id: 'terr-lateral-high',
    name: 'Latéral haut',
    leads: ['DI', 'aVL'],
    artery: 'Artère diagonale (IVA) ou Circonflexe (Cx)',
    mirrorLeads: 'DIII, aVF (souvent très marqué en miroir !)',
    clinicalPearls: [
      'Un sus-décalage isolé en aVL peut être discret : regarder le miroir en DIII.',
    ],
    severity: 'warning',
  },
  {
    id: 'terr-inferior',
    name: 'Inférieur',
    leads: ['DII', 'DIII', 'aVF'],
    artery: 'Coronaire droite (~80 % si ST DIII > DII) ou Circonflexe (si ST DII ≥ DIII)',
    mirrorLeads: 'DI, aVL',
    extraLeadsToRecord: 'OBLIGATOIRE : enregistrer immédiatement V3R–V4R (extension VD) et V7–V8–V9 (extension postérieure) !',
    clinicalPearls: [
      'Surveiller bradycardie sinusale / BAV nodal (souvent réversible).',
      'Si ST DIII > DII et miroir profond en DI : forte probabilité de coronaire droite proximale.',
    ],
    severity: 'critical',
  },
  {
    id: 'terr-rv',
    name: 'Ventricule Droit (extension VD)',
    leads: ['V3R', 'V4R'],
    artery: 'Coronaire droite proximale',
    mirrorLeads: 'À chercher systématiquement sur tout STEMI inférieur',
    extraLeadsToRecord: 'Enregistrer V3R–V4R dans les premières minutes (le sus-décalage VD est parfois transitoire).',
    clinicalPearls: [
      'CONTRE-INDICATION aux dérivés nitrés / vasodilatateurs (VD précharge-dépendant → risque de collapsus brutal !).',
    ],
    severity: 'critical',
  },
  {
    id: 'terr-posterior',
    name: 'Postérieur (inféro-basal)',
    leads: ['V7', 'V8', 'V9'],
    artery: 'Circonflexe (Cx) ou Coronaire droite (CD)',
    mirrorLeads: 'Sous-décalage ST + grande onde R + onde T positive en V1–V3 !',
    extraLeadsToRecord: 'Confirmer par V7–V8–V9 (seuil STEMI postérieur ≥ 0,5 mm dans ≥ 2 dérivations !).',
    clinicalPearls: [
      'Piège classique : sur un ECG 12 dérivations, un STEMI postérieur se présente comme un SOUS-décalage ST antérieur (V1–V3).',
    ],
    severity: 'critical',
  },
  {
    id: 'terr-lm',
    name: 'Tronc commun / Tritronculaire sévère',
    leads: ['aVR'],
    artery: 'Tronc commun gauche (TCG) ou atteinte tritronculaire sévère / subocclusion IVA',
    mirrorLeads: 'Sous-décalage ST diffus ≥ 1 mm dans ≥ 6 dérivations (DI, DII, V4–V6)',
    clinicalPearls: [
      'Sus-décalage ST en aVR ≥ 1 mm (et souvent > V1) + sous-décalage diffus = alerte maximale (coronarographie urgente, discuter avis chirurgie cardiaque / prudence avant charge antiagrégante P2Y12 selon équipe).',
    ],
    severity: 'critical',
  },
];

export const ECG_STEMI_EQUIVALENTS: EcgStemiEquivalent[] = [
  {
    id: 'eq-wellens',
    name: 'Syndrome de Wellens (Type A & Type B)',
    badge: 'IVA proximale critique',
    artery: 'Sténose critique de l’IVA proximale (haut risque d’infarctus antérieur étendu)',
    ecgCriteria: [
      'Type A (~25 %, plus précoce) : ondes T biphasiques (positivité initiale puis négativité) en V2–V3.',
      'Type B (~75 %) : ondes T profondément inversées et symétriques en V2–V3 (parfois étendues à V1–V4).',
      'Absence d’onde Q de nécrose pathologique, conservation des ondes R en précordiales, ST isoélectrique ou discret sus-décalage < 1 mm.',
      'Tracé souvent enregistré EN PÉRIODE INDOLORE (la douleur peut s’être amendée !).',
    ],
    clinicalTraps: [
      'CONTRE-INDICATION ABSOLUE à l’épreuve d’effort (risque majeur de nécrose antérieure massive / ACR sur table !).',
      'La troponine peut être normale ou faiblement élevée.',
    ],
    actionUrgent: 'Hospitalisation sous scope + avis cardiologie interventionnelle / coronarographie urgente.',
  },
  {
    id: 'eq-de-winter',
    name: 'Ondes de de Winter',
    badge: 'Équivalent STEMI',
    artery: 'Occlusion aiguë proximale de l’IVA (~2 % des STEMI antérieurs)',
    ecgCriteria: [
      'Sous-décalage du segment ST ascendant ≥ 1 à 3 mm au point J en V1–V6.',
      'Prolongé immédiatement par des ondes T hautes, amples, pointues et symétriques.',
      'Discret sus-décalage ST fréquent en aVR (0,5 à 1 mm).',
    ],
    clinicalTraps: [
      'Ne PAS confondre avec de simples ondes T hyperaiguës d’hyperkaliémie ou un sous-décalage banal de NSTEMI.',
      'L’aspect est souvent fixe sans évolution vers un sus-décalage ST classique avant occlusion complète.',
    ],
    actionUrgent: 'Traiter comme un STEMI antérieur → activation immédiate de la filière de revascularisation (angioplastie primaire) !',
  },
  {
    id: 'eq-sgarbossa',
    name: 'Critères de Sgarbossa modifiés (Smith)',
    badge: 'BBG / Pacemaker',
    artery: 'Occlusion coronaire aiguë masquée par un BBG ou un rythme électro-entraîné',
    ecgCriteria: [
      'Critère 1 : sus-décalage ST CONCORDANT ≥ 1 mm dans ≥ 1 dérivation à QRS positif.',
      'Critère 2 : sous-décalage ST CONCORDANT ≥ 1 mm dans ≥ 1 dérivation en V1, V2 ou V3.',
      'Critère 3 (modifié Smith) : sus-décalage ST DISCORDANT avec rapport |ST/S| ≥ 0,25 (ou ST/R ≤ -0,25) dans ≥ 1 dérivation avec ST ≥ 1 mm.',
    ],
    clinicalTraps: [
      'Un BBG ancien ou nouveau isolé ne suffit pas à affirmer un STEMI : appliquer les critères de Sgarbossa modifiés (forte spécificité).',
      'Comparer au tracé antérieur dès que disponible.',
    ],
    actionUrgent: 'Si ≥ 1 critère présent avec contexte clinique compatible → activer la coronarographie urgente comme un STEMI.',
  },
];
