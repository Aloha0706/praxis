import type { SheetBrick } from '../../core/types/knowledge';

/**
 * 7 fiches pratiques / protocoles / pense-bêtes de garde :
 * - proto-hbpm : Anticoagulation par HBPM (schémas, ClCr < 30, anti-Xa, plaquettes/TIH)
 * - proto-insuline : Acidocétose diabétique (ACD) & insuline hospitalière (ADA/EASD 2024)
 * - proto-ci-thrombolyse-avc : CI thrombolyse IV AVC ischémique (ESO 2021)
 * - proto-caustiques : Ingestion de substances corrosives (Lancet 2017)
 * - proto-contention : Contention physique — cadre légal & surveillance
 * - proto-cmi : Certificat Médical Initial (CMI) & ITT pénale
 * - sheet-geste-suture : Suture des plaies — délais d'ablation des fils & check-list
 *
 * Toutes marquées `isDemoPhase0: true` jusqu'à validation clinique humaine finale.
 */

export const PROTO_HBPM: SheetBrick = {
  id: 'proto-hbpm',
  type: 'protocole',
  module: 'points-d-appel',
  title: 'Anticoagulation par HBPM : doses, surveillance & pièges',
  shortTitle: 'HBPM (protocole)',
  subtitle: 'Énoxaparine (2×/j curatif) vs Tinzaparine (1×/j curatif), règle ClCr < 30, anti-Xa et TIH',
  keywords: [
    'hbpm', 'lovenox', 'enoxaparine', 'innohep', 'tinzaparine', 'anticoagulation',
    'preventif', 'curatif', 'anti-xa', 'tih', 'plaquettes', 'cockcroft', 'hnf',
  ],
  specialties: ['hemato', 'cardio', 'nephro', 'rea-anesth', 'general'],
  contexts: ['urgences', 'ambulatoire', 'rea-bloc'],
  population: 'adult',
  isDemoPhase0: true,
  summaryBanner:
    'Règle d’or : vérifier Cockcroft-Gault (et non juste la créat), écarter un antécédent de TIH, et passer en HNF si ClCr < 30 mL/min en curatif.',
  quickToolIds: ['calc-hbpm', 'calc-ckd-epi'],
  blocks: [
    {
      id: 'hbpm-b1',
      number: 1,
      title: 'Préventif vs Curatif — quel schéma choisir ?',
      tone: 'action',
      nodes: [
        {
          id: 'hbpm-n-prev',
          title: 'Prophylaxie (préventif)',
          summary: '1 injection SC / 24 h (risque modéré vs élevé).',
          details: [
            'Énoxaparine (Lovenox) : 2 000 UI (20 mg) risque modéré · 4 000 UI (40 mg) risque élevé (chir ortho, médecine/réa).',
            'Tinzaparine (Innohep) : 2 500–3 500 UI risque modéré · 4 500 UI risque élevé.',
            'Si ClCr < 30 mL/min : énoxaparine réduite à 2 000 UI (20 mg) × 1/j (tinzaparine : prudence / HNF).',
          ],
        },
        {
          id: 'hbpm-n-cur',
          title: 'Curatif (EP / TVP / SCA)',
          summary: 'Énoxaparine 100 UI/kg × 2/j · Tinzaparine 175 UI/kg × 1/j.',
          details: [
            'Énoxaparine : 100 UI/kg (= 1 mg/kg) SC toutes les 12 h (schéma alternatif 150 UI/kg × 1/j hors obésité/cancer/EP grave).',
            'Tinzaparine : 175 UI/kg SC en 1 seule injection par 24 h (souvent plus confortable en ambulatoire / post-urgence).',
            'Utiliser le calculateur HBPM inline ci-dessus pour obtenir la dose exacte en UI et vérifier les alertes.',
          ],
          invokeToolIds: ['calc-hbpm'],
        },
      ],
    },
    {
      id: 'hbpm-b2',
      number: 2,
      title: 'Garde-fou rénal & contre-indications',
      tone: 'danger',
      nodes: [
        {
          id: 'hbpm-n-clcr',
          title: 'ClCr < 30 mL/min (Cockcroft-Gault)',
          badge: 'Critique',
          severity: 'critical',
          summary: 'En curatif : PAS d’HBPM standard → privilégier HNF IVSE ou SC !',
          details: [
            'Les HBPM s’accumulent en insuffisance rénale sévère → risque hémorragique majeur.',
            'Si exception spécialisée sous énoxaparine curative (100 UI/kg 1×/j), anti-Xa obligatoire.',
          ],
        },
        {
          id: 'hbpm-n-tih',
          title: 'Antécédent de TIH = CI ABSOLUE à toutes les héparines',
          badge: 'Absolu',
          severity: 'critical',
          summary: 'Jamais d’HBPM ni d’HNF : utiliser danaparoïde / argatroban / fondaparinux / AOD selon avis spécialisé.',
        },
      ],
    },
    {
      id: 'hbpm-b3',
      number: 3,
      title: 'Surveillance : Anti-Xa & Plaquettes (TIH)',
      tone: 'info',
      nodes: [
        {
          id: 'hbpm-n-antixa',
          title: 'Activité anti-Xa : QUAND et QUAND prélever ?',
          summary: 'Pas systématique chez l’adulte standard, mais indispensable sur terrain à risque.',
          details: [
            'Quand ? ClCr 30–60 mL/min, sujet âgé (> 75 ans), poids extrême (< 50 ou > 100 kg), saignement, insuffisance rénale fluctuante.',
            'Énoxaparine (2×/j) : prélèvement au pic 3 à 4 h après la 3e injection.',
            'Tinzaparine (1×/j) : prélèvement au pic 4 à 6 h après la 3e injection.',
          ],
        },
        {
          id: 'hbpm-n-plt',
          title: 'Plaquettes & dépistage TIH (GFHT / ANSM)',
          summary: 'NFS de référence avant J0, puis 2×/semaine pendant le 1er mois si risque chirurgical ou prolongé.',
          details: [
            'Alerte TIH : chute > 30–50 % des plaquettes (typiquement J5–J14, ou J1 si exposition récente < 3 mois) → calculer score 4T, arrêter toute héparine et demander avis hémostase !',
          ],
        },
      ],
    },
  ],
  sources: [
    {
      title: 'Recommandations sur la surveillance des héparines et le diagnostic de TIH',
      organizationOrJournal: 'GFHT / ANSM',
      publicationYear: 2019,
      evidenceType: 'recommandation',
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
};

export const PROTO_INSULINE: SheetBrick = {
  id: 'proto-insuline',
  type: 'protocole',
  module: 'points-d-appel',
  title: 'Protocole Insuline — Acidocétose (ACD) & Hyperglycémie',
  shortTitle: 'Protocole Insuline',
  subtitle: 'Séquence sécurisée ADA/EASD 2024 : verrou K⁺ avant insuline, hydratation, IVSE et relais SC',
  keywords: [
    'insuline', 'acidocetose', 'acd', 'dka', 'ehh', 'glycemie', 'cetose',
    'kaliemie', 'ivse', 'basal bolus', 'diabete', 'hyperglycemie', 'umpierrez',
  ],
  specialties: ['endocrino', 'rea-anesth'],
  contexts: ['urgences', 'rea-bloc'],
  population: 'adult',
  isDemoPhase0: true,
  summaryBanner:
    'VERROU ABSOLU : ne JAMAIS débuter l’insuline IV si K⁺ < 3,3–3,5 mmol/L ! Recharger le potassium d’abord (risque de FV / arrêt cardiaque).',
  quickToolIds: ['calc-na-corrected', 'calc-anion-gap'],
  blocks: [
    {
      id: 'ins-b1',
      number: 1,
      title: 'Check-list de démarrage ACD (ordre impératif)',
      tone: 'danger',
      checklist: [
        { id: 'ins-c1', category: 'Diagnostic', label: 'Confirmer ACD : glycémie > 11 mmol/L (ou diabète connu), cétonémie ≥ 3 mmol/L, pH < 7,30 ou HCO₃⁻ < 18 mmol/L', required: true },
        { id: 'ins-c2', category: 'Verrou K⁺', label: 'Vérifier la kaliémie AVANT insuline : si K⁺ < 3,3–3,5 mmol/L → recharger K⁺ d’abord !', required: true },
        { id: 'ins-c3', category: 'Volémie', label: 'Débuter le remplissage par cristalloïde isotonique (NaCl 0,9 % ou équilibré : ~1 L sur 1 h puis adapter)', required: true },
        { id: 'ins-c4', category: 'Insuline', label: 'Insuline rapide IVSE : 0,1 UI/kg/h (sans bolus obligatoire chez l’adulte ; 0,05–0,1 UI/kg/h si K⁺ limite ou sujet fragile)', required: true },
        { id: 'ins-c5', category: 'Cause', label: 'Rechercher le facteur déclenchant (infection, oubli/arrêt insuline, SCA, grossesse, inhibiteur SGLT2)', required: true },
      ],
    },
    {
      id: 'ins-b2',
      number: 2,
      title: 'Surveillance & piège du glucose (G5 % / G10 %)',
      tone: 'action',
      nodes: [
        {
          id: 'ins-n-k',
          title: 'Supplémentation potassique dynamique (ADA/EASD 2024)',
          summary: 'L’insuline fait rentrer K⁺ dans les cellules : anticiper la chute même si K⁺ initial est normal !',
          details: [
            'K⁺ < 3,3–3,5 mmol/L : STOP insuline / attendre correction, KCl IV sous scope.',
            'K⁺ 3,5 – 5,0 mmol/L : supplémentation KCl systématique (20–30 mmol par litre de perfusion) pour maintenir K⁺ entre 4 et 5 mmol/L.',
            'K⁺ > 5,0–5,2 mmol/L : pas d’apport K⁺, recontrôler toutes les 2 h.',
          ],
        },
        {
          id: 'ins-n-dextrose',
          title: 'Ajouter du glucosé dès glycémie ≤ 14 mmol/L (2,5 g/L)',
          badge: 'Anti-hypo',
          severity: 'warning',
          summary: 'L’acidocétose se corrige plus lentement que la glycémie : NE PAS couper l’insuline trop tôt !',
          details: [
            'Maintenir l’insuline IVSE (souvent 0,05 UI/kg/h) avec perfusion de G5 % ou G10 % en parallèle pour maintenir glycémie ≈ 8–11 mmol/L jusqu’à disparition de la cétose.',
          ],
        },
      ],
    },
    {
      id: 'ins-b3',
      number: 3,
      title: 'Critères de résolution & relais sous-cutané (chevauchement 1–2 h !)',
      tone: 'info',
      nodes: [
        {
          id: 'ins-n-res',
          title: 'ACD résolue quand TOUS les critères sont réunis',
          summary: 'Glycémie < 11 mmol/L ET cétonémie < 0,6 mmol/L ET pH ≥ 7,30 (ou HCO₃⁻ ≥ 18 mmol/L).',
        },
        {
          id: 'ins-n-sc',
          title: 'Relais basal-bolus SC sans rebond d’acidocétose',
          badge: 'Piège',
          severity: 'critical',
          summary: 'TOUJOURS administrer la basale SC 1 à 2 h AVANT d’arrêter l’insuline rapide IVSE !',
          details: [
            'Repère hospitalier adulte naïf d’insuline : ≈ 0,4–0,5 UI/kg/j répartis en 50 % basale + 50 % bolus repas (adapter si IR, sujet âgé, corticoïdes).',
            'Chez un patient déjà traité : reprendre souvent la dose antérieure si bien équilibrée (en adaptant au facteur déclenchant).',
          ],
        },
      ],
    },
  ],
  sources: [
    {
      title: 'Hyperglycaemic crises in adults with diabetes: a consensus report',
      organizationOrJournal: 'Diabetes Care / Diabetologia (Umpierrez GE et al., ADA/EASD/JBDS)',
      publicationYear: 2024,
      evidenceType: 'recommandation',
      pmidOrDoi: '38907161 / 10.2337/dci24-001',
    },
  ],
  lastVerifiedAt: '2026-12-28',
};

export const PROTO_CI_THROMBOLYSE_AVC: SheetBrick = {
  id: 'proto-ci-thrombolyse-avc',
  type: 'protocole',
  module: 'points-d-appel',
  title: 'Contre-indications à la thrombolyse IV (AVC ischémique)',
  shortTitle: 'CI thrombolyse AVC',
  subtitle: 'Filtre rapide ESO 2021 : vraies contre-indications vs ce qui n’empêche PAS de thrombolyser',
  keywords: [
    'avc', 'thrombolyse', 'alteplase', 'tenecteplase', 'contre-indication', 'ci',
    'eso 2021', 'inr', 'aod', 'avk', 'neuro', 'hta', 'unv',
  ],
  specialties: ['neuro', 'rea-anesth'],
  contexts: ['urgences', 'rea-bloc'],
  population: 'adult',
  isDemoPhase0: true,
  summaryBanner:
    'Alerte ESO 2021 : l’âge > 80 ans, le diabète, les antiagrégants (même doubles) et la crise convulsive inaugurale ne sont PLUS des contre-indications automatiques.',
  quickToolIds: ['calc-gcs'],
  blocks: [
    {
      id: 'avc-b1',
      number: 1,
      title: 'Check-list des VRAIES contre-indications (altéplase / IVT)',
      tone: 'danger',
      checklist: [
        { id: 'avc-c1', category: 'Imagerie', label: 'Hémorragie intracrânienne à la TDM/IRM (ou lésion ischémique constituée très étendue)', required: true },
        { id: 'avc-c2', category: 'TA', label: 'PA > 185/110 mmHg persistante malgré traitement IV titré avant le bolus', required: true },
        { id: 'avc-c3', category: 'AVK', label: 'Traitement par AVK avec INR ≥ 1,7 (si INR < 1,7 : IVT possible !)', required: true },
        { id: 'avc-c4', category: 'AOD', label: 'Prise d’AOD < 48 h (sauf dosages spécifiques normaux ou protocole de réversion validé)', required: true },
        { id: 'avc-c5', category: 'Hémostase', label: 'Plaquettes < 100 G/L, héparine récente avec TCA allongé ou saignement actif grave', required: true },
        { id: 'avc-c6', category: 'Chir/Trauma', label: 'Chirurgie majeure, traumatisme crânien ou hémorragie grave récents', required: true },
        { id: 'avc-c7', category: 'Vasculaire', label: 'Endocardite infectieuse active ou suspicion de dissection aortique', required: true },
        { id: 'avc-c8', category: 'Glycémie', label: 'Glycémie < 2,8 mmol/L (0,5 g/L) : corriger d’abord (éliminer un mimétisme d’AVC !)', required: true },
      ],
    },
    {
      id: 'avc-b2',
      number: 2,
      title: 'Ce qui N’EST PAS une contre-indication (ESO 2021)',
      tone: 'info',
      nodes: [
        {
          id: 'avc-n-notci',
          title: 'Facteurs longtemps crus à tort excluants',
          summary: 'Ne pas retarder l’appel UNV / la thrombolyse pour ces motifs seuls.',
          details: [
            'Âge > 80 ans, fragilité ou handicap antérieur léger/modéré.',
            'Antiagrégant plaquettaire simple (aspirine, clopidogrel) OU double antiagrégation.',
            'Diabète connu ou hyperglycémie isolée (à traiter en parallèle).',
            'Antécédent d’AVC ou d’infarctus du myocarde ancien.',
            'Anévrisme intracrânien non rompu, microbleeds < 10, leucoaraïose étendue.',
            'Crise convulsive au début (si suspicion forte d’AVC vrai) ou dissection carotidienne.',
          ],
        },
      ],
    },
  ],
  sources: [
    {
      title: 'European Stroke Organisation (ESO) guidelines on intravenous thrombolysis for acute ischaemic stroke',
      organizationOrJournal: 'European Stroke Journal (Berge E, Whiteley W, Audebert H et al.)',
      publicationYear: 2021,
      evidenceType: 'recommandation',
      pmidOrDoi: '33602055 / 10.1177/2396987321989865',
    },
  ],
  lastVerifiedAt: '2026-12-28',
};

export const PROTO_CAUSTIQUES: SheetBrick = {
  id: 'proto-caustiques',
  type: 'protocole',
  module: 'points-d-appel',
  title: 'Ingestion de substances corrosives (caustiques)',
  shortTitle: 'Caustiques',
  subtitle: 'Interdits absolus, gravité respiratoire/digestive, TDM TAP vs FOGD (Chirica, Lancet 2017)',
  keywords: [
    'caustique', 'corrosif', 'acide', 'base', 'javel', 'soude', 'destop',
    'intoxication', 'toxico', 'lavage gastrique', 'fogd', 'captv',
    'charbon', 'charbon active',
  ],
  specialties: ['toxico', 'hepato-digestif', 'rea-anesth'],
  contexts: ['urgences', 'rea-bloc'],
  population: 'both',
  isDemoPhase0: true,
  summaryBanner:
    'INTERDITS ABSOLUS : ni vomissements provoqués, ni lavage gastrique, ni charbon actif, ni tentative de neutralisation acide/base !',
  blocks: [
    {
      id: 'cau-b1',
      number: 1,
      title: 'Gestes formellement INTERDITS',
      tone: 'danger',
      nodes: [
        {
          id: 'cau-n-bans',
          title: 'Ne JAMAIS aggraver les lésions œsogastriques',
          badge: 'Interdit',
          severity: 'critical',
          details: [
            'JAMAIS faire vomir (double brûlure œsophagienne + inhalation bronchique).',
            'JAMAIS de lavage gastrique ni de pose de sonde gastrique à l’aveugle (risque de perforation).',
            'JAMAIS de charbon actif (inefficace sur les caustiques et gêne l’endoscopie).',
            'JAMAIS de neutralisation acide/base (réaction exothermique = aggravation thermique majeure !).',
            'JAMAIS d’eau ou de lait en grande quantité.',
          ],
        },
      ],
    },
    {
      id: 'cau-b2',
      number: 2,
      title: 'Évaluation immédiate & stratégie (Lancet 2017)',
      tone: 'action',
      nodes: [
        {
          id: 'cau-n-airway',
          title: '1 · Priorité voies aériennes & hémodynamique',
          severity: 'critical',
          summary: 'Dyspnée, dysphonie, stridor, hypersialorrhée → alerte réanimation / ORL (intubation vigile/précoce si œdème laryngé !).',
        },
        {
          id: 'cau-n-nature',
          title: '2 · Identifier le produit & contacter le CAPTV',
          summary: 'Noter pH, volume, concentration, heure, caractère volontaire/accidentel (photo du flacon / FDS).',
          details: [
            'Bases fortes (soude, déboucheurs, ammoniac) : nécrose de liquéfaction pénétrante, atteinte œsophagienne souvent profonde.',
            'Acides forts (détartrants, acide chlorhydrique) : nécrose de coagulation, atteinte gastrique / pylorique fréquente.',
            'Eau de Javel diluée domestique : souvent peu lésionnelle, mais Javel concentrée / berlingot = risque sévère.',
            'L’absence de brûlure buccale N’ÉLIMINE JAMAIS une lésion œsophagienne ou gastrique !',
          ],
        },
        {
          id: 'cau-n-img',
          title: '3 · Bilan & imagerie (TDM TAP injecté / FOGD)',
          summary: 'Selon la gravité clinique et le protocole local : le TDM TAP injecté évalue la nécrose transmurale avant décision chirurgicale (Chirica 2017).',
          details: [
            'Biologie : NFS, ionogramme, créat, GDS/ABG + lactates (acidose métabolique / hyperlactatémie = signe de nécrose sévère), bilan hépatique, hémostase, groupe/RAI.',
            'À jeun strict, antalgiques IV titrés, avis précoce réa / chirurgie digestive / gastroentérologue / psychiatrie si ingestion volontaire.',
          ],
        },
      ],
    },
    {
      id: 'cau-b3',
      number: 3,
      title: 'Et le charbon activé : quand PEUT-ON l’utiliser (hors caustiques) ?',
      tone: 'info',
      nodes: [
        {
          id: 'cau-n-charcoal-why-no',
          title: 'Pourquoi JAMAIS sur les caustiques ?',
          badge: 'CI absolue',
          severity: 'critical',
          summary: 'Inefficace, dangereux pour les voies aériennes et empêche l’endoscopie digestive.',
          details: [
            'Les acides et bases forts ne sont PAS adsorbés par le charbon activé.',
            'Risque d’inhalation bronchique catastrophique sur des voies aériennes déjà œdématiées ou lésées.',
            'Tapisse la muqueuse œsogastrique et rend la fibroscopie (FOGD) ininterprétable.',
          ],
        },
        {
          id: 'cau-n-charcoal-when',
          title: 'Indications, délai & dose (hors caustiques — AACT / EAPCCT 2005)',
          badge: '< 1 h',
          severity: 'info',
          summary: 'Uniquement sur toxique adsorbable, idéalement dans la 1re heure et voies aériennes PROTÉGÉES.',
          details: [
            'Délai : maximum d’efficacité < 1 heure après l’ingestion d’une dose potentiellement toxique (discutable jusqu’à 2–4 h pour formes à libération prolongée, anticholinergiques/opioïdes ralentissant la vidange gastrique ou ingestion massive).',
            'Posologie unique : adulte 50 g · enfant 1 g/kg (max 50 g). Multidose réservée à des indications précises (carbamazépine, dapsone, phénobarbital, quinine, théophylline).',
            'Condition vitale absolue : patient parfaitement conscient et coopérant OU voies aériennes protégées (intubé) — jamais si somnolent / trouble de conscience non intubé !',
            'Exemples bien adsorbés : paracétamol (< 1 h), salicylés, antidépresseurs tricycliques, bêtabloquants, inhibiteurs calciques, digoxine, théophylline, carbamazépine.',
          ],
        },
        {
          id: 'cau-n-charcoal-no',
          title: 'Substances NON adsorbées / Contre-indications',
          badge: 'Inefficace / CI',
          severity: 'warning',
          summary: 'Caustiques, alcools, métaux, hydrocarbures — le charbon ne fixe pas ces molécules.',
          details: [
            'Acides et bases forts (caustiques).',
            'Alcools et glycols : éthanol, méthanol, éthylène glycol, isopropanol.',
            'Métaux et ions : fer, lithium, plomb, potassium, sels inorganiques.',
            'Hydrocarbures / solvants pétroliers (risque majeur de pneumopathie d’inhalation).',
            'Cyanures.',
          ],
        },
      ],
    },
  ],
  sources: [
    {
      title: 'Caustic ingestion',
      organizationOrJournal: 'The Lancet (Chirica M, Bonavina L, Kelly MD, Sarfati E, Cattan P)',
      publicationYear: 2017,
      evidenceType: 'revue',
      pmidOrDoi: '28045663 / 10.1016/S0140-6736(16)30313-0',
    },
    {
      title: 'Position paper: Single-dose activated charcoal',
      organizationOrJournal: 'Clinical Toxicology (Chyka PA et al. — AACT / EAPCCT)',
      publicationYear: 2005,
      evidenceType: 'recommandation',
      pmidOrDoi: '15822758',
    },
  ],
  lastVerifiedAt: '2026-12-28',
};

export const PROTO_CONTENTION: SheetBrick = {
  id: 'proto-contention',
  type: 'protocole',
  module: 'points-d-appel',
  title: 'Contention physique / mécanique : cadre & surveillance',
  shortTitle: 'Contention',
  subtitle: 'Dernier recours strictement encadré : éliminer l’organique, prescription horodatée et surveillance vitale',
  keywords: [
    'contention', 'agitation', 'violence', 'isolement', 'legal', 'surveillance',
    'psychiatrie', 'urgences', 'rhabdomyolyse', 'prescription',
  ],
  specialties: ['psychiatrie', 'rea-anesth', 'general'],
  contexts: ['urgences', 'rea-bloc'],
  population: 'adult',
  isDemoPhase0: true,
  summaryBanner:
    'La contention mécanique est une mesure d’EXCEPTION, de dernier recours, prescrite nominativement, limitée dans le temps et réévaluée en continu.',
  blocks: [
    {
      id: 'cnt-b1',
      number: 1,
      title: 'Avant toute contention : éliminer l’organique & désescalader',
      tone: 'danger',
      checklist: [
        { id: 'cnt-c1', category: 'Organique', label: 'Écarter une urgence vitale : hypoglycémie, hypoxie, hypercapnie, fièvre/sepsis, AVC, globe vésical, douleur, sevrage', required: true },
        { id: 'cnt-c2', category: 'Alternative', label: 'Tenter la désescalade verbale, mise au calme et sédation médicamenteuse adaptée si indiquée', required: true },
        { id: 'cnt-c3', category: 'Indication', label: 'Danger grave et imminent pour le patient ou autrui malgré les alternatives', required: true },
      ],
    },
    {
      id: 'cnt-b2',
      number: 2,
      title: 'Cadre légal & traçabilité obligatoire',
      tone: 'info',
      nodes: [
        {
          id: 'cnt-n-law',
          title: 'Prescription médicale nominative, motivée et limitée',
          details: [
            'Indiquer l’heure exacte de début, le motif précis, les mesures alternatives essayées, le type de matériel homologué et la durée maximale avant réévaluation médicale.',
            'Matériel médical conforme uniquement (jamais de liens de fortune, jamais de décubitus ventral contraint !).',
            'Vérifier les poches / objets dangereux et garder une vigilance sur le risque de strangulation / asphyxie positionnelle.',
            'Informer le patient (dès que possible) et tracer la réévaluation régulière et la levée dès cessation du danger.',
          ],
        },
      ],
    },
    {
      id: 'cnt-b3',
      number: 3,
      title: 'Check-list de surveillance (risques vitaux de la contention)',
      tone: 'action',
      checklist: [
        { id: 'cnt-s1', label: 'Constantes régulières (SpO₂, FR, FC, PA, température, vigilance) — ne jamais laisser sans surveillance' },
        { id: 'cnt-s2', label: 'Vérifier perfusion distale, chaleur, pouls, sensibilité et points d’appui aux 4 membres' },
        { id: 'cnt-s3', label: 'Hydratation, élimination urinaire, prophylaxie MTEV si contention prolongée' },
        { id: 'cnt-s4', label: 'Dépister rhabdomyolyse / déshydratation / hyperthermie si lutte motrice intense (CPK, créat, K⁺)' },
        { id: 'cnt-s5', label: 'Réévaluation médicale régulière pour lever la contention le plus tôt possible' },
      ],
    },
  ],
  sources: [
    {
      title: 'Isolement et contention en psychiatrie générale (recommandations de bonne pratique)',
      organizationOrJournal: 'HAS (dernière intention — aucune source internationale équivalente en droit français)',
      publicationYear: 2017,
      evidenceType: 'recommandation',
    },
  ],
  lastVerifiedAt: '2026-12-28',
};

export const PROTO_CMI: SheetBrick = {
  id: 'proto-cmi',
  type: 'protocole',
  module: 'points-d-appel',
  title: 'Certificat Médical Initial (CMI) & ITT pénale',
  shortTitle: 'CMI & ITT',
  subtitle: 'Structure médico-légale rigoureuse : neutralité, dires au conditionnel et calcul de l’ITT',
  keywords: [
    'cmi', 'certificat medical initial', 'itt', 'incapacite totale travail',
    'medico-legal', 'agression', 'violence', 'cnom', 'requisition', 'opj',
  ],
  specialties: ['general', 'trauma'],
  contexts: ['urgences', 'ambulatoire'],
  population: 'both',
  isDemoPhase0: true,
  summaryBanner:
    'Règle d’or : décrire UNIQUEMENT ce que vous constatez, rapporter les dires entre guillemets au conditionnel, ne JAMAIS interpréter la cause ni nommer un auteur.',
  blocks: [
    {
      id: 'cmi-b1',
      number: 1,
      title: 'Check-list des mentions obligatoires',
      tone: 'action',
      checklist: [
        { id: 'cmi-c1', category: 'Identité', label: 'Identité complète du médecin (RPPS, lieu) + identité vérifiée du patient (nom, prénom, date de naissance ; noter « déclare s’appeler » si sans pièce)' },
        { id: 'cmi-c2', category: 'Date', label: 'Date et heure précises de la rédaction et de l’examen clinique' },
        { id: 'cmi-c3', category: 'Dires', label: 'Rapporter les faits allégués au conditionnel et entre guillemets (« Monsieur X déclare avoir été... »), sans qualifier juridiquement ni citer de tiers' },
        { id: 'cmi-c4', category: 'Lésions', label: 'Description objective exhaustive : type (ecchymose, plaie, fracture, hématome), dimensions (cm), forme, couleur, localisation anatomique précise — et absence de lésion si examen normal' },
        { id: 'cmi-c5', category: 'ITT', label: 'Fixer l’ITT pénale (en jours) — sous réserve de complications ultérieures — ou préciser « à réévaluer »' },
        { id: 'cmi-c6', category: 'Remise', label: 'Signature manuscrite ; remis en main propre à l’intéressé (ou à l’OPJ si réquisition), garder un double au dossier médical' },
      ],
    },
    {
      id: 'cmi-b2',
      number: 2,
      title: 'ITT pénale ≠ Arrêt de travail',
      tone: 'info',
      nodes: [
        {
          id: 'cmi-n-itt',
          title: 'Comment estimer l’Incapacité Totale de Travail (ITT) ?',
          summary: 'Durée pendant laquelle la victime subit une gêne notable dans les actes essentiels de la vie courante.',
          details: [
            'Actes visés : se laver, s’habiller, s’alimenter, se déplacer, assurer les fonctions physiologiques, dormir/vie quotidienne (s’applique aussi aux enfants, retraités, chômeurs).',
            'Retentissement psychique aigu objectivable (sidération, anxiété aiguë documentée) peut également être pris en compte.',
            'Seuil pénal indicatif en France (violences volontaires) : ≤ 8 jours (contravention de 5e classe, hors circonstances aggravantes) vs > 8 jours (délit).',
            'Toujours préciser « sauf complication » ; ne jamais antidater ni modifier a posteriori sans réexamen.',
          ],
        },
        {
          id: 'cmi-n-secret',
          title: 'Pièges médico-légaux fréquents',
          badge: 'Prudence',
          severity: 'warning',
          details: [
            'Ne jamais écrire « coup de poing » ou « morsure de chien » comme fait avéré sauf certitude absolue — préférer « plaie compatible avec… » uniquement sur réquisition ou rester purement descriptif.',
            'Mineur ou personne vulnérable suspecte de maltraitance : le signalement au procureur / CRIP déroge au secret médical.',
          ],
        },
      ],
    },
  ],
  sources: [
    {
      title: 'Modèles et recommandations sur la rédaction des certificats médicaux initiaux (violences)',
      organizationOrJournal: 'Conseil National de l’Ordre des Médecins (CNOM) / SFMU',
      publicationYear: 2021,
      evidenceType: 'recommandation',
    },
  ],
  lastVerifiedAt: '2026-12-28',
};

export const SHEET_GESTE_SUTURE: SheetBrick = {
  id: 'sheet-geste-suture',
  type: 'geste',
  module: 'points-d-appel',
  title: 'Suture des plaies — Délais d’ablation des fils & repères',
  shortTitle: 'Suture / Ablation fils',
  subtitle: 'Pense-bête express par localisation anatomique, facteurs retardant l’ablation et check-list pré-suture',
  keywords: [
    'suture', 'plaie', 'fils', 'agrafes', 'ablation', 'delai', 'visage',
    'cuir chevelu', 'articulation', 'tetanos', 'geste', 'petite chirurgie',
  ],
  specialties: ['dermato-chir', 'trauma', 'general'],
  contexts: ['urgences', 'ambulatoire'],
  population: 'both',
  isDemoPhase0: true,
  summaryBanner:
    '⚡ RAPPEL TÉTANOS D’EMBLÉE (avant tout, vérifier le statut vaccinal + Ig si plaie à risque et schéma incomplet) · Gants propres non stériles acceptés pour plaies simples (SFMU 2017) · Visage 3–5 j · Cuir chevelu / MS 7–10 j · Tronc / MI 10–14 j · Articulations 14–21 j.',
  blocks: [
    {
      id: 'sut-b0-tetanos',
      number: 1,
      title: 'Rappel Tétanos & Gants / Asepsie (SFMU 2017)',
      tone: 'danger',
      checklist: [
        { id: 'sut-c4', label: 'RAPPEL TÉTANOS : vérifier et mettre à jour le statut antitétanique (+ immunoglobulines antitétaniques si plaie à risque et schéma incomplet ou inconnu !)', required: true },
        { id: 'sut-c0', label: 'Gants propres non stériles (SFMU 2017 / Perelman Ann Emerg Med 2004) : NON inférieurs aux gants stériles pour suturer les plaies simples non compliquées aux urgences !', required: false },
        { id: 'sut-c0b', label: 'Gants STÉRILES réservés aux plaies profondes / articulaires / tendineuses, corps étrangers complexes ou patients immunodéprimés.', required: false },
      ],
    },
    {
      id: 'sut-b1',
      number: 2,
      title: 'Délais d’ablation des fils non résorbables / agrafes',
      tone: 'action',
      nodes: [
        { id: 'sut-z1', title: 'Visage (paupières, nez, lèvres, front)', badge: '3 – 5 j', severity: 'info', summary: 'Vascularisation maximale + enjeu esthétique : ablation précoce pour éviter les marques en échelle (renforcer avec Steri-Strip).' },
        { id: 'sut-z2', title: 'Cou', badge: '5 – 7 j', summary: 'Peau fine bien vascularisée (plutôt 7 j sur les plis soumis à tension).' },
        { id: 'sut-z3', title: 'Cuir chevelu (fils ou agrafes)', badge: '7 – 10 j', summary: 'Bonne vascularisation mais tension modérée ; penser au peigne / marquage pour retrouver les fils noirs ou agrafes.' },
        { id: 'sut-z4', title: 'Membres supérieurs (bras, avant-bras)', badge: '7 – 10 j', summary: 'Tension modérée, vascularisation correcte.' },
        { id: 'sut-z5', title: 'Tronc (thorax, abdomen, dos)', badge: '10 – 14 j', summary: 'Forte tension respiratoire et posturale (plutôt 12–14 j sur le dos).' },
        { id: 'sut-z6', title: 'Membres inférieurs (jambes, dos main/pied)', badge: '10 – 14 j', summary: 'Vascularisation moindre et œdème déclive ralentissant la cicatrisation.' },
        { id: 'sut-z7', title: 'Articulations, paumes et plantes', badge: '14 – 21 j', severity: 'warning', summary: 'Haute tension mécanique permanente : ne pas retirer avant J14 (envisager ablation 1 fil sur 2 ou attelle de repos).' },
      ],
    },
    {
      id: 'sut-b2',
      number: 3,
      title: 'Facteurs imposant de prolonger (+3 à 7 jours)',
      tone: 'info',
      nodes: [
        {
          id: 'sut-delay',
          title: 'Retard de cicatrisation attendu',
          details: [
            'Diabète, artériopathie oblitérante (AOMI), dénutrition, âge très avancé, tabagisme actif.',
            'Corticothérapie systémique au long cours, chimiothérapie / immunosuppresseurs.',
            'Plaie contuse, délabrée, sous forte tension ou sans plan sous-cutané profond.',
            'Option sûre en zone à risque : ablation alternée (1 point sur 2) + Steri-Strip de soutien.',
          ],
        },
      ],
    },
    {
      id: 'sut-b3',
      number: 4,
      title: 'Check-list sécurité avant de fermer',
      tone: 'info',
      checklist: [
        { id: 'sut-c1', label: 'Explorer la sensibilité distale, la motricité / tendons (contre résistance) et la vascularisation AVANT anesthésie locale', required: true },
        { id: 'sut-c2', label: 'Éliminer corps étranger (verre, métal → radio ?), atteinte articulaire ou morsure à haut risque infectieux (ne pas suturer hermétiquement !)', required: true },
        { id: 'sut-c3', label: 'Lavage abondant au sérum physiologique sous pression douce + parage si tissus dévitalisés', required: true },
        { id: 'sut-c5', label: 'Consignes écrites : date d’ablation, signes d’infection (rougeur extensive, chaleur, pus, fièvre), protection solaire 1 an', required: true },
      ],
    },
  ],
  sources: [
    {
      title: 'Recommandations formalisées d’experts : Plaies aiguës en structure d’urgence (asepsie & gants non stériles)',
      organizationOrJournal: 'SFMU',
      publicationYear: 2017,
      evidenceType: 'recommandation',
    },
    {
      title: 'Sterile versus nonsterile gloves for repair of uncomplicated lacerations in the emergency department',
      organizationOrJournal: 'Annals of Emergency Medicine (Perelman VS et al.)',
      publicationYear: 2004,
      evidenceType: 'essai-randomise',
    },
    {
      title: 'Emergency medicine evidence-based review on wound closure and suture removal timing',
      organizationOrJournal: 'Journal of Emergency Medicine / RCEM Learning (synthèse)',
      publicationYear: 2020,
      evidenceType: 'revue',
    },
  ],
  lastVerifiedAt: '2026-12-29',
};

export const PROTO_HNF: SheetBrick = {
  id: 'proto-hnf',
  type: 'protocole',
  module: 'points-d-appel',
  title: 'Anticoagulation par HNF (IVSE / SC) & Protamine',
  shortTitle: 'HNF & Protamine',
  subtitle: 'Schémas bolus/IVSE, cibles anti-Xa ou TCA à H4–H6, surveillance TIH et neutralisation par Protamine',
  keywords: [
    'hnf', 'heparine', 'non fractionnee', 'ivse', 'seringue electrique', 'calciparine',
    'tca', 'anti-xa', 'protamine', 'antidote', 'surdosage', 'clcr 30', 'tih', 'plaquettes',
  ],
  specialties: ['hemato', 'cardio', 'nephro', 'rea-anesth'],
  contexts: ['urgences', 'rea-bloc'],
  population: 'adult',
  isDemoPhase0: true,
  summaryBanner:
    'Choix de référence si ClCr < 30 mL/min, choc, risque hémorragique majeur ou besoin de réversibilité rapide (demi-vie courte ~1–2 h · antidote : Protamine).',
  quickToolIds: ['calc-hnf', 'calc-4t-hit', 'calc-hbpm'],
  blocks: [
    {
      id: 'hnf-b1',
      number: 1,
      title: 'Quand préférer l’HNF aux HBPM ?',
      tone: 'action',
      nodes: [
        {
          id: 'hnf-n-ind',
          title: 'Indications privilégiées',
          details: [
            'Insuffisance rénale sévère (ClCr < 30 mL/min, dialyse) : élimination non rénale prédominante.',
            'Risque hémorragique élevé ou geste invasif / chirurgie imminente (arrêt rapide + réversibilité par protamine).',
            'EP à haut risque / choc obstructif ou période péri-thrombolyse.',
            'Obésité extrême ou hémodynamique très instable (absorption SC aléatoire → privilégier IVSE).',
          ],
        },
      ],
    },
    {
      id: 'hnf-b2',
      number: 2,
      title: 'Schéma curatif IVSE (repères adulte)',
      tone: 'info',
      nodes: [
        {
          id: 'hnf-n-mtev',
          title: 'MTEV (EP / TVP)',
          summary: 'Bolus IV 80 UI/kg puis 18 UI/kg/h IVSE (adapter au poids réel et au protocole local).',
          invokeToolIds: ['calc-hnf'],
        },
        {
          id: 'hnf-n-sca',
          title: 'SCA / cardiologie (dose plus basse)',
          summary: 'Bolus IV 60 UI/kg (max 4 000 UI) puis 12 UI/kg/h IVSE (max 1 000 UI/h) — cible anti-Xa / TCA plus prudente.',
          invokeToolIds: ['calc-hnf'],
        },
        {
          id: 'hnf-n-sc',
          title: 'Alternative SC (Calciparine)',
          summary: 'Si pas de VVP : dose initiale ≈ 250 UI/kg × 2/j (ou 500 UI/kg/j répartis en 2–3 inj.), à adapter sur anti-Xa/TCA.',
          invokeToolIds: ['calc-hnf'],
        },
      ],
    },
    {
      id: 'hnf-b3',
      number: 3,
      title: 'Surveillance biologique & TIH',
      tone: 'action',
      nodes: [
        {
          id: 'hnf-n-lab',
          title: 'Contrôle à H4–H6 après bolus ou changement de débit',
          details: [
            'Anti-Xa HNF (à privilégier quand disponible) : cible usuelle 0,3 – 0,7 UI/mL.',
            'Ratio TCA (variable selon réactif du labo) : cible usuelle 1,5 – 2,5 × témoin (souvent 2–3 selon protocole).',
            'Rechercher l’état d’équilibre dès 2 contrôles successifs dans la cible → puis contrôle quotidien.',
          ],
        },
        {
          id: 'hnf-n-tih',
          title: 'Plaquettes (risque TIH PLUS élevé qu’avec les HBPM !)',
          badge: '2×/sem',
          severity: 'warning',
          summary: 'NFS avant J0 puis 2×/semaine pendant 1 mois (score 4T immédiat si chute > 30–50 % ou thrombose paradoxale).',
          invokeToolIds: ['calc-4t-hit'],
        },
      ],
    },
    {
      id: 'hnf-b4',
      number: 4,
      title: 'Neutralisation en urgence : Sulfate de Protamine',
      tone: 'danger',
      nodes: [
        {
          id: 'hnf-n-prot',
          title: 'Règle : 1 mg de protamine neutralise ~100 UI d’HNF récente',
          badge: 'Antidote',
          severity: 'critical',
          details: [
            'Calculer sur la quantité d’HNF reçue dans les 2 à 3 dernières heures (arrêt immédiat de l’IVSE !).',
            'Si bolus très récent (< 30 min) : 1 mg / 100 UI ; entre 30–60 min : ~0,5 mg / 100 UI ; au-delà de 2 h : ~0,25 mg / 100 UI (max 50 mg en une fois).',
            'Administration IV LENTE (sur ≥ 10 min) : risque d’hypotension brutale, bradycardie et réaction anaphylactique sévère (allergie poisson / insuline NPH / exposition antérieure).',
            'Contrôler TCA / anti-Xa 15–30 min après l’injection.',
          ],
        },
      ],
    },
  ],
  sources: [
    {
      title: 'Recommandations sur la surveillance des héparines et le diagnostic de TIH',
      organizationOrJournal: 'GFHT / ANSM',
      publicationYear: 2019,
      evidenceType: 'recommandation',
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
};

export const PROTO_AOD: SheetBrick = {
  id: 'proto-aod',
  type: 'protocole',
  module: 'points-d-appel',
  title: 'Anticoagulants oraux directs (AOD) : rein, indications & réversion',
  shortTitle: 'AOD (protocole)',
  subtitle: 'Apixaban, Rivaroxaban, Dabigatran, Édoxaban — Cockcroft-Gault, CI absolues, saignement grave & fenêtres GIHP',
  keywords: [
    'aod',
    'aco',
    'doac',
    'apixaban',
    'eliquis',
    'rivaroxaban',
    'xarelto',
    'dabigatran',
    'pradaxa',
    'edoxaban',
    'lixiana',
    'reversion',
    'idarucizumab',
    'praxbind',
    'ccp',
    'gihp',
    'ehra',
  ],
  specialties: ['hemato', 'cardio', 'nephro'],
  contexts: ['urgences', 'ambulatoire', 'rea-bloc'],
  population: 'adult',
  isDemoPhase0: true,
  summaryBanner:
    'Adapter les AOD sur Cockcroft-Gault (jamais CKD-EPI aveugle). Ne jamais prescrire d’AOD sur valve mécanique, rétrécissement mitral modéré-sévère ou SAPL triple positif. Surveillance rénale EHRA : tous les ClCr/10 mois si ClCr < 60 mL/min.',
  quickToolIds: ['calc-aod', 'calc-cockcroft', 'calc-cha2ds2-va'],
  blocks: [
    {
      id: 'aod-b1',
      number: 1,
      title: 'Contre-indications absolues (tous les AOD)',
      tone: 'danger',
      nodes: [
        {
          id: 'aod-n-ci',
          title: 'Situations où les AVK restent obligatoires',
          severity: 'critical',
          details: [
            'Valve cardiaque mécanique.',
            'Rétrécissement mitral modéré à sévère.',
            'Syndrome des antiphospholipides (SAPL) triple positif.',
            'Insuffisance hépatique Child-Pugh C (ou B avec coagulopathie pour rivaroxaban), grossesse et allaitement.',
            'Dabigatran strictement contre-indiqué si ClCr < 30 mL/min · Anti-Xa non recommandés si ClCr < 15 mL/min (RCP Europe).',
          ],
        },
      ],
    },
    {
      id: 'aod-b2',
      number: 2,
      title: 'Synthèse des adaptations rénales (FA & MTEV)',
      tone: 'action',
      nodes: [
        {
          id: 'aod-n-dose',
          title: 'Utiliser le calculateur inline AOD & rein',
          summary: 'Vérifie instantanément les seuils de Cockcroft-Gault, critères 2/3 de l’apixaban, poids/P-gp et rythme de suivi EHRA.',
          invokeToolIds: ['calc-aod', 'calc-cockcroft'],
          details: [
            'Apixaban (27 % rénal) : FA 5 mg × 2 (2,5 × 2 si ClCr 15–29 ou ≥ 2/3 critères : âge ≥ 80, poids ≤ 60, créat ≥ 133 µmol/L).',
            'Rivaroxaban (33 % rénal) : FA 20 mg/j au repas (15 mg/j si ClCr 15–49).',
            'Édoxaban (50 % rénal) : 60 mg/j (30 mg/j si ClCr 15–49, poids ≤ 60 ou inhibiteur fort P-gp ; alerte si FA et ClCr > 95).',
            'Dabigatran (80 % rénal) : CI < 30 mL/min ; 150 × 2 (110 × 2 si ≥ 80 ans, vérapamil ou ClCr 30–49 + risque hémorragique).',
          ],
        },
      ],
    },
    {
      id: 'aod-b3',
      number: 3,
      title: 'Saignement grave & réversion (GIHP)',
      tone: 'danger',
      nodes: [
        {
          id: 'aod-n-rev',
          title: 'Conduite d’urgence devant une hémorragie sévère sous AOD',
          severity: 'critical',
          details: [
            'Dabigatran : antidote spécifique = idarucizumab (Praxbind) 5 g IV (2 × 2,5 g en bolus).',
            'Anti-Xa (apixaban, rivaroxaban, édoxaban) : concentré de complexe prothrombinique (CCP non activé 25–50 UI/kg) ou andexanet alfa selon disponibilité et protocole local/GIHP.',
            'Charbon activé si dernière prise récente (< 2–4 h), compression mécanique, contrôle du saignement et réanimation volémique.',
          ],
        },
      ],
    },
    {
      id: 'aod-b4',
      number: 4,
      title: 'Péri-opératoire (repères GIHP)',
      nodes: [
        {
          id: 'aod-n-periop',
          title: 'Fenêtres d’arrêt sans relais HBPM systématique',
          details: [
            'Anti-Xa (apixaban, rivaroxaban, édoxaban) : dernière prise à J−3 (chirurgie haut risque hémorragique) ou J−2 (risque intermédiaire) ; pas de relais HBPM systématique.',
            'Dabigatran : fenêtre plus longue si ClCr 30–49 mL/min (jusqu’à J−5 pour haut risque hémorragique) !',
          ],
        },
      ],
    },
  ],
  sources: [
    {
      title: '2021 EHRA Practical Guide on the Use of Non-Vitamin K Antagonist Oral Anticoagulants in Patients with Atrial Fibrillation',
      organizationOrJournal: 'EP Europace (Steffel J et al. / EHRA)',
      publicationYear: 2021,
      evidenceType: 'recommandation',
    },
    {
      title: '2024 ESC Guidelines for the management of atrial fibrillation',
      organizationOrJournal: 'European Heart Journal (ESC)',
      publicationYear: 2024,
      evidenceType: 'recommandation',
    },
  ],
  lastVerifiedAt: '2026-12-29',
};

export const PROTO_ANTIDIABETICS_RENAL: SheetBrick = {
  id: 'proto-antidiabetics-renal',
  type: 'protocole',
  module: 'points-d-appel',
  title: 'Antidiabétiques, insuffisance rénale & effets secondaires',
  shortTitle: 'Antidiabétiques & rein',
  subtitle: 'Adaptation par classe selon DFG (KDIGO 2022), « Sick-Day Rules » et pièges d’urgence (acidose lactique, ACD euglycémique)',
  keywords: [
    'antidiabetique',
    'diabete',
    'metformine',
    'isglt2',
    'gliflozine',
    'glp1',
    'idpp4',
    'sulfamides',
    'glinides',
    'repaglinide',
    'dfg',
    'sick day',
    'acidocetose euglycemique',
    'kdigo',
  ],
  specialties: ['endocrino', 'nephro'],
  contexts: ['urgences', 'ambulatoire', 'rea-bloc'],
  population: 'adult',
  isDemoPhase0: true,
  summaryBanner:
    'En situation aiguë (sepsis, choc, hypoxie, vomissements, jeûne/chirurgie) : suspendre Metformine (acidose lactique), iSGLT2 (acidocétose euglycémique — J−3 avant chirurgie !) et sulfamides (hypoglycémies prolongées).',
  quickToolIds: ['calc-antidiabetics-renal', 'calc-ckd-epi'],
  blocks: [
    {
      id: 'adb-b1',
      number: 1,
      title: 'Règles de suspension en situation aiguë (« Sick-Day Rules »)',
      tone: 'danger',
      nodes: [
        {
          id: 'adb-n-sick',
          title: 'Les 3 classes à suspendre immédiatement en urgence / chirurgie',
          severity: 'critical',
          details: [
            'Metformine : risque d’acidose lactique si hypoxie, choc, sepsis, déshydratation ou IRA (suspendre aussi si produit de contraste iodé avec DFG bas).',
            'iSGLT2 (empagliflozine, dapagliflozine) : risque d’ACIDOCÉTOSE EUGLYCÉMIQUE (glycémie parfois normale < 2 g/L !). Arrêt J−3 avant chirurgie majeure.',
            'Sulfamides hypoglycémiants : risque d’hypoglycémie sévère et prolongée si jeûne ou IRA.',
          ],
        },
        {
          id: 'adb-n-glp1',
          title: 'Analogues GLP-1 avant anesthésie générale',
          severity: 'warning',
          details: ['Vidange gastrique ralentie → risque accru de régurgitation/inhalation lors de l’induction anesthésique ; évaluer la fenêtre d’arrêt et le risque estomac plein.'],
        },
      ],
    },
    {
      id: 'adb-b2',
      number: 2,
      title: 'Adaptation rapide par classe selon DFG (KDIGO 2022)',
      tone: 'action',
      nodes: [
        {
          id: 'adb-n-calc',
          title: 'Ouvrir le calculateur d’adaptation rénale des antidiabétiques',
          invokeToolIds: ['calc-antidiabetics-renal', 'calc-ckd-epi'],
          details: [
            'Metformine : CI < 30 · max 1 000 mg/j si 30–44 (ne pas initier) · max 2 000 mg/j si 45–59.',
            'iSGLT2 : initiation & poursuite si DFG ≥ 20 (néphro/cardioprotection) ; baisse initiale réversible −10 à −20 % du DFG attendue.',
            'iDPP-4 : linagliptine sans adaptation à tout DFG · sitagliptine 100 / 50 / 25 mg · vildagliptine 50×2 / 50×1.',
            'Sulfamides : arrêter si DFG < 30 (éviter glibenclamide dès < 60).',
            'Glinides (répaglinide) : utilisable même < 30 à faible dose (élimination hépatique).',
            'Insuline : réduire de 25–50 % si DFG < 30–45 mL/min.',
          ],
        },
      ],
    },
    {
      id: 'adb-b3',
      number: 3,
      title: 'Effets secondaires majeurs à connaître aux urgences',
      nodes: [
        {
          id: 'adb-n-se',
          title: 'Check-list rapide par classe',
          details: [
            'Metformine : troubles digestifs, carence en vitamine B12, acidose lactique.',
            'iSGLT2 : mycoses génitales, hypovolémie/hypotension orthostatique, ACD euglycémique, rare gangrène de Fournier.',
            'GLP-1 : nausées/vomissements, lithiase biliaire, gastroparésie, prudence pancréatite.',
            'iDPP-4 : très bien tolérés ; rares pancréatites et pemphigoïde bulleuse.',
            'Sulfamides / Glinides / Insuline : hypoglycémies (prolongées pour sulfamides), prise de poids.',
          ],
        },
      ],
    },
  ],
  sources: [
    {
      title: 'KDIGO 2022 Clinical Practice Guideline for Diabetes Management in Chronic Kidney Disease',
      organizationOrJournal: 'Kidney International (KDIGO)',
      publicationYear: 2022,
      evidenceType: 'recommandation',
    },
    {
      title: 'Standards of Care in Diabetes — 2024',
      organizationOrJournal: 'Diabetes Care (ADA)',
      publicationYear: 2024,
      evidenceType: 'recommandation',
    },
  ],
  lastVerifiedAt: '2026-12-29',
};

export const PROTOCOL_SHEETS: SheetBrick[] = [
  PROTO_HBPM,
  PROTO_HNF,
  PROTO_AOD,
  PROTO_ANTIDIABETICS_RENAL,
  PROTO_INSULINE,
  PROTO_CI_THROMBOLYSE_AVC,
  PROTO_CAUSTIQUES,
  PROTO_CONTENTION,
  PROTO_CMI,
  SHEET_GESTE_SUTURE,
];
