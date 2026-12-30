import type { SheetBrick } from '../../core/types/knowledge';

/**
 * Lot 11 — Neurologie (Migraines ICHD-3 & SVCR/RCVS), Hématologie (Myélome / CRAB-SLiM)
 * et Médecine interne / Rhumatologie (Sclérodermie systémique / CREST).
 *
 * Contenu original de synthèse en français — zéro ECN/EDN, zéro PMID/DOI inventé.
 */

export const SHEET_MIGRAINE_ICHD3: SheetBrick = {
  id: 'sheet-migraine-ichd3',
  type: 'situation',
  module: 'points-d-appel',
  title: 'Migraines typiques & atypiques (Critères ICHD-3)',
  shortTitle: 'Migraines (ICHD-3)',
  subtitle:
    'Drapeaux rouges SNNOOP10, critères ICHD-3 avec/sans aura, variantes atypiques (hémiplégique, tronc cérébral, rétinienne, vestibulaire), traitement de crise/fond & pédiatrie',
  keywords: [
    'migraine',
    'ichd',
    'ichd-3',
    'aura',
    'hemiplegique',
    'basilaire',
    'tronc cerebral',
    'vestibulaire',
    'retinienne',
    'snnoop10',
    'triptan',
    'cgrp',
    'etat de mal migraineux',
    'cam',
    'abus medicamenteux',
    'metoclopramide',
    'sfemc',
  ],
  specialties: ['neuro', 'general', 'pediatrie'],
  contexts: ['urgences', 'ambulatoire', 'pediatrie'],
  population: 'both',
  isDemoPhase0: true,
  summaryBanner:
    'Avant d’étiqueter une céphalée comme migraine (même chez un migraineux connu !), rechercher systématiquement les drapeaux rouges SNNOOP10 (début brutal en coup de tonnerre = urgence !). ZÉRO triptan dans la migraine hémiplégique ou avec aura du tronc cérébral ; ZÉRO opioïde en traitement de crise. Praxis est une aide au raisonnement : la décision clinique et la prescription reviennent EXCLUSIVEMENT au médecin.',
  blocks: [
    {
      id: 'mig-1-redflags',
      number: 1,
      title: 'Check-list drapeaux rouges céphalées (SNNOOP10)',
      subtitle: 'Une migraine ne doit jamais masquer une HSA, une TVC, une dissection ou une méningite',
      tone: 'danger',
      checklist: [
        {
          id: 'mig-c1',
          category: 'Brutalité',
          label: 'Céphalée en coup de tonnerre (pic < 1 min) → URGENCE ABSOLUE : exclure HSA, SVCR (RCVS), TVC, dissection cervicale !',
          required: true,
        },
        {
          id: 'mig-c2',
          category: 'Signes généraux / Neuro',
          label: 'Rechercher fièvre, raideur de nuque, déficit neurologique focal persistant, confusion, œdème papillaire ou crise convulsive',
          required: true,
        },
        {
          id: 'mig-c3',
          category: 'Terrain',
          label: 'Vérifier âge > 50 ans (première crise → penser Horton / tumeur), grossesse / post-partum, immunodépression, cancer actif, thrombophilie',
          required: true,
        },
        {
          id: 'mig-c4',
          category: 'Changement de profil',
          label: 'Céphalée « différente de d’habitude », aggravée par la toux/effort/Valsalva ou par le décubitus (HTIC) / l’orthostatisme (hypotension LCR)',
          required: true,
        },
      ],
    },
    {
      id: 'mig-2-ichd3',
      number: 2,
      title: 'Critères diagnostiques ICHD-3 (migraine typique)',
      subtitle: 'Diagnostic purement clinique lorsque l’examen est normal et sans drapeau rouge',
      tone: 'info',
      nodes: [
        {
          id: 'mig-ichd-mo',
          title: 'Migraine SANS aura (ICHD-3)',
          severity: 'info',
          details: [
            'A. Au moins 5 crises répondant aux critères B à D.',
            'B. Durée : 4 à 72 heures (sans traitement ou traitement inefficace).',
            'C. Au moins 2 caractéristiques sur 4 : 1) Unilatérale ; 2) Pulsatile ; 3) Intensité modérée à sévère ; 4) Aggravée par (ou évitant) l’activité physique de routine.',
            'D. Pendant la céphalée, au moins 1 sur 2 : 1) Nausées et/ou vomissements ; 2) Photophobie ET phonophobie.',
            'E. Non mieux expliquée par un autre diagnostic ICHD-3.',
          ],
        },
        {
          id: 'mig-ichd-ma',
          title: 'Migraine AVEC aura typique (ICHD-3)',
          severity: 'info',
          details: [
            'Au moins 2 crises avec symptômes d’aura visuels, sensitifs et/ou du langage (ENTIEREMENT réversibles), sans déficit moteur ni du tronc cérébral.',
            'Au moins 3 caractéristiques sur 6 : propagation progressive ≥ 5 min ; ≥ 2 symptômes successifs ; chaque symptôme dure 5–60 min ; ≥ 1 symptôme unilatéral ; ≥ 1 symptôme positif (scotome scintillant, fourmillements) ; accompagnée ou suivie (< 60 min) d’une céphalée.',
            'Règle d’or : un déficit BRUTAL maximal d’emblée (< 5 min) ou négatif pur évoque d’abord un AIT / AVC, pas une aura migraineuse !',
          ],
        },
      ],
    },
    {
      id: 'mig-3-atypical',
      number: 3,
      title: 'Migraines atypiques & variantes ICHD-3',
      subtitle: 'Diagnostics d’exclusion nécessitant souvent une IRM cérébrale initiale',
      tone: 'action',
      nodes: [
        {
          id: 'mig-atyp-hemi',
          title: 'Migraine hémiplégique (familiale ou sporadique)',
          severity: 'critical',
          details: [
            'Aura incluant un déficit MOTEUR entièrement réversible (accompagné d’aura visuelle, sensitive ou phasique).',
            'Toujours éliminer un AVC / AIT, une dissection ou une crise épileptique sur le 1er épisode.',
            'CONTRE-INDICATION classique aux TRIPANS (et dérivés ergotés).',
          ],
        },
        {
          id: 'mig-atyp-brainstem',
          title: 'Migraine avec aura du tronc cérébral (ex-« basilaire »)',
          severity: 'warning',
          details: [
            'Aura avec ≥ 2 symptômes du tronc réversibles : dysarthrie, vertige, acouphènes, hypacousie, diplopie, ataxie, baisse de vigilance (sans déficit moteur).',
            'CONTRE-INDICATION classique aux TRIPANS.',
          ],
        },
        {
          id: 'mig-atyp-other',
          title: 'Rétinienne, Vestibulaire & Aura sans céphalée',
          severity: 'info',
          details: [
            'Migraine rétinienne : phénomènes visuels strictement MONOCULAIRES réversibles (cécité monoculaire transitoire → éliminer d’abord une amaurose fugace / sténose carotidienne / Horton !).',
            'Migraine vestibulaire : vertiges épisodiques de 5 min à 72 h avec terrain migraineux et symptômes migraineux concomitants.',
            'Aura typique sans céphalée : fréquente après 50 ans (scotome scintillant isolé sans douleur ; éliminer AIT si 1er épisode).',
          ],
        },
      ],
    },
    {
      id: 'mig-4-chronic-status',
      number: 4,
      title: 'Migraine chronique, état de mal & abus médicamenteux (CAM)',
      tone: 'default',
      nodes: [
        {
          id: 'mig-status',
          title: 'Définitions clés ICHD-3',
          severity: 'warning',
          details: [
            'Migraine chronique : ≥ 15 jours de céphalée par mois depuis > 3 mois, dont ≥ 8 jours avec caractéristiques migraineuses.',
            'État de mal migraineux : crise sévère durant > 72 heures sans rémission.',
            'Céphalée par abus médicamenteux (CAM) : prise régulière ≥ 10 j/mois (triptans, opioïdes, associations) ou ≥ 15 j/mois (paracétamol, AINS) pendant > 3 mois → sevrage progressif + traitement de fond.',
          ],
        },
      ],
    },
    {
      id: 'mig-5-acute',
      number: 5,
      title: 'Traitement de crise (ambulatoire & urgences)',
      subtitle: 'Agir tôt en ambulatoire ; protocole antidopaminergique aux urgences',
      tone: 'action',
      nodes: [
        {
          id: 'mig-tx-amb',
          title: 'Ambulatoire (prise la plus précoce possible)',
          severity: 'info',
          details: [
            'Crise légère à modérée : AINS (ibuprofène 400–600 mg, naproxène 550 mg, kétoprofène) ou paracétamol + antiémétique (métoclopramide).',
            'Crise modérée à sévère ou échec AINS : TRIPTAN (sumatriptan, zolmitriptan, rizatriptan…) — efficace et mieux toléré si pris dès le début de la phase douloureuse (attendre la fin de l’aura pour le triptan).',
            'Contre-indications aux triptans : coronaropathie, ATCD d’AVC/AIT, AOMI, HTA non contrôlée, migraine hémiplégique ou du tronc cérébral.',
          ],
          linkToId: 'sheet-pain-analgesics',
        },
        {
          id: 'mig-tx-er',
          title: 'Urgences / état de mal migraineux (protocole IV)',
          severity: 'info',
          details: [
            'Hydratation IV + Métoclopramide 10 mg IVL (ou autre antidopaminergique) ± AINS IV (kétoprofène) si non pris et sans CI.',
            'Sulfate de magnésium 1–2 g IVL (surtout utile dans la migraine avec aura ou grossesse).',
            'Dexaméthasone 8–10 mg IV (réduit le taux de récidive dans les 24–72 h).',
            'ZÉRO opioïde (morphine/tramadol) en routine : inefficace sur le long terme, risque de chronicisation, de rebond et de CAM.',
          ],
        },
      ],
    },
    {
      id: 'mig-6-prophylaxis',
      number: 6,
      title: 'Traitement de fond (SFEMC 2021 / EHF 2022)',
      tone: 'default',
      nodes: [
        {
          id: 'mig-proph-list',
          title: 'Quand débuter & molécules de 1re ligne',
          severity: 'info',
          details: [
            'Indications : ≥ 4–8 jours de migraine invalidante/mois, échec/intolérance des traitements de crise, risque de CAM ou migraines atypiques handicapantes.',
            '1re ligne : β-bloquants sans ASI (propranolol, métoprolol), candésartan, amitriptyline, topiramate (CI grossesse / contraception obligatoire !), flunarizine.',
            'Spécialisé (échec ≥ 2 traitements de fond) : anticorps anti-CGRP (erénumab, frémanézumab, galcanézumab), toxine botulinique (migraine chronique) ou gépants selon remboursement/accès.',
          ],
        },
      ],
    },
    {
      id: 'mig-7-myths',
      number: 7,
      title: '5 mythes démontés (migraines)',
      tone: 'info',
      nodes: [
        { id: 'mig-m1', title: '« Ce patient est migraineux connu, donc pas besoin d’écarter un drapeau rouge »', severity: 'critical', summary: 'FAUX — un migraineux peut aussi faire une HSA, une TVC ou un SVCR !' },
        { id: 'mig-m2', title: '« Une aura migraineuse doit toujours précéder une céphalée »', severity: 'info', summary: 'FAUX — l’aura peut être concomitante ou même isolée sans céphalée.' },
        { id: 'mig-m3', title: '« La morphine IV est le traitement de choix d’une crise rebelle aux urgences »', severity: 'warning', summary: 'FAUX — métoclopramide IV + hydratation + AINS ± MgSO₄ / dexaméthasone ; éviter les opioïdes.' },
        { id: 'mig-m4', title: '« Un triptan se prend pendant l’aura pour bloquer la douleur »', severity: 'info', summary: 'FAUX — prendre le triptan au début de la phase céphalalgique (moins efficace pendant l’aura).' },
        { id: 'mig-m5', title: '« Toute migraine avec faiblesse d’un hémicorps est bénigne »', severity: 'critical', summary: 'FAUX — le 1er épisode impose d’éliminer un AVC / AIT / dissection.' },
      ],
    },
    {
      id: 'mig-8-peds',
      number: 8,
      title: 'Spécificités pédiatriques & Grossesse',
      subtitle: 'Crises plus courtes, souvent bilatérales chez l’enfant',
      tone: 'pediatric',
      population: 'pediatric',
      nodes: [
        {
          id: 'mig-p1',
          title: 'Particularités pédiatriques (ICHD-3) & grossesse',
          severity: 'info',
          details: [
            'Enfant : durée plus courte (2 à 72 h au lieu de 4–72 h), souvent BILATÉRALE fronto-temporale, pâleur/douleur abdominale associées.',
            'Équivalents migraineux de l’enfant : vomissements cycliques, migraine abdominale, vertiges paroxystiques bénins, torticolis paroxystique bénin.',
            'Traitement de crise enfant : ibuprofène (1re ligne dès 3–6 mois) ou paracétamol + repos au calme/obscurité.',
            'Grossesse : amélioration fréquente aux T2/T3 ; paracétamol autorisé, AINS contre-indiqués à partir de 24 SA (prudence dès T1), sumatriptan discuté en avis spécialisé si échec.',
          ],
        },
      ],
    },
  ],
  sources: [
    {
      title: 'The International Classification of Headache Disorders, 3rd edition (ICHD-3)',
      organizationOrJournal: 'Cephalalgia (International Headache Society)',
      publicationYear: 2018,
      evidenceType: 'recommandation',
    },
    {
      title: 'French guidelines for the diagnosis and management of migraine in adults and children',
      organizationOrJournal: 'Revue Neurologique (SFEMC)',
      publicationYear: 2021,
      evidenceType: 'recommandation',
    },
    {
      title: 'SNNOOP10 list of red and orange flags for secondary headaches',
      organizationOrJournal: 'Neurology (Do TP et al.)',
      publicationYear: 2019,
      evidenceType: 'revue',
    },
  ],
  lastVerifiedAt: '2026-12-30',
};

