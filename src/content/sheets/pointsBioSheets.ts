import type { SheetBrick } from '../../core/types/knowledge';

/**
 * Lot 3C — 5 fiches Points d'appel biologiques (10 blocs fractals).
 * Hypoglycémie et Hyperglycémie sont STRICTEMENT séparées.
 */

export const SHEET_MAT: SheetBrick = {
  id: 'sheet-mat',
  type: 'point-d-appel',
  module: 'points-d-appel',
  title: 'Microangiopathie thrombotique (MAT / PTT / SHU)',
  shortTitle: 'MAT (PTT / SHU)',
  subtitle: 'Triade anémie hémolytique mécanique (schizocytes) + thrombopénie + souffrance d’organe — score PLASMIC & verrou anti-plaquettes',
  keywords: ['mat', 'ptt', 'ttp', 'shu', 'schizocytes', 'adamts13', 'plasmic', 'hemolyse', 'thrombopenie', 'echanges plasmatiques'],
  specialties: ['hemato', 'rea-anesth', 'nephro'],
  contexts: ['urgences', 'rea-bloc'],
  population: 'both',
  isDemoPhase0: true,
  summaryBanner:
    'VERROU ABSOLU : NE PAS transfuser de plaquettes devant une MAT/PTT suspectée (risque de thrombose microvasculaire fatale, sauf hémorragie vitale incontrôlable) ! Prélever ADAMTS13 AVANT tout plasma.',
  quickToolIds: ['calc-plasmic'],
  blocks: [
    {
      id: 'mat-1',
      number: 1,
      title: 'Définir & confirmer',
      nodes: [
        {
          id: 'mat-1-def',
          title: 'Triade biologique et clinique',
          summary: 'Anémie hémolytique mécanique (schizocytes sur frottis, Coombs négatif, haptoglobine effondrée, LDH ↑↑) + thrombopénie périphérique + souffrance viscérale (cerveau, rein, cœur, tube digestif).',
          linkToId: 'profile-hemolysis',
        },
      ],
    },
    {
      id: 'mat-2',
      number: 2,
      title: 'Caractériser (Probabilité de PTT par PLASMIC)',
      nodes: [
        {
          id: 'mat-2-plas',
          title: 'Calculer immédiatement le score PLASMIC',
          summary: 'Estime la probabilité d’un déficit sévère en ADAMTS13 (< 10 %).',
          invokeToolIds: ['calc-plasmic'],
        },
      ],
    },
    {
      id: 'mat-3',
      number: 3,
      title: 'Gravité immédiate / Red flags',
      tone: 'danger',
      nodes: [
        {
          id: 'mat-3-rf',
          title: 'Atteintes viscérales menaçant la vie',
          badge: 'Urgence vitale',
          severity: 'critical',
          details: [
            'Atteinte neurologique (confusion, déficit transitoire, convulsions, coma) → PTT jusqu’à preuve du contraire !',
            'Atteinte myocardique (élévation de troponine, douleur thoracique, arythmie).',
            'Insuffisance rénale aiguë sévère / anurie (plutôt SHU ou HTA maligne).',
          ],
        },
      ],
    },
    {
      id: 'mat-4',
      number: 4,
      title: 'Causes à ne pas rater',
      tone: 'danger',
      nodes: [
        {
          id: 'mat-4-cnm',
          title: 'Les grands tableaux de MAT',
          details: [
            'PTT (Purpura Thrombotique Thrombocytopénique) : déficit sévère ADAMTS13 (< 10 %) — urgence absolue.',
            'SHU typique (post-diarrhée à E. coli STEC / Shiga-toxine) vs SHU atypique (dérégulation du complément).',
            'MAT secondaires : HTA maligne, HELLP / prééclampsie sévère, sepsis/CIVD, cancer métastatique, médicaments (quinine, ciclosporine, gemcitabine, clopidogrel), maladies auto-immunes (lupus, SAPL).',
          ],
        },
      ],
    },
    {
      id: 'mat-5',
      number: 5,
      title: 'Autres diagnostics différentiels',
      nodes: [
        {
          id: 'mat-5-dd',
          title: 'À écarter systématiquement',
          details: [
            'CIVD (ici TP/TCA allongés et fibrinogène bas, contrairement au PTT où l’hémostase standard est normale !).',
            'Syndrome d’Evans (hémolyse auto-immune : Coombs DIRECT positif !).',
            'Prothèse valvulaire mécanique fuyante (schizocytes sans thrombopénie marquée).',
          ],
        },
      ],
    },
    {
      id: 'mat-6',
      number: 6,
      title: 'Bilan & examens raisonnés',
      nodes: [
        {
          id: 'mat-6-bilan',
          title: 'Prélèvements indispensables AVANT traitement',
          details: [
            'Frottis sanguin (quantification des schizocytes ≥ 1 %), haptoglobine, LDH, bilirubine libre, réticulocytes, Coombs direct.',
            'Tube citraté pour activité ADAMTS13 (AVANT tout échange plasmatique / PFC !).',
            'TP/TCA/fibrinogène (éliminer CIVD), créatinine, BU/protéinurie, troponine hs, β-hCG si femme en âge de procréer.',
            'Coproculture / PCR Shiga-toxine si diarrhée.',
          ],
        },
      ],
    },
    {
      id: 'mat-7',
      number: 7,
      title: 'Prise en charge initiale',
      tone: 'action',
      nodes: [
        {
          id: 'mat-7-pec',
          title: 'Urgence réanimation + avis CNR-MAT / hématologie',
          details: [
            'Si forte suspicion de PTT (PLASMIC ≥ 6 ou clinique typique) : échanges plasmatiques quotidiens EN URGENCE + corticoïdes (± rituximab / caplacizumab selon centre).',
            'Si attente d’échanges plasmatiques impossible immédiatement : discuter perfusion de plasma frais congelé (PFC) après prélèvement ADAMTS13.',
            'Transfusion de CGR autorisée si anémie symptomatique/sévère ; PAS de transfusion plaquettaire !',
          ],
        },
      ],
    },
    {
      id: 'mat-8',
      number: 8,
      title: 'Pièges & pearls',
      nodes: [
        {
          id: 'mat-8-p',
          title: 'Trois pièges mortels',
          details: [
            'Transfuser des plaquettes « pour remonter à 50 G/L avant un geste » dans un PTT peut déclencher un AVC ou un IDM fatal.',
            'Des schizocytes peuvent être absents ou rares le tout premier jour : répéter le frottis si suspicion forte.',
            'La pentade historique complète (fièvre, neuro, rein, anémie, thrombopénie) est rare (< 10 %) : ne pas l’attendre !',
          ],
        },
      ],
    },
    {
      id: 'mat-9',
      number: 9,
      title: 'Variantes pédiatriques',
      nodes: [
        {
          id: 'mat-9-ped',
          title: 'Chez l’enfant',
          details: [
            'Le SHU typique post-diarrhée (E. coli STEC) est la cause prédominante de MAT pédiatrique (traitement symptomatique, éviter antibiotiques dans STEC classique).',
            'Le PTT congénital (syndrome d’Upshaw-Schulman) existe dès la petite enfance.',
          ],
        },
      ],
    },
    {
      id: 'mat-10',
      number: 10,
      title: 'Orientation & réévaluation',
      nodes: [
        {
          id: 'mat-10-or',
          title: 'Hospitalisation systématique en soins critiques / réanimation',
          details: [
            'Transfert rapide vers un centre expert disposant des échanges plasmatiques 24h/24 et contact avec le réseau CNR-MAT.',
          ],
        },
      ],
    },
  ],
  sources: [
    {
      title: 'Derivation and external validation of the PLASMIC score for rapid assessment of adults with thrombotic microangiopathies',
      organizationOrJournal: 'The Lancet Haematology (Bendapudi PK et al.)',
      publicationYear: 2017,
      evidenceType: 'cohorte',
      pmidOrDoi: '28259520',
    },
    {
      title: 'ISTH guidelines for the diagnosis and treatment of thrombotic thrombocytopenic purpura',
      organizationOrJournal: 'Journal of Thrombosis and Haemostasis (Zheng XL et al.)',
      publicationYear: 2020,
      evidenceType: 'recommandation',
      pmidOrDoi: '32691490',
    },
  ],
  lastVerifiedAt: '2026-12-28',
};

