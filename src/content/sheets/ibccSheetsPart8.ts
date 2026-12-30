import type { SheetBrick } from '../../core/types/knowledge';

/**
 * Lot 1 des infections spécifiques inspirées de la pédagogie IBCC (EMCrit — Dr Josh Farkas)
 * et adaptées aux recommandations françaises & européennes (SPILF, SRLF, SFAR, ESCMID, IDSA).
 *
 * 1. Méningites & encéphalites aiguës
 * 2. Pneumonies communautaires (PAC), d’inhalation & nosocomiales (PAVM)
 * 3. Infections nécrosantes des tissus mous (DHBN / fasciite nécrosante) & DHB non nécrosante (érysipèle)
 *
 * Contenu original de synthèse en français — zéro ECN/EDN, zéro PMID/DOI inventé.
 */

export const SHEET_MENINGITIS_ENCEPHALITIS: SheetBrick = {
  id: 'sheet-meningitis-encephalitis',
  type: 'situation',
  module: 'points-d-appel',
  title: 'Méningite bactérienne & Encéphalite aiguë',
  shortTitle: 'Méningite / Encéphalite',
  subtitle:
    'Check-list 1re heure (C3G + dexaméthasone + amoxicilline ± aciclovir), indications strictes du TDM avant PL, lecture du LCR, purpura fulminans, prophylaxie & pédiatrie',
  keywords: [
    'meningite',
    'meningite bacterienne',
    'encephalite',
    'meningo-encephalite',
    'lcr',
    'pl',
    'ponction lombaire',
    'dexamethasone',
    'ceftriaxone',
    'cefotaxime',
    'amoxicilline',
    'listeria',
    'aciclovir',
    'hsv',
    'purpura fulminans',
    'meningocoque',
    'pneumocoque',
    'siadh',
    'htic',
    'ibcc',
    'spilf',
    'escmid',
  ],
  specialties: ['infectio', 'neuro', 'rea-anesth', 'pediatrie'],
  contexts: ['urgences', 'rea-bloc', 'pediatrie'],
  population: 'both',
  isDemoPhase0: true,
  summaryBanner:
    'Chaque heure de retard antibiotique dans la méningite bactérienne aggrave la mortalité. Si un TDM est indiqué avant la PL, réaliser les hémocultures puis injecter IMMÉDIATEMENT dexaméthasone + ATB (et aciclovir si encéphalite) AVANT le scanner. Praxis est une aide au raisonnement : la décision clinique et la prescription reviennent EXCLUSIVEMENT au médecin.',
  quickToolIds: ['calc-gcs'],
  blocks: [
    {
      id: 'men-1-h1',
      number: 1,
      title: 'Check-list des 60 premières minutes',
      subtitle: 'Ne JAMAIS retarder la 1re dose d’antibiotique pour un TDM ou une PL difficile',
      tone: 'danger',
      checklist: [
        {
          id: 'men-c1',
          category: 'Hémocultures',
          label: 'Prélever 2 paires d’hémocultures en urgence (ne pas attendre la PL si TDM nécessaire ou difficulté technique)',
          required: true,
        },
        {
          id: 'men-c2',
          category: 'Dexaméthasone',
          label: 'Dexaméthasone 10 mg IV (0,15 mg/kg chez l’enfant) AVANT ou EN MÊME TEMPS que la 1re dose d’ATB (10–20 min avant idéalement)',
          note: 'Ne plus débuter après > 4 h d’antibiothérapie ; à poursuivre 4 jours si pneumocoque confirmé/suspecté',
          required: true,
        },
        {
          id: 'men-c3',
          category: 'C3G IV',
          label: 'Céfotaxime (300 mg/kg/j) ou Ceftriaxone (100 mg/kg/j, soit 2 g × 2/j chez l’adulte) IV dose méningée',
          required: true,
        },
        {
          id: 'men-c4',
          category: 'Listeria',
          label: 'Ajouter Amoxicilline IV (200 mg/kg/j, soit 2 g × 6/j) si : > 50 ans, grossesse, immunodépression, alcoolisme chronique ou atteinte rhombencéphalique',
          required: true,
        },
        {
          id: 'men-c5',
          category: 'Encéphalite',
          label: 'Si trouble de conscience, confusion, déficit focal ou convulsion : Aciclovir IV 10 mg/kg/8 h (hydratation IV associée) SANS attendre la PCR HSV',
          required: true,
        },
        {
          id: 'men-c6',
          category: 'Isolement',
          label: 'Isolement gouttelettes immédiat dès suspicion de méningocoque (jusqu’à 24 h d’ATB efficace)',
          required: true,
        },
      ],
    },
    {
      id: 'men-2-ct-before-lp',
      number: 2,
      title: 'Indications STRICTES du TDM cérébral avant la PL',
      subtitle: 'Hors ces critères, le TDM avant PL est inutile et retarde dangereusement la ponction lombaire',
      tone: 'info',
      nodes: [
        {
          id: 'men-ct-indications',
          title: 'Quand faire un TDM cérébral avant la PL ? (SPILF / ESCMID)',
          severity: 'warning',
          details: [
            'Déficit neurologique focal (moteur, sensitif, paires crâniennes récent).',
            'Troubles de vigilance sévères : GCS ≤ 11 (ou dégradation rapide du GCS).',
            'Crises épileptiques récentes ou en cours.',
            'Signes d’engagement cérébral (mydriase, décérébration, bradycardie + HTA = Cushing).',
            'Immunodépression sévère connue (VIH non contrôlé, greffe, chimiothérapie, immunosuppresseurs lourds).',
            'ATCD de lésion intracrânienne évolutive (tumeur, abcès, hydrocéphalie).',
          ],
          linkToId: 'interp-imaging',
        },
        {
          id: 'men-ct-rule',
          title: 'Séquence obligatoire si TDM indiqué',
          severity: 'critical',
          details: [
            '1) Hémocultures → 2) Dexaméthasone + ATB (± Aciclovir) IMMÉDIATEMENT → 3) TDM cérébral → 4) PL dès exclusion d’effet de masse.',
            'La culture du LCR peut se négativer en quelques heures, mais les PCR multiplex et les hémocultures + la cellularité/biochimie restent très contributives.',
          ],
        },
        {
          id: 'men-lp-ci',
          title: 'Autres contre-indications à la PL immédiate',
          severity: 'warning',
          details: [
            'Instabilité hémodynamique ou détresse respiratoire non stabilisée (choc septique / purpura fulminans).',
            'Troubles graves de l’hémostase (plaquettes < 50 G/L, TP < 50 %, anticoagulation curative non réversée) ou infection cutanée au point de ponction.',
          ],
        },
      ],
    },
    {
      id: 'men-3-csf',
      number: 3,
      title: 'Interprétation du LCR (ne pas oublier la glycémie !)',
      subtitle: 'Toujours prélever une glycémie capillaire/veineuse contemporaine de la PL',
      tone: 'default',
      nodes: [
        {
          id: 'men-csf-bact',
          title: 'Profil bactérien classique (Pneumocoque, Méningocoque)',
          severity: 'critical',
          details: [
            'Aspect trouble / purulent.',
            'Cellularité élevée (> 500–1 000 éléments/mm³), prédominance PNN (> 50–80 %).',
            'Hyperprotéinorachie marquée (> 1 g/L, souvent > 2 g/L).',
            'Hypoglycorachie : rapport glycorachie / glycémie < 0,4 (ou < 0,5).',
            'Lactatorachie élevée (> 3,2–3,5 mmol/L : bon argument en faveur d’une origine bactérienne).',
          ],
        },
        {
          id: 'men-csf-viral',
          title: 'Profil viral / encéphalite (Entérovirus, HSV, VZV)',
          severity: 'info',
          details: [
            'Aspect clair, lymphocytaire (attention : possible prédominance PNN dans les 24 premières heures !).',
            'Protéinorachie modérément élevée (0,5–1 g/L).',
            'Glycorachie normale (rapport ≥ 0,5–0,6) et lactatorachie basse (< 2,5–3 mmol/L).',
            'Dans l’encéphalite à HSV, la PCR initiale peut être faussement négative dans les 24–72 premières heures : si forte suspicion, maintenir l’aciclovir et recontrôler la PL.',
          ],
        },
        {
          id: 'men-csf-panache',
          title: 'Profil panaché / hypoglycorachique subaigu (Listeria, BK, champignons)',
          severity: 'warning',
          details: [
            'Formule mixte ou lymphocytaire avec hypoglycorachie et hyperprotéinorachie.',
            'Penser à Listeria monocytogenes (âge, grossesse, immunodépression), tuberculose méningée (contexte, subaigu, hyponatrémie), cryptococcose (VIH/immunodéprimé).',
          ],
        },
        {
          id: 'men-csf-pcr',
          title: 'Examens à demander sur le LCR',
          severity: 'neutral',
          details: [
            'Cytologie, protéinorachie, glycorachie (+ glycémie), lactatorachie.',
            'Examen direct (Gram), culture standard, PCR multiplex (méningite/encéphalite) et PCR HSV-1/2 + VZV si encéphalite.',
            'Antigène soluble pneumocoque (si direct négatif / ATB préalable) ; encre de Chine / Ag cryptocoque si immunodépression.',
          ],
        },
      ],
    },
    {
      id: 'men-4-abx',
      number: 4,
      title: 'Antibiothérapie probabiliste & ajustée (adulte)',
      subtitle: 'Doses méningées élevées et réévaluation systématique sur Gram / PCR / culture',
      tone: 'action',
      nodes: [
        {
          id: 'men-abx-prob',
          title: 'Traitement probabiliste initial',
          severity: 'info',
          details: [
            'Standard : Céfotaxime (300 mg/kg/j en perfusions discontinues ou continue) ou Ceftriaxone (100 mg/kg/j en 2 injections).',
            'Facteur de risque Listeria (> 50 ans, grossesse, immunodépression, alcool) : + Amoxicilline 200 mg/kg/j IV.',
            'Méningite nosocomiale / post-neurochirurgie / valve : Céféprime ou Méropénème + Vancomycine (ou Linézolide) après avis infectio/neurochir.',
            'Allergie grave aux β-lactamines (anaphylaxie) : discuter Méropénème (faible réactivité croisée avec pénicillines) ou Vancomycine + Rifampicine/Lévofloxacine selon avis infectiologue.',
          ],
        },
        {
          id: 'men-abx-targeted',
          title: 'Durées & désescalade après documentation',
          severity: 'neutral',
          details: [
            'Neisseria meningitidis : 5–7 j (relais amoxicilline si sensible).',
            'Streptococcus pneumoniae : 10–14 j (poursuivre dexaméthasone 4 j).',
            'Listeria monocytogenes : 21 j d’amoxicilline (+ gentamicine 3–5 j en phase initiale).',
            'Encéphalite HSV : aciclovir IV 14–21 j (surveillance créatinine / hydratation).',
            'Arrêter la dexaméthasone dès que le pneumocoque est écarté (ex. méningocoque ou viral).',
          ],
        },
      ],
    },
    {
      id: 'men-5-purpura',
      number: 5,
      title: 'Purpura fulminans & antibioprophylaxie des contacts',
      subtitle: 'Urgence absolue — antibiothérapie AVANT tout transport ou prélèvement',
      tone: 'danger',
      nodes: [
        {
          id: 'men-pf-rule',
          title: 'Purpura fulminans : signe d’appel & action immédiate',
          severity: 'critical',
          details: [
            'Fièvre + purpura comportant au moins 1 élément nécrotique ou ecchymotique ≥ 3 mm, ou extension rapide.',
            'Injecter IMMÉDIATEMENT Ceftriaxone IV/IM (adulte 1–2 g ; enfant 50–100 mg/kg) sans attendre d’hémoculture ni de PL.',
            'Remplissage cristalloïde, transfert réanimation / SMUR, surveillance hémostase/CIVD.',
          ],
          linkToId: 'sheet-thrombocytopenia-purpura',
        },
        {
          id: 'men-prophylaxis',
          title: 'Déclaration obligatoire & contacts (méningocoque)',
          severity: 'warning',
          details: [
            'Signalement sans délai à l’ARS.',
            'Antibioprophylaxie des contacts proches (exposition ≤ 10 j, face-à-face < 1 m > 1 h ou geste d’intubation non protégé) : Rifampicine (ou Ceftriaxone dose unique si grossesse/CI, ou Ciprofloxacine adulte dose unique).',
            'Vaccination ciblée des contacts si sérogroupe évitable.',
          ],
        },
      ],
    },
    {
      id: 'men-6-complications',
      number: 6,
      title: 'Complications à anticiper (HTIC, crises, SIADH, choc)',
      tone: 'default',
      nodes: [
        {
          id: 'men-comp-list',
          title: 'Surveillance rapprochée des 48 premières heures',
          severity: 'warning',
          details: [
            'HTIC / œdème cérébral : tête surélevée à 30°, normocapnie, osmothérapie si dégradation aiguë, discuter IOT si GCS ≤ 8.',
            'Convulsions : benzodiazépines IV puis antiépileptique de fond ; pas de prophylaxie systématique sans crise.',
            'Hyponatrémie / SIADH : fréquent, surveiller natrémie ; ne pas provoquer de restriction hydrique brutale en phase de choc.',
            'Choc septique : vasopresseurs précoces et optimisation volémique prudente.',
          ],
          linkToId: 'sheet-shock',
        },
      ],
    },
    {
      id: 'men-7-myths',
      number: 7,
      title: '5 mythes démontés (méningites & encéphalites)',
      tone: 'info',
      nodes: [
        { id: 'men-m1', title: '« Faire le TDM avant les ATB pour ne pas fausser la PL »', severity: 'critical', summary: 'FAUX — chaque heure de retard majore la mortalité. Hémocultures + dexaméthasone + ATB AVANT le TDM.' },
        { id: 'men-m2', title: '« Pas de raideur de nuque = pas de méningite »', severity: 'warning', summary: 'FAUX — la triade classique (fièvre + raideur + confusion) est absente chez plus de la moitié des patients, surtout âgés ou immunodéprimés.' },
        { id: 'men-m3', title: '« Un LCR à prédominance PNN exclut une origine virale »', severity: 'warning', summary: 'FAUX — une méningite virale précoce (< 24 h) peut être initialement neutrophilique.' },
        { id: 'men-m4', title: '« Une PCR HSV négative à H12 écarte une encéphalite herpétique »', severity: 'critical', summary: 'FAUX — faux négatifs précoces possibles. Si clinique/IRM évocatrices, poursuivre l’aciclovir et recontrôler.' },
        { id: 'men-m5', title: '« Il faut couvrir Listeria chez tout le monde »', severity: 'info', summary: 'NON — uniquement si facteur de risque (> 50 ans, grossesse, immunodépression, alcoolisme chronique, rhombencéphalite).' },
      ],
    },
    {
      id: 'men-8-peds',
      number: 8,
      title: 'Spécificités pédiatriques',
      subtitle: 'Présentation fruste chez le nourrisson : seuil d’intervention très bas',
      tone: 'pediatric',
      population: 'pediatric',
      nodes: [
        {
          id: 'men-p1',
          title: 'Signes d’appel & posologies pédiatriques',
          severity: 'critical',
          details: [
            'Nourrisson < 3 mois : fièvre isolée, hypotonie, cri aigu/geignement, fontanelle bombée (signe tardif), refus de tétée, teint gris.',
            'Céfotaxime 300 mg/kg/j (en 4 prises) ou Ceftriaxone 100 mg/kg/j (à éviter chez le nouveau-né ictérique / calcium IV).',
            'Chez le nouveau-né (< 1 mois) : associer systématiquement Amoxicilline (Listeria, Strep B) + Céfotaxime (ou Gentamicine selon protocole néonatal).',
            'Dexaméthasone 0,15 mg/kg/6 h chez le nourrisson/enfant > 1–3 mois dès suspicion bactérienne.',
          ],
        },
      ],
    },
  ],
  sources: [
    {
      title: 'Prise en charge des méningites bactériennes aiguës communautaires (actualisation)',
      organizationOrJournal: 'SPILF (Société de Pathologie Infectieuse de Langue Française)',
      publicationYear: 2017,
      evidenceType: 'recommandation',
    },
    {
      title: 'ESCMID Guideline: Diagnosis and Treatment of Acute Bacterial Meningitis',
      organizationOrJournal: 'Clinical Microbiology and Infection (ESCMID)',
      publicationYear: 2016,
      evidenceType: 'recommandation',
    },
    {
      title: 'Meningitis & Encephalitis',
      organizationOrJournal: 'IBCC — EMCrit (Dr Josh Farkas)',
      publicationYear: 2024,
      evidenceType: 'revue',
    },
  ],
  lastVerifiedAt: '2026-12-29',
};