export const SHEET_RCVS_SVCR: SheetBrick = {
  id: 'sheet-rcvs-svcr',
  type: 'situation',
  module: 'points-d-appel',
  title: 'Syndrome de Vasoconstriction Cérébrale Réversible (SVCR / RCVS)',
  shortTitle: 'SVCR / RCVS',
  subtitle:
    'Céphalées en coup de tonnerre récurrentes, facteurs déclenchants (post-partum, ISRS, triptans, cannabis), score RCVS₂, piège d’imagerie normale à J1, nimodipine & zéro corticoïde',
  keywords: [
    'svcr',
    'rcvs',
    'rcvs2',
    'vasoconstriction cerebrale reversible',
    'coup de tonnerre',
    'thunderclap',
    'hsa corticale',
    'nimodipine',
    'post-partum',
    'cannabis',
    'isrs',
    'triptan',
    'pacns',
    'vascularite',
    'pres',
  ],
  specialties: ['neuro', 'rea-anesth'],
  contexts: ['urgences', 'rea-bloc'],
  population: 'adult',
  isDemoPhase0: true,
  summaryBanner:
    'Des céphalées en coup de tonnerre RÉCURRENTES sur 1–3 semaines = SVCR (RCVS) jusqu’à preuve du contraire (après exclusion d’une HSA anévrismale, TVC ou dissection !). Arrêter IMMÉDIATEMENT tout vasoconstricteur (ISRS, triptans, cannabis, sympathomimétiques). Ne JAMAIS prescrire de corticoïdes (aggravation démontrée !). Praxis est une aide au raisonnement : la décision clinique revient EXCLUSIVEMENT au médecin.',
  quickToolIds: ['calc-rcvs2'],
  blocks: [
    {
      id: 'rcvs-1-h1',
      number: 1,
      title: 'Check-list urgence : céphalée en coup de tonnerre (TCH)',
      subtitle: 'La priorité n° 1 reste d’écarter une HSA anévrismale, une TVC ou une dissection',
      tone: 'danger',
      checklist: [
        {
          id: 'rcvs-c1',
          category: 'HSA',
          label: 'TDM cérébral sans IV en urgence (< 6 h : sensibilité très élevée pour HSA anévrismale) ± angio-TDM artériel/veineux ou PL si doute',
          required: true,
        },
        {
          id: 'rcvs-c2',
          category: 'Stop déclencheurs',
          label: 'Arrêter IMMÉDIATEMENT tous les vasoconstricteurs : ISRS/IRSNA, triptans, ergotés, pseudoéphédrine, cannabis, cocaïne, amphétamines, nicotine',
          required: true,
        },
        {
          id: 'rcvs-c3',
          category: 'Score',
          label: 'Calculer le score RCVS₂ pour orienter le diagnostic vs vascularite primitive du SNC (PACNS)',
          required: true,
        },
        {
          id: 'rcvs-c4',
          category: 'TA & Neuro',
          label: 'Surveiller la pression artérielle (éviter autant les poussées hypertensives extrêmes que l’hypotension !) et réaliser un examen neurologique régulier',
          required: true,
        },
      ],
    },
    {
      id: 'rcvs-2-triggers',
      number: 2,
      title: 'Facteurs déclenchants classiques (retrouvés dans > 50–80 % des cas)',
      tone: 'info',
      nodes: [
        {
          id: 'rcvs-trig-list',
          title: 'Interrogatoire minutieux (médicaments, toxiques, contexte)',
          severity: 'warning',
          details: [
            'Médicaments : antidépresseurs sérotoninergiques (ISRS / IRSNA), triptans, dérivés de l’ergot, décongestionnants nasaux (pseudoéphédrine / phényléphrine), immunosuppresseurs (tacrolimus, cyclophosphamide), bromocriptine, érythropoïétine.',
            'Toxiques : cannabis (cause majeure chez le sujet jeune !), cocaïne, amphétamines/ecstasy, alcoolisation massive (binge).',
            'Situations physiologiques : post-partum (souvent J1–J15 !), orgasme/rapport sexuel, effort physique intense, toux, douche chaude/froide, bain, défécation/Valsalva.',
          ],
        },
      ],
    },
    {
      id: 'rcvs-3-score-diff',
      number: 3,
      title: 'Score RCVS₂ & différentiel critique : Vascularite (PACNS)',
      subtitle: 'Confondre un SVCR et une vascularite du SNC expose à un danger thérapeutique majeur',
      tone: 'action',
      nodes: [
        {
          id: 'rcvs-diff-table',
          title: 'SVCR vs Vascularite primitive du SNC (PACNS)',
          severity: 'critical',
          details: [
            'SVCR : début aigu par céphalées en coup de tonnerre récurrentes, contexte déclenchant, LCR normal ou subnormal, vasoconstriction multifocale réversible à M3 → ZÉRO corticoïde !',
            'Vascularite (PACNS) : début subaigu progressif (céphalée sourde + troubles cognitifs/déficits multiples), LCR inflammatoire (pléiocytose, hyperprotéinorachie), lésions ischémiques multiples d’âges différents, prise de contraste de la paroi vasculaire à l’IRM → nécessite corticoïdes/immunosuppresseurs.',
            'Le score RCVS₂ ≥ 5 a une spécificité de 99 % en faveur du SVCR vs autres artériopathies intracrâniennes.',
          ],
          invokeToolIds: ['calc-rcvs2'],
        },
      ],
    },
    {
      id: 'rcvs-4-imaging',
      number: 4,
      title: 'Imagerie & chronologie piège (collier de perles retardé)',
      tone: 'info',
      nodes: [
        {
          id: 'rcvs-img-timing',
          title: 'Un angio-TDM/ARM normal à J1 n’élimine JAMAIS un SVCR !',
          severity: 'warning',
          details: [
            'Dans la 1re semaine, la vasoconstriction distale peut être invisible sur l’angio-TDM ou l’angio-IRM initiale (faux négatifs fréquents).',
            'Pic maximal de vasoconstriction segmentaire multifocale (« en collier de perles ») vers J7–J14 (visible par ARM, angio-TDM ou Doppler transcrânien sérié).',
            'Critère diagnostique obligatoire : normalisation / réversibilité quasi complète des sténoses vasculaires à 12 semaines (3 mois).',
          ],
          linkToId: 'interp-imaging',
        },
      ],
    },
    {
      id: 'rcvs-5-complications',
      number: 5,
      title: 'Complications à surveiller (surtout semaines 1 à 2)',
      tone: 'danger',
      nodes: [
        {
          id: 'rcvs-comp-list',
          title: 'Complications hémorragiques précoces & ischémiques plus tardives',
          severity: 'critical',
          details: [
            'HSA corticale / convexitale localisée (ne pas confondre avec une HSA anévrismale de la base !).',
            'Hématome lobaire intracérébral (souvent durant la 1re semaine).',
            'AVC ischémique jonctionnel (souvent semaines 2–3).',
            'Syndrome d’encéphalopathie postérieure réversible (PRES) associé possible (chevauchement physiopathologique).',
            'Crises convulsives (rares mais possibles).',
          ],
        },
      ],
    },
    {
      id: 'rcvs-6-treatment',
      number: 6,
      title: 'Traitement & contre-indications absolues',
      tone: 'action',
      nodes: [
        {
          id: 'rcvs-tx-rules',
          title: 'Mesures immédiates & traitement symptomatique',
          severity: 'info',
          details: [
            '1) Éviction définitive du/des facteur(s) déclenchant(s) + repos strict (éviter effort/Valsalva pendant quelques semaines).',
            '2) Antalgie simple (paracétamol ; éviter triptans, dérivés ergotés et sympathomimétiques).',
            '3) Nimodipine (PO ou IV selon tolérance/avis neuro) : souvent proposée pour réduire les céphalées/vasospasme (attention à l’HYPOTENSION artérielle qui aggraverait une ischémie !).',
            '4) ZÉRO CORTICOÏDE : les glucocorticoïdes sont associés à une aggravation clinique et radiologique dans le SVCR !',
            '5) Si suspicion de poussée hypertensive associée / PRES : contrôle tensionnel progressif sans hypotension.',
          ],
          linkToId: 'sheet-hypertensive-emergency',
        },
      ],
    },
    {
      id: 'rcvs-7-myths',
      number: 7,
      title: '5 mythes démontés (SVCR / RCVS)',
      tone: 'info',
      nodes: [
        { id: 'rcvs-m1', title: '« L’angio-TDM du jour 1 est normal donc ce n’est pas un SVCR »', severity: 'critical', summary: 'FAUX — les sténoses en collier de perles sont souvent retardées à J7–J14.' },
        { id: 'rcvs-m2', title: '« Une HSA vue au scanner impose toujours de chercher un anévrisme rompu »', severity: 'warning', summary: 'Une HSA strictement CORTICALE/convexitale évoque fortement un SVCR (ou TVC/angiopathie amyloïde chez le sujet âgé).' },
        { id: 'rcvs-m3', title: '« Dans le doute avec une vascularite, donnons des corticoïdes »', severity: 'critical', summary: 'DANGEREUX — les corticoïdes aggravent le SVCR !' },
        { id: 'rcvs-m4', title: '« Une patiente migraineuse en post-partum peut reprendre son triptan »', severity: 'critical', summary: 'CONTRE-INDIQUÉ — risque majeur d’aggraver le vasospasme.' },
        { id: 'rcvs-m5', title: '« Un SVCR donne toujours un déficit neurologique »', severity: 'info', summary: 'FAUX — dans la majorité des cas bénins, les céphalées en coup de tonnerre sont isolées.' },
      ],
    },
    {
      id: 'rcvs-8-followup',
      number: 8,
      title: 'Suivi & prévention des récidives',
      tone: 'default',
      nodes: [
        {
          id: 'rcvs-fu-rules',
          title: 'Contrôle à 3 mois & éducation patient',
          severity: 'info',
          details: [
            'Remettre une liste écrite des médicaments/substances à proscrire (triptans, ISRS/IRSNA à réévaluer avec spécialiste, décongestionnants nasaux, cannabis/stimulants).',
            'Imagerie vasculaire de contrôle à 12 semaines (M3) pour confirmer la réversibilité complète des sténoses.',
            'Pronostic globalement favorable (> 90 % sans séquelle en l’absence d’AVC/hématome majeur).',
          ],
        },
      ],
    },
  ],
  sources: [
    {
      title: 'RCVS₂ score and diagnostic approach for reversible cerebral vasoconstriction syndrome',
      organizationOrJournal: 'Neurology (Rocha EA et al.)',
      publicationYear: 2019,
      evidenceType: 'cohorte',
    },
    {
      title: 'Reversible cerebral vasoconstriction syndromes (review)',
      organizationOrJournal: 'The Lancet Neurology (Ducros A)',
      publicationYear: 2012,
      evidenceType: 'revue',
    },
    {
      title: 'ICHD-3 — Headache attributed to reversible cerebral vasoconstriction syndrome (RCVS)',
      organizationOrJournal: 'Cephalalgia (International Headache Society)',
      publicationYear: 2018,
      evidenceType: 'recommandation',
    },
  ],
  lastVerifiedAt: '2026-12-30',
};

