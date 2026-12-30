import type { SheetBrick } from '../../core/types/knowledge';

/**
 * Fiches profondes, mécanistiques et actionnables inspirées de la pédagogie
 * de l'Internet Book of Critical Care (IBCC — EMCrit, Dr Josh Farkas) et des
 * recommandations ESC / ERC / ESICM / SSC + essais pivots (ALPS, PROCAMIO,
 * RATE-AF, DOSE, ADVOR, CLOROTIC, FACTT, EMPULSE, ANDROMEDA-SHOCK, CLOVERS,
 * CLASSIC, SMART, SOAP II, CULPRIT-SHOCK, DanGer Shock, INTUBE).
 *
 * Contenu original de synthèse en français adapté à la pratique française.
 * Marqué `isDemoPhase0: true` jusqu'à validation clinique humaine finale.
 */

export const SHEET_ANTIARRHYTHMICS: SheetBrick = {
  id: 'sheet-antiarrhythmics',
  type: 'protocole',
  module: 'points-d-appel',
  title: 'Antiarythmiques en urgence & réanimation',
  shortTitle: 'Antiarythmiques',
  subtitle:
    'Choix pragmatique par mécanisme : amiodarone, lidocaïne, esmolol/landiolol, bloqueurs nodaux, magnésium & situations critiques (orage rythmique, WPW)',
  keywords: [
    'antiarythmique',
    'antiarythmiques',
    'amiodarone',
    'cordarone',
    'lidocaine',
    'xylocaine',
    'magnesium',
    'esmolol',
    'landiolol',
    'digoxine',
    'diltiazem',
    'verapamil',
    'adenosine',
    'striadyne',
    'procainamide',
    'flecainide',
    'qtc',
    'torsade',
    'tv',
    'fa',
    'orage rythmique',
    'ibcc',
  ],
  specialties: ['cardio', 'rea-anesth'],
  contexts: ['urgences', 'rea-bloc'],
  population: 'both',
  isDemoPhase0: true,
  summaryBanner:
    'Règle d’or : l’instabilité hémodynamique impose d’abord un choc électrique externe synchronisé, pas un antiarythmique. Une tachycardie sinusale ne se traite jamais par antiarythmique. Toujours vérifier QRS, QTc, K⁺/Mg²⁺, FEVG et pré-excitation (WPW) avant de bloquer le nœud AV.',
  quickToolIds: ['calc-qtc', 'calc-ecg-axis', 'calc-cha2ds2-va'],
  blocks: [
    {
      id: 'aa-1-h0',
      number: 1,
      title: 'Check-list pré-prescription (avant toute ampoule)',
      subtitle: 'Sécuriser l’indication et éliminer les pièges mortels en 60 secondes',
      tone: 'danger',
      checklist: [
        {
          id: 'aa-c1',
          category: 'Tolérance',
          label: 'Vérifier l’instabilité hémodynamique (choc, douleur ischémique, OAP, trouble de conscience) : si oui et non sinusale → CEE synchronisé immédiat !',
          required: true,
        },
        {
          id: 'aa-c2',
          category: 'ECG',
          label: 'ECG 12 dérivations : rythme sinusal éliminé ? QRS fins (< 120 ms) vs larges (≥ 120 ms) ? Régulier vs irrégulier ? QTc mesuré ?',
          required: true,
        },
        {
          id: 'aa-c3',
          category: 'Ions',
          label: 'Ionogramme urgent : corriger K⁺ (cible 4,0–4,5 mmol/L) et Mg²⁺ (cible ≥ 1,0 mmol/L) avant d’escalader les drogues',
          required: true,
        },
        {
          id: 'aa-c4',
          category: 'Cause',
          label: 'Écarter une cause secondaire hyperadrénergique (sepsis, hypovolémie, EP, hypoxie, douleur, sevrage, hyperthyroïdie, toxique)',
          required: true,
        },
        {
          id: 'aa-c5',
          category: 'Terrain',
          label: 'Vérifier FEVG connue / échoscopie rapide et absence de pré-excitation (WPW) avant tout bloqueur nodal',
          required: true,
        },
      ],
    },
    {
      id: 'aa-2-physio',
      number: 2,
      title: 'Principes physiopathologiques & choix pragmatique (au-delà de Vaughan-Williams)',
      subtitle: 'Choisir la cible électrophysiologique et anticiper le prix hémodynamique',
      nodes: [
        {
          id: 'aa-2-target',
          title: 'Contrôle de fréquence (nœud AV) vs contrôle du rythme / stabilisation membranaire',
          summary:
            'En réanimation, la classification de Vaughan-Williams est moins utile que 3 questions pratiques : où agit la drogue ? baisse-t-elle la contractilité ou la PA ? allonge-t-elle le QTc ?',
          children: [
            {
              id: 'aa-2-nodal-grp',
              title: 'Bloqueurs du nœud AV (ralentir ou casser une réentrée nodale)',
              summary: 'Adénosine, bêtabloquants (esmolol, landiolol), inhibiteurs calciques non-DHP (diltiazem, vérapamil), digoxine.',
              details: ['À proscrire formellement dans la FA pré-excitée (WPW) : bloquer le nœud AV dévie l’influx vers la voie accessoire et déclenche une FV !'],
            },
            {
              id: 'aa-2-membr-grp',
              title: 'Stabilisateurs membranaires (ventricule / oreillette / voie accessoire)',
              summary: 'Amiodarone, lidocaïne, flécaïnide (cœur sain), procaïnamide (disponibilité limitée/AAC en France).',
              details: ['Presque tous les antiarythmiques sont potentiellement pro-arythmogènes et/ou inotropes négatifs chez le patient instable.'],
            },
          ],
          invokeToolIds: ['calc-qtc'],
          linkToId: 'sheet-tachycardie',
        },
      ],
    },
    {
      id: 'aa-3-amio',
      number: 3,
      title: 'Amiodarone (Cordarone) — le couteau suisse et ses pièges',
      subtitle: 'Large spectre, relativement épargnante sur la contractilité, mais pharmacocinétique lente et toxique',
      nodes: [
        {
          id: 'aa-3-dose',
          title: 'Posologies IV usuelles en France (ESC)',
          details: [
            'Arythmie rapide / TV stable : charge 150 mg (ou 5 mg/kg) diluée dans G5 % en 15–30 min, puis 900–1 200 mg/24 h IVSE (relais PO selon contexte).',
            'ACR réfractaire (FV / TV sans pouls après 3 chocs) : bolus 300 mg IVD (2e dose éventuelle de 150 mg après 5 chocs).',
            'Dilution : G5 % exclusivement (précipite dans NaCl 0,9 % selon concentrations/préparations) ; privilégier une VVC dès que possible (phlébite chimique et nécrose d’extravasation sur VVP).',
          ],
        },
        {
          id: 'aa-3-traps',
          title: 'Mécanisme de l’hypotension & toxicités subaiguës',
          severity: 'warning',
          why: 'L’hypotension aiguë après bolus d’amiodarone IV est principalement due au solvant (polysorbate 80 / alcool benzylique) et à une perfusion trop rapide, bien plus qu’à l’amiodarone elle-même.',
          details: [
            'Allonge le QTc, mais risque relatif de torsades de pointes plus faible que les autres classe III grâce à une repolarisation homogène — surveiller néanmoins les associations allongeant le QT.',
            'Effet incomplet en aigu sur la FA rapide : ne pas s’attendre à une cardioversion instantanée dans la minute.',
            'Toxicités à anticiper (surtout si traitement prolongé) : bradycardie/BAV, cytolyse hépatique, dysthyroïdie (hyper ou hypothyroïdie), pneumopathie interstitielle.',
          ],
        },
      ],
    },
    {
      id: 'aa-4-lido',
      number: 4,
      title: 'Lidocaïne & bloqueurs des canaux sodiques (Ib / Ia / Ic)',
      subtitle: 'Alternatifs précieux sur TV ischémique, QT long ou cœur structurellement sain',
      nodes: [
        {
          id: 'aa-4-lidocaine',
          title: 'Lidocaïne (Xylocaïne) — classe Ib',
          summary: '1re alternative à l’amiodarone dans la TV ischémique, les torsades/QT long ou l’ACR réfractaire.',
          details: [
            'Posologie IV : bolus 1 à 1,5 mg/kg IVL (max 3 mg/kg), puis IVSE 1 à 4 mg/min (réduire de 50 % si insuffisance hépatique, bas débit cardiaque ou sujet âgé).',
            'Essai ALPS (Kudenchuk et al., NEJM 2016) : pas de supériorité globale significative entre amiodarone et lidocaïne dans l’ACR hors hôpital, mais survie meilleure dans le sous-groupe ACR devant témoin vs placebo.',
            'Toxicité neurologique dose-dépendante : paresthésies péribuccales, goût métallique, acouphènes, confusion, convulsions avant le collapsus.',
          ],
        },
        {
          id: 'aa-4-proca',
          title: 'Procaïnamide (classe Ia) — référence nord-américaine (disponibilité limitée / AAC en France)',
          summary: 'Très efficace sur TV monomorphe stable et FA pré-excitée (WPW).',
          details: [
            'Essai PROCAMIO (Ortiz et al., EHJ 2017) : sur TV régulière à QRS larges bien tolérée, le procaïnamide IV a entraîné moins d’effets indésirables majeurs et plus de conversions rapides que l’amiodarone IV.',
            'En France, disponibilité restreinte (accès compassionnel / AAC) : connaître le principe, mais anticiper l’usage d’autres options validées localement (CEE synchronisé, amiodarone, lidocaïne selon scénario).',
          ],
        },
        {
          id: 'aa-4-fleca',
          title: 'Flécaïnide (classe Ic) — uniquement sur cœur strictement sain',
          severity: 'warning',
          summary: 'Contre-indiqué formellement en cas de cardiopathie ischémique, cicatrice myocardique ou FEVG altérée.',
          details: [
            'Essai historique CAST (NEJM 1989) : surmortalité arythmique majeure en post-IDM.',
            'Indiqué en cardioversion pharmacologique de FA récente uniquement chez un patient sans cardiopathie structurelle ni insuffisance cardiaque.',
          ],
        },
      ],
    },
    {
      id: 'aa-5-bb',
      number: 5,
      title: 'Bêtabloquants IV titrables : Esmolol & Landiolol',
      subtitle: 'Demi-vie ultra-courte : l’arme de précision face à l’hyperadrénergie en réanimation',
      nodes: [
        {
          id: 'aa-5-comp',
          title: 'Comparatif pratique Esmolol vs Landiolol',
          details: [
            'Esmolol IVSE : demi-vie ~9 min, β1-sélectif. Utile en dissection aortique (anti-impulsion), orage rythmique, FA rapide tolérée. Bolus facultatif (souvent évité si PA limite) puis titration progressive.',
            'Landiolol (Rapibloc) IVSE : demi-vie ~4 min, ultra-β1 sélectif (ratio β1/β2 bien supérieur à l’esmolol) → effet inotrope négatif et hypotenseur nettement moindre ; option privilégiée en réanimation / FA rapide avec fonction VG limite ou choc septique hyperkinétique.',
          ],
        },
        {
          id: 'aa-5-ci',
          title: 'Contre-indications & précautions',
          severity: 'warning',
          details: [
            'Éviter en choc cardiogénique avéré, bradycardie sévère, BAV de haut degré non appareillé, asthme sévère décompensé.',
            'En cas d’intoxication à la cocaïne/sympathomimétiques : privilégier benzodiazépines IV ± vasodilatateurs plutôt qu’un β-bloquant pur.',
          ],
        },
      ],
    },
    {
      id: 'aa-6-nodal',
      number: 6,
      title: 'Autres bloqueurs nodaux : Adénosine, ICa non-DHP, Digoxine',
      subtitle: 'Efficaces sur les TSV/FA si bien sélectionnés, dangereux hors indication',
      nodes: [
        {
          id: 'aa-6-adeno',
          title: 'Adénosine / Striadyne (bloc nodal transitoire de quelques secondes)',
          summary: '1re intention dans les TSV régulières à QRS fins (Bouveret / TRIN) après manœuvres vagales (Valsalva modifié).',
          details: [
            'Injection IVD ultra-rapide sur VVP proximale + flush immédiat NaCl 0,9 % (6 mg puis 12 mg ± 12 mg). Prévenir le patient de la sensation brève d’oppression/bouffée de chaleur.',
            'Contre-indications : FA pré-excitée (WPW), BAV 2/3 non appareillé, bronchospasme actif ; réduire fortement la dose chez le greffé cardiaque (hypersensibilité de dénervation).',
          ],
        },
        {
          id: 'aa-6-ccb',
          title: 'Diltiazem / Vérapamil (inhibiteurs calciques non-DHP)',
          summary: 'Contrôle de fréquence efficace sur FA rapide uniquement si FEVG préservée.',
          severity: 'warning',
          details: [
            'Contre-indiqués si FEVG altérée, insuffisance cardiaque décompensée, choc cardiogénique ou WPW.',
            'Attention à l’association avec un β-bloquant IV (risque de pause sinusale/asystolie/collapsus).',
          ],
        },
        {
          id: 'aa-6-digo',
          title: 'Digoxine — niche hémodynamique spécifique',
          summary: 'N’abaisse pas la PA ni la contractilité : utile en complément dans la FA rapide avec IC/hypotension.',
          details: [
            'Délai d’action lent (plusieurs heures), efficacité faible seule en contexte hyperadrénergique (sepsis, choc, post-op).',
            'Essai RATE-AF (Kotecha et al., JAMA 2020) : faible dose de digoxine non inférieure au bisoprolol en FA chronique symtomatique, avec profil de tolérance favorable.',
            'Fenêtre thérapeutique étroite : adapter à la fonction rénale et surveiller K⁺ (l’hypokaliémie majore la toxicité !).',
          ],
          invokeToolIds: ['calc-ckd-epi'],
        },
      ],
    },
    {
      id: 'aa-7-mg',
      number: 7,
      title: 'Magnésium & Potassium : les « antiarythmiques métaboliques »',
      subtitle: 'Peu chers, rapides, et souvent oubliés malgré un impact majeur',
      nodes: [
        {
          id: 'aa-7-mgs',
          title: 'Sulfate de magnésium (MgSO₄) : réflexe Torsades de Pointes',
          severity: 'critical',
          summary: '2 g IVL en 10–15 min (à renouveler si besoin) en 1re intention devant toute torsade de pointes, MÊME SI LA MAGNÉSÉMIE EST NORMALE.',
          details: [
            'Stabilise la repolarisation membranaire sans raccourcir le QT et potentialise l’action antiarythmique dans la FA rapide et l’orage rythmique.',
            'En cas de torsades récidivantes bradycardie-dépendantes : accélérer la FC par isoprénaline IVSE ou entraînement électrosystolique (overdrive pacing à 90–110/min).',
          ],
        },
        {
          id: 'aa-7-k',
          title: 'Optimisation de la kaliémie (cible 4,0–4,5 mmol/L)',
          summary: 'Corriger toute hypokaliémie même modérée (< 4,0 mmol/L) devant une arythmie ventriculaire ou une FA récidivante.',
          linkToId: 'bio-k',
        },
      ],
    },
    {
      id: 'aa-8-storm',
      number: 8,
      title: 'Situations critiques : Orage rythmique, FA pré-excitée & FA en réa',
      subtitle: 'Quand la stratégie standard échoue ou aggrave la situation',
      tone: 'action',
      nodes: [
        {
          id: 'aa-8-vtstorm',
          title: 'Orage rythmique (≥ 3 épisodes TV/FV soutenus en 24 h)',
          severity: 'critical',
          details: [
            'Couper le tonus sympathique : sédation profonde ± intubation précoce (les chocs répétés entretiennent la tempête catécholaminergique).',
            'Association amiodarone IV + β-bloquant (esmolol IVSE ou propranolol PO/SNG selon tolérance).',
            'Corriger K⁺/Mg²⁺, vérifier l’ischémie coronaire aiguë (coronarographie), discuter bloc du ganglion stellaire, ablation urgente ou ECMO-VA.',
          ],
        },
        {
          id: 'aa-8-wpw',
          title: 'FA pré-excitée (tachycardie irrégulière à QRS larges variables)',
          severity: 'critical',
          summary: 'Piège fatal : NE JAMAIS donner adénosine, β-bloquant, inhibiteur calcique, digoxine ou amiodarone IV.',
          details: [
            'Traitement de choix : cardioversion électrique synchronisée immédiate (ou procaïnamide/flécaïnide si parfaitement stable et diagnostic certain).',
          ],
        },
        {
          id: 'aa-8-icure',
          title: 'FA rapide secondaire en réanimation (sepsis, choc, post-op)',
          summary: 'Traiter d’abord la cause (volémie, fièvre, douleur, hypoxie, K⁺/Mg²⁺) avant de forcer un retour en rythme sinusal.',
          details: [
            'Si cardioversion électrique ou pharmacologique envisagée : ne pas oublier l’évaluation du risque thromboembolique et de l’anticoagulation.',
          ],
          invokeToolIds: ['calc-cha2ds2-va'],
        },
      ],
    },
    {
      id: 'aa-9-myths',
      number: 9,
      title: 'Pièges classiques & mythes déboulonnés',
      subtitle: 'Les 5 erreurs médicamenteuses les plus fréquentes en garde',
      nodes: [
        {
          id: 'aa-9-m1',
          title: '« Donner un antiarythmique pour calmer une tachycardie sinusale à 135/min »',
          severity: 'critical',
          summary: 'Faux et dangereux : bloquer une tachycardie compensatrice (sepsis, hémorragie, EP) peut provoquer un collapsus brutal.',
        },
        {
          id: 'aa-9-m2',
          title: '« L’amiodarone IV va cardiovertir immédiatement cette FA rapide »',
          severity: 'warning',
          summary: 'Faux : son effet aigu est souvent lent/modeste ; si instable, il faut choquer.',
        },
        {
          id: 'aa-9-m3',
          title: '« La magnésémie est normale donc inutile de donner du MgSO₄ sur torsade »',
          severity: 'warning',
          summary: 'Faux : le MgSO₄ agit pharmacologiquement sur le canal calcique même avec une magnésémie sérique normale.',
        },
        {
          id: 'aa-9-m4',
          title: '« Tester le vérapamil sur une tachycardie à QRS larges pour voir si c’est une TSV »',
          severity: 'critical',
          summary: 'Faux : si c’est une TV, le vérapamil peut déclencher un collapsus cardiovasculaire et un ACR.',
        },
        {
          id: 'aa-9-m5',
          title: '« Passer un bolus d’amiodarone vite sur VVP quand la PA chute déjà »',
          severity: 'warning',
          summary: 'Faux : le solvant aggrave l’hypotension et expose à la phlébite chimique ; ralentir, diluer ou préférer le CEE synchronisé.',
        },
      ],
    },
    {
      id: 'aa-10-ped',
      number: 10,
      title: 'Variantes pédiatriques',
      subtitle: 'Spécificités vitales chez le nourrisson et l’enfant',
      tone: 'pediatric',
      population: 'pediatric',
      nodes: [
        {
          id: 'aa-10-p1',
          title: 'Règles de sécurité pédiatriques (ERC / AHA)',
          details: [
            'TSV pédiatrique (FC souvent > 220/min nourrisson, > 180/min enfant) : manœuvres vagales (glace sur le visage) puis adénosine flash IV rapide 0,1 mg/kg (max 6 mg), puis 0,2 mg/kg (max 12 mg).',
            'VÉRAPAMIL CONTRE-INDIQUÉ < 1 an (risque d’hypotension réfractaire et d’ACR).',
            'Amiodarone pédiatrique : 5 mg/kg IVL (20–60 min si stable ; bolus en ACR réfractaire) — avis cardiopédiatre précoce.',
            'Toujours calculer le QTc devant toute tachyarythmie ou syncope de l’enfant.',
          ],
          invokeToolIds: ['calc-qtc'],
        },
      ],
    },
  ],
  sources: [
    {
      title: '2022 ESC Guidelines for the management of patients with ventricular arrhythmias and the prevention of sudden cardiac death',
      organizationOrJournal: 'European Heart Journal (ESC)',
      publicationYear: 2022,
      evidenceType: 'recommandation',
    },
    {
      title: '2024 ESC Guidelines for the management of atrial fibrillation',
      organizationOrJournal: 'European Heart Journal (ESC)',
      publicationYear: 2024,
      evidenceType: 'recommandation',
    },
    {
      title: '2019 ESC Guidelines for the management of patients with supraventricular tachycardia',
      organizationOrJournal: 'European Heart Journal (ESC)',
      publicationYear: 2019,
      evidenceType: 'recommandation',
    },
    {
      title: 'Amiodarone, Lidocaine, or Placebo in Out-of-Hospital Cardiac Arrest (ALPS)',
      organizationOrJournal: 'New England Journal of Medicine (Kudenchuk PJ et al.)',
      publicationYear: 2016,
      evidenceType: 'essai-randomise',
    },
    {
      title: 'Randomized comparison of intravenous procainamide vs. intravenous amiodarone for the acute treatment of tolerated wide QRS tachycardia (PROCAMIO)',
      organizationOrJournal: 'European Heart Journal (Ortiz M et al.)',
      publicationYear: 2017,
      evidenceType: 'essai-randomise',
    },
    {
      title: 'Effect of Digoxin vs Bisoprolol for Heart Rate Control in Atrial Fibrillation on Patient-Reported Quality of Life (RATE-AF)',
      organizationOrJournal: 'JAMA (Kotecha D et al.)',
      publicationYear: 2020,
      evidenceType: 'essai-randomise',
    },
    {
      title: 'The Internet Book of Critical Care (IBCC) — Antiarrhythmics (référence pédagogique)',
      organizationOrJournal: 'EMCrit (Farkas J)',
      publicationYear: 2024,
      evidenceType: 'revue',
    },
  ],
  lastVerifiedAt: '2026-12-29',
};

