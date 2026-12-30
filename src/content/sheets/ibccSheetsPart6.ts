import type { SheetBrick } from '../../core/types/knowledge';

/**
 * Lot 6 — Fiche profonde EBM & mécanistique : Hyperéosinophilie sans point d'appel & Syndrome hyperéosinophilique (SHE).
 * Sources strictement EBM (hors ECN/EDN) : ICOG-EO 2023 (Valent et al., Allergy),
 * PNDS CEREO / HAS 2022, British Society for Haematology 2017, Shomali & Gotlib (Am J Hematol 2024).
 * Aucun PMID/DOI inventé. Marqué `isDemoPhase0: true` jusqu'à validation clinique humaine finale.
 */

export const SHEET_HYPEREOSINOPHILIA: SheetBrick = {
  id: 'sheet-hypereosinophilia',
  type: 'point-d-appel',
  module: 'points-d-appel',
  title: 'Hyperéosinophilie sans point d’appel & SHE',
  shortTitle: 'Hyperéosinophilie',
  subtitle:
    'Démarche EBM (ICOG-EO 2023 / CEREO) : seuils, dépistage cardiaque systématique (fibrose de Löffler), piège anguillulose maligne, 5 tiroirs étiologiques & bilan gradué',
  keywords: [
    'hypereosinophilie',
    'eosinophilie',
    'eosinophiles',
    'eosino',
    'she',
    'hes',
    'heus',
    'loffler',
    'fibrose myocardique',
    'fibrose endomyocardique',
    'myocardite',
    'dress',
    'gepa',
    'churg strauss',
    'parasitose',
    'anguillulose',
    'strongyloides',
    'ivermectine',
    'toxocarose',
    'fip1l1',
    'pdgfra',
    'imatinib',
    'abpa',
    'vitamine b12',
    'tryptase',
    'mepolizumab',
  ],
  specialties: ['hemato', 'infectio', 'cardio', 'pneumo'],
  contexts: ['urgences', 'ambulatoire', 'rea-bloc'],
  population: 'both',
  isDemoPhase0: true,
  summaryBanner:
    'Dès ≥ 1,5 G/L : recontrôler la NFS mais NE PAS attendre pour dépister le CŒUR (ECG + Troponine hs + NT-proBNP systématiques — fibrose de Löffler souvent silencieuse !) et écarter médicament/DRESS + anguillulose (ivermectine avant TOUTE corticothérapie si séjour tropical, même ancien).',
  quickToolIds: ['calc-troponin-esc', 'calc-qtc'],
  blocks: [
    {
      id: 'he-1-checklist',
      number: 1,
      title: 'Check-list des premières minutes & Seuils (ICOG-EO 2023 / CEREO)',
      subtitle: 'Ne jamais confondre éosinophilie modérée, hyperéosinophilie (HE) et syndrome hyperéosinophilique (SHE)',
      tone: 'action',
      nodes: [
        {
          id: 'he-1-defs',
          title: 'Les 4 seuils officiels à connaître (en valeur ABSOLUE, jamais en %)',
          children: [
            {
              id: 'he-1-d1',
              title: 'Éosinophilie modérée : 0,5 – 1,49 G/L',
              summary: 'Souvent réactionnelle (médicament, atopie, parasitose). Recontrôler la NFS avant de lancer un bilan lourd en l’absence de symptôme.',
            },
            {
              id: 'he-1-d2',
              title: 'Hyperéosinophilie (HE) : ≥ 1,5 G/L',
              severity: 'warning',
              summary: 'Définition formelle d’HE : persistance ≥ 1,5 G/L sur 2 contrôles à ≥ 1 mois d’intervalle SI patient totalement asymptomatique. Dès signes viscéraux : bilan et prise en charge IMMÉDIATS sans attendre 1 mois !',
            },
            {
              id: 'he-1-d3',
              title: 'Hyperéosinophilie sévère : ≥ 5,0 G/L',
              severity: 'critical',
              summary: 'Urgence diagnostique et de dépistage viscéral immédiat (risque majeur de myocardite / thrombose / atteinte neurologique).',
            },
            {
              id: 'he-1-d4',
              title: 'Syndrome hyperéosinophilique (SHE / HES)',
              summary: 'Association d’une HE ≥ 1,5 G/L ET d’une atteinte d’organe attribuable aux éosinophiles (cœur, poumon, peau, nerf, tube digestif, thrombose), après élimination d’une cause réactionnelle traitable.',
            },
          ],
        },
        {
          id: 'he-1-reflex',
          title: 'Réflexes immédiats au lit du malade (dès ≥ 1,5 G/L)',
          details: [
            '1. Recontrôler la NFS en urgence + frottis sanguin (morphologie des éosinophiles, blastes, myélémie, dysplasie).',
            '2. Dépistage cardiaque SYSTÉMATIQUE même sans douleur ni dyspnée : ECG + Troponine hs + NT-proBNP.',
            '3. Interrogatoire médicamenteux exhaustif sur les 6 derniers mois (y compris automédication, IPP, AINS, phytothérapie, antiépileptiques, allopurinol, antibiotiques).',
            '4. Interrogatoire voyages / séjours tropicaux ou Outre-mer MÊME TRÈS ANCIENS (> 20–30 ans) → risque d’anguillulose !',
            '5. Examen dirigé des organes cibles : peau (rash, œdème visage = DRESS ?), poumon (asthme/dyspnée), cœur (souffle, IC), nerf (mononeuropathie, déficit focal), rate/adénopathies.',
          ],
        },
      ],
    },
    {
      id: 'he-2-redflags',
      number: 2,
      title: 'Urgences viscérales (« Can’t Miss ») — Le Cœur en priorité !',
      subtitle: 'Toute atteinte viscérale aiguë transforme une simple HE en urgence thérapeutique',
      tone: 'danger',
      nodes: [
        {
          id: 'he-2-heart',
          title: 'Atteinte cardiaque à éosinophiles (1re cause de mortalité)',
          badge: 'Critique',
          severity: 'critical',
          summary: 'Myocardite aiguë → phase thrombotique (thrombi apicaux VG/VD) → endocardite fibroblastique de Löffler / fibrose endomyocardique restrictive.',
          details: [
            'Souvent ASYMPTOMATIQUE au stade précoce : ne jamais attendre la dyspnée ou la douleur thoracique pour doser Troponine hs et NT-proBNP !',
            'Troponine hs et/ou NT-proBNP élevés, ou anomalie ECG → ETT en urgence + IRM cardiaque au gadolinium (gold standard non invasif de détection de la fibrose et des thrombi apicaux).',
            'Risque d’embolies systémiques (AVC) sur thrombi intracavitaires : discuter anticoagulation efficace.',
          ],
          invokeToolIds: ['calc-troponin-esc', 'calc-qtc'],
        },
        {
          id: 'he-2-thrombosis',
          title: 'Thromboses artérielles & veineuses multiples',
          severity: 'critical',
          summary: 'Les éosinophiles activés sont puissamment prothrombotiques (AVC, ischémie digitale, TVP/EP atypiques, thrombose porte/mésentérique).',
        },
        {
          id: 'he-2-dress',
          title: 'DRESS syndrome (Drug Reaction with Eosinophilia and Systemic Symptoms)',
          badge: 'Can’t miss',
          severity: 'critical',
          summary: 'Toxidermie grave (délai typique 2–6 semaines après introduction : allopurinol, antiépileptiques, sulfamides, vancomycine, β-lactamines).',
          details: [
            'Signes cardinaux : fièvre élevée, exanthème infiltré + œdème facial, adénopathies, cytolyse hépatique (ALAT ↑), insuffisance rénale, ± myocardite mortelle.',
            'Action n°1 : ARRÊT IMMÉDIAT et définitif du médicament suspect + déclaration pharmacovigilance + avis dermato/réa.',
          ],
        },
        {
          id: 'he-2-pulm-neuro',
          title: 'Atteintes pulmonaires & neurologiques graves',
          summary: 'Pneumopathie aiguë à éosinophiles (MIMANT un SDRA !), asthme aigu grave / GEPA, mononeuropathie multiple, encéphalopathie, AVC.',
        },
        {
          id: 'he-2-strongyloides',
          title: 'PIÈGE MORTEL : Anguillulose maligne sous corticoïdes',
          badge: 'Piège vital',
          severity: 'critical',
          summary: 'Strongyloides stercoralis persiste à vie par auto-infestation. Une corticothérapie sans déparasitage préalable peut déclencher une hyperinfestation disséminée mortelle !',
          details: [
            'Règle absolue : tout patient ayant séjourné en zone tropicale, subtropicale, Outre-mer ou sud de l’Europe rurale (même il y a > 20 ans) doit recevoir IVERMECTINE 200 µg/kg PO avant (ou en même temps que) toute corticothérapie urgente.',
            'Ne jamais attendre le résultat d’un examen parasitologique des selles pour couvrir par ivermectine si une corticothérapie est urgente !',
          ],
        },
      ],
    },
    {
      id: 'he-3-physio',
      number: 3,
      title: 'Physiopathologie : pourquoi les éosinophiles fibrosent le myocarde',
      subtitle: 'De la toxicité granulaire aux 3 stades de Löffler',
      nodes: [
        {
          id: 'he-3-granules',
          title: 'Dégranulation cytotoxique directe (MBP, ECP, EDN, EPO)',
          summary: 'Les protéines cationiques des granules lèsent l’endothélium vasculaire, les cardiomyocytes et les fibres nerveuses, tout en activant la cascade de coagulation.',
          why: 'Contrairement au PNN, l’éosinophile libère des protéines pro-fibrosantes et pro-thrombotiques responsables de lésions tissulaires irréversibles si la dégranulation se prolonge.',
        },
        {
          id: 'he-3-loffler',
          title: 'Les 3 stades de l’atteinte cardiaque de Löffler',
          children: [
            {
              id: 'he-3-s1',
              title: 'Stade 1 — Nécrotique aigu (silencieux ou myocardite)',
              summary: 'Infiltration myocardique et nécrose endocardique → Troponine hs ↑, IRM cardiaque positive. ENCORE RÉVERSIBLE sous traitement.',
            },
            {
              id: 'he-3-s2',
              title: 'Stade 2 — Thrombotique',
              summary: 'Endothélium lésé → formation de thrombi tapissant les apex VG et VD, risque d’embolie artérielle/pulmonaire.',
            },
            {
              id: 'he-3-s3',
              title: 'Stade 3 — Fibrose endomyocardique (fibrose de Löffler)',
              severity: 'critical',
              summary: 'Remplacement fibreux de l’endocarde et des cordages valvulaires → cardiomyopathie restrictive + insuffisance mitrale/tricuspide, largement IRRÉVERSIBLE.',
            },
          ],
        },
        {
          id: 'he-3-mech',
          title: '3 grands mécanismes de production',
          details: [
            'Réactionnel (le plus fréquent) : surproduction d’IL-5 / IL-3 / GM-CSF par des lymphocytes T helper (Th2) stimulés (parasite, médicament, allergie, tumeur).',
            'Clonal myéloïde : réarrangement génique (surtout FIP1L1-PDGFRA, mais aussi PDGFRB, FGFR1, JAK2) → prolifération autonome sensible à l’imatinib pour PDGFRA/PDGFRB.',
            'Lymphoïde : clone T aberrant (souvent CD3⁻ CD4⁺) sécrétant de grandes quantités d’IL-5.',
          ],
        },
      ],
    },
    {
      id: 'he-4-etiologies',
      number: 4,
      title: 'Démarche étiologique sans point d’appel — Les 5 grands tiroirs',
      subtitle: 'Hiérarchie pragmatique chez l’adulte en pays industrialisé',
      nodes: [
        {
          id: 'he-4-drugs',
          title: '1. Médicaments & toxiques (cause n°1 en métropole)',
          summary: 'Peut provoquer une éosinophilie asymptomatique isolée OU un tableau grave (DRESS, néphrite interstitielle, pneumopathie, myocardite).',
          details: [
            'Grands classiques : β-lactamines, vancomycine, sulfamides, allopurinol, antiépileptiques (carbamazépine, lamotrigine, phénytoïne), AINS, IPP, IEC, héparines.',
            'Chronologie parfois retardée (semaines à mois après le début).',
          ],
        },
        {
          id: 'he-4-parasites',
          title: '2. Parasitoses — Helminthes quasi exclusivement !',
          summary: 'Les protozoaires (paludisme, amibiase, giardiase) ne donnent PAS d’hyperéosinophilie significative.',
          children: [
            {
              id: 'he-4-para-fr',
              title: 'Sans voyage (France métropolitaine)',
              details: [
                'Toxocarose (chiens/chats, bac à sable, sérologie — fréquente cause « sans point d’appel »).',
                'Distomatose hépatique (Fasciola hepatica — cresson sauvage, fièvre + douleur HCD).',
                'Trichinellose (viande de porc/gibier peu cuite, myalgies, œdème périorbitaire).',
                'Ascaridiose, anisakiase (poisson cru), échinococcose.',
              ],
            },
            {
              id: 'he-4-para-trop',
              title: 'Séjour tropical / subtropical / Outre-mer (même ancien)',
              details: [
                'Anguillulose (Strongyloides stercoralis) — auto-infestation à vie ! EPS avec technique de Baermann + sérologie.',
                'Bilharzioses (Schistosoma — bains en eau douce en Afrique/Amériques/Corse du Sud).',
                'Filarioses (Loa loa, onchocercose, lymphatiques), ankylostomose.',
              ],
            },
          ],
        },
        {
          id: 'he-4-atopy',
          title: '3. Allergie / Atopie & ABPA',
          summary: 'Asthme, rhinite, dermatite atopique, aspergillose bronchopulmonaire allergique (ABPA : IgE totales > 1 000 UI/mL + IgE spécifiques Aspergillus).',
          why: 'RÈGLE D’OR : l’atopie banale dépasse rarement 1,0–1,5 G/L. Au-delà de 1,5 G/L, NE JAMAIS s’arrêter au diagnostic d’allergie !',
        },
        {
          id: 'he-4-systemic',
          title: '4. Vascularites, maladies systémiques, endocrino & cancers',
          details: [
            'GEPA (ex-Churg-Strauss) : asthme tardif sévère + polypose nasosinusienne + HE ≥ 1,5 G/L + atteinte systémique (mononeuropathie, cœur, rein, peau). PIÈGE : ANCA (anti-MPO) positifs dans seulement 30–40 % des cas !',
            'Insuffisance surrénalienne (Addison / sevrage corticoïdes) : cause classique d’éosinophilie modérée persistante inexpliquée !',
            'Maladies inflammatoires / auto-immunes : maladie à IgG4, MICI, sarcoïdose, fasciite de Shulman.',
            'Cancers & hémopathies non myéloïdes : lymphome de Hodgkin, lymphomes T, cancers solides (poumon, rein, digestif).',
          ],
          linkToId: 'sheet-adrenal-crisis',
        },
        {
          id: 'he-4-clonal',
          title: '5. Hématologie clonale & Syndromes hyperéosinophiliques (SHE)',
          children: [
            {
              id: 'he-4-myeloid',
              title: 'SHE myéloïde (ex. FIP1L1-PDGFRA)',
              badge: 'Traitement ciblé',
              severity: 'warning',
              summary: 'Prédominance masculine. Indices forts : vitamine B12 ↑↑, tryptase sérique ↑, splénomégalie, myélémie, anémie/thrombopénie.',
              details: [
                'Très haut risque de fibrose cardiaque de Löffler.',
                'Réponse spectaculaire à l’IMATINIB (100 mg/j) — rechercher sur sang périphérique par RT-PCR / FISH.',
              ],
            },
            {
              id: 'he-4-lymphoid',
              title: 'SHE lymphoïde (clone T aberrant CD3⁻ CD4⁺)',
              summary: 'Atteintes cutanées fréquentes (prurit, urticaire, angio-œdème épisodique de Gleich), IgE totales ↑, évolution souvent indolente mais risque de transformation en lymphome T.',
            },
            {
              id: 'he-4-idiopathic',
              title: 'SHE idiopathique',
              summary: 'Diagnostic d’élimination après bilan exhaustif réactionnel et clonal négatif.',
            },
          ],
        },
      ],
    },
    {
      id: 'he-5-workup',
      number: 5,
      title: 'Bilan biologique & imagerie par étapes (1re vs 2e intention)',
      subtitle: 'Ne rien oublier tout en évitant le bilan shotgun désordonné',
      nodes: [
        {
          id: 'he-5-step1',
          title: '1re intention (dès HE ≥ 1,5 G/L confirmée ou symptomatique)',
          details: [
            'Contrôle NFS + frottis sanguin (blastes, myélémie, anomalies morphologiques).',
            'Bilan standard & retentissement : CRP, ionogramme, créatinine, bilan hépatique (ASAT/ALAT/PAL/GGT/bilirubine), LDH.',
            'CŒUR SYSTÉMATIQUE : ECG + Troponine hs + NT-proBNP.',
            'Terrain inflammatoire / atopique : électrophorèse des protéines sériques (EPS), IgE totales.',
            'Parasitologie ciblée : EPS × 3 selles (sur 10 jours) avec demande explicite de méthode de Baermann (anguillulose) + sérologies adaptées à l’exposition (toxocarose, distomatose, anguillulose, bilharziose selon voyage).',
            'Imagerie de base : radiographie thoracique (ou TDM thoracique si symptômes respiratoires).',
          ],
        },
        {
          id: 'he-5-step2',
          title: '2e intention (HE ≥ 1,5 G/L persistante sans cause évidente)',
          details: [
            'Marqueurs d’orientation myéloïde : VITAMINE B12 sérique + TRYPTASE sérique (si ↑↑ → forte suspicion FIP1L1-PDGFRA !).',
            'Bilan cardiaque morphologique : ETT systématique ± IRM cardiaque au gadolinium si troponine/NT-proBNP ↑, anomalie ETT ou HE persistante sévère.',
            'Auto-immunité & néoplasie : ANCA (anti-MPO / anti-PR3), TDM thoraco-abdomino-pelvien (adénopathies, splénomégalie, néoplasie occulte), cortisolémie 8 h si contexte clinique.',
            'Avis hématologie / médecine interne : recherche moléculaire FIP1L1-PDGFRA (sang périphérique FISH/RT-PCR), immunophénotypage lymphocytaire T (recherche clone CD3⁻ CD4⁺), myélogramme / BOM selon orientation.',
          ],
        },
      ],
    },
    {
      id: 'he-6-treatment',
      number: 6,
      title: 'Conduite thérapeutique & Urgences (CEREO / ICOG-EO 2023)',
      subtitle: 'Adapter la rapidité d’intervention au retentissement d’organe et non au seul chiffre',
      nodes: [
        {
          id: 'he-6-urgent',
          title: 'Atteinte viscérale aiguë / menace vitale',
          badge: 'Urgence',
          severity: 'critical',
          summary: 'Corticothérapie systémique immédiate : prednisone 1 mg/kg/j (ou bolus IV méthylprednisolone si myocardite, détresse respiratoire ou atteinte neuro aiguë).',
          details: [
            'COUVERTURE IVERMECTINE (200 µg/kg PO) impérative avant/avec les corticoïdes dès le moindre doute sur un séjour tropical ou Outre-mer (même ancien) !',
            'Prélever a minima avant les corticoïdes (tube sec/EDTA de banque si possible) car les corticoïdes effondrent les éosinophiles en quelques heures et masquent le diagnostic.',
          ],
        },
        {
          id: 'he-6-imatinib',
          title: 'Forme clonale FIP1L1-PDGFRA+ (ou PDGFRB+)',
          summary: 'Imatinib 100 mg/j (rémission hématologique et moléculaire quasi constante).',
          details: [
            'PIÈGE CARDIAQUE : si atteinte myocardique présente (ou troponine ↑), associer une corticothérapie de couverture pendant 7–10 jours lors de l’initiation de l’imatinib pour prévenir une nécrose myocardique aiguë de lyse !',
          ],
        },
        {
          id: 'he-6-biologics',
          title: 'Biothérapies ciblées (avis spécialisé)',
          summary: 'Anti-IL-5 / anti-IL-5R (mépolizumab, benralizumab) validés dans la GEPA et les SHE idiopathiques / lymphoïdes pour l’épargne cortisonique.',
        },
        {
          id: 'he-6-heus',
          title: 'HE isolée asymptomatique sans atteinte d’organe (HEUS)',
          summary: 'Ne PAS débuter de corticothérapie à l’aveugle avant la fin du bilan étiologique ! Surveillance rapprochée clinico-biologique (NFS, troponine hs, NT-proBNP, ETT périodique).',
        },
      ],
    },
    {
      id: 'he-7-myths',
      number: 7,
      title: 'Mythes démontés & pièges classiques',
      subtitle: 'Les 5 erreurs qui retardent le diagnostic ou mettent le patient en danger',
      nodes: [
        {
          id: 'he-7-m1',
          title: 'Mythe 1 : « Il est atopique / asthmatique, c’est sûrement son allergie »',
          summary: 'FAUX au-delà de 1,5 G/L ! Une allergie banale dépasse rarement 1,0–1,5 G/L. Toujours dérouler le bilan (DRESS, GEPA, ABPA, parasitose, clone).',
        },
        {
          id: 'he-7-m2',
          title: 'Mythe 2 : « Pas de douleur thoracique ni de dyspnée, donc pas d’atteinte cardiaque »',
          summary: 'FAUX ! La myocardite et la fibrose endomyocardique de Löffler sont longtemps asymptomatiques → ECG + Troponine hs + NT-proBNP systématiques.',
        },
        {
          id: 'he-7-m3',
          title: 'Mythe 3 : « Donnons des corticoïdes pour faire baisser les éosinophiles »',
          summary: 'DANGEREUX sans bilan ni couverture ivermectine (anguillulose maligne mortelle !) et effondre les éosino en masquant le diagnostic étiologique.',
        },
        {
          id: 'he-7-m4',
          title: 'Mythe 4 : « L’examen parasitologique des selles est négatif, donc pas de parasite »',
          summary: 'FAUX ! Les helminthiases tissulaires (toxocarose, distomatose, trichinellose) et l’anguillulose chronique sont fréquemment négatives à l’EPS standard (coupler à Baermann + sérologies).',
        },
        {
          id: 'he-7-m5',
          title: 'Mythe 5 : « Les ANCA sont négatifs, donc ce n’est pas une GEPA »',
          summary: 'FAUX ! Les ANCA (anti-MPO) ne sont positifs que dans 30 à 40 % des GEPA (les formes cardiaques sont d’ailleurs plus souvent ANCA-négatives !).',
        },
      ],
    },
    {
      id: 'he-8-peds',
      number: 8,
      title: 'Spécificités pédiatriques',
      subtitle: 'Penser d’abord aux expositions et aux terrains propres à l’enfant',
      nodes: [
        {
          id: 'he-8-list',
          title: 'Causes phares chez l’enfant',
          details: [
            'Toxocarose (géophagie, bacs à sable, contact chiots/chatons) — cause fréquente d’HE isolée asymptomatique.',
            'Dermatite atopique sévère / allergies alimentaires multiples.',
            'DRESS aux antiépileptiques ou antibiotiques (délai 2–6 semaines).',
            'Déficits immunitaires primitifs devant une HE précoce persistante avec infections/eczéma sévère (syndrome d’Omenn, syndrome hyper-IgE / STAT3).',
            'Comme chez l’adulte : dépister le cœur (ECG + Troponine hs + NT-proBNP) dès ≥ 1,5 G/L persistant ou symptomatique.',
          ],
        },
      ],
    },
  ],
  sources: [
    {
      title: 'Updated consensus criteria and classification of eosinophil disorders (ICOG-EO 2023)',
      organizationOrJournal: 'Allergy (Valent P et al.)',
      publicationYear: 2023,
      evidenceType: 'recommandation',
    },
    {
      title: 'PNDS — Syndromes hyperéosinophiliques (SHE)',
      organizationOrJournal: 'CEREO / HAS',
      publicationYear: 2022,
      evidenceType: 'recommandation',
    },
    {
      title: 'Guideline for the investigation and management of eosinophilia',
      organizationOrJournal: 'British Journal of Haematology (Butt NM et al. / BSH)',
      publicationYear: 2017,
      evidenceType: 'recommandation',
    },
    {
      title: 'World Health Organization-defined eosinophilic disorders: 2024 update on diagnosis, risk stratification, and management',
      organizationOrJournal: 'American Journal of Hematology (Shomali W, Gotlib J)',
      publicationYear: 2024,
      evidenceType: 'revue',
    },
  ],
  lastVerifiedAt: '2026-12-29',
};