export const SHEET_MYELOMA_CRAB: SheetBrick = {
  id: 'sheet-myeloma-crab',
  type: 'situation',
  module: 'points-d-appel',
  title: 'Myélome multiple, Critères CRAB & SLiM-CRAB (IMWG)',
  shortTitle: 'Myélome (CRAB / SLiM)',
  subtitle:
    'Urgences (hypercalcémie, rein myélomateux, compression médullaire), critères CRAB & SLiM-CRAB (IMWG 2014), bilan diagnostique (EPP/CLL/TDM corps entier), MGUS vs SMM & support',
  keywords: [
    'myelome',
    'crab',
    'slim',
    'slim-crab',
    'imwg',
    'mgus',
    'smm',
    'pic monoclonal',
    'epp',
    'immunofixation',
    'chaines legeres',
    'cll',
    'bence jones',
    'hypercalcemie',
    'compression medullaire',
    'r-iss',
    'plasmocytose',
    'ains',
  ],
  specialties: ['hemato', 'nephro', 'locomoteur', 'general'],
  contexts: ['urgences', 'ambulatoire'],
  population: 'adult',
  isDemoPhase0: true,
  summaryBanner:
    'Tout myélome suspecté impose de dépister en urgence : hypercalcémie sévère, IRA (néphropathie à cylindres), compression médullaire (IRM rachis entier) et hyperviscosité. Le diagnostic de myélome symptomatique repose sur ≥ 10 % de plasmocytes médullaires + ≥ 1 critère CRAB ou biomarqueur SLiM (IMWG 2014). Piège classique : une bandelette urinaire NÉGATIVE n’exclut JAMAIS une protéinurie de Bence-Jones !',
  blocks: [
    {
      id: 'mye-1-emerg',
      number: 1,
      title: 'Check-list des urgences vitales du myélome',
      subtitle: 'Rechercher immédiatement avant même la confirmation cytologique',
      tone: 'danger',
      checklist: [
        {
          id: 'mye-c1',
          category: 'Hypercalcémie',
          label: 'Calcémie corrigée / ionisée + ECG : si hypercalcémie sévère → hydratation NaCl 0,9 % + calcitonine/bisphosphonate (adapter au DFG !)',
          required: true,
        },
        {
          id: 'mye-c2',
          category: 'Rein',
          label: 'Créatinine / DFG : si IRA (néphropathie à cylindres myélomateux) → hydratation précoce, arrêt de TOUS les néphrotoxiques (AINS !), avis néphro/hémato urgent (dexaméthasone précoce !)',
          required: true,
        },
        {
          id: 'mye-c3',
          category: 'Compression',
          label: 'Rachialgie fébrile ou inflammatoire, déficit moteur/sensitif, troubles sphinctériens → IRM du rachis ENTIER en urgence (compression médullaire !)',
          required: true,
        },
        {
          id: 'mye-c4',
          category: 'Hyperviscosité',
          label: 'Signes d’hyperviscosité (saignements muqueux, flou visuel, confusion, céphalées) ou infection grave (hypogammaglobulinémie fonctionnelle) → avis réa/hémato',
          required: true,
        },
      ],
    },
    {
      id: 'mye-2-crab',
      number: 2,
      title: 'Critères CRAB (atteinte d’organe cible — IMWG)',
      subtitle: 'Un seul critère attribuable au clone plasmocytaire définit un myélome symptomatique',
      tone: 'info',
      nodes: [
        {
          id: 'mye-crab-list',
          title: 'Détail des seuils exacts C – R – A – B',
          severity: 'info',
          details: [
            'C — Calcium (Hypercalcémie) : calcémie > 2,75 mmol/L (> 11 mg/dL) OU > 0,25 mmol/L au-dessus de la limite supérieure de la normale.',
            'R — Renal (Insuffisance rénale) : clairance de la créatinine < 40 mL/min OU créatininémie > 177 µmol/L (> 2 mg/dL).',
            'A — Anemia (Anémie) : hémoglobine < 10 g/dL OU chute > 2 g/dL sous la limite inférieure de la normale.',
            'B — Bone (Lésions osseuses) : ≥ 1 lésion ostéolytique sur TDM corps entier faible dose, radio standard ou TEP-TDM.',
          ],
          linkToId: 'sheet-hypercalcemia',
        },
      ],
    },
    {
      id: 'mye-3-slim',
      number: 3,
      title: 'Biomarqueurs SLiM (IMWG 2014 — « SLiM-CRAB »)',
      subtitle: 'Permettent de traiter AVANT l’apparition irréversible des dommages d’organes CRAB',
      tone: 'action',
      nodes: [
        {
          id: 'mye-slim-list',
          title: 'Les 3 événements définissant le myélome (MDE)',
          severity: 'warning',
          details: [
            'S — Sixty (≥ 60 %) : plasmocytose médullaire clonale ≥ 60 % au myélogramme.',
            'Li — Light chains (Ratio ≥ 100) : ratio des chaînes légères libres (CLL) sériques impliquée / non impliquée ≥ 100 (avec CLL impliquée ≥ 100 mg/L).',
            'M — MRI (IRM) : > 1 lésion focale médullaire ≥ 5 mm à l’IRM corps entier ou rachis/bassin.',
          ],
        },
      ],
    },
    {
      id: 'mye-4-workup',
      number: 4,
      title: 'Bilan diagnostique structuré',
      tone: 'default',
      nodes: [
        {
          id: 'mye-workup-list',
          title: 'Biologie, moelle & imagerie recommandées',
          severity: 'info',
          details: [
            'Sang : EPP + immunofixation sérique (pour typer le pic : IgG, IgA, IgD…), dosage des chaînes légères libres (CLL κ/λ) sériques, NFS, créat/DFG, calcémie, albumine, β2-microglobuline, LDH.',
            'Urines : protéinurie des 24 h + EPP urinaire (recherche de chaînes légères / Bence-Jones — ATTENTION : la bandelette urinaire ne détecte que l’albumine et est FAUSSEMENT NÉGATIVE !).',
            'Moelle osseuse : myélogramme (≥ 10 % plasmocytes clonaux) + cytogénétique FISH (tri des anomalies de haut risque : del(17p), t(4;14), t(14;16)).',
            'Imagerie osseuse : TDM corps entier faible dose sans injection (remplace les anciennes radios squelette complet !) ± IRM si TDM négatif ou doute compression médullaire.',
          ],
          linkToId: 'interp-imaging',
        },
      ],
    },
    {
      id: 'mye-5-spectrum',
      number: 5,
      title: 'MGUS vs Myélome indolent (SMM) vs Myélome actif & R-ISS',
      tone: 'default',
      nodes: [
        {
          id: 'mye-spec-list',
          title: 'Ne pas traiter une MGUS ni un SMM sans critère SLiM-CRAB',
          severity: 'info',
          details: [
            'MGUS : pic < 30 g/L, plasmocytes médullaires < 10 %, AUCUN critère SLiM-CRAB → simple surveillance.',
            'Myélome indolent / smoldering (SMM) : pic ≥ 30 g/L (ou protéinurie monoclonale ≥ 500 mg/24 h) et/ou plasmocytes 10–59 %, SANS critère SLiM-CRAB → surveillance rapprochée (ou essai si très haut risque).',
            'Myélome symptomatique : ≥ 10 % plasmocytes (ou plasmocytome prouvé) + ≥ 1 critère CRAB ou SLiM → traitement hématologique.',
            'Pronostic R-ISS (stades I à III) : intègre albumine, β2-microglobuline, LDH et FISH haut risque.',
          ],
        },
      ],
    },
    {
      id: 'mye-6-support',
      number: 6,
      title: 'Mesures de support & pièges thérapeutiques',
      tone: 'danger',
      nodes: [
        {
          id: 'mye-supp-list',
          title: 'Protéger le rein, l’os et prévenir infections/thromboses',
          severity: 'warning',
          details: [
            'ZÉRO AINS (risque majeur de précipiter une IRA irréversible sur rein myélomateux !).',
            'Hydratation suffisante ; vérifier les produits de contraste iodés (risque modéré surtout si déshydratation/IRA — ne jamais refuser un examen vital mais hydrater !).',
            'Protection osseuse : bisphosphonates (acide zolédronique adapté au DFG) ou dénosumab + bilan dentaire préalable (risque d’ostéonécrose de la mâchoire !).',
            'Prévention : thromboprophylaxie systématique sous IMiD (lénalidomide/thalidomide/pomalidomide), prophylaxie anti-VZV sous inhibiteur de protéasome/anti-CD38, vaccins inactivés (pneumocoque, grippe, zona recombinant Shingrix).',
          ],
        },
      ],
    },
    {
      id: 'mye-7-myths',
      number: 7,
      title: '5 mythes démontés (myélome)',
      tone: 'info',
      nodes: [
        { id: 'mye-m1', title: '« Une bandelette urinaire négative élimine une protéinurie de Bence-Jones »', severity: 'critical', summary: 'FAUX — la BU ne voit que l’albumine, jamais les chaînes légères libres !' },
        { id: 'mye-m2', title: '« Une EPP normale élimine totalement un myélome »', severity: 'warning', summary: 'FAUX — les myélomes à chaînes légères (~15–20 %) ou non sécrétants n’ont pas de pic sérique → toujours doser les CLL sériques.' },
        { id: 'mye-m3', title: '« On peut donner un AINS pour soulager une douleur lombaire de myélome »', severity: 'critical', summary: 'CONTRE-INDIQUÉ — risque majeur d’insuffisance rénale aiguë sévère.' },
        { id: 'mye-m4', title: '« Le bilan osseux de référence reste la série de radios standards »', severity: 'info', summary: 'OBSOLÈTE — TDM corps entier faible dose (ou TEP/IRM) nettement plus sensible.' },
        { id: 'mye-m5', title: '« Tout pic monoclonal à l’EPP est un myélome à traiter »', severity: 'info', summary: 'FAUX — la MGUS est très fréquente et ne nécessite qu’une surveillance.' },
      ],
    },
    {
      id: 'mye-8-treatment',
      number: 8,
      title: 'Orientation thérapeutique spécialisée (aperçu)',
      tone: 'default',
      nodes: [
        {
          id: 'mye-tx-overview',
          title: 'Prise en charge en centre d’hématologie',
          severity: 'info',
          details: [
            'Patients éligibles à l’intensification (< 65–70 ans en bon état général) : induction par quadrithérapie (anti-CD38 + inhibiteur de protéasome + IMiD + dexaméthasone) puis autogreffe de cellules souches et entretien.',
            'Patients non éligibles : associations à base d’anti-CD38 (ex. daratumumab-lénalidomide-dexaméthasone) adaptées à la fragilité.',
          ],
        },
      ],
    },
  ],
  sources: [
    {
      title: 'International Myeloma Working Group updated criteria for the diagnosis of multiple myeloma (SLiM-CRAB)',
      organizationOrJournal: 'The Lancet Oncology (Rajkumar SV et al.)',
      publicationYear: 2014,
      evidenceType: 'recommandation',
    },
    {
      title: 'Multiple Myeloma: EHA-ESMO Clinical Practice Guidelines',
      organizationOrJournal: 'Annals of Oncology (EHA / ESMO)',
      publicationYear: 2021,
      evidenceType: 'recommandation',
    },
  ],
  lastVerifiedAt: '2026-12-30',
};

