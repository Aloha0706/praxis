import type { SheetBrick } from '../../core/types/knowledge';

/**
 * Fiche EBM complète : Suivi de grossesse (T1–T3), Préconception & Allaitement.
 * Sources : HAS, CNGOF, Calendrier vaccinal 2025/2026, IOM/NAM 2009, CRAT, OMS,
 * essais pivots ASPRE (NEJM 2017), CHAP (NEJM 2022), HAPO (NEJM 2008), Magpie (Lancet 2002).
 *
 * Contenu original de synthèse en français — zéro ECN/EDN, zéro PMID/DOI inventé.
 */

export const SHEET_PREGNANCY_FOLLOW_UP: SheetBrick = {
  id: 'sheet-pregnancy-follow-up',
  type: 'protocole',
  module: 'points-d-appel',
  title: 'Suivi de grossesse (T1–T3), Préconception & Allaitement',
  shortTitle: 'Grossesse & Allaitement',
  subtitle:
    'Préconception, calendrier par trimestres, échographies T1/T2/T3, diabète gestationnel, prise de poids IOM, prééclampsie/éclampsie, vaccins, médicaments CRAT & allaitement',
  keywords: [
    'grossesse',
    'allaitement',
    'preconception',
    'acide folique',
    'folates',
    'trimestre',
    't1',
    't2',
    't3',
    'echographie',
    'lcc',
    'clarte nucale',
    'dpni',
    'trisomie 21',
    'diabete gestationnel',
    'hgpo',
    'hapo',
    'prise de poids',
    'iom',
    'preeclampsie',
    'eclampsie',
    'hellp',
    'mgso4',
    'magpie',
    'aspre',
    'chap',
    'hta gravidique',
    'streptocoque b',
    'rhesus',
    'anti-d',
    'rai',
    'toxoplasmose',
    'rubeole',
    'listeriose',
    'cholestase gravidique',
    'vaccin grossesse',
    'abrysvo',
    'coqueluche',
    'crat',
    'mastite',
    'engorgement',
    'crevasse',
    'ibuprofene allaitement',
  ],
  specialties: ['gyneco-obs', 'general', 'pediatrie'],
  contexts: ['ambulatoire', 'urgences', 'pediatrie'],
  population: 'both',
  isDemoPhase0: true,
  summaryBanner:
    'Préparer dès la préconception (acide folique, relais des tératogènes, vaccins vivants), dater officiellement la grossesse par la LCC à l’écho T1 (11–13+6 SA), dépister DG / prééclampsie / Strep B / Rhésus et protéger l’allaitement sans arrêts abusifs. Praxis est une aide au raisonnement : la décision clinique et la prescription reviennent EXCLUSIVEMENT au médecin.',
  blocks: [
    {
      id: 'preg-1-preconception',
      number: 1,
      title: 'Préconception & Avant la grossesse',
      subtitle: 'Agir avant l’organogenèse (qui débute dès 4 SA)',
      tone: 'action',
      checklist: [
        {
          id: 'preg-c1',
          category: 'Folates',
          label: 'Acide folique 0,4 mg/j dès le projet de grossesse jusqu’à 12 SA (5 mg/j si haut risque : ATCD anomalie fermeture tube neural, antiépileptiques, diabète préexistant)',
          required: true,
        },
        {
          id: 'preg-c2',
          category: 'Médicaments',
          label: 'Revoir TOUTE l’ordonnance avant l’arrêt de contraception : relayer les tératogènes majeurs (valproate, isotrétinoïne, IEC/ARA2, AVK, méthotrexate, statines)',
          required: true,
        },
        {
          id: 'preg-c3',
          category: 'Vaccins',
          label: 'Vérifier et rattraper les vaccins vivants atténués AVANT conception (ROR, varicelle) avec ≥ 1 mois de contraception ensuite',
          required: true,
        },
        {
          id: 'preg-c4',
          category: 'Prévention',
          label: 'Sérologies de base (rubéole, toxoplasmose, VIH, VHB, syphilis ± varicelle), zéro alcool, sevrage tabac/toxiques, équilibre thyroïde & diabète préexistant',
          required: true,
        },
      ],
      nodes: [
        {
          id: 'preg-1-switches',
          title: 'Relais médicamenteux clés en préconception (CRAT / HAS)',
          details: [
            'IEC / ARA2 (néphrotoxicité fœtale, oligoamnios dès T2) → labétalol, nifédipine ou méthyldopa.',
            'AVK (embryopathie warfarine, risque hémorragique) → HBPM à dose adaptée dès projet ou diagnostic immédiat.',
            'Valproate de sodium (contre-indiqué, malformations + troubles neurodéveloppementaux) → avis neurologique / psychiatrique spécialisé.',
            'Isotrétinoïne / rétinoïdes oraux, méthotrexate (délai de wash-out indispensable), statines (arrêt).',
          ],
        },
        {
          id: 'preg-1-disclaimer',
          title: 'Avertissement déontologique',
          severity: 'warning',
          summary:
            'Praxis est un outil d’aide au raisonnement clinique : la décision diagnostique, la vérification des contre-indications individuelles et la prescription appartiennent EXCLUSIVEMENT au médecin.',
        },
      ],
    },
    {
      id: 'preg-2-t1',
      number: 2,
      title: '1er Trimestre (0 – 14 SA) : Datation, Déclaration & Dépistage',
      subtitle: 'Fenêtre critique de l’organogenèse et de la datation officielle',
      nodes: [
        {
          id: 'preg-2-dev',
          title: 'Développement & suivi initial',
          details: [
            'Embryogenèse / organogenèse (cœur battant visible dès ~6 SA en écho endovaginale).',
            'Symptômes fréquents : nausées/vomissements (si perte poids > 5 % ou cétonurie → hyperémèse gravidique), tension mammaire, asthénie.',
            'Déclaration de grossesse avant la fin du 3e mois (avant 14 SA).',
          ],
        },
        {
          id: 'preg-2-labs',
          title: 'Bilan biologique obligatoire du 1er trimestre',
          details: [
            'Groupe sanguin ABO-RhD (2 déterminations) + RAI.',
            'Sérologies : toxoplasmose (répéter MENSUELLEMENT si négative + mesures hygiéno-diététiques), rubéole, syphilis, VIH (proposé), Ag HBs.',
            'ECBU (ou BU mensuelle) : dépister et traiter toute bactériurie asymptomatique.',
            'Glycémie à jeun au T1 SI facteurs de risque de DG (âge ≥ 35 ans, IMC ≥ 25, ATCD DG ou macrosomie, ATCD familial diabète 1er degré) : diagnostic dès ≥ 0,92 g/L (5,1 mmol/L).',
          ],
        },
        {
          id: 'preg-2-echo-t1',
          title: 'Échographie T1 (11 SA – 13 SA + 6)',
          badge: 'Datation officielle',
          severity: 'info',
          details: [
            'Datation OFFICIELLE de la grossesse par la longueur cranio-caudale (LCC) — beaucoup plus fiable que les DDR ou les β-hCG !',
            'Nombre d’embryons et chorionicité (indispensable si grossesse gémellaire !).',
            'Mesure de la clarté nucale + vitalité + morphologie précoce.',
          ],
        },
        {
          id: 'preg-2-t21',
          title: 'Dépistage combiné Trisomie 21 & prévention prééclampsie',
          details: [
            'Dépistage combiné T1 (âge + clarté nucale + marqueurs sériques PAPP-A / β-hCG libre) : risque < 1/1000 → suivi normal ; 1/1000 à 1/51 → DPNI (ADN fœtal libre) ; ≥ 1/50 → proposition directe de prélèvement invasif (biopsie de trophoblaste / amniocentèse).',
            'Aspirine faible dose (100–150 mg/j le soir) initiée AVANT 16 SA (jusqu’à 36 SA) si haut risque de prééclampsie (essai ASPRE, NEJM 2017 : baisse majeure des prééclampsies précoces !).',
          ],
        },
      ],
    },
    {
      id: 'preg-3-t2',
      number: 3,
      title: '2e Trimestre (15 – 28 SA) : Morphologie & Diabète gestationnel',
      subtitle: 'Croissance fœtale active, dépistage du DG et prévention anti-D',
      nodes: [
        {
          id: 'preg-3-dev-consult',
          title: 'Développement & consultations mensuelles',
          details: [
            'Mouvements actifs fœtaux (MAF) perçus vers 18–20 SA (parfois 16 SA chez multipare).',
            'À chaque visite mensuelle : TA, poids, hauteur utérine (HU), bruits du cœur (BDC), bandelette urinaire (protéinurie / glycosurie), symptômes.',
            'Contre-indication FORMELLE des AINS dès 24 SA (fermeture prématurée du canal artériel, insuffisance rénale fœtale / oligoamnios).',
          ],
        },
        {
          id: 'preg-3-echo-t2',
          title: 'Échographie T2 morphologique (20 – 25 SA, idéalement ~22 SA)',
          details: [
            'Examen anatomique complet de tous les organes (cerveau, cœur, rachis, membres, reins, face, paroi abdominale).',
            'Position du placenta, quantité de liquide amniotique, biométrie de croissance, Doppler utérins si contexte à risque.',
          ],
        },
        {
          id: 'preg-3-gd',
          title: 'Diabète gestationnel — HGPO 75 g (24 – 28 SA)',
          badge: 'HAPO / CNGOF',
          severity: 'warning',
          details: [
            'Seuils diagnostiques internationaux (essai HAPO, NEJM 2008 / CNGOF) — 1 seule valeur ≥ seuil suffit : H0 à jeun ≥ 0,92 g/L (5,1 mmol/L) · H1 ≥ 1,80 g/L (10,0 mmol/L) · H2 ≥ 1,53 g/L (8,5 mmol/L).',
            'Prise en charge : autosurveillance glycémique + mesures hygiéno-diététiques ; insuline si objectifs non atteints après 7–10 jours.',
            'Cibles glycémiques : < 0,95 g/L à jeun et < 1,20 g/L à 2 h post-prandial.',
          ],
        },
        {
          id: 'preg-3-m6',
          title: 'Bilan du 6e mois & prévention allo-immunisation RhD',
          details: [
            'NFS (dépistage anémie / thrombopénie), Ag HBs (si non fait au T1), RAI.',
            'Si mère RhD négatif avec fœtus RhD positif (génotypage RHD sur sang maternel dès 11–12 SA) : injection d’immunoglobulines anti-D (300 µg) à 28 SA (et dans les 72 h après tout événement à risque : saignement, trauma abdominal, geste invasif).',
          ],
        },
      ],
    },
    {
      id: 'preg-4-t3',
      number: 4,
      title: '3e Trimestre (29 – 41 SA) : Croissance, Strep B & Préparation',
      subtitle: 'Dernière ligne droite avant l’accouchement',
      nodes: [
        {
          id: 'preg-4-echo-t3',
          title: 'Échographie T3 (30 – 35 SA, idéalement ~32 SA)',
          details: [
            'Croissance fœtale (dépister RCIU / petit poids pour l’âge gestationnel vs macrosomie).',
            'Présentation fœtale (céphalique vs siège → discuter version par manœuvre externe [VME] vers 36–37 SA).',
            'Localisation placentaire définitive (écarter placenta prævia / accreta si cicatrice utérine), quantité de liquide amniotique.',
          ],
        },
        {
          id: 'preg-4-tasks',
          title: 'Examens & actes incontournables du T3',
          details: [
            'Dépistage vaginal du Streptocoque du groupe B (SGB) entre 34 et 38 SA → antibioprophylaxie per-partum (pénicilline G / amoxicilline) si positif.',
            'Consultation d’anesthésie OBLIGATOIRE (32–36 SA) : voies aériennes, hémostase, projet d’analgésie péridurale / césarienne.',
            'Supplémentation en vitamine D (ex. 100 000 UI dose unique au 7e mois selon HAS/CNGOF).',
            'Alerte patiente : diminution brutale des mouvements actifs fœtaux (MAF), perte de liquide, saignements, contractions régulières avant 37 SA → consulter en urgence.',
          ],
        },
      ],
    },
    {
      id: 'preg-5-weight',
      number: 5,
      title: 'Prise de poids recommandée (IOM / NAM 2009)',
      subtitle: 'Basée sur l’IMC pré-gestationnel (grossesse unique)',
      nodes: [
        {
          id: 'preg-5-ranges',
          title: 'Repères de gain pondéral total recommandé',
          children: [
            { id: 'pw-1', title: 'IMC < 18,5 (maigreur) : 12,5 – 18 kg' },
            { id: 'pw-2', title: 'IMC 18,5 – 24,9 (normal) : 11,5 – 16 kg' },
            { id: 'pw-3', title: 'IMC 25 – 29,9 (surpoids) : 7 – 11,5 kg' },
            { id: 'pw-4', title: 'IMC ≥ 30 (obésité) : 5 – 9 kg' },
          ],
        },
        {
          id: 'preg-5-trap',
          title: 'Piège clinique : prise de poids brutale',
          severity: 'warning',
          summary:
            'Un gain de poids rapide (+1 à +2 kg en quelques jours) avec œdèmes du visage / mains doit faire rechercher immédiatement une HTA et une protéinurie (prééclampsie !).',
        },
      ],
    },
    {
      id: 'preg-6-redflags',
      number: 6,
      title: 'Urgences & Complications (« Can’t Miss »)',
      subtitle: 'Reconnaître immédiatement les pathologies engageant le pronostic materno-fœtal',
      tone: 'danger',
      nodes: [
        {
          id: 'preg-6-pe',
          title: 'HTA gravidique, Prééclampsie, Éclampsie & HELLP',
          badge: 'Critique',
          severity: 'critical',
          details: [
            'HTA gravidique : PA ≥ 140/90 mmHg après 20 SA sans protéinurie. Essai CHAP (NEJM 2022) : traiter l’HTA chronique dès ≥ 140/90 mmHg réduit les complications materno-fœtales sans freiner la croissance !',
            'Prééclampsie : HTA ≥ 140/90 + protéinurie (≥ 300 mg/24 h ou rapport P/C ≥ 0,3 g/g) OU atteinte d’organe cible (plaquettes < 100 G/L, créat > 90 µmol/L, ASAT/ALAT > 2N, OAP, signes neuro/visuels) — même SANS protéinurie !',
            'Signes de gravité : céphalées rebelles, phosphènes/acouphènes, barre épigastrique, ROT vifs/polycinétiques, oligurie, PA ≥ 160/110.',
            'Éclampsie (convulsions) / HELLP (Hémolyse, cytolyse hépatique, thrombopénie) : SULFATE DE MAGNÉSIUM (MgSO₄ — essai Magpie, Lancet 2002 : divise par 2 le risque d’éclampsie !) + antihypertenseur IV (labétalol / nicardipine) + extraction obstétricale.',
          ],
          linkToId: 'sheet-cardio-obstetrics',
        },
        {
          id: 'preg-6-other',
          title: 'Autres urgences obstétricales à ne jamais rater',
          details: [
            'Hématome rétroplacentaire (HRP) : douleur abdominale brutale + utérus de bois + métrorragies noirâtres + choc / CIVD / souffrance fœtale.',
            'Cholestase intrahépatique gravidique : prurit palmo-plantaire féroce nocturne (sans lésion cutanée !) → doser acides biliaires totaux à jeun (risque de mort fœtale in utero si élevés).',
            'Fièvre maternelle isolée ≥ 38 °C : hémocultures systématiques (écarter LISTÉRIOSE → amoxicilline !), ECBU, recherche chorioamniotite.',
            'Diminution des mouvements actifs fœtaux (MAF) : enregistrement RCF / écho en urgence.',
          ],
        },
      ],
    },
    {
      id: 'preg-7-vaccines',
      number: 7,
      title: 'Vaccins pendant la grossesse (Calendrier 2025/2026)',
      subtitle: 'Protection passive du nouveau-né par transfert transplacentaire des IgG',
      nodes: [
        {
          id: 'preg-7-list',
          title: 'Vaccins recommandés pendant la grossesse',
          details: [
            'Coqueluche (dTcaP : Boostrixtetra® / Repevax®) : entre 20 et 36 SA, À CHAQUE GROSSESSE (même si vaccinée récemment !).',
            'VRS (Abrysvo®) : entre 32 et 36 SA en saison épidémique (alternative : anticorps Beyfortus® chez le nourrisson à la naissance).',
            'Grippe saisonnière : quel que soit le trimestre.',
            'COVID-19 : recommandé selon la campagne en cours.',
          ],
        },
        {
          id: 'preg-7-ci',
          title: 'Vaccins CONTRE-INDIQUÉS pendant la grossesse',
          severity: 'warning',
          summary:
            'Tous les vaccins vivants atténués sont contre-indiqués : ROR (Priorix® / M-M-RvaxPro®), varicelle, BCG, fièvre jaune (sauf situation épidémique exceptionnelle après avis spécialisé).',
        },
      ],
    },
    {
      id: 'preg-8-drugs',
      number: 8,
      title: 'Médicaments usuels & Grossesse (Repères CRAT)',
      subtitle: 'Toujours vérifier la référence française sur lecrat.fr en cas de doute',
      nodes: [
        {
          id: 'preg-8-safe',
          title: '1res intentions généralement sûres',
          details: [
            'Douleur / fièvre : paracétamol.',
            'Antibiotiques : amoxicilline (± acide clavulanique), céphalosporines, azithromycine.',
            'RGO / nausées : oméprazole, doxylamine-pyridoxine.',
            'HTA : labétalol, nifédipine, méthyldopa.',
            'Anticoagulation / diabète : HBPM, insuline.',
            'Hypothyroïdie connue : augmenter immédiatement la lévothyroxine de ~25–30 % dès test positif et contrôler TSH mensuellement.',
          ],
        },
        {
          id: 'preg-8-avoid',
          title: 'À éviter / Contre-indiqués',
          severity: 'critical',
          details: [
            'AINS (ibuprofène, kétoprofène, aspirine > 500 mg/j) : contre-indiqués dès 24 SA (et à éviter dès le 1er trimestre).',
            'IEC / ARA2, AVK, valproate, isotrétinoïne, méthotrexate.',
            'Tétracyclines (coloration dentaire dès T2), fluoroquinolones (éviter sauf nécessité absolue sans alternative).',
          ],
        },
      ],
    },
    {
      id: 'preg-9-breastfeeding',
      number: 9,
      title: 'Allaitement maternel (OMS / HAS & Complications)',
      subtitle: 'Soutenir, évaluer l’efficacité et éviter les arrêts injustifiés',
      nodes: [
        {
          id: 'preg-9-basics',
          title: 'Conduite pratique & signes d’allaitement efficace',
          details: [
            'Recommandation OMS / HAS : allaitement maternel exclusif idéalement pendant les 6 premiers mois, puis poursuite avec diversification.',
            'Critères objectifs d’efficacité (après J4–J5) : ≥ 6 couches bien mouillées d’urine claire / 24 h, selles jaune d’or grumeleuses, déglutition audible, reprise du poids de naissance vers J10–J14.',
            'Supplémentation nourrisson : vitamine K1 (schéma maternité + J4 + 1 mois si allaitement exclusif !) et vitamine D quotidienne dès la naissance.',
          ],
        },
        {
          id: 'preg-9-complications',
          title: 'Complications locales fréquentes : ne PAS arrêter d’allaiter !',
          details: [
            'Crevasses : vérifier la prise du sein / positionnement, goutte de lait maternel / lanoline purifiée.',
            'Engorgement : tétées fréquentes à la demande, chaud avant / froid après la tétée, expression douce.',
            'Mastite (placard inflammatoire unilatéral ± fièvre) : POURSUIVRE impérativement le drainage (tétées/tire-lait) + paracétamol ou ibuprofène (compatibles !) ; antibiotique anti-staphylococcique (cloxacilline / amox-clav ou pristinamycine si allergie) si absence d’amélioration à 24–48 h, signes généraux marqués ou suspicion d’abcès (écho mammaire).',
          ],
        },
        {
          id: 'preg-9-meds',
          title: 'Médicaments & Allaitement (CRAT)',
          details: [
            'Compatibles : paracétamol, ibuprofène (1re intention antalgique !), amoxicilline / céphalosporines, oméprazole, HBPM, insuline, lévothyroxine, sertraline.',
            'À éviter / Contre-indiqués : codéine et tramadol (sédation/dépression respiratoire néonatale), amiodarone (iode/thyroïde), lithium (surveillance stricte ou CI), iode radioactif, chimiothérapies.',
          ],
        },
      ],
    },
    {
      id: 'preg-10-myths',
      number: 10,
      title: '5 Mythes démontés en obstétrique & allaitement',
      subtitle: 'Les erreurs classiques à corriger au cabinet et aux urgences',
      nodes: [
        { id: 'preg-10-m1', title: 'Mythe 1 : « Les β-hCG datent précisément la grossesse »', summary: 'FAUX ! La dispersion est énorme : seule la longueur cranio-caudale (LCC) à l’écho T1 (11–13+6 SA) date officiellement.' },
        { id: 'preg-10-m2', title: 'Mythe 2 : « Enceinte, il faut manger pour deux »', summary: 'FAUX ! Respecter les repères IOM 2009 par IMC initial pour limiter DG, macrosomie et HTA gravidique.' },
        { id: 'preg-10-m3', title: 'Mythe 3 : « Il faut arrêter d’allaiter en cas de mastite »', summary: 'FAUX ! Arrêter aggrave la stase lactée et favorise l’abcès mammaire : poursuivre le drainage !' },
        { id: 'preg-10-m4', title: 'Mythe 4 : « L’ibuprofène est interdit pendant l’allaitement »', summary: 'FAUX ! Passage lacté négligeable : l’ibuprofène est même un antalgique de 1re intention en allaitement (CRAT).' },
        { id: 'preg-10-m5', title: 'Mythe 5 : « Une protéinurie négative élimine une prééclampsie »', summary: 'FAUX ! Une HTA ≥ 140/90 avec thrombopénie, cytolyse hépatique, IRA ou signes neuro suffit au diagnostic.' },
      ],
    },
  ],
  sources: [
    {
      title: 'Suivi et orientation des femmes enceintes en fonction des situations à risque identifiées',
      organizationOrJournal: 'Haute Autorité de Santé (HAS)',
      publicationYear: 2016,
      evidenceType: 'recommandation',
    },
    {
      title: 'Calendrier des vaccinations et recommandations vaccinales 2025/2026',
      organizationOrJournal: 'Ministère de la Santé / HAS',
      publicationYear: 2025,
      evidenceType: 'recommandation',
    },
    {
      title: 'Weight Gain During Pregnancy: Reexamining the Guidelines',
      organizationOrJournal: 'Institute of Medicine / National Academy of Medicine (IOM/NAM)',
      publicationYear: 2009,
      evidenceType: 'recommandation',
    },
    {
      title: 'Aspirin versus Placebo in Pregnancies at High Risk for Preterm Preeclampsia (ASPRE)',
      organizationOrJournal: 'New England Journal of Medicine (Rolnik DL et al.)',
      publicationYear: 2017,
      evidenceType: 'essai-randomise',
    },
    {
      title: 'Treatment for Mild Chronic Hypertension during Pregnancy (CHAP)',
      organizationOrJournal: 'New England Journal of Medicine (Tita AT et al.)',
      publicationYear: 2022,
      evidenceType: 'essai-randomise',
    },
    {
      title: 'Hyperglycemia and Adverse Pregnancy Outcomes (HAPO)',
      organizationOrJournal: 'New England Journal of Medicine (HAPO Study Cooperative Research Group)',
      publicationYear: 2008,
      evidenceType: 'cohorte',
    },
    {
      title: 'Do women with pre-eclampsia, and their babies, benefit from magnesium sulphate? The Magpie Trial',
      organizationOrJournal: 'The Lancet (Magpie Trial Collaborative Group)',
      publicationYear: 2002,
      evidenceType: 'essai-randomise',
    },
    {
      title: 'Centre de Référence sur les Agents Tératogènes (CRAT) & Allaitement maternel (OMS)',
      organizationOrJournal: 'CRAT / Organisation Mondiale de la Santé',
      publicationYear: 2024,
      evidenceType: 'revue',
    },
  ],
  lastVerifiedAt: '2026-12-29',
};