export const SHEET_PNEUMONIA_CAP_HAP: SheetBrick = {
  id: 'sheet-pneumonia-cap-hap',
  type: 'situation',
  module: 'points-d-appel',
  title: 'Pneumonies (PAC, inhalation & PAVM / nosocomiales)',
  shortTitle: 'Pneumonies (PAC / PAVM)',
  subtitle:
    'Gravité (CRB-65 / SpO₂ / sepsis), PAC ambulatoire vs sévère (hydrocortisone CAPE COD), inhalation sans anti-anaérobie systématique, PAVM & durées courtes (PTC)',
  keywords: [
    'pneumonie',
    'pac',
    'pneumopathie',
    'cap',
    'hap',
    'pavm',
    'vap',
    'inhalation',
    'legionelle',
    'pneumocoque',
    'mycoplasme',
    'cape cod',
    'hydrocortisone',
    'ptc',
    'amoxicilline',
    'macrolide',
    'crb-65',
    'curb-65',
    'pseudomonas',
    'sarm',
    'ibcc',
    'spilf',
  ],
  specialties: ['infectio', 'pneumo', 'rea-anesth', 'general'],
  contexts: ['urgences', 'ambulatoire', 'rea-bloc', 'pediatrie'],
  population: 'both',
  isDemoPhase0: true,
  summaryBanner:
    'Stratifier immédiatement la gravité (CRB-65, SpO₂, lactates, signes de choc). Amoxicilline reste la référence de 1re ligne en PAC non grave à pneumocoque. En PAC sévère admise en réanimation : C3G + macrolide + hydrocortisone (CAPE COD, NEJM 2023). Durées courtes (3 à 5 j) dès stabilité clinique (PTC, Lancet 2021).',
  quickToolIds: ['calc-crb65', 'calc-pf-ratio'],
  blocks: [
    {
      id: 'pneu-1-severity',
      number: 1,
      title: 'Check-list initiale & stratification de gravité',
      subtitle: 'Ne jamais se fier uniquement au score CRB-65 chez le sujet jeune hypoxémique',
      tone: 'action',
      checklist: [
        {
          id: 'pneu-c1',
          category: 'Gravité',
          label: 'Calculer CRB-65 / CURB-65 + mesurer SpO₂, FR, TA, fréquence cardiaque, conscience et température',
          required: true,
        },
        {
          id: 'pneu-c2',
          category: 'Imagerie',
          label: 'Radiographie thoracique (ou échographie pulmonaire au lit) pour confirmer un infiltrat et dépister un épanchement pleural / abcès',
          required: true,
        },
        {
          id: 'pneu-c3',
          category: 'Microbio',
          label: 'Si hospitalisation : 2 hémocultures + antigénuries urinaires (pneumocoque ± légionelle si sévère/voyage/épidémie/échec β-lactamine) + ECBC si productif de bonne qualité',
          required: false,
        },
        {
          id: 'pneu-c4',
          category: 'Virus',
          label: 'En saison épidémique : PCR grippe / SARS-CoV-2 / VRS (impact sur isolement, antiviral et désescalade ATB)',
          required: false,
        },
      ],
    },
    {
      id: 'pneu-2-cap-mild',
      number: 2,
      title: 'PAC ambulatoire & hospitalisée non grave',
      subtitle: 'Choix ciblé sur le pneumocoque et les bactéries atypiques selon le terrain',
      tone: 'info',
      nodes: [
        {
          id: 'pneu-amb',
          title: 'PAC ambulatoire',
          severity: 'info',
          details: [
            'Sujet jeune sans comorbidité : Amoxicilline 1 g × 3/j PO (suspicion pneumocoque).',
            'Suspicion forte d’atypique (Mycoplasma, début progressif, contexte épidémique) : macrolide (azithromycine ou clarithromycine).',
            'Comorbidités / sujet âgé : Amoxicilline-acide clavulanique (ou C3G/FQAP selon allergie/intolérance).',
            'Éviter les fluoroquinolones en 1re intention (écologie, effets indésirables tendineux/aortiques/nerveux).',
          ],
        },
        {
          id: 'pneu-hosp',
          title: 'PAC hospitalisée en médecine (non réanimation)',
          severity: 'info',
          details: [
            'Amoxicilline-clavulanique (ou C3G IV/IM) ± macrolide selon terrain/gravité.',
            'Antigénurie légionelle positive → macrolide ou lévofloxacine (14 j).',
            'Réévaluation obligatoire à 48–72 h : désescalade, relais PO et évaluation de la durée.',
          ],
        },
      ],
    },
    {
      id: 'pneu-3-cap-severe',
      number: 3,
      title: 'PAC sévère en réanimation (CAPE COD)',
      subtitle: 'Bithérapie initiale + corticothérapie précoce si hypoxémie sévère / choc',
      tone: 'danger',
      nodes: [
        {
          id: 'pneu-icu-abx',
          title: 'Antibiothérapie probabiliste de réanimation',
          severity: 'critical',
          details: [
            'C3G IV (Céfotaxime ou Ceftriaxone) + Macrolide (Spiramycine/Azithromycine IV) — ou FQAP (Lévofloxacine) si allergie ou forte suspicion légionelle.',
            'Les macrolides apportent un bénéfice immunomodulateur en plus de la couverture des atypiques.',
            'Facteur de risque Pseudomonas (DDB, BPCO sévère multi-antibiothérapies, mucoviscidose, neutropénie) : β-lactamine anti-pyocyanique (Pip-Tazo / Céfépime / Méropénème) + 2e agent.',
          ],
        },
        {
          id: 'pneu-cape-cod',
          title: 'Hydrocortisone précoce — essai CAPE COD (NEJM 2023)',
          severity: 'warning',
          details: [
            'Chez les adultes en réanimation pour PAC sévère (sans choc septique initial, sans grippe documentée et hors immunodépression sévère) : Hydrocortisone 200 mg/j IVSE puis décroissance.',
            'Réduction significative de la mortalité à J28 (6,2 % vs 11,9 %) et du recours à l’intubation / vasopresseurs.',
            'Surveillance glycémique (insuline si nécessaire). Ne pas utiliser dans la grippe sévère (surmortalité associée aux corticoïdes).',
          ],
        },
      ],
    },
    {
      id: 'pneu-4-aspiration',
      number: 4,
      title: 'Pneumopathie d’inhalation : chimique vs infectieuse',
      subtitle: 'Le mythe de l’anti-anaérobie systématique est dépassé',
      tone: 'default',
      nodes: [
        {
          id: 'pneu-asp-chem',
          title: 'Pneumonite chimique (syndrome de Mendelson)',
          severity: 'info',
          details: [
            'Début brutal après vomissement/fausse route (trouble de conscience, ACR, intoxication).',
            'Fièvre modérée et infiltrat qui régresse souvent en 24–48 h → surveillance et oxygénothérapie, pas d’ATB systématique d’emblée.',
            'Débuter des ATB uniquement si détérioration secondaire à 48 h, choc septique ou obstruction/abcès.',
          ],
        },
        {
          id: 'pneu-asp-anaerobes',
          title: 'Quand couvrir les anaérobies ?',
          severity: 'warning',
          details: [
            'En règle générale, Ceftriaxone ou Amoxicilline suffisent si PAC d’inhalation non compliquée.',
            'Ne rajouter de couverture anti-anaérobie (ex. Amoxicilline-clavulanique ou Métronidazole) qu’en cas d’abcès pulmonaire, d’empyème ou d’haleine fétide / hygiène buccodentaire catastrophique.',
          ],
        },
      ],
    },
    {
      id: 'pneu-5-hap-vap',
      number: 5,
      title: 'Pneumonies nosocomiales (PNS) & acquises sous ventilation (PAVM)',
      tone: 'default',
      nodes: [
        {
          id: 'pneu-hap-risk',
          title: 'Stratification selon le risque de BMR',
          severity: 'warning',
          details: [
            'Précoce (< 5 j d’hospitalisation, sans ATB récente ni choc) : flore communautaire → C3G ou Amox-clav.',
            'Tardive (≥ 5 j) ou choc septique ou ATB récente : risque Pseudomonas / Enterobacterales BLSE → Pip-Tazo, Céfépime ou Méropénème ± Amikacine si choc.',
            'Facteur de risque SARM (portage connu, choc septique, antibiothérapie préalable, prévalence locale élevée) : ajouter Vancomycine ou Linézolide (arrêt rapide si culture/ECBC négatif à SARM).',
            'Réaliser un prélèvement distal protégé (PDP / aspiration endotrachéale / LBA) AVANT les ATB si possible, puis désescalader impérativement à 48–72 h.',
          ],
        },
      ],
    },
    {
      id: 'pneu-6-duration',
      number: 6,
      title: 'Durées courtes EBM (« Shorter is Better »)',
      subtitle: 'Ne plus prescrire 10–14 jours par automatisme',
      tone: 'action',
      nodes: [
        {
          id: 'pneu-ptc',
          title: 'Durées recommandées selon la réponse clinique',
          severity: 'info',
          details: [
            'PAC non sévère stable cliniquement à J3 (apyrexie ≥ 24 h, FR < 24, FC < 100, SpO₂ > 90 %, TA stable) : 3 jours suffisants (essai PTC, Lancet 2021).',
            'PAC modérée à sévère (ou absence de stabilité précoce) : 5 jours (7 j si évolution lente).',
            'PAVM / PNS documentée : 7 jours (y compris Pseudomonas sans abcès/empyème).',
            'Exception : abcès pulmonaire, empyème pleural, légionellose sévère (14 j), S. aureus bactériémique.',
          ],
        },
      ],
    },
    {
      id: 'pneu-7-myths',
      number: 7,
      title: '5 mythes démontés (pneumonies)',
      tone: 'info',
      nodes: [
        { id: 'pneu-m1', title: '« Toute inhalation nécessite du métronidazole / pip-tazo »', severity: 'warning', summary: 'FAUX — les anaérobies ne justifient pas une couverture systématique sans abcès, empyème ou nécrose.' },
        { id: 'pneu-m2', title: '« Une RTx normale élimine une pneumonie »', severity: 'info', summary: 'FAUX — la RTx a une sensibilité limitée (déshydratation, stade précoce, obésité, lit de réa). L’échographie pulmonaire est souvent plus sensible.' },
        { id: 'pneu-m3', title: '« Il faut refaire une RTx à J7 pour prouver la guérison »', severity: 'info', summary: 'FAUX — la normalisation radiologique prend 4 à 6 semaines ; contrôle uniquement si > 50 ans / fumeur / doute néoplasique ou non-réponse.' },
        { id: 'pneu-m4', title: '« Il faut couvrir SARM dans toute PAVM »', severity: 'warning', summary: 'FAUX — dépend des facteurs de risque et de l’écologie locale ; arrêt impératif dès négativité.' },
        { id: 'pneu-m5', title: '« Une PCT basse permet de ne pas traiter un choc septique respiratoire »', severity: 'critical', summary: 'FAUX — on ne retarde JAMAIS une ATB chez un patient instable sur une PCT.' },
      ],
    },
    {
      id: 'pneu-8-peds',
      number: 8,
      title: 'Spécificités pédiatriques',
      subtitle: 'Tachypnée = signe cardinal ; amoxicilline en 1re ligne',
      tone: 'pediatric',
      population: 'pediatric',
      nodes: [
        {
          id: 'pneu-p1',
          title: 'PAC de l’enfant (> 3 mois)',
          severity: 'info',
          details: [
            'Signes de gravité : tirage intense, geignement expiratoire, cyanose / SpO₂ < 92 %, refus alimentaire, âge < 6 mois.',
            '1re ligne (< 3 ans, suspect pneumocoque) : Amoxicilline 80–100 mg/kg/j en 3 prises (5 j suffisants si non grave).',
            'Enfant > 3 ans avec tableau progressif / atypique (Mycoplasma pneumoniae) : macrolide (azithromycine ou clarithromycine).',
            'Éviter la RTx systématique si PAC ambulatoire typique non compliquée (radiographie si doute, hypoxémie ou non-réponse).',
          ],
        },
      ],
    },
  ],
  sources: [
    {
      title: 'Hydrocortisone in Severe Community-Acquired Pneumonia (CAPE COD)',
      organizationOrJournal: 'New England Journal of Medicine (Dequin PF et al.)',
      publicationYear: 2023,
      evidenceType: 'essai-randomise',
    },
    {
      title: 'Discontinuing β-lactam treatment after 3 days for patients with CAP in non-critical care wards (PTC)',
      organizationOrJournal: 'The Lancet (Dinh A et al.)',
      publicationYear: 2021,
      evidenceType: 'essai-randomise',
    },
    {
      title: 'Community-Acquired Pneumonia & Hospital-Acquired Pneumonia',
      organizationOrJournal: 'IBCC — EMCrit (Dr Josh Farkas)',
      publicationYear: 2024,
      evidenceType: 'revue',
    },
  ],
  lastVerifiedAt: '2026-12-29',
};

