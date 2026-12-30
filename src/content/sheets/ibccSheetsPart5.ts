import type { SheetBrick } from '../../core/types/knowledge';

/**
 * Fiches profondes IBCC — Lot 1 Endocrinologie :
 * - Crise surrénalienne / Insuffisance surrénalienne aiguë (`sheet-adrenal-crisis`)
 * - Hypoglycémie sévère (`sheet-hypoglycemia`) — entité distincte de l'hyperglycémie
 * - Hyperglycémie critique : ACD (dont euglycémique sous iSGLT2) & EHH (`sheet-dka-hhs`)
 *
 * Contenu original de synthèse en français adapté à la pratique française.
 * Marqué `isDemoPhase0: true` jusqu'à validation clinique humaine finale.
 */

export const SHEET_ADRENAL_CRISIS: SheetBrick = {
  id: 'sheet-adrenal-crisis',
  type: 'situation',
  module: 'points-d-appel',
  title: 'Crise surrénalienne (Insuffisance surrénalienne aiguë)',
  shortTitle: 'Crise surrénalienne',
  subtitle:
    'Hydrocortisone 100 mg IVD sans attendre le cortisol, primaire (Addison) vs secondaire/tertiaire, piège dexaméthasone & CIRCI (ADRENAL / APROCCHSS)',
  keywords: [
    'crise surrenalienne',
    'insuffisance surrenalienne',
    'isa',
    'addison',
    'cortisol',
    'acth',
    'hydrocortisone',
    'dexamethasone',
    'synacthene',
    'corticoides',
    'circi',
    'hyponatremie',
    'hyperkaliemie',
    'choc refractaire',
    'ibcc',
  ],
  specialties: ['endocrino', 'rea-anesth'],
  contexts: ['urgences', 'rea-bloc', 'ambulatoire'],
  population: 'both',
  isDemoPhase0: true,
  summaryBanner:
    'NE JAMAIS attendre le résultat du cortisol ni un test au Synacthène pour injecter l’hydrocortisone : 100 mg IVD immédiat (puis 200 mg/24 h IVSE ou 50 mg × 4/j) + remplissage cristalloïde équilibré + surveillance glycémie/Na⁺/K⁺. Penser systématiquement au sevrage récent de corticoïdes !',
  quickToolIds: ['calc-sofa', 'calc-na-corrected'],
  blocks: [
    {
      id: 'ac-1-h0',
      number: 1,
      title: 'Check-list des 10 premières minutes',
      subtitle: 'Traiter d’abord, confirmer biologiquement ensuite',
      tone: 'danger',
      checklist: [
        {
          id: 'ac-c1',
          category: 'Corticoïde',
          label: 'Injecter hydrocortisone (hémisuccinate) 100 mg IVD IMMÉDIAT (puis 200 mg/24 h IVSE ou 50 mg/6 h IV) sans attendre la biologie !',
          required: true,
        },
        {
          id: 'ac-c2',
          category: 'Volume',
          label: 'Remplissage cristalloïde équilibré (1 L initial rapide puis adapté à l’hémodynamique) + noradrénaline si choc persistant',
          required: true,
        },
        {
          id: 'ac-c3',
          category: 'Glyc',
          label: 'Glycémie capillaire immédiate + correction glucosée si hypoglycémie',
          required: true,
        },
        {
          id: 'ac-c4',
          category: 'Bio',
          label: 'Si possible SANS retarder l’injection : prélever cortisol + ACTH (tube EDTA refroidi selon labo) + ionogramme (Na⁺, K⁺, HCO₃⁻) + créat',
          required: true,
        },
        {
          id: 'ac-c5',
          category: 'Cause',
          label: 'Traiter le facteur déclenchant (sepsis, gastro-entérite, chirurgie, oubli/arrêt de corticoïdes, hémorragie surrénalienne)',
          required: true,
        },
      ],
    },
    {
      id: 'ac-2-types',
      number: 2,
      title: 'Primaire (Addison) vs Secondaire / Tertiaire (corticotrope)',
      subtitle: 'Le couple ACTH + Kaliémie fait toute la différence',
      nodes: [
        {
          id: 'ac-2-prim',
          title: 'Insuffisance surrénalienne PRIMAIRE (déficit cortisol + aldostérone)',
          severity: 'critical',
          summary: 'Cortisol ↓ + ACTH ↑↑ + Hyponatrémie (Na⁺ ↓) + HYPERKALIÉMIE (K⁺ ↑) + déshydratation / acidose.',
          details: [
            'Causes : auto-immune (Addison, mélanodermie !), tuberculose/infection, hémorragie bilatérale des surrénales (choc septique méningocoque, anticoagulants, TIH/SAPL), métastases, immunothérapie (anti-PD1/CTLA-4).',
          ],
        },
        {
          id: 'ac-2-sec',
          title: 'Insuffisance surrénalienne SECONDAIRE / TERTIAIRE (déficit cortisol seul)',
          summary: 'Cortisol ↓ + ACTH basse ou inappropriément normale + Hyponatrémie (Na⁺ ↓), mais KALIÉMIE NORMALE (aldostérone préservée !).',
          details: [
            'Cause n°1 en pratique hospitalière : corticothérapie prolongée (même inhalée/cutanée/intra-articulaire à forte dose) avec arrêt brutal ou stress aigu non couvert !',
            'Autres : adénome hypophysaire, nécrose post-partum (Sheehan), traumatisme crânien, opioïdes au long cours, immunothérapie.',
          ],
        },
      ],
    },
    {
      id: 'ac-3-dx',
      number: 3,
      title: 'Diagnostic biologique & piège Dexaméthasone vs Hydrocortisone',
      subtitle: 'Comment ne pas saboter son propre bilan sans retarder le soin',
      nodes: [
        {
          id: 'ac-3-dexa',
          title: 'Hydrocortisone vs Dexaméthasone avant le test au Synacthène',
          details: [
            'En urgence vitale : hydrocortisone 100 mg IVD (remplace aussi l’effet minéralocorticoïde à forte dose : fludrocortisone inutile tant que hydrocortisone ≥ 50 mg/j !).',
            'Attention : l’hydrocortisone croise avec le dosage du cortisol sanguin pendant ~24 h. Si un test diagnostique doit être réalisé très vite sans urgence absolue de substitution minéralocorticoïde, la dexaméthasone (4 mg IV) ne croise pas avec le dosage de cortisol — mais l’hydrocortisone reste le traitement de référence de la crise avérée.',
          ],
        },
      ],
    },
    {
      id: 'ac-4-circi',
      number: 4,
      title: 'CIRCI & choc septique réfractaire (ADRENAL / APROCCHSS)',
      subtitle: 'Place des corticoïdes en réanimation hors Addison connu',
      nodes: [
        {
          id: 'ac-4-septic',
          title: 'Hydrocortisone 200 mg/24 h IVSE dans le choc septique réfractaire',
          details: [
            'Essais ADRENAL et APROCCHSS (NEJM 2018) : l’hydrocortisone accélère la résolution du choc et réduit les besoins en noradrénaline (baisse de mortalité dans APROCCHSS avec fludrocortisone associée).',
            'Ne pas se baser sur un test au Synacthène pour décider de débuter l’hydrocortisone dans un choc septique réfractaire !',
          ],
          invokeToolIds: ['calc-sofa'],
        },
      ],
    },
    {
      id: 'ac-5-myths',
      number: 5,
      title: 'Pièges classiques & mythes déboulonnés',
      subtitle: 'Les 5 erreurs qui font rater une crise surrénalienne',
      nodes: [
        {
          id: 'ac-5-m1',
          title: '« Écarter une ISA parce que la kaliémie est normale »',
          severity: 'critical',
          summary: 'Faux : l’ISA secondaire/tertiaire (corticoïdes !) préserve l’aldostérone → K⁺ est normal dans la majorité des cas !',
        },
        {
          id: 'ac-5-m2',
          title: '« Attendre le cortisol ou le test au Synacthène avant d’injecter l’hydrocortisone »',
          severity: 'critical',
          summary: 'Faux : le délai tue ; injecter 100 mg IVD immédiatement dès forte suspicion clinique.',
        },
        {
          id: 'ac-5-m3',
          title: '« Ajouter de la fludrocortisone en pleine crise sous 200 mg/j d’hydrocortisone »',
          severity: 'warning',
          summary: 'Faux : à dose ≥ 50 mg/j, l’hydrocortisone couvre déjà l’effet minéralocorticoïde.',
        },
        {
          id: 'ac-5-m4',
          title: '« Négliger un choc vasoplégique inexpliqué sous anti-PD1 / anti-CTLA-4 »',
          severity: 'warning',
          summary: 'Faux : les immunothérapies provoquent des hypophysites et des surrénalites auto-immunes.',
        },
        {
          id: 'ac-5-m5',
          title: '« Laisser sortir le patient sans doubler la dose en cas de fièvre / stress »',
          severity: 'warning',
          summary: 'Faux : l’éducation thérapeutique (carte d’urgence + kit d’injection) sauve des vies.',
        },
      ],
    },
    {
      id: 'ac-6-ped',
      number: 6,
      title: 'Variantes pédiatriques',
      subtitle: 'Hyperplasie congénitale des surrénales (déficit en 21-OH)',
      tone: 'pediatric',
      population: 'pediatric',
      nodes: [
        {
          id: 'ac-6-p1',
          title: 'Urgence néonatale absolue',
          details: ['Nouveau-né (1–3 semaines de vie) avec vomissements, perte de poids, choc, hyponatrémie + hyperkaliémie + hypoglycémie : penser en priorité à une hyperplasie congénitale des surrénales ! Hydrocortisone IV 50–100 mg/m² (ou 25 mg nourrisson) + remplissage NaCl 0,9 % + glucose.'],
        },
      ],
    },
  ],
  sources: [
    {
      title: 'Diagnosis and Treatment of Primary Adrenal Insufficiency: An Endocrine Society Clinical Practice Guideline',
      organizationOrJournal: 'Journal of Clinical Endocrinology & Metabolism (Bornstein SR et al.)',
      publicationYear: 2016,
      evidenceType: 'recommandation',
    },
    {
      title: 'Hydrocortisone plus Fludrocortisone for Adults with Septic Shock (APROCCHSS)',
      organizationOrJournal: 'New England Journal of Medicine (Annane D et al.)',
      publicationYear: 2018,
      evidenceType: 'essai-randomise',
    },
    {
      title: 'Adjunctive Glucocorticoid Therapy in Patients with Septic Shock (ADRENAL)',
      organizationOrJournal: 'New England Journal of Medicine (Venkatesh B et al.)',
      publicationYear: 2018,
      evidenceType: 'essai-randomise',
    },
    {
      title: 'The Internet Book of Critical Care (IBCC) — Adrenal Crisis (référence pédagogique)',
      organizationOrJournal: 'EMCrit (Farkas J)',
      publicationYear: 2024,
      evidenceType: 'revue',
    },
  ],
  lastVerifiedAt: '2026-12-29',
};

