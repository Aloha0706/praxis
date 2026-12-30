import type { SheetBrick } from '../../core/types/knowledge';

/**
 * Lot 3 — Infections courantes ambulatoires & ORL (HAS 2024, SPILF, GPIP, SFD, SPLF, GOLD 2024, ANSM).
 *
 * 1. Infections ORL courantes (OMA, otite externe, sinusites, angine & drapeaux rouges)
 * 2. Cystites (simple, à risque, gravidique) & IST courantes (gonocoque, Chlamydia, syphilis, herpès, IGH)
 * 3. Bronchite aiguë, EABPCO, Coqueluche & Gastro-entérite aiguë (adulte & enfant)
 *
 * Contenu original de synthèse en français — zéro ECN/EDN, zéro PMID/DOI inventé.
 */

export const SHEET_ORL_COMMON_INFECTIONS: SheetBrick = {
  id: 'sheet-orl-common-infections',
  type: 'situation',
  module: 'points-d-appel',
  title: 'Infections ORL courantes (Otites, Sinusites & Angine)',
  shortTitle: 'ORL (Otite / Sinusite / Angine)',
  subtitle:
    'OMA purulente vs congestive, otite externe, sinusites maxillaire vs frontale/ethmoïdale, angine (McIsaac + TDR), drapeaux rouges (mastoïdite, phlegmon, ethmoïdite) & piège AINS',
  keywords: [
    'otite',
    'oma',
    'otite externe',
    'otite moyenne',
    'sinusite',
    'maxillaire',
    'frontale',
    'ethmoidite',
    'sphenoidite',
    'angine',
    'tdr',
    'mcisaac',
    'streptocoque',
    'phlegmon',
    'mastoidite',
    'rhinopharyngite',
    'amoxicilline',
    'ains orl',
    'has 2024',
  ],
  specialties: ['infectio', 'orl-ophtalmo', 'general', 'pediatrie'],
  contexts: ['ambulatoire', 'urgences', 'pediatrie'],
  population: 'both',
  isDemoPhase0: true,
  summaryBanner:
    'La grande majorité des infections ORL courantes sont virales (rhinopharyngite, otite congestive, sinusite maxillaire précoce, angine à TDR−). Cibler l’antibiothérapie (amoxicilline en 1re ligne) sur les critères stricts HAS/SPILF/GPIP, dépister les drapeaux rouges (mastoïdite, ethmoïdite, phlegmon, Lemierre) et ÉVITER les AINS. Praxis est une aide au raisonnement : la décision clinique et la prescription reviennent EXCLUSIVEMENT au médecin.',
  quickToolIds: ['calc-mcisaac'],
  blocks: [
    {
      id: 'orl-1-redflags',
      number: 1,
      title: 'Check-list & drapeaux rouges ORL à ne jamais rater',
      subtitle: 'Hors drapeaux rouges, ne jamais prescrire d’ATB pour une rhinopharyngite ou une otite congestive',
      tone: 'danger',
      checklist: [
        {
          id: 'orl-c1',
          category: 'Mastoïdite',
          label: 'Vérifier le pavillon de l’oreille : décollement, œdème/douleur rétro-auriculaire fébrile = mastoïdite aiguë → urgences ORL / TDM / ATB IV',
          required: true,
        },
        {
          id: 'orl-c2',
          category: 'Ethmoïdite',
          label: 'Vérifier les paupières : œdème palpébral fébrile (angle interne), exophtalmie, diplopie, baisse d’acuité visuelle = ethmoïdite aiguë → urgence hospitalière',
          required: true,
        },
        {
          id: 'orl-c3',
          category: 'Phlegmon / Cellulite',
          label: 'Rechercher trismus, voix « patate chaude », hypersialorrhée, dyspnée, torticolis fébrile ou placard cervical inflammatoire (phlegmon péri-amygdalien, cellulite cervicale, syndrome de Lemierre)',
          required: true,
        },
        {
          id: 'orl-c4',
          category: 'Épiglottite',
          label: 'Dyspnée laryngée, hypersialorrhée, position penchée en avant : ne PAS forcer l’abaisse-langue, appel réa / ORL immédiat',
          required: true,
        },
      ],
    },
    {
      id: 'orl-2-otitis',
      number: 2,
      title: 'Otite moyenne aiguë (OMA) & Otite externe',
      subtitle: 'Le critère clé de l’OMA purulente = bombement tympanique ou otorrhée purulente',
      tone: 'action',
      nodes: [
        {
          id: 'orl-oma-dx',
          title: 'OMA purulente : qui traiter par antibiotiques ? (HAS / GPIP)',
          severity: 'info',
          details: [
            'Diagnostic positif : signes fonctionnels (otalgie/fièvre/irritabilité) + tympan BOMBÉ opaque/purulent ou otorrhée purulente (un simple tympan rouge/congestif isolé = viral, pas d’ATB !).',
            'Enfant < 2 ans : ATB d’emblée — Amoxicilline 80–90 mg/kg/j (8–10 jours).',
            'Enfant ≥ 2 ans avec symptômes peu intenses : surveillance 48–72 h avec antalgiques seuls (ATB différée si persistance/aggravation). Si symptômes intenses (fièvre élevée, otalgie sévère) : Amoxicilline 5 jours.',
            'Adulte : Amoxicilline 1 g × 3/j pendant 5 jours si OMA purulente confirmée.',
            'Syndrome otite-conjonctivite purulente (suspect H. influenzae) : Amoxicilline-acide clavulanique.',
          ],
        },
        {
          id: 'orl-oe',
          title: 'Otite externe aiguë (douleur à la traction du tragus)',
          severity: 'warning',
          details: [
            '1re intention : gouttes auriculaires antibiotiques (ofloxacine ou ciprofloxacine, obligatoires si doute sur perforation tympanique !) + éviction eau/coton-tige + antalgiques. PAS d’ATB orale.',
            'Drapeau rouge : patient diabétique âgé ou immunodéprimé avec otalgie intense insomniante et tissu de granulation du CAE → otite externe nécrosante (maligne) à Pseudomonas (urgence hospitalière/ORL).',
          ],
        },
      ],
    },
    {
      id: 'orl-3-sinusitis',
      number: 3,
      title: 'Sinusites aiguës : maxillaire vs frontale / ethmoïdale / sphénoïdale',
      tone: 'info',
      nodes: [
        {
          id: 'orl-sin-max',
          title: 'Sinusite maxillaire aiguë (souvent virale !)',
          severity: 'info',
          details: [
            'ATB UNIQUEMENT si : ≥ 2 critères majeurs (douleur infra-orbitaire unilatérale/pulsatile/aggravée tête penchée, rhinorrhée purulente unilatérale/postérieure, persistance > 10 j ou aggravation secondaire après amélioration initiale = double sickening).',
            '1re intention (adulte) : Amoxicilline 1 g × 3/j pendant 7 jours (HAS 2024).',
            'Si origine dentaire ou échec : Amoxicilline-acide clavulanique.',
            'Allergie pénicilline sans anaphylaxie : C2G/C3G orale (céfuroxime-axétil / cefpodoxime) ; si allergie grave : pristinamycine ou lévofloxacine en dernier recours.',
          ],
        },
        {
          id: 'orl-sin-other',
          title: 'Sinusite frontale, ethmoïdale ou sphénoïdale = ATB d’emblée',
          severity: 'warning',
          details: [
            'Risque plus élevé de complications orbitaires ou intracrâniennes (abcès, méningite, thrombose du sinus caverneux).',
            '1re intention : Amoxicilline-acide clavulanique pendant 7 jours (réévaluation rapide à 48–72 h).',
            'Céphalée rétro-orbitaire/vertex intense (sphénoïdale), fièvre élevée ou signe neurologique/oculaire : imagerie (TDM injecté) et avis ORL urgent.',
          ],
          linkToId: 'interp-imaging',
        },
      ],
    },
    {
      id: 'orl-4-angina',
      number: 4,
      title: 'Angine aiguë (McIsaac + TDR obligatoire)',
      tone: 'action',
      nodes: [
        {
          id: 'orl-ang-tx',
          title: 'Arbre décisionnel pragmatique (HAS)',
          severity: 'info',
          details: [
            'Chez l’adulte : calculer le score de McIsaac ; faire un TDR streptocoque A si score ≥ 2.',
            'Chez l’enfant ≥ 3 ans : TDR systématique (même si score bas) avant de prescrire un antibiotique.',
            'Si TDR positif : Amoxicilline 6 jours (adulte 1 g × 2/j ; enfant 50 mg/kg/j en 2 prises).',
            'Allergie pénicilline sans anaphylaxie : cefpodoxime 5 j ; anaphylaxie : clarithromycine 5 j ou azithromycine 3 j.',
            'Piège MNI (EBV) : éruption maculopapuleuse sous amoxicilline chez l’ado/jeune adulte (≠ allergie vraie à la pénicilline dans la majorité des cas !).',
          ],
        },
      ],
    },
    {
      id: 'orl-5-complications',
      number: 5,
      title: 'Complications locales & régionales urgentes',
      tone: 'danger',
      nodes: [
        {
          id: 'orl-comp-list',
          title: 'Quand transférer immédiatement aux urgences / ORL',
          severity: 'critical',
          details: [
            'Phlegmon péri-amygdalien : trismus, déviation luette, asymétrie voile → ponction/drainage ORL + Amox-clav IV.',
            'Mastoïdite aiguë : décollement du pavillon + fièvre → hospitalisation, ATB IV, imagerie ± paracentèse/mastoïdectomie.',
            'Ethmoïdite aiguë extériorisée : œdème palpébral fébrile → hospitalisation, C3G IV + vancomycine/clindamycine selon stade, TDM injecté si signe oculaire.',
          ],
        },
      ],
    },
    {
      id: 'orl-6-symptomatic',
      number: 6,
      title: 'Traitements symptomatiques & alerte AINS / vasoconstricteurs',
      tone: 'default',
      nodes: [
        {
          id: 'orl-ains',
          title: 'Paracétamol + lavage de nez — ÉVITER les AINS',
          severity: 'warning',
          details: [
            'AINS (ibuprofène, kétoprofène…) déconseillés / à éviter dans les infections ORL bactériennes (angine, OMA, sinusite) : risque démontré de cellulite cervicale, phlegmon et complications invasives (ANSM / HAS).',
            'Vasoconstricteurs oraux (pseudoéphédrine) : balance bénéfice/risque défavorable (AVC, IDM) — ne plus recommander (ANSM).',
            'Lavage nasal au sérum physiologique et antalgiques simples (paracétamol) = socle du confort.',
          ],
          linkToId: 'sheet-pain-analgesics',
        },
      ],
    },
    {
      id: 'orl-7-myths',
      number: 7,
      title: '5 mythes démontés (ORL courante)',
      tone: 'info',
      nodes: [
        { id: 'orl-m1', title: '« Rhinorrhée verte/jaune = sinusite bactérienne »', severity: 'info', summary: 'FAUX — la coloration vient des PNN/myéloperoxydase, même dans un rhume viral banal.' },
        { id: 'orl-m2', title: '« Un tympan rouge = otite à traiter par amoxicilline »', severity: 'info', summary: 'FAUX — sans bombement ni otorrhée purulente, un tympan rouge isolé (pleurs, fièvre, virus) ne se traite pas.' },
        { id: 'orl-m3', title: '« Les amygdales blanches prouvent une angine à strepto »', severity: 'warning', summary: 'FAUX — l’EBV (MNI) et d’autres virus donnent des enduits blanchâtres ; toujours vérifier par TDR.' },
        { id: 'orl-m4', title: '« Il faut faire une radio de Blondeau pour diagnostiquer une sinusite »', severity: 'info', summary: 'FAUX — diagnostic purement clinique (radiographie standard obsolète et inutile).' },
        { id: 'orl-m5', title: '« Une otite externe se traite par amoxicilline PO »', severity: 'warning', summary: 'FAUX — traitement local par gouttes antibiotiques uniquement (sauf otite externe maligne).' },
      ],
    },
    {
      id: 'orl-8-peds',
      number: 8,
      title: 'Spécificités pédiatriques',
      subtitle: 'Repères clés de la consultation ORL de l’enfant',
      tone: 'pediatric',
      population: 'pediatric',
      nodes: [
        {
          id: 'orl-p1',
          title: 'Âges pivots & conduites pédiatriques',
          severity: 'info',
          details: [
            'Angine < 3 ans : exceptionnellement streptococcique → pas de TDR ni d’ATB en routine.',
            'OMA purulente < 2 ans : ATB d’emblée (Amoxicilline 80–90 mg/kg/j, 8–10 j) ; ≥ 2 ans peu sévère : antalgiques + réévaluation 48 h.',
            'Ethmoïdite aiguë du jeune enfant : urgence classique (œdème palpébral fébrile unilatéral).',
            'Zéro AINS dans les infections ORL fébriles / varicelle : paracétamol en 1re ligne.',
          ],
        },
      ],
    },
  ],
  sources: [
    {
      title: 'Antibiothérapie des infections respiratoires hautes (sinusite, angine, OMA)',
      organizationOrJournal: 'HAS / SPILF / GPIP',
      publicationYear: 2024,
      evidenceType: 'recommandation',
    },
    {
      title: 'Infections bactériennes graves associées aux AINS',
      organizationOrJournal: 'ANSM (Agence Nationale de Sécurité du Médicament)',
      publicationYear: 2019,
      evidenceType: 'recommandation',
    },
  ],
  lastVerifiedAt: '2026-12-29',
};