export const SHEET_SCLERODERMA_CREST: SheetBrick = {
  id: 'sheet-scleroderma-crest',
  type: 'situation',
  module: 'points-d-appel',
  title: 'Sclérodermie systémique & Syndrome CREST (ACR/EULAR)',
  shortTitle: 'Sclérodermie / CREST',
  subtitle:
    'Urgences vitales (crise rénale sclérodermique → IEC, HTAP, PID, ischémie digitale), critères CREST & ACR/EULAR 2013, auto-anticorps & dépistage annuel',
  keywords: [
    'sclerodermie',
    'crest',
    'crise renale',
    'crs',
    'raynaud',
    'capillaroscopie',
    'anti-centromere',
    'scl70',
    'arn polymerase',
    'htap',
    'pid',
    'fibrose',
    'acr eular',
    'calcinose',
    'telangiectasie',
    'iec',
    'captopril',
    'iloprost',
  ],
  specialties: ['locomoteur', 'pneumo', 'cardio', 'nephro', 'general'],
  contexts: ['urgences', 'ambulatoire'],
  population: 'adult',
  isDemoPhase0: true,
  summaryBanner:
    'Les 3 urgences mortelles de la sclérodermie systémique sont : la CRISE RÉNALE SCLÉRODERMIQUE (HTA aiguë + IRA + MAT → IEC immédiat, ZÉRO corticoïde > 15 mg/j !), l’HTAP et la PID fibrosante. Le syndrome CREST correspond à la forme cutanée limitée (anti-centromères), mais exige tout de même un dépistage annuel (ETT + EFR/DLCO) !',
  blocks: [
    {
      id: 'ssc-1-emerg',
      number: 1,
      title: 'Check-list des urgences vitales sclérodermiques',
      subtitle: 'Rechercher activement devant toute dyspnée, poussée hypertensive ou ulcère digital',
      tone: 'danger',
      checklist: [
        {
          id: 'ssc-c1',
          category: 'Crise rénale (CRS)',
          label: 'HTA d’apparition récente + élévation créatinine + signes de MAT (hémolyse, schizocytes, thrombopénie) → IEC en urgence (captopril) !',
          required: true,
        },
        {
          id: 'ssc-c2',
          category: 'Corticoïdes !',
          label: 'Éviter impérativement les corticoïdes > 15 mg/j équivalent prednisone (facteur déclenchant majeur de crise rénale sclérodermique !)',
          required: true,
        },
        {
          id: 'ssc-c3',
          category: 'HTAP / PID',
          label: 'Dyspnée récente / syncope d’effort / baisse DLCO → ETT (pression artérielle pulmonaire) et TDM thoracique haute résolution',
          required: true,
        },
        {
          id: 'ssc-c4',
          category: 'Ischémie digitale',
          label: 'Doigt cyanosé froid/nécrosé, douleur insomniante → urgences vasculaires/médecine interne (protection chaleur, inhibiteur calcique, discuter iloprost IV)',
          required: true,
        },
      ],
    },
    {
      id: 'ssc-2-crest',
      number: 2,
      title: 'Syndrome CREST (limitée) vs Forme cutanée diffuse & Auto-anticorps',
      tone: 'info',
      nodes: [
        {
          id: 'ssc-crest-detail',
          title: 'Acronyme C – R – E – S – T (forme cutanée limitée)',
          severity: 'info',
          details: [
            'C — Calcinose sous-cutanée (doigts, coudes, genoux).',
            'R — Phénomène de Raynaud (souvent inaugural, précède de plusieurs années les autres signes !).',
            'E — Atteinte œsophagienne (Esophageal dysmotility : RGO sévère, dysphagie, hypotonie SIO).',
            'S — Sclérodactylie (épaississement cutané distal aux coudes/genoux et visage).',
            'T — Télangiectasies (visage, lèvres, paumes, muqueuses).',
          ],
        },
        {
          id: 'ssc-antibodies',
          title: 'Les 3 grands profils d’auto-anticorps (très prédictifs !)',
          severity: 'warning',
          details: [
            'Anti-centromères : forme cutanée limitée / CREST → risque majeur d’HTAP tardive et d’ulcères digitaux.',
            'Anti-topoisomérase I (anti-Scl70) : forme cutanée diffuse → risque majeur de pneumopathie interstitielle diffuse (PID) fibrosante.',
            'Anti-ARN polymérase III : forme diffuse rapide → risque TRÈS élevé de crise rénale sclérodermique (CRS) ET de cancer synchrone (dépistage recommandé !).',
          ],
        },
      ],
    },
    {
      id: 'ssc-3-criteria',
      number: 3,
      title: 'Critères de classification ACR/EULAR 2013 (score ≥ 9 pts)',
      tone: 'action',
      nodes: [
        {
          id: 'ssc-acr-list',
          title: 'Items clés (épaississement proximal aux MCP = diagnostic à lui seul)',
          severity: 'info',
          details: [
            'Épaississement cutané des deux mains remontant en proximal des MCP : 9 points (suffit seul !).',
            'Épaississement des doigts : doigts boudinés (2 pts) ou sclérodactylie distale aux MCP (4 pts).',
            'Lésions pulpaires digitales : ulcères digitaux (2 pts) ou cicatrices déprimées (3 pts).',
            'Télangiectasies (2 pts) ; Capillaroscopie péri-unguéale anormale (mégacapillaires / plages avasculaires : 2 pts).',
            'HTAP et/ou PID (2 pts) ; Phénomène de Raynaud (3 pts) ; Auto-anticorps spécifiques (anti-centromère, anti-Scl70 ou anti-ARN pol III : 3 pts).',
          ],
        },
      ],
    },
    {
      id: 'ssc-4-screening',
      number: 4,
      title: 'Bilan initial & dépistage annuel obligatoire',
      tone: 'default',
      nodes: [
        {
          id: 'ssc-screen-list',
          title: 'Même en forme limitée / CREST, ne jamais relâcher la surveillance !',
          severity: 'info',
          details: [
            'Cœur / Poumon annuel : ETT (dépistage HTAP) + EFR avec DLCO (baisse isolée de DLCO = alerte HTAP ou PID précoce !).',
            'TDM thoracique haute résolution (HR) au diagnostic puis selon clinique/EFR.',
            'Auto-mesure tensionnelle régulière à domicile (surtout si forme diffuse précoce ou anti-ARN pol III) + créatininémie / protéinurie.',
            'Capillaroscopie péri-unguéale (mégacapillaires, hémorragies en flammèche, raréfaction).',
          ],
          linkToId: 'interp-imaging',
        },
      ],
    },
    {
      id: 'ssc-5-renal-crisis',
      number: 5,
      title: 'Focus : Crise rénale sclérodermique (CRS)',
      tone: 'danger',
      nodes: [
        {
          id: 'ssc-crs-tx',
          title: 'HTA maligne + IRA + MAT → IEC en urgence',
          severity: 'critical',
          details: [
            'Tableau : poussée hypertensive brutale (parfois absente dans 10 % des formes normotensives !), céphalées/OAP, IRA rapidement progressive, hémolyse mécanique (schizocytes, LDH ↑, haptoglobine effondrée) et thrombopénie.',
            'Traitement de 1re ligne ABSOLU : Inhibiteur de l’Enzyme de Conversion (captopril à dose titrée rapidement) — POURSUIVRE même si la créatinine monte initialement !',
            'Éviter les corticoïdes haute dose et les β-bloquants purs (risque d’aggraver le Raynaud).',
          ],
          linkToId: 'sheet-hypertensive-emergency',
        },
      ],
    },
    {
      id: 'ssc-6-tx',
      number: 6,
      title: 'Prise en charge symptomatique & d’organe',
      tone: 'default',
      nodes: [
        {
          id: 'ssc-tx-list',
          title: 'Raynaud, ulcères digitaux, RGO & atteintes viscérales',
          severity: 'info',
          details: [
            'Phénomène de Raynaud : protection thermique globale, arrêt du tabac, éviction β-bloquants/vasoconstricteurs ; 1re ligne médicamenteuse = inhibiteur calcique dihydropyridine (nifédipine/amlodipine).',
            'Ulcères digitaux actifs / ischémie critique : iloprost IV en hospitalisation ; bosentan pour prévention des récidives.',
            'RGO / œsophage : IPP au long cours + mesures posturales.',
            'PID fibrosante / HTAP : prise en charge en centre de référence (mycophénolate, nintédanib, thérapies ciblées HTAP).',
          ],
        },
      ],
    },
    {
      id: 'ssc-7-myths',
      number: 7,
      title: '5 mythes démontés (sclérodermie / CREST)',
      tone: 'info',
      nodes: [
        { id: 'ssc-m1', title: '« Le syndrome CREST est une forme purement bénigne sans risque vital »', severity: 'critical', summary: 'FAUX — risque majeur d’HTAP tardive → ETT + DLCO annuels obligatoires !' },
        { id: 'ssc-m2', title: '« Il faut arrêter l’IEC dans une crise rénale si la créatinine augmente »', severity: 'critical', summary: 'FAUX — l’IEC est le traitement salvateur de la CRS (ne pas l’arrêter sur une hausse initiale modérée).' },
        { id: 'ssc-m3', title: '« On peut donner une cure de prednisone 60 mg/j pour des arthralgies de sclérodermie »', severity: 'critical', summary: 'DANGEREUX — risque majeur de déclencher une crise rénale sclérodermique.' },
        { id: 'ssc-m4', title: '« Un Raynaud isolé avec anticorps antinucléaires négatifs est une sclérodermie »', severity: 'info', summary: 'TRÈS PEU PROBABLE — la quasi-totalité des sclérodermies ont des AAN positifs et une capillaroscopie anormale.' },
        { id: 'ssc-m5', title: '« Une baisse isolée de la DLCO est banale »', severity: 'warning', summary: 'FAUX — alerte précoce d’HTAP ou de PID débutante !' },
      ],
    },
    {
      id: 'ssc-8-education',
      number: 8,
      title: 'Suivi ambulatoire & éducation du patient',
      tone: 'default',
      nodes: [
        {
          id: 'ssc-edu-list',
          title: 'Mesures concrètes au quotidien',
          severity: 'info',
          details: [
            'Arrêt ABSOLU du tabac (vasoconstriction digitale et aggravation pulmonaire).',
            'Auto-mesure tensionnelle régulière et consultation immédiate si TA ≥ 140–150/90 mmHg inhabituelle (surtout forme diffuse / anti-ARN pol III).',
            'Soins et hydratation cutanée, gants chauds dès 15–18 °C, protection contre les micro-traumatismes digitaux.',
          ],
        },
      ],
    },
  ],
  sources: [
    {
      title: '2013 Classification Criteria for Systemic Sclerosis (ACR/EULAR)',
      organizationOrJournal: 'Annals of the Rheumatic Diseases (van den Hoogen F et al.)',
      publicationYear: 2013,
      evidenceType: 'recommandation',
    },
    {
      title: 'EULAR recommendations for the treatment of systemic sclerosis (update)',
      organizationOrJournal: 'Annals of the Rheumatic Diseases (EULAR)',
      publicationYear: 2023,
      evidenceType: 'recommandation',
    },
  ],
  lastVerifiedAt: '2026-12-30',
};

export const IBCC_SHEETS_PART11: SheetBrick[] = [
  SHEET_MIGRAINE_ICHD3,
  SHEET_RCVS_SVCR,
  SHEET_MYELOMA_CRAB,
  SHEET_SCLERODERMA_CREST,
];