export const SHEET_HYPOGLYCEMIA: SheetBrick = {
  id: 'sheet-hypoglycemia',
  type: 'point-d-appel',
  module: 'points-d-appel',
  title: 'Hypoglycémie sévère (& Octréotide)',
  shortTitle: 'Hypoglycémie',
  subtitle:
    'Resucrage immédiat (G10 % / G30 %, glucagon, thiamine B1), piège des sulfamides (octréotide !), bilan pendant l’épisode & critères d’hospitalisation',
  keywords: [
    'hypoglycemie',
    'glucose',
    'sucre',
    'g10',
    'g30',
    'glucagon',
    'octreotide',
    'sulfamide',
    'insuline',
    'thiamine',
    'b1',
    'insulinome',
    'ibcc',
  ],
  specialties: ['endocrino', 'neuro', 'rea-anesth'],
  contexts: ['urgences', 'ambulatoire', 'rea-bloc'],
  population: 'both',
  isDemoPhase0: true,
  summaryBanner:
    'Entité distincte de l’hyperglycémie : tout trouble de conscience / déficit focal impose une glycémie capillaire immédiate. Resucrer par G10 % (100–250 mL IV) ou G30 % (+ thiamine B1 si dénutrition/alcool !), et devant une hypoglycémie sous SULFAMIDE → hospitalisation 24 h + OCTRÉOTIDE 50–100 µg SC/IV q6–8h.',
  quickToolIds: ['calc-gcs', 'calc-ckd-epi'],
  blocks: [
    {
      id: 'hpg-1-h0',
      number: 1,
      title: 'Check-list des 5 premières minutes',
      subtitle: 'Ne jamais rater une neuroglycopénie mimant un AVC',
      tone: 'danger',
      checklist: [
        {
          id: 'hpg-c1',
          category: 'Diag',
          label: 'Glycémie capillaire immédiate devant toute confusion, déficit focal, convulsion ou coma (< 0,70 g/L = alerte · < 0,55 g/L = sévère)',
          required: true,
        },
        {
          id: 'hpg-c2',
          category: 'Tube',
          label: 'Si hypoglycémie INEXPLIQUÉE (patient non diabétique) : prélever un tube AVANT resucrage (insuline, peptide C, glycémie veineuse)',
          required: true,
        },
        {
          id: 'hpg-c3',
          category: 'Sucre',
          label: 'Patient conscient : 15 g de sucre PO. Troubles de conscience / vomissements : G10 % (150–250 mL IV) ou G30 % (30–50 mL IV) ; sinon Glucagon 1 mg IM',
          required: true,
        },
        {
          id: 'hpg-c4',
          category: 'B1',
          label: 'Thiamine (vitamine B1) 100–500 mg IV chez tout patient alcoolique, dénutri ou à risque de Gayet-Wernicke',
          required: true,
        },
      ],
    },
    {
      id: 'hpg-2-sulf',
      number: 2,
      title: 'Piège majeur : Hypoglycémie aux sulfamides & Octréotide',
      subtitle: 'Pourquoi le seul bolus de glucose entretient le cercle vicieux',
      tone: 'danger',
      nodes: [
        {
          id: 'hpg-2-oct',
          title: 'Mécanisme & protocole Octréotide',
          severity: 'critical',
          why: 'Un bolus de glucose stimule encore davantage la sécrétion endogène d’insuline déjà emballée par le sulfamide → rechute sévère quelques heures plus tard !',
          details: [
            'Hospitalisation systématique ≥ 24 h (demi-vie prolongée des sulfamides, surtout en insuffisance rénale !).',
            'Octréotide : 50 à 100 µg SC ou IV toutes les 6–8 heures (bloque la sécrétion pancréatique d’insuline) en complément du maintien glycémique.',
          ],
          invokeToolIds: ['calc-ckd-epi'],
        },
      ],
    },
    {
      id: 'hpg-3-causes',
      number: 3,
      title: 'Causes à rechercher systématiquement',
      subtitle: 'Ne jamais se contenter de resucrer et renvoyer à domicile',
      nodes: [
        {
          id: 'hpg-3-list',
          title: 'Check-list étiologique',
          details: [
            'Diabétique : excès d’insuline / erreur de stylo, sulfamide / glinide, insuffisance rénale aiguë (baisse clairance insuline/sulfamides !), repas sauté, effort physique, alcool.',
            'Non diabétique : sepsis sévère, insuffisance hépatique aiguë, insuffisance surrénalienne aiguë (ISA !), alcool/jeûne, intoxications (insuline, sulfamides, bêtabloquants masquant les signes), insulinome.',
          ],
          linkToId: 'sheet-adrenal-crisis',
        },
      ],
    },
    {
      id: 'hpg-4-myths',
      number: 4,
      title: 'Pièges classiques & mythes déboulonnés',
      subtitle: 'Les 4 erreurs les plus fréquentes',
      nodes: [
        {
          id: 'hpg-4-m1',
          title: '« Laisser sortir un patient après un épisode d’hypoglycémie sous sulfamide »',
          severity: 'critical',
          summary: 'Faux : rechute quasi constante dans les 24 h → hospitalisation + octréotide !',
        },
        {
          id: 'hpg-4-m2',
          title: '« Compter sur le glucagon IM chez un patient alcoolique dénutri »',
          severity: 'warning',
          summary: 'Faux : réserves hépatiques de glycogène épuisées → seul le glucose IV est fiable !',
        },
        {
          id: 'hpg-4-m3',
          title: '« Utiliser du G30 % ou G50 % en bolus massif systématique »',
          severity: 'warning',
          summary: 'Faux : le G10 % IV est aussi efficace, irrite moins les veines et provoque moins de rebonds hyperglycémiques.',
        },
        {
          id: 'hpg-4-m4',
          title: '« Ignorer la glycémie chez un patient présentant un déficit neurologique brutal »',
          severity: 'critical',
          summary: 'Faux : l’hypoglycémie est le grand imitateur de l’AVC aigu.',
        },
      ],
    },
    {
      id: 'hpg-5-ped',
      number: 5,
      title: 'Variantes pédiatriques',
      subtitle: 'G10 % pondéral — éviter le G30 % pur sur petite veine',
      tone: 'pediatric',
      population: 'pediatric',
      nodes: [
        {
          id: 'hpg-5-p1',
          title: 'Repères pédiatriques',
          details: ['Enfant / nourrisson : G10 % 2 à 3 mL/kg IVL (soit 0,2–0,3 g/kg), puis relais perfusion d’entretien glucosée selon glycémies. Revoir les causes métaboliques si récidive ou jeûne court.'],
        },
      ],
    },
  ],
  sources: [
    {
      title: 'Standards of Care in Diabetes — 2024',
      organizationOrJournal: 'Diabetes Care (ADA)',
      publicationYear: 2024,
      evidenceType: 'recommandation',
    },
    {
      title: 'The Internet Book of Critical Care (IBCC) — Hypoglycemia (référence pédagogique)',
      organizationOrJournal: 'EMCrit (Farkas J)',
      publicationYear: 2024,
      evidenceType: 'revue',
    },
  ],
  lastVerifiedAt: '2026-12-29',
};

