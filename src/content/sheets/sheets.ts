import type { SheetBrick } from '../../core/types/knowledge';
import { SEMIOLOGIE_SHEETS } from './semiologieSheets';
import { PROTOCOL_SHEETS } from './protocolSheets';
import { IBCC_SHEETS } from './ibccSheets';

/**
 * Moteur 3 — Fiches témoins Phase 0 (Points d'appel fractals, Situations CAT, Gestes techniques).
 * Toutes marquées `isDemoPhase0: true` en attente de validation clinique.
 */

export const SHEET_HYPOXIE_AIGUE: SheetBrick = {
  id: 'sheet-hypoxie-aigue',
  type: 'point-d-appel',
  module: 'points-d-appel',
  title: 'Hypoxie / Hypoxémie aiguë',
  shortTitle: 'Hypoxie aiguë',
  subtitle: 'Démarche face à une désaturation ou une détresse respiratoire hypoxémique (gabarit 10 blocs)',
  keywords: [
    'hypoxie',
    'hypoxemie',
    'desaturation',
    'spo2',
    'dyspnee',
    'detresse respiratoire',
    'p/f',
    'pao2',
    'fio2',
    'o2',
    'sdra',
    'oap',
    'ep',
    'pneumothorax',
  ],
  specialties: ['pneumo', 'rea-anesth', 'cardio'],
  contexts: ['urgences', 'rea-bloc'],
  population: 'both',
  isDemoPhase0: true,
  summaryBanner:
    'Confirmer la vraie hypoxémie (courbe de pléthysmo), évaluer immédiatement les signes de lutte/épuisement et quantifier par PaO₂/FiO₂ tout en éliminant les urgences vitales mécaniques et vasculaires.',
  quickToolIds: ['calc-fio2-estimate', 'calc-pf-ratio'],
  blocks: [
    {
      id: 'hypox-1-confirm',
      number: 1,
      title: 'Définir & confirmer',
      subtitle: 'Ne pas traiter un artefact — ni minimiser une vraie désaturation',
      nodes: [
        {
          id: 'hypox-1-spo2',
          title: 'Vérifier la fiabilité de la SpO₂',
          summary: 'Seuils usuels : SpO₂ < 94 % (< 88–92 % si BPCO hypercapnique chronique).',
          details: [
            'Vérifier la qualité de la courbe de pléthysmographie et la concordance avec le pouls.',
            'Pièges de sous-estimation : extrémités froides / vasoconstriction, choc, vernis foncé, mouvements.',
            'Pièges de fausse réassurance : intoxication au CO (SpO₂ normale !), méthémoglobinémie (SpO₂ bloquée vers 85 %).',
          ],
        },
        {
          id: 'hypox-1-pf',
          title: 'Quantifier la sévérité (FiO₂ estimée + rapport PaO₂/FiO₂)',
          summary: 'Utiliser les outils inline ci-dessous sans quitter la fiche.',
          invokeToolIds: ['calc-fio2-estimate', 'calc-pf-ratio'],
        },
      ],
    },
    {
      id: 'hypox-2-char',
      number: 2,
      title: 'Caractériser',
      subtitle: 'Mécanisme physiopathologique et terrain',
      nodes: [
        {
          id: 'hypox-2-mech',
          title: 'Cinq mécanismes d’hypoxémie',
          summary: 'Inadéquation V/Q, shunt vrai, hypoventilation alvéolaire, trouble de diffusion, baisse PiO₂.',
          children: [
            {
              id: 'hypox-2-shunt',
              title: 'Shunt vrai (hypoxémie réfractaire à l’O₂)',
              summary: 'La SpO₂ remonte peu malgré une FiO₂ élevée.',
              details: [
                'Évoquer : condensation alvéolaire massive / SDRA, œdème pulmonaire majeur, atélectasie complète, shunt anatomique droit-gauche.',
              ],
            },
            {
              id: 'hypox-2-hypovent',
              title: 'Hypoventilation alvéolaire (hypercapnie associée)',
              summary: 'PaCO₂ élevée + gradient alvéolo-artériel normal.',
              details: [
                'Opioïdes / benzodiazépines, pathologie neuromusculaire, décompensation BPCO, obésité-hypoventilation.',
              ],
            },
          ],
        },
      ],
    },
    {
      id: 'hypox-3-redflags',
      number: 3,
      title: 'Gravité immédiate / Red flags',
      subtitle: 'Tap sur chaque organe pour zoomer sur les signes précis',
      tone: 'danger',
      nodes: [
        {
          id: 'hypox-3-resp',
          title: 'Détresse & épuisement respiratoire',
          badge: 'Critique',
          severity: 'critical',
          summary: 'Signes de lutte puis signes d’épuisement (annonce l’arrêt respiratoire).',
          children: [
            {
              id: 'hypox-3-lutte',
              title: 'Signes de lutte',
              details: [
                'Polypnée > 25–30 /min, impossibilité de parler en phrases complètes.',
                'Mise en jeu des muscles accessoires (tirage sus-claviculaire, sterno-cléido-mastoïdiens).',
              ],
            },
            {
              id: 'hypox-3-epuisement',
              title: 'Signes d’épuisement / hypercapnie grave',
              severity: 'critical',
              details: [
                'Respiration abdominale paradoxale (creusement abdominal à l’inspiration).',
                'Bradypnée secondaire ou pauses respiratoires, silence auscultatoire.',
                'Sueurs profuses, astérixis, somnolence (hypercapnie).',
              ],
            },
          ],
        },
        {
          id: 'hypox-3-neuro',
          title: 'Retentissement neurologique',
          badge: 'Critique',
          severity: 'critical',
          summary: 'Agitation, confusion, troubles de vigilance (Glasgow < 15).',
          why: 'L’agitation brutale chez un patient hypoxémique est une hypoxie cérébrale jusqu’à preuve du contraire — ne jamais sédater sans corriger l’hypoxie !',
          details: [
            'Confusion aiguë, agitation inhabituelle, somnolence, coma.',
            'Signes d’hypercapnie : céphalées, flapping tremor, obnubilation.',
          ],
        },
        {
          id: 'hypox-3-hemo',
          title: 'Retentissement hémodynamique',
          badge: 'Critique',
          severity: 'critical',
          summary: 'Tachycardie extrême, hypotension, marbrures, signes de cœur pulmonaire aigu.',
          details: [
            'Tachycardie > 120 /min, PAS < 90 mmHg ou chute tensionnelle.',
            'Turgescence jugulaire, reflux hépato-jugulaire (EP grave, tamponnade, pneumothorax compressif).',
            'Cyanose, marbrures, temps de recoloration > 3 s.',
          ],
        },
      ],
    },
    {
      id: 'hypox-4-cantmiss',
      number: 4,
      title: 'Causes à éliminer d’emblée (« Can’t miss »)',
      tone: 'danger',
      nodes: [
        {
          id: 'hypox-4-ptx',
          title: 'Pneumothorax suffocant (compressif)',
          badge: "Can't miss",
          severity: 'critical',
          summary: 'Asymétrie auscultatoire, tympanisme, déviation trachéale tardive, choc obstructif.',
          details: ['Exsufflation en urgence sans attendre la radiographie si choc associé.'],
        },
        {
          id: 'hypox-4-ep',
          title: 'Embolie pulmonaire',
          badge: "Can't miss",
          severity: 'critical',
          summary: 'Hypoxémie à auscultation claire (ou peu parlante), tachycardie, douleur basithoracique.',
          invokeToolIds: ['calc-wells-pe'],
          linkToId: 'sheet-ep',
        },
        {
          id: 'hypox-4-oap',
          title: 'Œdème aigu pulmonaire cardiogénique (OAP)',
          badge: "Can't miss",
          severity: 'critical',
          summary: 'Orthopnée, crépitants bilatéraux, HTA ou SCA associé, lignes B diffuses en échographie.',
        },
        {
          id: 'hypox-4-obstruction',
          title: 'Obstruction des voies aériennes supérieures / Anaphylaxie',
          badge: "Can't miss",
          severity: 'critical',
          summary: 'Stridor, dysphonie, tirage sus-sternal, œdème facial/linguale, contexte allergique ou corps étranger.',
        },
      ],
    },
    {
      id: 'hypox-5-freq',
      number: 5,
      title: 'Causes fréquentes & mécanismes',
      nodes: [
        {
          id: 'hypox-5-inf',
          title: 'Causes parenchymateuses / infectieuses',
          summary: 'Pneumopathie aiguë, SDRA, inhalation, contusion pulmonaire, hémorragie intra-alvéolaire.',
        },
        {
          id: 'hypox-5-bronch',
          title: 'Causes bronchiques obstructives',
          summary: 'Exacerbation de BPCO, asthme aigu grave (sibilants ou silence auscultatoire).',
        },
        {
          id: 'hypox-5-pleur',
          title: 'Épanchement pleural abondant / atélectasie',
          summary: 'Matité basale, abolition du murmure vésiculaire.',
        },
      ],
    },
    {
      id: 'hypox-6-workup',
      number: 6,
      title: 'Démarche diagnostique (et pourquoi)',
      nodes: [
        {
          id: 'hypox-6-gds',
          title: 'Gaz du sang artériel + Lactates',
          why: 'Mesure la PaO₂ réelle (calcul P/F), la PaCO₂ (hypercapnie ?), le pH (décompensation acide ?) et le retentissement tissulaire (lactates).',
          invokeToolIds: ['calc-pf-ratio'],
        },
        {
          id: 'hypox-6-echo',
          title: 'Échographie pleuro-pulmonaire (BLUE protocol) & radiographie thoracique',
          why: 'Rapide au lit du malade : élimine un pneumothorax (glissement pleural), oriente OAP (lignes B diffuses), condensation ou épanchement.',
        },
        {
          id: 'hypox-6-ecg',
          title: 'ECG 12 dérivations',
          why: 'Recherche un SCA (cause d’OAP), une tachyarythmie ou des signes de cœur pulmonaire aigu (EP).',
        },
      ],
    },
    {
      id: 'hypox-7-tx',
      number: 7,
      title: 'Prise en charge initiale',
      tone: 'action',
      nodes: [
        {
          id: 'hypox-7-o2',
          title: 'Oxygénothérapie titrée selon cible',
          summary: 'Cible SpO₂ 94–98 % (88–92 % si risque d’hypercapnie chronique : BPCO sévère, obésité-hypoventilation).',
          invokeToolIds: ['calc-fio2-estimate'],
          details: [
            'Adapter l’interface : lunettes (1–6 L/min) → masque simple (5–10 L/min) → MHC (10–15 L/min) → OHD / VNI / intubation.',
            'Position demi-assise si tolérée, voie veineuse périphérique, monitorage continu (scope, SpO₂, PNI).',
          ],
        },
      ],
    },
    {
      id: 'hypox-8-pitfalls',
      number: 8,
      title: 'Pièges & pearls',
      tone: 'info',
      nodes: [
        {
          id: 'hypox-8-co',
          title: 'SpO₂ normale ≠ absence d’hypoxie tissulaire',
          summary: 'Intoxication au CO, anémie sévère, état de choc : la SpO₂ peut rester à 98–100 %.',
        },
        {
          id: 'hypox-8-bpco',
          title: 'Ne jamais priver d’O₂ un BPCO gravement hypoxémique',
          summary: 'L’hypoxie tue avant l’hypercapnie : titrer vers 88–92 % et surveiller la conscience / gazométrie.',
        },
      ],
    },
    {
      id: 'hypox-9-ped',
      number: 9,
      title: 'Spécificités pédiatriques',
      subtitle: 'Affiché uniquement lorsque le Mode Pédiatrie est actif',
      tone: 'pediatric',
      population: 'pediatric',
      nodes: [
        {
          id: 'hypox-9-lutte-ped',
          title: 'Signes de lutte pédiatriques (score de Silverman / clinique)',
          severity: 'critical',
          summary: 'Battement des ailes du nez, tirage intercostal/sous-costal, balancement thoraco-abdominal, geignement expiratoire (grunting).',
          details: [
            'Le geignement expiratoire (auto-PEP spontanée) est un signe d’alerte majeur chez le nourrisson.',
            'Penser aux causes fréquentes par âge : bronchiolite, laryngite aiguë (stridor), corps étranger inhalé, crise d’asthme.',
          ],
        },
      ],
    },
  ],
  sources: [
    {
      title: 'BTS Guideline for Oxygen Use in Adults in Healthcare and Emergency Settings',
      organizationOrJournal: 'British Thoracic Society (Thorax)',
      publicationYear: 2017,
      evidenceType: 'recommandation',
      pmidOrDoi: '10.1136/thoraxjnl-2016-209729',
    },
    {
      title: 'ERS Clinical Practice Guidelines on High-Flow Nasal Cannula in Acute Respiratory Failure',
      organizationOrJournal: 'European Respiratory Journal (ERS)',
      publicationYear: 2022,
      evidenceType: 'recommandation',
      pmidOrDoi: '10.1183/13993003.00489-2021',
    },
  ],
  lastVerifiedAt: '2026-12-28',
};