export const SHEET_NECROTIZING_SSTI: SheetBrick = {
  id: 'sheet-necrotizing-ssti',
  type: 'situation',
  module: 'points-d-appel',
  title: 'DHBN / Fasciite nécrosante & Érysipèle (DHB)',
  shortTitle: 'DHBN / Érysipèle',
  subtitle:
    'Différencier dermo-hypodermite bactérienne non nécrosante (DHB) vs urgence chirurgicale (DHBN / fasciite), antibiothérapie anti-toxinique, zéro AINS & pédiatrie (varicelle)',
  keywords: [
    'fasciite',
    'fasciite necrosante',
    'dhbn',
    'dhb',
    'erysipele',
    'cellulite',
    'ssti',
    'fournier',
    'gangrene',
    'clindamycine',
    'linezolide',
    'ains',
    'varicelle',
    'streptocoque',
    'lrinec',
    'abces',
    'morsure',
    'choc toxique',
    'ibcc',
    'spilf',
    'sfd',
  ],
  specialties: ['infectio', 'dermato-chir', 'rea-anesth', 'general'],
  contexts: ['urgences', 'ambulatoire', 'rea-bloc', 'pediatrie'],
  population: 'both',
  isDemoPhase0: true,
  summaryBanner:
    'Toute douleur disproportionnée à l’aspect cutané, hypoesthésie, bulles hémorragiques, nécrose, extension rapide ou choc septique impose d’appeler le CHIRURGIEN immédiatement pour exploration / débridement. Ne JAMAIS retarder le bloc pour une imagerie ou un score LRINEC bas. Dans l’érysipèle simple : Amoxicilline 7 j et ZÉRO AINS.',
  blocks: [
    {
      id: 'ssti-1-diff',
      number: 1,
      title: 'Check-list : DHB simple (érysipèle) vs DHBN / Fasciite nécrosante',
      subtitle: 'Un score LRINEC < 6 n’élimine JAMAIS une fasciite nécrosante',
      tone: 'danger',
      checklist: [
        {
          id: 'ssti-c1',
          category: 'Red flags',
          label: 'Rechercher les signes de nécrose profonde : douleur DISPROPORTIONNÉE à l’examen, bulles hémorragiques, taches cyaniques/lividité, anesthésie cutanée locale, nécrose, crépitation sous-cutanée',
          required: true,
        },
        {
          id: 'ssti-c2',
          category: 'Général',
          label: 'Évaluer les signes systémiques : tachycardie, hypotension, marbrures, confusion, hyperlactatémie, IRA, thrombopénie',
          required: true,
        },
        {
          id: 'ssti-c3',
          category: 'Traçage',
          label: 'Tracer IMMÉDIATEMENT les contours de l’érythème au feutre avec l’heure exacte pour objectiver l’évolution (une extension rapide en 1–2 h est très alarmante)',
          required: true,
        },
        {
          id: 'ssti-c4',
          category: 'AINS',
          label: 'Arrêter immédiatement tout AINS en cours et proscrire leur prescription (masque les signes et aggrave la DHBN)',
          required: true,
        },
      ],
    },
    {
      id: 'ssti-2-surgery',
      number: 2,
      title: 'DHBN : urgence chirurgicale absolue (le temps = tissu)',
      subtitle: 'Le seul traitement curatif de la nécrose est le débridement précoce',
      tone: 'danger',
      nodes: [
        {
          id: 'ssti-surg-rule',
          title: 'Contrôle chirurgical du foyer SANS délai',
          severity: 'critical',
          details: [
            'Appel direct du chirurgien (orthopédique / viscéral / urologue selon site) ET de l’anesthésiste dès la forte suspicion clinique.',
            'L’imagerie (TDM/IRM) ne doit JAMAIS retarder le bloc si la clinique est évocatrice ou si le patient est instable.',
            'Prélèvements per-opératoires profonds (tissus/liquides) + 2 paires d’hémocultures pour documenter la flore (monomicrobienne type S. pyogenes vs polymicrobienne).',
            'Reprise chirurgicale programmée ("second look") à 24–48 h systématique pour vérifier l’absence d’extension.',
          ],
          linkToId: 'interp-imaging',
        },
      ],
    },
    {
      id: 'ssti-3-abx-dhbn',
      number: 3,
      title: 'Antibiothérapie probabiliste de la DHBN / Fasciite',
      subtitle: 'Large spectre + effet anti-toxinique obligatoire',
      tone: 'action',
      nodes: [
        {
          id: 'ssti-abx-combo',
          title: 'Trithérapie initiale IV (doses maximales de charge)',
          severity: 'critical',
          details: [
            '1) β-lactamine large spectre : Pipéracilline-Tazobactam ou Méropénème (couvre BGN, Pseudomonas, anaérobies, streptocoques).',
            '2) Anti-SARM : Vancomycine ou Linézolide (ou Daptomycine).',
            '3) Anti-toxinique : Clindamycine IV (600–900 mg/8 h) — inhibe la synthèse ribosomale des toxines (effet Eagle sur S. pyogenes). Note : le Linézolide possède lui aussi un effet anti-toxinique permettant parfois une bithérapie (β-lactamine + Linézolide).',
            'Choc toxique streptococcique : discuter immunoglobulines IV (IgIV) en adjuvant (consensus/réa).',
          ],
        },
      ],
    },
    {
      id: 'ssti-4-erysipelas',
      number: 4,
      title: 'DHB non nécrosante (érysipèle) — prise en charge simple',
      subtitle: 'Règles HAS / SFD / SPILF',
      tone: 'info',
      nodes: [
        {
          id: 'ssti-ery-tx',
          title: 'Traitement ambulatoire ou hospitalier',
          severity: 'info',
          details: [
            '1re intention : Amoxicilline 50 mg/kg/j (1 g × 3/j adulte, max 6 g/j) pendant 7 jours (prolongation inutile).',
            'Allergie pénicilline : Clindamycine ou Pristinamycine (7 j).',
            'Hospitalisation si : signes généraux, extension rapide, comorbidités lourdes, contexte social précaire, obésité morbide ou absence d’amélioration à 48–72 h.',
            'Rechercher et traiter la porte d’entrée (intertrigo inter-orteils, plaie, ulcère) et vérifier la vaccination antitétanique si plaie.',
            'Ne pas prescrire d’anticoagulation préventive systématique uniquement pour l’érysipèle (évaluer le risque thromboembolique global).',
            'Échographie cutanée au lit uniquement en cas de doute sur une collection abcédée sous-jacente — on n’incise JAMAIS un érysipèle simple (DHB non nécrosante).',
          ],
        },
      ],
    },
    {
      id: 'ssti-5-special',
      number: 5,
      title: 'Abcès, morsures & gangrène de Fournier',
      tone: 'default',
      nodes: [
        {
          id: 'ssti-abscess',
          title: 'Abcès cutané non compliqué',
          severity: 'info',
          details: [
            'Le traitement principal est l’INCISION + DRAINAGE.',
            'Antibiothérapie non systématique si patient immunocompétent, apyrétique et abcès bien drainé sans DHB périphérique étendue.',
          ],
          linkToId: 'sheet-geste-abces',
        },
        {
          id: 'ssti-bites',
          title: 'Morsures animales / humaines',
          severity: 'warning',
          details: [
            'Lavage abondant + parage + vérification tétanos + évaluation risque rage.',
            'Antibioprophylaxie (mains, visage, morsure profonde, chat, immunodépression) : Amoxicilline-acide clavulanique.',
          ],
        },
        {
          id: 'ssti-fournier',
          title: 'Gangrène de Fournier (périnée / organes génitaux)',
          severity: 'critical',
          details: [
            'DHBN périnéale à très haute mortalité (souvent diabète, alcool, iSGLT2 rare mais à rechercher).',
            'Douleur périnéale intense + œdème/induration/nécrose : débridement urgent + trithérapie large spectre.',
          ],
        },
      ],
    },
    {
      id: 'ssti-6-resus',
      number: 6,
      title: 'Réanimation du choc septique cutané',
      tone: 'default',
      nodes: [
        {
          id: 'ssti-resus-details',
          title: 'Priorités hémodynamiques & métaboliques',
          severity: 'warning',
          details: [
            'Remplissage cristalloïde balancé guidé par la réponse clinique, noradrénaline précoce si PAM < 65 mmHg.',
            'Surveillance diurèse, lactates, fonction rénale (rhabdomyolyse possible), calcémie (saponification des graisses en DHBN).',
            'Analgésie multimodale adaptée (morphiniques titrés si douleur sévère).',
          ],
          linkToId: 'sheet-shock',
        },
      ],
    },
    {
      id: 'ssti-7-myths',
      number: 7,
      title: '5 mythes démontés (DHB & DHBN)',
      tone: 'info',
      nodes: [
        { id: 'ssti-m1', title: '« Un score LRINEC bas élimine une fasciite nécrosante »', severity: 'critical', summary: 'FAUX — sensibilité insuffisante. La décision d’opérer est CLINIQUE.' },
        { id: 'ssti-m2', title: '« Absence de crépitation = pas de fasciite »', severity: 'critical', summary: 'FAUX — la crépitation sous-cutanée est un signe tardif et souvent absent (surtout dans S. pyogenes).' },
        { id: 'ssti-m3', title: '« On peut donner des AINS pour calmer la douleur d’un érysipèle »', severity: 'critical', summary: 'CONTRE-INDIQUÉ — risque majeur d’aggravation vers une DHBN / choc toxique.' },
        { id: 'ssti-m4', title: '« Une DHB bilatérale des deux jambes = érysipèle bilatéral »', severity: 'info', summary: 'TRÈS RARE — penser d’abord à la dermite de stase, eczéma, lymphœdème ou insuffisance veineuse.' },
        { id: 'ssti-m5', title: '« Un érysipèle doit être traité 14 jours »', severity: 'info', summary: 'FAUX — 7 jours d’amoxicilline suffisent selon SFD / SPILF.' },
      ],
    },
    {
      id: 'ssti-8-peds',
      number: 8,
      title: 'Spécificités pédiatriques (alerte varicelle + AINS !)',
      subtitle: 'La surinfection sévère de varicelle est une cause classique de DHBN de l’enfant',
      tone: 'pediatric',
      population: 'pediatric',
      nodes: [
        {
          id: 'ssti-p1',
          title: 'Varicelle + AINS = danger absolu',
          severity: 'critical',
          details: [
            'L’ibuprofène (et tout AINS) est FORMELLEMENT contre-indiqué en cas de varicelle : risque démontré de DHBN / fasciite nécrosante à streptocoque du groupe A.',
            'Devant une reprise fébrile à J3–J5 de varicelle avec plaque érythémateuse chaude et douloureuse ou altération de l’état général : réévaluation hospitalière urgente.',
            'Traiter la fièvre/douleur de la varicelle par paracétamol seul.',
          ],
        },
      ],
    },
  ],
  sources: [
    {
      title: 'Prise en charge des infections cutanées bactériennes courantes (DHB / DHBN)',
      organizationOrJournal: 'HAS / SFD / SPILF',
      publicationYear: 2019,
      evidenceType: 'recommandation',
    },
    {
      title: 'Necrotizing Soft-Tissue Infections & Cellulitis',
      organizationOrJournal: 'IBCC — EMCrit (Dr Josh Farkas)',
      publicationYear: 2024,
      evidenceType: 'revue',
    },
    {
      title: 'Practice Guidelines for the Diagnosis and Management of Skin and Soft Tissue Infections',
      organizationOrJournal: 'IDSA (Clinical Infectious Diseases)',
      publicationYear: 2014,
      evidenceType: 'recommandation',
    },
  ],
  lastVerifiedAt: '2026-12-29',
};

export const IBCC_SHEETS_PART8: SheetBrick[] = [
  SHEET_MENINGITIS_ENCEPHALITIS,
  SHEET_PNEUMONIA_CAP_HAP,
  SHEET_NECROTIZING_SSTI,
];
