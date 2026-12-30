import type { SheetBrick } from '../../core/types/knowledge';

/**
 * Lot 2 des infections spécifiques inspirées de la pédagogie IBCC (EMCrit — Dr Josh Farkas)
 * et adaptées aux recommandations françaises, européennes & internationales
 * (ESC 2023, ISCVID 2023, SPILF, SRLF, SFAR, IDSA/SHEA, EASL).
 *
 * 1. Endocardite infectieuse (EI)
 * 2. Pyélonéphrite aiguë (PNA), urosepsis & prostatite aiguë
 * 3. Infections intra-abdominales, ISLA & Clostridioides difficile (ICD)
 *
 * Contenu original de synthèse en français — zéro ECN/EDN, zéro PMID/DOI inventé.
 */

export const SHEET_ENDOCARDITIS: SheetBrick = {
  id: 'sheet-endocarditis',
  type: 'situation',
  module: 'points-d-appel',
  title: 'Endocardite infectieuse (EI)',
  shortTitle: 'Endocardite (EI)',
  subtitle:
    'Check-list 1re heure (3 paires d’hémocultures, ECG PR/BAV, ETT/ETO), Duke-ISCVID 2023 / ESC 2023, antibiothérapie probabiliste & relais PO (POET), chirurgie urgente & AVC',
  keywords: [
    'endocardite',
    'ei',
    'duke',
    'iscvid',
    'esc 2023',
    'ett',
    'eto',
    'vegetation',
    'abces',
    'poet',
    'hemocultures',
    'staphylocoque',
    'streptocoque',
    'enterocoque',
    'hacek',
    'coxiella',
    'bartonella',
    'bav',
    'anevrisme mycotique',
    'valve prothetique',
    'ibcc',
  ],
  specialties: ['infectio', 'cardio', 'rea-anesth'],
  contexts: ['urgences', 'rea-bloc'],
  population: 'both',
  isDemoPhase0: true,
  summaryBanner:
    'Si le patient est stable, prélever 3 paires d’hémocultures (à sites distincts) AVANT toute antibiothérapie — ne JAMAIS retarder les ATB en cas de choc septique. Réaliser un ECG quotidien (allongement du PR / BAV = abcès septal !) et discuter tôt avec la « Endocarditis Team » (cardio, infectio, chirurgie cardiaque). Praxis est une aide au raisonnement : la décision clinique et la prescription reviennent EXCLUSIVEMENT au médecin.',
  quickToolIds: ['calc-sofa'],
  blocks: [
    {
      id: 'ei-1-h1',
      number: 1,
      title: 'Check-list de la 1re heure (avant toute antibiothérapie)',
      subtitle: 'La documentation microbiologique conditionne 4 à 6 semaines de traitement',
      tone: 'danger',
      checklist: [
        {
          id: 'ei-c1',
          category: 'Hémocultures',
          label: 'Prélever 3 paires d’hémocultures (aérobie + anaérobie) à des sites veineux distincts avant toute ATB si le patient est hémodynamiquement stable',
          note: 'Ne PAS attendre 30 min entre les paires en cas de sepsis / choc septique : prélever rapidement et injecter les ATB sans délai',
          required: true,
        },
        {
          id: 'ei-c2',
          category: 'ECG',
          label: 'ECG 12 dérivations immédiat puis quotidien : surveiller l’apparition d’un allongement du PR, d’un BAV ou d’un nouveau bloc (abcès péri-annulaire !)',
          required: true,
        },
        {
          id: 'ei-c3',
          category: 'Examen',
          label: 'Rechercher la porte d’entrée (buccodentaire, cutanée, cathéter, digestive) et les signes périphériques (pétéchies, faux panaris d’Osler, érythème de Janeway, taches de Roth, souffle nouveau)',
          required: true,
        },
        {
          id: 'ei-c4',
          category: 'Imagerie',
          label: 'Demander une ETT rapidement puis une ETO (quasi systématique si valve prothétique, matériel intracardiaque, bactériémie à S. aureus ou ETT non contributive)',
          required: true,
        },
        {
          id: 'ei-c5',
          category: 'Décision',
          label: 'Alerter précocement l’équipe pluridisciplinaire (Endocarditis Team). La décision thérapeutique et chirurgicale revient EXCLUSIVEMENT au médecin.',
          required: true,
        },
      ],
    },
    {
      id: 'ei-2-duke',
      number: 2,
      title: 'Critères diagnostiques Duke-ISCVID 2023 / ESC 2023',
      subtitle: 'Intégration de la microbiologie moderne et de l’imagerie multimodale',
      tone: 'info',
      nodes: [
        {
          id: 'ei-duke-major',
          title: 'Critères majeurs (microbiologie + imagerie)',
          severity: 'info',
          details: [
            'Microbiologie majeure : ≥ 2 hémocultures positives à un germe typique (S. aureus, S. epidermidis sur prothèse, streptocoques oraux/S. gallolyticus, E. faecalis, groupe HACEK) OU sérologie/PCR positive à Coxiella burnetii / Bartonella.',
            'Imagerie majeure : ETT / ETO montrant végétation, perforation, abcès, pseudo-anévrisme, fistule ou désinsertion prothétique récente.',
            'Nouvelles modalités intégrées (ESC 2023) : TDM cardiaque (abcès péri-valvulaire, végé) et TEP-FDG / scintigraphie aux leucocytes marqués (très performants sur valve prothétique > 3 mois ou matériel).',
          ],
          linkToId: 'interp-imaging',
        },
        {
          id: 'ei-duke-minor',
          title: 'Critères mineurs principaux',
          severity: 'neutral',
          details: [
            'Prédisposition cardiaque (valve prothétique, matériel intracardiaque, ATCD d’EI, cardiopathie congénitale) ou usage de drogues IV.',
            'Fièvre ≥ 38 °C.',
            'Phénomènes vasculaires (emboles artériels/pulmonaires septiques, infarctus viscéral, anévrisme mycotique, hémorragie intracrânienne, Janeway).',
            'Phénomènes immunologiques (glomérulonéphrite, Osler, Roth, facteur rhumatoïde positif).',
            'Évidence microbiologique ne remplissant pas un critère majeur.',
          ],
        },
      ],
    },
    {
      id: 'ei-3-abx',
      number: 3,
      title: 'Antibiothérapie probabiliste & relais oral (essai POET)',
      subtitle: 'Adapter dès les résultats de l’hémoculture ; avis infectiologue systématique',
      tone: 'action',
      nodes: [
        {
          id: 'ei-abx-native',
          title: 'EI sur valve native communautaire',
          severity: 'info',
          details: [
            'Régime probabiliste ESC 2023 : Ampicilline/Amoxicilline IV + (Flu)cloxacilline IV + Gentamicine IV (couvre streptocoques, E. faecalis et S. aureus méti-S).',
            'Alternative si allergie pénicilline ou risque SARM : Vancomycine IV + Gentamicine IV (ou Daptomycine selon avis spécialisé).',
            'Dès identification du germe : désescalader impérativement (ex. Pénicilline/Amoxicilline/Ceftriaxone sur strepto ; Cloxacilline sur SASM ; Amoxicilline + Ceftriaxone sur E. faecalis sans aminoside !).',
          ],
        },
        {
          id: 'ei-abx-prosthetic',
          title: 'EI sur valve prothétique précoce (< 12 mois) ou nosocomiale',
          severity: 'warning',
          details: [
            'Vancomycine (ou Daptomycine) + Gentamicine + Rifampicine (note : n’ajouter la Rifampicine qu’après négativation des hémocultures / 3–5 j de traitement efficace pour limiter l’émergence de résistance !).',
            'Sur prothèse tardive (≥ 12 mois) : même spectre probabiliste qu’une valve native communautaire selon le contexte.',
          ],
        },
        {
          id: 'ei-poet',
          title: 'Relais oral sélectif — essai POET (NEJM 2019)',
          severity: 'info',
          details: [
            'Chez les patients stables après ≥ 10 jours d’ATB IV efficace (et ≥ 7 j post-op si chirurgie), sans abcès ni malabsorption, avec ETO de contrôle satisfaisante : relais par bithérapie orale ciblée validé non inférieur au tout IV.',
            'Réduit la durée d’hospitalisation et les complications liées aux cathéters veineux centraux.',
          ],
        },
      ],
    },
    {
      id: 'ei-4-surgery',
      number: 4,
      title: 'Indications chirurgicales urgentes (ESC 2023)',
      subtitle: 'Trois grands piliers : insuffisance cardiaque, infection non contrôlée, prévention embolique',
      tone: 'danger',
      nodes: [
        {
          id: 'ei-surg-hf',
          title: '1) Insuffisance cardiaque (indication la plus fréquente)',
          severity: 'critical',
          details: [
            'Insuffisance aortique ou mitrale aiguë sévère / obstruction valvulaire responsable d’un OAP réfractaire ou d’un choc cardiogénique → chirurgie en URGENCE (< 24 h).',
            'Fuite sévère sans choc avec signes de mauvaise tolérance hémodynamique → chirurgie rapide (quelques jours).',
          ],
        },
        {
          id: 'ei-surg-uncontrolled',
          title: '2) Infection non contrôlée',
          severity: 'critical',
          details: [
            'Abcès péri-annulaire, pseudo-anévrisme, fistule, végétation en croissance ou nouveau BAV.',
            'Bactériémie persistante ou fièvre ≥ 7–10 j sous ATB adaptée (après exclusion d’un foyer extracardiaque / embolie).',
            'Germes difficiles (champignons, Pseudomonas, BMR, Brucella) ou prothèse déhiscente.',
          ],
        },
        {
          id: 'ei-surg-embol',
          title: '3) Prévention du risque embolique',
          severity: 'warning',
          details: [
            'Végétation > 10 mm avec déjà ≥ 1 événement embolique malgré une ATB adaptée.',
            'Végétation très volumineuse > 15 mm isolée (ou > 10 mm associée à une fuite/sténose sévère à bas risque chirurgical).',
          ],
        },
      ],
    },
    {
      id: 'ei-5-neuro',
      number: 5,
      title: 'Complications neurologiques & gestion des anticoagulants',
      tone: 'default',
      nodes: [
        {
          id: 'ei-neuro-stroke',
          title: 'AVC ischémique, hémorragique & anévrisme mycotique',
          severity: 'critical',
          details: [
            'La thrombolyse IV est CONTRE-INDIQUÉE dans l’AVC compliquant une EI (risque hémorragique massif) ; discuter thrombectomie mécanique au cas par cas.',
            'Rechercher un anévrisme mycotique (angio-TDM / IRM cérébrale) en cas de céphalée brutale, hémorragie ou déficit neurologique.',
            'En cas d’indication chirurgicale : ne pas différer un AVC ischémique mineur ou un AIT ; si hémorragie intracrânienne, discussion neurochir/chirurgie cardiaque multidisciplinaire (délai souvent ≥ 4 semaines si possible).',
          ],
          linkToId: 'interp-imaging',
        },
        {
          id: 'ei-anticoag',
          title: 'Anticoagulants & antiagrégants',
          severity: 'warning',
          details: [
            'L’endocardite infectieuse N’EST PAS une indication à débuter une anticoagulation.',
            'Si le patient était déjà sous AVK/AOD (ex. valve mécanique) : surveiller l’INR de près, relayer par HNF IV si chirurgie imminente ou risque hémorragique ; suspendre temporairement en cas d’hémorragie intracrânienne.',
          ],
        },
      ],
    },
    {
      id: 'ei-6-bcn',
      number: 6,
      title: 'Endocardite à hémocultures négatives',
      tone: 'default',
      nodes: [
        {
          id: 'ei-bcn-causes',
          title: 'Première cause = antibiothérapie préalable !',
          severity: 'info',
          details: [
            'Cause n° 1 : prise d’antibiotiques avant les hémocultures.',
            'Germes intracellulaires / à croissance lente : Coxiella burnetii (fièvre Q), Bartonella henselae/quintana, Brucella, Tropheryma whipplei, Mycoplasma, Legionella, groupe HACEK (incubations prolongées), champignons (Candida, Aspergillus).',
            'Bilan spécialisé : sérologies ciblées, PCR spécifiques sur sang, et PCR 16S/18S sur valve explantée si chirurgie.',
          ],
        },
      ],
    },
    {
      id: 'ei-7-myths',
      number: 7,
      title: '5 mythes démontés (endocardite infectieuse)',
      tone: 'info',
      nodes: [
        { id: 'ei-m1', title: '« Une ETT normale élimine une endocardite »', severity: 'critical', summary: 'FAUX — sensibilité limitée sur prothèse, obésité ou petites végétations. Une ETO (± TEP-FDG / TDM) est indispensable si forte suspicion.' },
        { id: 'ei-m2', title: '« Il faut absolument un nouveau souffle cardiaque »', severity: 'warning', summary: 'FAUX — absent dans de nombreuses EI précoces (notamment tricuspide ou prothétique).' },
        { id: 'ei-m3', title: '« Il faut débuter la rifampicine dès J1 sur valve prothétique »', severity: 'warning', summary: 'FAUX — risque d’émergence rapide de résistance si forte charge bactérienne. Attendre 3–5 j / négativation des hémocultures.' },
        { id: 'ei-m4', title: '« Les embolies systémiques justifient une anticoagulation curative »', severity: 'critical', summary: 'FAUX — les emboles sont septiques/fibrino-bactériens ; l’anticoagulation majore le risque d’hémorragie cérébrale.' },
        { id: 'ei-m5', title: '« Toute EI nécessite 6 semaines d’hospitalisation IV »', severity: 'info', summary: 'FAUX — chez les patients stables sélectionnés, le relais PO après ≥ 10 j d’IV est validé (essai POET, NEJM 2019).' },
      ],
    },
    {
      id: 'ei-8-peds',
      number: 8,
      title: 'Spécificités pédiatriques',
      subtitle: 'Rare chez l’enfant sain ; penser cardiopathie congénitale & cathéter central',
      tone: 'pediatric',
      population: 'pediatric',
      nodes: [
        {
          id: 'ei-p1',
          title: 'Terrain & prise en charge pédiatrique',
          severity: 'info',
          details: [
            'Facteurs de risque majeurs : cardiopathie congénitale (opérée ou non, shunt, matériel prothétique) et cathéters centraux de longue durée (réa néonatale, onco-hémato).',
            'Volume des hémocultures adapté au poids (1 à 3 mL chez le nourrisson, 5–10 mL chez le grand enfant) ; 3 paires avant ATB si stable.',
            'L’ETT offre souvent une excellente fenêtre acoustique chez le jeune enfant (ETO réservée aux doutes/prothèses).',
            'Antibioprophylaxie ciblée réservée aux cardiopathies à très haut risque lors de soins dentaires invasifs (ESC 2023).',
          ],
        },
      ],
    },
  ],
  sources: [
    {
      title: '2023 ESC Guidelines for the management of endocarditis',
      organizationOrJournal: 'European Heart Journal (ESC)',
      publicationYear: 2023,
      evidenceType: 'recommandation',
    },
    {
      title: 'The 2023 Duke-ISCVID Criteria for Infective Endocarditis',
      organizationOrJournal: 'Clinical Infectious Diseases (ISCVID)',
      publicationYear: 2023,
      evidenceType: 'recommandation',
    },
    {
      title: 'Partial Oral versus Intravenous Antibiotic Treatment of Endocarditis (POET)',
      organizationOrJournal: 'New England Journal of Medicine (Iversen K et al.)',
      publicationYear: 2019,
      evidenceType: 'essai-randomise',
    },
    {
      title: 'Infective Endocarditis',
      organizationOrJournal: 'IBCC — EMCrit (Dr Josh Farkas)',
      publicationYear: 2024,
      evidenceType: 'revue',
    },
  ],
  lastVerifiedAt: '2026-12-29',
};