export const SHEET_TACHYCARDIE: SheetBrick = {
  id: 'sheet-tachycardie',
  type: 'point-d-appel',
  module: 'points-d-appel',
  title: 'Tachycardie',
  shortTitle: 'Tachycardie',
  subtitle: 'Squelette de démarche devant une FC > 100 /min chez l’adulte : tolérance, ECG, causes cachées',
  keywords: ['tachycardie', 'fc', 'pouls', 'palpitations', 'sinusale', 'fa', 'tv', 'ep', 'sepsis', 'anemie'],
  specialties: ['cardio', 'rea-anesth'],
  contexts: ['urgences', 'ambulatoire', 'rea-bloc'],
  population: 'both',
  isDemoPhase0: true,
  summaryBanner:
    'Étape 1 : tolérance hémodynamique. Étape 2 : ECG (QRS fins vs larges, régulière vs irrégulière). Une tachycardie sinusale est un SYMPTÔME : toujours chercher la cause sous-jacente.',
  quickToolIds: ['calc-wells-pe', 'calc-qtc'],
  blocks: [
    {
      id: 'tachy-1-tol',
      number: 1,
      title: 'Tolérance & Red flags immédiats',
      tone: 'danger',
      nodes: [
        {
          id: 'tachy-1-instab',
          title: 'Critères d’instabilité hémodynamique (choc électrique externe ?)',
          badge: 'Critique',
          severity: 'critical',
          summary: 'Hypotension/choc, douleur thoracique ischémique, OAP aigu, altération de conscience.',
          details: [
            'Si tachyarythmie mal tolérée (non sinusale) → cardioversion électrique synchronisée urgente (ESC/ERC).',
            'Si tachycardie sinusale mal tolérée → NE PAS choquer : traiter la cause (choc hémorragique, septique, EP, tamponnade…).',
          ],
        },
      ],
    },
    {
      id: 'tachy-2-ecg',
      number: 2,
      title: 'Caractériser à l’ECG',
      nodes: [
        {
          id: 'tachy-2-qrs',
          title: 'QRS fins (< 120 ms) vs QRS larges (≥ 120 ms)',
          summary: 'Toute tachycardie régulière à QRS larges est une tachycardie ventriculaire (TV) jusqu’à preuve du contraire.',
          children: [
            {
              id: 'tachy-2-fins-reg',
              title: 'QRS fins régulière',
              summary: 'Tachycardie sinusale (onde P avant chaque QRS), flutter atrial, TSV/TRIN (Bouveret).',
            },
            {
              id: 'tachy-2-fins-irreg',
              title: 'QRS fins irrégulière',
              summary: 'Fibrillation atriale (FA), flutter à conduction variable, tachycardie atriale multifocale.',
            },
            {
              id: 'tachy-2-larges',
              title: 'QRS larges',
              severity: 'critical',
              summary: 'TV jusqu’à preuve du contraire (ou TSV avec bloc de branche / pré-excitation).',
            },
          ],
        },
      ],
    },
    {
      id: 'tachy-3-sinus',
      number: 3,
      title: 'Si tachycardie sinusale : causes à ne pas rater',
      nodes: [
        {
          id: 'tachy-3-ep',
          title: 'Embolie pulmonaire',
          badge: "Can't miss",
          severity: 'critical',
          why: 'Tachycardie inexpliquée (même sans dyspnée majeure) est l’un des signes les plus fréquents de l’EP.',
          invokeToolIds: ['calc-wells-pe'],
          linkToId: 'sheet-ep',
        },
        {
          id: 'tachy-3-choc',
          title: 'Hypovolémie / Hémorragie / Anémie aiguë',
          badge: "Can't miss",
          severity: 'critical',
          summary: 'La tachycardie précède souvent la chute de pression artérielle !',
          linkToId: 'sheet-anemie',
        },
        {
          id: 'tachy-3-sepsis',
          title: 'Sepsis / Fièvre / Douleur / Hypoxie',
          summary: 'Toujours contrôler T°, SpO₂, EVA douleur, lactates si doute.',
          linkToId: 'sheet-hypoxie-aigue',
        },
        {
          id: 'tachy-3-tox',
          title: 'Toxiques, sevrage & endocrino',
          summary: 'Sevrage alcool/BZD, cocaïne/amphétamines, bêta-2-mimétiques, anticholinergiques, hyperthyroïdie, phéochromocytome.',
        },
      ],
    },
    {
      id: 'tachy-ped',
      number: 4,
      title: 'Repères pédiatriques',
      tone: 'pediatric',
      population: 'pediatric',
      nodes: [
        {
          id: 'tachy-ped-norms',
          title: 'Seuils variables selon l’âge',
          summary: 'Un nourrisson a physiologiquement une FC de 110–160 /min ; penser à une TSV si FC > 220 /min chez le nourrisson ou > 180 /min chez l’enfant.',
        },
      ],
    },
  ],
  sources: [
    {
      title: '2019 ESC Guidelines for the management of patients with supraventricular tachycardia',
      organizationOrJournal: 'European Heart Journal (ESC)',
      publicationYear: 2019,
      evidenceType: 'recommandation',
      pmidOrDoi: '10.1093/eurheartj/ehz467',
    },
  ],
  lastVerifiedAt: '2026-12-28',
};