export const SHEET_POLYCYTHEMIA: SheetBrick = {
  id: 'sheet-polycythemia',
  type: 'point-d-appel',
  module: 'points-d-appel',
  title: 'Polyglobulie (Érythrocytose) : enquête & CAT',
  shortTitle: 'Polyglobulie',
  subtitle:
    'Démarche EBM générale (OMS / ICC 2022, BSH 2019, CYTO-PV) : seuils, hémoconcentration, couple EPO + JAK2 V617F / exon 12, causes secondaires & bilan gradué',
  keywords: [
    'polyglobulie',
    'erythrocytose',
    'vaquez',
    'polycythemia vera',
    'hematocrite',
    'ht',
    'hb',
    'jak2',
    'v617f',
    'exon 12',
    'epo',
    'erythropoietine',
    'sahos',
    'pvn',
    'tabac',
    'hbco',
    'testosterone',
    'isglt2',
    'budd chiari',
    'saignee',
    'cyto-pv',
    'eclap',
    'willebrand',
    'prurit aquagenique',
    'erythromelalgie',
  ],
  specialties: ['hemato', 'pneumo', 'cardio', 'general'],
  contexts: ['ambulatoire', 'urgences', 'rea-bloc'],
  population: 'both',
  isDemoPhase0: true,
  summaryBanner:
    'Confirmer sur 2 NFS (sans garrot prolongé), écarter une hémoconcentration (iSGLT2, diurétiques) et orienter par le couple EPO sérique + JAK2 V617F avant toute saignée.',
  blocks: [
    {
      id: 'pc-1-checklist',
      number: 1,
      title: 'Check-list des premières minutes & Définition (OMS / ICC 2022)',
      subtitle: 'Confirmer la vraie érythrocytose avant de lancer le bilan',
      tone: 'action',
      nodes: [
        {
          id: 'pc-1-defs',
          title: 'Seuils officiels OMS / ICC 2022 (persistant sur 2 NFS)',
          children: [
            {
              id: 'pc-1-male',
              title: 'Homme : Hb > 16,5 g/dL OU Ht > 49 %',
              summary: 'Recontrôler à jeun / hydraté, sans garrot prolongé (la stase veineuse majore artificiellement l’Ht).',
            },
            {
              id: 'pc-1-female',
              title: 'Femme : Hb > 16,0 g/dL OU Ht > 48 %',
              summary: 'Une élévation isolée des GR (microcytose thalassémique) n’est PAS une polyglobulie.',
            },
          ],
        },
        {
          id: 'pc-1-relative',
          title: 'Éliminer une fausse polyglobulie (hémoconcentration / relative)',
          details: [
            'Déshydratation aiguë, vomissements/diarrhées, brûlures, prise de diurétiques.',
            'Inhibiteurs de SGLT2 (dapagliflozine, empagliflozine) : causent très fréquemment une élévation d’Ht (+2 à +4 %) par hémoconcentration ET légère stimulation d’EPO !',
            'Syndrome de Gaisböck (pseudo-polyglobulie de stress / HTA / obésité / tabac).',
          ],
          linkToId: 'proto-antidiabetics-renal',
        },
        {
          id: 'pc-1-symptoms',
          title: 'Signes cliniques orientant vers une Maladie de Vaquez (PV)',
          details: [
            'Prurit aquagénique (à l’eau chaude — très évocateur !), érythromélalgie (brûlures/rougeur des extrémités soulagées par le froid et l’aspirine).',
            'Érythrose faciale, splénomégalie (absente dans ~30–40 % des PV récentes !).',
            'Hyperviscosité : céphalées, vertiges, acouphènes, troubles visuels.',
            'PIÈGE : l’absence de symptômes B (fièvre, sueurs, amaigrissement) n’exclut ABSOLUMENT PAS une maladie de Vaquez !',
          ],
        },
      ],
    },
    {
      id: 'pc-2-redflags',
      number: 2,
      title: 'Urgences & Complications (« Can’t Miss »)',
      subtitle: 'Le risque principal est thrombotique — parfois inaugural',
      tone: 'danger',
      nodes: [
        {
          id: 'pc-2-thromb',
          title: 'Thromboses artérielles, veineuses & SPLANCHNQUES',
          badge: 'Critique',
          severity: 'critical',
          summary: 'AVC/AIT, SCA, AOMI, TVP/EP — ET thrombose de la veine porte / syndrome de Budd-Chiari (toute thrombose splanchnique inexpliquée impose la recherche de JAK2 V617F même à Hb normale !).',
        },
        {
          id: 'pc-2-hypervisc',
          title: 'Syndrome d’hyperviscosité symptomatique',
          severity: 'critical',
          summary: 'Céphalées sévères, troubles visuels, confusion, signes focaux transitoires → hydratation + discussion de saignée urgente après avis hémato.',
        },
        {
          id: 'pc-2-vwf',
          title: 'Saignement paradoxal : maladie de Willebrand acquise',
          severity: 'warning',
          summary: 'En cas de thrombocytose extrême associée (> 1 000 G/L), consommation des multimères du facteur Willebrand → doser vWF:RCo avant toute aspirine !',
        },
      ],
    },
    {
      id: 'pc-3-step1',
      number: 3,
      title: 'Bilan de 1re intention & Arbre pivot EPO + JAK2 V617F',
      subtitle: 'Deux examens simples sur sang périphérique tranchent 95 % des orientations',
      nodes: [
        {
          id: 'pc-3-labs',
          title: 'Bilan initial systématique (avant toute saignée !)',
          details: [
            'NFS complète + frottis : vérifier les 3 lignées (hyperleucocytose à PNN et/ou thrombocytose = panmyélose très en faveur d’une PV !).',
            'Ferritine (une carence martiale peut masquer la hausse de l’Hb et fausser le diagnostic !).',
            'Ionogramme, créatinine, bilan hépatique, LDH, acide urique, SpO₂ de repos.',
            'Érythropoïétine (EPO) sérique (à prélever AVANT saignée) + mutation JAK2 V617F sur sang périphérique (~95–97 % des PV).',
          ],
        },
        {
          id: 'pc-3-matrix',
          title: 'Lecture immédiate des 3 grands profils EPO / JAK2',
          children: [
            {
              id: 'pc-3-p1',
              title: 'JAK2 V617F POSITIF (EPO généralement basse ou normale basse)',
              badge: 'Vaquez probable',
              severity: 'warning',
              summary: 'Forte orientation Maladie de Vaquez (PV) → adresser en hématologie (biopsie ostéomédullaire selon critères OMS/ICC 2022, stratification du risque thrombotique).',
            },
            {
              id: 'pc-3-p2',
              title: 'JAK2 V617F NÉGATIF + EPO BASSE (sous la normale)',
              badge: 'Piège classique',
              severity: 'critical',
              summary: 'NE PAS conclure à l’absence de Vaquez ! Demander immédiatement la mutation JAK2 exon 12 (≈ 2–3 % des PV, souvent érythrocytose isolée chez un patient plus jeune sans hyperleucocytose ni thrombocytose !).',
            },
            {
              id: 'pc-3-p3',
              title: 'JAK2 V617F NÉGATIF + EPO NORMALE ou ÉLEVÉE',
              summary: 'Oriente vers une polyglobulie secondaire (hypoxique, médicamenteuse, tumorale sécrétant de l’EPO) ou une cause congénitale rare → dérouler impérativement le bloc 4 & 5.',
            },
          ],
        },
      ],
    },
    {
      id: 'pc-4-secondary',
      number: 4,
      title: 'Enquête des polyglobulies secondaires (hypoxiques, médicamenteuses, tumorales)',
      subtitle: 'Passer systématiquement en revue les 4 grandes familles de causes secondaires',
      nodes: [
        {
          id: 'pc-4-hypoxia',
          title: '1. Causes hypoxiques',
          details: [
            'Tabagisme actif / exposition CO (cause n°1 en ville !) → doser la carboxyhémoglobine (HbCO).',
            'Pathologies respiratoires chroniques : BPCO, fibrose pulmonaire, syndrome obésité-hypoventilation (SOH) → EFR + GDS artériel.',
            'Syndrome d’apnées-hypopnées obstructives du sommeil (SAHOS) → polygraphie ventilatoire nocturne si tableau évocateur.',
            'Shunt cardiaque / pulmonaire droit-gauche, cardiopathie cyanogène, séjour prolongé en altitude.',
          ],
        },
        {
          id: 'pc-4-drugs',
          title: '2. Causes médicamenteuses & iatrogènes (toujours vérifier l’ordonnance)',
          details: [
            'Testostérone / stéroïdes anabolisants (cause fréquente et réversible !).',
            'iSGLT2 (dapagliflozine, empagliflozine, canagliflozine) — très fréquent chez le diabétique / IC.',
            'EPO exogène / agents stimulants l’érythropoïèse, diurétiques.',
          ],
        },
        {
          id: 'pc-4-tumor',
          title: '3. Sécrétion tumorale / inappropriée d’EPO (« Can’t Miss »)',
          badge: 'À ne pas rater',
          severity: 'warning',
          summary: 'Échographie (ou TDM) abdomino-pelvienne systématique devant toute polyglobulie secondaire inexpliquée !',
          details: [
            'Carcinome à cellules rénales (rein) et carcinome hépatocellulaire (CHC / foie).',
            'Kystes rénaux volumineux / hydronéphrose / sténose de l’artère rénale (ischémie rénale locale).',
            'Hémangioblastome cérébelleux (maladie de von Hippel-Lindau si signes neuro), fibrome utérin géant, phéochromocytome / paragangliome.',
          ],
        },
        {
          id: 'pc-4-congenital',
          title: '4. Causes congénitales rares (sujet jeune ou ATCD familiaux)',
          summary: 'Hémoglobines hyperaffines pour l’O₂ (P50 basse sur GDS / électrophorèse), mutations germinales (EPOR, VHL, EGLN1, EPAS1).',
        },
      ],
    },
    {
      id: 'pc-5-step2',
      number: 5,
      title: 'Bilan de 2e intention (si 1re intention non contributive)',
      subtitle: 'La check-list structurée pour avancer sans rien rater',
      nodes: [
        {
          id: 'pc-5-list',
          title: 'Examens ciblés de 2e intention',
          details: [
            'Mutation JAK2 exon 12 (indispensable si EPO basse ou normale basse et V617F négatif).',
            'Échographie ou TDM abdomino-pelvienne : recherche tumeur rénale, CHC, kystes, fibrome utérin, splénomégalie occulte.',
            'EFR complètes + GDS artériel + HbCO (± exploration du sommeil selon clinique).',
            'Revue exhaustive des traitements : testostérone/androgènes, iSGLT2, diurétiques.',
            'Avis hématologie : discussion biopsie ostéomédullaire (BOM), séquençage NGS myéloïde, P50 / bilan génétique si sujet jeune ou histoire familiale.',
          ],
        },
      ],
    },
    {
      id: 'pc-6-treatment',
      number: 6,
      title: 'Prise en charge & Cibles (Maladie de Vaquez vs Secondaire)',
      subtitle: 'Deux stratégies radicalement opposées',
      nodes: [
        {
          id: 'pc-6-pv',
          title: 'Maladie de Vaquez (PV) confirmée',
          details: [
            'CIBLE HÉMATOCRITE STRICTEMENT < 45 % (essai CYTO-PV, NEJM 2013 : réduction majeure des événements CV majeurs vs 45–50 %) !',
            'ASPIRINE faible dose 75–100 mg/j (essai ECLAP, NEJM 2004), après vérification de l’absence de Willebrand acquis si Plaq > 1 000 G/L.',
            'Saignées (phlébotomies) ± cytoréduction (hydroxyurée, interféron pégylé, ruxolitinib en 2e ligne) si haut risque (âge ≥ 60 ans ou ATCD de thrombose) ou intolérance aux saignées.',
            'Contrôle strict des facteurs de risque cardiovasculaire (tabac, HTA, diabète, LDL).',
          ],
        },
        {
          id: 'pc-6-sec',
          title: 'Polyglobulie secondaire hypoxique / iatrogène',
          details: [
            'Traiter la cause avant tout (sevrage tabac, prise en charge BPCO/SOH/SAHOS, arrêt/réévaluation testostérone ou iSGLT2, résection tumorale).',
            'NE PAS saigner systématiquement à l’aveugle une polyglobulie hypoxique compensatrice : risque d’aggraver l’hypoxie tissulaire (discuté seulement si hyperviscosité symptomatique ou Ht extrême > 55–60 % avec avis spécialisé).',
          ],
        },
      ],
    },
    {
      id: 'pc-7-myths',
      number: 7,
      title: 'Mythes démontés & pièges classiques',
      subtitle: 'Les 5 erreurs les plus fréquentes en ville et à l’hôpital',
      nodes: [
        {
          id: 'pc-7-m1',
          title: 'Mythe 1 : « Une cause hypoxique isolée écartée clôt le bilan »',
          summary: 'FAUX ! Écarter une seule piste (BPCO, tabac ou SAHOS) ne termine pas l’enquête : dérouler systématiquement JAK2/EPO, médicaments (iSGLT2 / testostérone), HbCO et imagerie abdominale.',
        },
        {
          id: 'pc-7-m2',
          title: 'Mythe 2 : « Découverte asymptomatique = pas de maladie de Vaquez »',
          summary: 'FAUX ! De nombreuses PV sont découvertes fortuitement sur une NFS asymptomatique, sans symptômes B ni rate palpable.',
        },
        {
          id: 'pc-7-m3',
          title: 'Mythe 3 : « JAK2 V617F est négatif, donc ce n’est pas un Vaquez »',
          summary: 'FAUX si l’EPO est basse : 2–3 % des PV portent une mutation JAK2 exon 12 (avec souvent érythrocytose isolée !).',
        },
        {
          id: 'pc-7-m4',
          title: 'Mythe 4 : « Il est en carence martiale, je vais lui donner du fer »',
          summary: 'DANGER MAJEUR dans la maladie de Vaquez ! Les saignées créent volontairement une carence martiale pour freiner l’érythropoïèse : supplémenter en fer déclenche une flambée de l’Ht et un risque thrombotique majeur !',
        },
        {
          id: 'pc-7-m5',
          title: 'Mythe 5 : « J’ai cherché un cancer, j’ai oublié les iSGLT2 et la testostérone »',
          summary: 'Toujours relire l’ordonnance complète (dapagliflozine/empagliflozine, androgènes, diurétiques) avant d’escalader le bilan invasif.',
        },
      ],
    },
    {
      id: 'pc-8-peds',
      number: 8,
      title: 'Spécificités pédiatriques',
      subtitle: 'La maladie de Vaquez est exceptionnelle chez l’enfant',
      nodes: [
        {
          id: 'pc-8-list',
          title: 'Orientations prioritaires chez l’enfant',
          details: [
            'Déshydratation / hémoconcentration (nouveau-né, gastro-entérite).',
            'Cardiopathie congénitale cyanogène ou pathologie pulmonaire chronique hypoxémiante.',
            'Érythrocytose congénitale / familiale (ATCD familiaux, P50, génétique VHL/EPOR/EGLN1).',
          ],
        },
      ],
    },
  ],
  sources: [
    {
      title: 'WHO Classification of Haematolymphoid Tumours (5th ed.) & ICC 2022 Myeloproliferative Neoplasms',
      organizationOrJournal: 'Blood / World Health Organization',
      publicationYear: 2022,
      evidenceType: 'recommandation',
    },
    {
      title: 'A guideline for the diagnosis, investigation and management of polycythaemia/erythrocytosis',
      organizationOrJournal: 'British Journal of Haematology (McMullin MF et al. / BSH)',
      publicationYear: 2019,
      evidenceType: 'recommandation',
    },
    {
      title: 'Cardiovascular events and intensity of treatment in polycythemia vera (CYTO-PV)',
      organizationOrJournal: 'New England Journal of Medicine (Marchioli R et al.)',
      publicationYear: 2013,
      evidenceType: 'essai-randomise',
    },
    {
      title: 'Efficacy and safety of low-dose aspirin in polycythemia vera (ECLAP)',
      organizationOrJournal: 'New England Journal of Medicine (Landolfi R et al.)',
      publicationYear: 2004,
      evidenceType: 'essai-randomise',
    },
    {
      title: 'Polycythemia vera: 2024 update on diagnosis, risk-stratification, and management',
      organizationOrJournal: 'American Journal of Hematology (Tefferi A, Barbui T)',
      publicationYear: 2023,
      evidenceType: 'revue',
    },
  ],
  lastVerifiedAt: '2026-12-29',
};