export const SHEET_DKA_HHS: SheetBrick = {
  id: 'sheet-dka-hhs',
  type: 'situation',
  module: 'points-d-appel',
  title: 'Hyperglycémie critique : ACD & État hyperosmolaire (EHH)',
  shortTitle: 'ACD & EHH (Hyperglyc.)',
  subtitle:
    'Verrou K⁺ avant insuline, cristalloïde équilibré, ACD euglycémique sous iSGLT2, insuline 0,1 vs 0,05 UI/kg/h, chevauchement SC 1–2 h & piège intubation',
  keywords: [
    'hyperglycemie',
    'acidocetose',
    'acd',
    'dka',
    'ehh',
    'hhs',
    'hyperosmolaire',
    'cetonemie',
    'isglt2',
    'euglycemique',
    'insuline',
    'trou anionique',
    'pecarn',
    'ibcc',
  ],
  specialties: ['endocrino', 'rea-anesth'],
  contexts: ['urgences', 'rea-bloc'],
  population: 'both',
  isDemoPhase0: true,
  summaryBanner:
    'Entité distincte de l’hypoglycémie : l’ACD repose sur la triade hyperglycémie (sauf ACD euglycémique sous iSGLT2 !) + cétonémie ≥ 3 mmol/L + acidose métabolique à trou anionique élevé. Remplissage cristalloïde équilibré d’abord, VERROU VITAL : ne JAMAIS débuter l’insuline IV si K⁺ < 3,3–3,5 mmol/L, et ne stopper l’insuline IV qu’APRÈS résolution + chevauchement SC 1–2 h.',
  quickToolIds: ['calc-anion-gap', 'calc-na-corrected', 'calc-osmolality'],
  blocks: [
    {
      id: 'dka-1-h0',
      number: 1,
      title: 'Check-list des 15 premières minutes',
      subtitle: 'Ne jamais se tromper de séquence : Volume → K⁺ → Insuline',
      tone: 'danger',
      checklist: [
        {
          id: 'dka-c1',
          category: 'Diag',
          label: 'Confirmer : glycémie + cétonémie capillaire (β-OH-butyrate ≥ 3 mmol/L) + GDS (pH, HCO₃⁻, lactates) + ionogramme (trou anionique, Na⁺ corrigé, K⁺)',
          required: true,
        },
        {
          id: 'dka-c2',
          category: 'Volume',
          label: 'Remplissage immédiat au cristalloïde équilibré (Ringer Lactate / Isofundine : moins d’acidose hyperchlorémique que le NaCl 0,9 % !)',
          required: true,
        },
        {
          id: 'dka-c3',
          category: 'Verrou K⁺',
          label: 'VÉRIFIER K⁺ AVANT TOUTE INSULINE : si K⁺ < 3,3–3,5 mmol/L → différer l’insuline et suppléer le KCl d’abord !',
          required: true,
        },
        {
          id: 'dka-c4',
          category: 'Cause',
          label: 'Chercher le facteur déclenchant (oubli insuline, sepsis, SCA/ECG !, grossesse, iSGLT2, pancréatite, corticoïdes)',
          required: true,
        },
      ],
    },
    {
      id: 'dka-2-euglyc',
      number: 2,
      title: 'Piège majeur : ACD euglycémique (iSGLT2)',
      subtitle: 'Une glycémie < 2,0 g/L n’exclut JAMAIS une acidocétose !',
      tone: 'danger',
      nodes: [
        {
          id: 'dka-2-sglt2',
          title: 'Dépister et traiter l’ACD euglycémique',
          severity: 'critical',
          summary: 'Causes : gliflozines (empagliflozine, dapagliflozine — arrêt J−3 avant chirurgie !), grossesse, jeûne/alcoolisme.',
          details: ['Traitement identique : remplissage + insuline IV + apport précoce de G5 % / G10 % pour permettre à l’insuline de stopper la cétogenèse sans provoquer d’hypoglycémie !'],
          linkToId: 'proto-antidiabetics-renal',
        },
      ],
    },
    {
      id: 'dka-3-ins',
      number: 3,
      title: 'Protocole Insuline IVSE & ajout de glucose',
      subtitle: 'Éteindre la cétogenèse, PAS faire chuter brutalement la glycémie',
      tone: 'action',
      nodes: [
        {
          id: 'dka-3-dose',
          title: 'Posologies & maintien glycémique',
          details: [
            'Débit usuel ACD : 0,1 UI/kg/h IVSE (sans bolus initial nécessaire ; 0,05 UI/kg/h dans l’EHH pur ou si patient fragile/sujet âgé/IRC).',
            'Dès que la glycémie descend vers 2,0–2,5 g/L (11–14 mmol/L) : ajouter une perfusion parallèle de G5 % ou G10 % et MAINTENIR l’insuline IV tant que la cétonémie et le trou anionique ne sont pas normalisés !',
            'Cible K⁺ : 4,0–5,0 mmol/L (supplémenter KCl systématiquement si K⁺ < 5,0–5,2 mmol/L et diurèse conservée).',
          ],
          invokeToolIds: ['calc-anion-gap', 'calc-na-corrected'],
        },
      ],
    },
    {
      id: 'dka-4-ehh',
      number: 4,
      title: 'Spécificités de l’état hyperosmolaire (EHH)',
      subtitle: 'Hyperosmolalité extrême, déshydratation massive & moins de cétose',
      nodes: [
        {
          id: 'dka-4-comp',
          title: 'Comment adapter la réanimation dans l’EHH',
          details: [
            'Critères : glycémie > 6 g/L (33 mmol/L), osmolalité efficace > 320 mOsm/kg, peu ou pas de cétose/acidose.',
            'Déficit hydrique majeur (souvent 6 à 10 L) : le remplissage cristalloïde équilibré fait déjà baisser significativement la glycémie avant même l’insuline !',
            'Débuter l’insuline plus tard et plus doucement (0,05 UI/kg/h) pour éviter une chute trop rapide de l’osmolalité.',
          ],
          invokeToolIds: ['calc-osmolality'],
        },
      ],
    },
    {
      id: 'dka-5-intub',
      number: 5,
      title: 'Piège mortel : Intuber un patient en ACD sévère',
      subtitle: 'Éviter autant que possible l’intubation (risque d’ACR immédiat)',
      tone: 'danger',
      nodes: [
        {
          id: 'dka-5-risk',
          title: 'Pourquoi l’apnée d’induction est catastrophique en acidose métabolique extrême',
          severity: 'critical',
          why: 'La polypnée de Kussmaul est le bouclier vital qui maintient le pH compatible avec la vie (PaCO₂ effondrée à 10–15 mmHg !). Quelques secondes d’apnée font grimper la PaCO₂, effondrent le pH < 6,8 et provoquent un arrêt cardiaque.',
          details: ['Ne jamais intuber pour une simple tachypnée de Kussmaul chez un patient éveillé ; si intubation absolument inévitable : maintenir une ventilation minute élevée immédiatement après le tube !'],
        },
      ],
    },
    {
      id: 'dka-6-relais',
      number: 6,
      title: 'Critères de résolution & relais sous-cutané (chevauchement 1–2 h)',
      subtitle: 'Ne jamais arrêter brutalement l’insuline IVSE !',
      nodes: [
        {
          id: 'dka-6-stop',
          title: 'Quand basculer vers l’insuline SC',
          details: [
            'Critères : glycémie < 2,0 g/L ET résolution de l’acidocétose (pH > 7,30, HCO₃⁻ ≥ 15–18 mmol/L, trou anionique normalisé, cétonémie < 0,6 mmol/L) + patient capable de manger.',
            'Injecter l’insuline basale SC 1 à 2 heures AVANT d’arrêter la perfusion IVSE (sinon rechute d’acidocétose quasi immédiate !).',
          ],
          linkToId: 'proto-insuline',
        },
      ],
    },
    {
      id: 'dka-7-myths',
      number: 7,
      title: 'Pièges classiques & mythes déboulonnés',
      subtitle: 'Les 5 erreurs les plus fréquentes',
      nodes: [
        {
          id: 'dka-7-m1',
          title: '« Arrêter l’insuline IV dès que la glycémie repasse sous 2,0 g/L »',
          severity: 'critical',
          summary: 'Faux : tant que la cétose et le trou anionique ne sont pas résolus, il faut ajouter du G5 %/G10 % et poursuivre l’insuline.',
        },
        {
          id: 'dka-7-m2',
          title: '« Exclure une acidocétose parce que la glycémie est à 1,6 g/L »',
          severity: 'critical',
          summary: 'Faux : toujours penser à l’ACD euglycémique sous iSGLT2.',
        },
        {
          id: 'dka-7-m3',
          title: '« Donner du bicarbonate IV systématiquement dans l’ACD »',
          severity: 'warning',
          summary: 'Faux : aucun bénéfice démontré (risque d’hypokaliémie, d’acidose paradoxale du SNC) — réservé aux acidoses extrêmes pH < 6,9–7,0.',
        },
        {
          id: 'dka-7-m4',
          title: '« Préférer le NaCl 0,9 % massif au Ringer Lactate »',
          severity: 'warning',
          summary: 'Faux : les cristalloïdes équilibrés accélèrent la résolution de l’acidose et évitent l’acidose hyperchlorémique.',
        },
        {
          id: 'dka-7-m5',
          title: '« Couper l’IVSE en même temps qu’on fait l’injection de basale SC »',
          severity: 'warning',
          summary: 'Faux : toujours respecter un chevauchement de 1 à 2 heures !',
        },
      ],
    },
    {
      id: 'dka-8-ped',
      number: 8,
      title: 'Variantes pédiatriques (Essai PECARN FLUID 2018)',
      subtitle: 'Œdème cérébral pédiatrique : vigilance neurologique constante',
      tone: 'pediatric',
      population: 'pediatric',
      nodes: [
        {
          id: 'dka-8-p1',
          title: 'Repères pédiatriques',
          details: [
            'Essai PECARN FLUID (Kuppermann et al., NEJM 2018) : aucune différence d’œdème cérébral entre NaCl 0,9 % vs 0,45 % et débit rapide vs lent chez l’enfant.',
            'Éviter le bolus d’insuline IV, débuter à 0,05–0,1 UI/kg/h après le remplissage initial, surveillance horaire du Glasgow (céphalées, bradycardie, vomissements → mannitol / NaCl 3 % immédiat !).',
          ],
        },
      ],
    },
  ],
  sources: [
    {
      title: 'Hyperglycemic Crises in Adults With Diabetes: A Consensus Report',
      organizationOrJournal: 'Diabetes Care (ADA / EASD / JBDS)',
      publicationYear: 2024,
      evidenceType: 'recommandation',
    },
    {
      title: 'Clinical Trial of Fluid Infusion Rates for Pediatric Diabetic Ketoacidosis (PECARN FLUID)',
      organizationOrJournal: 'New England Journal of Medicine (Kuppermann N et al.)',
      publicationYear: 2018,
      evidenceType: 'essai-randomise',
    },
    {
      title: 'The Internet Book of Critical Care (IBCC) — DKA / HHS (référence pédagogique)',
      organizationOrJournal: 'EMCrit (Farkas J)',
      publicationYear: 2024,
      evidenceType: 'revue',
    },
  ],
  lastVerifiedAt: '2026-12-29',
};