export const SHEET_HYPOGLYCEMIE: SheetBrick = {
  id: 'sheet-hypoglycemie',
  type: 'point-d-appel',
  module: 'points-d-appel',
  title: 'Hypoglycémie',
  shortTitle: 'Hypoglycémie',
  subtitle: 'Urgence métabolique immédiatement réversible (triade de Whipple) — distincte de l’hyperglycémie',
  keywords: ['hypoglycemie', 'sucre', 'glycemie basse', 'g30', 'glucagon', 'sulfamide', 'whipple', 'coma'],
  specialties: ['endocrino', 'rea-anesth', 'general'],
  contexts: ['urgences', 'ambulatoire', 'rea-bloc', 'pediatrie'],
  population: 'both',
  isDemoPhase0: true,
  summaryBanner:
    'Toute hypoglycémie symptomatique (< 3,9 mmol/L chez le diabétique ; < 2,8–3,0 mmol/L hors diabète) exige un resucrage immédiat (PO si conscient, G30 % IV ou glucagon IM/nasal si trouble de conscience).',
  blocks: [
    {
      id: 'hypog-1',
      number: 1,
      title: 'Définir & confirmer',
      nodes: [
        {
          id: 'hypog-1-def',
          title: 'Triade de Whipple (hors diabétique) & seuils ADA',
          details: [
            '1. Symptômes neuroglycopéniques ou adrénergiques compatibles.',
            '2. Glycémie veineuse basse documentée (< 3,9 mmol/L / 0,70 g/L chez diabétique ; sévère si trouble cognitif nécessitant aide d’un tiers ou < 3,0 mmol/L / 0,54 g/L).',
            '3. Régression des symptômes après correction glycémique.',
          ],
        },
      ],
    },
    {
      id: 'hypog-2',
      number: 2,
      title: 'Caractériser',
      nodes: [
        {
          id: 'hypog-2-car',
          title: 'Signes adrénergiques vs neuroglycopéniques',
          details: [
            'Adrénergiques (précoces, masqués par les β-bloquants !) : sueurs, tremblements, tachycardie, faim impérieuse.',
            'Neuroglycopéniques (graves) : confusion, troubles de parole, déficit focal (« pseudo-AVC »), convulsions, coma.',
          ],
        },
      ],
    },
    {
      id: 'hypog-3',
      number: 3,
      title: 'Gravité immédiate / Red flags',
      tone: 'danger',
      nodes: [
        {
          id: 'hypog-3-rf',
          title: 'Critères d’hospitalisation / surveillance prolongée',
          badge: 'Critique',
          severity: 'critical',
          details: [
            'Trouble de conscience, convulsions, déficit focal, impossibilité de resucrage oral.',
            'Hypoglycémie sous SULFAMIDE hypoglycémiant (glibenclamide, gliclazide, glimépiride) → risque de récidive ≥ 24–48 h !',
            'Insuffisance rénale ou hépatique sévère, intoxication alcoolique aiguë.',
          ],
        },
      ],
    },
    {
      id: 'hypog-4',
      number: 4,
      title: 'Causes à ne pas rater',
      tone: 'danger',
      nodes: [
        {
          id: 'hypog-4-cnm',
          title: 'Étiologies critiques',
          details: [
            'Surdosage en insuline ou sulfamide hypoglycémiant (erreur, insuffisance rénale aiguë, jeûne).',
            'Sepsis sévère, insuffisance hépatique fulminante, insuffisance surrénalienne aiguë.',
            'Intoxication alcoolique aiguë chez sujet dénutri, ingestion volontaire (insuline/sulfamides).',
          ],
        },
      ],
    },
    {
      id: 'hypog-5',
      number: 5,
      title: 'Autres causes fréquentes',
      nodes: [
        {
          id: 'hypog-5-freq',
          title: 'Chez le diabétique connu',
          details: [
            'Repas sauté ou retardé, activité physique inhabituelle, lipodystrophie (absorption erratique).',
          ],
        },
      ],
    },
    {
      id: 'hypog-6',
      number: 6,
      title: 'Bilan & examens raisonnés',
      nodes: [
        {
          id: 'hypog-6-bilan',
          title: 'Prélèvements pendant l’hypoglycémie (hors diabétique !)',
          details: [
            'Chez le NON-diabétique (sans retarder le resucrage !) : tube veineux pour glycémie, insuline, peptide C, pro-insuline, β-hydroxybutyrate, toxiques (sulfamides).',
            'Vérifier systématiquement la fonction rénale et hépatique.',
          ],
        },
      ],
    },
    {
      id: 'hypog-7',
      number: 7,
      title: 'Prise en charge initiale',
      tone: 'action',
      nodes: [
        {
          id: 'hypog-7-pec',
          title: 'Resucrage immédiat (règle des 15 g)',
          details: [
            'Patient CONSCIENT et déglutition sûre : 15 g de glucides rapides PO (3 morceaux de sucre ou 15 cL de jus/soda sucré) + recontrôle à 15 min → puis collation glucides lents.',
            'Trouble de conscience / refus / vomissements : G30 % IV (1 à 2 ampoules = 6–12 g à 3–6 g/amp selon flacon, ou G10 % 150 mL IV) ; si pas de VVP → glucagon 1 mg IM ou 3 mg nasal (moins efficace chez alcoolique/jeûne prolongé).',
            'Ajouter impérativement vitamine B1 (thiamine) IV AVANT glucose si alcoolisme chronique / dénutrition !',
          ],
        },
      ],
    },
    {
      id: 'hypog-8',
      number: 8,
      title: 'Pièges & pearls',
      nodes: [
        {
          id: 'hypog-8-p',
          title: 'Trois pièges classiques',
          details: [
            'Le glucagon est inefficace si réserves hépatiques de glycogène épuisées (jeûne prolongé, cirrhose, intoxication alcoolique aiguë).',
            'Jamais de sortie rapide des urgences après une hypoglycémie sous sulfamide (surveillance ≥ 24 h avec perfusion G5 %/G10 % si besoin !).',
            'Une hypoglycémie peut mimer parfaitement un AVC avec hémiplégie complète : toujours faire une glycémie capillaire avant thrombolyse.',
          ],
          linkToId: 'proto-ci-thrombolyse-avc',
        },
      ],
    },
    {
      id: 'hypog-9',
      number: 9,
      title: 'Variantes pédiatriques',
      nodes: [
        {
          id: 'hypog-9-ped',
          title: 'Resucrage IV pédiatrique (éviter le G30 % hypertonique !)',
          details: [
            'Utiliser de préférence du G10 % IV : 2 mL/kg (0,2 g/kg) en bolus lent puis entretien adapté.',
            'Chez le nouveau-né/nourrisson : rechercher erreur innée du métabolisme si récidivant.',
          ],
        },
      ],
    },
    {
      id: 'hypog-10',
      number: 10,
      title: 'Orientation & réévaluation',
      nodes: [
        {
          id: 'hypog-10-or',
          title: 'Éviter la récidive',
          details: [
            'Hospitalisation si sulfamide, étiologie indéterminée, insuffisance rénale, récidive ou trouble neurologique prolongé.',
            'Revoir immédiatement les doses d’insuline/antidiabétiques et l’éducation thérapeutique.',
          ],
        },
      ],
    },
  ],
  sources: [
    {
      title: 'Standards of Care in Diabetes — Glycemic Goals and Hypoglycemia',
      organizationOrJournal: 'Diabetes Care (American Diabetes Association)',
      publicationYear: 2024,
      evidenceType: 'recommandation',
    },
  ],
  lastVerifiedAt: '2026-12-28',
};