export const SHEET_TOXICOLOGY_ANTIDOTES: SheetBrick = {
  id: 'sheet-toxicology-antidotes',
  type: 'situation',
  module: 'points-d-appel',
  title: 'Intoxications majeures, Toxiques environnementaux & Antidotes',
  shortTitle: 'Toxiques & Antidotes',
  subtitle:
    'CO, cyanures (fumées d’incendie), nitrites/méthémoglobinémie, antigel (éthylène glycol), méthanol & répertoire complet des antidotes d’urgence',
  keywords: [
    'toxico',
    'intoxication',
    'antidote',
    'monoxyde de carbone',
    'co',
    'hbco',
    'ohb',
    'hyperbare',
    'cyanure',
    'hydroxocobalamine',
    'cyanokit',
    'nitrite',
    'nitrate',
    'popper',
    'methemoglobinemie',
    'methemoglobin',
    'methb',
    'bleu de methylene',
    'antigel',
    'ethylene glycol',
    'methanol',
    'alcools toxiques',
    'fomepizole',
    'trou osmolaire',
    'oxalate',
    'nac',
    'naloxone',
    'digifab',
    'atropine',
    'pralidoxime',
    'intralipide',
    'last',
  ],
  specialties: ['toxico', 'rea-anesth'],
  contexts: ['urgences', 'rea-bloc'],
  population: 'both',
  isDemoPhase0: true,
  summaryBanner:
    'Devant tout coma/acidose/cyanose inexpliquée : ABCDE + glycémie + ECG (QRS/QTc) + GDS (lactates, HbCO, MetHb, TA) + trou osmolaire ! Traiter immédiatement CO (O₂ MHC), cyanures (Cyanokit®), MetHb (bleu de méthylène) et alcools toxiques (fomépizole).',
  quickToolIds: ['calc-anion-gap', 'calc-osmolality', 'calc-qtc'],
  blocks: [
    {
      id: 'tx-1-checklist',
      number: 1,
      title: 'Check-list des premières minutes & Approche par toxidromes',
      subtitle: 'Ne jamais attendre un dosage toxicologique pour traiter une détresse vitale',
      tone: 'action',
      nodes: [
        {
          id: 'tx-1-abcde',
          title: 'Bilan réflexe immédiat au déchocage',
          details: [
            '1. ABCDE : oxygénation/protection VAS, glycémie capillaire, température centrale (hypo/hyperthermie).',
            '2. ECG 12 dérivations immédiat : QRS (≥ 100 ms = ESM → HCO₃⁻ 8,4 % IV !), QTc, onde R en aVR, brady/tachycardie.',
            '3. Gazométrie artérielle ou veineuse : pH, lactates (≥ 8–10 en fumée d’incendie = cyanures !), HbCO, MetHb, trou anionique.',
            '4. Osmolalité mesurée vs calculée → trou osmolaire (> 10 mOsm/kg = alcool toxique précoce ?).',
            '5. Décontamination digestive (charbon activé) uniquement si ingestion < 1–2 h et absence de contre-indication (VAS non protégées, caustiques, hydrocarbures, alcools, métaux/lithium).',
          ],
          linkToId: 'proto-caustiques',
        },
        {
          id: 'tx-1-toxidromes',
          title: 'Les 5 grands toxidromes au lit du malade',
          children: [
            { id: 'tx-1-anti', title: 'Anticholinergique', summary: 'Mydriase, tachycardie, peau sèche/chaude, globe vésical (RAU), iléus, délire (« aveugle, fou, rouge, sec, chaud »).' },
            { id: 'tx-1-symp', title: 'Sympathomimétique', summary: 'Mydriase, tachycardie, HTA, sueurs profuses, hyperthermie, agitation (cocaïne, amphétamines, cathinones).' },
            { id: 'tx-1-cholin', title: 'Cholinergique', summary: 'Myosis, bradycardie, hypersécrétions (bronchorrhée, salivation, larmes, diarrhée), fasciculations (organophosphorés).' },
            { id: 'tx-1-opioid', title: 'Opioïde', summary: 'Myosis serré, bradypnée (< 12/min), coma calme → naloxone IV titrée.' },
            { id: 'tx-1-sero', title: 'Sérotoninergique', summary: 'Clonus inductible/spontané, hyperréflexie, rigidité, fièvre, agitation (ISRS/IRSNA, tramadol, MDMA).' },
          ],
        },
      ],
    },
    {
      id: 'tx-2-co',
      number: 2,
      title: 'Monoxyde de carbone (CO)',
      subtitle: 'Toute céphalée / malaise / coma collectif ou appareil de chauffage défaillant',
      tone: 'danger',
      nodes: [
        {
          id: 'tx-2-trap',
          title: 'PIÈGE ABSOLU : SpO₂ faussement NORMALE',
          badge: 'Can’t miss',
          severity: 'critical',
          summary: 'L’oxymètre de pouls standard ne distingue pas l’HbCO de l’oxyhémoglobine : une SpO₂ à 99–100 % ne rassure JAMAIS !',
          details: [
            'Confirmer par HbCO sur gazométrie (co-oxymétrie) : > 3–5 % non-fumeur, > 10 % fumeur.',
            'Symptômes : céphalées, vertiges, nausées, confusion, perte de connaissance, douleur thoracique, acidose lactique.',
          ],
        },
        {
          id: 'tx-2-treat',
          title: 'Traitement immédiat & indications caisson hyperbare (OHB)',
          details: [
            'O₂ normobare MHC 15 L/min IMMÉDIAT (raccourcit la t½ de l’HbCO de ~4–5 h à ~60–90 min).',
            'Indications d’oxygénothérapie hyperbare (OHB) selon avis centre hyperbare : FEMME ENCEINTE (priorité absolue !), perte de connaissance / coma, signes neurologiques objectifs, signes cardiaques / ischémie / troponine ↑, acidose sévère ou HbCO ≥ 25 %.',
          ],
        },
      ],
    },
    {
      id: 'tx-3-cyanide',
      number: 3,
      title: 'Cyanures (fumées d’incendie & industrie)',
      subtitle: 'Ne jamais attendre le dosage biologique pour administrer l’antidote',
      tone: 'danger',
      nodes: [
        {
          id: 'tx-3-diag',
          title: 'Quand suspecter une intoxication aux cyanures ?',
          badge: 'Critique',
          severity: 'critical',
          summary: 'Victime de fumée d’incendie en espace clos + trouble de vigilance/coma OU choc/ACR OU acidose lactique sévère (lactates ≥ 8–10 mmol/L).',
          details: [
            'Le cyanure bloque la cytochrome c oxydase mitochondriale → hypoxie cellulaire aiguë et effondrement de la différence artério-veineuse en O₂.',
          ],
        },
        {
          id: 'tx-3-antidote',
          title: 'Antidote : Hydroxocobalamine (Cyanokit® 5 g IVL)',
          details: [
            'Adulte : 5 g IVL sur 15 min (répétable une fois si choc/ACR persistant). Enfant : 70 mg/kg IVL (max 5 g).',
            'Toujours associer O₂ MHC 15 L/min (co-intoxication au CO quasi systématique en incendie !).',
            'Effets attendus / pièges : coloration rouge-bordeaux de la peau et des urines (bénigne, transitoire) et interférence colorimétrique avec certains dosages biologiques (bilirubine, créatinine, troponine, co-oxymétrie) pendant 24–48 h.',
          ],
        },
      ],
    },
    {
      id: 'tx-4-methb',
      number: 4,
      title: 'Méthémoglobinémie (Nitrites, Nitrates, Poppers, Anesthésiques locaux)',
      subtitle: 'La cyanose ardoisée qui ne répond pas à l’oxygène',
      nodes: [
        {
          id: 'tx-4-signs',
          title: 'Signes pathognomoniques au lit du malade',
          details: [
            'Cyanose ardoisée réfractaire à l’O₂ MHC.',
            'SpO₂ bloquée autour de 85 % malgré une PaO₂ normale ou élevée sur le GDS (« saturation gap » > 5 %) !',
            'Sang artériel classiquement brun chocolat.',
            'Causes fréquentes : poppers (nitrites d’alkyle), nitrites/nitrates alimentaires/industriels, dapsone, benzocaïne/lidocaïne/prilocaïne.',
          ],
        },
        {
          id: 'tx-4-treat',
          title: 'Antidote : Bleu de méthylène (1–2 mg/kg IVL)',
          details: [
            'Indiqué si MetHb ≥ 20–30 % ou dès que patient symptomatique (dyspnée, confusion, ischémie, anémie).',
            'CONTRE-INDICATION : déficit en G6PD connu (risque d’hémolyse sévère !) → préférer acide ascorbique IV à forte dose et avis réa.',
          ],
        },
      ],
    },
    {
      id: 'tx-5-toxic-alcohols',
      number: 5,
      title: 'Alcools toxiques : Antigel (Éthylène glycol) & Méthanol',
      subtitle: 'Chronologie clé : trou osmolaire précoce → acidose à trou anionique élevé tardive',
      nodes: [
        {
          id: 'tx-5-kinetics',
          title: 'Le piège temporel (trou osmolaire vs trou anionique)',
          severity: 'warning',
          summary: 'Tôt : alcool mère présent → TROU OSMOLAIRE > 10 mOsm/kg (TA parfois normal !). Tard : métabolisé en acides toxiques → ACIDOSE MÉTABOLIQUE À TA ÉLEVÉ (trou osmolaire parfois déjà normalisé !).',
          invokeToolIds: ['calc-osmolality', 'calc-anion-gap'],
        },
        {
          id: 'tx-5-specific',
          title: 'Signes orientants spécifiques',
          details: [
            'MÉTHANOL (solvants, alcool frelaté, lave-glace) → acide formique → toxicité oculaire (« tempête de neige », flou visuel, cécité) + acidose sévère.',
            'ÉTHYLÈNE GLYCOL (antigel) → acide glycolique / oxalique → cristaux d’oxalate de calcium, IRA aiguë oligo-anurique, hypocalcémie (QTc long !). PIÈGE : fausse hyperlactatémie majeure sur certains gazomètres (« lactate gap » vs labo central) !',
          ],
        },
        {
          id: 'tx-5-treat',
          title: 'Antidote : FOMÉPIZOLE + cofacteurs + hémodialyse (EXTRIP)',
          details: [
            'Fomépizole (inhibiteur alcool déshydrogénase) en 1re intention : 15 mg/kg IVL puis 10 mg/kg/12 h (à défaut : éthanol IV sous contrôle strict).',
            'Cofacteurs : acide folinique (méthanol) ; thiamine + pyridoxine (éthylène glycol).',
            'Hémodialyse urgente (critères EXTRIP) : acidose sévère (pH < 7,15–7,30), atteinte visuelle (méthanol), IRA / hypocalcémie (éthylène glycol), taux sériques massifs ou coma.',
          ],
        },
      ],
    },
    {
      id: 'tx-6-antidotes',
      number: 6,
      title: 'Répertoire rapide des Antidotes d’urgence',
      subtitle: 'Les associations toxique → antidote à avoir sous les yeux',
      nodes: [
        {
          id: 'tx-6-list',
          title: 'Correspondances essentielles',
          details: [
            'Paracétamol → N-ACÉTYLCYSTÉINE (NAC) IV (paracétamolémie H4 + Rumack-Matthew).',
            'Opioïdes (héroïne, fentanyl, morphine, tramadol) → NALOXONE IV titrée (0,04–0,4 mg).',
            'Stabilisant de membrane (ADT, cocaïne, propranolol, antiarythmiques Ic) avec QRS ≥ 100 ms → BICARBONATE DE SODIUM 8,4 % IV.',
            'Bêta-bloquants (choc réfractaire) → GLUCAGON IV + Insuline euglycémique haute dose (HIE).',
            'Inhibiteurs calciques (choc réfractaire) → CALCIUM IV + HIE.',
            'Digitaliques (intoxication grave / hyperK⁺) → Anticorps spécifiques DigiFab®.',
            'Organophosphorés / carbamates (toxidrome cholinergique) → ATROPINE forte dose (cible assèchement bronchorrhée) + PRALIDOXIME.',
            'Anesthésiques locaux (LAST — convulsions / ACR) → Émulsion lipidique IV (INTRALIPIDE® 20 %).',
            'Fer (intoxication aiguë grave) → DÉFÉROXAMINE IV.',
          ],
        },
      ],
    },
    {
      id: 'tx-7-myths',
      number: 7,
      title: 'Mythes démontés & pièges classiques',
      subtitle: '5 erreurs fréquentes à éviter en toxicologie aiguë',
      nodes: [
        { id: 'tx-7-m1', title: 'Mythe 1 : « SpO₂ à 100 %, donc pas de CO »', summary: 'FAUX ! L’oxymètre standard confond HbCO et HbO₂ : seule la co-oxymétrie (GDS) fait le diagnostic.' },
        { id: 'tx-7-m2', title: 'Mythe 2 : « Trou osmolaire normal, donc pas de méthanol ni d’antigel »', summary: 'FAUX en présentation tardive : l’alcool a déjà été métabolisé en acides organiques (regarder le trou anionique !).' },
        { id: 'tx-7-m3', title: 'Mythe 3 : « Donnons du flumazénil à tout coma toxique »', summary: 'DANGEREUX : convulsions / état de mal si co-ingestion pro-convulsivante (ADT, venlafaxine, tramadol) ou dépendance BZD.' },
        { id: 'tx-7-m4', title: 'Mythe 4 : « β-bloquant pur pour une tachycardie sous cocaïne »', summary: 'Risque théorique d’aggraver le vasospasme / l’HTA (BZD + dérivés nitrés en 1re intention !).' },
        { id: 'tx-7-m5', title: 'Mythe 5 : « Lavage gastrique systématique »', summary: 'Abandonné en routine (SRLF/SFMU 2017) : complications graves et bénéfice exceptionnel.' },
      ],
    },
    {
      id: 'tx-8-peds',
      number: 8,
      title: 'Spécificités pédiatriques & grossesse',
      subtitle: 'Vigilance maximale sur les faibles volumes et le fœtus',
      nodes: [
        {
          id: 'tx-8-list',
          title: 'Règles clés en pédiatrie & grossesse',
          details: [
            'Concept « One pill can kill » chez le petit enfant : 1 seul comprimé ou gorgée peut être létal (sulfamides hypoglycémiants, ICa, ADT, clonidine, opioïdes/méthadone, antigel/méthanol, camphre).',
            'Grossesse + CO : l’HbCO fœtale a une affinité encore supérieure et s’élimine plus lentement → indication TRÈS large de l’OHB !',
            'Cyanokit® pédiatrique : 70 mg/kg IVL (max 5 g).',
          ],
        },
      ],
    },
  ],
  sources: [
    {
      title: 'Goldfrank’s Toxicologic Emergencies (11th Edition)',
      organizationOrJournal: 'McGraw-Hill Education (Nelson LS et al.)',
      publicationYear: 2019,
      evidenceType: 'revue',
    },
    {
      title: 'Recommandations formalisées d’experts : Prise en charge des intoxications médicamenteuses graves',
      organizationOrJournal: 'SRLF / SFMU',
      publicationYear: 2017,
      evidenceType: 'recommandation',
    },
    {
      title: 'European Resuscitation Council Guidelines 2021: Cardiac arrest in special circumstances',
      organizationOrJournal: 'Resuscitation (ERC)',
      publicationYear: 2021,
      evidenceType: 'recommandation',
    },
    {
      title: 'Extracorporeal treatment for methanol and ethylene glycol poisoning (EXTRIP Workgroup)',
      organizationOrJournal: 'Critical Care Medicine / Clinical Toxicology (EXTRIP)',
      publicationYear: 2015,
      evidenceType: 'recommandation',
    },
  ],
  lastVerifiedAt: '2026-12-29',
};