export const SHEET_THYROID_STORM: SheetBrick = {
  id: 'sheet-thyroid-storm',
  type: 'situation',
  module: 'points-d-appel',
  title: 'Crise aiguë thyréotoxique (Thyroid Storm)',
  shortTitle: 'Crise thyréotoxique',
  subtitle:
    'Score de Burch-Wartofsky, séquence stricte en 5 piliers (β-bloquant titrable, ATS/PTU, iode ≥ 1 h APRÈS ATS, hydrocortisone, sans aspirine !) & plasmaphérèse',
  keywords: [
    'crise thyreotoxique',
    'thyroid storm',
    'thyrotoxicose',
    'hyperthyroidie',
    'burch',
    'wartofsky',
    'propranolol',
    'esmolol',
    'landiolol',
    'ptu',
    'propylthiouracile',
    'methimazole',
    'carbimazole',
    'lugol',
    'iode',
    'hydrocortisone',
    'aspirine',
    'ibcc',
  ],
  specialties: ['endocrino', 'cardio', 'rea-anesth'],
  contexts: ['urgences', 'rea-bloc'],
  population: 'both',
  isDemoPhase0: true,
  summaryBanner:
    'Diagnostic CLINIQUE (les taux de T4L/T3L ne distinguent pas à eux seuls une hyperthyroïdie simple d’une crise aiguë thyréotoxique !). Séquence stricte : (1) β-bloquant (esmolol/landiolol IVSE si FEVG douteuse !), (2) ATS / PTU, (3) iode / Lugol ≥ 1 h APRÈS les ATS, (4) hydrocortisone 300 mg/j, (5) refroidissement & paracétamol (JAMAIS d’aspirine !).',
  quickToolIds: ['calc-qtc', 'calc-sofa'],
  blocks: [
    {
      id: 'ts-1-h0',
      number: 1,
      title: 'Check-list des 15 premières minutes',
      subtitle: 'Agir immédiatement sur la clinique et le facteur déclenchant',
      tone: 'danger',
      checklist: [
        {
          id: 'ts-c1',
          category: 'Clinique',
          label: 'Calculer mentalement Burch-Wartofsky (fièvre, SNC/agitation/coma, tachycardie/FA, IC/OAP, digestif/ictère, facteur déclenchant) : ≥ 45 = forte probabilité de crise !',
          required: true,
        },
        {
          id: 'ts-c2',
          category: 'βB',
          label: 'Vérifier la FEVG au lit (ETT rapide !) AVANT tout bêtabloquant : si choc/FEVG effondrée → esmolol/landiolol IVSE titrable (éviter propranolol pleine dose !)',
          required: true,
        },
        {
          id: 'ts-c3',
          category: 'Séquence',
          label: 'Administrer ATS (PTU en 1re ligne) PUIS attendre ≥ 1 heure avant d’administrer l’iode (Lugol) !',
          required: true,
        },
        {
          id: 'ts-c4',
          category: 'Cortico',
          label: 'Hydrocortisone 100 mg IVD puis 100 mg × 3/j (bloque conversion T4 → T3 + couvre une ISA associée !)',
          required: true,
        },
        {
          id: 'ts-c5',
          category: 'Fièvre',
          label: 'Paracétamol + refroidissement physique · JAMAIS d’aspirine (déplace T4/T3 de la TBG et aggrave la crise !)',
          required: true,
        },
      ],
    },
    {
      id: 'ts-2-5pillars',
      number: 2,
      title: 'Les 5 piliers thérapeutiques (ordre impératif)',
      subtitle: 'Chaque classe bloque une étape différente de l’orage hormonal',
      tone: 'action',
      nodes: [
        {
          id: 'ts-2-p1',
          title: '1. Blocage adrénergique (bêtabloquant)',
          details: [
            'Classique (FEVG préservée) : Propranolol 60–80 mg PO/SNG q4–6h (bloque aussi la conversion périphérique T4 → T3).',
            'Réanimation / instabilité / FEVG limite : Esmolol ou Landiolol IVSE (demi-vie ultra-courte, réversible en quelques minutes si décompensation cardiaque !).',
            'Traiter la FA rapide associée en gardant à l’esprit le risque de choc cardiogénique sous blocage brutal.',
          ],
          linkToId: 'sheet-antiarrhythmics',
        },
        {
          id: 'ts-2-p2',
          title: '2. Blocage de synthèse (Antithyroïdiens de synthèse — ATS)',
          details: [
            'Propylthiouracile (PTU) privilégié en crise aiguë (charge 500–1 000 mg puis 250 mg q4h PO/SNG) : bloque synthèse ET conversion T4 → T3.',
            'Alternative si PTU indisponible/contre-indiqué : méthimazole / carbimazole.',
          ],
        },
        {
          id: 'ts-2-p3',
          title: '3. Blocage de libération (Iode / Lugol — ≥ 1 h APRÈS les ATS !)',
          severity: 'warning',
          details: [
            'Solution de Lugol (ou iodure de potassium) : inhibe la libération des hormones déjà stockées (effet Wolff-Chaikoff).',
            'RÈGLE STRICTE : toujours ≥ 1 heure APRÈS la première dose d’ATS (sinon l’iode sert de carburant pour fabriquer encore plus d’hormones — effet Jod-Basedow !).',
          ],
        },
        {
          id: 'ts-2-p4',
          title: '4. Hydrocortisone IV + Cholestyramine',
          details: [
            'Hydrocortisone 300 mg/j IV (100 mg q8h) : réduit la conversion T4 → T3 et traite une éventuelle insuffisance surrénalienne auto-immune associée.',
            'Cholestyramine (4 g q6h PO/SNG) : interrompt le cycle entéro-hépatique des hormones thyroïdiennes.',
          ],
        },
        {
          id: 'ts-2-p5',
          title: '5. Formes réfractaires : Plasmaphérèse / thyroïdectomie urgente',
          severity: 'critical',
          summary: 'À discuter précocement avec endocrinologie, réanimation et chirurgie si échec clinique à 24–48 h ou défaillance multi-organes.',
        },
      ],
    },
    {
      id: 'ts-3-causes',
      number: 3,
      title: 'Facteurs déclenchants à traquer',
      subtitle: 'La crise survient presque toujours sur une hyperthyroïdie décompensée',
      nodes: [
        {
          id: 'ts-3-list',
          title: 'Check-list rapide',
          details: [
            'Infection / sepsis (cause n°1 !), arrêt brutal d’ATS, chirurgie non préparée, accouchement/prééclampsie, traumatisme, acidocétose diabétique, EP, SCA.',
            'Apport iodé massif récent (produit de contraste iodé, amiodarone !), palpation/manipulation thyroïdienne.',
          ],
        },
      ],
    },
    {
      id: 'ts-4-myths',
      number: 4,
      title: 'Pièges classiques & mythes déboulonnés',
      subtitle: 'Les 5 erreurs fatales sur la crise thyréotoxique',
      nodes: [
        {
          id: 'ts-4-m1',
          title: '« Donner de l’aspirine pour faire baisser la fièvre »',
          severity: 'critical',
          summary: 'Faux : l’aspirine déplace T4/T3 de la TBG, augmente la fraction libre et aggrave violemment la crise !',
        },
        {
          id: 'ts-4-m2',
          title: '« Donner l’iode (Lugol) en même temps ou avant les ATS »',
          severity: 'warning',
          summary: 'Faux : toujours ≥ 1 heure APRÈS le PTU/ATS pour éviter l’effet Jod-Basedow.',
        },
        {
          id: 'ts-4-m3',
          title: '« Donner du propranolol pleine dose sans vérifier la FEVG »',
          severity: 'critical',
          summary: 'Faux : peut précipiter un choc cardiogénique irréversible dans une cardiothyréose à FEVG basse → préférer esmolol/landiolol IVSE.',
        },
        {
          id: 'ts-4-m4',
          title: '« Attendre des taux de T4L stratosphériques pour poser le diagnostic »',
          severity: 'warning',
          summary: 'Faux : le diagnostic repose sur la gravité clinique (Burch-Wartofsky), pas sur le chiffre absolu de T4L.',
        },
        {
          id: 'ts-4-m5',
          title: '« Oublier l’hydrocortisone »',
          severity: 'warning',
          summary: 'Faux : elle bloque T4 → T3 ET couvre une insuffisance surrénalienne associée.',
        },
      ],
    },
    {
      id: 'ts-5-ped',
      number: 5,
      title: 'Variantes pédiatriques',
      subtitle: 'Thyréotoxicose néonatale & maladie de Basedow de l’enfant',
      tone: 'pediatric',
      population: 'pediatric',
      nodes: [
        {
          id: 'ts-5-p1',
          title: 'Repères pédiatriques',
          details: ['Enfant/ado : Basedow n°1. Nouveau-né de mère Basedow : transfert transplacentaire d’anticorps anti-récepteur TSH → surveiller FC, prise de poids, irritabilité. Méthimazole préféré au PTU chez l’enfant (risque d’hépatotoxicité fulminante du PTU en pédiatrie !).'],
        },
      ],
    },
  ],
  sources: [
    {
      title: '2016 American Thyroid Association Guidelines for Diagnosis and Management of Hyperthyroidism and Other Causes of Thyrotoxicosis',
      organizationOrJournal: 'Thyroid (Ross DS et al. / ATA)',
      publicationYear: 2016,
      evidenceType: 'recommandation',
    },
    {
      title: 'The Internet Book of Critical Care (IBCC) — Thyroid Storm (référence pédagogique)',
      organizationOrJournal: 'EMCrit (Farkas J)',
      publicationYear: 2024,
      evidenceType: 'revue',
    },
  ],
  lastVerifiedAt: '2026-12-29',
};