export const SHEET_DIURESIS: SheetBrick = {
  id: 'sheet-diuresis',
  type: 'protocole',
  module: 'points-d-appel',
  title: 'Diurèse & Déresuscitation en réanimation',
  shortTitle: 'Diurèse & Déresuscitation',
  subtitle:
    'De la surcharge hydrique à la décongestion sûre : furosémide/bumétanide (DOSE), natriurèse à H2, blocage séquentiel (ADVOR, CLOROTIC), alcalose de contraction & piège de la créatinine',
  keywords: [
    'diurese',
    'diuretique',
    'diuretiques',
    'furosemide',
    'lasilix',
    'bumetanide',
    'burinex',
    'thiazide',
    'hydrochlorothiazide',
    'metolazone',
    'acetazolamide',
    'diamox',
    'deresuscitation',
    'surcharge',
    'oap',
    'vexus',
    'resistance diuretique',
    'alcalose contraction',
    'advor',
    'clorotic',
    'dose',
    'factt',
    'empulse',
    'ibcc',
  ],
  specialties: ['rea-anesth', 'cardio', 'nephro'],
  contexts: ['urgences', 'rea-bloc'],
  population: 'both',
  isDemoPhase0: true,
  summaryBanner:
    'La surcharge hydro-sodée prolonge la ventilation et aggrave la congestion rénale/hépatique. Démarrer les diurétiques de l’anse au-dessus du seuil tubulaire, évaluer la réponse dès H2 (natriurèse > 50–70 mmol/L ou diurèse > 100–150 mL/h), ajouter un blocage séquentiel (acétazolamide / thiazide) si résistance, et ne pas stopper à la première hausse modérée de créatinine.',
  quickToolIds: ['calc-ckd-epi', 'calc-fena', 'calc-feurea', 'calc-na-corrected'],
  blocks: [
    {
      id: 'diur-1-h0',
      number: 1,
      title: 'Check-list avant et pendant une déplétion active',
      subtitle: 'Décongestionner avec précision, sans induire d’hypoperfusion',
      tone: 'danger',
      checklist: [
        {
          id: 'diur-c1',
          category: 'Volémie',
          label: 'Confirmer une VRAIE surcharge hydro-sodée (clinique + échographie pulmonaire lignes B + congestion veineuse / VCI / VExUS)',
          required: true,
        },
        {
          id: 'diur-c2',
          category: 'Perf',
          label: 'Vérifier la perfusion d’organes (PAM ≥ 65 mmHg, marbrures, TRC, conscience) avant de soustraire du volume',
          required: true,
        },
        {
          id: 'diur-c3',
          category: 'Bio',
          label: 'Bilan initial : K⁺, Na⁺, Cl⁻, HCO₃⁻ (gazométrie/iono), créatinine, urée, Mg²⁺',
          required: true,
        },
        {
          id: 'diur-c4',
          category: 'Cible',
          label: 'Fixer un objectif chiffré de bilan entrées-sorties (ex. −1 à −2 L/24 h) et pesée quotidienne',
          required: true,
        },
        {
          id: 'diur-c5',
          category: 'H2',
          label: 'Programmer la réévaluation précoce à H2 : diurèse horaire et/ou natriurèse spot (ne pas attendre 24 h pour constater un échec !)',
          required: true,
        },
      ],
    },
    {
      id: 'diur-2-physio',
      number: 2,
      title: 'Physiologie du néphron & concept de « déresuscitation »',
      subtitle: 'Pourquoi la surcharge tue aussi sûrement que l’hypovolémie',
      nodes: [
        {
          id: 'diur-2-congestion',
          title: 'Physiopathologie de la congestion veineuse multi-organes',
          why: 'Au-delà de l’œdème pulmonaire, l’élévation de la PVC (congestion veineuse) réduit le gradient de perfusion rénale (PAM − PVC) : un rein « engorgé » s’arrête de filtrer et de répondre aux diurétiques (syndrome cardio-rénal congestif).',
          details: [
            'La courbe dose-réponse des diurétiques de l’anse est sigmoïde : en dessous d’un seuil (décalé vers la droite en IRC/IC/hypoalbuminémie), la réponse est quasi nulle ; au-delà d’un plafond, augmenter le bolus n’ajoute rien.',
            'Le « plasma refill rate » (vitesse de retour de l’eau interstitielle vers le secteur vasculaire) limite la vitesse de déplétion tolérable.',
          ],
        },
      ],
    },
    {
      id: 'diur-3-loop',
      number: 3,
      title: 'Diurétiques de l’anse : Furosémide & Bumétanide',
      subtitle: 'Conversions, posologies initiales & bolus répétés vs IVSE',
      tone: 'action',
      nodes: [
        {
          id: 'diur-3-conv',
          title: 'Équivalences pratiques & règle de démarrage',
          details: [
            'Conversion standard : 40 mg furosémide PO ≈ 20 mg furosémide IV ≈ 1 mg bumétanide IV/PO (biodisponibilité orale du bumétanide > 80 %, vs ~50 % variable pour le furosémide).',
            'Patient naïf : débuter à 20–40 mg IV (ou 0,5–1 mg bumétanide IV).',
            'Patient déjà sous diurétique chronique : donner en IV 1× à 2× sa dose quotidienne orale habituelle (en 1–2 prises ou bolus de charge puis IVSE).',
            'Doubler la dose si réponse insuffisante à H2 (jusqu’à dose plafond selon fonction rénale, ex. 160–240 mg furosémide/bolus ou équivalent).',
          ],
        },
        {
          id: 'diur-3-inf',
          title: 'Bolus répétés vs perfusion continue (IVSE) — Essai DOSE',
          summary: 'Efficacité globale similaire à forte dose, mais l’IVSE lisse l’effet et réduit le rebond sodé post-diurétique.',
          details: [
            'Essai DOSE (Felker et al., NEJM 2011) : aucune différence nette de mortalité/symptômes entre bolus q12h vs IVSE continu ; la stratégie forte dose (2,5× dose PO) a permis une meilleure décongestion précoce.',
            'En pratique réa : toujours débuter par un bolus de charge IV (pour dépasser immédiatement le seuil tubulaire) avant d’enchaîner sur une IVSE.',
          ],
        },
      ],
    },
    {
      id: 'diur-4-eval',
      number: 4,
      title: 'Évaluer la réponse précocement (H2) & résistance aux diurétiques',
      subtitle: 'Ne jamais subir 24 heures de diurèse nulle',
      nodes: [
        {
          id: 'diur-4-crit',
          title: 'Critères ESC d’une bonne réponse diurétique',
          details: [
            'Natriurèse sur échantillon urinaire à H2 : > 50 à 70 mmol/L (cible excellente > 70–100 mmol/L).',
            'Et/ou diurèse horaire moyenne sur les 6 premières heures : > 100 à 150 mL/h.',
            'Si échec (natriurèse < 50 mmol/L ou diurèse < 100 mL/h) : doubler la dose de diurétique de l’anse ; si déjà à forte dose → passer au blocage séquentiel du néphron !',
          ],
          linkToId: 'bio-u-na',
        },
        {
          id: 'diur-4-res',
          title: 'Principales causes de résistance aux diurétiques',
          details: [
            'Dose insuffisante (en deçà du seuil tubulaire, surtout si IRC / DFG bas).',
            'Hypertrophie compensatrice du tube contourné distal (réabsorption massive de Na⁺ en aval de l’anse).',
            'Congestion veineuse rénale, hypoperfusion, AINS (inhibent la synthèse des prostaglandines rénales).',
            'Non-observance ou apports sodés excessifs masqués (perfusions d’entretien riches en NaCl 0,9 % !).',
          ],
        },
      ],
    },
    {
      id: 'diur-5-seq',
      number: 5,
      title: 'Blocage séquentiel du néphron (si réponse insuffisante)',
      subtitle: 'Combiner des sites d’action complémentaires avec appui des essais récents',
      nodes: [
        {
          id: 'diur-5-acet',
          title: 'Acétazolamide (Diamox) — tube proximal (Essai ADVOR)',
          summary: '250–500 mg IV/j × 3 j : bloque l’anhydrase carbonique, favorise la natriurèse et corrige l’alcalose métabolique.',
          details: [
            'Essai ADVOR (Mullens et al., NEJM 2022) : l’ajout de 500 mg IV/j d’acétazolamide au diurétique de l’anse augmente significativement la décongestion réussie à J3 en IC aiguë (attention : patients non traités par iSGLT2 dans l’essai).',
            'Particulièrement pertinent en réa chez le patient avec alcalose métabolique de contraction (HCO₃⁻ > 30 mmol/L).',
          ],
        },
        {
          id: 'diur-5-thiaz',
          title: 'Thiazides / apparentés — tube contourné distal (Essai CLOROTIC)',
          summary: 'Hydrochlorothiazide 25–50 mg PO/j (ou métolazone selon disponibilité) : synergie puissante contre la résistance distale.',
          details: [
            'Essai CLOROTIC (Trullàs et al., EHJ 2023) : perte de poids supérieure avec hydrochlorothiazide ajouté au furosémide, mais au prix de plus d’hypokaliémies, hyponatrémies et élévations transitoires de créatinine → surveillance ionique rapprochée indispensable !',
          ],
        },
        {
          id: 'diur-5-isglt2',
          title: 'iSGLT2 & Antagonistes minéralocorticoïdes (spironolactone)',
          details: [
            'iSGLT2 (empagliflozine/dapagliflozine — essai EMPULSE, Nature Medicine 2022) : introduction précoce sûre une fois l’IC stabilisée (jamais si acidocétose, choc ou jeûne chirurgical).',
            'Spironolactone : utile si hyperaldostéronisme secondaire (cirrhose, IC chronique) et pour limiter la fuite potassique.',
          ],
        },
      ],
    },
    {
      id: 'diur-6-lytes',
      number: 6,
      title: 'Troubles ioniques & acido-basiques sous diurétiques',
      subtitle: 'Prévenir les arythmies et débloquer le sevrage ventilatoire',
      nodes: [
        {
          id: 'diur-6-kmg',
          title: 'Hypokaliémie & hypomagnésémie',
          summary: 'Cible K⁺ ≈ 4,0–4,5 mmol/L chez le patient cardiaque ou en réa.',
          details: ['Toujours vérifier et corriger la magnésémie : une hypokaliémie associée à une hypomagnésémie reste réfractaire à la supplémentation potassique seule.'],
          linkToId: 'profile-hypokalemia',
        },
        {
          id: 'diur-6-alc',
          title: 'Alcalose métabolique hypochlorémique de contraction',
          summary: 'Freine le sevrage ventilatoire par hypoventilation compensatrice (hypercapnie !).',
          details: ['Corriger par KCl (apporte du Cl⁻) et discuter l’acétazolamide (Diamox) si surcharge persistante et HCO₃⁻ élevé.'],
          linkToId: 'interp-abg',
        },
        {
          id: 'diur-6-na',
          title: 'Hyponatrémie (thiazides) & hypernatrémie (perte d’eau libre)',
          details: ['Si hypernatrémie sous diurétiques de l’anse : les urines sont relativement hypotoniques → compenser par eau libre (entérale ou G5 %) tout en poursuivant l’élimination sodée si besoin.'],
          invokeToolIds: ['calc-na-corrected'],
        },
      ],
    },
    {
      id: 'diur-7-renal',
      number: 7,
      title: 'Hausse de créatinine sous diurétiques : vraie IRA vs hémoconcentration ?',
      subtitle: 'Le dilemme quotidien de la réa et de la cardiologie',
      nodes: [
        {
          id: 'diur-7-eval',
          title: 'Distinguer une décongestion efficace d’une vraie hypoperfusion rénale',
          why: 'Une élévation modérée de la créatinine (+20 à 30 %) chez un patient qui urine bien et s’améliore cliniquement reflète souvent l’hémoconcentration et la baisse de pression intraglomérulaire (« permissive hypercreatininemia ») — elle n’est pas synonyme de nécrose tubulaire.',
          details: [
            'Vérifier la clinique (PAM, marbrures, TRC, congestion résiduelle) et le contexte global avant de stopper les diurétiques.',
            'En cas d’oligurie / dégradation hémodynamique / vraie doute pré-rénal vs NTA : utiliser la fraction d’excrétion de l’urée (FEUrée) — la FENa n’est PAS fiable sous diurétiques !',
          ],
          invokeToolIds: ['calc-feurea', 'calc-fena'],
        },
      ],
    },
    {
      id: 'diur-8-special',
      number: 8,
      title: 'Situations particulières : SDRA, Cirrhose & Insuffisance VD',
      subtitle: 'Adapter la vitesse et les associations au terrain',
      nodes: [
        {
          id: 'diur-8-ards',
          title: 'SDRA stabilisé (stratégie conservatrice — Essai FACTT)',
          details: ['Essai FACTT (NEJM 2006) : un bilan hydrique conservateur améliore l’oxygénation et réduit la durée de ventilation mécanique et de réanimation sans augmenter le recours à la dialyse.'],
        },
        {
          id: 'diur-8-cirr',
          title: 'Cirrhose décompensée avec ascite',
          details: ['Association classique spironolactone + furosémide (ratio 100 mg : 40 mg) ; éviter les déplétions trop rapides (risque d’encéphalopathie hépatique, d’hyponatrémie et de syndrome hépatorénal).'],
        },
        {
          id: 'diur-8-rv',
          title: 'Insuffisance ventriculaire droite congestive',
          details: ['Contrairement au mythe, un VD trop dilaté écrase le VG (interdépendance ventriculaire) : une décongestion prudente peut *augmenter* le débit cardiaque !'],
        },
      ],
    },
    {
      id: 'diur-9-myths',
      number: 9,
      title: 'Pièges classiques & mythes déboulonnés',
      subtitle: 'Les 5 réflexes dépassés à abandonner',
      nodes: [
        {
          id: 'diur-9-m1',
          title: '« Associer systématiquement albumine + furosémide pour booster la diurèse »',
          severity: 'warning',
          summary: 'Faux : bénéfice très modeste voire absent hors hypoalbuminémie majeure ou cirrhose/syndrome néphrotique sévère.',
        },
        {
          id: 'diur-9-m2',
          title: '« Stopper les diurétiques dès +15 µmol/L de créatinine malgré un OAP persistant »',
          severity: 'warning',
          summary: 'Faux : une légère hausse avec clinique améliorée ne justifie pas de laisser le patient congestif.',
        },
        {
          id: 'diur-9-m3',
          title: '« Prescrire 40 mg de furosémide sans réévaluer pendant 24 h »',
          severity: 'warning',
          summary: 'Faux : si la dose est sous le seuil, le résultat sera nul. Réévaluer à H2 (diurèse/natriurèse) et escalader.',
        },
        {
          id: 'diur-9-m4',
          title: '« Interpréter une FENa élevée comme une NTA chez un patient sous furosémide »',
          severity: 'warning',
          summary: 'Faux : les diurétiques bloquent la réabsorption sodée et faussent la FENa → utiliser la FEUrée (≤ 35 % si pré-rénale).',
        },
        {
          id: 'diur-9-m5',
          title: '« On ne peut jamais dépléter un patient qui reçoit de la noradrénaline »',
          severity: 'warning',
          summary: 'Faux : une fois le choc stabilisé sous faible dose de noradrénaline, une déresuscitation prudente d’une surcharge massive peut améliorer l’oxygénation et le sevrage.',
        },
      ],
    },
    {
      id: 'diur-10-ped',
      number: 10,
      title: 'Variantes pédiatriques',
      subtitle: 'Posologies pondérales & précautions rénales chez le nourrisson',
      tone: 'pediatric',
      population: 'pediatric',
      nodes: [
        {
          id: 'diur-10-p1',
          title: 'Repères pratiques en pédiatrie',
          details: [
            'Furosémide IV : 0,5 à 1 mg/kg/dose (jusqu’à 2 mg/kg si besoin ; IVSE en réa pédiatrique : 0,1 à 0,4 mg/kg/h).',
            'Surveillance stricte : diurèse horaire (cible > 1–2 mL/kg/h selon l’âge), poids quotidien, ionogramme et magnésémie.',
            'Prématuré / nourrisson : risque de néphrocalcinose (hypercalciurie) lors d’expositions prolongées aux diurétiques de l’anse.',
          ],
        },
      ],
    },
  ],
  sources: [
    {
      title: '2021 ESC Guidelines for the diagnosis and treatment of acute and chronic heart failure (and 2023 Focused Update)',
      organizationOrJournal: 'European Heart Journal (ESC)',
      publicationYear: 2023,
      evidenceType: 'recommandation',
    },
    {
      title: 'Diuretic Strategies in Patients with Acute Decompensated Heart Failure (DOSE)',
      organizationOrJournal: 'New England Journal of Medicine (Felker GM et al.)',
      publicationYear: 2011,
      evidenceType: 'essai-randomise',
    },
    {
      title: 'Acetazolamide in Acute Decompensated Heart Failure with Volume Overload (ADVOR)',
      organizationOrJournal: 'New England Journal of Medicine (Mullens W et al.)',
      publicationYear: 2022,
      evidenceType: 'essai-randomise',
    },
    {
      title: 'Combining loop with thiazide diuretics for decompensated heart failure (CLOROTIC)',
      organizationOrJournal: 'European Heart Journal (Trullàs JC et al.)',
      publicationYear: 2023,
      evidenceType: 'essai-randomise',
    },
    {
      title: 'Comparison of Two Fluid-Management Strategies in Acute Lung Injury (FACTT)',
      organizationOrJournal: 'New England Journal of Medicine (NHLBI ARDS Network)',
      publicationYear: 2006,
      evidenceType: 'essai-randomise',
    },
    {
      title: 'The SGLT2 inhibitor empagliflozin in patients hospitalized for acute heart failure (EMPULSE)',
      organizationOrJournal: 'Nature Medicine (Voors AA et al.)',
      publicationYear: 2022,
      evidenceType: 'essai-randomise',
    },
    {
      title: 'The Internet Book of Critical Care (IBCC) — Diuretics & Deresuscitation (référence pédagogique)',
      organizationOrJournal: 'EMCrit (Farkas J)',
      publicationYear: 2024,
      evidenceType: 'revue',
    },
  ],
  lastVerifiedAt: '2026-12-29',
};