export const SHEET_PAIN_ANALGESICS: SheetBrick = {
  id: 'sheet-pain-analgesics',
  type: 'protocole',
  module: 'points-d-appel',
  title: 'Douleur aiguë & Antalgiques (Somatique, Neuropathique & Multimodale)',
  shortTitle: 'Douleur & Antalgiques',
  subtitle:
    'Évaluation, stratégie multimodale EBM (paracétamol, AINS, néfopam, morphine titrée, kétamine sub-dissociative, neuropathique) & note empirique hors-AMM sur le néfopam oral dentaire',
  keywords: [
    'douleur',
    'antalgique',
    'analgesie',
    'multimodale',
    'somatique',
    'nociceptive',
    'neuropathique',
    'dn4',
    'eva',
    'en',
    'algoplus',
    'evendol',
    'flacc',
    'paracetamol',
    'ains',
    'ibuprofene',
    'ketoprofene',
    'nefopam',
    'acupan',
    'dentaire',
    'abces dentaire',
    'morphine',
    'titration',
    'oxycodone',
    'fentanyl',
    'naloxone',
    'tramadol',
    'codeine',
    'ketamine',
    'meopa',
    'duloxetine',
    'venlafaxine',
    'gabapentine',
    'pregabaline',
    'amitriptyline',
    'lidocaine',
    'capsaicine',
    'hors-amm',
    'empirique',
  ],
  specialties: ['rea-anesth', 'general', 'neuro', 'locomoteur'],
  contexts: ['urgences', 'ambulatoire', 'rea-bloc', 'pediatrie'],
  population: 'both',
  isDemoPhase0: true,
  summaryBanner:
    'Distinguer douleur nociceptive/somatique vs neuropathique (DN4 ≥ 4), associer précocement une analgésie multimodale adaptée au terrain et réévaluer systématiquement (30 min IV / 60 min PO). Praxis est une aide au raisonnement : la décision clinique, la vérification des contre-indications et la prescription appartiennent EXCLUSIVEMENT au médecin.',
  quickToolIds: ['calc-ckd-epi'],
  blocks: [
    {
      id: 'pain-1-checklist',
      number: 1,
      title: 'Check-list d’évaluation, Réévaluation & Responsabilité médicale',
      subtitle: 'Mesurer objectivement avant de traiter, puis contrôler l’efficacité',
      tone: 'action',
      checklist: [
        {
          id: 'pain-c1',
          category: 'Échelle',
          label: 'Quantifier la douleur : EN/EVA (adulte communicant), Algoplus (sujet âgé / trouble cognitif), EVENDOL ou FLACC (pédiatrie)',
          required: true,
        },
        {
          id: 'pain-c2',
          category: 'Mécanisme',
          label: 'Typifier la douleur : nociceptive/somatique (mécanique, inflammatoire, viscérale) vs neuropathique (DN4 ≥ 4 : brûlures, décharges électriques, picotements, allodynie)',
          required: true,
        },
        {
          id: 'pain-c3',
          category: 'Terrain',
          label: 'Vérifier systématiquement poids (< 50 kg ?), fonction rénale (DFG/IRA), hépatique, grossesse (≥ 24 SA ?), allergies, ATCD d’épilepsie/glaucome/RAU et co-traitements',
          required: true,
        },
        {
          id: 'pain-c4',
          category: 'Réévaluation',
          label: 'Réévaluer l’intensité et la tolérance (FR, SpO₂, sédation EDS, NAUSÉES) à 30 min après IV / 60 min après PO',
          required: true,
        },
      ],
      nodes: [
        {
          id: 'pain-1-disclaimer',
          title: 'Avertissement déontologique & médico-légal',
          badge: 'Essentiel',
          severity: 'warning',
          summary:
            'Praxis est un outil d’aide au raisonnement clinique et ne se substitue jamais au jugement médical. La décision diagnostique, la vérification des contre-indications individuelles et la prescription finale reviennent EXCLUSIVEMENT au médecin en charge du patient.',
        },
      ],
    },
    {
      id: 'pain-2-nociceptive',
      number: 2,
      title: 'Douleur nociceptive / somatique (Paliers 1, Néfopam & Palier 2)',
      subtitle: 'Base multimodale avant toute escalade morphinique',
      nodes: [
        {
          id: 'pain-2-paracetamol',
          title: 'Paracétamol (Palier 1 — socle multimodal)',
          details: [
            'Adulte ≥ 50 kg sans facteur de risque : 1 g / 6 h (max 4 g/j).',
            'Réduire à 3 g/j (voire espacer à 8–12 h) si : poids < 50 kg, dénutrition, alcoolisation chronique, insuffisance hépatocellulaire, sujet âgé fragile.',
            'Aucune supériorité démontrée de la voie IV sur la voie PO à absorption digestive intacte — privilégier PO dès que possible.',
          ],
        },
        {
          id: 'pain-2-ains',
          title: 'AINS (Ibuprofène, Kétoprofène) — très efficaces mais contre-indications strictes',
          details: [
            'Excellente efficacité sur la douleur inflammatoire aiguë (colique néphrétique, traumatologie, post-opératoire, dysménorrhée).',
            'CONTRE-INDICATIONS FORMELLES : IRA / déshydratation / hypovolémie, IRC sévère, insuffisance cardiaque, UGD évolutif / hémorragie digestive, grossesse ≥ 24 SA (fermeture canal artériel, toxicité rénale fœtale).',
            'DANGER INFECTIEUX (ANSM / HAS) : proscrire absolument les AINS en cas de cellulite / abcès dentaire ou d’infection cutanée/ORL → risque documenté de progression vers une fasciite nécrosante / cellulite cervico-faciale grave !',
            'Associer un IPP si terrain à risque digestif.',
          ],
        },
        {
          id: 'pain-2-nefopam',
          title: 'Néfopam (Acupan®) — antalgique central non opioïde',
          details: [
            'Posologie AMM IV : 20 mg en perfusion lente (15–30 min, jamais en bolus IVD !) toutes les 4 à 6 h, max 120 mg/24 h.',
            'Mécanisme : inhibition centrale de la recapture de la sérotonine, noradrénaline et dopamine (non AINS, non morphinique, pas de dépression respiratoire).',
            'Contre-indications strictes : antécédents de convulsions / épilepsie, risque de rétention aiguë d’urines (troubles urétro-prostatiques), glaucome par fermeture de l’angle, tachyarythmie / coronaropathie sévère.',
            'Effets indésirables fréquents : effets atropiniques (bouche sèche, tachycardie, sueurs, vertiges, nausées, RAU) et risque de mésusage / dépendance.',
          ],
        },
        {
          id: 'pain-2-nefopam-dental-empirical',
          title: 'Néfopam ampoule IV pris par voie orale (sur sucre / en bouche) dans la douleur dentaire',
          badge: 'Empirique · Hors-AMM',
          severity: 'warning',
          summary:
            'Pratique hospitalière empirique rapportée en soulagement rapide de certaines douleurs dentaires aiguës sévères (notamment lorsque les AINS sont proscrits sur infection/abcès) — NON validée par des essais randomisés et HORS AMM en France.',
          details: [
            'Pharmacologie (ANSM / littérature) : biodisponibilité orale modérée (~30–40 % par effet de premier passage hépatique), pic plasmatique (Tmax) ~1–3 h, goût très amer.',
            'Mise à disposition récente de comprimés oraux dosés à 30 mg en France afin de limiter le détournement / mésusage des ampoules injectables.',
            'Contre-indications IDENTIQUES à la voie IV (convulsions, glaucome par fermeture de l’angle, RAU, tachycardie/cardiopathie ischémique, surveillance mésusage).',
            'Rappel médico-légal : en l’absence de preuve EBM de niveau élevé et s’agissant d’un usage hors-AMM, l’appréciation du bénéfice-risque, l’information patient et la prescription relèvent exclusivement du médecin.',
          ],
        },
        {
          id: 'pain-2-step2',
          title: 'Palier 2 (Tramadol, Codéine)',
          details: [
            'Efficacité variable selon le polymorphisme CYP2D6 (métaboliseurs lents ou ultra-rapides).',
            'Tramadol : risque de nausées/vomissements, confusion chez le sujet âgé, hypoglycémie, convulsions et syndrome sérotoninergique (attention ISRS/IRSN/venlafaxine !).',
            'Souvent préférable de passer directement à de faibles doses d’opioïde fort titré si douleur sévère (EN ≥ 6–7/10) plutôt que de multiplier les paliers 2.',
          ],
        },
      ],
    },
    {
      id: 'pain-3-morphine',
      number: 3,
      title: 'Titration morphinique IV (Douleur aiguë sévère EN ≥ 6–7/10)',
      subtitle: 'Protocole sécurisé SFMU / SFAR avec verrous de surveillance',
      tone: 'danger',
      nodes: [
        {
          id: 'pain-3-protocol',
          title: 'Protocole de titration IV',
          details: [
            'Bolus initial : 0,05 à 0,1 mg/kg IV (habituellement 2–3 mg chez le sujet âgé/fragile, 3–5 mg chez l’adulte standard) puis réinjection de 2–3 mg toutes les 5–7 min jusqu’à EN ≤ 3/10.',
            'Ne jamais attendre que la douleur soit insoutenable pour initier une analgésie multimodale associée (paracétamol ± néfopam ± kétamine).',
            'Insuffisance rénale (DFG < 30 mL/min) : risque d’accumulation des métabolites actifs (M6G/M3G) → préférer oxycodone (adaptation) ou fentanyl / alfentanil IV.',
          ],
        },
        {
          id: 'pain-3-safety',
          title: 'Verrous de sécurité obligatoires',
          badge: 'Critique',
          severity: 'critical',
          details: [
            'Score de sédation (EDS) : arrêter immédiatement la titration si EDS ≥ 2 (somnolent mais réveillable) !',
            'Fréquence respiratoire (FR) < 10–12/min ou SpO₂ en baisse → arrêt, stimulation, O₂.',
            'Naloxone prête à portée de main (dilution 0,4 mg dans 10 mL NaCl = 0,04 mg/mL, titration IV de 0,04 à 0,08 mg toutes les 2 min pour lever la dépression respiratoire sans brutalement réveiller la douleur ni induire un OAP !).',
          ],
        },
      ],
    },
    {
      id: 'pain-4-ketamine-alr',
      number: 4,
      title: 'Kétamine sub-dissociative, MEOPA & Analgésie locorégionale (ALR)',
      subtitle: 'Armes d’épargne morphinique majeures aux urgences et en réa/bloc',
      nodes: [
        {
          id: 'pain-4-ketamine',
          title: 'Kétamine faible dose (sub-dissociative)',
          summary: 'Motov et al. (Ann Emerg Med 2015) : non-infériorité antalgique vs morphine IV avec épargne morphinique.',
          details: [
            'Dose : 0,15 à 0,3 mg/kg IVL sur 10–15 min (perfusion lente ! réduit drastiquement les effets psychodysleptiques vs bolus rapide).',
            'Indications : douleur sévère réfractaire, polytraumatisme, hyperalgésie, tolérance aux opioïdes (douleur chronique / substitution), préservation hémodynamique & respiratoire.',
          ],
        },
        {
          id: 'pain-4-meopa-alr',
          title: 'MEOPA & ALR (blocs nerveux / anesthésie locale)',
          details: [
            'MEOPA : geste court douloureux (réduction, suture, pansement). CI : pneumothorax non drainé, occlusion intestinale, trauma crânien / HTIC, chirurgie ophtalmologique récente avec gaz.',
            'ALR : bloc ilio-fascial / fémoral dans la fracture du col du fémur, bloc dentaire/tronculaire, anesthésie locale topique (lidocaïne adrénalinée pour sutures distales hors nécrose avérée).',
          ],
        },
      ],
    },
    {
      id: 'pain-5-neuropathic',
      number: 5,
      title: 'Douleur neuropathique (DN4 ≥ 4) — Recommandations NeuPSIG / SFETD 2020',
      subtitle: 'Les opioïdes et les AINS sont peu efficaces : traiter le mécanisme',
      nodes: [
        {
          id: 'pain-5-firstline',
          title: '1re intention systémique (titration progressive, évaluation à 4–6 semaines)',
          details: [
            'Antidépresseurs IRSN : duloxétine (30 → 60 mg/j) ou venlafaxine LP (attention HTA, tachycardie, QT, syndrome sérotoninergique).',
            'Antidépresseurs tricycliques : amitriptyline faible dose (10–25 mg le soir, titration lente) — CI : glaucome, RAU, trouble de conduction/BAV, sujet âgé confus/chuteur (effets anticholinergiques).',
            'Gabapentinoïdes : gabapentine ou prégabaline — adaptation OBLIGATOIRE au DFG (accumulation rénale !). Prégabaline : prescription sécurisée (risque de mésusage / sédation).',
          ],
        },
        {
          id: 'pain-5-topical',
          title: '1re / 2e intention topique (douleur neuropathique localisée)',
          details: [
            'Emplâtres de lidocaïne 5 % (ex. zona / douleur post-zostérienne localisée, 12 h/24 h sur peau intacte).',
            'Patch de capsaïcine 8 % en centre spécialisé (douleurs neuropathiques périphériques localisées).',
          ],
        },
      ],
    },
    {
      id: 'pain-6-special',
      number: 6,
      title: 'Situations particulières (Dentaire, IRC, Grossesse)',
      subtitle: 'Adapter avant de prescrire',
      nodes: [
        {
          id: 'pain-6-dental',
          title: 'Abcès / infection dentaire aiguë',
          details: [
            'ZÉRO AINS (risque de cellulite cervico-faciale / fasciite nécrosante).',
            'Base : paracétamol ± opioïde adapté ± avis chirurgical/dentaire (le traitement étiologique est le DRAINAGE / geste dentaire et l’antibiothérapie si signes généraux/locorégionaux).',
            'Néfopam IVL (ou note empirique hors-AMM orale ci-dessus selon décision médicale stricte et absence de CI).',
          ],
        },
        {
          id: 'pain-6-renal-preg',
          title: 'IRC & Grossesse',
          details: [
            'IRC sévère (DFG < 30 mL/min) : proscrire AINS ; adapter gabapentine/prégabaline et éviter morphine prolongée (préférer oxycodone/fentanyl).',
            'Grossesse : paracétamol 1re intention ; AINS contre-indiqués dès 24 SA (et à éviter dès le 1er trimestre selon ANSM) ; éviter codéine/tramadol prolongés.',
          ],
        },
      ],
    },
    {
      id: 'pain-7-myths',
      number: 7,
      title: 'Mythes démontés & pièges classiques',
      subtitle: '5 idées reçues encore trop fréquentes',
      nodes: [
        { id: 'pain-7-m1', title: 'Mythe 1 : « Le paracétamol IV est plus puissant que le PO »', summary: 'FAUX ! À absorption digestive conservée, efficacité analgésique comparable (délai légèrement plus court en IV).' },
        { id: 'pain-7-m2', title: 'Mythe 2 : « Les AINS sont sans risque sur un abcès dentaire tant qu’il y a un antibiotique »', summary: 'FAUX ! Risque documenté d’aggravation vers une cellulite nécrosante / médiastinite.' },
        { id: 'pain-7-m3', title: 'Mythe 3 : « Il faut toujours respecter l’ordre Palier 1 → 2 → 3 »', summary: 'FAUX ! Une douleur aiguë sévère (EN ≥ 6–7/10) justifie une titration morphinique IV d’emblée associée au palier 1.' },
        { id: 'pain-7-m4', title: 'Mythe 4 : « L’acupan oral (ampoule IV sur sucre) est validé par l’AMM »', summary: 'FAUX ! C’est une pratique empirique hors-AMM à biodisponibilité réduite (~30–40 %) avec les mêmes contre-indications qu’en IV.' },
        { id: 'pain-7-m5', title: 'Mythe 5 : « La morphine est efficace sur les brûlures neuropathiques »', summary: 'FAUX ! Faible efficacité et tolérance médiocre ; cibler DN4 ≥ 4 avec IRSN, gabapentinoïde, amitriptyline faible dose ou topiques.' },
      ],
    },
    {
      id: 'pain-8-peds',
      number: 8,
      title: 'Spécificités pédiatriques',
      subtitle: 'Adapter échelle et posologie au poids',
      tone: 'pediatric',
      nodes: [
        {
          id: 'pain-8-list',
          title: 'Repères essentiels chez l’enfant',
          details: [
            'Échelles : EVENDOL (0–7 ans urgences), FLACC, échelle des visages dès 4 ans, EN/EVA dès 6–8 ans.',
            'Paracétamol : 15 mg/kg/6 h (max 60 mg/kg/j).',
            'Ibuprofène : 10 mg/kg/8 h dès 3 mois — PROSCRIRE en cas de varicelle, déshydratation, infection sévère ou suspicion d’infection cutanée.',
            'Codéine CONTRE-INDIQUÉE < 12 ans (et jusqu’à 18 ans après amygdalectomie / adénoïdectomie : risque fatal de dépression respiratoire chez métaboliseur ultra-rapide CYP2D6).',
            'Néfopam (Acupan®) : hors-AMM en pédiatrie (< 15 ans).',
          ],
        },
      ],
    },
  ],
  sources: [
    {
      title: 'Recommandations formalisées d’experts : Sédation et analgésie en structure d’urgence',
      organizationOrJournal: 'SFMU / SFAR',
      publicationYear: 2010,
      evidenceType: 'recommandation',
    },
    {
      title: 'Intravenous Subdissociative-Dose Ketamine Versus Morphine for Analgesia in the Emergency Department',
      organizationOrJournal: 'Annals of Emergency Medicine (Motov S et al.)',
      publicationYear: 2015,
      evidenceType: 'essai-randomise',
    },
    {
      title: 'Pharmacotherapy for neuropathic pain in adults: systematic review and meta-analysis / SFETD 2020',
      organizationOrJournal: 'The Lancet Neurology / SFETD (Finnerup NB et al. / Moisset X et al.)',
      publicationYear: 2020,
      evidenceType: 'recommandation',
    },
    {
      title: 'Anti-inflammatoires non stéroïdiens (AINS) et complications infectieuses graves / Néfopam bon usage',
      organizationOrJournal: 'ANSM / HAS',
      publicationYear: 2023,
      evidenceType: 'recommandation',
    },
  ],
  lastVerifiedAt: '2026-12-29',
};

export const IBCC_SHEETS_PART6: SheetBrick[] = [
  SHEET_HYPEREOSINOPHILIA,
  SHEET_POLYCYTHEMIA,
  SHEET_TOXICOLOGY_ANTIDOTES,
  SHEET_PAIN_ANALGESICS,
];
