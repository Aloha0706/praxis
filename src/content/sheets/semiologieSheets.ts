import type { SheetBrick } from '../../core/types/knowledge';

/**
 * 16 fiches fractales de Sémiologie (Anamnèse + Examen clinique Evidence-Based)
 * distillées depuis le dossier `clinique/` nettoyé et audité EBM.
 *
 * Structure uniforme (Règle des 3 secondes → zoom progressif) :
 * 1. Passeport & Terrain (interrogatoire clé)
 * 2. Symptômes cardinaux & Red flags
 * 3. Examen clinique discriminant (signes à fort LR+)
 * 4. Liste noire & Pièges cliniques
 *
 * Toutes marquées `isDemoPhase0: true` jusqu'à validation clinique humaine finale.
 */

export const SEMIOLOGIE_SHEETS: SheetBrick[] = [
  {
    id: 'semio-cardio',
    type: 'semiologie',
    module: 'points-d-appel',
    title: 'Sémiologie Cardiovasculaire',
    shortTitle: 'Sémio Cardio',
    subtitle: 'Passeport cardiaque, 5 symptômes cardinaux, B3/RHJ/marbrures et liste noire',
    keywords: [
      'cardio', 'cardiologie', 'semiologie', 'anamnese', 'examen clinique', 'passeport cardiaque',
      'b3', 'galop', 'rhj', 'pvj', 'marbrures', 'trc', 'pression pulsee', 'tamponnade',
      'pouls paradoxal', 'kussmaul', 'homans', '6 p', 'ischemie aigue', 'mets', 'bendopnee',
      'dpn', 'syncope', 'valvulopathie', 'cmho', 'rivero carvallo', 'trinitrine',
    ],
    specialties: ['cardio', 'rea-anesth'],
    contexts: ['urgences', 'ambulatoire', 'rea-bloc'],
    population: 'both',
    isDemoPhase0: true,
    summaryBanner:
      'Établir la réserve fonctionnelle (4 METs) et le terrain exact, puis chercher les signes hémodynamiques à fort LR+ (B3, RHJ, PVJ, marbrures, pouls paradoxal).',
    quickToolIds: ['calc-wells-pe', 'calc-qtc', 'calc-ecg-axis'],
    blocks: [
      {
        id: 'sc-1-pass',
        number: 1,
        title: 'Passeport & Terrain (Interrogatoire clé)',
        nodes: [
          {
            id: 'sc-1-atcd',
            title: 'Antécédents cardiaques précis',
            summary: 'Coronaropathie (date des stents !), FEVG/poids sec, valves, DAI/PM, FA.',
            details: [
              'Arrêt d’antiagrégant < 3–6 mois post-stent actif = risque majeur de thrombose aiguë.',
              'Valve mécanique (AVK à vie) vs bioprothèse ; nombre d’hospitalisations IC sur 12 mois.',
              'FA : score CHA₂DS₂-VA (ESC 2024 — sexe retiré du score de base).',
            ],
          },
          {
            id: 'sc-1-mets',
            title: 'Réserve fonctionnelle (seuil 4 METs) & FDR cachés',
            summary: 'Monter 2 étages sans s’arrêter = 4 METs. Traquer la mort subite familiale (< 40 ans).',
            details: [
              'FDR cachés : MRC, maladies inflammatoires, radiothérapie thoracique, anthracyclines, pré-éclampsie, cocaïne.',
              'Médicaments piégés : collyres bêtabloquants (timolol), AINS, corticoïdes, arrêt brutal de BB/diurétique.',
            ],
          },
        ],
      },
      {
        id: 'sc-2-symp',
        number: 2,
        title: 'Symptômes cardinaux & Red flags',
        tone: 'danger',
        nodes: [
          {
            id: 'sc-2-dt',
            title: 'Douleur thoracique : cinétique & irradiations',
            badge: "Can't miss",
            severity: 'critical',
            summary: 'Maximale d’emblée → Dissection / PNO / EP ; crescendo 2–10 min → SCA.',
            details: [
              'Irradiation aux deux bras, sueurs froides et nausées augmentent fortement la probabilité de SCA.',
              'Épigastralgie + vomissements = présentation classique d’un IDM inférieur.',
            ],
          },
          {
            id: 'sc-2-dyspnee',
            title: 'Dyspnée cardiaque (DPN, orthopnée, bendopnée)',
            summary: 'Bendopnée (< 30 s penché en avant) et DPN orientent vers des pressions de remplissage élevées.',
            details: ['Prise de poids > 2 kg en 3 jours = congestion débutante.'],
          },
          {
            id: 'sc-2-syncope',
            title: 'Syncope : 4 drapeaux rouges cardiaques',
            severity: 'critical',
            summary: 'À l’effort/couchée, sans prodrome, précédée de palpitations/DT, ou cardiopathie connue.',
            details: ['Secousses < 15 s possibles dans une syncope convulsivante (vs confusion post-critique > 5–10 min dans l’épilepsie).'],
          },
          {
            id: 'sc-2-6p',
            title: 'Ischémie aiguë de membre (« 6 P » < 6 h)',
            severity: 'critical',
            summary: 'Pain, Pallor, Pulselessness, Poikilothermia, Paresthesia, Paralysis.',
            details: ['Paresthésies = ischémie menaçante ; déficit moteur = ischémie dépassée (urgence chirurgicale).'],
          },
        ],
      },
      {
        id: 'sc-3-exam',
        number: 3,
        title: 'Examen clinique discriminant (Signes & LR+)',
        nodes: [
          {
            id: 'sc-3-hemo',
            title: 'Pression pulsée, asymétrie TA & microcirculation',
            summary: 'PP pincée (< 25 % PAS) = bas débit ; élargie (> 50–60 mmHg) = vasoplégie / IA.',
            details: [
              'Asymétrie tensionnelle > 20 mmHg entre les 2 bras : évoquer dissection aortique (LR+ ≈ 3,5–5).',
              'Score des marbrures (Ait-Oufella 0–5) ≥ 3 et TRC > 3 s = hypoperfusion / mortalité accrue.',
            ],
          },
          {
            id: 'sc-3-congestion',
            title: 'Congestion & Tamponnade (B3, RHJ, PVJ, pouls paradoxal)',
            badge: 'Fort LR+',
            severity: 'warning',
            summary: 'B3 : LR+ ≈ 11 · RHJ : LR+ ≈ 6,4 (2,2–8,0) · PVJ : LR+ ≈ 5,1 (Wang, JAMA 2005).',
            details: [
              'Pouls paradoxal > 10 mmHg (en cas d’épanchement péricardique) : LR+ 3,3 / LR- 0,03 (Roy, JAMA 2007).',
              'Signe de Kussmaul : absence de collapsus inspiratoire des jugulaires (constriction, IDM VD, EP massive).',
            ],
          },
          {
            id: 'sc-3-souffles',
            title: 'Auscultation & manœuvres dynamiques',
            summary: 'Valsalva majore CMHO (LR+ ≈ 7,6) et PVM ; Rivero-Carvallo (inspiration) majore les souffles droits.',
            details: [
              'RA serré : abolition/diminution de B2 et pouls parvus et tardus.',
              'IPS : normal 0,90–1,30 ; < 0,90 AOMI ; > 1,30 médiacalcose (mesurer pression gros orteil).',
            ],
          },
        ],
      },
      {
        id: 'sc-4-blacklist',
        number: 4,
        title: 'Liste noire & Pièges cliniques',
        tone: 'info',
        nodes: [
          {
            id: 'sc-4-bl1',
            title: 'Signe de Homans & trinitrine : valeur diagnostique nulle',
            summary: 'Homans (LR+ ≈ 1,3) inutile pour la TVP ; trinitrine (LR+ ≈ 1,1) ne prouve pas un SCA.',
            invokeToolIds: ['calc-wells-pe'],
          },
          {
            id: 'sc-4-bl2',
            title: 'Pièges d’exclusion',
            summary: 'Absence de crépitants ≠ absence d’IC ; douleur pariétale reproductible n’exclut pas un SCA (10–15 %).',
          },
        ],
      },
    ],
    sources: [
      {
        title: 'Does this dyspneic patient in the emergency department have congestive heart failure?',
        organizationOrJournal: 'JAMA (Wang CS et al.)',
        publicationYear: 2005,
        evidenceType: 'meta-analyse',
        pmidOrDoi: '16234501 / 10.1001/jama.294.15.1944',
      },
      {
        title: 'Does this patient with a pericardial effusion have cardiac tamponade?',
        organizationOrJournal: 'JAMA (Roy CL et al.)',
        publicationYear: 2007,
        evidenceType: 'meta-analyse',
        pmidOrDoi: '10.1001/jama.297.16.1810',
      },
      {
        title: 'Mottling score predicts survival in septic shock',
        organizationOrJournal: 'Intensive Care Medicine (Ait-Oufella H et al.)',
        publicationYear: 2011,
        evidenceType: 'cohorte',
        pmidOrDoi: '21373821 / 10.1007/s00134-011-2163-y',
      },
      {
        title: '2024 ESC Guidelines for the management of atrial fibrillation',
        organizationOrJournal: 'European Heart Journal (ESC / EACTS)',
        publicationYear: 2024,
        evidenceType: 'recommandation',
        pmidOrDoi: '10.1093/eurheartj/ehae176',
      },
    ],
    lastVerifiedAt: '2026-12-28',
  },
  {
    id: 'semio-respiratoire',
    type: 'semiologie',
    module: 'points-d-appel',
    title: 'Sémiologie Respiratoire & Pleuro-pulmonaire',
    shortTitle: 'Sémio Respi',
    subtitle: 'Mécanique ventilatoire, signes à fort LR+ (matité, Hoover, égophonie) et limites du stéthoscope',
    keywords: [
      'respiratoire', 'pneumo', 'semiologie', 'hoover', 'egophonie', 'matite', 'tympanisme',
      'crepitants', 'sibilants', 'stridor', 'respiration paradoxale', 'aag', 'silence auscultatoire',
      'cyanose', 'hippocratisme', 'epanchement pleural', 'pneumothorax', 'condensation', 'blue',
    ],
    specialties: ['pneumo', 'rea-anesth'],
    contexts: ['urgences', 'ambulatoire', 'rea-bloc'],
    population: 'both',
    isDemoPhase0: true,
    summaryBanner:
      'Regarder la mécanique ventilatoire avant de poser le stéthoscope : FR, signes de lutte et d’épuisement (respiration paradoxale). Un silence auscultatoire dans l’asthme tue.',
    quickToolIds: ['calc-fio2-estimate', 'calc-pf-ratio'],
    blocks: [
      {
        id: 'sr-1-pass',
        number: 1,
        title: 'Passeport & Terrain (Interrogatoire clé)',
        nodes: [
          {
            id: 'sr-1-bpco',
            title: 'Réserve respiratoire & risque MTEV',
            summary: 'BPCO/asthme (O₂ domicile, VNI, exacerbations/réa), tabac/expositions, immunodépression, MTEV.',
            details: [
              'Médicaments pneumotoxiques : amiodarone, méthotrexate, bléomycine, nitrofurantoïne, immunothérapies.',
              'Toujours vérifier la technique d’inhalation (bouffées mal coordonnées = fausse résistance).',
            ],
          },
        ],
      },
      {
        id: 'sr-2-symp',
        number: 2,
        title: 'Symptômes cardinaux & Red flags',
        tone: 'danger',
        nodes: [
          {
            id: 'sr-2-epuis',
            title: 'Signes de lutte et d’épuisement ventilatoire',
            badge: 'Critique',
            severity: 'critical',
            summary: 'Polypnée > 25–30 /min, tirage (LR+ 3,3), trépied → épuisement : respiration paradoxale (LR+ 4,5), bradypnée, pauses.',
            details: [
              'Stridor / cornage inspiratoire = urgence voies aériennes supérieures.',
              'Astérixis = encéphalopathie hypercapnique possible.',
            ],
          },
        ],
      },
      {
        id: 'sr-3-exam',
        number: 3,
        title: 'Examen clinique discriminant (Signes & LR+)',
        nodes: [
          {
            id: 'sr-3-plevre',
            title: 'Épanchement pleural & condensation (LR+ vérifiés)',
            badge: 'Fort LR+',
            summary: 'Matité franche : LR+ 8,7 · Ampliation asymétrique : LR+ 8,1 (Wong, JAMA 2009) · MV ↓ : LR+ 5,2.',
            details: [
              'Pneumonie (Metlay, JAMA 1997) : égophonie LR+ 2,0–8,6 (≈ 4,1 synthèse) ; matité LR+ 2,2–4,3 ; crépitants LR+ 1,6–2,7.',
              'Nuance : le LR+ ≈ 44,1 de l’ampliation asymétrique pour la pneumonie (Diehr 1984 / McGee 2021) a une sensibilité très faible (~4,3 %) : ne jamais exclure sur son absence.',
              'Signe de Hoover (rétraction costale inférieure inspiratoire) : LR+ 4,2 pour BPCO sévère / distension.',
            ],
          },
          {
            id: 'sr-3-synd',
            title: 'Les 4 grands syndromes pleuro-pulmonaires',
            summary: 'VV ↑ = condensation ; VV ↓ + matité = épanchement/atélectasie ; VV ↓ + tympanisme = pneumothorax.',
            details: ['Déviation trachéale controlatérale = signe tardif de PNO compressif : ne jamais l’attendre pour exsuffler.'],
          },
        ],
      },
      {
        id: 'sr-4-blacklist',
        number: 4,
        title: 'Liste noire & Pièges cliniques',
        tone: 'info',
        nodes: [
          {
            id: 'sr-4-bl',
            title: 'Auscultation normale ≠ absence de pneumonie ni d’AAG',
            summary: 'Silence auscultatoire dans l’asthme = AAG imminent ; crépitants absents ≠ pas de pneumonie (Se 20–40 %).',
            details: [
              'Cyanose absente si Hb basse (anémie sévère) : la cyanose apparaît au-delà de 5 g/dL d’Hb réduite.',
              'SpO₂ normale n’exclut ni hypercapnie, ni épuisement, ni intoxication au CO.',
              'En salle bruyante, le POCUS pulmonaire dépasse largement le stéthoscope.',
            ],
          },
        ],
      },
    ],
    sources: [
      {
        title: 'Does this patient have community-acquired pneumonia?',
        organizationOrJournal: 'JAMA (Metlay JP et al.)',
        publicationYear: 1997,
        evidenceType: 'meta-analyse',
        pmidOrDoi: '9356004 / 10.1001/jama.278.17.1440',
      },
      {
        title: 'Does this patient have a pleural effusion?',
        organizationOrJournal: 'JAMA (Wong CL et al.)',
        publicationYear: 2009,
        evidenceType: 'meta-analyse',
        pmidOrDoi: '19155458 / 10.1001/jama.2008.937',
      },
      {
        title: 'Evidence-Based Physical Diagnosis (5th ed.)',
        organizationOrJournal: 'Elsevier (McGee S)',
        publicationYear: 2021,
        evidenceType: 'revue',
      },
    ],
    lastVerifiedAt: '2026-12-28',
  },
  {
    id: 'semio-neuro',
    type: 'semiologie',
    module: 'points-d-appel',
    title: 'Sémiologie Neurologique',
    shortTitle: 'Sémio Neuro',
    subtitle: 'Last Known Well, cinétique évolutive, pyramidal vs périphérique, Babinski et HINTS',
    keywords: [
      'neuro', 'neurologie', 'semiologie', 'avc', 'last known well', 'glasgow', 'gcs', 'barre',
      'mingazzini', 'babinski', 'pyramidal', 'peripherique', 'hints', 'vertige', 'meningite',
      'kernig', 'brudzinski', 'jolt', 'aphasie', 'dysarthrie', 'wernicke', 'vii', 'paralysie faciale',
    ],
    specialties: ['neuro', 'rea-anesth'],
    contexts: ['urgences', 'ambulatoire', 'rea-bloc'],
    population: 'both',
    isDemoPhase0: true,
    summaryBanner:
      'La cinétique donne le mécanisme ; devant tout déficit focal, l’heure exacte du « Last Known Well » prime. En vertige aigu continu : HINTS bat l’IRM précoce.',
    blocks: [
      {
        id: 'sn-1-pass',
        number: 1,
        title: 'Passeport & Terrain (Interrogatoire clé)',
        nodes: [
          {
            id: 'sn-1-t',
            title: 'Latéralité, base cognitive & anticoagulants',
            summary: 'Dernière prise exacte d’AOD / dernier INR (conditionne thrombolyse et réversion).',
            details: [
              'Terrain : séquelles AVC antérieures, épilepsie, immunodépression (opportunistes SNC), cancer (compression médullaire), alcool (Gayet-Wernicke B1, HSD).',
            ],
          },
        ],
      },
      {
        id: 'sn-2-symp',
        number: 2,
        title: 'Cinétique évolutive & Red flags',
        tone: 'danger',
        nodes: [
          {
            id: 'sn-2-kin',
            title: 'La règle d’or temporelle',
            summary: 'Suraigu (sec) = vasculaire/épilepsie/trauma · Aigu (h–j) = infectieux/métabo · Subaigu (sem) = tumoral/compressif.',
            details: [
              'Déficit focal : toujours noter l’heure du « dernier moment vu normal » (Last Known Well).',
            ],
          },
        ],
      },
      {
        id: 'sn-3-exam',
        number: 3,
        title: 'Examen clinique discriminant (Central vs Périphérique)',
        nodes: [
          {
            id: 'sn-3-pyr',
            title: 'Syndrome pyramidal vs neurogène périphérique',
            badge: 'Fort LR+',
            summary: 'Babinski : LR+ ≈ 8,5 pour atteinte centrale. ROT vifs/diffusés + spasticité (flasque en hyperaigu !).',
            details: [
              'Barré (pronator drift) et Mingazzini dépistent un déficit moteur fruste.',
              'GCS (3–15) : toujours détailler Y + V + M + meilleure réponse motrice + pupilles.',
            ],
          },
          {
            id: 'sn-3-hints',
            title: 'HINTS (syndrome vestibulaire aigu continu)',
            summary: 'Head Impulse, Nystagmus, Test of Skew : plus sensible que l’IRM de diffusion précoce (Kattah, Stroke 2009).',
            details: ['Head impulse normal + nystagmus multidirectionnel/vertical + skew deviation = AVC central jusqu’à preuve du contraire.'],
          },
        ],
      },
      {
        id: 'sn-4-blacklist',
        number: 4,
        title: 'Liste noire & Pièges cliniques',
        tone: 'info',
        nodes: [
          {
            id: 'sn-4-mening',
            title: 'Kernig & Brudzinski : sensibilité catastrophique',
            summary: 'Leur absence n’élimine absolument pas une méningite (Se 5–15 %).',
            details: ['Absence de la triade complète (fièvre, raideur de nuque, troubles de vigilance) rend la méningite très peu probable (Attia, JAMA 1999) ; Jolt accentuation : LR+ ≈ 2,2.'],
          },
        ],
      },
    ],
    sources: [
      {
        title: 'Does this adult patient have acute meningitis?',
        organizationOrJournal: 'JAMA (Attia J et al.)',
        publicationYear: 1999,
        evidenceType: 'meta-analyse',
        pmidOrDoi: '10.1001/jama.282.2.175',
      },
      {
        title: 'HINTS to diagnose stroke in the acute vestibular syndrome',
        organizationOrJournal: 'Stroke (Kattah JC et al.)',
        publicationYear: 2009,
        evidenceType: 'cohorte',
        pmidOrDoi: '19762880 / 10.1161/STROKEAHA.109.551234',
      },
      {
        title: 'Guidelines for the Early Management of Patients With Acute Ischemic Stroke',
        organizationOrJournal: 'Stroke (AHA / ASA)',
        publicationYear: 2019,
        evidenceType: 'recommandation',
        pmidOrDoi: '10.1161/STR.0000000000000211',
      },
    ],
    lastVerifiedAt: '2026-12-28',
  },
  {
    id: 'semio-digestif',
    type: 'semiologie',
    module: 'points-d-appel',
    title: 'Sémiologie Digestive & Hépato-Bilio-Pancréatique',
    shortTitle: 'Sémio Digestif',
    subtitle: 'Passeport chirurgical/vasculaire, Carnett, stigmates de cirrhose et pièges extra-digestifs',
    keywords: [
      'digestif', 'abdomen', 'semiologie', 'cirrhose', 'carnett', 'htp', 'cvc', 'angiomes stellaires',
      'ongles de terry', 'asterixis', 'murphy', 'appendicite', 'occlusion', 'bride', 'bariatrique',
      'ischemie mesenterique', 'aaa', 'geu', 'clostridioides', 'ascite', 'pneumoperitoine',
    ],
    specialties: ['hepato-digestif', 'rea-anesth'],
    contexts: ['urgences', 'ambulatoire', 'rea-bloc'],
    population: 'both',
    isDemoPhase0: true,
    summaryBanner:
      'Traquer les cicatrices (occlusion sur bride), le terrain vasculaire (ischémie mésentérique, rupture AAA), la grossesse (GEU) et vérifier tous les orifices herniaires.',
    blocks: [
      {
        id: 'sd-1-pass',
        number: 1,
        title: 'Passeport & Terrain (Interrogatoire clé)',
        nodes: [
          {
            id: 'sd-1-chir',
            title: 'Antécédents chirurgicaux & terrains tueurs',
            summary: 'Laparotomie/cœlio (bride), bariatrique (hernie interne), cirrhose, FA/athérome, DDR.',
            details: [
              'Médicaments : AINS/anticoagulants (ulcère/hémorragie), ATB < 3 mois (Clostridioides difficile), paracétamol, opioïdes.',
              'Alcool : quantité + date/heure de la dernière prise (sevrage / delirium tremens).',
            ],
          },
        ],
      },
      {
        id: 'sd-2-symp',
        number: 2,
        title: 'Symptômes cardinaux & Red flags',
        tone: 'danger',
        nodes: [
          {
            id: 'sd-2-red',
            title: 'Urgences abdominales / ischémiques / hémorragiques',
            badge: "Can't miss",
            severity: 'critical',
            summary: 'Douleur brutale insupportable + abdomen souple chez un patient en FA = ischémie mésentérique !',
            details: [
              'Disparition de la matité pré-hépatique = pneumopéritoine (perforation).',
              'Ecchymoses hémorragiques (Grey-Turner / Cullen) = signes tardifs gravissimes.',
            ],
          },
        ],
      },
      {
        id: 'sd-3-exam',
        number: 3,
        title: 'Examen clinique discriminant (Signes & LR+)',
        nodes: [
          {
            id: 'sd-3-cirr',
            title: 'Stigmates d’hypertension portale & cirrhose',
            badge: 'Fort LR+',
            summary: 'Ongles de Terry : LR+ 16 · CVC : LR+ 11 · Érythème palmaire : LR+ 5,0 · Angiomes stellaires : LR+ 4,3.',
            details: ['Ictère conjonctival visible dès bilirubinémie > 40–50 µmol/L ; astérixis = encéphalopathie hépatique stade II.'],
          },
          {
            id: 'sd-3-pariet',
            title: 'Signe de Carnett (viscéral vs pariétal)',
            summary: 'Douleur majorée lors de la contraction abdominale = origine pariétale ; diminuée = viscérale.',
          },
        ],
      },
      {
        id: 'sd-4-blacklist',
        number: 4,
        title: 'Liste noire & Pièges cliniques',
        tone: 'info',
        nodes: [
          {
            id: 'sd-4-bl',
            title: 'Ne jamais oublier les orifices herniaires ni une cause extra-digestive',
            summary: 'IDM inférieur, pneumopathie basale, acidocétose, torsion/GEU miment un ventre aigu.',
          },
        ],
      },
    ],
    sources: [
      {
        title: 'Does this patient have appendicitis?',
        organizationOrJournal: 'JAMA (Wagner JM et al.)',
        publicationYear: 1996,
        evidenceType: 'meta-analyse',
        pmidOrDoi: '8918857 / 10.1001/jama.1996.03540190061030',
      },
      {
        title: 'Does this patient have acute cholecystitis?',
        organizationOrJournal: 'JAMA (Trowbridge RL et al.)',
        publicationYear: 2003,
        evidenceType: 'meta-analyse',
        pmidOrDoi: '12503981 / 10.1001/jama.289.1.80',
      },
      {
        title: 'AASLD Practice Guidance on portal hypertension and varices in cirrhosis',
        organizationOrJournal: 'Hepatology (AASLD, Kaplan / Garcia-Tsao)',
        publicationYear: 2024,
        evidenceType: 'recommandation',
      },
      {
        title: 'ACG Clinical Guideline: Management of Acute Pancreatitis',
        organizationOrJournal: 'American Journal of Gastroenterology (ACG)',
        publicationYear: 2024,
        evidenceType: 'recommandation',
      },
    ],
    lastVerifiedAt: '2026-12-28',
  },
  {
    id: 'semio-nephro-uro',
    type: 'semiologie',
    module: 'points-d-appel',
    title: 'Sémiologie Néphro-Urologique & Volémie',
    shortTitle: 'Sémio Néphro-Uro',
    subtitle: 'Triple Whammy, évaluation réelle de la volémie, globe urinaire (BladderScan) et torsion scrotale',
    keywords: [
      'nephro', 'uro', 'semiologie', 'volemie', 'deshydratation', 'aisselles seches', 'triple whammy',
      'globe urinaire', 'rau', 'bladderscan', 'giordano', 'colique nephretique', 'torsion testiculaire',
      'prehn', 'gouverneur', 'oligurie', 'anurie', 'metformine', 'ira',
    ],
    specialties: ['nephro', 'rea-anesth'],
    contexts: ['urgences', 'ambulatoire', 'rea-bloc'],
    population: 'both',
    isDemoPhase0: true,
    summaryBanner:
      'Toujours comparer à la créatinine de base, traquer le Triple Whammy (AINS + IEC/ARA2 + diurétique) et vérifier la vessie au BladderScan plutôt qu’à la main.',
    quickToolIds: ['calc-pf-ratio'],
    blocks: [
      {
        id: 'snu-1-pass',
        number: 1,
        title: 'Passeport & Terrain (Interrogatoire clé)',
        nodes: [
          {
            id: 'snu-1-base',
            title: 'Fonction rénale de base & « Triple Whammy »',
            summary: 'Créat/DFG antérieurs, matériel (sonde JJ, néphrostomie), BMR urinaires.',
            details: [
              'Stopper immédiatement AINS + IEC/ARA2 + diurétiques en cas de déshydratation/fièvre/diarrhée.',
              'Accumulation si IRA : metformine (acidose lactique), digoxine, AOD, HBPM, colchicine, morphine.',
              'Rétention : anticholinergiques, tricycliques, opioïdes, neuroleptiques, α-stimulants.',
            ],
          },
        ],
      },
      {
        id: 'snu-2-symp',
        number: 2,
        title: 'Symptômes cardinaux & Red flags',
        tone: 'danger',
        nodes: [
          {
            id: 'snu-2-cn',
            title: 'Pièges mimant une colique néphrétique & urgence scrotale',
            badge: "Can't miss",
            severity: 'critical',
            summary: 'Éliminer une rupture/fissuration d’AAA (sujet > 50 ans) et une CN fébrile/obstructive (drainage urgent !).',
            details: ['Douleur testiculaire brutale : testicule ascensionné/horizontalisé (signe du Gouverneur) = torsion jusqu’à preuve du contraire (urgence < 6 h).'],
          },
        ],
      },
      {
        id: 'snu-3-exam',
        number: 3,
        title: 'Examen clinique discriminant (Signes & LR+)',
        nodes: [
          {
            id: 'snu-3-vol',
            title: 'Volémie : ce qui marche vraiment',
            summary: 'Sécheresse axillaire : LR+ 2,8 (bien plus fiable que le pli cutané chez le sujet âgé !).',
            details: [
              'Hypovolémie : variation orthostatique FC/TA, jugulaires plates à 0°, TRC > 3 s.',
              'Surcharge : OMI, turgescence jugulaire, RHJ (LR+ ≈ 6,4), crépitants bilatéraux.',
            ],
          },
          {
            id: 'snu-3-globe',
            title: 'Globe urinaire : limite de l’examen manuel',
            summary: 'Sensibilité clinique < 50–60 % (obèse, globe chronique indolore) → BladderScan / POCUS systématique.',
          },
        ],
      },
      {
        id: 'snu-4-blacklist',
        number: 4,
        title: 'Liste noire & Pièges cliniques',
        tone: 'info',
        nodes: [
          {
            id: 'snu-4-bl',
            title: 'Ne jamais se fier au signe de Prehn ni au pli cutané du sujet âgé',
            summary: 'Le signe de Prehn est peu fiable seul ; la peau sénile mime un pli cutané persistant sans déshydratation.',
          },
        ],
      },
    ],
    sources: [
      {
        title: 'KDIGO Clinical Practice Guideline for Acute Kidney Injury',
        organizationOrJournal: 'Kidney International Supplements (KDIGO)',
        publicationYear: 2012,
        evidenceType: 'recommandation',
        pmidOrDoi: '10.1038/kisup.2012.1',
      },
      {
        title: 'EAU Guidelines on Urolithiasis',
        organizationOrJournal: 'European Association of Urology (EAU)',
        publicationYear: 2024,
        evidenceType: 'recommandation',
      },
      {
        title: 'Evidence-Based Physical Diagnosis (5th ed.)',
        organizationOrJournal: 'Elsevier (McGee S)',
        publicationYear: 2021,
        evidenceType: 'revue',
      },
    ],
    lastVerifiedAt: '2026-12-28',
  },
  {
    id: 'semio-infectio',
    type: 'semiologie',
    module: 'points-d-appel',
    title: 'Sémiologie Infectieuse & Sepsis',
    shortTitle: 'Sémio Infectio',
    subtitle: 'Terrain immunitaire, risque BMR, microcirculation (TRC, marbrures), portes d’entrée et Duke',
    keywords: [
      'infectio', 'sepsis', 'semiologie', 'bmr', 'neutropenie', 'aplasie', 'marbrures', 'trc',
      'andromeda', 'qsofa', 'endocardite', 'osler', 'janeway', 'choc toxinique', 'purpura fulminans',
      'paludisme', 'voyage', 'allergie penicilline',
    ],
    specialties: ['infectio', 'rea-anesth'],
    contexts: ['urgences', 'ambulatoire', 'rea-bloc'],
    population: 'both',
    isDemoPhase0: true,
    summaryBanner:
      'Évaluer en 60 secondes la microcirculation (TRC, marbrures) et traquer les terrains à risque vital immédiat (neutropénie J7–J14, asplénie, matériel étranger, voyage récent).',
    blocks: [
      {
        id: 'si-1-pass',
        number: 1,
        title: 'Passeport & Terrain (Interrogatoire clé)',
        nodes: [
          {
            id: 'si-1-im',
            title: 'Immunité, matériel étranger & BMR',
            summary: 'Chimiothérapie récente (nadir J7–J14), PAC/PICC/prothèse/sonde JJ, déconstruire les fausses allergies à la pénicilline.',
            details: ['Enquête voyage (< 3 mois → paludisme jusqu’à preuve du contraire !), tiques, animaux, climatisation (légionellose), sexualité, usage IV.'],
          },
        ],
      },
      {
        id: 'si-2-symp',
        number: 2,
        title: 'Gravité immédiate & Red flags',
        tone: 'danger',
        nodes: [
          {
            id: 'si-2-shock',
            title: 'Microcirculation & purpura fulminans',
            badge: 'Critique',
            severity: 'critical',
            summary: 'TRC > 3 s (ANDROMEDA-SHOCK), marbrures ≥ 3 (Ait-Oufella), pression pulsée élargie + extrémités chaudes.',
            details: ['Purpura fébrile avec ≥ 1 élément nécrotique/ecchymotique > 3 mm → entourer au stylo + Ceftriaxone IV/IM immédiate.'],
          },
        ],
      },
      {
        id: 'si-3-exam',
        number: 3,
        title: 'Examen clinique discriminant',
        nodes: [
          {
            id: 'si-3-duke',
            title: 'Stigmates d’endocardite (Duke) & choc toxinique',
            summary: 'Osler (douloureux pulpe) vs Janeway (indolore paumes/plantes), Roth, hémorragies en flammèches.',
            details: ['Choc toxinique : érythrodermie « coup de soleil » + hyperhémie conjonctivale → spéculum systématique (tampon/coupe oublié !).'],
          },
        ],
      },
      {
        id: 'si-4-blacklist',
        number: 4,
        title: 'Liste noire & Pièges cliniques',
        tone: 'info',
        nodes: [
          {
            id: 'si-4-qsofa',
            title: 'qSOFA 0 ou 1 ≠ absence de sepsis',
            summary: 'Le qSOFA manque de sensibilité : ne jamais écarter un sepsis sans vérifier TRC, lactates, diurèse et tachycardie.',
          },
        ],
      },
    ],
    sources: [
      {
        title: 'Surviving Sepsis Campaign: international guidelines for management of sepsis and septic shock 2021',
        organizationOrJournal: 'Intensive Care Medicine (Evans L et al.)',
        publicationYear: 2021,
        evidenceType: 'recommandation',
        pmidOrDoi: '34553316 / 10.1007/s00134-021-06506-y',
      },
      {
        title: 'Mottling score predicts survival in septic shock',
        organizationOrJournal: 'Intensive Care Medicine (Ait-Oufella H et al.)',
        publicationYear: 2011,
        evidenceType: 'cohorte',
        pmidOrDoi: '21373821 / 10.1007/s00134-011-2163-y',
      },
    ],
    lastVerifiedAt: '2026-12-28',
  },
  {
    id: 'semio-hemato',
    type: 'semiologie',
    module: 'points-d-appel',
    title: 'Sémiologie Hématologique & Hémostase',
    shortTitle: 'Sémio Hémato',
    subtitle: 'Asplénie/drépanocytose, pâleur conjonctivale, hémostase primaire vs coagulation et Khellaf',
    keywords: [
      'hemato', 'hematologie', 'semiologie', 'anemie', 'paleur', 'conjonctives', 'purpura',
      'khellaf', 'bulles hemorragiques', 'asplenie', 'drepanocytose', 'hemostase', 'hemarthrose',
      'psoas', 'adenopathie', 'splenomegalie', 'pemberton', 'syndrome cave superieur', 'civd', 'mat',
    ],
    specialties: ['hemato', 'rea-anesth'],
    contexts: ['urgences', 'ambulatoire', 'rea-bloc'],
    population: 'both',
    isDemoPhase0: true,
    summaryBanner:
      'Identifier d’emblée asplénie, drépanocytose et chimiothérapie récente. Devant un purpura : vitropression + inspection intrabuccale (bulles hémorragiques = urgence).',
    blocks: [
      {
        id: 'sh-1-pass',
        number: 1,
        title: 'Passeport & Terrain (Interrogatoire clé)',
        nodes: [
          {
            id: 'sh-1-terr',
            title: 'Terrains à risque vital immédiat',
            summary: 'Asplénie, drépanocytose, aplasie/chimiothérapie, hémophilie/Willebrand, RAI positives, anticoagulants.',
          },
        ],
      },
      {
        id: 'sh-2-symp',
        number: 2,
        title: 'Syndromes cardinaux & Red flags',
        tone: 'danger',
        nodes: [
          {
            id: 'sh-2-bleed',
            title: 'Hémostase primaire vs Coagulation & score de Khellaf',
            badge: 'Critique',
            severity: 'critical',
            summary: 'Bulles hémorragiques intrabuccales = risque imminent d’hémorragie intracrânienne !',
            details: [
              'Hémostase primaire : saignement immédiat cutanéo-muqueux (pétéchies, épistaxis).',
              'Coagulation : saignement retardé profond (hémarthrose, hématome du psoas → flexum hanche).',
            ],
          },
          {
            id: 'sh-2-scs',
            title: 'Syndrome cave supérieur (signe de Pemberton)',
            summary: 'Congestion faciale/cyanose majorée à l’élévation des bras.',
          },
        ],
      },
      {
        id: 'sh-3-exam',
        number: 3,
        title: 'Examen clinique discriminant (Signes & LR+)',
        nodes: [
          {
            id: 'sh-3-paleur',
            title: 'Où chercher la pâleur (Hb < 9–11 g/dL) ?',
            summary: 'Conjonctives palpébrales : LR+ 4,5 / LR- 0,6 · Lit unguéal / muqueuse buccale : LR+ 2,0–3,0.',
          },
        ],
      },
      {
        id: 'sh-4-blacklist',
        number: 4,
        title: 'Liste noire & Pièges cliniques',
        tone: 'info',
        nodes: [
          {
            id: 'sh-4-bl',
            title: 'La tolérance prime sur le chiffre d’Hb',
            summary: 'Une anémie aiguë à 9 g/dL peut tuer avant une anémie chronique à 5–6 g/dL ; ne jamais négliger un angor fonctionnel ou une confusion.',
          },
        ],
      },
    ],
    sources: [
      {
        title: 'Towards definition, clinical and laboratory criteria, and a scoring system for DIC',
        organizationOrJournal: 'Thrombosis and Haemostasis (ISTH SSC, Taylor FB et al.)',
        publicationYear: 2001,
        evidenceType: 'recommandation',
        pmidOrDoi: '11816725 / 10.1055/s-0037-1616168',
      },
      {
        title: 'Evaluation of D-dimer in the diagnosis of suspected deep-vein thrombosis',
        organizationOrJournal: 'New England Journal of Medicine (Wells PS et al.)',
        publicationYear: 2003,
        evidenceType: 'cohorte',
        pmidOrDoi: '14507948 / 10.1056/NEJMoa023153',
      },
    ],
    lastVerifiedAt: '2026-12-28',
  },
  {
    id: 'semio-endocrino',
    type: 'semiologie',
    module: 'points-d-appel',
    title: 'Sémiologie Endocrinienne & Métabolique',
    shortTitle: 'Sémio Endocrino',
    subtitle: 'DT1/iSGLT2, insuffisance surrénale, signes thyroïdiens à fort LR+ et pied diabétique',
    keywords: [
      'endocrino', 'metabolique', 'semiologie', 'diabete', 'dt1', 'isglt2', 'acidocetose', 'ehh',
      'hypoglycemie', 'whipple', 'surrenale', 'addison', 'corticoides', 'thyroide', 'dalrymple',
      'von graefe', 'pied diabétique', 'monofilament', 'charcot', 'probe to bone', 'metformine',
    ],
    specialties: ['endocrino', 'general'],
    contexts: ['urgences', 'ambulatoire', 'rea-bloc'],
    population: 'both',
    isDemoPhase0: true,
    summaryBanner:
      'Ne JAMAIS arrêter l’insuline basale d’un DT1, penser à l’acidocétose euglycémique sous iSGLT2 et traquer une insuffisance surrénale après corticothérapie prolongée.',
    blocks: [
      {
        id: 'se-1-pass',
        number: 1,
        title: 'Passeport & Terrain (Interrogatoire clé)',
        nodes: [
          {
            id: 'se-1-meds',
            title: 'Pièges pharmacologiques modernes',
            summary: 'iSGLT2 (acidocétose euglycémique), immunothérapies, amiodarone, lithium, metformine (IRA), corticoïdes même arrêtés.',
          },
        ],
      },
      {
        id: 'se-2-symp',
        number: 2,
        title: 'Tableaux cardinaux & Red flags',
        tone: 'danger',
        nodes: [
          {
            id: 'se-2-urg',
            title: 'Urgences glycémiques & hormonales',
            badge: "Can't miss",
            severity: 'critical',
            summary: 'Triade de Whipple (hypoglycémie), ACD (même si glycémie modérée sous iSGLT2 !), EHH, insuffisance surrénale aiguë, crise thyrotoxique.',
          },
        ],
      },
      {
        id: 'se-3-exam',
        number: 3,
        title: 'Examen clinique discriminant (Signes & LR+)',
        nodes: [
          {
            id: 'se-3-thyr',
            title: 'Hyperthyroïdie & hypothyroïdie (McGee)',
            badge: 'Fort LR+',
            summary: 'Rétraction palpébrale (Dalrymple) : LR+ 31,5 · von Graefe : LR+ 17,6 · Tremblement fin : LR+ 11,4.',
            details: ['Peau chaude/moite : LR+ 6,8 · Tachycardie repos > 90 : LR+ 4,4. Hypothyroïdie : peau sèche/froide LR+ 4,7, voix rauque LR+ 4,2.'],
          },
          {
            id: 'se-3-pied',
            title: 'Pied diabétique (sauver des jambes)',
            summary: 'Monofilament 10 g + diapason 128 Hz + Probe-to-Bone + piège du pied de Charcot aigu.',
            details: ['Attention : médiacalcose → IPS > 1,30 ininterprétable.'],
          },
        ],
      },
      {
        id: 'se-4-blacklist',
        number: 4,
        title: 'Liste noire & Pièges cliniques',
        tone: 'info',
        nodes: [
          {
            id: 'se-4-bl',
            title: 'Arrêt de la basale DT1 & pied rouge non infecté',
            summary: 'Un DT1 à jeun a toujours besoin de sa basale ; un pied rouge chaud indolore sans plaie peut être un Charcot aigu.',
          },
        ],
      },
    ],
    sources: [
      {
        title: 'Hyperglycemic Crises in Adults With Diabetes: A Consensus Report',
        organizationOrJournal: 'Diabetes Care (ADA / EASD / JBDS, Umpierrez GE et al.)',
        publicationYear: 2024,
        evidenceType: 'recommandation',
        pmidOrDoi: '39052901 / 10.2337/dci24-0032',
      },
      {
        title: 'Evidence-Based Physical Diagnosis (5th ed.)',
        organizationOrJournal: 'Elsevier (McGee S)',
        publicationYear: 2021,
        evidenceType: 'revue',
      },
    ],
    lastVerifiedAt: '2026-12-28',
  },
  {
    id: 'semio-locomoteur',
    type: 'semiologie',
    module: 'points-d-appel',
    title: 'Sémiologie Locomotrice (Rhumato & Traumato)',
    shortTitle: 'Sémio Locomoteur',
    subtitle: 'Prothèse/arthrite septique, syndrome des loges, critères d’Ottawa et tests articulaires',
    keywords: [
      'locomoteur', 'rhumato', 'traumato', 'semiologie', 'arthrite septique', 'syndrome des loges',
      'ottawa', 'cheville', 'genou', 'lcp', 'posterior sag', 'prothese', 'fluoroquinolones',
      'achille', 'mecanique', 'inflammatoire', 'vasculo nerveux', 'queue de cheval',
    ],
    specialties: ['locomoteur', 'trauma'],
    contexts: ['urgences', 'ambulatoire'],
    population: 'both',
    isDemoPhase0: true,
    summaryBanner:
      'Active + passive limitée dans tous les plans = intra-articulaire. Aucune clinique ne distingue arthrite septique et goutte : ponction obligatoire avant antibiothérapie.',
    blocks: [
      {
        id: 'sl-1-pass',
        number: 1,
        title: 'Passeport & Terrain (Interrogatoire clé)',
        nodes: [
          {
            id: 'sl-1-terr',
            title: 'Prothèses, corticoïdes & fluoroquinolones',
            summary: 'Prothèse/ostéosynthèse, immunodépression (masque la fièvre), anticoagulants (hémarthrose, loges), fluoroquinolones (rupture Achille).',
          },
        ],
      },
      {
        id: 'sl-2-symp',
        number: 2,
        title: 'Urgences & Red flags',
        tone: 'danger',
        nodes: [
          {
            id: 'sl-2-urg',
            title: 'Arthrite septique & syndrome des loges (< 6 h)',
            badge: 'Urgence',
            severity: 'critical',
            summary: 'Douleur exquise à la micromobilisation passive (arthrite) ; douleur disproportionnée à l’étirement passif (loges).',
            details: ['Bilan vasculo-nerveux distal systématique avant ET après toute réduction.'],
          },
        ],
      },
      {
        id: 'sl-3-exam',
        number: 3,
        title: 'Examen clinique discriminant (Règles validées & LR+)',
        nodes: [
          {
            id: 'sl-3-ott',
            title: 'Critères d’Ottawa & genou (LCP)',
            summary: 'Ottawa cheville/pied/genou (Stiell, JAMA 1994) ; signe de l’avalement TTA / tiroir postérieur (LCP : LR+ ≈ 21).',
            details: ['Douleur mécanique (diurne, < 30 min) vs inflammatoire (2e partie de nuit, dérouillage > 30–45 min).'],
          },
        ],
      },
      {
        id: 'sl-4-blacklist',
        number: 4,
        title: 'Liste noire & Pièges cliniques',
        tone: 'info',
        nodes: [
          {
            id: 'sl-4-bl',
            title: 'Ne jamais antibioter une suspicion d’arthrite septique avant ponction',
            summary: 'La ponction articulaire est indispensable (sauf indication vitale de choc septique non contrôlable).',
          },
        ],
      },
    ],
    sources: [
      {
        title: 'Implementation of the Ottawa ankle rules',
        organizationOrJournal: 'JAMA (Stiell IG et al.)',
        publicationYear: 1994,
        evidenceType: 'cohorte',
        pmidOrDoi: '8125086 / 10.1001/jama.1994.03510350065036',
      },
      {
        title: 'The Canadian C-spine rule for radiography in alert and stable trauma patients',
        organizationOrJournal: 'JAMA (Stiell IG et al.)',
        publicationYear: 2001,
        evidenceType: 'cohorte',
        pmidOrDoi: '11597285 / 10.1001/jama.286.15.1841',
      },
    ],
    lastVerifiedAt: '2026-12-28',
  },
  {
    id: 'semio-dermato',
    type: 'semiologie',
    module: 'points-d-appel',
    title: 'Sémiologie Dermatologique',
    shortTitle: 'Sémio Dermato',
    subtitle: 'Vitropression, Nikolsky, Darier, fasciite nécrosante, purpura fulminans, Lyell/DRESS et brûlures',
    keywords: [
      'dermato', 'dermatologie', 'semiologie', 'vitropression', 'nikolsky', 'darier',
      'fasciite necrosante', 'dhbn', 'erysipele', 'purpura fulminans', 'lyell', 'sjs', 'dress',
      'brulure', 'wallace', 'grosse jambe rouge', 'toxidermie', 'abces',
    ],
    specialties: ['dermato-chir', 'infectio'],
    contexts: ['urgences', 'ambulatoire'],
    population: 'both',
    isDemoPhase0: true,
    summaryBanner:
      '4 urgences vitales qui tuent par la peau : Purpura fulminans, Fasciite nécrosante (DHBN), Toxidermies graves (Lyell/DRESS) et Anaphylaxie.',
    blocks: [
      {
        id: 'sde-1-pass',
        number: 1,
        title: 'Passeport & Enquête médicamenteuse',
        nodes: [
          {
            id: 'sde-1-med',
            title: 'Chronologie médicamenteuse & terrain nécrosant',
            summary: 'Tout médicament introduit dans les 8 dernières semaines (clé des toxidermies).',
            details: ['Terrains à risque : diabète, AOMI, lymphœdème, usage IV, immunodépression, phototype clair/UV.'],
          },
        ],
      },
      {
        id: 'sde-2-symp',
        number: 2,
        title: 'Urgences vitales dermatologiques',
        tone: 'danger',
        nodes: [
          {
            id: 'sde-2-dhbn',
            title: 'Fasciite nécrosante (DHBN) vs Érysipèle',
            badge: "Can't miss",
            severity: 'critical',
            summary: 'Limites floues, lividités/bulles hémorragiques, nécrose, douleur disproportionnée, extension rapide.',
            details: ['Entourer les bords au stylo toutes les heures ! Crépitation sous-cutanée : Sp > 95 %, mais Se ≈ 15–20 % seulement.'],
          },
          {
            id: 'sde-2-tox',
            title: 'Purpura fulminans & Lyell / DRESS',
            severity: 'critical',
            summary: 'Purpura fébrile > 3 mm nécrotique → Ceftriaxone immédiate ; Nikolsky positif / atteinte muqueuse → Lyell/SJS.',
          },
        ],
      },
      {
        id: 'sde-3-exam',
        number: 3,
        title: 'Manœuvres clés & Brûlures',
        nodes: [
          {
            id: 'sde-3-man',
            title: 'Vitropression, Nikolsky & Darier',
            summary: 'Vitropression (ne s’efface pas = purpura) · Nikolsky (cisaillement cutané) · Darier (mastocytose).',
          },
          {
            id: 'sde-3-brul',
            title: 'Surface cutanée brûlée (2e et 3e degrés uniquement !)',
            summary: 'Règle des 9 de Wallace (adulte) et paume + doigts joints du patient ≈ 1 %.',
          },
        ],
      },
      {
        id: 'sde-4-blacklist',
        number: 4,
        title: 'Liste noire & Pièges cliniques',
        tone: 'info',
        nodes: [
          {
            id: 'sde-4-bl',
            title: 'Ne jamais compter le 1er degré dans la SCB ni se rassurer sans crépitation',
            summary: '80 % des fasciites nécrosantes n’ont pas de crépitation sous-cutanée.',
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
        title: 'Evidence-Based Physical Diagnosis (5th ed.)',
        organizationOrJournal: 'Elsevier (McGee S)',
        publicationYear: 2021,
        evidenceType: 'revue',
      },
    ],
    lastVerifiedAt: '2026-12-28',
  },
  {
    id: 'semio-orl-ophtalmo',
    type: 'semiologie',
    module: 'points-d-appel',
    title: 'Sémiologie ORL, Ophtalmo & Stomato',
    shortTitle: 'Sémio ORL/Opht',
    subtitle: 'Airway/phlegmon/mastoïdite, acuité visuelle, GFA, fluorescéine et cellulite orbitaire',
    keywords: [
      'orl', 'ophtalmo', 'stomato', 'semiologie', 'oeil rouge', 'gfa', 'fluoresceine', 'trismus',
      'phlegmon', 'mastoidite', 'weber', 'epistaxis', 'lentilles', 'cellulite orbitaire', 'dysphonie',
      'acuite visuelle',
    ],
    specialties: ['orl-ophtalmo', 'general'],
    contexts: ['urgences', 'ambulatoire'],
    population: 'both',
    isDemoPhase0: true,
    summaryBanner:
      'L’acuité visuelle œil par œil est le « paramètre vital » de l’œil. Traquer le port de lentilles, les collyres corticoïdes, et toute obstruction des voies aériennes supérieures.',
    blocks: [
      {
        id: 'so-1-pass',
        number: 1,
        title: 'Passeport & Terrain (Interrogatoire clé)',
        nodes: [
          {
            id: 'so-1-med',
            title: 'Lentilles, collyres corticoïdes & biphosphonates',
            summary: 'Collyres corticoïdes = désastre sur herpès/kératite ; biphosphonates = ostéonécrose mâchoire ; anticoagulants (épistaxis).',
          },
        ],
      },
      {
        id: 'so-2-symp',
        number: 2,
        title: 'Urgences vitales & fonctionnelles',
        tone: 'danger',
        nodes: [
          {
            id: 'so-2-air',
            title: 'Voies aériennes, cellulite orbitaire & dysphonie > 3 sem',
            badge: "Can't miss",
            severity: 'critical',
            summary: 'Trismus + déviation luette = phlegmon ; comblement rétro-auriculaire = mastoïdite ; BAV + oculomotricité douloureuse/exophtalmie = cellulite orbitaire.',
            details: ['Dysphonie > 3 semaines (fumeur) → nasofibroscopie obligatoire.'],
          },
        ],
      },
      {
        id: 'so-3-exam',
        number: 3,
        title: 'Examen clinique discriminant',
        nodes: [
          {
            id: 'so-3-opht',
            title: 'Examen ophtalmologique au lit du malade',
            summary: 'Acuité visuelle systématique, palpation bidigitale du globe (bille de bois = GFA), fluorescéine + lumière bleue, éversion paupière supérieure.',
          },
          {
            id: 'so-3-weber',
            title: 'Weber (512 Hz)',
            summary: 'Latéralisé côté malade = surdité de transmission ; côté sain = surdité de perception.',
          },
        ],
      },
      {
        id: 'so-4-blacklist',
        number: 4,
        title: 'Liste noire & Pièges cliniques',
        tone: 'info',
        nodes: [
          {
            id: 'so-4-bl',
            title: 'Ne jamais prescrire de collyre corticoïde ou anesthésique sans avis ophtalmo',
            summary: 'Risque de perforation cornéenne (ulcère herpétique) ou de lésions trophiques majeures.',
          },
        ],
      },
    ],
    sources: [
      {
        title: 'Empirical validation of guidelines for the management of pharyngitis in children and adults',
        organizationOrJournal: 'JAMA (McIsaac WJ et al.)',
        publicationYear: 2004,
        evidenceType: 'cohorte',
        pmidOrDoi: '15069046 / 10.1001/jama.291.13.1587',
      },
      {
        title: 'Primary Angle-Closure Disease Preferred Practice Pattern',
        organizationOrJournal: 'Ophthalmology (AAO)',
        publicationYear: 2021,
        evidenceType: 'recommandation',
        pmidOrDoi: '10.1016/j.ophtha.2020.10.021',
      },
    ],
    lastVerifiedAt: '2026-12-28',
  },
  {
    id: 'semio-gyneco',
    type: 'semiologie',
    module: 'points-d-appel',
    title: 'Sémiologie Gynécologique',
    shortTitle: 'Sémio Gynéco',
    subtitle: 'Éliminer une GEU, spéculum utile, toucher bimanuel strictement indiqué et cri du Douglas',
    keywords: [
      'gyneco', 'gynecologie', 'semiologie', 'geu', 'beta hcg', 'torsion annexe', 'salpingite',
      'igh', 'fitz hugh curtis', 'speculum', 'douglas', 'metrorragie', 'post menopausique',
    ],
    specialties: ['gyneco-obs'],
    contexts: ['urgences', 'ambulatoire'],
    population: 'adult',
    isDemoPhase0: true,
    summaryBanner:
      'Toute femme en âge de procréer avec douleur pelvienne ou métrorragie est enceinte (GEU) jusqu’à preuve du contraire (β-hCG). Privilégier le spéculum avant un TV systématique.',
    blocks: [
      {
        id: 'sg-1-pass',
        number: 1,
        title: 'Passeport & Terrain (Interrogatoire clé)',
        nodes: [
          {
            id: 'sg-1-stat',
            title: 'DDR, contraception, IST & ménopause',
            summary: 'Toute métrorragie post-ménopausique = cancer de l’endomètre jusqu’à preuve du contraire.',
            details: ['Facteurs de risque GEU : antécédent d’IGH/Chlamydia, chirurgie tubaire, DIU en place.'],
          },
        ],
      },
      {
        id: 'sg-2-symp',
        number: 2,
        title: 'Urgences & Red flags',
        tone: 'danger',
        nodes: [
          {
            id: 'sg-2-urg',
            title: 'GEU rompue, torsion d’annexe & Fitz-Hugh-Curtis',
            badge: "Can't miss",
            severity: 'critical',
            summary: 'Douleur pelvienne brutale + signes d’hypovolémie = GEU rompue ; douleur HCD + fièvre pelvienne = Fitz-Hugh-Curtis.',
          },
        ],
      },
      {
        id: 'sg-3-exam',
        number: 3,
        title: 'Examen clinique discriminant',
        nodes: [
          {
            id: 'sg-3-spec',
            title: 'Consentement, chaperon, spéculum & TV bimanuel ciblé',
            summary: 'Cri du Douglas = épanchement péritonéal (hémopéritoine sur GEU rompue, abcès).',
            details: ['Toujours vessie vide et explication de chaque geste avant l’examen.'],
          },
        ],
      },
      {
        id: 'sg-4-blacklist',
        number: 4,
        title: 'Liste noire & Pièges cliniques',
        tone: 'info',
        nodes: [
          {
            id: 'sg-4-bl',
            title: 'Ne pas se fier au seul TV pour éliminer une masse ou une torsion',
            summary: 'Sensibilité très médiocre du TV pour les masses annexielles : l’échographie pelvienne prime.',
          },
        ],
      },
    ],
    sources: [
      {
        title: 'ACOG Practice Bulletin No. 193: Tubal Ectopic Pregnancy',
        organizationOrJournal: 'Obstetrics & Gynecology (ACOG)',
        publicationYear: 2018,
        evidenceType: 'recommandation',
        pmidOrDoi: '29470343 / 10.1097/AOG.0000000000002560',
      },
    ],
    lastVerifiedAt: '2026-12-28',
  },
  {
    id: 'semio-obstetrique',
    type: 'semiologie',
    module: 'points-d-appel',
    title: 'Sémiologie Obstétricale',
    shortTitle: 'Sémio Obstétrique',
    subtitle: 'Terme en SA, DLG ≥ 20 SA, métrorragies T2/T3, pré-éclampsie/HELLP et CI absolue du TV',
    keywords: [
      'obstetrique', 'grossesse', 'semiologie', 'preeclampsie', 'eclampsie', 'hellp', 'hrp',
      'placenta praevia', 'rupture uterine', 'dlg', 'hauteur uterine', 'bcf', 'post partum', 'hpp',
    ],
    specialties: ['gyneco-obs', 'rea-anesth'],
    contexts: ['urgences', 'ambulatoire', 'rea-bloc'],
    population: 'adult',
    isDemoPhase0: true,
    summaryBanner:
      'Toujours connaître le terme exact (SA), la localisation placentaire et installer en décubitus latéral gauche dès 20 SA. CONTRE-INDICATION formelle au TV sur métrorragies T2/T3.',
    blocks: [
      {
        id: 'sobs-1-pass',
        number: 1,
        title: 'Passeport Obstétrical',
        nodes: [
          {
            id: 'sobs-1-sa',
            title: 'Terme en SA, placenta, Rhésus & utérus cicatriciel',
            summary: 'Vérifier ABO/RhD + RAI, localisation placentaire (prævia/accreta), césarienne antérieure, Streptocoque B.',
          },
        ],
      },
      {
        id: 'sobs-2-symp',
        number: 2,
        title: 'Urgences materno-fœtales & Red flags',
        tone: 'danger',
        nodes: [
          {
            id: 'sobs-2-bleed',
            title: 'Métrorragies T2/T3 : Prævia vs HRP vs Rupture utérine',
            badge: "Can't miss",
            severity: 'critical',
            summary: 'Prævia : rouge vif indolore · HRP : noirâtre + utérus de bois + choc disproportionné · Rupture : utérus cicatriciel.',
          },
          {
            id: 'sobs-2-pe',
            title: 'Pré-éclampsie, éclampsie & HELLP (jusqu’à 6 sem post-partum !)',
            severity: 'critical',
            summary: 'Céphalées, phosphènes, acouphènes, barre épigastrique, ROT vifs/polycinétiques, protéinurie BU ≥ 2+, crépitants (OAP).',
          },
        ],
      },
      {
        id: 'sobs-3-exam',
        number: 3,
        title: 'Examen clinique adapté',
        nodes: [
          {
            id: 'sobs-3-pos',
            title: 'Décubitus latéral gauche (15–30°), HU, tonus utérin & BCF',
            summary: 'Décompression cave inférieure dès 20 SA ; BCF normaux 110–160 /min ; spéculum doux et stérile.',
          },
        ],
      },
      {
        id: 'sobs-4-blacklist',
        number: 4,
        title: 'Contre-indication absolue',
        tone: 'info',
        nodes: [
          {
            id: 'sobs-4-tv',
            title: 'JAMAIS de toucher vaginal avant échographie sur métrorragies T2/T3',
            summary: 'Risque d’hémorragie cataclysmique sur placenta prævia.',
          },
        ],
      },
    ],
    sources: [
      {
        title: 'ACOG Practice Bulletin No. 222: Gestational Hypertension and Preeclampsia',
        organizationOrJournal: 'Obstetrics & Gynecology (ACOG)',
        publicationYear: 2020,
        evidenceType: 'recommandation',
        pmidOrDoi: '32443079 / 10.1097/AOG.0000000000003891',
      },
      {
        title: 'ACOG Practice Bulletin No. 183: Postpartum Hemorrhage',
        organizationOrJournal: 'Obstetrics & Gynecology (ACOG)',
        publicationYear: 2017,
        evidenceType: 'recommandation',
        pmidOrDoi: '28937571 / 10.1097/AOG.0000000000002351',
      },
    ],
    lastVerifiedAt: '2026-12-28',
  },
  {
    id: 'semio-psychiatrie',
    type: 'semiologie',
    module: 'points-d-appel',
    title: 'Sémiologie Psychiatrique & État Mental (MSE)',
    shortTitle: 'Sémio Psy / MSE',
    subtitle: 'Medical clearance d’abord, confusion vs psychose, RUD/C-SSRS et MSE en 8 points',
    keywords: [
      'psychiatrie', 'psy', 'semiologie', 'mse', 'etat mental', 'confusion', 'delirium', 'cam',
      'rud', 'suicide', 'c-ssrs', 'catatonie', 'agitation', 'manie', 'hallucinations', 'medical clearance',
    ],
    specialties: ['psychiatrie', 'general'],
    contexts: ['urgences', 'ambulatoire'],
    population: 'both',
    isDemoPhase0: true,
    summaryBanner:
      'Toujours éliminer une cause organique ou toxique AVANT toute étiquette psychiatrique (5 constantes + glycémie capillaire systématique).',
    blocks: [
      {
        id: 'sp-1-pass',
        number: 1,
        title: 'Passeport & Sécurité Somatique (« Medical Clearance »)',
        nodes: [
          {
            id: 'sp-1-som',
            title: '5 constantes + glycémie + neuro rapide',
            summary: 'T°, FC, PA, FR, SpO₂, glycémie capillaire, pupilles, raideur de nuque, manœuvre de Barré.',
            details: ['Vérifier antécédents suicidaires (FDR n°1), soins sans consentement, psychotropes/arrêt récent, alcool/toxiques.'],
          },
        ],
      },
      {
        id: 'sp-2-symp',
        number: 2,
        title: 'Confusion vs Psychiatrie & Crise suicidaire (RUD)',
        tone: 'danger',
        nodes: [
          {
            id: 'sp-2-conf',
            title: 'Confusion (organique) vs Trouble psychiatrique',
            badge: "Can't miss",
            severity: 'critical',
            summary: 'Brutale, fluctuante (vespérale), troubles de vigilance, DTS, hallucinations visuelles (zoopsies) = confusion jusqu’à preuve du contraire.',
          },
          {
            id: 'sp-2-rud',
            title: 'Crise suicidaire : RUD (Risque — Urgence — Dangerosité)',
            severity: 'critical',
            summary: 'Vulnérabilité de fond (R), probabilité de passage à l’acte < 48 h (U), létalité/accessibilité du moyen (D).',
          },
        ],
      },
      {
        id: 'sp-3-exam',
        number: 3,
        title: 'Examen de l’État Mental (MSE) en 8 points',
        nodes: [
          {
            id: 'sp-3-mse',
            title: 'Apparence · Discours · Humeur/Affect · Cours · Contenu · Perceptions',
            summary: 'Tachypsychie/fuite des idées (manie) · mutisme/catalepsie (catatonie) · hallucinations acoustico-verbales (psychose).',
          },
        ],
      },
      {
        id: 'sp-4-blacklist',
        number: 4,
        title: 'Liste noire & Pièges cliniques',
        tone: 'info',
        nodes: [
          {
            id: 'sp-4-bl',
            title: 'Ne jamais qualifier une agitation ou une confusion de « psy » sans constantes ni glycémie',
            summary: 'Hypoglycémie, hypoxie, sepsis, sevrage alcool/BZD et AVC frontal miment parfaitement une crise psychiatrique.',
          },
        ],
      },
    ],
    sources: [
      {
        title: 'The Columbia-Suicide Severity Rating Scale (C-SSRS)',
        organizationOrJournal: 'American Journal of Psychiatry (Posner K et al.)',
        publicationYear: 2011,
        evidenceType: 'cohorte',
        pmidOrDoi: '22193636 / 10.1176/appi.ajp.2011.10111704',
      },
      {
        title: 'Practice Guidelines for the Psychiatric Evaluation of Adults (3rd ed.)',
        organizationOrJournal: 'American Journal of Psychiatry (APA)',
        publicationYear: 2015,
        evidenceType: 'recommandation',
        pmidOrDoi: '26235652 / 10.1176/appi.ajp.2015.1720801',
      },
    ],
    lastVerifiedAt: '2026-12-28',
  },
  {
    id: 'semio-pediatrie',
    type: 'semiologie',
    module: 'points-d-appel',
    title: 'Sémiologie Pédiatrique (Hands-Off & Urgences)',
    shortTitle: 'Sémio Pédiatrie',
    subtitle: 'Passeport pédiatrique, Triangle PAT, déshydratation (TRC), fièvre < 3 mois et pièges chirurgicaux',
    keywords: [
      'pediatrie', 'enfant', 'nourrisson', 'semiologie', 'pat', 'triangle', 'fievre 3 mois',
      'bronchiolite', 'laryngite', 'epiglottite', 'coqueluche', 'invagination', 'iia', 'pylore',
      'volvulus', 'bilieux', 'deshydratation', 'trc', 'fontanelle', 'convulsion febrile', 'kawasaki',
    ],
    specialties: ['pediatrie', 'rea-anesth'],
    contexts: ['urgences', 'ambulatoire', 'pediatrie'],
    population: 'pediatric',
    isDemoPhase0: true,
    summaryBanner:
      'Évaluer en 30 s sans toucher l’enfant (PAT : Apparence / Travail respi / Circulation). Toujours prendre au sérieux l’inquiétude parentale et avoir le poids exact du jour.',
    quickToolIds: ['calc-fio2-estimate', 'calc-pf-ratio'],
    blocks: [
      {
        id: 'sped-1-pass',
        number: 1,
        title: 'Passeport Pédiatrique (5 piliers)',
        nodes: [
          {
            id: 'sped-1-pil',
            title: 'Âge exact · Poids exact · Vaccins · Prématurité · Contage',
            summary: 'Ancien prématuré = haut risque bronchiolite/apnées jusqu’à 2 ans ; poids = doses mg/kg + % perte de poids.',
            details: ['Évaluer systématiquement : éveil/tonus, prises alimentaires (< 50 % = alerte), diurèse (< 3 couches/24 h = alerte).'],
          },
        ],
      },
      {
        id: 'sped-2-symp',
        number: 2,
        title: 'Red flags & Pièges chirurgicaux',
        tone: 'danger',
        nodes: [
          {
            id: 'sped-2-fievre',
            title: 'Fièvre < 3 mois = Zone Rouge absolue',
            badge: 'Critique',
            severity: 'critical',
            summary: 'Toute fièvre ≥ 38,0 °C < 1–3 mois (même bien tolérée) = urgence / bilan infectieux complet.',
            details: ['Fièvre ≥ 5 j → traquer Kawasaki ; pas d’AINS (ibuprofène) si varicelle ou infection ORL/cutanée sévère.'],
          },
          {
            id: 'sped-2-abd',
            title: 'Abdomen pédiatrique : 3 pièges chirurgicaux absolus',
            severity: 'critical',
            summary: 'Vomissements bilieux = volvulus · Pleurs paroxystiques + pâleur (3 mois–3 ans) = invagination (IIA) · Vomissements en jet non bilieux (2–8 sem) = pylore.',
          },
        ],
      },
      {
        id: 'sped-3-exam',
        number: 3,
        title: 'Triangle PAT & Déshydratation (LR+)',
        nodes: [
          {
            id: 'sped-3-dehyd',
            title: 'Signes cliniques de déshydratation',
            badge: 'Fort LR+',
            summary: 'TRC > 2–3 s : LR+ 4,1 · Pli cutané abdominal : LR+ 2,5 · Polypnée acidosique : LR+ 2,0.',
            details: ['Larmes présentes et muqueuses humides (LR- 0,4) rassurent. Fontanelle à palper enfant calme et assis.'],
          },
        ],
      },
      {
        id: 'sped-4-blacklist',
        number: 4,
        title: 'Liste noire & Pièges cliniques',
        tone: 'info',
        nodes: [
          {
            id: 'sped-4-bl',
            title: 'Une hypotension chez l’enfant est un signe ultra-tardif !',
            summary: 'L’enfant compense longtemps par la tachycardie : traiter le choc dès TRC > 3 s, marbrures ou tachycardie inexpliquée.',
          },
        ],
      },
    ],
    sources: [
      {
        title: 'Evaluation and Management of Well-Appearing Febrile Infants 8 to 60 Days Old',
        organizationOrJournal: 'Pediatrics (AAP Subcommittee on Febrile Infants)',
        publicationYear: 2021,
        evidenceType: 'recommandation',
        pmidOrDoi: '10.1542/peds.2021-052228',
      },
      {
        title: 'Identification of children at very low risk of clinically-important brain injuries after head trauma (PECARN)',
        organizationOrJournal: 'The Lancet (Kuppermann N et al.)',
        publicationYear: 2009,
        evidenceType: 'cohorte',
        pmidOrDoi: '10.1016/S0140-6736(09)61558-0',
      },
      {
        title: 'Normal ranges of heart rate and respiratory rate in children from birth to 18 years',
        organizationOrJournal: 'The Lancet (Fleming S et al.)',
        publicationYear: 2011,
        evidenceType: 'meta-analyse',
        pmidOrDoi: '10.1016/S0140-6736(10)62226-X',
      },
    ],
    lastVerifiedAt: '2026-12-28',
  },
  {
    id: 'semio-toxico',
    type: 'semiologie',
    module: 'points-d-appel',
    title: 'Sémiologie Toxicologique & Toxidromes',
    shortTitle: 'Sémio Toxico',
    subtitle: 'Enquête en 6 questions, DMSI mg/kg, scanner en 5 points, clonus vs rigidité et 6 toxidromes',
    keywords: [
      'toxico', 'toxicologie', 'toxidrome', 'semiologie', 'dmsi', 'opioides', 'anticholinergique',
      'sympathomimetique', 'cholinergique', 'serotoninergique', 'snm', 'clonus', 'hunter', 'myosis',
      'mydriase', 'paracetamol', 'sevrage', 'delirium tremens', 'stabilisant de membrane',
    ],
    specialties: ['toxico', 'rea-anesth'],
    contexts: ['urgences', 'rea-bloc'],
    population: 'both',
    isDemoPhase0: true,
    summaryBanner:
      'Scanner toxicologique en 5 points au lit du malade : Constantes · Pupilles · Peau/Aisselles · Neuromusculaire (clonus vs rigidité) · Digestif/Vésical.',
    quickToolIds: ['calc-qtc'],
    blocks: [
      {
        id: 'stox-1-pass',
        number: 1,
        title: 'Enquête Toxicologique (6 questions)',
        nodes: [
          {
            id: 'stox-1-q',
            title: 'QUOI · COMBIEN (DMSI mg/kg) · QUAND · COMMENT · POURQUOI · CHEZ QUI',
            summary: 'Seuil paracétamol adulte ≥ 150 mg/kg ou ≥ 10 g (plus bas si dénutri/cirrhotique/alcoolique).',
            details: ['Vérifier galénique (LP !), QTc de base, fonction rénale (lithium, digoxine, metformine, colchicine).'],
          },
        ],
      },
      {
        id: 'stox-2-symp',
        number: 2,
        title: 'Hyperthermies toxiques & Sevrages graves',
        tone: 'danger',
        nodes: [
          {
            id: 'stox-2-hyp',
            title: 'Syndrome sérotoninergique vs SNM',
            badge: 'Critique',
            severity: 'critical',
            summary: 'Sérotoninergique : installation < 24 h, hyperréflexie et CLONUS (critères de Hunter) · SNM : rigidité « tuyau de plomb » + hyporéflexie.',
          },
        ],
      },
      {
        id: 'stox-3-exam',
        number: 3,
        title: 'Examen en 5 points (Différencier les toxidromes)',
        nodes: [
          {
            id: 'stox-3-pup',
            title: 'Pupilles & humidité axillaire',
            summary: 'Myosis serré = opioïdes / cholinergique · Mydriase + aisselles sèches = anticholinergique · Mydriase + sueurs = sympathomimétique.',
            details: ['Cholinergique : « Killer B’s » (Bronchorrhée, Bronchospasme, Bradycardie) + fasciculations.'],
          },
        ],
      },
      {
        id: 'stox-4-blacklist',
        number: 4,
        title: 'Liste noire & Pièges cliniques',
        tone: 'info',
        nodes: [
          {
            id: 'stox-4-bl',
            title: 'Ne jamais se fier aux déclarations isolées ni oublier l’ECG (QTc / QRS)',
            summary: 'Traquer un effet stabilisant de membrane (QRS larges) ou un QT long ; penser au sevrage alcool/BZD/GHB devant toute agitation.',
            invokeToolIds: ['calc-qtc'],
          },
        ],
      },
    ],
    sources: [
      {
        title: 'Management of pharmaceutical and recreational drug poisoning (SRLF-SFMU-STC-SFTA-GFRUP)',
        organizationOrJournal: 'Annals of Intensive Care',
        publicationYear: 2020,
        evidenceType: 'recommandation',
        pmidOrDoi: '33226502 / 10.1186/s13613-020-00762-9',
      },
      {
        title: 'Evidence-Based Physical Diagnosis (5th ed.)',
        organizationOrJournal: 'Elsevier (McGee S)',
        publicationYear: 2021,
        evidenceType: 'revue',
      },
    ],
    lastVerifiedAt: '2026-12-28',
  },
];