export const SHEET_THROMBOCYTOPENIA_PURPURA: SheetBrick = {
  id: 'sheet-thrombocytopenia-purpura',
  type: 'point-d-appel',
  module: 'points-d-appel',
  title: 'Thrombopénies sans point d’appel & Purpuras (Mécanismes & Urgences)',
  shortTitle: 'Thrombopénies & Purpuras',
  subtitle:
    'Fausse thrombopénie EDTA, purpura fulminans/vasculaire/thrombopénique, destruction immunologique (PTI), immuno-allergique (DITP), TIH, consommation (MAT/PTT/SHU/CIVD), séquestration & centrales',
  keywords: [
    'thrombopenie',
    'plaquettes',
    'purpura',
    'purpura fulminans',
    'purpura vasculaire',
    'purpura thrombopenique',
    'pti',
    'itp',
    'tih',
    'hit',
    '4t',
    'ditp',
    'immuno-allergique',
    'allergique',
    'medicament',
    'quinine',
    'vancomycine',
    'rifampicine',
    'mat',
    'ptt',
    'shu',
    'plasmic',
    'adamts13',
    'schizocytes',
    'civd',
    'isth',
    'hellp',
    'khellaf',
    'hypersplenisme',
    'edta',
    'citrate',
    'myelogramme',
    'caplacizumab',
  ],
  specialties: ['hemato', 'rea-anesth', 'infectio', 'general'],
  contexts: ['urgences', 'ambulatoire', 'rea-bloc', 'pediatrie'],
  population: 'both',
  isDemoPhase0: true,
  summaryBanner:
    'Éliminer d’abord une fausse thrombopénie à l’EDTA (tube citraté + frottis), puis traquer les 4 urgences immédiates (purpura fulminans, syndrome hémorragique grave / bulles endobuccales, MAT/PTT, CIVD/TIH). Ne JAMAIS transfuser des plaquettes par réflexe dans un PTT ou une TIH. Praxis est une aide au raisonnement : la décision clinique appartient EXCLUSIVEMENT au médecin.',
  quickToolIds: ['calc-4t-hit', 'calc-plasmic'],
  blocks: [
    {
      id: 'tp-1-checklist',
      number: 1,
      title: 'Check-list des 10 premières minutes (Thrombopénie < 150 G/L)',
      subtitle: 'Confirmer le chiffre réel et écarter l’urgence vitale avant de réfléchir',
      tone: 'action',
      checklist: [
        {
          id: 'tp-c1',
          category: 'Pré-analytique',
          label: 'Éliminer une fausse thrombopénie à l’EDTA : recontrôler sur tube citraté + frottis sanguin (recherche d’agrégats plaquettaires)',
          required: true,
        },
        {
          id: 'tp-c2',
          category: 'Urgences',
          label: 'Rechercher les 4 urgences vitales : purpura fulminans (fièvre + purpura nécrotique/extensif), bulles hémorragiques endobuccales / saignement viscéral, MAT/PTT (schizocytes + LDH ↑ + hapto ↓), CIVD / TIH',
          required: true,
        },
        {
          id: 'tp-c3',
          category: 'Interrogatoire',
          label: 'Lister TOUS les médicaments, héparines (même rinçage !), produits phytothérapiques / boissons (quinine), alcool, infections récentes, grossesse',
          required: true,
        },
        {
          id: 'tp-c4',
          category: 'Biologie H0',
          label: 'Coupler d’emblée : NFS complète + réticulocytes + frottis (schizocytes !), TP/TCA/fibrinogène/D-dimères, créatinine, LDH/haptoglobine/bili, bilan hépatique',
          required: true,
        },
      ],
      nodes: [
        {
          id: 'tp-1-disclaimer',
          title: 'Avertissement déontologique',
          severity: 'warning',
          summary:
            'Praxis est un outil d’aide au raisonnement clinique : la décision diagnostique, la vérification des contre-indications individuelles et la prescription appartiennent EXCLUSIVEMENT au médecin.',
        },
      ],
    },
    {
      id: 'tp-2-purpuras',
      number: 2,
      title: 'Approche sémiologique & urgences des Purpuras',
      subtitle: 'Tache hémorragique ne s’effaçant PAS à la vitropression',
      tone: 'danger',
      nodes: [
        {
          id: 'tp-2-fulminans',
          title: 'PURPURA FULMINANS (Urgence absolue — mortalité > 20–30 %)',
          badge: 'C3G immédiat',
          severity: 'critical',
          summary:
            'Fièvre (ou syndrome infectieux grave) + au moins 1 élément purpurique nécrotique ou ecchymotique ≥ 3 mm (extension rapide !).',
          details: [
            'Ceftriaxone 1–2 g IV/IM (ou céfotaxime) IMMÉDIATEMENT, dès la suspicion, AVANT toute ponction lombaire, imagerie ou transfert !',
            'Remplissage + prise en charge choc septique en réanimation / déchocage + isolement gouttelettes (méningocoque).',
          ],
        },
        {
          id: 'tp-2-types',
          title: 'Purpura thrombopénique vs Purpura vasculaire (infiltré)',
          children: [
            {
              id: 'tp-2-thromb',
              title: 'Purpura thrombopénique (plaquettes basses)',
              summary: 'Plan (non infiltré), monomorphe (pétéchies / ecchymoses), cutanéo-muqueux — alerter sur les BULles hémorragiques endobuccales, épistaxis, gingivorragies, hémorragie rétinienne au fond d’œil (risque d’hémorragie cérébrale !).',
            },
            {
              id: 'tp-2-vasc',
              title: 'Purpura vasculaire (souvent plaquettes NORMALES)',
              summary: 'Infiltré (palpable !), polymorphe (papules, vésicules, nécrose), prédominant aux zones déclives (membres inférieurs, fesses) → vascularite (IgA/rhumatoïde, ANCA, cryoglobulinémie, infection/endocardite, médicaments).',
            },
          ],
        },
      ],
    },
    {
      id: 'tp-3-destruction',
      number: 3,
      title: 'Thrombopénies de destruction immunologique & immuno-allergique',
      subtitle: 'Périphériques à moelle riche en mégacaryocytes',
      nodes: [
        {
          id: 'tp-3-itp',
          title: '1. PTI (Purpura Thrombopénique Immunologique) — diagnostic d’élimination',
          details: [
            'Auto-anticorps anti-glycoprotéines plaquettaires (GPIIb/IIIa, GPIb/IX) → destruction splénique et défaut relatif de production.',
            'Présentation typique : thrombopénie ISOLÉE (Hb, GB, frottis normaux, pas de splénomégalie ni d’adénopathie, pas de symptôme B).',
            'Toujours rechercher un PTI secondaire : VIH, VHC, VHB, Helicobacter pylori (si symptômes/selon contexte), lupus/Ac anti-phospholipides (AAN), dysthyroïdie, LLC/lymphome (électrophorèse, sujet > 50–60 ans), déficit immunitaire.',
          ],
        },
        {
          id: 'tp-3-ditp',
          title: '2. Thrombopénies immuno-allergiques / médicamenteuses (DITP)',
          badge: 'Piège fréquent',
          severity: 'warning',
          details: [
            'Mécanisme : anticorps drogue-dépendants détruisant brutalement les plaquettes (souvent effondrement < 20 G/L !).',
            'Chronologie typique : 5 à 14 jours après l’introduction (ou < 24 h en cas de réexposition antérieure !).',
            'Principaux coupables : quinine (médicament ET boissons type tonic/bitter !), β-lactamines (pipéracilline-tazo, ceftriaxone), vancomycine, cotrimoxazole (TMP-SMX), rifampicine, AINS, carbamazépine/valproate, anti-GPIIb/IIIa (tirofiban, abciximab).',
            'CAT : ARRÊT immédiat et définitif du médicament suspecté (récupération habituellement en 4–10 jours après arrêt ; réintroduction formellement contre-indiquée).',
          ],
        },
        {
          id: 'tp-3-hit',
          title: '3. TIH type II (Thrombopénie Induite par l’Héparine) — urgence thrombotique !',
          badge: 'Score 4T',
          severity: 'critical',
          details: [
            'Anticorps anti-PF4/héparine activant les plaquettes → THROMBOSES artérielles et veineuses paradoxales majeures !',
            'Délai typique J5–J10 (plus rapide si exposition héparine < 100 jours) ; baisse relative > 50 % (ou > 30 %).',
            'Utiliser immédiatement le score 4T : si probabilité intermédiaire ou forte (≥ 4 pts) → ARRÊT de TOUTE héparine (y compris rinçage KT !), prélèvement Ac anti-PF4, relais immédiat par anticoagulant non héparinique (danaparoïde / argatroban / fondaparinux selon terrain) et NE PAS transfuser de plaquettes (sauf hémorragie vitale).',
          ],
          invokeToolIds: ['calc-4t-hit'],
        },
        {
          id: 'tp-3-allo',
          title: '4. Allo-immunisation plaquettaire',
          summary: 'Purpura post-transfusionnel (5–10 j post-CGR/plaquettes, rare mais grave → IgIV) ou thrombopénie néonatale allo-immune (NAIT).',
        },
      ],
    },
    {
      id: 'tp-4-consumption',
      number: 4,
      title: 'Thrombopénies de consommation (MAT, CIVD, HELLP)',
      subtitle: 'Microthrombi diffus : urgence vitale absolue',
      tone: 'danger',
      nodes: [
        {
          id: 'tp-4-tma',
          title: '1. Microangiopathie Thrombotique — MAT (PTT / SHU)',
          badge: 'Score PLASMIC',
          severity: 'critical',
          details: [
            'Triade cardinale : thrombopénie + anémie hémolytique mécanique (SCHIZOCYTES > 1 %, LDH ↑↑, haptoglobine effondrée) + atteinte d’organe (neurologique → PTT ; rénale sévère → SHU).',
            'Score PLASMIC (Bendapudi, Lancet Haematol 2017) : estime la probabilité d’un déficit sévère en ADAMTS13 (< 10 % = PTT !).',
            'Urgence thérapeutique : échanges plasmatiques quotidiens + corticoïdes + caplacizumab (après prélèvement ADAMTS13 sans en attendre le résultat !) + rituximab.',
            'CONTRE-INDICATION relative/formelle à la transfusion plaquettaire (alimente les microthrombi ! réservée aux hémorragies menaçant le pronostic vital).',
          ],
          invokeToolIds: ['calc-plasmic'],
        },
        {
          id: 'tp-4-dic',
          title: '2. CIVD (Coagulation Intravasculaire Disséminée)',
          details: [
            'Causes : sepsis grave, choc, trauma sévère, obstétrique (HRP, embolie amniotique), pancréatite aiguë, cancers / LAM3.',
            'Profil biologique (score ISTH) : plaquettes ↓ + TP ↓ (INR ↑) + fibrinogène ↓ + D-dimères / PDF ↑↑.',
            'Traitement AVANT TOUT étiologique + support transfusionnel guidé (fibrinogène si < 1,5 g/L, PFC/plaquettes si saignement actif ou geste).',
          ],
        },
        {
          id: 'tp-4-preg',
          title: '3. Grossesse : gestationnelle vs HELLP / Prééclampsie',
          summary:
            'Thrombopénie gestationnelle bénigne (souvent > 80–100 G/L en fin de grossesse) vs HELLP / prééclampsie sévère / SHU du post-partum / stéatose aiguë gravidique (urgence vitale !).',
          linkToId: 'sheet-pregnancy-follow-up',
        },
      ],
    },
    {
      id: 'tp-5-sequestration-dilution',
      number: 5,
      title: 'Séquestration (Hypersplénisme) & Hémodilution',
      subtitle: 'Mécanismes fréquents souvent bénins ou contextuels',
      nodes: [
        {
          id: 'tp-5-spleen',
          title: 'Hypersplénisme / hypertension portale / cirrhose',
          summary: 'Séquestration splénique (souvent plaquettes 50–100 G/L stables, rarement < 30 G/L isolément), ± leucopénie / anémie modérée. Vérifier échographie abdominale et bilan hépatique.',
        },
        {
          id: 'tp-5-dilution',
          title: 'Hémodilution (hémorragie massive / remplissage)',
          summary: 'En transfusion massive (choc hémorragique), appliquer un ratio équilibré CGR : PFC : Plaquettes proche de 1:1:1 et viser Plaq > 50 G/L (ou > 100 G/L si neurotrauma / hémorragie intracrânienne).',
        },
      ],
    },
    {
      id: 'tp-6-central',
      number: 6,
      title: 'Thrombopénies centrales (défaut de production médullaire)',
      subtitle: 'Souvent associées à d’autres cytopénies (bicytopénie / pancytopénie)',
      nodes: [
        {
          id: 'tp-6-causes',
          title: 'Étiologies principales',
          details: [
            'Carences vitaminiques : vitamine B12 / folates (anémie macrocytaire arégénérative, mégaloblastose).',
            'Toxiques / médicamenteuses : alcoolisme chronique (toxicité médullaire directe + hypersplénisme), chimiothérapie / radiothérapie.',
            'Hémopathies malignes : leucémie aiguë, syndrome myélodysplasique (SMD), myélome, lymphome avec envahissement médullaire, aplasie médullaire.',
            'Infections virales aiguës (parvovirus B19, VIH, CMV, EBV), envahissement métastatique.',
          ],
        },
        {
          id: 'tp-6-marrow',
          title: 'Indications du myélogramme (ponction sternale / iliaque)',
          details: [
            'Âge > 60 ans (éliminer SMD / hémopathie même si isolée).',
            'Atteinte d’une autre lignée (anémie, neutropénie), anomalies au frottis (blastes, dysplasie), organomégalie / adénopathies / symptômes B.',
            'Échec de 1re ligne d’un PTI présumé ou avant splénectomie.',
          ],
        },
      ],
    },
    {
      id: 'tp-7-workup',
      number: 7,
      title: 'Bilan structuré 1re & 2e intention (sans point d’appel)',
      subtitle: 'Avancer méthodiquement sans rater de diagnostic curable',
      nodes: [
        {
          id: 'tp-7-step1',
          title: '1re intention (systématique)',
          details: [
            'Contrôle sur tube citraté + frottis sanguin (agrégats EDTA ? schizocytes ? blastes ? dysplasie ?).',
            'Bilan d’hémostase : TP, TCA, fibrinogène, D-dimères (CIVD ?).',
            'Hémolyse : réticulocytes, LDH, haptoglobine, bilirubine libre (MAT / Evans ?).',
            'Biochimie : ionogramme, créatinine, ASAT/ALAT/GGT/PAL, CRP, β-hCG (femme en âge de procréer !).',
            'Sérologies : VIH, VHC, VHB (+ bilan martial, B12, folates si macrocytose/autre cytopénie).',
          ],
        },
        {
          id: 'tp-7-step2',
          title: '2e intention (selon orientation)',
          details: [
            'Échographie abdominale (splénomégalie, hépatopathie, hypertension portale, adénopathies profondes).',
            'Auto-immunité : AAN / anti-ADN, anticoagulant lupique, anticardiolipines, β2GP1 ; TSH, électrophorèse des protéines.',
            'Tests ciblés : Ac anti-PF4 (TIH si 4T ≥ 4), activité ADAMTS13 (MAT si PLASMIC intermédiaire/élevé), recherche H. pylori, myélogramme.',
          ],
        },
      ],
    },
    {
      id: 'tp-8-khellaf-thresholds',
      number: 8,
      title: 'Score hémorragique de Khellaf, PTI & Seuils transfusionnels',
      subtitle: 'Décider vite quand traiter et quand transfuser des plaquettes',
      nodes: [
        {
          id: 'tp-8-itp-tx',
          title: 'PTI sévère : score de Khellaf & traitement (ASH 2019)',
          details: [
            'Score hémorragique de Khellaf ≥ 8 (ou hémorragie grave / viscérale) = urgence thérapeutique : IgIV (1 g/kg/j × 1–2 j) + corticoïdes forte dose (prednisone ou dexaméthasone) ± transfusion plaquettaire UNIQUEMENT si hémorragie vitale.',
            'PTI sans saignement grave : si Plaq < 30 G/L → corticoïdes en 1re ligne (cycle court ≤ 6 semaines pour limiter les effets secondaires). Si Plaq ≥ 30 G/L asymptomatique → surveillance simple !',
          ],
        },
        {
          id: 'tp-8-transf',
          title: 'Seuils usuels de transfusion plaquettaire (prophylaxie & gestes)',
          details: [
            '< 10 G/L (central stable sans fièvre/saignement) ou < 20 G/L (si fièvre, infection, mucite, anticoagulants ou baisse rapide).',
            '≥ 50 G/L : saignement actif, chirurgie standard, ponction lombaire, VVC (discuté ≥ 20 G/L sous écho par opérateur expert).',
            '≥ 100 G/L : neurochirurgie, hémorragie intracrânienne, chirurgie ophtalmologique.',
            'CONTRE-INDICATIONS / INUTILE : PTT/MAT, TIH (sauf hémorragie mettant en jeu le pronostic vital) et PTI sans saignement grave (destruction immédiate !).',
          ],
        },
      ],
    },
    {
      id: 'tp-9-myths',
      number: 9,
      title: '5 Mythes démontés sur les thrombopénies & purpuras',
      subtitle: 'Les erreurs à éviter en garde et en ville',
      nodes: [
        { id: 'tp-9-m1', title: 'Mythe 1 : « Plaq à 12 G/L → je transfuse des plaquettes tout de suite »', summary: 'DANGEREUX si PTT ou TIH (aggrave les thromboses !) et inefficace si PTI sans saignement grave : vérifier le frottis et le contexte d’abord.' },
        { id: 'tp-9-m2', title: 'Mythe 2 : « Une thrombopénie isolée découverte sur une NFS est vraie »', summary: 'FAUX sans tube citraté + frottis : jusqu’à 0,1–0,2 % des NFS ont des agrégats sur EDTA (fausse thrombopénie !).' },
        { id: 'tp-9-m3', title: 'Mythe 3 : « Il faut attendre la ponction lombaire avant les antibiotiques dans le purpura fulminans »', summary: 'FAUX ET MORTEL : ceftriaxone IV/IM immédiatement dès la suspicion clinique.' },
        { id: 'tp-9-m4', title: 'Mythe 4 : « Un purpura infiltré des jambes évoque un manque de plaquettes »', summary: 'FAUX : un purpura infiltré/palpable est typiquement VASCULAIRE (plaquettes le plus souvent normales).' },
        { id: 'tp-9-m5', title: 'Mythe 5 : « La TIH fait surtout saigner »', summary: 'FAUX : c’est une urgence THROMBOTIQUE paradoxale (TVP/EP, AVC, nécrose cutanée, ischémie aiguë de membre).' },
      ],
    },
    {
      id: 'tp-10-peds',
      number: 10,
      title: 'Spécificités pédiatriques',
      subtitle: 'Quatre tableaux dominants chez l’enfant',
      tone: 'pediatric',
      nodes: [
        {
          id: 'tp-10-list',
          title: 'Particularités à connaître chez l’enfant',
          details: [
            'Purpura fulminans pédiatrique : ceftriaxone 50–100 mg/kg IV/IM immédiate avant tout geste.',
            'PTI aigu de l’enfant : souvent post-viral (1–4 semaines), spontanément résolutif dans > 70–80 % des cas → surveillance si saignement cutané modéré seul.',
            'Purpura rhumatoïde (vascularite à IgA) : purpura infiltré déclive + arthralgies + douleurs abdominales + néphropathie (BU !), plaquettes NORMALES.',
            'SHU typique post-diarrhéique (E. coli O157:H7 / STEC) : diarrhée sanglante → thrombopénie + anémie hémolytique mécanique + IRA (éviter les antibiotiques !).',
          ],
        },
      ],
    },
  ],
  sources: [
    {
      title: 'ASH 2019 Guidelines for Immune Thrombocytopenia (ITP)',
      organizationOrJournal: 'Blood Advances (American Society of Hematology)',
      publicationYear: 2019,
      evidenceType: 'recommandation',
    },
    {
      title: 'ISTH Guidelines for Treatment of Thrombotic Thrombocytopenic Purpura & PLASMIC Score',
      organizationOrJournal: 'Journal of Thrombosis and Haemostasis / The Lancet Haematology (Bendapudi PK et al.)',
      publicationYear: 2020,
      evidenceType: 'recommandation',
    },
    {
      title: 'ASH 2018 Guidelines for Management of Venous Thromboembolism: Heparin-Induced Thrombocytopenia',
      organizationOrJournal: 'Blood Advances (Cuker A et al. / ASH)',
      publicationYear: 2018,
      evidenceType: 'recommandation',
    },
    {
      title: 'Guidelines for the Diagnosis and Management of Disseminated Intravascular Coagulation (DIC)',
      organizationOrJournal: 'International Society on Thrombosis and Haemostasis (ISTH)',
      publicationYear: 2009,
      evidenceType: 'recommandation',
    },
    {
      title: 'Bleeding score (Khellaf) to guide therapy in adult immune thrombocytopenia',
      organizationOrJournal: 'Haematologica (Khellaf M et al.)',
      publicationYear: 2005,
      evidenceType: 'cohorte',
    },
    {
      title: 'Conduite à tenir devant un purpura fulminans & seuils transfusionnels plaquettaires',
      organizationOrJournal: 'HAS / SFMU / HCSP',
      publicationYear: 2021,
      evidenceType: 'recommandation',
    },
  ],
  lastVerifiedAt: '2026-12-29',
};