export const SHEET_EP: SheetBrick = {
  id: 'sheet-ep',
  type: 'situation',
  module: 'points-d-appel',
  title: 'Embolie pulmonaire (EP)',
  shortTitle: 'Embolie pulmonaire',
  subtitle: 'Démarche diagnostique probabiliste et stratification de gravité (ESC 2019)',
  keywords: ['ep', 'embolie pulmonaire', 'wells', 'ddimeres', 'angioscanner', 'anticoagulation', 'choc obstructif'],
  specialties: ['cardio', 'pneumo'],
  contexts: ['urgences', 'ambulatoire', 'rea-bloc'],
  population: 'adult',
  isDemoPhase0: true,
  summaryBanner:
    'Tout repose sur 2 axes immédiats : (1) Stabilité hémodynamique ? (2) Probabilité clinique pré-test avant toute prescription de D-dimères.',
  quickToolIds: ['calc-wells-pe'],
  blocks: [
    {
      id: 'ep-1-rf',
      number: 1,
      title: 'Red flags — EP à haut risque (instabilité hémodynamique)',
      tone: 'danger',
      nodes: [
        {
          id: 'ep-1-shock',
          title: 'Arrêt cardiaque, choc obstructif ou hypotension persistante (PAS < 90 mmHg)',
          badge: 'Urgence vitale',
          severity: 'critical',
          summary: 'Ne PAS passer par les D-dimères : angioscanner immédiat ou ETT au lit du malade si patient non transportable.',
          details: [
            'Anticoagulation immédiate (HNF si thrombolyse envisagée) et discussion thrombolyse systémique / réanimation.',
          ],
        },
      ],
    },
    {
      id: 'ep-2-prob',
      number: 2,
      title: 'Patient stable : probabilité clinique pré-test',
      nodes: [
        {
          id: 'ep-2-wells',
          title: 'Calculer le score de Wells EP (ou Genève révisé)',
          summary: 'Guide directement le choix entre D-dimères et angioscanner d’emblée.',
          invokeToolIds: ['calc-wells-pe'],
          details: [
            'Probabilité faible/intermédiaire (Wells ≤ 4) → D-dimères haute sensibilité (seuil ajusté âge × 10 ng/mL après 50 ans).',
            'Probabilité élevée (Wells > 4 ou > 6 en 3 niveaux) → angioscanner thoracique direct, sans D-dimères.',
          ],
        },
      ],
    },
    {
      id: 'ep-3-bio',
      number: 3,
      title: 'Bilan & stratification pronostique',
      nodes: [
        {
          id: 'ep-3-ddimer',
          title: 'D-dimères (si probabilité non élevée)',
          why: 'Valeur prédictive négative excellente pour éviter une irradiation et un produit de contraste inutiles.',
          linkToId: 'bio-ddimer',
        },
        {
          id: 'ep-3-strat',
          title: 'Si EP confirmée : évaluer le retentissement VD',
          summary: 'Score sPESI, troponine, BNP/NT-proBNP, rapport VD/VG au scanner ou ETT.',
        },
      ],
    },
  ],
  sources: [
    {
      title: '2019 ESC Guidelines for the diagnosis and management of acute pulmonary embolism',
      organizationOrJournal: 'European Heart Journal (ESC / ERS)',
      publicationYear: 2019,
      evidenceType: 'recommandation',
      pmidOrDoi: '10.1093/eurheartj/ehz405',
    },
  ],
  lastVerifiedAt: '2026-12-28',
};