export const SHEET_PYELONEPHRITIS_UROSEPSIS: SheetBrick = {
  id: 'sheet-pyelonephritis-urosepsis',
  type: 'situation',
  module: 'points-d-appel',
  title: 'Pyélonéphrite aiguë (PNA), Urosepsis & Prostatite',
  shortTitle: 'PNA / Urosepsis',
  subtitle:
    'Urgence PNA obstructive (décompression JJ / néphrostomie), piège bactériurie asymptomatique, antibiothérapie probabiliste SPILF, durées courtes 7 j, prostatite & Candida urinaire',
  keywords: [
    'pyelonephrite',
    'pna',
    'urosepsis',
    'prostatite',
    'ecbu',
    'sonde jj',
    'nephrostomie',
    'obstacle',
    'blse',
    'amikacine',
    'ceftriaxone',
    'ciprofloxacine',
    'bacteriurie asymptomatique',
    'cauti',
    'candida urinaire',
    'spilf',
    'ibcc',
  ],
  specialties: ['infectio', 'nephro', 'rea-anesth', 'general'],
  contexts: ['urgences', 'ambulatoire', 'rea-bloc', 'pediatrie'],
  population: 'both',
  isDemoPhase0: true,
  summaryBanner:
    'Une PNA obstructive avec sepsis est une urgence médico-chirurgicale absolue : ATB IV immédiate + décompression des voies urinaires (sonde JJ ou néphrostomie percutanée) sans délai. Hors grossesse et geste urologique programmé, ne JAMAIS traiter une bactériurie asymptomatique (ni une candidurie isolée).',
  quickToolIds: ['calc-sofa', 'calc-ckd-epi'],
  blocks: [
    {
      id: 'pna-1-h1',
      number: 1,
      title: 'Check-list d’urgence : éliminer l’obstacle !',
      subtitle: 'Un rein obstrué + infecté ne guérit JAMAIS sous antibiotiques seuls',
      tone: 'danger',
      checklist: [
        {
          id: 'pna-c1',
          category: 'Obstacle',
          label: 'Dépister immédiatement un obstacle (échographie rénale/vésicale ou uro-TDM) : fièvre + colique néphrétique, rein unique, IRA, sepsis/choc ou non-réponse à 24 h',
          note: 'Ne JAMAIS retarder la 1re dose d’ATB IV pour l’imagerie si sepsis/choc !',
          required: true,
        },
        {
          id: 'pna-c2',
          category: 'Drainage',
          label: 'Si dilatation des cavités pyélocalicielles + infection : appel UROLOGUE / RADIO INTERVENTIONNELLE en urgence (sonde JJ ou néphrostomie)',
          required: true,
        },
        {
          id: 'pna-c3',
          category: 'Microbio',
          label: 'Prélever ECBU (sur changement de sonde si sonde à demeure > 7 j) + 2 paires d’hémocultures avant ATB si hospitalisation / sepsis',
          required: true,
        },
        {
          id: 'pna-c4',
          category: 'Gravité',
          label: 'Évaluer qSOFA/SOFA, lactates, diurèse, créatinine/DFG et signe de choc septique',
          required: true,
        },
      ],
    },
    {
      id: 'pna-2-class',
      number: 2,
      title: 'Classification & piège de la bactériurie asymptomatique',
      subtitle: 'Distinguer infection vraie et colonisation',
      tone: 'info',
      nodes: [
        {
          id: 'pna-cat',
          title: 'Simple vs à risque de complication vs grave',
          severity: 'info',
          details: [
            'PNA simple : femme jeune, non enceinte, sans anomalie urologique, sans immunodépression ni IRC sévère, sans signe de gravité.',
            'Facteurs de risque de complication : grossesse, sexe masculin (considérée comme IU masculine !), anomalie organique/fonctionnelle urinaire, immunodépression grave, IRC sévère (DFG < 30 mL/min), sujet âgé fragile (> 75 ans ou > 65 ans avec comorbidités).',
            'Signes de gravité : sepsis / choc septique, indication à un geste de drainage (PNA obstructive / abcès).',
          ],
          linkToId: 'interp-imaging',
        },
        {
          id: 'pna-asymptomatic',
          title: 'Bactériurie asymptomatique = NE PAS TRAITER',
          severity: 'warning',
          details: [
            'Urine trouble, malodorante ou simple pyurie sans symptôme urinaire ni fièvre ≠ infection urinaire !',
            'Les 2 SEULES indications à dépister et traiter une bactériurie asymptomatique : 1) Grossesse ; 2) Avant une chirurgie/geste urologique invasif programmant un saignement muqueux.',
            'Attention chez la personne âgée : une confusion isolée sans signe urinaire ni sepsis ne doit pas conduire à un traitement systématique sur un ECBU positif (chercher toutes les autres causes !).',
          ],
        },
      ],
    },
    {
      id: 'pna-3-abx',
      number: 3,
      title: 'Antibiothérapie probabiliste (SPILF)',
      subtitle: 'Doses pleines à H0 puis réévaluation systématique à 48 h sur l’antibiogramme',
      tone: 'action',
      nodes: [
        {
          id: 'pna-abx-mild',
          title: 'PNA simple / ambulatoire ou hospitalisée non grave',
          severity: 'info',
          details: [
            'C3G parentérale (Ceftriaxone 1–2 g/j ou Céfotaxime) — choix privilégié en France (faible résistance d’E. coli).',
            'Fluoroquinolone PO (Ciprofloxacine ou Lévofloxacine) : possible en ambulatoire UNIQUEMENT en l’absence d’exposition aux FQ dans les 6 derniers mois.',
            'Allergie β-lactamines : aminoside seul (Amikacine) ou Aztréonam si hospitalisée.',
          ],
        },
        {
          id: 'pna-abx-severe',
          title: 'Urosepsis grave / choc septique / PNA obstructive / risque BLSE',
          severity: 'critical',
          details: [
            'Sans facteur de risque BLSE : C3G IV + Amikacine (dose de charge 25–30 mg/kg IVL 30 min, même si IRA !).',
            'Facteur de risque BLSE (colonisation connue, ATB large spectre < 3–6 mois, voyage zone endémique, hospitalisation récente, EHPAD) : Carbapénème (Méropénème / Imipénème) ou Pipéracilline-Tazobactam (si choc : privilégier carbapénème) + Amikacine.',
            'Réévaluation obligatoire à 48 h dès réception de l’antibiogramme pour désescalade rapide.',
          ],
        },
      ],
    },
    {
      id: 'pna-4-duration',
      number: 4,
      title: 'Relais oral & durées courtes (7 jours)',
      tone: 'default',
      nodes: [
        {
          id: 'pna-dur-rules',
          title: 'Règles de relais & durée (SPILF)',
          severity: 'info',
          details: [
            'Relais PO dès apyrexie et bonne tolérance digestive, selon antibiogramme (amoxicilline, amox-clav, cotrimoxazole, ciprofloxacine/lévofloxacine, céfixime).',
            'Durée totale : 7 jours (PNA traitée par C3G/FQ/β-lactamine active, y compris bactériémique selon essais récents BALANCE).',
            '10–14 jours si PNA à risque avec évolution lente, abcès rénal ou drainage tardif.',
            'Éviter la nitrofurantoïne et la fosfomycine dans la PNA (diffusion parenchymateuse insuffisante !).',
          ],
        },
      ],
    },
    {
      id: 'pna-5-prostatitis',
      number: 5,
      title: 'Prostatite aiguë / Infection urinaire masculine',
      tone: 'default',
      nodes: [
        {
          id: 'pna-prost-rules',
          title: 'Spécificités thérapeutiques & pièges',
          severity: 'warning',
          details: [
            'Toute IU fébrile ou parenchymateuse chez l’homme est une prostatite aiguë potentielle → jamais de traitement minute ni de nitrofurantoïne/fosfomycine.',
            'Probabiliste : C3G IV (si gravité) ou Ciprofloxacine/Lévofloxacine PO. Relais privilégiant les molécules à bonne diffusion prostatique (FQ ou cotrimoxazole).',
            'Durée totale : 14 jours (21 j si abcès, uropathie sous-jacente ou immunodépression sévère).',
            'Si rétention aiguë d’urines (RAU) : discuter drainage sus-pubien (éviter sondage urétral traumatique forcé).',
          ],
        },
      ],
    },
    {
      id: 'pna-6-cauti',
      number: 6,
      title: 'Infections sur sonde urinaire (CAUTI) & Candida urinaire',
      tone: 'default',
      nodes: [
        {
          id: 'pna-cauti-rules',
          title: 'Stratégie pragmatique (SPILF)',
          severity: 'warning',
          details: [
            'Retirer ou changer toute sonde urinaire en place depuis > 7–14 j avant de prélever l’ECBU et de traiter.',
            'Candidurie (Candida albicans ou glabrata) : colonisation dans > 90 % des cas → ne PAS traiter ! Retirer/changer la sonde suffit.',
            'Exceptions pour traiter une candidurie : neutropénie sévère, nouveau-né de très faible poids, geste urologique invasif programmé.',
          ],
        },
      ],
    },
    {
      id: 'pna-7-myths',
      number: 7,
      title: '5 mythes démontés (PNA & urosepsis)',
      tone: 'info',
      nodes: [
        { id: 'pna-m1', title: '« Urine trouble ou malodorante = infection urinaire »', severity: 'info', summary: 'FAUX — souvent simple concentration urinaire ou colonisation.' },
        { id: 'pna-m2', title: '« Réduire l’amikacine dès H0 en cas d’IRA »', severity: 'critical', summary: 'FAUX — la dose de charge (25–30 mg/kg) est PLEINE même en IRA ; on espace ensuite les réinjections selon résiduelle.' },
        { id: 'pna-m3', title: '« Une PNA non obstructive traitée par C3G nécessite 14 jours »', severity: 'info', summary: 'FAUX — 7 jours suffisent dans la majorité des cas.' },
        { id: 'pna-m4', title: '« Candida dans les urines chez un patient sondé = antifongique »', severity: 'warning', summary: 'FAUX — colonisation dans > 90 % des cas ; changer/retirer la sonde.' },
        { id: 'pna-m5', title: '« La nitrofurantoïne marche pour une prostatite ou une PNA »', severity: 'critical', summary: 'FAUX — diffusion parenchymateuse/prostatique nulle ; réservée à la cystite simple.' },
      ],
    },
    {
      id: 'pna-8-peds',
      number: 8,
      title: 'Spécificités pédiatriques',
      subtitle: 'Fièvre nue du nourrisson < 3 mois : toujours penser à la PNA',
      tone: 'pediatric',
      population: 'pediatric',
      nodes: [
        {
          id: 'pna-p1',
          title: 'Prise en charge de la PNA de l’enfant',
          severity: 'warning',
          details: [
            'Nourrisson < 3 mois fébrile : hospitalisation systématique, ECBU (cathétérisme ou sac selon âge/urgence), hémoculture et ATB IV (Céfotaxime/Ceftriaxone + Amikacine ou Gentamicine).',
            'Enfant > 3 mois non grave : C3G parentérale (Ceftriaxone 50 mg/kg/j IM/IV) ou Cefixime PO selon protocole local, relais PO adapté (durée totale 10 j).',
            'Échographie rénale et des voies urinaires systématique dès le 1er épisode fébrile du nourrisson pour dépister une uropathie malformative.',
          ],
        },
      ],
    },
  ],
  sources: [
    {
      title: 'Diagnostic et antibiothérapie des infections urinaires bactériennes communautaires de l’adulte',
      organizationOrJournal: 'SPILF (Société de Pathologie Infectieuse de Langue Française)',
      publicationYear: 2018,
      evidenceType: 'recommandation',
    },
    {
      title: 'Antibiotic Duration for Bloodstream Infections (BALANCE)',
      organizationOrJournal: 'New England Journal of Medicine (Daneman N et al.)',
      publicationYear: 2024,
      evidenceType: 'essai-randomise',
    },
    {
      title: 'Urosepsis & Urinary Tract Infections',
      organizationOrJournal: 'IBCC — EMCrit (Dr Josh Farkas)',
      publicationYear: 2024,
      evidenceType: 'revue',
    },
  ],
  lastVerifiedAt: '2026-12-29',
};