export const SHEET_SHOCK: SheetBrick = {
  id: 'sheet-shock',
  type: 'point-d-appel',
  module: 'points-d-appel',
  title: 'État de choc (Approche physiopathologique)',
  shortTitle: 'État de choc',
  subtitle:
    'Hypotension ≠ état de choc : 10 premières minutes, 4 mécanismes + chocs mixtes, POCUS/RUSH, perfusion (ANDROMEDA-SHOCK), remplissage vs vasopresseurs précoces (CLOVERS/CLASSIC) & piège de l’intubation',
  keywords: [
    'choc',
    'etat de choc',
    'shock',
    'septique',
    'cardiogenique',
    'hypovolemique',
    'obstructif',
    'distributif',
    'vasoplegie',
    'noradrenaline',
    'vasopressine',
    'dobutamine',
    'lactates',
    'marbrures',
    'trc',
    'pocus',
    'rush',
    'clovers',
    'classic',
    'andromeda',
    'intubation choc',
    'ibcc',
  ],
  specialties: ['rea-anesth', 'cardio', 'infectio'],
  contexts: ['urgences', 'rea-bloc'],
  population: 'both',
  isDemoPhase0: true,
  summaryBanner:
    'Hypotension ≠ État de choc : le choc est une hypoperfusion tissulaire aiguë (dysoxie cellulaire), parfois à PA normale. Priorités : identifier le mécanisme en < 5 min par l’échoscopie au lit (POCUS/RUSH), titrer la perfusion (TRC, marbrures, diurèse, lactates), débuter précocement la noradrénaline sur VVP si PAM < 65 mmHg plutôt que noyer le patient sous des cristalloïdes, et RÉANIMER AVANT D’INTUBER.',
  quickToolIds: ['calc-sofa', 'calc-qsofa', 'calc-pbw-ventilation', 'calc-pf-ratio'],
  blocks: [
    {
      id: 'shk-1-h0',
      number: 1,
      title: 'Check-list des 10 premières minutes',
      subtitle: 'Stabiliser immédiatement tout en identifiant le mécanisme exact',
      tone: 'danger',
      checklist: [
        {
          id: 'shk-c1',
          category: 'Clinique',
          label: 'Rechercher les signes d’hypoperfusion tissulaire : marbrures, TRC > 3 s, extrémités froides, oligurie, confusion (MÊME SI PA NORMALE !)',
          required: true,
        },
        {
          id: 'shk-c2',
          category: 'Accès',
          label: '2 VVP de gros calibre + monitorage continu (scope, SpO₂, PNI toutes les 3–5 min) puis KTA + VVC dès que possible',
          required: true,
        },
        {
          id: 'shk-c3',
          category: 'Bio',
          label: 'Gazométrie artérielle/veineuse + lactates + iono/créat/bilan hépatique/NFS/hémostase/troponine ± hémocultures si sepsis suspecté',
          required: true,
        },
        {
          id: 'shk-c4',
          category: 'POCUS',
          label: 'Échoscopie au lit immédiate (RUSH : cœur VG/VD/péricarde, VCI, poumons, FAST péritonéal, aorte)',
          required: true,
        },
        {
          id: 'shk-c5',
          category: 'PAM',
          label: 'Si PAM < 65 mmHg persistant (ou PAD < 40–50 mmHg) : initier noradrénaline précoce sur VVP proximale sécurisée plutôt que des litres aveugles',
          required: true,
        },
        {
          id: 'shk-c6',
          category: 'VA',
          label: 'NE PAS intuber avant d’avoir stabilisé la PA et préparé les vasopresseurs (« resuscitate before you intubate »)',
          required: true,
        },
      ],
    },
    {
      id: 'shk-2-def',
      number: 2,
      title: 'Définition & Physiopathologie : Hypotension ≠ État de choc',
      subtitle: 'Comprendre la boucle PAM = DC × RVS et le transport en oxygène',
      nodes: [
        {
          id: 'shk-2-physio',
          title: 'Hypotension isolée vs dysoxie tissulaire',
          why: 'L’état de choc est une inadéquation aiguë entre les apports en O₂ (DO₂) et les besoins cellulaires. Une vasoconstriction intense peut maintenir une PA « normale » (choc cryptique/compensé) alors que les tissus souffrent déjà. Inversement, un sujet jeune sportif ou cirrhotique peut avoir une PAS à 90 mmHg sans choc.',
          details: [
            'Équations pivots : PAM ≈ DC × RVS · DC = FC × VES (où le VES dépend de précharge, contractilité et post-charge).',
            'Chez l’hypertendu chronique, une PAS à 100 mmHg peut déjà représenter une hypotension relative sévère.',
          ],
          invokeToolIds: ['calc-sofa', 'calc-qsofa'],
        },
      ],
    },
    {
      id: 'shk-3-4types',
      number: 3,
      title: 'Les 4 grands mécanismes + chocs mixtes (Zoom fractal)',
      subtitle: 'Cliquer sur chaque profil hémodynamique pour voir l’orientation étiologique immédiate',
      tone: 'danger',
      nodes: [
        {
          id: 'shk-3-dist',
          title: '1. Distributif / Vasoplégique (~60–65 % des chocs)',
          badge: 'RVS ↓',
          severity: 'critical',
          summary: 'Sepsis n°1, anaphylaxie, choc neurogénique, insuffisance surrénalienne aiguë, post-CEC.',
          details: [
            'Profil typique : PAD basse (< 40–50 mmHg), pression pulsée élargie, extrémités initialement chaudes puis froides.',
            'Attention aux chocs mixtes : la cardiomyopathie septique ou l’hypovolémie relative s’associent très fréquemment à la vasoplégie.',
          ],
        },
        {
          id: 'shk-3-card',
          title: '2. Cardiogénique (défaillance de pompe)',
          badge: 'DC ↓',
          severity: 'critical',
          summary: 'SCA/OMI massif, myocardite fulminante, valvulopathie aiguë, arythmie grave, sidération post-ACR.',
          details: [
            'Signes : pressions de remplissage élevées, orthopnée/lignes B pulmonaires, turgescence jugulaire, extrémités froides et marbrées.',
            'Tout remplissage aveugle aggrave immédiatement la détresse respiratoire !',
          ],
          linkToId: 'sheet-chest-pain',
        },
        {
          id: 'shk-3-hypo',
          title: '3. Hypovolémique (contenant vide)',
          badge: 'Précharge ↓',
          severity: 'critical',
          summary: 'Hémorragie extériorisée ou occulte (digestive, AAA, GEU, rétro-péritonéale), déshydratation majeure, 3e secteur, brûlures.',
          details: [
            'Profil typique : tachycardie précoce, VCI plate, cavités cardiaques petites et hyperkinétiques (« kissing walls »).',
          ],
          linkToId: 'sheet-anemie',
        },
        {
          id: 'shk-3-obs',
          title: '4. Obstructif (barrage mécanique — urgence de désobstruction)',
          badge: 'Urgence méca',
          severity: 'critical',
          summary: 'Embolie pulmonaire massive, pneumothorax compressif, tamponnade péricardique, auto-PEP majeure.',
          details: [
            'Le vasopresseur seul ne sauvera pas le patient : lever l’obstacle sans délai (exsufflation PTX, drainage péricardique, thrombolyse EP, débranchement respirateur si auto-PEP).',
          ],
          linkToId: 'sheet-ep',
        },
      ],
    },
    {
      id: 'shk-4-pocus',
      number: 4,
      title: 'Échoscopie au lit (POCUS / Protocole RUSH) & précharge-dépendance',
      subtitle: 'Trouver le mécanisme en moins de 3 minutes sans déplacer un patient instable',
      nodes: [
        {
          id: 'shk-4-rush',
          title: 'Méthode « Pump – Tank – Pipes »',
          details: [
            'Pump (Cœur) : FEVG effondrée (cardiogénique) vs hyperkinétique (« kissing walls » : hypovolémie/vasoplégie) · VD dilaté/septum paradoxal (EP/HTAP) · épanchement péricardique compressif (tamponnade).',
            'Tank (Volume & poumons) : VCI plate/collapsus inspiratoire vs pléthorique · lignes A (poumon sec, remplissage possible) vs lignes B diffuses (congestion/OAP) · absence de glissement pleural (pneumothorax) · liquide intra-abdominal (FAST).',
            'Pipes (Vaisseaux) : anévrisme/dissection de l’aorte abdominale ou thoracique, thrombose veineuse profonde.',
          ],
        },
        {
          id: 'shk-4-fluidresp',
          title: 'Prédire la réponse au remplissage (tests dynamiques)',
          summary: 'Ne pas se fier à la seule PVC ni à un diamètre isolé de VCI !',
          details: [
            'Lever passif de jambes + mesure de variation de l’ITV sous-aortique (+10–12 % = précharge-dépendant).',
            'Variation de pression pulsée (ΔPP > 12–13 %) : valide uniquement si patient ventilé en contrôlé (> 8 mL/kg), rythme sinusal, thorax fermé, sans défaillance VD.',
          ],
        },
      ],
    },
    {
      id: 'shk-5-micro',
      number: 5,
      title: 'Monitorage de la perfusion tissulaire : au-delà du chiffre de PAM',
      subtitle: 'Guider la réanimation sur des marqueurs rapides de microcirculation',
      nodes: [
        {
          id: 'shk-5-crt',
          title: 'Temps de recoloration cutanée (TRC) & score de marbrures',
          summary: 'Cible TRC ≤ 3 s — rapide, gratuit et aussi performant que les lactates (ANDROMEDA-SHOCK).',
          details: [
            'Essai ANDROMEDA-SHOCK (Hernández et al., JAMA 2019) : une stratégie guidée par le TRC toutes les 30 min a entraîné moins de défaillances d’organes précoces et une tendance favorable sur la mortalité vs clairance des lactates, avec moins de remplissage.',
          ],
        },
        {
          id: 'shk-5-lac',
          title: 'Lactates, ScvO₂, écart P(v-a)CO₂ & diurèse',
          details: [
            'Clairance des lactates (gazométrie série) : piège des hyperlactatémies non hypoperfusées (adrénaline/β2-mimétiques, insuffisance hépatique sévère, déficit en thiamine, intoxication metformine).',
            'Écart P(v-a)CO₂ > 6 mmHg : témoigne souvent d’un bas débit cardiaque relatif résiduel.',
            'Diurèse horaire (cible ≥ 0,5 mL/kg/h) et évolution neurologique.',
          ],
          linkToId: 'interp-abg',
        },
      ],
    },
    {
      id: 'shk-6-fluids-pressors',
      number: 6,
      title: 'Remplissage raisonné vs Vasopresseurs précoces',
      subtitle: 'Fin du dogme aveugle des 30 mL/kg de sérum physiologique',
      tone: 'action',
      nodes: [
        {
          id: 'shk-6-fluid',
          title: 'Cristalloïdes équilibrés & stratégie restrictive (SMART, CLASSIC, CLOVERS)',
          details: [
            'Préférer les cristalloïdes équilibrés (Ringer Lactate / Isofundine) au NaCl 0,9 % en grand volume (essai SMART, NEJM 2018 : moins d’acidose hyperchlorémique et d’événements rénaux majeurs).',
            'Essais CLASSIC (Meyhoff et al., NEJM 2022) et CLOVERS (NEJM 2023) : pas de supériorité d’une stratégie libérale agressive en cristalloïdes face à une approche restrictive avec vasopresseurs précoces dans le sepsis.',
            'Individualiser chaque bolus (250–500 mL) en réévaluant l’amélioration clinique et la congestion pulmonaire.',
          ],
        },
        {
          id: 'shk-6-nad',
          title: 'Noradrénaline précoce & cible PAM ≥ 65 mmHg',
          summary: 'Peut être débutée de manière sécurisée sur une VVP proximale de bon calibre en attendant la VVC (surveillance régulière du point de ponction).',
          details: [
            'Particulièrement urgente quand la PAD est effondrée (< 40–50 mmHg), signe de vasoplégie profonde compromettant la perfusion coronaire !',
            'Individualiser la cible PAM (70–75 mmHg) chez l’hypertendu chronique sévère uniquement si amélioration mesurable de la perfusion (diurèse, TRC, conscience).',
          ],
        },
      ],
    },
    {
      id: 'shk-7-escalade',
      number: 7,
      title: 'Escalade hémodynamique par mécanisme & choc réfractaire',
      subtitle: 'Ne pas monter la noradrénaline à l’infini sans ajouter les bonnes briques',
      nodes: [
        {
          id: 'shk-7-septic',
          title: 'Choc septique réfractaire',
          details: [
            'Contrôle du foyer infectieux + antibiothérapie probabiliste précoce (heure 1 !).',
            'Vasopressine (0,03 UI/min) en épargne noradrénergique dès que la dose de noradrénaline grimpe (paliers usuels ~0,25–0,5 µg/kg/min selon protocole local).',
            'Hydrocortisone 200 mg/24 h IVSE (essais ADRENAL / APROCCHSS, NEJM 2018 : accélère le sevrage des vasopresseurs).',
            'Vérifier acidose extrême (bicarbonate IV si pH < 7,20 + IRA sévère, essai BICAR-ICU) et dysfonction myocardique septique.',
          ],
        },
        {
          id: 'shk-7-cardio',
          title: 'Choc cardiogénique',
          details: [
            'Éviter la dopamine (essai SOAP II, NEJM 2010 : plus d’arythmies et surmortalité en choc cardiogénique vs noradrénaline).',
            'Association dobutamine (inotropisme) + noradrénaline (maintien PAM) guidée par l’ETT.',
            'Revascularisation de l’artère coupable uniquement dans l’IDM multivaisseaux (essai CULPRIT-SHOCK, NEJM 2017).',
            'Discuter précocement l’assistance circulatoire mécanique (ECMO-VA / Impella ; essai DanGer Shock, NEJM 2024 dans le STEMI en choc cardiogénique).',
          ],
        },
        {
          id: 'shk-7-hemo',
          title: 'Choc hémorragique',
          details: [
            'Contrôle mécanique du saignement en priorité absolue + hypotension permissive (cible PAS 80–90 mmHg SAUF traumatisme crânien grave : PAM ≥ 80 mmHg).',
            'Transfusion équilibrée CGR/PFC/CP, acide tranexamique précoce (CRASH-2), réchauffement actif et correction de l’hypocalcémie (Ca²⁺ ionisé).',
          ],
          linkToId: 'interp-transfusion',
        },
      ],
    },
    {
      id: 'shk-8-intub',
      number: 8,
      title: 'Piège mortel : Intubation du patient en choc',
      subtitle: '« Resuscitate before you intubate » — éviter l’arrêt cardiaque péri-intubation',
      tone: 'danger',
      nodes: [
        {
          id: 'shk-8-risk',
          title: 'Pourquoi l’induction peut provoquer un ACR immédiat (Étude INTUBE)',
          severity: 'critical',
          why: 'L’étude INTUBE (Russotto et al., JAMA 2021) montre ~45 % d’événements cardiovasculaires majeurs péri-intubation en réanimation. L’induction supprime le tonus sympathique de survie et la ventilation en pression positive effondre le retour veineux.',
          details: [
            '1. Stabiliser AVANT l’induction : noradrénaline branchée et titrée (cible PAM ≥ 70 mmHg avant le push).',
            '2. Pré-oxygénation maximale (VNI / OHD) pour éviter l’hypoxie apnéique.',
            '3. Inducteur hémodynamiquement neutre à dose réduite (kétamine ou étomidate — JAMAIS propofol pleine dose !) + curare rapide.',
            '4. Ventilation initiale douce : petit volume courant (6–8 mL/kg PBW), fréquence modérée et PEP prudente tant que la PA reste instable.',
          ],
          invokeToolIds: ['calc-pbw-ventilation', 'calc-pf-ratio'],
        },
      ],
    },
    {
      id: 'shk-9-myths',
      number: 9,
      title: 'Pièges classiques & mythes déboulonnés',
      subtitle: 'Les 5 raccourcis qui aggravent un état de choc',
      nodes: [
        {
          id: 'shk-9-m1',
          title: '« PA normale = ce patient n’est pas en état de choc »',
          severity: 'critical',
          summary: 'Faux : le choc compensé/normotensif tue si on ne regarde pas les marbrures, le TRC, la diurèse et les lactates.',
        },
        {
          id: 'shk-9-m2',
          title: '« Donner systématiquement 30 mL/kg de NaCl 0,9 % avant tout vasopresseur »',
          severity: 'warning',
          summary: 'Faux : risque d’œdème pulmonaire, d’acidose hyperchlorémique et d’intubation catastrophique chez le patient fragile/cardiaque.',
        },
        {
          id: 'shk-9-m3',
          title: '« Il est interdit de débuter la noradrénaline sur une VVP »',
          severity: 'warning',
          summary: 'Faux : une perfusion transitoire sur VVP proximale surveillée est sûre et bien moins dangereuse que de laisser une PAM à 45 mmHg en attendant une VVC.',
        },
        {
          id: 'shk-9-m4',
          title: '« La dopamine protège le rein »',
          severity: 'warning',
          summary: 'Faux : mythe démonté depuis longtemps ; plus d’arythmies et surmortalité en choc cardiogénique (SOAP II).',
        },
        {
          id: 'shk-9-m5',
          title: '« Lactate élevé = il faut forcément encore remplir »',
          severity: 'warning',
          summary: 'Faux : toujours rechercher une cause de bas débit, une obstruction ou une hyperlactatémie non hypovolémique (adrénaline, foie, thiamine) avant de perfuser.',
        },
      ],
    },
    {
      id: 'shk-10-ped',
      number: 10,
      title: 'Variantes pédiatriques',
      subtitle: 'Chez l’enfant, l’hypotension est un signe TARDIF et pré-mortem',
      tone: 'pediatric',
      population: 'pediatric',
      nodes: [
        {
          id: 'shk-10-p1',
          title: 'Dépistage & prise en charge pédiatriques (SSC / ERC)',
          details: [
            'Signes précoces de choc compensé : tachycardie persistante hors fièvre/pleurs, TRC > 2–3 s, extrémités fraîches, irritabilité ou léthargie, pouls périphériques filants.',
            'Remplissage prudent par bolus de 10 à 20 mL/kg de cristalloïde équilibré avec réévaluation systématique après CHAQUE bolus (rechercher hépatomégalie, crépitants — prudence maximale si myocardite/cardiopathie).',
            'Adrénaline ou noradrénaline précoce (voie IO ou VVP sécurisée possible en urgence) selon le phénotype choc froid vs chaud.',
          ],
        },
      ],
    },
  ],
  sources: [
    {
      title: 'Surviving Sepsis Campaign: International Guidelines for Management of Sepsis and Septic Shock 2021',
      organizationOrJournal: 'Intensive Care Medicine (Evans L et al.)',
      publicationYear: 2021,
      evidenceType: 'recommandation',
    },
    {
      title: 'Effect of a Resuscitation Strategy Targeting Peripheral Perfusion Status vs Serum Lactate Levels on 28-Day Mortality (ANDROMEDA-SHOCK)',
      organizationOrJournal: 'JAMA (Hernández G et al.)',
      publicationYear: 2019,
      evidenceType: 'essai-randomise',
    },
    {
      title: 'Early Restrictive or Liberal Fluid Management for Sepsis-Induced Hypotension (CLOVERS)',
      organizationOrJournal: 'New England Journal of Medicine (NHLBI PETAL Network)',
      publicationYear: 2023,
      evidenceType: 'essai-randomise',
    },
    {
      title: 'Restriction of Intravenous Fluid in ICU Patients with Septic Shock (CLASSIC)',
      organizationOrJournal: 'New England Journal of Medicine (Meyhoff TS et al.)',
      publicationYear: 2022,
      evidenceType: 'essai-randomise',
    },
    {
      title: 'Balanced Crystalloids versus Saline in Critically Ill Adults (SMART)',
      organizationOrJournal: 'New England Journal of Medicine (Semler MW et al.)',
      publicationYear: 2018,
      evidenceType: 'essai-randomise',
    },
    {
      title: 'Comparison of Dopamine and Norepinephrine in the Treatment of Shock (SOAP II)',
      organizationOrJournal: 'New England Journal of Medicine (De Backer D et al.)',
      publicationYear: 2010,
      evidenceType: 'essai-randomise',
    },
    {
      title: 'PCI Strategies in Patients with Acute Myocardial Infarction and Cardiogenic Shock (CULPRIT-SHOCK)',
      organizationOrJournal: 'New England Journal of Medicine (Thiele H et al.)',
      publicationYear: 2017,
      evidenceType: 'essai-randomise',
    },
    {
      title: 'Microaxial Flow Pump or Standard Care in Infarct-Related Cardiogenic Shock (DanGer Shock)',
      organizationOrJournal: 'New England Journal of Medicine (Møller JE et al.)',
      publicationYear: 2024,
      evidenceType: 'essai-randomise',
    },
    {
      title: 'Intubation Practices and Adverse Peri-intubation Events in Critically Ill Patients (INTUBE)',
      organizationOrJournal: 'JAMA (Russotto V et al.)',
      publicationYear: 2021,
      evidenceType: 'cohorte',
    },
    {
      title: 'The Internet Book of Critical Care (IBCC) — Approach to Shock (référence pédagogique)',
      organizationOrJournal: 'EMCrit (Farkas J)',
      publicationYear: 2024,
      evidenceType: 'revue',
    },
  ],
  lastVerifiedAt: '2026-12-29',
};