export const SHEET_ANEMIE: SheetBrick = {
  id: 'sheet-anemie',
  type: 'point-d-appel',
  module: 'points-d-appel',
  title: 'Anémie',
  shortTitle: 'Anémie',
  subtitle: 'Caractériser (VGM, réticulocytes), évaluer la tolérance et repérer une hémolyse ou une hémorragie',
  keywords: ['anemie', 'hb', 'vgm', 'reticulocytes', 'hemolyse', 'microcytaire', 'macrocytaire', 'ferritine', 'saignement'],
  specialties: ['hemato', 'general'],
  contexts: ['urgences', 'ambulatoire'],
  population: 'both',
  isDemoPhase0: true,
  summaryBanner:
    'Toujours évaluer d’abord la tolérance clinique et le risque d’hémorragie active, puis caractériser systématiquement par VGM + Réticulocytes.',
  blocks: [
    {
      id: 'anem-1-tol',
      number: 1,
      title: 'Gravité & tolérance clinique',
      tone: 'danger',
      nodes: [
        {
          id: 'anem-1-signes',
          title: 'Signes de mauvaise tolérance (prime sur le chiffre d’Hb)',
          badge: 'Critique',
          severity: 'critical',
          summary: 'Dyspnée de repos, angor/ECG ischémique, tachycardie marquée, hypotension, confusion, hyperlactatémie.',
          details: [
            'Une anémie aiguë à 8 g/dL peut être bien plus grave qu’une anémie chronique à 6 g/dL.',
            'En cas d’hémorragie active aiguë, l’Hb initiale peut être faussement rassurante avant hémodilution.',
          ],
        },
      ],
    },
    {
      id: 'anem-2-carac',
      number: 2,
      title: 'Caractérisation systématique (VGM + Réticulocytes)',
      nodes: [
        {
          id: 'anem-2-micro',
          title: 'Microcytaire (VGM < 80 fL)',
          summary: 'Carence martiale (ferritine basse) n°1, inflammation prolongée, thalassémie.',
          linkToId: 'bio-mcv',
        },
        {
          id: 'anem-2-normomacro',
          title: 'Normocytaire (80–100 fL) ou Macrocytaire (> 100 fL)',
          summary: 'Les réticulocytes tranchent : > 120–150 G/L = périphérique (régénérative) ; bas = centrale (arégénérative).',
          linkToId: 'bio-retic',
          children: [
            {
              id: 'anem-2-regen',
              title: 'Régénérative → Hémorragie ou Hémolyse',
              severity: 'warning',
              summary: 'Demander le bilan d’hémolyse (haptoglobine, LDH, bilirubine libre ± frottis/Coombs).',
              linkToId: 'profile-hemolysis',
            },
            {
              id: 'anem-2-aregen',
              title: 'Arégénérative → Carence B12/folates, inflammation, IRC, alcool, moelle',
              summary: 'Rechercher une atteinte des autres lignées (plaquettes, PNN) et doser B12, folates, TSH, créatinine, CRP.',
            },
          ],
        },
      ],
    },
  ],
  sources: [
    {
      title: 'Diagnostic approach to hemolytic anemia',
      organizationOrJournal: 'Blood / American Society of Hematology',
      publicationYear: 2020,
      evidenceType: 'revue',
    },
  ],
  lastVerifiedAt: '2026-12-28',
};