export const SHEET_INTRA_ABDOMINAL_CDIFF: SheetBrick = {
  id: 'sheet-intra-abdominal-cdiff',
  type: 'situation',
  module: 'points-d-appel',
  title: 'Infections intra-abdominales, ISLA & C. difficile',
  shortTitle: 'Intra-abdo & C. diff',
  subtitle:
    'Contrôle du foyer (Source Control), antibiothérapie communautaire vs post-op, durée courte 4 j (STOP-IT), angiocholite/diverticulite, ISLA + albumine & ICD fulminante',
  keywords: [
    'intra-abdominale',
    'peritonite',
    'angiocholite',
    'cholecystite',
    'diverticulite',
    'abces',
    'source control',
    'stop-it',
    'isla',
    'ascite',
    'cirrhose',
    'albumine',
    'sort',
    'cdiff',
    'c. difficile',
    'clostridioides',
    'fidaxomicine',
    'vancomycine po',
    'metronidazole',
    'colite fulminante',
    'spores',
    'ibcc',
  ],
  specialties: ['infectio', 'hepato-digestif', 'dermato-chir', 'rea-anesth'],
  contexts: ['urgences', 'rea-bloc', 'ambulatoire'],
  population: 'both',
  isDemoPhase0: true,
  summaryBanner:
    'Dans toute infection intra-abdominale, les deux piliers indissociables sont l’antibiothérapie précoce ET le contrôle du foyer (chirurgie / drainage / CPRE). Une fois le foyer contrôlé, 4 jours d’ATB suffisent (essai STOP-IT, NEJM 2015). Dans C. difficile : fidaxomicine ou vancomycine PO en 1re ligne (métronidazole PO relégué) et lavage des mains à l’eau + savon (SHA inactif sur les spores).',
  quickToolIds: ['calc-sofa'],
  blocks: [
    {
      id: 'iab-1-h1',
      number: 1,
      title: 'Check-list : Source Control & réanimation initiale',
      subtitle: 'Les antibiotiques ne remplacent jamais le drainage d’une collection ou la suture d’une perforation',
      tone: 'danger',
      checklist: [
        {
          id: 'iab-c1',
          category: 'Foyer',
          label: 'Identifier rapidement le foyer (péritonite, angiocholite, cholécystite, diverticulite compliquée, abcès, ischémie mésentérique) par écho/TDM sans retarder la stabilisation',
          required: true,
        },
        {
          id: 'iab-c2',
          category: 'Microbio',
          label: 'Prélever 2 paires d’hémocultures (et prélèvement de liquide péritonéal / bile / pus per-opératoire ou percutané)',
          required: true,
        },
        {
          id: 'iab-c3',
          category: 'Chir / Radio',
          label: 'Organiser sans délai le contrôle du foyer : chirurgie (perforation, péritonite), drainage percutané (abcès ≥ 3–4 cm) ou CPRE (angiocholite)',
          required: true,
        },
        {
          id: 'iab-c4',
          category: 'ATB',
          label: 'Débuter l’ATB IV couvrant BGN + anaérobies en dose de charge pleine (surtout si sepsis / choc septique)',
          required: true,
        },
      ],
    },
    {
      id: 'iab-2-abx',
      number: 2,
      title: 'Antibiothérapie probabiliste des infections intra-abdominales',
      subtitle: 'Communautaire non grave vs grave / nosocomiale / post-opératoire',
      tone: 'action',
      nodes: [
        {
          id: 'iab-abx-comm',
          title: 'Infection communautaire non grave',
          severity: 'info',
          details: [
            'Ceftriaxone (ou Céfotaxime) + Métronidazole — ou Amoxicilline-acide clavulanique (selon écologie locale et sensibilité E. coli).',
            'Allergie β-lactamines : Ciprofloxacine + Métronidazole (ou Tigécycline selon avis).',
            'Pas besoin de couvrir systématiquement Pseudomonas ni les entérocoques dans une appendicite/péritonite communautaire simple.',
          ],
        },
        {
          id: 'iab-abx-severe',
          title: 'Grave (choc septique) / nosocomiale / post-opératoire',
          severity: 'critical',
          details: [
            'β-lactamine anti-pyocyanique & anaérobies : Pipéracilline-Tazobactam ou Méropénème (ou Céfépime + Métronidazole).',
            'Ajouter Vancomycine (couverture Enterococcus faecium / SARM) si nosocomiale, post-opératoire ou choc septique persistant.',
            'Échinocandine (caspofungine/micafungine) probabiliste UNIQUEMENT si péritonite post-opératoire/nosocomiale grave + choc septique + perforation haute/facteurs de risque Candida.',
          ],
        },
      ],
    },
    {
      id: 'iab-3-stopit',
      number: 3,
      title: 'Durée courte EBM — essai STOP-IT (NEJM 2015)',
      subtitle: 'Après un contrôle adéquat du foyer, prolonger les antibiotiques n’apporte aucun bénéfice',
      tone: 'info',
      nodes: [
        {
          id: 'iab-stopit-rule',
          title: '4 jours fixes après contrôle du foyer !',
          severity: 'info',
          details: [
            'Essai STOP-IT (NEJM 2015) : 4 jours fixes d’ATB après source control adéquat sont non inférieurs à un traitement prolongé (8–10 j) sur la mortalité, les infections du site opératoire et les récidives.',
            'Si fièvre ou hyperleucocytose persistante à J4–J5 : NE PAS prolonger aveuglément les ATB — refaire une imagerie (TDM) pour rechercher une collection mal drainée ou une fuite anastomotique !',
            'Appendicite / cholécystite non compliquée opérée : stop à J0–J1 (dose unique d’antibioprophylaxie).',
          ],
        },
      ],
    },
    {
      id: 'iab-4-biliary-div',
      number: 4,
      title: 'Angiocholite, Cholécystite & Diverticulite',
      tone: 'default',
      nodes: [
        {
          id: 'iab-cholangitis',
          title: 'Angiocholite aiguë',
          severity: 'critical',
          details: [
            'Triade de Charcot (douleur HCD + fièvre + ictère) ± choc/confusion (pentade de Reynolds).',
            'ATB IV (C3G + Métronidazole, ou Pip-Tazo si grave) + drainage biliaire en urgence (CPRE en 1re intention ; drainage percutané si échec/anatomie modifiée).',
          ],
          linkToId: 'interp-imaging',
        },
        {
          id: 'iab-diverticulitis',
          title: 'Diverticulite sigmoïdienne non compliquée (Hinchey 0 / Ia)',
          severity: 'info',
          details: [
            'Chez le patient immunocompétent, sans signe de gravité ni complication (abcès/perforation) : traitement symptomatique SANS antibiothérapie systématique (HAS / recommandations européennes).',
            'ATB uniquement si : immunodépression, grossesse, sepsis/gravité, échec du traitement symptomatique ou complication (Hinchey ≥ Ib).',
          ],
        },
      ],
    },
    {
      id: 'iab-5-cdiff',
      number: 5,
      title: 'Infection à Clostridioides difficile (ICD)',
      subtitle: 'Fidaxomicine / Vancomycine PO en 1re ligne — métronidazole PO relégué',
      tone: 'danger',
      nodes: [
        {
          id: 'iab-cdiff-dx',
          title: 'Diagnostic (algorithme 2 étapes) & prévention',
          severity: 'info',
          details: [
            'Tester UNIQUEMENT les selles non moulées (≥ 3 selles liquides/24 h) — jamais de test de guérison !',
            'Algorithme en 2 étapes : dépistage GDH (ou PCR) → confirmation par recherche des toxines A/B libres.',
            'Précautions contact + lavage des mains à l’EAU ET AU SAVON (le gel hydro-alcoolique ne tue PAS les spores !) + nettoyage javel/sporicide.',
          ],
        },
        {
          id: 'iab-cdiff-tx',
          title: 'Traitement 1re ligne (IDSA/SHEA 2021 & ESCMID 2021)',
          severity: 'warning',
          details: [
            'Forme non fulminante : Fidaxomicine 200 mg × 2/j PO (10 j — moins de récidives !) OU Vancomycine 125 mg × 4/j PO (10 j).',
            'Arrêter tout antibiotique non indispensable en cours et les IPP si non justifiés.',
            'Le métronidazole PO n’est plus recommandé en 1re intention (infériorité démontrée ; réservé uniquement si indisponibilité).',
          ],
        },
        {
          id: 'iab-cdiff-fulm',
          title: 'ICD fulminante (choc, iléus, mégacôlon toxique)',
          severity: 'critical',
          details: [
            'Vancomycine PO/SNG haute dose (500 mg × 4/j) + Métronidazole IV (500 mg × 3/j).',
            'Si iléus : ajouter lavements rectaux de vancomycine (500 mg dans 100 mL NaCl 0,9 % × 4/j).',
            'Consultation CHIRURGICALE précoce (colectomie subtotale ou iléostomie de dérivation si choc réfractaire / perforation / lactates élevés).',
          ],
        },
      ],
    },
    {
      id: 'iab-6-sbp',
      number: 6,
      title: 'Infection spontanée du liquide d’ascite (ISLA / cirrhose)',
      tone: 'default',
      nodes: [
        {
          id: 'iab-sbp-rule',
          title: 'PNN ≥ 250/mm³ = urgence thérapeutique',
          severity: 'critical',
          details: [
            'Ponction d’ascite exploratrice systématique chez tout cirrhotique hospitalisé (même apyrétique !) + ensemencement immédiat sur flacons d’hémocultures.',
            'Traitement : C3G IV (Céfotaxime ou Ceftriaxone) pendant 5 jours.',
            'Albumine IV indispensable (essai Sort, NEJM 1999) : 1,5 g/kg à J1 puis 1 g/kg à J3 → réduit fortement le syndrome hépato-rénal et la mortalité !',
            'Penser à éliminer une péritonite secondaire (perforation) si liquide polymicrobien, protéines > 10 g/L, glucose < 0,5 g/L ou LDH > LDH sériques.',
          ],
        },
      ],
    },
    {
      id: 'iab-7-myths',
      number: 7,
      title: '5 mythes démontés (intra-abdo & C. difficile)',
      tone: 'info',
      nodes: [
        { id: 'iab-m1', title: '« Fièvre à J5 post-op = prolonger les ATB jusqu’à J14 »', severity: 'warning', summary: 'FAUX — après 4 j post-source control (STOP-IT), chercher un abcès résiduel / fuite par TDM.' },
        { id: 'iab-m2', title: '« Le métronidazole PO reste la 1re ligne de C. difficile »', severity: 'warning', summary: 'FAUX — fidaxomicine ou vancomycine PO (IDSA/ESCMID 2021).' },
        { id: 'iab-m3', title: '« Le gel hydro-alcoolique détruit les spores de C. difficile »', severity: 'critical', summary: 'FAUX — lavage mécanique eau + savon obligatoire !' },
        { id: 'iab-m4', title: '« Faire un test de contrôle après guérison d’une ICD »', severity: 'info', summary: 'FAUX — la PCR reste positive des semaines après guérison clinique.' },
        { id: 'iab-m5', title: '« Toute diverticulite aiguë doit recevoir des antibiotiques »', severity: 'info', summary: 'FAUX — si non compliquée chez l’immunocompétent, surveillance symptomatique validée.' },
      ],
    },
    {
      id: 'iab-8-peds',
      number: 8,
      title: 'Spécificités pédiatriques',
      subtitle: 'Attention au portage asymptomatique de C. difficile chez le tout-petit',
      tone: 'pediatric',
      population: 'pediatric',
      nodes: [
        {
          id: 'iab-p1',
          title: 'Particularités de l’enfant',
          severity: 'info',
          details: [
            'Chez l’enfant < 2 ans (surtout < 1 an), le portage asymptomatique de C. difficile est très fréquent → ne PAS tester ni traiter en routine sans autre cause éliminée.',
            'Appendicite perforée / péritonite : priorité chirurgicale ; ATB IV adaptée au poids (Céfotaxime/Ceftriaxone + Métronidazole) et relais court dès stabilisation.',
            'Échographie abdominale en 1re intention chez l’enfant (éviter l’irradiation TDM autant que possible).',
          ],
        },
      ],
    },
  ],
  sources: [
    {
      title: 'Trial of Short-Course Antimicrobial Therapy for Intraabdominal Infection (STOP-IT)',
      organizationOrJournal: 'New England Journal of Medicine (Sawyer RG et al.)',
      publicationYear: 2015,
      evidenceType: 'essai-randomise',
    },
    {
      title: 'Clinical Practice Guideline Update on C. difficile Infection in Adults',
      organizationOrJournal: 'IDSA / SHEA (Clinical Infectious Diseases)',
      publicationYear: 2021,
      evidenceType: 'recommandation',
    },
    {
      title: 'Effect of Intravenous Albumin on Renal Impairment and Mortality in Cirrhosis and SBP',
      organizationOrJournal: 'New England Journal of Medicine (Sort P et al.)',
      publicationYear: 1999,
      evidenceType: 'essai-randomise',
    },
    {
      title: 'Intra-abdominal Infections & C. difficile',
      organizationOrJournal: 'IBCC — EMCrit (Dr Josh Farkas)',
      publicationYear: 2024,
      evidenceType: 'revue',
    },
  ],
  lastVerifiedAt: '2026-12-29',
};

export const IBCC_SHEETS_PART9: SheetBrick[] = [
  SHEET_ENDOCARDITIS,
  SHEET_PYELONEPHRITIS_UROSEPSIS,
  SHEET_INTRA_ABDOMINAL_CDIFF,
];