export const SHEET_CYSTITIS_STI_AMBULATORY: SheetBrick = {
  id: 'sheet-cystitis-sti-ambulatory',
  type: 'situation',
  module: 'points-d-appel',
  title: 'Cystites & IST courantes (ambulatoire)',
  shortTitle: 'Cystites & IST',
  subtitle:
    'Cystite simple (fosfomycine 1 dose / pivmécillinam), gravidique & à risque, urétrites/cervicites (gonocoque + Chlamydia), syphilis, herpès, IGH & mycoses/vaginose',
  keywords: [
    'cystite',
    'fosfomycine',
    'pivmecillinam',
    'nitrofurantoine',
    'cystite gravidique',
    'ist',
    'uretrite',
    'cervicite',
    'chlamydia',
    'gonocoque',
    'doxycycline',
    'ceftriaxone',
    'syphilis',
    'herpes genital',
    'valaciclovir',
    'igh',
    'salpingite',
    'vaginose',
    'mycose',
    'spilf',
    'has',
  ],
  specialties: ['infectio', 'nephro', 'gyneco-obs', 'general'],
  contexts: ['ambulatoire', 'urgences'],
  population: 'adult',
  isDemoPhase0: true,
  summaryBanner:
    'Dans la cystite aiguë simple : bandelette urinaire SEULE (pas d’ECBU) → Fosfomycine-trométamol 3 g dose unique (1re ligne) ou Pivmécillinam 3 j (2e ligne). Dans les IST : dépistage élargi systématique (Chlamydia, Gonocoque, VIH, syphilis, VHB ± VHC) + traitement des partenaires.',
  blocks: [
    {
      id: 'cys-1-triage',
      number: 1,
      title: 'Check-list de triage initial (avant toute ordonnance)',
      subtitle: 'Écarter PNA, grossesse, facteur de complication et IST',
      tone: 'danger',
      checklist: [
        {
          id: 'cys-c1',
          category: 'PNA ?',
          label: 'Rechercher fièvre, frissons ou douleur lombaire : si présents = pyélonéphrite aiguë (basculer sur la fiche PNA / Urosepsis)',
          required: true,
        },
        {
          id: 'cys-c2',
          category: 'Grossesse ?',
          label: 'Chez toute femme en âge de procréer : vérifier la possibilité de grossesse (si enceinte → ECBU obligatoire)',
          required: true,
        },
        {
          id: 'cys-c3',
          category: 'Complication ?',
          label: 'Vérifier les facteurs de risque de complication : sexe masculin, anomalie urologique, immunodépression grave, IRC sévère (DFG < 30), sujet âgé fragile',
          required: true,
        },
        {
          id: 'cys-c4',
          category: 'IST ?',
          label: 'Rechercher écoulement urétral/vaginal, ulcération génitale, douleur pelvienne ou rapport à risque récent',
          required: true,
        },
      ],
    },
    {
      id: 'cys-2-simple',
      number: 2,
      title: 'Cystite aiguë simple (femme sans facteur de risque)',
      subtitle: 'Zéro ECBU, zéro fluoroquinolone, zéro C3G !',
      tone: 'action',
      nodes: [
        {
          id: 'cys-simple-tx',
          title: 'Bandelette urinaire (BU) seule + traitement court (SPILF)',
          severity: 'info',
          details: [
            '1re intention : Fosfomycine-trométamol 3 g PO en dose UNIQUE (même si doute léger, très faible résistance d’E. coli).',
            '2e intention : Pivmécillinam 400 mg × 2/j PO pendant 3 jours.',
            'Éviter la nitrofurantoïne en 1re intention (réservée en 3e intention 5 j pour les rares échecs/CI, jamais en traitement prolongé).',
            'Zéro fluoroquinolone et zéro C3G dans la cystite simple (préservation écologique).',
          ],
        },
      ],
    },
    {
      id: 'cys-3-risk-preg',
      number: 3,
      title: 'Cystite à risque, gravidique & récidivante',
      tone: 'info',
      nodes: [
        {
          id: 'cys-preg',
          title: 'Grossesse : bactériurie asymptomatique & cystite gravidique',
          severity: 'warning',
          details: [
            'ECBU systématique avant tout traitement + contrôle à 8–10 j puis ECBU mensuel jusqu’à l’accouchement.',
            'La bactériurie asymptomatique de la femme enceinte doit être TRAITÉE (risque de PNA et d’accouchement prématuré).',
            'Molécules sûres : fosfomycine dose unique, pivmécillinam, nitrofurantoïne (hors terme), amoxicilline/céfixime selon antibiogramme.',
          ],
          linkToId: 'sheet-pregnancy-follow-up',
        },
        {
          id: 'cys-risk',
          title: 'Cystite à risque de complication / récidivante',
          severity: 'info',
          details: [
            'Cystite à risque : ECBU obligatoire, traitement différé adapté à l’antibiogramme si clinique tolérable (7 jours).',
            'Cystite récidivante (≥ 4 épisodes/12 mois) : règles hygiéno-diététiques (hydratation, mictions non retenues), œstrogènes locaux si ménopause, canneberge/D-mannose discutables ; antibioprophylaxie en dernier recours.',
          ],
        },
      ],
    },
    {
      id: 'cys-4-urethritis',
      number: 4,
      title: 'Urétrites & Cervicites (Gonocoque & Chlamydia)',
      subtitle: 'Co-infection fréquente → toujours traiter les deux en probabiliste',
      tone: 'action',
      nodes: [
        {
          id: 'cys-sti-tx',
          title: 'Bilan + traitement probabiliste (SFD / SPILF / HAS)',
          severity: 'warning',
          details: [
            'Prélèvement AVANT traitement : PCR Chlamydia trachomatis & Neisseria gonorrhoeae (1er jet urinaire homme / auto-prélèvement vaginal femme) + dépistage VIH, syphilis, VHB (± VHC).',
            'Gonocoque : Ceftriaxone 1 g IM ou IV en dose UNIQUE.',
            'Chlamydia (co-traitement systématique) : Doxycycline 100 mg × 2/j PO pendant 7 jours (meilleure efficacité que l’azithromycine sur les localisations rectales ; azithromycine 1 g dose unique si grossesse/contre-indication).',
            'Rapports protégés / abstinence pendant 7 jours + dépistage et traitement des partenaires récents.',
          ],
        },
      ],
    },
    {
      id: 'cys-5-syphilis-hsv',
      number: 5,
      title: 'Syphilis précoce & Herpès génital',
      tone: 'default',
      nodes: [
        {
          id: 'cys-syph',
          title: 'Syphilis précoce (< 1 an : primaire, secondaire, latente précoce)',
          severity: 'info',
          details: [
            'Diagnostic sérologique : test tréponémique + non tréponémique (VDRL/RPR quantitatif pour le suivi).',
            '1re intention : Benzathine-benzylpénicilline 2,4 MUI IM en dose UNIQUE.',
            'Prévenir le patient de la réaction de Jarisch-Herxheimer (fièvre/frissons/myalgies bénignes dans les 24 h).',
          ],
        },
        {
          id: 'cys-hsv',
          title: 'Primo-infection herpétique génitale',
          severity: 'info',
          details: [
            'PCR HSV-1/2 sur écouvillon d’une lésion vésiculeuse/ulcérée.',
            'Valaciclovir 500 mg × 2/j PO pendant 10 jours (5 j pour une récurrence ; traitement suppressif si ≥ 6 récurrences/an).',
          ],
        },
      ],
    },
    {
      id: 'cys-6-pid',
      number: 6,
      title: 'Infection génitale haute (IGH / Salpingite)',
      tone: 'default',
      nodes: [
        {
          id: 'cys-pid-tx',
          title: 'Douleur pelvienne fébrile / mobilisation utérine douloureuse',
          severity: 'warning',
          details: [
            'Toujours exclure une GEU (β-hCG !), une appendicite ou une torsion d’annexe.',
            'Traitement ambulatoire (forme simple) : Ceftriaxone 1 g IM/IV dose unique + Doxycycline 100 mg × 2/j + Métronidazole 500 mg × 2/j pendant 10 jours.',
            'Hospitalisation si : grossesse, doute chirurgical, vomissements, abcès tubo-ovarien ou échec du traitement oral.',
          ],
        },
      ],
    },
    {
      id: 'cys-7-vaginal',
      number: 7,
      title: 'Mycose vulvo-vaginale vs Vaginose bactérienne',
      tone: 'default',
      nodes: [
        {
          id: 'cys-vag-diff',
          title: 'Orientation clinique simple',
          severity: 'neutral',
          details: [
            'Mycose (Candida) : prurit intense + leucorrhées blanches épaisses « lait caillé », pH normal (< 4,5) → ovule antifongique imidazolé (éconazole/fenticonazole) + crème externe. Pas de traitement systématique du partenaire asymptomatique.',
            'Vaginose bactérienne (Gardnerella) : leucorrhées grisâtres malodorantes (« poisson avarié »), peu/pas de prurit, pH > 4,5 → Métronidazole 500 mg × 2/j PO pendant 7 jours (ou clindamycine locale).',
          ],
        },
      ],
    },
    {
      id: 'cys-8-myths',
      number: 8,
      title: '5 mythes démontés (cystites & IST)',
      tone: 'info',
      nodes: [
        { id: 'cys-m1', title: '« Faire un ECBU avant de traiter une cystite aiguë simple »', severity: 'info', summary: 'FAUX — une BU positive suffit ; l’ECBU est réservé aux échecs, récidives, grossesse et formes à risque.' },
        { id: 'cys-m2', title: '« La ciprofloxacine est le meilleur traitement d’une cystite simple »', severity: 'warning', summary: 'FAUX — fosfomycine 1 dose ou pivmécillinam 3 j !' },
        { id: 'cys-m3', title: '« Traiter une urétrite uniquement contre le gonocoque »', severity: 'warning', summary: 'FAUX — co-infection fréquente avec Chlamydia → toujours associer la doxycycline.' },
        { id: 'cys-m4', title: '« Une candidose vaginale impose de traiter le partenaire asymptomatique »', severity: 'info', summary: 'FAUX — ce n’est pas une IST classique ; traitement partenaire uniquement si balanite symptomatique.' },
        { id: 'cys-m5', title: '« Une bactériurie asymptomatique chez la femme enceinte ne se traite pas »', severity: 'critical', summary: 'FAUX — c’est LA grande indication absolue (avec le geste urologique programmé).' },
      ],
    },
  ],
  sources: [
    {
      title: 'Infections urinaires bactériennes communautaires (cystite aiguë simple, gravidique, à risque)',
      organizationOrJournal: 'SPILF / HAS',
      publicationYear: 2018,
      evidenceType: 'recommandation',
    },
    {
      title: 'Prise en charge des IST (urétrites, cervicites, syphilis, herpès)',
      organizationOrJournal: 'SFD / HAS / SPILF',
      publicationYear: 2023,
      evidenceType: 'recommandation',
    },
  ],
  lastVerifiedAt: '2026-12-29',
};