export const SHEET_GESTE_ABCES: SheetBrick = {
  id: 'sheet-geste-abces',
  type: 'geste',
  module: 'points-d-appel',
  title: 'Incision & drainage d’abcès cutané',
  shortTitle: 'Incision d’abcès',
  subtitle: 'Geste technique aux urgences / ambulatoire : contre-indications, check-list matériel cochable et étapes',
  keywords: ['abces', 'incision', 'drainage', 'geste', 'procedure', 'cutane', 'fluctuation', 'echo', 'meche'],
  specialties: ['dermato-chir', 'infectio', 'general'],
  contexts: ['urgences', 'ambulatoire'],
  population: 'both',
  isDemoPhase0: true,
  summaryBanner:
    'Le traitement de référence d’un abcès cutané collecté est l’incision-drainage (souvent sans antibiothérapie si simple et immunocompétent). Échographie au moindre doute !',
  blocks: [
    {
      id: 'abces-1-ci',
      number: 1,
      title: 'Contre-indications & zones à avis spécialisé',
      tone: 'danger',
      nodes: [
        {
          id: 'abces-1-zone',
          title: 'Localisations à risque (ne pas inciser à l’aveugle)',
          badge: 'Prudence',
          severity: 'critical',
          summary: 'Triangle médio-facial, cou/creux sus-claviculaire, régions périvasculaires (aine, creux poplité, aisselle), main/doigt profond, marge anale complexe, sein.',
          why: 'Risque de lésion vasculaire (pseudo-anévrisme chez usager de drogues IV !), nerveuse, tendineuse ou de fistule complexe.',
          details: [
            'Réaliser une échographie + Doppler couleur au moindre doute pour confirmer la collection liquidienne et exclure un vaisseau ou une hernie.',
          ],
        },
        {
          id: 'abces-1-noncollect',
          title: 'Dermohypodermite non collectée (cellulite pure)',
          summary: 'Absence de fluctuation et absence de collection à l’échographie → ne pas inciser.',
        },
      ],
    },
    {
      id: 'abces-2-checklist',
      number: 2,
      title: 'Check-list matériel (cochable)',
      subtitle: 'Préparer tout le plateau avant l’anesthésie locale',
      tone: 'action',
      checklist: [
        { id: 'chk-echo', category: 'Repérage', label: 'Échographe + sonde linéaire protégée (si doute sur collection ou vaisseaux)', required: false },
        { id: 'chk-asepsie', category: 'Asepsie', label: 'Antiseptique cutané, compresses stériles, champ percé, gants stériles, protection oculaire', required: true },
        { id: 'chk-al', category: 'Anesthésie', label: 'Lidocaïne 1 % (± adrénalinée hors extrémités), seringue 10 mL, aiguilles 25G/21G', note: 'L’acidité du pus diminue l’effet : anesthésier en couronne / bloc de champ autour de l’abcès', required: true },
        { id: 'chk-bistouri', category: 'Geste', label: 'Bistouri lame n°11, pince hémostatique (Kelly / Halstead) pour effondrer les logettes', required: true },
        { id: 'chk-lavage', category: 'Lavage', label: 'Sérum physiologique (NaCl 0,9 %) + seringue 20–50 mL pour irrigation abondante', required: true },
        { id: 'chk-pansement', category: 'Pansement', label: 'Compresses absorbantes épaisses (± mèche / drain selon taille et habitudes)', required: true },
      ],
    },
    {
      id: 'abces-3-steps',
      number: 3,
      title: 'Étapes clés du geste',
      nodes: [
        {
          id: 'abces-step-1',
          title: '1. Anesthésie locale en bloc de champ',
          summary: 'Infiltrer le toit de la collection et la périphérie en tissu sain (attendre 3–5 min).',
        },
        {
          id: 'abces-step-2',
          title: '2. Incision franche dans l’axe des lignes de tension (Langer)',
          summary: 'Suffisamment large pour permettre un drainage complet et éviter une refermeture précoce.',
        },
        {
          id: 'abces-step-3',
          title: '3. Effondrement des logettes & irrigation',
          summary: 'Explorer délicatement à la pince hémostatique fermée puis ouverte pour rompre les cloisons, puis rincer abondamment au NaCl 0,9 %.',
        },
        {
          id: 'abces-step-4',
          title: '4. Méchage : pas systématique pour les petits abcès (< 5 cm)',
          why: 'Plusieurs essais randomisés montrent que le méchage des petits abcès simples augmente la douleur sans réduire le taux d’échec.',
        },
      ],
    },
    {
      id: 'abces-4-suites',
      number: 4,
      title: 'Suites & consignes de reconsultation',
      tone: 'info',
      nodes: [
        {
          id: 'abces-suites-atb',
          title: 'Antibiothérapie : seulement si critères de gravité ou terrain',
          summary: 'Signes systémiques (fièvre, tachycardie), cellulite étendue associée, immunodépression, diabète déséquilibré, localisation à risque.',
        },
        {
          id: 'abces-suites-surveil',
          title: 'Réévaluation à 48 h et signes d’alerte',
          details: [
            'Reconsulter sans délai si fièvre, extension rapide de la rougeur, douleur croissante ou malaise.',
            'Vérifier la vaccination antitétanique si contexte de plaie.',
          ],
        },
      ],
    },
  ],
  sources: [
    {
      title: 'Practice Guidelines for the Diagnosis and Management of Skin and Soft Tissue Infections',
      organizationOrJournal: 'Clinical Infectious Diseases (IDSA)',
      publicationYear: 2014,
      evidenceType: 'recommandation',
      pmidOrDoi: '10.1093/cid/ciu296',
    },
    {
      title: 'Trimethoprim-Sulfamethoxazole versus Placebo for Uncomplicated Skin Abscess',
      organizationOrJournal: 'New England Journal of Medicine (Talan et al.)',
      publicationYear: 2016,
      evidenceType: 'essai-randomise',
      pmidOrDoi: '10.1056/NEJMoa1507476',
    },
  ],
  lastVerifiedAt: '2026-12-28',
};

export const ALL_SHEETS: SheetBrick[] = [
  SHEET_HYPOXIE_AIGUE,
  SHEET_TACHYCARDIE,
  SHEET_EP,
  SHEET_ANEMIE,
  SHEET_GESTE_ABCES,
  ...IBCC_SHEETS,
  ...PROTOCOL_SHEETS,
  ...SEMIOLOGIE_SHEETS,
];

export { IBCC_SHEETS, PROTOCOL_SHEETS, SEMIOLOGIE_SHEETS };