export const SHEET_HEAD_TRAUMA: SheetBrick = {
  id: 'sheet-head-trauma',
  type: 'point-d-appel',
  module: 'points-d-appel',
  title: 'Traumatisme crânien aigu (Indications TDM, S100B, Anticoagulants & Pédiatrie/SBS)',
  shortTitle: 'Traumatisme crânien',
  subtitle:
    'Règles validées adulte (SFMU 2022 / CCHR), biomarqueur S100B, réversion anticoagulants, CRASH-3, ACSOS, PECARN pédiatrique & Syndrome du Bébé Secoué (HAS 2017)',
  keywords: [
    'tc',
    'traumatisme cranien',
    'commotion',
    'scanner cerebral',
    'tdm',
    'cchr',
    'canadian ct head',
    's100b',
    's100',
    'pecarn',
    'crash-3',
    'exacyl',
    'tranexamique',
    'hed',
    'hsd',
    'anticoagulant',
    'avk',
    'aod',
    'aspirine',
    'clopidogrel',
    'acsos',
    'bebe secoue',
    'sbs',
    'tcna',
    'maltraitance',
    'sfmu',
  ],
  specialties: ['trauma', 'neuro', 'rea-anesth', 'pediatrie'],
  contexts: ['urgences', 'rea-bloc', 'pediatrie', 'ambulatoire'],
  population: 'both',
  isDemoPhase0: true,
  summaryBanner:
    'Non, tout traumatisme crânien ne mérite PAS un scanner ! Appliquer CCHR / SFMU 2022 (± S100B < 3 h) chez l’adulte et PECARN chez l’enfant. Toujours vérifier les anticoagulants/antiagrégants, l’acide tranexamique (< 3 h, CRASH-3) et dépister le Syndrome du Bébé Secoué chez le nourrisson. Praxis est une aide au raisonnement : la décision clinique appartient EXCLUSIVEMENT au médecin.',
  quickToolIds: ['calc-gcs', 'calc-cchr', 'calc-canadian-cspine', 'calc-pecarn-head'],
  blocks: [
    {
      id: 'ht-1-checklist',
      number: 1,
      title: 'Check-list des 10 premières minutes (ABCDE)',
      subtitle: 'Ne jamais rater un traumatisme cervical associé ni un traitement antithrombotique',
      tone: 'action',
      checklist: [
        {
          id: 'ht-c1',
          category: 'ABCDE',
          label: 'Voies aériennes + collier cervical si mécanisme significatif / douleur rachis, SpO₂, PA/FC, glycémie capillaire, température',
          required: true,
        },
        {
          id: 'ht-c2',
          category: 'Neuro',
          label: 'Score de Glasgow (GCS) détaillé E/V/M + taille/réactivité des pupilles + déficit moteur focal (à répéter régulièrement !)',
          required: true,
        },
        {
          id: 'ht-c3',
          category: 'Traitements',
          label: 'Vérifier systématiquement : AVK, AOD, héparines, antiagrégants (aspirine seule vs clopidogrel/ticagrélor/bi-AAP !), alcool/toxiques',
          required: true,
        },
        {
          id: 'ht-c4',
          category: 'Terrain',
          label: 'Heure exacte du choc (fenêtre S100B < 3 h et Exacyl® CRASH-3 < 3 h !), âge, cinétique du traumatisme, signes de fracture de la base du crâne',
          required: true,
        },
      ],
      nodes: [
        {
          id: 'ht-1-disclaimer',
          title: 'Avertissement déontologique',
          severity: 'warning',
          summary:
            'Praxis est un outil d’aide au raisonnement clinique : la décision diagnostique, l’indication d’imagerie et la prescription reviennent EXCLUSIVEMENT au médecin.',
        },
      ],
    },
    {
      id: 'ht-2-classif',
      number: 2,
      title: 'Classification & Pourquoi NE PAS scanner tout le monde',
      subtitle: 'Éviter l’irradiation inutile et les incidentalomes sans rater de lésion neurochirurgicale',
      nodes: [
        {
          id: 'ht-2-gcs',
          title: '3 niveaux de gravité — GCS + mécanisme, hauteur de chute & critères de Vittel',
          children: [
            { id: 'ht-2-mild', title: 'TC léger (GCS 13–15, ~85–90 % des TC) — vérifier perte de connaissance, amnésie et mécanisme !' },
            { id: 'ht-2-mod', title: 'TC modéré (GCS 9–12) → TDM cérébral immédiat + surveillance rapprochée' },
            { id: 'ht-2-sev', title: 'TC grave (GCS ≤ 8) → IOT/ISR + prévention ACSOS + Body-TDM + avis neurochirurgical' },
          ],
          details: [
            'Hauteur de chute significative : > 1 m (ou 5 marches) chez l’adulte ; > 0,9 m chez l’enfant < 2 ans ; > 1,5 m chez l’enfant ≥ 2 ans.',
            'Mécanisme à haute cinétique (AVP, piéton/cycliste renversé, éjection, charge axiale) ou CRITÈRES DE VITTEL présents → bascule filière polytraumatisé / déchocage MÊME si GCS 15 !',
            'Toujours évaluer le rachis cervical associé (Canadian C-Spine Rule adulte).',
          ],
          invokeToolIds: ['calc-canadian-cspine'],
          linkToId: 'interp-imaging',
        },
        {
          id: 'ht-2-why',
          title: 'Pourquoi bannir le scanner réflexe ?',
          summary:
            'Chez un adulte jeune GCS 15 sans facteur de risque ni cinétique violente, la probabilité de lésion neurochirurgicale est quasi nulle (< 0,1 %). Les règles validées (CCHR, SFMU 2022, PECARN) réduisent fortement l’irradiation inutile tout en gardant une sensibilité proche de 100 %.',
        },
      ],
    },
    {
      id: 'ht-3-adult',
      number: 3,
      title: 'Indications du TDM cérébral SANS IV chez l’ADULTE (SFMU 2022 & CCHR)',
      subtitle: 'Distinguer haut risque (TDM immédiat), risque intermédiaire (S100B) et faible risque',
      nodes: [
        {
          id: 'ht-3-high',
          title: 'Indication de TDM immédiat (haut risque)',
          badge: 'CCHR / SFMU',
          severity: 'warning',
          details: [
            'GCS < 15 à 2 heures du traumatisme (ou dégradation neurologique / déficit focal).',
            'Suspicion de fracture ouverte / embarrure ou signes de fracture de la base du crâne (hémotympan, œil de raton laveur, Battle, otorrhée/rhinorrhée de LCS).',
            '≥ 2 épisodes de vomissements.',
            'Âge ≥ 65 ans (risque élevé d’HSD !).',
            'Traitement ANTICOAGULANT (AVK, AOD, héparines à dose curative).',
            'Convulsion post-traumatique, amnésie rétrograde > 30 min ou mécanisme violent (éjecté, piéton renversé, chute > 1 m / 5 marches).',
          ],
          invokeToolIds: ['calc-cchr'],
        },
        {
          id: 'ht-3-antiplatelet',
          title: 'Antiagrégants plaquettaires & piège du TDM précoce',
          details: [
            'Aspirine SEULE à faible dose (75–100 mg) sans autre facteur de risque et GCS 15 → N’impose PAS systématiquement de TDM (SFMU 2022) !',
            'Clopidogrel, prasugrel, ticagrélor ou BI-antiagrégation → indication de TDM cérébral.',
            'Piège temporel : un TDM réalisé très précocement (< 1–2 h) sous anticoagulants peut être faussement normal avant une hémorragie retardée → surveillance clinique attentive (± contrôle si dégradation ou contexte à haut risque).',
          ],
        },
      ],
    },
    {
      id: 'ht-4-s100b',
      number: 4,
      title: 'Biomarqueur S100B (TC léger adulte — SFMU / SFAR 2022)',
      subtitle: 'Évite environ 30 % des scanners inutiles dans le groupe à risque intermédiaire',
      nodes: [
        {
          id: 'ht-4-rule',
          title: 'Protocole de prescription & seuil décisionnel',
          details: [
            'Population : adulte avec TC léger à risque intermédiaire (ex. perte de connaissance brève, amnésie < 30 min, 1 vomissement, céphalées importantes) SANS anticoagulant ni signe focal.',
            'Délai OBLIGATOIRE : prélèvement veineux dans les 3 HEURES suivant le traumatisme !',
            'Seuil : S100B < 0,10 µg/L (VPN > 99 %) → PAS de scanner cérébral indiqué ! Si ≥ 0,10 µg/L → réaliser le TDM sans IV.',
            'Limites (faux positifs) : polytraumatisme / fractures osseuses périphériques, mélanome, arrêt cardiaque, prélèvement > 3 h (faux négatifs possibles).',
          ],
        },
      ],
    },
    {
      id: 'ht-5-anticoag-txa',
      number: 5,
      title: 'Anticoagulants, Réversion urgente & Acide tranexamique (CRASH-3)',
      subtitle: 'Agir vite dès qu’une hémorragie intracrânienne est suspectée ou confirmée',
      tone: 'danger',
      nodes: [
        {
          id: 'ht-5-reversal',
          title: 'Réversion immédiate si hémorragie intracrânienne documentée',
          details: [
            'AVK : concentrés de complexe prothrombinique (CCP 25 UI/kg ou adapté à l’INR) + vitamine K 10 mg IVL.',
            'Dabigatran : idarucizumab (Praxbind® 5 g IV).',
            'Apixaban / Rivaroxaban / Édoxaban : CCP forte dose (ex. 50 UI/kg) ou andexanet alfa selon disponibilité et protocole local.',
            'Thrombopénie / hémorragie grave : objectif plaquettes > 100 G/L en neurotraumatologie.',
          ],
        },
        {
          id: 'ht-5-txa',
          title: 'Acide tranexamique (Exacyl®) — Essai CRASH-3 (Lancet 2019)',
          badge: '< 3 heures !',
          severity: 'critical',
          summary:
            '1 g IVL sur 10 min puis 1 g sur 8 h dans les 3 HEURES suivant le TC (GCS 9–12 ou saignement intracrânien au TDM sans mydriase bilatérale fixe) → réduction significative de la mortalité liée au TC.',
        },
      ],
    },
    {
      id: 'ht-6-severe',
      number: 6,
      title: 'TC grave (GCS ≤ 8) & Prévention des ACSOS (BTF 4e éd.)',
      subtitle: 'Chaque minute d’hypoxie ou d’hypotension aggrave l’ischémie cérébrale secondaire',
      tone: 'danger',
      nodes: [
        {
          id: 'ht-6-targets',
          title: 'Cibles de réanimation immédiates',
          details: [
            'Intubation en séquence rapide (ISR) dès GCS ≤ 8 (maintien rectitude tête-cou-tronc).',
            'Oxygénation : SpO₂ > 94–95 % (éviter hypoxie ET hyperoxie excessive) · Normocapnie : PaCO₂ 35–38 mmHg (hyperventilation uniquement en sauvetage d’engagement !).',
            'Hémodynamique : PAS ≥ 100–110 mmHg (selon âge) — PAM ≥ 80 mmHg si doute HTIC.',
            'Tête de lit à 30°, tête centrée (drainage jugulaire), normothermie (≤ 37,5 °C), glycémie 6–10 mmol/L, Na⁺ normal/haut.',
            'Mydriase aiguë / engagement : mannitol 20 % (0,5–1 g/kg) ou sérum salé hypertonique (SSH) + avis neurochirurgical immédiat.',
          ],
          invokeToolIds: ['calc-gcs'],
        },
      ],
    },
    {
      id: 'ht-7-pecarn',
      number: 7,
      title: 'Indications d’imagerie chez l’ENFANT (Règle PECARN)',
      subtitle: 'Limiter strictement l’irradiation cérébrale pédiatrique (Kuppermann, Lancet 2009)',
      tone: 'pediatric',
      nodes: [
        {
          id: 'ht-7-rule',
          title: '3 niveaux PECARN (< 2 ans vs ≥ 2 ans)',
          details: [
            'Risque très faible (aucun critère PECARN) → ZÉRO TDM cérébral (retour à domicile avec consignes écrites).',
            'Risque intermédiaire (ex. hématome occipital/pariétal/temporal < 2 ans, PC > 5 s, vomissements isolés, mécanisme sévère) → surveillance clinique 4–6 h vs décision partagée de TDM.',
            'Haut risque (GCS ≤ 14, altération conscience, fracture palpable ou signes de fracture de base du crâne) → TDM cérébral sans IV immédiat.',
          ],
          invokeToolIds: ['calc-pecarn-head'],
        },
      ],
    },
    {
      id: 'ht-8-sbs',
      number: 8,
      title: 'Syndrome du Bébé Secoué (SBS) & Maltraitance (HAS 2017)',
      subtitle: 'Toujours y penser chez le nourrisson < 1 an devant tout tableau neurologique ou traumatique atypique',
      tone: 'pediatric',
      nodes: [
        {
          id: 'ht-8-alert',
          title: 'Signes d’alerte (« Can’t Miss »)',
          badge: 'Urgence HAS',
          severity: 'critical',
          details: [
            'Toute ecchymose chez un nourrisson ne se déplaçant pas seul (« Those who don’t cruise rarely bruise »).',
            'Malaise / apnée, convulsions, somnolence, hypotonie, vomissements inexpliqués, accélération brutale du PC / fontanelle bombante.',
            'Histoire incompatible avec les lésions, délai de recours aux soins anormalement long, versions changeantes.',
          ],
        },
        {
          id: 'ht-8-workup',
          title: 'Bilan complet obligatoire & protection de l’enfant',
          details: [
            'TDM cérébral sans IV en urgence + IRM encéphalique ET médullaire (HSD plurifocaux d’âges différents).',
            'Radiographies complètes du squelette (fractures métaphysaires en coin / anse de seau, côtes postérieures d’âges différents).',
            'Fond d’œil par ophtalmologiste (< 24–48 h : hémorragies rétiniennes diffuses multicouches).',
            'Bilan d’hémostase complet (éliminer coagulopathie) + hospitalisation systématique + signalement / protection judiciaire.',
          ],
        },
      ],
    },
    {
      id: 'ht-9-discharge',
      number: 9,
      title: 'Consignes de sortie sécurisées & Syndrome post-commotionnel',
      subtitle: 'Tout patient sortant sans scanner (ou avec scanner normal) repart avec des consignes écrites',
      nodes: [
        {
          id: 'ht-9-list',
          title: 'Surveillance & reconsultation immédiate',
          details: [
            'Présence d’un proche fiable pendant les 24 premières heures.',
            'Consignes écrites de reconsultation immédiate (SAMU 15 / Urgences) : céphalées s’aggravant, vomissements répétés, somnolence / confusion, convulsion, trouble visuel, faiblesse d’un membre, écoulement clair nez/oreille.',
            'Repos cognitif relatif les 24–48 premières heures puis reprise progressive (prévenir le syndrome post-commotionnel).',
          ],
        },
      ],
    },
    {
      id: 'ht-10-myths',
      number: 10,
      title: '5 Mythes démontés sur le traumatisme crânien',
      subtitle: 'En finir avec les réflexes inutiles ou dangereux',
      nodes: [
        { id: 'ht-10-m1', title: 'Mythe 1 : « Dans le doute, je fais un scanner pour me couvrir »', summary: 'FAUX ! Utiliser CCHR / SFMU 2022 (± S100B < 3 h) et PECARN : la médecine défensive irradie inutilement.' },
        { id: 'ht-10-m2', title: 'Mythe 2 : « Une radio du crâne sert à dépister une fracture »', summary: 'FAUX et obsolète : une radio normale n’exclut JAMAIS un hématome intracrânien !' },
        { id: 'ht-10-m3', title: 'Mythe 3 : « Il faut réveiller le patient toutes les heures toute la nuit »', summary: 'FAUX si GCS 15 et risque faible/TDM normal (nuit calme avec réveil possible à la demande si doute par un proche).' },
        { id: 'ht-10-m4', title: 'Mythe 4 : « L’aspirine seule impose un scanner systématique »', summary: 'FAUX chez l’adulte < 65 ans GCS 15 sans autre FdR (contrairement aux anticoagulants ou au clopidogrel/bi-AAP !).' },
        { id: 'ht-10-m5', title: 'Mythe 5 : « Une chute du canapé explique des HSD plurifocaux et des hémorragies rétiniennes »', summary: 'FAUX ! Ce tableau signe jusqu’à preuve du contraire un traumatisme crânien non accidentel (SBS).' },
      ],
    },
  ],
  sources: [
    {
      title: 'Recommandations formalisées d’experts : Traumatisme crânien léger chez l’adulte',
      organizationOrJournal: 'SFMU / SFAR',
      publicationYear: 2022,
      evidenceType: 'recommandation',
    },
    {
      title: 'The Canadian CT Head Rule for patients with minor head injury (CCHR)',
      organizationOrJournal: 'The Lancet (Stiell IG et al.)',
      publicationYear: 2001,
      evidenceType: 'cohorte',
    },
    {
      title: 'Identification of children at very low risk of clinically-important brain injuries after head trauma (PECARN)',
      organizationOrJournal: 'The Lancet (Kuppermann N et al.)',
      publicationYear: 2009,
      evidenceType: 'cohorte',
    },
    {
      title: 'Effects of tranexamic acid on death, disability, vascular occlusive events and other morbidities in patients with acute traumatic brain injury (CRASH-3)',
      organizationOrJournal: 'The Lancet (CRASH-3 trial collaborators)',
      publicationYear: 2019,
      evidenceType: 'essai-randomise',
    },
    {
      title: 'Syndrome du bébé secoué ou traumatisme crânien non accidentel par secouement',
      organizationOrJournal: 'Haute Autorité de Santé (HAS)',
      publicationYear: 2017,
      evidenceType: 'recommandation',
    },
    {
      title: 'Guidelines for the Management of Severe Traumatic Brain Injury (4th Edition)',
      organizationOrJournal: 'Brain Trauma Foundation (BTF)',
      publicationYear: 2016,
      evidenceType: 'recommandation',
    },
  ],
  lastVerifiedAt: '2026-12-29',
};