export const SHEET_HYPERGLYCEMIE: SheetBrick = {
  id: 'sheet-hyperglycemie',
  type: 'point-d-appel',
  module: 'points-d-appel',
  title: 'Hyperglycémie aiguë (ACD / EHH)',
  shortTitle: 'Hyperglycémie',
  subtitle: 'Décompenser ou écarter une acidocétose (ACD) ou un état hyperosmolaire (EHH) — distincte de l’hypoglycémie (ADA/EASD 2024)',
  keywords: ['hyperglycemie', 'acidocetose', 'acd', 'ehh', 'cetose', 'osmolarite', 'diabete', 'insuline', 'sglt2'],
  specialties: ['endocrino', 'rea-anesth'],
  contexts: ['urgences', 'rea-bloc', 'ambulatoire'],
  population: 'both',
  isDemoPhase0: true,
  summaryBanner:
    'Devant toute hyperglycémie importante : mesurer la CÉTONÉMIE + gazométrie + natrémie corrigée ! VERROU VITAL : ne jamais démarrer l’insuline IV si K⁺ < 3,3–3,5 mmol/L.',
  quickToolIds: ['calc-na-corrected', 'calc-anion-gap', 'calc-osmolality'],
  blocks: [
    {
      id: 'hyperg-1',
      number: 1,
      title: 'Définir & confirmer',
      nodes: [
        {
          id: 'hyperg-1-def',
          title: 'Distinguer hyperglycémie simple, ACD et EHH (ADA/EASD 2024)',
          details: [
            'ACD : glycémie > 11 mmol/L (ou diabète connu — piège euglycémique sous iSGLT2 !), cétonémie ≥ 3,0 mmol/L (ou cétonurie ≥ 2+), pH < 7,30 ou HCO₃⁻ < 18 mmol/L.',
            'EHH : glycémie ≥ 33,3 mmol/L (6 g/L), osmolalité efficace ≥ 300–320 mOsm/kg, absence de cétose/acidose majeure.',
          ],
        },
      ],
    },
    {
      id: 'hyperg-2',
      number: 2,
      title: 'Caractériser (Calculs indispensables)',
      nodes: [
        {
          id: 'hyperg-2-calc',
          title: 'Corriger la natrémie & calculer le trou anionique / osmolalité',
          invokeToolIds: ['calc-na-corrected', 'calc-anion-gap', 'calc-osmolality'],
        },
      ],
    },
    {
      id: 'hyperg-3',
      number: 3,
      title: 'Gravité immédiate / Red flags',
      tone: 'danger',
      nodes: [
        {
          id: 'hyperg-3-rf',
          title: 'Critères de réanimation / soins intensifs',
          badge: 'Critique',
          severity: 'critical',
          details: [
            'pH < 7,00–7,10 ou HCO₃⁻ < 10 mmol/L, cétonémie > 6 mmol/L, K⁺ < 3,5 mmol/L à l’admission.',
            'GCS ≤ 12 / coma hyperosmolaire, choc hypovolémique, hypoxémie, grossesse.',
          ],
        },
      ],
    },
    {
      id: 'hyperg-4',
      number: 4,
      title: 'Causes déclenchantes à ne pas rater',
      tone: 'danger',
      nodes: [
        {
          id: 'hyperg-4-cnm',
          title: 'La décompensation est souvent le symptôme d’un autre drame !',
          details: [
            'Infection (urinaire, pulmonaire, pied diabétique, sepsis), SCA silencieux, AVC, pancréatite aiguë.',
            'Arrêt/oubli d’insuline, panne de pompe, corticoïdes, inhibiteur SGLT2 (acidocétose euglycémique !).',
          ],
        },
      ],
    },
    {
      id: 'hyperg-5',
      number: 5,
      title: 'Autres causes fréquentes',
      nodes: [
        {
          id: 'hyperg-5-freq',
          title: 'Découverte inaugurale ou déséquilibre chronique',
          details: [
            'Diabète de type 1 inaugural, non-observance, stress chirurgical ou infectieux bénin.',
          ],
        },
      ],
    },
    {
      id: 'hyperg-6',
      number: 6,
      title: 'Bilan & examens raisonnés',
      nodes: [
        {
          id: 'hyperg-6-bilan',
          title: 'Bilan d’urgence',
          details: [
            'Cétonémie capillaire (β-hydroxybutyrate), gazométrie (ABG ou VBG) + lactates.',
            'Ionogramme complet (K⁺, Na⁺, Cl⁻, HCO₃⁻), créatinine/urée, NFS, CRP, ECG (signes de dyskaliémie / SCA silencieux !), BU/ECBU.',
          ],
          linkToId: 'interp-abg',
        },
      ],
    },
    {
      id: 'hyperg-7',
      number: 7,
      title: 'Prise en charge initiale',
      tone: 'action',
      nodes: [
        {
          id: 'hyperg-7-pec',
          title: 'Ouvrir le Protocole Insuline (verrou K⁺, hydratation, IVSE, relais SC)',
          summary: 'Cristalloïde isotonique d’abord, K⁺ avant insuline si < 3,3–3,5 mmol/L, G5/G10 % dès glycémie ≤ 14 mmol/L.',
          linkToId: 'proto-insuline',
        },
      ],
    },
    {
      id: 'hyperg-8',
      number: 8,
      title: 'Pièges & pearls',
      nodes: [
        {
          id: 'hyperg-8-p',
          title: 'Quatre pièges majeurs',
          details: [
            'Acidocétose euglycémique sous iSGLT2 (empagliflozine, dapagliflozine) : glycémie parfois normale ou à 10 mmol/L !',
            'Arrêter l’insuline IVSE dès que la glycémie baisse (provoque un rebond d’acidocétose !) — ajouter du glucosé à la place.',
            'Arrêter l’IVSE sans avoir injecté l’insuline basale SC 1 à 2 h avant.',
            'Toujours rechercher une cause infectieuse ou un SCA silencieux.',
          ],
        },
      ],
    },
    {
      id: 'hyperg-9',
      number: 9,
      title: 'Variantes pédiatriques',
      nodes: [
        {
          id: 'hyperg-9-ped',
          title: 'Risque d’œdème cérébral chez l’enfant !',
          severity: 'critical',
          details: [
            'Hydratation PRUDENTE et PAS de bolus d’insuline IV chez l’enfant en ACD (débuter 0,05–0,1 UI/kg/h après 1 h de réhydratation).',
            'Surveiller céphalées, vomissements, bradycardie, somnolence (œdème cérébral → mannitol / NaCl 3 % urgent).',
          ],
        },
      ],
    },
    {
      id: 'hyperg-10',
      number: 10,
      title: 'Orientation & réévaluation',
      nodes: [
        {
          id: 'hyperg-10-or',
          title: 'Orientation',
          details: [
            'ACD / EHH → hospitalisation (USC/réanimation si critères bloc 3).',
            'Surveillance horaire glycémie/cétonémie et iono/gaz toutes les 2–4 h jusqu’à résolution.',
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

export const SHEET_HYPONATREMIE: SheetBrick = {
  id: 'sheet-hyponatremie',
  type: 'point-d-appel',
  module: 'points-d-appel',
  title: 'Hyponatrémie',
  shortTitle: 'Hyponatrémie',
  subtitle: 'Démarche ESE/ERA-EDTA 2014 : gravité neurologique d’abord, osmolalité, NaU/OsmU et verrou anti-MCP (≤ 8–10 mmol/L/24 h)',
  keywords: ['hyponatremie', 'na', 'sodium', 'siadh', 'nacl 3%', 'myelinolyse', 'mcp', 'ods', 'osmolalite', 'potomanie'],
  specialties: ['nephro', 'rea-anesth', 'endocrino', 'neuro'],
  contexts: ['urgences', 'rea-bloc', 'ambulatoire'],
  population: 'both',
  isDemoPhase0: true,
  summaryBanner:
    'VERROU ANTI-MYÉLINOLYSE (MCP / ODS) : ne jamais dépasser +8 à +10 mmol/L sur 24 h (≤ 6–8 mmol/L si haut risque : alcoolisme, dénutrition, hypokaliémie, cirrhose) ! Si signes neuro graves → bolus NaCl 3 % immédiat.',
  quickToolIds: ['calc-na-corrected', 'calc-osmolality'],
  blocks: [
    {
      id: 'hypona-1',
      number: 1,
      title: 'Définir & confirmer (Vraie hyponatrémie hypotonique ?)',
      nodes: [
        {
          id: 'hypona-1-def',
          title: 'Na⁺ < 135 mmol/L — éliminer d’abord fausse hyponatrémie et hyperglycémie',
          invokeToolIds: ['calc-na-corrected', 'calc-osmolality'],
        },
      ],
    },
    {
      id: 'hypona-2',
      number: 2,
      title: 'Caractériser (Chronologie & volémie)',
      nodes: [
        {
          id: 'hypona-2-car',
          title: 'Aiguë (< 48 h) vs chronique (≥ 48 h ou inconnue = chronique par défaut)',
          details: [
            'Évaluer la volémie extracellulaire : hypovolémique (déshydratation), euvolémique (SIADH, hypothyroïdie, ins. surrénalienne), hypervolémique (IC, cirrhose, syndrome néphrotique).',
          ],
        },
      ],
    },
    {
      id: 'hypona-3',
      number: 3,
      title: 'Gravité immédiate / Red flags (Symptômes neurologiques)',
      tone: 'danger',
      nodes: [
        {
          id: 'hypona-3-rf',
          title: 'Signes d’œdème cérébral sévère',
          badge: 'Urgence vitale',
          severity: 'critical',
          details: [
            'Sévères : vomissements, somnolence profonde, convulsions, coma (GCS ≤ 8), arrêt respiratoire.',
            'Modérés : nausées sans vomissements, confusion, céphalées.',
          ],
        },
      ],
    },
    {
      id: 'hypona-4',
      number: 4,
      title: 'Causes à ne pas rater',
      tone: 'danger',
      nodes: [
        {
          id: 'hypona-4-cnm',
          title: 'Urgences cachées derrière une hyponatrémie',
          details: [
            'Insuffisance surrénalienne aiguë (hypoNa⁺ + hyperK⁺ ± hypotension).',
            'Intoxication par l’eau aiguë (marathon, ecstasy/MDMA, potomanie sévère, résection prostate/TURP).',
            'SIADH secondaire à une tumeur (cancer pulmonaire à petites cellules), infection SNC/pulmonaire ou médicament.',
          ],
        },
      ],
    },
    {
      id: 'hypona-5',
      number: 5,
      title: 'Autres causes fréquentes',
      nodes: [
        {
          id: 'hypona-5-freq',
          title: 'Causes iatrogènes & courantes',
          details: [
            'Diurétiques thiazidiques (très fréquent chez le sujet âgé !), ISRS/IRSN, carbamazépine, oxcarbazépine.',
            'Insuffisance cardiaque, cirrhose décompensée, syndrome de « tea and toast » / buveurs de bière.',
          ],
        },
      ],
    },
    {
      id: 'hypona-6',
      number: 6,
      title: 'Bilan & examens raisonnés (AVANT traitement si stable)',
      nodes: [
        {
          id: 'hypona-6-bilan',
          title: 'Le quatuor ESE/ERA-EDTA',
          details: [
            '1. Osmolalité plasmatique (confirme hypotonie < 275 mOsm/kg) + glycémie/protides/lipides.',
            '2. Osmolalité urinaire (< 100 = potomanie / tea-and-toast ; > 100 = ADH active).',
            '3. Natriurèse (NaU ≤ 30 mmol/L = hypovolémie / hypovolémie efficace ; NaU > 30 = SIADH, diurétique, ins. surrénalienne, néphropathie).',
            '4. TSH et cortisolémie matinale (si suspicion SIADH).',
          ],
          linkToId: 'bio-na',
        },
      ],
    },
    {
      id: 'hypona-7',
      number: 7,
      title: 'Prise en charge initiale (ESE 2014)',
      tone: 'action',
      nodes: [
        {
          id: 'hypona-7-pec',
          title: 'Selon symptômes sévères vs non sévères',
          details: [
            'Symptômes SÉVÈRES : 150 mL de NaCl 3 % IV sur 20 min immédiatement (répétable 1–2× pour viser +5 mmol/L en 1 h !).',
            'Sans symptôme sévère : traiter la cause (arrêt médicament, restriction hydrique si SIADH, NaCl 0,9 % si hypovolémie) en contrôlant la natrémie toutes les 4–6 h !',
            'Objectif maximal : ≤ +10 mmol/L / 24 h (et ≤ +8 mmol/L / 24 h si risque élevé de MCP).',
          ],
        },
      ],
    },
    {
      id: 'hypona-8',
      number: 8,
      title: 'Pièges & pearls',
      nodes: [
        {
          id: 'hypona-8-p',
          title: 'Piège de la surcorrection brutale (« water diuresis »)',
          details: [
            'Chez le sujet hypovolémique, buveur de bière ou sous thiazidique, dès qu’on réhydrate l’ADH se coupe brutalement → diurèse massive d’eau libre → la natrémie s’envole !',
            'Surveiller la diurèse horaire : si > 100–150 mL/h ou montée trop rapide → freiner par eau libre / G5 % ± desmopressine (avis réa/néphro).',
          ],
        },
      ],
    },
    {
      id: 'hypona-9',
      number: 9,
      title: 'Variantes pédiatriques',
      nodes: [
        {
          id: 'hypona-9-ped',
          title: 'Chez l’enfant',
          details: [
            'Risque d’œdème cérébral aigu plus élevé : en cas de convulsions/coma, bolus NaCl 3 % 2–3 mL/kg IV lent (réévaluation immédiate).',
            'Ne plus utiliser de solutés hypotoniques en perfusion d’entretien hospitalière.',
          ],
        },
      ],
    },
    {
      id: 'hypona-10',
      number: 10,
      title: 'Orientation & réévaluation',
      nodes: [
        {
          id: 'hypona-10-or',
          title: 'Surveillance rapprochée',
          details: [
            'Symptômes neuro graves ou Na⁺ < 120 mmol/L → soins continus / réanimation pour contrôle Na⁺ toutes les 2–4 h.',
          ],
        },
      ],
    },
  ],
  sources: [
    {
      title: 'Clinical practice guideline on diagnosis and treatment of hyponatraemia',
      organizationOrJournal: 'European Journal of Endocrinology (Spasovski G et al., ESE / ERA-EDTA / ESICM)',
      publicationYear: 2014,
      evidenceType: 'recommandation',
      pmidOrDoi: '24569125',
    },
  ],
  lastVerifiedAt: '2026-12-28',
};

export const SHEET_HYPERKALIEMIE: SheetBrick = {
  id: 'sheet-hyperkaliemie',
  type: 'point-d-appel',
  module: 'points-d-appel',
  title: 'Hyperkaliémie',
  shortTitle: 'Hyperkaliémie',
  subtitle: 'Urgence rythmique absolue : ECG immédiat, calcium IV si signes ECG, insuline-glucose + salbutamol (ERC 2021)',
  keywords: ['hyperkaliemie', 'kaliemie', 'potassium', 'calcium', 'gluconate', 'insuline', 'salbutamol', 'qrs large', 'dialyse'],
  specialties: ['nephro', 'rea-anesth', 'cardio'],
  contexts: ['urgences', 'rea-bloc'],
  population: 'both',
  isDemoPhase0: true,
  summaryBanner:
    'K⁺ ≥ 5,5 mmol/L (critique ≥ 6,5 mmol/L ou signes ECG) : ECG 12 dérivations IMMÉDIAT ! Si signes ECG → CALCIUM IV dans la minute (gluconate 10 % ou chlorure) avant même de confirmer la prise de sang.',
  blocks: [
    {
      id: 'hk-1',
      number: 1,
      title: 'Définir & confirmer',
      nodes: [
        {
          id: 'hk-1-def',
          title: 'Écarter la fausse hyperkaliémie (SAUF urgence ECG !)',
          details: [
            'Causes pré-analytiques : garrot prolongé, pompage du poing, hémolyse du tube, tube EDTA contaminé, thrombocytose/hyperleucocytose majeures.',
            'Règle de sécurité : si K⁺ ≥ 6,0–6,5 mmol/L ou symptôme → ECG IMMÉDIAT d’abord ; ne jamais attendre le tube de contrôle pour protéger le cœur si l’ECG est modifié !',
          ],
          linkToId: 'bio-k',
        },
      ],
    },
    {
      id: 'hk-2',
      number: 2,
      title: 'Caractériser (Gravité biologique & ECG)',
      nodes: [
        {
          id: 'hk-2-ecg',
          title: 'Cascade ECG (ERC 2021)',
          details: [
            'Palier 1 : ondes T amples, pointues, symétriques (« en tente »).',
            'Palier 2 : PR allongé, onde P aplatie puis disparue, bradycardie/BAV.',
            'Palier 3 (PRÉ-TERMINAL) : QRS élargis → aspect sinusoïdal → FV/asystolie.',
          ],
        },
      ],
    },
    {
      id: 'hk-3',
      number: 3,
      title: 'Gravité immédiate / Red flags',
      tone: 'danger',
      nodes: [
        {
          id: 'hk-3-rf',
          title: 'Urgence vitale immédiate',
          badge: 'ACR imminent',
          severity: 'critical',
          details: [
            'Tout signe ECG d’hyperkaliémie (même T pointues si K⁺ élevé et terrain instable).',
            'K⁺ ≥ 6,5 mmol/L (ou montée très rapide : rhabdomyolyse, syndrome de lyse tumorale).',
            'Insuffisance rénale anurique, acidose métabolique sévère, faiblesse musculaire ascendante.',
          ],
        },
      ],
    },
    {
      id: 'hk-4',
      number: 4,
      title: 'Causes à ne pas rater',
      tone: 'danger',
      nodes: [
        {
          id: 'hk-4-cnm',
          title: 'Libération cellulaire massive ou blocage d’excrétion',
          details: [
            'Rhabdomyolyse, syndrome de lyse tumorale, ischémie de membre/mésentérique, hémolyse aiguë massive.',
            'Insuffisance rénale aiguë sévère / obstructive, insuffisance surrénalienne aiguë.',
            'Intoxication aux digitaliques (hyperkaliémie marqueur de gravité).',
          ],
        },
      ],
    },
    {
      id: 'hk-5',
      number: 5,
      title: 'Autres causes fréquentes',
      nodes: [
        {
          id: 'hk-5-freq',
          title: 'Causes iatrogènes très courantes',
          details: [
            'IEC / ARA2, spironolactone/éplérénone, amiloride, triméthoprime (Bactrim), AINS, héparine, ciclosporine/tacrolimus.',
            'Apports K⁺ excessifs (sel de régime !), acidose métabolique.',
          ],
        },
      ],
    },
    {
      id: 'hk-6',
      number: 6,
      title: 'Bilan & examens raisonnés',
      nodes: [
        {
          id: 'hk-6-bilan',
          title: 'Évaluation rapide',
          details: [
            'ECG immédiat + scope continu, tube de contrôle veineux (et gazométrie pour K⁺ rapide + pH/HCO₃⁻).',
            'Créatinine/urée, CPK si doute rhabdomyolyse, LDH/acide urique/phosphate si suspicion lyse.',
          ],
          linkToId: 'interp-abg',
        },
      ],
    },
    {
      id: 'hk-7',
      number: 7,
      title: 'Prise en charge initiale (ERC 2021 — 4 piliers)',
      tone: 'action',
      nodes: [
        {
          id: 'hk-7-pec',
          title: 'Séquence d’action rapide',
          details: [
            '1. PROTECTEUR MEMBRANAIRE (si signes ECG) : gluconate de calcium 10 % (10–30 mL IV en 2–5 min) ou chlorure de calcium 10 % (10 mL sur VVC/grosse veine) — effet en 1–3 min, durée 30–60 min (répéter si besoin ! Ne baisse PAS le K⁺ !).',
            '2. TRANSFERT INTRACELLULAIRE : Insuline rapide 10 UI IV + 25 g glucose (ex. 250 mL G10 % ou 80 mL G30 % — surveiller glycémie ≥ 6 h !) ET salbutamol nébulisé 10–20 mg.',
            '3. ÉLIMINATION : furosémide IV si diurèse conservée ± chélateurs modernes (cyclosilicate de zirconium / patiromer) ± hémodialyse en urgence si réfractaire / anurique.',
            '4. Bicarbonate de sodium IV : utile surtout si acidose métabolique sévère associée.',
          ],
        },
      ],
    },
    {
      id: 'hk-8',
      number: 8,
      title: 'Pièges & pearls',
      nodes: [
        {
          id: 'hk-8-p',
          title: 'Rappels essentiels',
          details: [
            'Le calcium stabilise la membrane myocardique mais NE DIMINUE PAS la kaliémie : toujours associer un traitement hypokaliémiant !',
            'L’hypoglycémie retardée après insuline-glucose IV est fréquente (surtout si insuffisance rénale sévère) : surveiller la glycémie capillaire toutes les heures pendant ≥ 6 h.',
            'Arrêter immédiatement tous les médicaments hyperkaliémiants et les apports K⁺.',
          ],
        },
      ],
    },
    {
      id: 'hk-9',
      number: 9,
      title: 'Variantes pédiatriques',
      nodes: [
        {
          id: 'hk-9-ped',
          title: 'Posologies pondérales pédiatriques',
          details: [
            'Gluconate de calcium 10 % : 0,5 mL/kg IV lent (max 20 mL) sur scope.',
            'Insuline rapide 0,1 UI/kg IV + glucose 0,5 g/kg (G10 % 5 mL/kg) ; salbutamol nébulisé adapté au poids.',
          ],
        },
      ],
    },
    {
      id: 'hk-10',
      number: 10,
      title: 'Orientation & réévaluation',
      nodes: [
        {
          id: 'hk-10-or',
          title: 'Scope continu & contrôle biologique',
          details: [
            'K⁺ ≥ 6,0 mmol/L ou signes ECG → surveillance scopée en USC/réanimation + recontrôle K⁺ et glycémie à H1–H2.',
            'Contacter le néphrologue/réanimateur tôt si anurie, lyse massive ou K⁺ réfractaire.',
          ],
        },
      ],
    },
  ],
  sources: [
    {
      title: 'European Resuscitation Council Guidelines 2021: Cardiac arrest in special circumstances (Hyperkalaemia)',
      organizationOrJournal: 'Resuscitation (Lott C et al., ERC)',
      publicationYear: 2021,
      evidenceType: 'recommandation',
      pmidOrDoi: '10.1016/j.resuscitation.2021.02.011',
    },
  ],
  lastVerifiedAt: '2026-12-28',
};

export const POINTS_BIO_SHEETS: SheetBrick[] = [
  SHEET_MAT,
  SHEET_HYPOGLYCEMIE,
  SHEET_HYPERGLYCEMIE,
  SHEET_HYPONATREMIE,
  SHEET_HYPERKALIEMIE,
];