export const SHEET_BRONCHITIS_GASTRO_AMB: SheetBrick = {
  id: 'sheet-bronchitis-gastro-amb',
  type: 'situation',
  module: 'points-d-appel',
  title: 'Bronchite aiguë, EABPCO, Coqueluche & GEA',
  shortTitle: 'Bronchite / EABPCO / GEA',
  subtitle:
    'Bronchite virale (zéro ATB), EABPCO (Anthonisen + corticoïdes 5 j), coqueluche (PCR < 21 j, macrolide), GEA adulte/enfant (SRO, piège STEC/SHU & lopéramide)',
  keywords: [
    'bronchite',
    'bpco',
    'eabpco',
    'anthonisen',
    'coqueluche',
    'gastro',
    'gea',
    'diarrhee',
    'dysenterie',
    'stec',
    'shu',
    'sro',
    'loperamide',
    'ondansetron',
    'bronchiolite',
    'gold 2024',
    'splf',
    'has',
  ],
  specialties: ['infectio', 'pneumo', 'hepato-digestif', 'general', 'pediatrie'],
  contexts: ['ambulatoire', 'urgences', 'pediatrie'],
  population: 'both',
  isDemoPhase0: true,
  summaryBanner:
    'La bronchite aiguë de l’adulte sain (> 90 % virale) et la GEA banale NE SE TRAITENT PAS par antibiotiques. Les vrais leviers cliniques : ne pas rater une PAC, cibler l’EABPCO (purulence franche + corticoïdes courts), casser la transmission de la coqueluche, et protéger l’enfant par les SRO (zéro lopéramide / antitussif < 2 ans).',
  quickToolIds: ['calc-crb65'],
  blocks: [
    {
      id: 'bga-1-triage',
      number: 1,
      title: 'Check-list de triage (respiratoire & digestif)',
      subtitle: 'Éliminer une infection grave avant de conclure à un tableau viral banal',
      tone: 'danger',
      checklist: [
        {
          id: 'bga-c1',
          category: 'PAC ?',
          label: 'Toux fébrile : rechercher polypnée, tachycardie, hypoxémie (SpO₂), foyer auscultatoire en foyer (crépitants) ou fièvre > 3–4 j → fiche Pneumonies (PAC/PAVM)',
          required: true,
        },
        {
          id: 'bga-c2',
          category: 'Déshydratation',
          label: 'GEA : rechercher signes de déshydratation sévère (hypotension, tachycardie, pli cutané, confusion, oligurie, % perte de poids chez l’enfant)',
          required: true,
        },
        {
          id: 'bga-c3',
          category: 'Dysenterie / SHU',
          label: 'Rechercher selles glairo-sanglantes, fièvre élevée, douleur abdominale sévère, prise d’ATB récente (C. difficile) ou contexte évocateur de STEC (E. coli producteur de shigatoxine)',
          required: true,
        },
      ],
    },
    {
      id: 'bga-2-bronchitis',
      number: 2,
      title: 'Bronchite aiguë de l’adulte sain = ZÉRO antibiotique',
      tone: 'info',
      nodes: [
        {
          id: 'bga-bronch-rule',
          title: 'Éducation du patient : pourquoi ne pas prescrire d’ATB ?',
          severity: 'info',
          details: [
            '> 90 % d’origine virale. Les crachats jaunâtres ou verdâtres NE SONT PAS un argument pour une infection bactérienne !',
            'Prévenir d’emblée que la toux dure normalement 2 à 3 semaines (évite les reconsultations inutiles).',
            'Traitement : paracétamol, hydratation, miel ; éviter les antitussifs systématiques et les corticoïdes oraux.',
          ],
        },
      ],
    },
    {
      id: 'bga-3-copd',
      number: 3,
      title: 'Exacerbation aiguë de BPCO (EABPCO — GOLD / SPLF)',
      tone: 'action',
      nodes: [
        {
          id: 'bga-copd-tx',
          title: 'Trépied : bronchodilatateurs, corticoïdes courts & ATB ciblés',
          severity: 'warning',
          details: [
            'Bronchodilatateurs de courte durée d’action (SABA ± SAMA en aérosol/chambre ou nébulisation).',
            'Corticothérapie orale courte (si sévérité / dyspnée franche / hospitalisation) : prednisone 40 mg/j pendant 5 jours (sans décroissance).',
            'Antibiothérapie UNIQUEMENT si purulence franche des crachats (ou 3 critères d’Anthonisen : dyspnée ↑, volume ↑, purulence ↑ ; ou BPCO très sévère / ventilation) : Amoxicilline ou Amoxicilline-acide clavulanique pendant 5 jours.',
          ],
        },
      ],
    },
    {
      id: 'bga-4-pertussis',
      number: 4,
      title: 'Coqueluche (toux quinteuse > 7 jours)',
      tone: 'default',
      nodes: [
        {
          id: 'bga-pert-tx',
          title: 'Diagnostic, traitement & isolement (HAS / SPILF)',
          severity: 'warning',
          details: [
            'Diagnostic : PCR nasopharyngée si toux < 21 jours (sérologie non recommandée en routine).',
            'Macrolide (Azithromycine 3 j ou Clarithromycine 7 j) dans les 3 premières semaines : surtout pour CASSER la contagiosité (peu d’effet sur la durée de la toux si tardif).',
            'Éviction collectivité jusqu’à 3 j d’azithromycine (ou 5 j d’un autre macrolide) + antibioprophylaxie des contacts à risque (nourrissons non/mal vaccinés, femmes enceintes T3, immunodéprimés).',
          ],
        },
      ],
    },
    {
      id: 'bga-5-gea',
      number: 5,
      title: 'Gastro-entérite aiguë (GEA) de l’adulte',
      tone: 'info',
      nodes: [
        {
          id: 'bga-gea-rule',
          title: 'Réhydratation orale & indications strictes de la coproculture',
          severity: 'info',
          details: [
            'GEA simple (< 3–5 j, apyrétique ou fièvre modérée, non sanglante) : réhydratation orale + alimentation reprise précocement. Pas de coproculture ni d’ATB !',
            'Coproculture indiquée si : syndrome dysentérique (sang/glaires), fièvre élevée persistante > 3 j, immunodépression, retour de voyage tropical, déshydratation/hospitalisation, ou épidémie collective.',
            'Antibiothérapie récente (< 3 mois) → penser C. difficile (GDH + toxines A/B).',
          ],
          linkToId: 'sheet-intra-abdominal-cdiff',
        },
      ],
    },
    {
      id: 'bga-6-diarrhea-abx',
      number: 6,
      title: 'Quand prescrire un antibiotique dans une diarrhée aiguë ?',
      tone: 'action',
      nodes: [
        {
          id: 'bga-diar-tx',
          title: 'Indications ciblées & contre-indication STEC / SHU',
          severity: 'warning',
          details: [
            'Diarrhée invasive / dysentérique sévère ou terrain fragile (immunodéprimé, valve prothétique, sujet âgé grave) : Azithromycine (500 mg/j × 3 j ou 1 g dose unique) — couvre Campylobacter/Shigella.',
            'ALERTE STEC (diarrhée sanglante SANS fièvre, surtout chez l’enfant ou épidémie alimentaire) : PROSCRIRE les antibiotiques ET le lopéramide (majorent le risque de Syndrome Hémolytique et Urémique — SHU !).',
            'Ralentisseurs du transit (lopéramide) : contre-indiqués si fièvre élevée ou selles sanglantes.',
          ],
        },
      ],
    },
    {
      id: 'bga-7-myths',
      number: 7,
      title: '5 mythes démontés (bronchite & GEA)',
      tone: 'info',
      nodes: [
        { id: 'bga-m1', title: '« Crachats verts dans une bronchite = bactérie = ATB »', severity: 'info', summary: 'FAUX — l’apparition de crachats colorés est banale dans l’évolution d’une bronchite virale.' },
        { id: 'bga-m2', title: '« Un macrolide calme rapidement une toux de coqueluche déjà installée »', severity: 'info', summary: 'FAUX — son but principal est de supprimer la contagiosité.' },
        { id: 'bga-m3', title: '« Toute diarrhée sanglante nécessite des antibiotiques et de l’imodium »', severity: 'critical', summary: 'DANGEREUX si STEC : risque majeur de SHU !' },
        { id: 'bga-m4', title: '« Le cola dégazé est un bon soluté de réhydratation »', severity: 'info', summary: 'FAUX — trop sucré et quasi sans sodium ; préférer un vrai SRO.' },
        { id: 'bga-m5', title: '« Une bronchiolite du nourrisson justifie amoxicilline ou corticoïdes »', severity: 'warning', summary: 'FAUX — traitement de support (DRP, fractionnement, O₂ si SpO₂ < 92 %).' },
      ],
    },
    {
      id: 'bga-8-peds',
      number: 8,
      title: 'Spécificités pédiatriques (SRO & interdictions strictes)',
      subtitle: 'Priorité absolue : prévenir et corriger la déshydratation',
      tone: 'pediatric',
      population: 'pediatric',
      nodes: [
        {
          id: 'bga-p1',
          title: 'GEA & infections respiratoires de l’enfant',
          severity: 'critical',
          details: [
            'SRO (soluté de réhydratation orale) ad libitum par petites gorgées répétées (surtout si vomissements). Peser l’enfant pour estimer le % de perte de poids (< 5 % légère, 5–10 % modérée, ≥ 10 % sévère = urgence IV).',
            'Ondansétron dose unique ponctuelle possible chez l’enfant aux urgences pour faciliter la réhydratation orale si vomissements incoercibles.',
            'ZÉRO lopéramide chez le nourrisson / jeune enfant (risque d’iléus/choc/troubles neuro).',
            'ZÉRO antitussif / mucolytique chez l’enfant < 2 ans (ANSM).',
            'Bronchiolite du nourrisson : DRP (lavage de nez), surveillance SpO₂/prise alimentaire ; ni ATB, ni corticoïdes, ni bronchodilatateurs en routine.',
          ],
        },
      ],
    },
  ],
  sources: [
    {
      title: 'Choix et durées d’antibiothérapie : bronchite aiguë, EABPCO, coqueluche',
      organizationOrJournal: 'HAS / SPILF / SPLF',
      publicationYear: 2024,
      evidenceType: 'recommandation',
    },
    {
      title: 'Global Strategy for the Diagnosis, Management, and Prevention of COPD (GOLD)',
      organizationOrJournal: 'GOLD',
      publicationYear: 2024,
      evidenceType: 'recommandation',
    },
    {
      title: 'Prise en charge de la gastro-entérite aiguë de l’enfant et de l’adulte',
      organizationOrJournal: 'HAS / SFP / ESPGHAN',
      publicationYear: 2022,
      evidenceType: 'recommandation',
    },
  ],
  lastVerifiedAt: '2026-12-29',
};