export const SHEET_CHILD_MALTREATMENT: SheetBrick = {
  id: 'sheet-child-maltreatment',
  type: 'situation',
  module: 'points-d-appel',
  title: 'Maltraitance infantile, CRIP & Signalement judiciaire (Pédiatrie)',
  shortTitle: 'Maltraitance & CRIP',
  subtitle:
    'Repérage (TEN-4-FACESp, HAS), différence CRIP (Information Préoccupante) vs Signalement judiciaire (Procureur), secret médical, bilan SBS & clarification des scores pédiatriques',
  keywords: [
    'maltraitance',
    'enfant',
    'pediatrie',
    'violence',
    'violences',
    'crip',
    'information preoccupante',
    'signalement',
    'procureur',
    'secret medical',
    '226-14',
    'ten-4',
    'ten-4-facesp',
    'ecchymose',
    'sbs',
    'bebe secoue',
    'tcna',
    'silverman',
    'cmi',
    'has',
  ],
  specialties: ['pediatrie', 'trauma', 'general'],
  contexts: ['urgences', 'ambulatoire', 'pediatrie'],
  population: 'pediatric',
  isDemoPhase0: true,
  summaryBanner:
    'Devant tout soupçon de maltraitance : sécuriser l’enfant d’abord (hospitalisation protectrice si doute grave), examiner corps entier nu, appliquer TEN-4-FACESp, et choisir entre CRIP (danger potentiel → IP) et Signalement judiciaire (danger grave & imminent → Procureur). Praxis est une aide au raisonnement : la décision clinique et médico-légale appartient EXCLUSIVEMENT au médecin.',
  blocks: [
    {
      id: 'cm-1-checklist',
      number: 1,
      title: 'Check-list immédiate des premières minutes',
      subtitle: 'Mettre l’enfant en sécurité sans accuser ni confronter violemment',
      tone: 'action',
      checklist: [
        {
          id: 'cm-c1',
          category: 'Sécurité',
          label: 'En cas de doute de violences ou de mise en danger immédiate : hospitaliser l’enfant en pédiatrie à visée protectrice et bilan complet',
          required: true,
        },
        {
          id: 'cm-c2',
          category: 'Examen',
          label: 'Examen clinique COMPLET enfant déshabillé (peau, cuir chevelu, oreilles, freins buccaux, OGE/périnée, fond d’œil si < 1 an), datation/localisation et schéma / photos médico-légales',
          required: true,
        },
        {
          id: 'cm-c3',
          category: 'Récit',
          label: 'Recueillir mot à mot entre guillemets le récit de l’accompagnant (et de l’enfant seul s’il parle), noter le délai de recours et les versions changeantes',
          required: true,
        },
        {
          id: 'cm-c4',
          category: 'Aide',
          label: 'Ne jamais rester seul : appeler l’UAPED (Unité d’Accueil Pédiatrique Enfants en Danger) / médecin référent protection de l’enfance / 119 si besoin',
          required: true,
        },
      ],
    },
    {
      id: 'cm-2-ten4',
      number: 2,
      title: 'Dépistage des ecchymoses suspectes — Règle TEN-4-FACESp',
      subtitle: 'Règle clinique validée (Pierce et al., JAMA Network Open 2021)',
      tone: 'danger',
      nodes: [
        {
          id: 'cm-2-rule',
          title: 'Localisations & âges imposant un bilan de maltraitance',
          badge: 'TEN-4-FACESp',
          severity: 'critical',
          details: [
            'T : Torse (thorax, abdomen, dos, épaules).',
            'E : Oreilles (Ears — rarissime en accidentel).',
            'N : Cou (Neck).',
            '4 : TOUTE ecchymose (n’importe où !) chez un nourrisson ≤ 4 mois (« Those who don’t cruise rarely bruise »).',
            'F : Frein de la lèvre / langue (Frenulum).',
            'A : Angle de la mâchoire (Angle of jaw).',
            'C : Joues (Cheeks).',
            'E : Paupières (Eyelids).',
            'S : Sclère (hémorragie sous-conjonctivale sans trauma évident).',
            'p : Patterned (ecchymose reproduisant la forme d’un objet : main, ceinture, câble, morsure !).',
          ],
        },
        {
          id: 'cm-2-has',
          title: 'Autres signes d’alerte HAS (2014)',
          details: [
            'Lésions d’âges différents, fractures des côtes postérieures ou métaphysaires en anse de seau chez le nourrisson.',
            'Brûlures en chaussettes/gants ou circulaires (cigarette), dénutrition / cassure staturo-pondérale.',
            'Incompatibilité entre le mécanisme invoqué et l’âge/le développement moteur de l’enfant.',
          ],
        },
      ],
    },
    {
      id: 'cm-3-crip-signalement',
      number: 3,
      title: 'CRIP (Information Préoccupante) vs Signalement judiciaire (Procureur)',
      subtitle: 'Article 226-14 du Code pénal — dérogation légale au secret médical',
      tone: 'action',
      nodes: [
        {
          id: 'cm-3-crip',
          title: 'Information Préoccupante (IP) → CRIP du Conseil départemental',
          summary:
            'Cellule de Recueil des Informations Préoccupantes : lorsqu’il existe des éléments préoccupants faisant craindre que la santé, la sécurité ou la moralité de l’enfant soit compromise (danger potentiel, négligence, climat éducatif inquiétant) SANS urgence vitale immédiate.',
          details: [
            'Objectif : évaluation médico-sociale et protection administrative (Aide Sociale à l’Enfance).',
            'Informer les parents si cela n’expose pas l’enfant à un danger supplémentaire.',
          ],
        },
        {
          id: 'cm-3-proc',
          title: 'Signalement judiciaire → Procureur de la République (en urgence !)',
          badge: 'Danger grave',
          severity: 'critical',
          summary:
            'À faire IMMÉDIATEMENT par écrit (doublé d’un appel téléphonique au parquet / permanence mineurs) en cas de danger GRAVE et IMMINENT : violences physiques avérées/graves, SBS, violences sexuelles, refus de soins vitaux, risque de récidive immédiate au retour au domicile.',
          details: [
            'Article 226-14 du Code pénal : le médecin est DÉLIÉ du secret médical pour signaler de bonne foi des sévices sur mineur (aucune sanction pénale/ordinale si de bonne foi !).',
            'Ne JAMAIS informer la famille si cela risque de provoquer une fuite ou des représailles contre l’enfant (laisser la justice/l’UAPED gérer).',
            'Toujours factuel : distinguer ce que tu AS CONSTATÉ (« hématome temporal de 4 cm ») des dires rapportés (entre guillemets « selon la mère : … »).',
          ],
        },
      ],
    },
    {
      id: 'cm-4-workup',
      number: 4,
      title: 'Bilan médical, Imagerie & CMI',
      subtitle: 'Ne rien omettre pour protéger l’enfant et écarter les diagnostics différentiels',
      nodes: [
        {
          id: 'cm-4-imaging',
          title: 'Bilan d’imagerie & biologie selon l’âge',
          details: [
            'Moins de 2 ans (ou suspicion SBS) : TDM cérébral sans IV en urgence + IRM encéphalique ET médullaire + fond d’œil (< 24–48 h) + radios complètes du squelette (répétées à J10–14 si doute).',
            'Bilan d’hémostase complet (NFS, plaquettes, TP, TCA, fibrinogène, facteur Willebrand, facteurs VIII/IX selon avis hémato) pour écarter une coagulopathie.',
          ],
          linkToId: 'sheet-head-trauma',
        },
        {
          id: 'cm-4-links',
          title: 'Protocoles associés (Imagerie & CMI)',
          summary: 'Utiliser le module Imagerie (protocole SBS / squelette) et les règles de rédaction d’un Certificat Médical Initial (CMI) descriptif factuel sans interprétation accusatoire.',
          linkToId: 'interp-imaging',
        },
      ],
    },
    {
      id: 'cm-5-scores-clarif',
      number: 5,
      title: 'Clarification importante : Scores pédiatriques (Violence vs Détresse respiratoire)',
      subtitle: 'Ne pas confondre deux outils cliniques très différents',
      nodes: [
        {
          id: 'cm-5-diff',
          title: 'TEN-4-FACESp (Maltraitance) vs Silverman & Wang (Respiratoire)',
          details: [
            'Pour les VIOLENCES / ecchymoses suspectes : la règle de référence est TEN-4-FACESp (Pierce 2021) + repérage HAS.',
            'Le score de SILVERMAN-ANDERSEN (5 items : tirage intercostal, entonnoir xiphoïdien, balancement thoraco-abdominal, battement des ailes du nez, geignement expiratoire) mesure la DÉTRESSE RESPIRATOIRE du nouveau-né (et NON la maltraitance) !',
            'Le score de Wang / Wood-Downes (modifié) est utilisé dans la bronchiolite / asthme pédiatrique.',
          ],
          linkToId: 'semio-pediatrie',
        },
      ],
    },
    {
      id: 'cm-6-myths',
      number: 6,
      title: '5 Mythes démontés sur la maltraitance & le signalement',
      subtitle: 'Ce qui ne doit jamais freiner la protection d’un enfant',
      nodes: [
        { id: 'cm-6-m1', title: 'Mythe 1 : « Je dois avoir une preuve formelle pour signaler »', summary: 'FAUX ! La loi protège le médecin signalant de bonne foi une suspicion sérieuse ; enquêter n’est pas le rôle du médecin.' },
        { id: 'cm-6-m2', title: 'Mythe 2 : « Le secret médical m’interdit de contacter le Procureur »', summary: 'FAUX ! L’article 226-14 du Code pénal délie expressément le médecin du secret professionnel pour protéger un mineur.' },
        { id: 'cm-6-m3', title: 'Mythe 3 : « Cette famille a l’air gentille et aisée »', summary: 'FAUX ! La maltraitance touche absolument tous les milieux socio-économiques.' },
        { id: 'cm-6-m4', title: 'Mythe 4 : « Il faut toujours prévenir les parents avant de signaler »', summary: 'FAUX en cas de risque de fuite ou de représailles immédiates envers l’enfant.' },
        { id: 'cm-6-m5', title: 'Mythe 5 : « J’indique “enfant battu” sur le certificat médical »', summary: 'FAUX ! Rester strictement factuel, objectif et descriptif (« ecchymose violacée de 3 cm… »), jamais accusatoire.' },
      ],
    },
    {
      id: 'cm-7-contacts',
      number: 7,
      title: 'Numéros & Ressources utiles en France',
      subtitle: 'À garder sous la main en garde et au cabinet',
      nodes: [
        {
          id: 'cm-7-list',
          title: 'Appui immédiat',
          details: [
            '119 : Allô Enfance en Danger (gratuit, 24 h/24, 7 j/7, avis et orientation).',
            'CRIP du Conseil départemental (coordonnées locales pour Information Préoccupante).',
            'Parquet / Procureur de la République (permanence mineurs du Tribunal judiciaire).',
            'UAPED (Unité d’Accueil Pédiatrique Enfants en Danger) du CHU / CH le plus proche.',
          ],
        },
      ],
    },
  ],
  sources: [
    {
      title: 'Repérage et signalement des maltraitances chez l’enfant',
      organizationOrJournal: 'Haute Autorité de Santé (HAS)',
      publicationYear: 2014,
      evidenceType: 'recommandation',
    },
    {
      title: 'Syndrome du bébé secoué ou traumatisme crânien non accidentel par secouement',
      organizationOrJournal: 'Haute Autorité de Santé (HAS)',
      publicationYear: 2017,
      evidenceType: 'recommandation',
    },
    {
      title: 'Validation of a Clinical Decision Rule to Distinguish Bruising Caused by Abuse From Accidental Trauma (TEN-4-FACESp)',
      organizationOrJournal: 'JAMA Network Open (Pierce MC et al.)',
      publicationYear: 2021,
      evidenceType: 'cohorte',
    },
    {
      title: 'Article 226-14 du Code pénal (Dérogation au secret professionnel — protection des mineurs)',
      organizationOrJournal: 'Légifrance / Conseil National de l’Ordre des Médecins (CNOM)',
      publicationYear: 2023,
      evidenceType: 'recommandation',
    },
  ],
  lastVerifiedAt: '2026-12-29',
};

export const IBCC_SHEETS_PART7: SheetBrick[] = [
  SHEET_PREGNANCY_FOLLOW_UP,
  SHEET_THROMBOCYTOPENIA_PURPURA,
  SHEET_HEAD_TRAUMA,
  SHEET_CHILD_MALTREATMENT,
];