export const SHEET_INFLAMMATORY_SYNDROME: SheetBrick = {
  id: 'sheet-inflammatory-syndrome',
  type: 'point-d-appel',
  module: 'points-d-appel',
  title: 'Syndrome inflammatoire sans porte d’entrée (CRP / PCT)',
  shortTitle: 'Syndrome inflammatoire',
  subtitle:
    'Chasse systématique aux 7 foyers infectieux (cutané, pulmonaire, urinaire, digestif, neuro-méningé, ORL/stomatologique, matériel/vasculaire), paliers CRP, PCT sous ATB & causes non infectieuses',
  keywords: [
    'syndrome inflammatoire',
    'sib',
    'crp',
    'pct',
    'procalcitonine',
    'fievre nue',
    'porte d entree',
    '7 foyers',
    'endocardite',
    'spondylodiscite',
    'abces',
    'horton',
    'acg',
    'ppr',
    'stomato',
    'dentaire',
    'materiel',
    'catheter',
    'neuro-meninge',
    'meningite',
    'ibcc',
  ],
  specialties: ['infectio', 'rea-anesth', 'general'],
  contexts: ['urgences', 'ambulatoire', 'rea-bloc'],
  population: 'both',
  isDemoPhase0: true,
  summaryBanner:
    'Ne jamais attendre la CRP ou la PCT pour traiter un sepsis grave. Face à un syndrome inflammatoire sans porte d’entrée évidente, balayer systématiquement les 7 foyers infectieux (peau, poumon, urinaire, digestif, neuro-méningé, ORL/stomato, matériel/vasculaire), puis ouvrir les 3 tiroirs non infectieux (inflammatoire, néoplasique, TVP/EP & causes oubliées).',
  quickToolIds: ['calc-qsofa', 'calc-sofa', 'calc-wells-pe'],
  blocks: [
    {
      id: 'sib-1-h0',
      number: 1,
      title: 'Check-list immédiate (écarter la gravité & prélever proprement)',
      subtitle: 'Ne jamais banaliser une CRP très élevée sans porte d’entrée',
      tone: 'danger',
      checklist: [
        {
          id: 'sib-c1',
          category: 'Gravité',
          label: 'Rechercher un sepsis occulte ou un choc cryptique : FR, SpO₂, PA, FC, T°, marbrures, TRC > 3 s, confusion, lactates',
          required: true,
        },
        {
          id: 'sib-c2',
          category: 'Hémoc',
          label: 'Prélever 2 à 3 paires d’hémocultures (aérobie + anaérobie) AVANT toute antibiothérapie si fièvre, frissons ou gravité',
          required: true,
        },
        {
          id: 'sib-c3',
          category: '7 foyers',
          label: 'Examiner cliniquement les 7 foyers : peau, poumon, urinaire, digestif/pelvien, neuro-méningé, ORL/stomato, matériel/vasculaire',
          required: true,
        },
        {
          id: 'sib-c4',
          category: 'ATB',
          label: 'Si sepsis/choc/méningite suspectée : initier l’antibiothérapie sans attendre le résultat de CRP ou de PCT !',
          required: true,
        },
      ],
    },
    {
      id: 'sib-2-crp',
      number: 2,
      title: 'Paliers probabilistes de la CRP & cinétique',
      subtitle: 'Repères pragmatiques au lit du patient — jamais un seuil absolu',
      nodes: [
        {
          id: 'sib-2-tiers',
          title: 'Lecture orientatrice par tranches de CRP',
          details: [
            '< 5–10 mg/L : normale. Piège majeur : n’exclut JAMAIS une infection bactérienne précoce (< 6–12 h), un sepsis fulminant ni une poussée lupique pure.',
            '10–50 mg/L : élévation modérée (zone grise). Souvent virale, infection localisée débutante, inflammation chronique ou TVP/EP — sans exclure un bactérien précoce.',
            '50–100 mg/L : élévation franche. Oriente davantage vers une infection bactérienne ou une poussée inflammatoire significative.',
            '> 100–200 mg/L : forte probabilité d’infection bactérienne profonde / invasive (pneumopathie, pyélonéphrite, angiocholite, abcès profond, endocardite, méningite) ou d’inflammation/nécrose majeure (Horton, pancréatite, post-op). Exception : grippe sévère, adénovirus ou COVID grave peuvent dépasser 100 mg/L.',
          ],
        },
      ],
    },
    {
      id: 'sib-3-7foyers',
      number: 3,
      title: 'Les 7 foyers infectieux à passer au crible (Zoom fractal)',
      subtitle: 'Les 4 foyers classiques (cutané, pulmonaire, urinaire, digestif) + neuro-méningé, ORL/stomatologique et matériel/vasculaire',
      tone: 'danger',
      nodes: [
        {
          id: 'sib-f1-peau',
          title: '1. Peau & tissus mous',
          summary: 'Érysipèle, cellulite, dermohypodermite nécrosante (DHBN), escarre, pied diabétique, abcès cutané.',
          details: [
            'Déshabiller intégralement le patient : inspecter le dos, les plis, le sacrum/périnée, les espaces interdigitaux et la plante des pieds (surtout diabétique / neuropathie).',
            'Chercher les drapeaux rouges de DHBN : douleur disproportionnée, crépitation, bulles hémorragiques, nécrose, progression rapide.',
          ],
        },
        {
          id: 'sib-f2-poumon',
          title: '2. Poumon & plèvre',
          summary: 'Pneumopathie aiguë, pleurésie purulente / empyème, abcès pulmonaire, inhalation silencieuse.',
          details: [
            'Auscultation + SpO₂ + radiographie thoracique (ou échographie pleuro-pulmonaire / TDM thoracique si patient âgé ou lit strict).',
            'Chez le sujet âgé, une pneumopathie grave peut se présenter sans toux (confusion, chute, polypnée isolée).',
          ],
        },
        {
          id: 'sib-f3-urinaire',
          title: '3. Urinaire',
          summary: 'Pyélonéphrite aiguë, prostatite aiguë, abcès rénal ou périnéphrique, obstacle infecté.',
          details: [
            'BU + ECBU + recherche d’obstacle (échographie rénale si sepsis, colique néphrétique ou IRA).',
            'Piège classique : une bactériurie asymptomatique (très fréquente chez le sujet âgé ou sondé) N’explique PAS une CRP à 180 mg/L sans pyurie/signe clinique ni autre bilan !',
          ],
        },
        {
          id: 'sib-f4-digestif',
          title: '4. Digestif / Abdo-pelvien',
          summary: 'Angiocholite, cholécystite, sigmoïdite/diverticulite, appendicite, abcès hépatique/psoas, colite à C. difficile, infection pelvienne.',
          details: [
            'Examen abdominal + bilan hépatique / lipase (une angiocholite peut débuter avec douleur fruste !).',
            'Penser à la diarrhée nosocomiale / post-ATB (toxines C. difficile), aux abcès profonds du psoas et aux infections gynécologiques / pelviennes.',
          ],
        },
        {
          id: 'sib-f5-neuro',
          title: '5. Neuro-méningé & rachis',
          severity: 'critical',
          summary: 'Méningite, méningo-encéphalite, abcès cérébral, empyème sous-dural, spondylodiscite / épidurite.',
          details: [
            'Rechercher céphalées, raideur de nuque (inconstante chez le sujet âgé !), confusion, photophobie, déficit focal, purpura.',
            'Palper/percuter tout le rachis : une douleur rachidienne fébrile avec CRP élevée = spondylodiscite ou épidurite jusqu’à preuve du contraire (IRM urgente si déficit !).',
          ],
        },
        {
          id: 'sib-f6-orl',
          title: '6. ORL / Stomato',
          summary: 'Abcès dentaire, parodontite sévère, sinusite bloquée, phlegmon amygdalien, otite/mastoïdite.',
          details: [
            'Examiner systématiquement la bouche, les dents et les gencives (abaisse-langue + lampe) : un foyer dentaire occulte est une porte d’entrée majeure d’endocardite infectieuse et de cellulite cervicale.',
            'Rechercher trismus, dysphonie, odynophagie latéralisée, douleur sinusienne ou mastoïdienne.',
          ],
        },
        {
          id: 'sib-f7-mat',
          title: '7. Matériel / Vasculaire / Cardiaque',
          badge: "Can't miss",
          severity: 'critical',
          summary: 'VVP, VVC, PICC, PAC, sonde urinaire, pacemaker/DAI, prothèse valvulaire ou ostéo-articulaire, endocardite infectieuse, thrombophlébite septique.',
          details: [
            'Inspecter TOUS les cathéters (passés et présents : rougeur, induration, pus, cordon veineux) et retracer tout matériel implanté (valve, sonde de PM, prothèse hanche/genou, pontage vasculaire).',
            'Rechercher un souffle cardiaque neuf ou modifié : devant toute bactériémie à staphylocoque/streptocoque/entérocoque ou fièvre prolongée, évoquer l’endocardite infectieuse (ESC 2023 → ETT ± ETO).',
          ],
        },
      ],
    },
    {
      id: 'sib-4-pct',
      number: 4,
      title: 'Place de la PCT & sobriété sur la VS',
      subtitle: 'La PCT brille surtout pour arrêter les antibiotiques — la VS n’est pas un marqueur infectieux aigu',
      nodes: [
        {
          id: 'sib-4-pct-rule',
          title: 'Interpréter la PCT selon qu’une antibiothérapie est en cours ou non',
          details: [
            'SANS ATB (initiation hors urgence vitale) : PCT < 0,25 ng/mL rend une infection bactérienne peu probable · 0,25–0,5 zone grise · > 0,5 (et surtout ≥ 2) en faveur d’une infection bactérienne systémique. Ne JAMAIS retarder une ATB urgente en cas de sepsis/choc.',
            'SOUS ATB (indication reine — PRORATA 2010, SAPS 2016, SSC 2021) : PCT < 0,5 ng/mL (ou < 0,25 hors réa) OU baisse ≥ 80 % par rapport au pic chez un patient cliniquement stabilisé → argument fort pour désescalader / arrêter l’antibiothérapie (hors endocardite, ostéo-articulaire, abcès non drainé ou immunodépression sévère).',
          ],
          linkToId: 'bio-pct',
        },
        {
          id: 'sib-4-vs',
          title: 'Pourquoi ne pas ajouter la VS automatiquement ?',
          summary: 'Cinétique trop lente et nombreux faux positifs (anémie, âge, grossesse, IRC) : réserver la VS aux indications rhumato/systémiques ciblées (Horton/PPR, Lupus, myélome).',
        },
      ],
    },
    {
      id: 'sib-5-workup',
      number: 5,
      title: 'Bilan de 1re intention rationnel (si aucune piste clinique)',
      subtitle: 'Monter en puissance progressivement sans gaspiller d’examens',
      nodes: [
        {
          id: 'sib-5-steps',
          title: 'Étape 1 (immédiat) vs Étape 2 (persistant / profond)',
          details: [
            'Étape 1 : Hémocultures (× 2–3), NFS/plaquettes, iono/créat, bilan hépatique/cholestase, lipase si doute abdo, BU/ECBU, RP (ou écho pulmonaire/abdo-rénale), PCT si utile au suivi ATB.',
            'Étape 2 (si CRP élevée persistante ou fièvre sans cause) : TDM TAP injecté (chasse abcès profond / néoplasie / adénopathies / diverticulite), ETT ± ETO si bactériémie ou souffle neuf, EPP + LDH + TSH si tableau subaigu.',
          ],
        },
      ],
    },
    {
      id: 'sib-6-noninf',
      number: 6,
      title: 'Les 3 autres tiroirs non infectieux',
      subtitle: 'Quand les 7 foyers infectieux restent muets',
      nodes: [
        {
          id: 'sib-6-infl',
          title: 'Inflammatoire / auto-immun / microcristallin',
          summary: 'ACG / Horton (> 50 ans : céphalées, claudication mâchoire, PPR, baisse vision urgente !), goutte/CCA, vascularite, maladie de Still, lupus (piège : CRP souvent normale en poussée lupique pure !).',
        },
        {
          id: 'sib-6-neo',
          title: 'Néoplasique',
          summary: 'Lymphome, cancer du rein, digestif, pulmonaire, myélome (dissociation VS haute / CRP basse possible).',
        },
        {
          id: 'sib-6-other',
          title: 'Causes souvent oubliées : TVP / EP, hématome, nécrose, médicament',
          summary: 'Une TVP/EP peut donner une fièvre modérée et une CRP à 40–100 mg/L ! Penser aussi à un hématome profond résorptif, une ischémie viscérale ou une réaction médicamenteuse.',
          invokeToolIds: ['calc-wells-pe'],
        },
      ],
    },
    {
      id: 'sib-7-myths',
      number: 7,
      title: 'Pièges classiques & mythes déboulonnés',
      subtitle: 'Les 5 raccourcis à éviter devant un SIB',
      nodes: [
        {
          id: 'sib-7-m1',
          title: '« CRP normale = pas d’infection grave »',
          severity: 'critical',
          summary: 'Faux : délai de 6–12 h avant l’élévation ; toujours se fier à la clinique, aux constantes et aux lactates.',
        },
        {
          id: 'sib-7-m2',
          title: '« CRP > 100 mg/L = forcément bactérien »',
          severity: 'warning',
          summary: 'Faux : grippe/COVID sévère, Horton, goutte polyarticulaire, pancréatite aiguë ou néoplasie dépassent fréquemment 100 mg/L.',
        },
        {
          id: 'sib-7-m3',
          title: '« Prescrire une VS d’office pour compléter la CRP aux urgences »',
          severity: 'warning',
          summary: 'Faux : n’apporte rien en aigu infectieux (trop lente, faussée par l’anémie et l’âge).',
        },
        {
          id: 'sib-7-m4',
          title: '« Mettre une CRP à 180 sur le dos d’une bactériurie asymptomatique »',
          severity: 'warning',
          summary: 'Faux : fréquent biais d’ancrage gériatrique qui masque un abcès profond, une pneumopathie ou une endocardite.',
        },
        {
          id: 'sib-7-m5',
          title: '« Oublier la bouche, le matériel implanté et le dos »',
          severity: 'critical',
          summary: 'Faux : les foyers ORL/stomato, les cathéters/prothèses/valves et le rachis (spondylodiscite) font partie des causes occultes les plus ratées.',
        },
      ],
    },
    {
      id: 'sib-8-ped',
      number: 8,
      title: 'Variantes pédiatriques',
      subtitle: 'Fièvre nue et syndromes inflammatoires spécifiques de l’enfant',
      tone: 'pediatric',
      population: 'pediatric',
      nodes: [
        {
          id: 'sib-8-p1',
          title: 'Alertes pédiatriques devant une CRP élevée sans point d’appel',
          details: [
            'Nourrisson < 3 mois fébrile : risque élevé d’infection bactérienne invasive (infection urinaire occulte n°1, bactériémie, méningite) → bilan complet et antibiothérapie selon protocoles pédiatriques.',
            'Fièvre ≥ 5 jours + CRP élevée + signes cutanéo-muqueux : évoquer une maladie de Kawasaki (risque d’anévrisme coronaire !) ou un PIMS.',
            'Boiterie ou refus d’appui fébrile : ostéo-arthrite septique aiguë jusqu’à preuve du contraire.',
          ],
        },
      ],
    },
  ],
  sources: [
    {
      title: 'Surviving Sepsis Campaign: International Guidelines for Management of Sepsis and Septic Shock 2021',
      organizationOrJournal: 'Intensive Care Medicine (Evans L et al.)',
      publicationYear: 2021,
      evidenceType: 'recommandation',
    },
    {
      title: 'Use of procalcitonin to reduce patients’ exposure to antibiotics in intensive care units (PRORATA trial)',
      organizationOrJournal: 'The Lancet (Bouadma L et al.)',
      publicationYear: 2010,
      evidenceType: 'essai-randomise',
    },
    {
      title: 'Efficacy and safety of procalcitonin guidance in reducing the duration of antibiotic treatment in critically ill patients (SAPS)',
      organizationOrJournal: 'The Lancet Infectious Diseases (de Jong E et al.)',
      publicationYear: 2016,
      evidenceType: 'essai-randomise',
    },
    {
      title: '2023 ESC Guidelines for the management of endocarditis',
      organizationOrJournal: 'European Heart Journal (ESC)',
      publicationYear: 2023,
      evidenceType: 'recommandation',
    },
  ],
  lastVerifiedAt: '2026-12-29',
};

export const IBCC_SHEETS_PART2: SheetBrick[] = [
  SHEET_ANTIARRHYTHMICS,
  SHEET_DIURESIS,
  SHEET_SHOCK,
  SHEET_INFLAMMATORY_SYNDROME,
];