export const SHEET_INFECTIOUS_DIARRHEA: SheetBrick = {
  id: 'sheet-infectious-diarrhea',
  type: 'situation',
  module: 'points-d-appel',
  title: 'Diarrhées infectieuses (Examens des selles, TIAC & ATB)',
  shortTitle: 'Diarrhées infectieuses',
  subtitle:
    'Horloge des délais d’incubation (TIAC), syndrome cholériforme vs dysentérique, quand prescrire coproculture / PCR / EPS / C. diff, antibiothérapie ciblée & piège STEC/SHU',
  keywords: [
    'diarrhee',
    'diarrhee infectieuse',
    'coproculture',
    'pcr multiplex',
    'eps',
    'parasitologie',
    'selles',
    'tiac',
    'incubation',
    'stec',
    'shu',
    'dysenterie',
    'campylobacter',
    'salmonella',
    'shigella',
    'yersinia',
    'giardia',
    'amibiase',
    'norovirus',
    'azithromycine',
    'loperamide',
    'turista',
    'voyageur',
    'sro',
  ],
  specialties: ['infectio', 'hepato-digestif', 'general', 'pediatrie'],
  contexts: ['ambulatoire', 'urgences', 'pediatrie'],
  population: 'both',
  isDemoPhase0: true,
  summaryBanner:
    'La majorité des diarrhées aiguës communautaires sont virales ou toxiques bénignes : réhydratation orale d’abord, ZÉRO examen des selles et ZÉRO ATB en l’absence de signe de gravité ou de terrain à risque. Devant un saignement digestif sans fièvre élevée (suspicion STEC), PROSCRIRE antibiotiques ET lopéramide (risque SHU). Praxis est une aide au raisonnement : la décision clinique et la prescription reviennent EXCLUSIVEMENT au médecin.',
  blocks: [
    {
      id: 'diar-1-triage',
      number: 1,
      title: 'Check-list de triage & gravité (premières minutes)',
      subtitle: 'Repérer les urgences avant de penser coproculture ou antibiotique',
      tone: 'danger',
      checklist: [
        {
          id: 'diar-c1',
          category: 'Hémodynamique',
          label: 'Évaluer la déshydratation et les signes de choc : TA, FC, marbrures, pli cutané, confusion, oligurie, % perte de poids chez l’enfant',
          required: true,
        },
        {
          id: 'diar-c2',
          category: 'Dysenterie / SHU',
          label: 'Rechercher selles sanglantes/glairo-sanglantes, fièvre élevée ≥ 38,5–39 °C, douleur abdominale intense, épreintes/ténesme (ou sang sans fièvre = alerte STEC/SHU !)',
          required: true,
        },
        {
          id: 'diar-c3',
          category: 'Terrain',
          label: 'Identifier un terrain à risque : immunodépression, âge extrême, grossesse, valve/prothèse vasculaire, drépanocytose, MICI, cirrhose',
          required: true,
        },
        {
          id: 'diar-c4',
          category: 'Contexte',
          label: 'Documenter l’heure du dernier repas suspect (TIAC ?), la prise d’antibiotiques/hospitalisation < 3 mois (C. difficile ?), le retour de voyage et la profession (restauration / crèche / soin)',
          required: true,
        },
      ],
    },
    {
      id: 'diar-2-clock',
      number: 2,
      title: 'Horloge des délais d’incubation (TIAC / repas suspect)',
      subtitle: 'Le délai entre le repas et le 1er symptôme oriente fortement la cause',
      tone: 'info',
      nodes: [
        {
          id: 'diar-clk-6h',
          title: '< 6 heures — Toxines préformées (vomissements au 1er plan)',
          severity: 'info',
          details: [
            'Staphylococcus aureus (crèmes, pâtisseries, charcuterie laissées à température ambiante) : début brutal 1–6 h, vomissements dominants, apyrétique, résolution en < 24 h.',
            'Bacillus cereus forme émétique (riz frit / féculents réchauffés) : 1–5 h, vomissements dominants.',
            'Pas de coproculture ni d’antibiotique : traitement symptomatique / réhydratation.',
          ],
        },
        {
          id: 'diar-clk-24h',
          title: '6 à 24 heures — Entérotoxines bactériennes',
          severity: 'info',
          details: [
            'Clostridium perfringens (plats en sauce refroidis lentement) et Bacillus cereus forme diarrhéique.',
            'Crampes abdominales + diarrhée aqueuse sans fièvre élevée, évolution favorable en 24–48 h.',
          ],
        },
        {
          id: 'diar-clk-72h',
          title: '12 à 72 heures — Virus & bactéries entéro-invasives classiques',
          severity: 'warning',
          details: [
            'Norovirus (12–48 h, épidémies collectives, vomissements + diarrhée aqueuse).',
            'Salmonella non typhique (12–72 h : œufs, volaille, produits laitiers crus).',
            'Campylobacter jejuni (2–5 j : volaille insuffisamment cuite — 1re cause bactérienne en Europe !).',
            'Shigella (1–3 j : très contagieuse, faible inoculum, syndrome dysentérique franc).',
            'Vibrio parahaemolyticus / cholerae (coquillages crus / voyage).',
          ],
        },
        {
          id: 'diar-clk-late',
          title: '3 à 10 jours & > 7–14 jours — STEC, Yersinia & parasites',
          severity: 'warning',
          details: [
            '3–10 jours : E. coli entérohémorragique / STEC (O157:H7 et autres — viande hachée peu cuite, lait cru, légumes contaminés → risque SHU !), Yersinia enterocolitica (tableau pseudo-appendiculaire).',
            '> 7–14 jours (diarrhée persistante / subaiguë) : parasites — Giardia intestinalis (ballonnements, selles grasses nauséabondes), Entamoeba histolytica (amibiase), Cryptosporidium (immunodéprimé / eau).',
          ],
        },
      ],
    },
    {
      id: 'diar-3-syndrome',
      number: 3,
      title: 'Orientation syndromique (au lit du malade)',
      tone: 'default',
      nodes: [
        {
          id: 'diar-syn-list',
          title: 'Cholériforme vs Dysentérique vs Post-ATB vs Voyageur',
          severity: 'info',
          details: [
            'Syndrome cholériforme (grêlique) : selles abondantes aqueuses « eau de riz », sans sang ni glaires, apyrétique ou fébricule → viral, toxine ou ETEC.',
            'Syndrome dysentérique (colique) : selles peu abondantes mais fréquentes, glairo-sanglantes, fièvre élevée, douleurs en cadre/fosse iliaque, épreintes & ténesme → Campylobacter, Shigella, Salmonella, Yersinia, amibiase (ou MICI/ischémie).',
            'Diarrhée post-ATB / nosocomiale : rechercher Clostridioides difficile en priorité (même plusieurs semaines après la fin des ATB !).',
            'Diarrhée persistante (> 14 j) : envisager parasitologie (Giardia), malabsorption, C. diff, MICI, cause médicamenteuse ou néoplasique selon l’âge.',
          ],
        },
      ],
    },
    {
      id: 'diar-4-labs',
      number: 4,
      title: 'Examens des selles & biologie : quoi prescrire et QUAND ?',
      subtitle: 'Ne pas prescrire de coproculture « réflexe » devant une GEA simple',
      tone: 'action',
      nodes: [
        {
          id: 'diar-lab-none',
          title: 'Quand NE RIEN prescrire ?',
          severity: 'info',
          details: [
            'GEA simple (< 3–5 jours), patient immunocompétent, non fébrile ou fébricule, selles aqueuses sans sang, pas de déshydratation sévère, pas d’ATB récente ni d’épidémie collective.',
            'Chez > 90 % de ces patients, l’examen microbiologique n’apportera aucune modification thérapeutique.',
          ],
        },
        {
          id: 'diar-lab-stool',
          title: 'Coproculture standard vs PCR multiplex',
          severity: 'warning',
          details: [
            'Indications : syndrome dysentérique (sang/glaires), fièvre élevée persistante > 3 j, déshydratation/hospitalisation, immunodépression, âge/comorbidités à risque, retour de voyage, suspicion TIAC (déclaration obligatoire ARS si ≥ 2 cas !).',
            'Coproculture standard : indispensable pour isoler la souche et obtenir un ANTIBIOGRAMME (Campylobacter, Salmonella, Shigella, Yersinia).',
            'PCR multiplex syndromique : résultat rapide (< 2–4 h) et haute sensibilité, MAIS ne donne pas d’antibiogramme et peut détecter une colonisation/co-infection sans causalité → compléter par culture réflexe si germe bactérien positif.',
          ],
        },
        {
          id: 'diar-lab-cdiff-eps',
          title: 'C. difficile, EPS (parasitologie) & bilan sanguin',
          severity: 'warning',
          details: [
            'C. difficile (GDH + toxines A/B ± PCR) : uniquement sur selles NON MOULÉES si ATB/hospitalisation < 3 mois (ou forme sévère sans cause).',
            'EPS (Examen Parasitologique des Selles × 3 à 2–3 j d’intervalle, émission intermittente) : diarrhée > 14 j, retour de zone tropicale, éosinophilie, immunodépression (VIH → Cryptosporidium/Microsporidies).',
            'Hémocultures (2 paires) : systématiques si sepsis/choc, fièvre > 38,5–39 °C prolongée, immunodépression, prothèse vasculaire/valvulaire ou retour d’endémie typhoïde.',
            'Bilan SHU (en urgence si diarrhée sanglante surtout sans fièvre / enfant) : NFS, plaquettes, frottis/schizocytes, LDH, haptoglobine, créatinine, protéinurie/hématurie.',
          ],
          linkToId: 'interp-imaging',
        },
      ],
    },
    {
      id: 'diar-5-abx',
      number: 5,
      title: 'Antibiothérapie : quoi prescrire et QUAND ?',
      subtitle: 'Cibler les rares vraies indications — alerte STEC / SHU',
      tone: 'danger',
      nodes: [
        {
          id: 'diar-abx-indications',
          title: 'Qui traiter par antibiotiques en probabiliste ?',
          severity: 'warning',
          details: [
            'Syndrome dysentérique fébrile sévère ou persistant > 3 j avec altération de l’état général.',
            'Sepsis / choc septique / bactériémie suspectée (hémocultures d’abord puis ATB IV).',
            'Terrain à haut risque (immunodépression sévère, prothèse vasculaire/valvulaire, drépanocytose, âge très avancé fragile).',
            'Diarrhée du voyageur sévère invalidante (fièvre ou sang).',
          ],
        },
        {
          id: 'diar-abx-drugs',
          title: 'Choix probabilistes & ciblés (adulte)',
          severity: 'info',
          details: [
            '1re intention probabiliste (dysenterie fébrile / voyageur sévère / Campylobacter / Shigella) : Azithromycine PO (500 mg/j × 3 j ou 1 g dose unique). Privilégiée devant la résistance croissante aux fluoroquinolones.',
            'Alternative si allergie macrolide / hors Asie du Sud-Est : Ciprofloxacine 500 mg × 2/j (3–5 j).',
            'Sepsis / forme grave hospitalisée / suspicion typhoïde : Ceftriaxone IV (1–2 g/j) ou Céfotaxime IV.',
            'Giardia / Entamoeba histolytica (confirmés) : Métronidazole (ou Tinidazole) ± amoebicide de contact si amibiase invasive.',
            'C. difficile : Fidaxomicine 200 mg × 2/j ou Vancomycine 125 mg × 4/j PO (10 j) — voir fiche dédiée.',
          ],
          linkToId: 'sheet-intra-abdominal-cdiff',
        },
        {
          id: 'diar-abx-stec',
          title: 'CONTRE-INDICATION ABSOLUE : suspicion STEC / SHU',
          severity: 'critical',
          details: [
            'Diarrhée sanglante SANS fièvre élevée (surtout enfant ou contexte épidémique alimentaire) : penser E. coli producteur de shigatoxine (STEC).',
            'NE JAMAIS prescrire d’antibiotiques (lyse bactérienne → libération massive de shigatoxines → risque accru de SHU !) ni de lopéramide.',
            'Hospitalisation / surveillance étroite (créatinine, plaquettes, hémolyse, hydratation IV précoce).',
          ],
        },
      ],
    },
    {
      id: 'diar-6-symptomatic',
      number: 6,
      title: 'Traitements symptomatiques (ce qui aide vs ce qui nuit)',
      tone: 'default',
      nodes: [
        {
          id: 'diar-symp-rules',
          title: 'Socle de traitement & règles de sécurité',
          severity: 'info',
          details: [
            'Réhydratation orale (SRO) ou IV si vomissements incoercibles / choc — c’est LE traitement vital.',
            'Lopéramide : réservé à l’ADULTE présentant une diarrhée hydrique BANALE (sans fièvre élevée, sans sang/glaires, hors C. difficile et hors suspicion STEC). Stop immédiat si aggravation/fièvre/sang.',
            'Racécadotril (antisécrétoire) : option d’appoint acceptable sans ralentir le transit (pas d’effet majeur sur la durée).',
            'Argiles / diosmectite : ne PAS utiliser avant 2 ans ni chez la femme enceinte/allaitante (ANSM, traces de plomb).',
            'Arrêter temporairement les médicaments néphrotoxiques / à risque en cas de déshydratation (« Sick-Day Rules » : AINS, IEC/ARA2, diurétiques, metformine, iSGLT2).',
          ],
        },
      ],
    },
    {
      id: 'diar-7-myths',
      number: 7,
      title: '5 mythes démontés (diarrhées infectieuses)',
      tone: 'info',
      nodes: [
        { id: 'diar-m1', title: '« Diarrhée aiguë = coproculture systématique »', severity: 'info', summary: 'FAUX — inutile et coûteux dans une GEA simple non fébrile sans sang ni gravité.' },
        { id: 'diar-m2', title: '« Vomissements 3 h après un repas = il faut des antibiotiques »', severity: 'info', summary: 'FAUX — toxine préformée (S. aureus / B. cereus) : guérit spontanément en < 24 h.' },
        { id: 'diar-m3', title: '« Diarrhée sanglante = fluoroquinolone + lopéramide »', severity: 'critical', summary: 'DANGEREUX — risque de SHU (STEC), perforation/mégacôlon toxique et résistance croissante aux FQ.' },
        { id: 'diar-m4', title: '« Une PCR multiplex positive prouve toujours le germe responsable »', severity: 'warning', summary: 'FAUX — possible portage/excrétion résiduelle et pas d’antibiogramme.' },
        { id: 'diar-m5', title: '« Il faut jeûner au riz/eau uniquement pendant 3 jours »', severity: 'info', summary: 'FAUX — réalimentation précoce adaptée dès que tolérée + SRO.' },
      ],
    },
    {
      id: 'diar-8-peds',
      number: 8,
      title: 'Spécificités pédiatriques',
      subtitle: 'Priorité absolue au SRO et à la vigilance STEC / SHU',
      tone: 'pediatric',
      population: 'pediatric',
      nodes: [
        {
          id: 'diar-p1',
          title: 'Conduite chez le nourrisson & l’enfant',
          severity: 'critical',
          details: [
            'SRO ad libitum par petites quantités fréquentes (même si vomissements). Calculer systématiquement le % de perte de poids (< 5 % légère, 5–10 % modérée, ≥ 10 % sévère = urgence IV).',
            'Poursuivre l’allaitement maternel sans interruption.',
            'Ondansétron dose unique ponctuelle possible aux urgences si vomissements incoercibles pour réussir la réhydratation orale.',
            'ZÉRO lopéramide, ZÉRO diosmectite < 2 ans (ANSM), ZÉRO ATB si suspicion STEC (sang + peu/pas de fièvre → NFS/plaquettes/schizocytes/créat).',
          ],
        },
      ],
    },
  ],
  sources: [
    {
      title: '2017 IDSA Clinical Practice Guidelines for the Diagnosis and Management of Infectious Diarrhea',
      organizationOrJournal: 'Clinical Infectious Diseases (IDSA)',
      publicationYear: 2017,
      evidenceType: 'recommandation',
    },
    {
      title: 'Diarrhées aiguës & infections digestives (coproculture, TIAC, STEC/SHU)',
      organizationOrJournal: 'SPILF / Santé publique France / HAS',
      publicationYear: 2022,
      evidenceType: 'recommandation',
    },
    {
      title: 'Médicaments à base d’argile (diosmectite) : ne pas utiliser avant 2 ans',
      organizationOrJournal: 'ANSM',
      publicationYear: 2019,
      evidenceType: 'recommandation',
    },
  ],
  lastVerifiedAt: '2026-12-29',
};

export const IBCC_SHEETS_PART10: SheetBrick[] = [
  SHEET_ORL_COMMON_INFECTIONS,
  SHEET_CYSTITIS_STI_AMBULATORY,
  SHEET_BRONCHITIS_GASTRO_AMB,
  SHEET_INFECTIOUS_DIARRHEA,
];