export const SHEET_MYXEDEMA_COMA: SheetBrick = {
  id: 'sheet-myxedema-coma',
  type: 'situation',
  module: 'points-d-appel',
  title: 'Coma myxœdémateux (Hypothyroïdie sévère décompensée)',
  shortTitle: 'Coma myxœdémateux',
  subtitle:
    'Hydrocortisone 100 mg IVD AVANT/AVEC L-T4 IVL, réchauffement PASSIF uniquement, infection apyrétique déclenchante & hypoventilation hypercapnique',
  keywords: [
    'coma myxoedemateux',
    'myxoedeme',
    'hypothyroidie severe',
    'levothyroxine',
    'l-t4',
    'tsh',
    't4l',
    'hypothermie',
    'bradycardie',
    'hypercapnie',
    'hydrocortisone',
    'ibcc',
  ],
  specialties: ['endocrino', 'neuro', 'rea-anesth'],
  contexts: ['urgences', 'rea-bloc'],
  population: 'both',
  isDemoPhase0: true,
  summaryBanner:
    'Urgence rare mais mortelle (30–40 %). Triade classique : altération de conscience (pas toujours un coma !) + hypothermie + facteur déclenchant (sepsis souvent APYRÉTIQUE !). Règles d’or : hydrocortisone 100 mg IVD AVANT/AVEC L-T4 IVL (200–400 µg), réchauffement PASSIF uniquement et antibiothérapie probabiliste large si doute infectieux.',
  quickToolIds: ['calc-gcs', 'calc-na-corrected'],
  blocks: [
    {
      id: 'mc-1-h0',
      number: 1,
      title: 'Check-list des 15 premières minutes',
      subtitle: 'Ne jamais donner de L-T4 sans hydrocortisone ni réchauffer activement',
      tone: 'danger',
      checklist: [
        {
          id: 'mc-c1',
          category: 'VA / CO₂',
          label: 'Gaz du sang artériel (hypoventilation hypercapnique très fréquente !) + intubation précoce si coma/épuisement (attention : œdème glottique/macroglossie = VA difficiles !)',
          required: true,
        },
        {
          id: 'mc-c2',
          category: 'Cortico',
          label: 'Hydrocortisone 100 mg IVD (puis 50–100 mg q8h) AVANT ou EN MÊME TEMPS que la L-T4 (couvre une ISA concomitante !)',
          required: true,
        },
        {
          id: 'mc-c3',
          category: 'L-T4',
          label: 'Lévothyroxine (L-T4) charge 200 à 400 µg IVL (réduire si âgé / coronarien !), puis 50–100 µg/j IV',
          required: true,
        },
        {
          id: 'mc-c4',
          category: 'T°',
          label: 'Réchauffement PASSIF uniquement (couvertures) — JAMAIS de réchauffement actif rapide (vasodilatation → choc !)',
          required: true,
        },
        {
          id: 'mc-c5',
          category: 'Cause',
          label: 'Hémocultures + antibiothérapie probabiliste large au moindre doute (le sepsis peut être totalement APYRÉTIQUE !), vérifier glycémie et Na⁺',
          required: true,
        },
      ],
    },
    {
      id: 'mc-2-physio',
      number: 2,
      title: 'Tableau clinico-biologique & pièges',
      subtitle: 'Hypothermie + bradycardie + hyponatrémie + hypercapnie + épanchement péricardique',
      nodes: [
        {
          id: 'mc-2-signs',
          title: 'Ce qu’il faut systématiquement chercher',
          details: [
            'Biologie : TSH très élevée (sauf insuffisance thyréotrope centrale où TSH est basse/normale et T4L effondrée !), T4L effondrée, hyponatrémie (SIADH/baisse débit), hypoglycémie, CPK élevées.',
            'Cardio-resp : bradycardie sinusale, microvoltage, QT long, épanchement péricardique / pleural (ETT au lit !), hypoventilation alvéolaire (hypercapnie).',
            'Médicaments en cause : amiodarone, lithium, arrêt de L-T4, opioïdes/sédatifs mal éliminés.',
          ],
          linkToId: 'sheet-hyponatremia',
        },
      ],
    },
    {
      id: 'mc-3-tx',
      number: 3,
      title: 'Pourquoi l’hydrocortisone précède la L-T4',
      subtitle: 'Éviter de déclencher une crise surrénalienne aiguë iatrogène',
      nodes: [
        {
          id: 'mc-3-why',
          title: 'Double mécanisme vital',
          why: 'L’hypothyroïdie sévère ralentit le catabolisme du cortisol. Donner de la L-T4 seule accélère brutalement sa clairance et peut précipiter une crise surrénalienne aiguë mortelle (d’autant que l’atteinte auto-immune Schmidt ou centrale peut déjà coexister !).',
          linkToId: 'sheet-adrenal-crisis',
        },
      ],
    },
    {
      id: 'mc-4-myths',
      number: 4,
      title: 'Pièges classiques & mythes déboulonnés',
      subtitle: 'Les 5 erreurs fatales sur le coma myxœdémateux',
      nodes: [
        {
          id: 'mc-4-m1',
          title: '« Écarter le diagnostic car le patient n’est pas encore dans le coma »',
          severity: 'warning',
          summary: 'Faux : le terme est trompeur — confusion, léthargie ou ralentissement sévère suffisent à définir l’urgence.',
        },
        {
          id: 'mc-4-m2',
          title: '« Réchauffer activement le patient hypothermique avec un Bair Hugger »',
          severity: 'critical',
          summary: 'Faux : la vasodilatation périphérique brutale effondre la volémie efficace et déclenche un choc réfractaire.',
        },
        {
          id: 'mc-4-m3',
          title: '« Donner la L-T4 seule sans hydrocortisone »',
          severity: 'critical',
          summary: 'Faux : risque de précipiter une crise surrénalienne aiguë.',
        },
        {
          id: 'mc-4-m4',
          title: '« Écarter une infection parce que le patient n’a pas de fièvre »',
          severity: 'critical',
          summary: 'Faux : la baisse du métabolisme masque la fièvre — le sepsis est la cause déclenchante n°1 !',
        },
        {
          id: 'mc-4-m5',
          title: '« Se fier à la TSH seule (sans T4L) »',
          severity: 'warning',
          summary: 'Faux : l’hypothyroïdie centrale (hypophyse) a une TSH normale ou basse avec T4L effondrée.',
        },
      ],
    },
    {
      id: 'mc-5-ped',
      number: 5,
      title: 'Variantes pédiatriques',
      subtitle: 'Exceptionnel en pédiatrie — dépistage néonatal',
      tone: 'pediatric',
      population: 'pediatric',
      nodes: [
        {
          id: 'mc-5-p1',
          title: 'Repères pédiatriques',
          details: ['Extrêmement rare chez l’enfant (hypothyroïdie congénitale non dépistée ou arrêt de traitement) ; avis endocrinopédiatrique / réanimation pédiatrique immédiat.'],
        },
      ],
    },
  ],
  sources: [
    {
      title: 'Guidelines for the Treatment of Hypothyroidism (ATA Task Force)',
      organizationOrJournal: 'Thyroid (Jonklaas J et al. / ATA)',
      publicationYear: 2014,
      evidenceType: 'recommandation',
    },
    {
      title: 'The Internet Book of Critical Care (IBCC) — Myxedema Coma (référence pédagogique)',
      organizationOrJournal: 'EMCrit (Farkas J)',
      publicationYear: 2024,
      evidenceType: 'revue',
    },
  ],
  lastVerifiedAt: '2026-12-29',
};

export const IBCC_SHEETS_PART5: SheetBrick[] = [
  SHEET_ADRENAL_CRISIS,
  SHEET_HYPOGLYCEMIA,
  SHEET_DKA_HHS,
  SHEET_THYROID_STORM,
  SHEET_MYXEDEMA_COMA,
];
