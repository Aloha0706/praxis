import type { SheetBrick } from '../../core/types/knowledge';

/**
 * Fiches profondes IBCC — Troubles de la natrémie (entités strictement distinctes) :
 * - Hyponatrémie (`sheet-hyponatremia`) : Spasovski 2014, SALSA 2021, DDAVP clamp, Fürst.
 * - Hypernatrémie (`sheet-hypernatremia`) : Adrogué & Madias 2000, Chauhan 2019, AVP-D / AVP-R 2022.
 *
 * Contenu original de synthèse en français adapté à la pratique française.
 * Marqué `isDemoPhase0: true` jusqu'à validation clinique humaine finale.
 */

export const SHEET_HYPONATREMIA: SheetBrick = {
  id: 'sheet-hyponatremia',
  type: 'point-d-appel',
  module: 'points-d-appel',
  title: 'Hyponatrémie (Spasovski)',
  shortTitle: 'Hyponatrémie',
  subtitle:
    'Osm U & Na U, bolus NaCl 3 % (SALSA), prévention du SDO (≤ 6–8 mmol/L/24 h), DDAVP clamp, rapport de Fürst & piège du NaCl 0,9 %',
  keywords: [
    'hyponatremie',
    'na',
    'sodium',
    'siadh',
    'osmu',
    'osmolalite urinaire',
    'nau',
    'natriurese',
    'ddavp',
    'clamp',
    'nacl 3',
    'myelinolyse',
    'sdo',
    'potomanie',
    'tea and toast',
    'furst',
    'salsa',
    'spasovski',
    'ibcc',
  ],
  specialties: ['nephro', 'endocrino', 'rea-anesth', 'neuro'],
  contexts: ['urgences', 'ambulatoire', 'rea-bloc'],
  population: 'both',
  isDemoPhase0: true,
  summaryBanner:
    'Le Na⁺ reflète le bilan hydrique (excès d’eau libre), pas un manque de sel. Symptômes neuro sévères = bolus NaCl 3 % immédiat (100–150 mL). Sinon : Osm U (≤ 100 vs > 100) puis Na U (≤ 30 vs > 30) pour trancher l’origine. Plafond strict : ≤ 8 mmol/L / 24 h (≤ 4–6 si haut risque de SDO).',
  quickToolIds: ['calc-na-corrected', 'calc-osmolality'],
  blocks: [
    {
      id: 'hypo-1-h0',
      number: 1,
      title: 'Check-list des 15 premières minutes',
      subtitle: 'Sécuriser le cerveau avant de dérouler le bilan étiologique',
      tone: 'danger',
      checklist: [
        {
          id: 'hypo-c1',
          category: 'Neuro',
          label: 'Rechercher des symptômes sévères (vomissements, confusion marquée, somnolence, convulsions, coma) : si oui → bolus NaCl 3 % 100–150 mL IMMÉDIAT sans attendre le reste !',
          required: true,
        },
        {
          id: 'hypo-c2',
          category: 'Glyc',
          label: 'Glycémie capillaire immédiate (éliminer une hyponatrémie hypertonique par hyperglycémie sévère)',
          required: true,
        },
        {
          id: 'hypo-c3',
          category: 'Urines',
          label: 'Prélever AVANT remplissage/diurétique si possible : Osm P, Osm U, Na U, K U (rapport de Fürst !), créatinine, urée, acide urique, K⁺',
          required: true,
        },
        {
          id: 'hypo-c4',
          category: 'Endocr',
          label: 'Dépister les causes cachées : TSH + cortisol matinal (ou selon contexte : insuffisance surrénale !)',
          required: true,
        },
        {
          id: 'hypo-c5',
          category: 'Durée',
          label: 'Dater : aiguë avérée (< 48 h : post-op, marathon, ecstasy/MDMA, potomanie aiguë) vs chronique (≥ 48 h ou durée inconnue → traiter comme chronique !)',
          required: true,
        },
      ],
    },
    {
      id: 'hypo-2-physio',
      number: 2,
      title: 'Physiopathologie : tonicité, ADH & adaptation cérébrale',
      subtitle: 'Pourquoi la vitesse de correction compte plus que le chiffre brut',
      nodes: [
        {
          id: 'hypo-2-edelman',
          title: 'Équation d’Edelman & adaptation osmotique cérébrale en 48 h',
          why: 'La natrémie dépend du rapport (Na⁺ échangeable + K⁺ échangeable) / Eau totale. L’hyponatrémie est quasi toujours une surcharge relative en eau libre (défaut d’excrétion lié à l’ADH ou apport massif). En 48 h, le cerveau exporte des osmoles pour éviter l’œdème : si on corrige trop vite, l’eau quitte brutalement les astrocytes → syndrome de démyélinisation osmotique (SDO / myélinolyse centropontine).',
          details: [
            'Attention cachée : corriger une hypokaliémie sévère par KCl fait MONTER la natrémie aussi efficacement que du NaCl !',
          ],
        },
      ],
    },
    {
      id: 'hypo-3-cascade',
      number: 3,
      title: 'Cascade diagnostique (Spasovski 2014 — Zoom fractal)',
      subtitle: 'Chaque étape écarte un groupe entier d’étiologies',
      tone: 'danger',
      nodes: [
        {
          id: 'hypo-3-s1',
          title: 'Étape 1 — Écarter hypertonicité & pseudo-hyponatrémie',
          summary: 'Glycémie (corriger Na⁺), mannitol, hyperprotidémie / hypertriglycéridémie sévère.',
          details: [
            'En cas de doute analytique, demander le Na⁺ en potentiométrie directe (gazométrie artérielle/veineuse), insensible à la pseudo-hyponatrémie.',
          ],
          invokeToolIds: ['calc-na-corrected', 'calc-osmolality'],
        },
        {
          id: 'hypo-3-s2',
          title: 'Étape 2 — Osm U ≤ 100 mOsm/kg (ADH freinée = urines très diluées)',
          badge: 'Risque surcorrection',
          severity: 'warning',
          summary: 'Le rein élimine de l’eau au maximum : potomanie, « beer potomania », régime « tea & toast » (carence en osmoles).',
          details: [
            'Piège majeur : dès que ces patients mangent un peu (apport d’osmoles) ou reçoivent du sérum, la diurèse d’eau libre explose et la natrémie grimpe très vite → très haut risque de SDO !',
          ],
        },
        {
          id: 'hypo-3-s3',
          title: 'Étape 3a — Osm U > 100 ET Na U ≤ 30 mmol/L (extrarénale / hypovolémie efficace)',
          summary: 'Le rein retient activement le sodium : pertes digestives (diarrhée, vomissements), 3e secteur, insuffisance cardiaque, cirrhose, syndrome néphrotique.',
          details: [
            'Distinguer cliniquement hypovolémie vraie (déshydratation → cristalloïde prudent + surveiller l’aquarèse de rebond !) vs hypervolémie (œdèmes/ascite → restriction hydrosodée + diurétique de l’anse).',
          ],
        },
        {
          id: 'hypo-3-s4',
          title: 'Étape 3b — Osm U > 100 ET Na U > 30 mmol/L (rénale / ADH inappropriée)',
          severity: 'critical',
          summary: 'SIADH, diurétiques thiazidiques, INSUFFISANCE SURRÉNALE (ne jamais rater !), hypothyroïdie sévère, perte rénale de sel (CSW).',
          details: [
            'Arguments biologiques en faveur du SIADH : acide urique bas (< 240 µmol/L), urée basse (< 3,5 mmol/L), euvolémie clinique, absence de diurétique et d’insuffisance surrénale/thyroïdienne.',
          ],
        },
      ],
    },
    {
      id: 'hypo-4-emerg',
      number: 4,
      title: 'Urgence neurologique : bolus NaCl 3 % (Essai SALSA 2021)',
      subtitle: 'La priorité absolue en cas de convulsions, coma ou signes d’engagement',
      tone: 'action',
      nodes: [
        {
          id: 'hypo-4-salsa',
          title: '100 à 150 mL de NaCl 3 % IV en 10–20 min (répétable 2–3×)',
          severity: 'critical',
          summary: 'Objectif immédiat : +4 à +6 mmol/L dans les 1 à 6 premières heures pour stopper l’œdème cérébral.',
          details: [
            'Essai SALSA (Baek et al., JAMA Intern Med 2021) : les bolus rapides intermittents de NaCl 3 % sont aussi efficaces que la perfusion continue, avec moins de surcorrections thérapeutiques et un besoin réduit de réabaissement.',
            'Le NaCl 3 % peut être administré en sécurité sur VVP en urgence (ne jamais attendre une VVC pour traiter des convulsions hyponatrémiques !).',
          ],
        },
      ],
    },
    {
      id: 'hypo-5-limits',
      number: 5,
      title: 'Cibles de correction & prévention du SDO (myélinolyse centropontine)',
      subtitle: 'Respecter des plafonds stricts en 24 h',
      tone: 'danger',
      nodes: [
        {
          id: 'hypo-5-rate',
          title: 'Plafonds quotidiens & facteurs de haut risque de SDO',
          details: [
            'Risque standard : viser +4 à +6 mmol/L / 24 h · NE PAS DÉPASSER +8 mmol/L / 24 h (plafond absolu 10 mmol/L).',
            'Haut risque de SDO (Na⁺ initial ≤ 105 mmol/L, alcoolisme chronique, dénutrition sévère, cirrhose, hypokaliémie) : plafond STRICT +4 à +6 mmol/L / 24 h !',
            'Contrôler le Na⁺ toutes les 2 à 4 h (gazométrie ou iono) et surveiller la diurèse horaire : une polyurie claire soudaine (> 100 mL/h) annonce une chute d’ADH et une surcorrection imminente !',
          ],
        },
      ],
    },
    {
      id: 'hypo-6-ddavp',
      number: 6,
      title: 'Stratégie du « DDAVP Clamp » (proactif & réactif)',
      subtitle: 'Verrouiller le rein pour piloter le Na⁺ au millimole près',
      nodes: [
        {
          id: 'hypo-6-clamp',
          title: 'Quand et comment utiliser la desmopressine (DDAVP)',
          details: [
            'Mécanisme : dès que l’hypovolémie ou l’effet d’un thiazide disparaît, l’ADH s’effondre brutalement → aquarèse massive → le Na⁺ s’envole hors contrôle.',
            'Clamp proactif (Na⁺ très bas < 115–120 avec risque élevé de SDO ou d’autocorrection) : DDAVP 1 à 2 µg IV/SC toutes les 6–8 h pour bloquer la diurèse + NaCl 3 % titré en parallèle.',
            'Rattrapage réactif (surcorrection en cours ou prévue) : stopper le NaCl + DDAVP 2 µg IV/SC + réintroduction prudente de G5 % (réabaisser le Na⁺ jusqu’à la cible de 24 h).',
          ],
        },
      ],
    },
    {
      id: 'hypo-7-furst',
      number: 7,
      title: 'Rapport de Fürst & piège du NaCl 0,9 %',
      subtitle: 'Pourquoi le sérum physiologique peut AGGRAVER un SIADH',
      nodes: [
        {
          id: 'hypo-7-formula',
          title: 'Formule de Fürst : (Na U + K U) / Na P',
          why: 'Si la concentration urinaire d’électrolytes (Na U + K U) est supérieure au Na⁺ plasmatique (rapport > 1), le rein excrète du sel plus concentré que le NaCl 0,9 % perfusé : l’eau libre reste dans le patient et la natrémie CHUTE (phénomène de « desalination ») !',
          details: [
            'Rapport > 1 : restriction hydrique seule souvent inefficace · éviter le NaCl 0,9 % · discuter urée PO (15–30 g/j) ou NaCl 3 % + furosémide selon gravité.',
            'Rapport < 0,5 : restriction hydrique seule généralement efficace.',
          ],
        },
      ],
    },
    {
      id: 'hypo-8-tx',
      number: 8,
      title: 'Traitement étiologique par profil',
      subtitle: 'Corriger la cause sans déclencher d’aquarèse sauvage',
      nodes: [
        {
          id: 'hypo-8-list',
          title: 'Repères pratiques selon l’étiologie',
          details: [
            'Hypovolémie vraie : cristalloïde équilibré prudent + surveillance stricte de la diurèse horaire et du Na⁺ (prévoir DDAVP si aquarèse brutale).',
            'SIADH : traiter la cause (pneumopathie, douleur, médicament : ISRS, carbamazépine, antinéoplasique), restriction hydrique, urée PO (15–30 g/j).',
            'Thiazidique : arrêt définitif du diurétique + surveillance rapprochée de la diurèse (risque de rebond !).',
            'Doute insuffisance surrénalienne aiguë : hydrocortisone 100 mg IV sans attendre le résultat du cortisol.',
          ],
        },
      ],
    },
    {
      id: 'hypo-9-myths',
      number: 9,
      title: 'Pièges classiques & mythes déboulonnés',
      subtitle: 'Les 5 erreurs les plus risquées sur l’hyponatrémie',
      nodes: [
        {
          id: 'hypo-9-m1',
          title: '« Mettre du NaCl 0,9 % à toutes les hyponatrémies »',
          severity: 'warning',
          summary: 'Faux : dans le SIADH avec (Na U + K U) > Na P, le NaCl 0,9 % aggrave l’hyponatrémie !',
        },
        {
          id: 'hypo-9-m2',
          title: '« L’hyponatrémie est un manque de sel »',
          severity: 'warning',
          summary: 'Faux : c’est d’abord un excès relatif d’eau libre (ADH active ou apport excessif).',
        },
        {
          id: 'hypo-9-m3',
          title: '« Attendre une VVC pour passer du NaCl 3 % chez un patient qui convulse »',
          severity: 'critical',
          summary: 'Faux : un bolus de 100–150 mL sur VVP en urgence est sûr et sauve le cerveau.',
        },
        {
          id: 'hypo-9-m4',
          title: '« Oublier que le KCl fait monter la natrémie »',
          severity: 'warning',
          summary: 'Faux : chaque mmol de K⁺ apportée a un effet osmotique équivalent à 1 mmol de Na⁺ (risque de surcorrection/SDO).',
        },
        {
          id: 'hypo-9-m5',
          title: '« Ignorer la diurèse horaire pendant la correction »',
          severity: 'critical',
          summary: 'Faux : l’apparition d’urines claires abondantes annonce une chute d’ADH et une surcorrection dans les heures qui suivent.',
        },
      ],
    },
    {
      id: 'hypo-10-ped',
      number: 10,
      title: 'Variantes pédiatriques',
      subtitle: 'Risque majeur d’encéphalopathie hyponatrémique iatrogène',
      tone: 'pediatric',
      population: 'pediatric',
      nodes: [
        {
          id: 'hypo-10-p1',
          title: 'Règles de sécurité pédiatriques',
          details: [
            'Encéphalopathie aiguë sévère : bolus NaCl 3 % 2–3 mL/kg IV en 10–15 min (max 100–150 mL).',
            'Proscrire les solutés hypotoniques (G5 % seul, NaCl 0,45 %) en perfusion d’entretien hospitalière : utiliser des solutés isotoniques équilibrés.',
          ],
        },
      ],
    },
  ],
  sources: [
    {
      title: 'Clinical practice guideline on diagnosis and treatment of hyponatraemia',
      organizationOrJournal: 'European Journal of Endocrinology (Spasovski G et al.)',
      publicationYear: 2014,
      evidenceType: 'recommandation',
    },
    {
      title: 'Risk of Overcorrection in Rapid Intermittent Bolus vs Slow Continuous Infusion Therapies of Hypertonic Saline for Patients With Symptomatic Hyponatremia (SALSA)',
      organizationOrJournal: 'JAMA Internal Medicine (Baek SH et al.)',
      publicationYear: 2021,
      evidenceType: 'essai-randomise',
    },
    {
      title: 'Disorders of Plasma Sodium — Causes, Consequences, and Correction',
      organizationOrJournal: 'New England Journal of Medicine (Sterns RH)',
      publicationYear: 2015,
      evidenceType: 'revue',
    },
    {
      title: 'Diagnosis, evaluation, and treatment of hyponatremia: expert panel recommendations',
      organizationOrJournal: 'American Journal of Medicine (Verbalis JG et al.)',
      publicationYear: 2013,
      evidenceType: 'recommandation',
    },
    {
      title: 'The Internet Book of Critical Care (IBCC) — Hyponatremia (référence pédagogique)',
      organizationOrJournal: 'EMCrit (Farkas J)',
      publicationYear: 2024,
      evidenceType: 'revue',
    },
  ],
  lastVerifiedAt: '2026-12-29',
};

export const SHEET_HYPERNATREMIA: SheetBrick = {
  id: 'sheet-hypernatremia',
  type: 'point-d-appel',
  module: 'points-d-appel',
  title: 'Hypernatrémie (AVP-D / AVP-R)',
  shortTitle: 'Hypernatrémie',
  subtitle:
    'Déficit en eau libre (Adrogué-Madias), Osm U (> 600 vs 300–600 vs < 300), diabète insipide (AVP-D / AVP-R), voie entérale vs G5 % & vitesse de correction',
  keywords: [
    'hypernatremie',
    'na',
    'sodium',
    'deficit en eau',
    'eau libre',
    'diabete insipide',
    'avp-d',
    'avp-r',
    'desmopressine',
    'ddavp',
    'lithium',
    'osmu',
    'diurese osmotique',
    'adrogué',
    'ibcc',
  ],
  specialties: ['nephro', 'endocrino', 'rea-anesth', 'neuro'],
  contexts: ['urgences', 'ambulatoire', 'rea-bloc'],
  population: 'both',
  isDemoPhase0: true,
  summaryBanner:
    'L’hypernatrémie est un déficit en eau libre (quasi toujours avec trouble de la soif ou impossibilité d’accès à l’eau). Stabiliser le choc d’abord par cristalloïde équilibré, trancher l’origine par Osm U + diurèse, calculer le déficit + les pertes en cours, privilégier l’eau entérale (sinon G5 % IV), et corriger prudemment en chronique (cible −8 à −10 mmol/L/24 h).',
  quickToolIds: ['calc-free-water-deficit', 'calc-osmolality'],
  blocks: [
    {
      id: 'hyper-1-h0',
      number: 1,
      title: 'Check-list immédiate',
      subtitle: 'Volémie d’abord, étiologie ensuite, eau libre contrôlée',
      tone: 'danger',
      checklist: [
        {
          id: 'hyper-c1',
          category: 'Hémodyn',
          label: 'Si état de choc / hypovolémie sévère : réanimer D’ABORD avec un cristalloïde équilibré (Ringer/Isofundine), PAS avec du G5 % !',
          required: true,
        },
        {
          id: 'hyper-c2',
          category: 'Durée',
          label: 'Estimer la chronologie : aiguë avérée (< 24–48 h, ex. post-neurochir / charge sodée) vs chronique (≥ 48 h ou inconnue)',
          required: true,
        },
        {
          id: 'hyper-c3',
          category: 'Diurèse',
          label: 'Quantifier la diurèse horaire : oligurie (perte extrarénale) vs polyurie > 3 L/24 h (osmotique ou diabète insipide)',
          required: true,
        },
        {
          id: 'hyper-c4',
          category: 'Bio',
          label: 'Prélever Osm U, Na U, K U, glycémie, urée, créatinine, Ca²⁺ et K⁺ (causes de DI néphrogénique / AVP-R !)',
          required: true,
        },
      ],
    },
    {
      id: 'hyper-2-physio',
      number: 2,
      title: 'Physiopathologie : pourquoi la soif empêche l’hypernatrémie',
      subtitle: 'Chercher systématiquement pourquoi le patient n’a pas bu',
      nodes: [
        {
          id: 'hyper-2-thirst',
          title: 'Un adulte conscient ayant accès à l’eau ne devient quasiment jamais hypernatrémique',
          why: 'La soif est le mécanisme de défense le plus puissant contre l’hyperosmolalité. Toute hypernatrémie traduit donc : (1) une perte d’eau libre (ou rarement charge sodée) ET (2) une altération de la soif ou de l’accès à l’eau (intubé, coma, âgé dépendant, AVC, nourrisson).',
        },
      ],
    },
    {
      id: 'hyper-3-cascade',
      number: 3,
      title: 'Diagnostic étiologique par Osm U & Diurèse (Zoom fractal)',
      subtitle: 'La question clé : le rein concentre-t-il normalement ses urines ?',
      tone: 'danger',
      nodes: [
        {
          id: 'hyper-3-extra',
          title: 'Osm U > 600 mOsm/kg + oligurie → Pertes EXTRARÉNALES / défaut d’apport',
          summary: 'Le rein fonctionne et concentre au maximum pour économiser l’eau.',
          details: ['Causes : défaut d’accès à l’eau (sujet âgé, intubé), diarrhée profuse, fièvre/sueurs, tachypnée prolongée, brûlures étendues.'],
        },
        {
          id: 'hyper-3-osmo',
          title: 'Osm U 300–600 mOsm/kg + polyurie → Diurèse osmotique (ou DI partiel)',
          summary: 'Des osmoles entraînent l’eau dans les urines.',
          details: ['Causes majeures en réa : glycosurie (hyperglycémie), urée élevée (hypercatabolisme, nutrition hyperprotidique, hémorragie digestive), mannitol, diurétiques de l’anse (furosémide).'],
        },
        {
          id: 'hyper-3-di',
          title: 'Osm U < 300 (souvent < 200) mOsm/kg + polyurie (> 3 L/24 h) → Diabète Insipide',
          badge: "Can't miss",
          severity: 'critical',
          summary: 'Urines abondantes et inappropriément diluées malgré une hypernatrémie !',
          details: [
            'AVP-D (central, déficit en arginine-vasopressine) : chirurgie hypophysaire, traumatisme crânien, anoxie cérébrale, mort encéphalique.',
            'AVP-R (néphrogénique, résistance rénale) : LITHIUM (cause chronique n°1), hypercalcémie, hypokaliémie sévère, levée d’obstacle urologique.',
            'Test au DDAVP (1–2 µg IV/SC) : hausse franche de l’Osm U (≥ 50 %) et chute de la diurèse → AVP-D central ; peu ou pas de réponse → AVP-R néphrogénique.',
          ],
        },
      ],
    },
    {
      id: 'hyper-4-fwd',
      number: 4,
      title: 'Calcul du déficit en eau libre & pertes en cours',
      subtitle: 'Ne jamais oublier d’ajouter les pertes obligatoires quotidiennes',
      tone: 'action',
      nodes: [
        {
          id: 'hyper-4-calc',
          title: 'Formule d’Adrogué-Madias + pertes insensibles & en cours',
          summary: 'Déficit en eau libre = Eau totale × (Na⁺ / 140 − 1).',
          details: [
            'Ajouter systématiquement au déficit calculé : les pertes insensibles (~500–800 mL/24 h, davantage si fièvre/brûlures) + les pertes digestives ou urinaires en cours.',
            'Règle de pouce adulte (70 kg) : chaque +1 mmol/L au-dessus de 140 correspond grosso modo à un déficit d’environ 300 mL (soit +10 mmol/L ≈ 3 L).',
          ],
          invokeToolIds: ['calc-free-water-deficit'],
        },
      ],
    },
    {
      id: 'hyper-5-route',
      number: 5,
      title: 'Voie d’administration & choix des solutés',
      subtitle: 'L’eau entérale reste la solution la plus sûre et physiologique',
      nodes: [
        {
          id: 'hyper-5-fluids',
          title: 'Eau libre entérale (1re intention) vs G5 % IV',
          details: [
            'Patient conscient ou SNG : eau plate (PO ou SNG fractionnée ex. 200–300 mL q4h) — zéro risque d’hyperglycémie ni de glycosurie.',
            'Si voie entérale impossible : G5 % IV (glucose métabolisé → eau libre pure). Surveiller la glycémie : si hyperglycémie induite, la glycosurie provoque une diurèse osmotique qui *aggrave* l’hypernatrémie !',
            'Éviter le NaCl 0,9 % pour corriger l’hypernatrémie (sa concentration en Na⁺ est de 154 mmol/L, parfois trop proche de celle du patient) sauf pour réanimer un choc initial.',
          ],
        },
      ],
    },
    {
      id: 'hyper-6-rate',
      number: 6,
      title: 'Vitesse de correction & surveillance',
      subtitle: 'Éviter l’œdème cérébral iatrogène en chronique',
      nodes: [
        {
          id: 'hyper-6-speed',
          title: 'Chronique vs aiguë avérée',
          details: [
            'Chronique (≥ 48 h ou inconnue) : cible prudente −8 à −10 mmol/L / 24 h (max 10–12 mmol/L/24 h, ≈ 0,5 mmol/L/h). Note adulte : une étude observationnelle (Chauhan et al., CJASN 2019) suggère moins de risque d’œdème cérébral chez l’adulte qu’on ne le craignait, mais la prudence reste la règle en pratique courante et surtout chez l’enfant.',
            'Aiguë avérée (< 24 h, ex. intoxication au sel, diabète insipide post-op immédiat) : correction plus rapide possible (~1 mmol/L/h).',
            'Contrôle ionogramme toutes les 4 à 6 heures pour réajuster le débit selon la trajectoire réelle.',
          ],
        },
      ],
    },
    {
      id: 'hyper-7-di',
      number: 7,
      title: 'Prise en charge spécifique : AVP-D (central) vs AVP-R (néphrogénique)',
      subtitle: 'Compenser heure par heure pour éviter une envolée brutale du Na⁺',
      nodes: [
        {
          id: 'hyper-7-avpd',
          title: 'AVP-D (central) — Desmopressine (DDAVP)',
          details: [
            'DDAVP 1 à 2 µg IV/SC (ou forme nasale selon contexte) pour stopper la fuite d’eau libre.',
            'En parallèle, compenser la polyurie heure par heure (eau entérale ou G5 %) et surveiller la natrémie q4h (attention au risque inverse d’hyponatrémie si on bloque trop longtemps tout en hydratant !).',
          ],
        },
        {
          id: 'hyper-7-avpr',
          title: 'AVP-R (néphrogénique)',
          details: [
            'Traiter la cause : arrêter le lithium si possible (discuter psychiatre), corriger hypercalcémie et hypokaliémie.',
            'Assurer un apport hydrique suffisant, régime pauvre en osmoles/sodium (± thiazide ou amiloride en cas de lithium).',
          ],
        },
      ],
    },
    {
      id: 'hyper-8-icu',
      number: 8,
      title: 'Hypernatrémie acquise en réanimation',
      subtitle: 'Un marqueur classique de balance hydrique mal pilotée',
      nodes: [
        {
          id: 'hyper-8-prev',
          title: 'Prévention & correction au quotidien',
          details: [
            'Penser aux sources cachées de sodium : perfusions d’entretien au NaCl 0,9 %, solvants de médicaments, bicarbonate hypertonique.',
            'Penser aux pertes d’eau libre : diurétiques de l’anse (furosémide → urines hypotoniques !), fièvre, alimentation entérale hyperprotidique (charge en urée).',
          ],
          linkToId: 'sheet-diuresis',
        },
      ],
    },
    {
      id: 'hyper-9-myths',
      number: 9,
      title: 'Pièges classiques & mythes déboulonnés',
      subtitle: 'Les 5 erreurs fréquentes devant une hypernatrémie',
      nodes: [
        {
          id: 'hyper-9-m1',
          title: '« Perfuser du G5 % sur un choc hypovolémique hypernatrémique »',
          severity: 'critical',
          summary: 'Faux : toujours restaurer la volémie efficace avec un cristalloïde équilibré en premier.',
        },
        {
          id: 'hyper-9-m2',
          title: '« L’hypernatrémie est due à un excès de sel »',
          severity: 'warning',
          summary: 'Faux : sauf rares intoxications/apports hypertoniques massifs, il s’agit presque toujours d’un déficit en eau libre.',
        },
        {
          id: 'hyper-9-m3',
          title: '« Réhydrater uniquement sur la formule sans compter les pertes en cours »',
          severity: 'warning',
          summary: 'Faux : sans compenser la diurèse, la fièvre ou la diarrhée, le déficit ne se résorbe jamais.',
        },
        {
          id: 'hyper-9-m4',
          title: '« Corriger avec du NaCl 0,9 % parce que le patient a une Na⁺ à 158 »',
          severity: 'warning',
          summary: 'Faux : le NaCl 0,9 % apporte 154 mmol/L de Na⁺ et peut maintenir ou aggraver l’hypernatrémie une fois l’eau libre excrétée.',
        },
        {
          id: 'hyper-9-m5',
          title: '« Oublier le lithium, la calcémie et la kaliémie devant une polyurie claire »',
          severity: 'warning',
          summary: 'Faux : ce sont les causes réversibles majeures d’AVP-R néphrogénique.',
        },
      ],
    },
    {
      id: 'hyper-10-ped',
      number: 10,
      title: 'Variantes pédiatriques',
      subtitle: 'Risque élevé d’œdème cérébral si baisse trop rapide',
      tone: 'pediatric',
      population: 'pediatric',
      nodes: [
        {
          id: 'hyper-10-p1',
          title: 'Déshydratation hypernatrémique du nourrisson',
          details: [
            'Chez le nourrisson (défaut d’allaitement, gastro-entérite aiguë), la vitesse maximale de décroissance est STRICTEMENT ≤ 0,5 mmol/L/h (≤ 10–12 mmol/L/24 h) : risque élevé d’œdème cérébral et de convulsions !',
            'Surveiller la glycémie, la diurèse et la conscience de manière rapprochée en milieu pédiatrique.',
          ],
        },
      ],
    },
  ],
  sources: [
    {
      title: 'Hypernatremia',
      organizationOrJournal: 'New England Journal of Medicine (Adrogué HJ, Madias NE)',
      publicationYear: 2000,
      evidenceType: 'revue',
    },
    {
      title: 'Disorders of Plasma Sodium — Causes, Consequences, and Correction',
      organizationOrJournal: 'New England Journal of Medicine (Sterns RH)',
      publicationYear: 2015,
      evidenceType: 'revue',
    },
    {
      title: 'Rate of Correction of Hypernatremia and Health Outcomes in Critically Ill Patients',
      organizationOrJournal: 'Clinical Journal of the American Society of Nephrology (Chauhan K et al.)',
      publicationYear: 2019,
      evidenceType: 'cohorte',
    },
    {
      title: 'Renaming Diabetes Insipidus: Arginine Vasopressin Deficiency (AVP-D) and Arginine Vasopressin Resistance (AVP-R)',
      organizationOrJournal: 'Journal of Clinical Endocrinology & Metabolism (Working Group)',
      publicationYear: 2022,
      evidenceType: 'recommandation',
    },
    {
      title: 'The Internet Book of Critical Care (IBCC) — Hypernatremia (référence pédagogique)',
      organizationOrJournal: 'EMCrit (Farkas J)',
      publicationYear: 2024,
      evidenceType: 'revue',
    },
  ],
  lastVerifiedAt: '2026-12-29',
};

export const SHEET_HYPERKALEMIA: SheetBrick = {
  id: 'sheet-hyperkalemia',
  type: 'point-d-appel',
  module: 'points-d-appel',
  title: 'Hyperkaliémie (ERC)',
  shortTitle: 'Hyperkaliémie',
  subtitle:
    'ECG immédiat, stabilisation membranaire (Ca²⁺ IV), shift (insuline/glucose, salbutamol, HCO₃⁻ si acidose), élimination (Ringer Lactate, furosémide, résines, EER) & alerte BRASH',
  keywords: [
    'hyperkaliemie',
    'k',
    'potassium',
    'gluconate calcium',
    'chlorure calcium',
    'insuline',
    'salbutamol',
    'bicarbonate',
    'lokelma',
    'patiromer',
    'kayexalate',
    'onde t pointue',
    'qrs large',
    'brash',
    'dialyse',
    'ibcc',
  ],
  specialties: ['nephro', 'cardio', 'rea-anesth'],
  contexts: ['urgences', 'ambulatoire', 'rea-bloc'],
  population: 'both',
  isDemoPhase0: true,
  summaryBanner:
    'Urgence rythmique vitale : ECG 12 dérivations + scope IMMÉDIAT. Anomalies ECG ou K⁺ ≥ 6,5 mmol/L → Gluconate de calcium 10 % IV tout de suite (stabilise sans baisser K⁺ !), puis shift intracellulaire (insuline 5–10 UI + glucose + salbutamol 10–20 mg ± HCO₃⁻ si acidose), puis élimination (Ringer Lactate + furosémide, résine moderne ou dialyse).',
  quickToolIds: ['calc-ckd-epi', 'calc-anion-gap'],
  blocks: [
    {
      id: 'hk-1-h0',
      number: 1,
      title: 'Check-list des 10 premières minutes',
      subtitle: 'Stabiliser le myocarde avant de chercher une pseudo-hyperkaliémie',
      tone: 'danger',
      checklist: [
        {
          id: 'hk-c1',
          category: 'ECG',
          label: 'ECG 12 dérivations + scope continu IMMÉDIAT (ne jamais attendre le contrôle biologique si K⁺ ≥ 6,0–6,5 mmol/L !)',
          required: true,
        },
        {
          id: 'hk-c2',
          category: 'Calcium',
          label: 'Si anomalies ECG (T pointues, PR long, P absente, QRS larges, bradycardie) OU K⁺ ≥ 6,5 : Gluconate de calcium 10 % 1–2 g IVL (2–5 min) tout de suite',
          required: true,
        },
        {
          id: 'hk-c3',
          category: 'Stop',
          label: 'Arrêter immédiatement tout apport K⁺, IEC, ARA2, spironolactone/éplérénone, AINS, triméthoprime, héparine prolongée',
          required: true,
        },
        {
          id: 'hk-c4',
          category: 'Bio',
          label: 'Glycémie capillaire + gaz du sang (pH, HCO₃⁻, K⁺ hépariné pour écarter hémolyse !) + créatinine / urée / CPK',
          required: true,
        },
      ],
    },
    {
      id: 'hk-2-ecg',
      number: 2,
      title: 'Physiopathologie & ECG : la progression n’est PAS linéaire',
      subtitle: 'Un ECG normal ne garantit jamais la sécurité si K⁺ ≥ 6,5 mmol/L',
      nodes: [
        {
          id: 'hk-2-signs',
          title: 'Signes ECG classiques & piège du rythme sinusal normal',
          severity: 'critical',
          why: 'L’hyperkaliémie rend le potentiel de repos membranaire moins négatif, inactivant progressivement les canaux sodiques rapides. L’évolution peut sauter brutalement d’ondes T pointues (ou même d’un ECG presque normal !) à une FV ou une asystolie.',
          details: [
            'Séquence indicative : ondes T amples/pointues/symétriques → allongement PR / aplatissement ou disparition onde P → élargissement QRS / BAV → aspect sinusoïdal → FV / asystolie.',
            'Penser aussi au syndrome BRASH : bradycardie sévère disproportionnée avec K⁺ modérément élevé (5,2–6,0 mmol/L) sous β-bloquant / diltiazem / vérapamil + IRA !',
          ],
          linkToId: 'sheet-brash',
        },
      ],
    },
    {
      id: 'hk-3-ca',
      number: 3,
      title: 'Pilier 1 — Stabilisation membranaire (Calcium IV)',
      subtitle: 'Gagne 30 à 60 minutes — ne modifie PAS le chiffre de kaliémie',
      tone: 'danger',
      nodes: [
        {
          id: 'hk-3-forms',
          title: 'Gluconate de calcium 10 % vs Chlorure de calcium 10 %',
          details: [
            'Gluconate de calcium 10 % (choix standard sur VVP) : 1 à 2 g IVL sur 2–5 min (1 ampoule = 1 g / 10 mL). Début d’action 1–3 min, durée 30–60 min.',
            'Chlorure de calcium 10 % (3× plus de Ca²⁺ élémentaire) : réservé à la VVC ou à l’arrêt cardiaque / choc extrême (risque de nécrose tissulaire en cas d’extravasation sur VVP).',
            'Réévaluer l’ECG 5 minutes après la dose : si QRS larges ou T pointues persistent, répéter une dose !',
          ],
        },
      ],
    },
    {
      id: 'hk-4-shift',
      number: 4,
      title: 'Pilier 2 — Redistribution intracellulaire (Shift K⁺)',
      subtitle: 'Faire entrer le potassium dans les cellules en 15–30 minutes',
      tone: 'action',
      nodes: [
        {
          id: 'hk-4-ins',
          title: 'Insuline rapide + Glucose (baisse de 0,6 à 1,2 mmol/L)',
          details: [
            'Standard : 10 UI d’insuline rapide IV + 25–50 g de glucose (ex. G30 % ou G10 % si glycémie < 2,5 g/L).',
            'Insuffisance rénale chronique / sujet maigre / glycémie initiale basse : préférer 5 UI d’insuline rapide (efficacité quasi comparable avec nettement MOINS d’hypoglycémies tardives à H2–H4 !).',
            'OBLIGATOIRE : surveiller la glycémie capillaire toutes les heures pendant 4 à 6 h (le pic d’insuline dépasse la durée du bolus glucosé en IRC).',
          ],
        },
        {
          id: 'hk-4-beta',
          title: 'Salbutamol nébulisé forte dose (synergique)',
          details: [
            '10 à 20 mg en nébulisation (soit 4× à 8× la dose d’une crise d’asthme) : baisse supplémentaire de 0,5 à 1,0 mmol/L.',
            'Prudence en cas de SCA actif ou de tachyarythmie sévère ; peut être inefficace chez un patient sous bêtabloquant non sélectif.',
          ],
        },
        {
          id: 'hk-4-bicar',
          title: 'Bicarbonate de sodium IV (UNIQUEMENT si acidose métabolique)',
          summary: 'Inefficace seul en l’absence d’acidose métabolique (pH < 7,20–7,30 ou HCO₃⁻ bas).',
          details: ['En cas d’acidose métabolique significative (hors surcharge majeure), privilégier une perfusion isotonique ou molaire selon volémie et natrémie.'],
          invokeToolIds: ['calc-anion-gap'],
        },
      ],
    },
    {
      id: 'hk-5-elim',
      number: 5,
      title: 'Pilier 3 — Élimination définitive du potassium',
      subtitle: 'Ne jamais se limiter au shift temporaire',
      nodes: [
        {
          id: 'hk-5-renal',
          title: 'Kaliurèse forcée (si non anurique) : Cristalloïde équilibré + Furosémide',
          details: [
            'Ringer Lactate / Isofundine : N’AGGRAVE PAS l’hyperkaliémie (4 mmol/L de K⁺ < kaliémie du patient !) et évite l’acidose hyperchlorémique du NaCl 0,9 % qui pousse le K⁺ hors des cellules.',
            'Furosémide IV : 40 à 160 mg selon fonction rénale et volémie (à associer à une hydratation adaptée si hypovolémie).',
          ],
        },
        {
          id: 'hk-5-bind',
          title: 'Chélateurs digestifs modernes vs Kayexalate',
          details: [
            'Cyclosilicate de zirconium sodique (Lokelma) ou patiromer : action plus rapide/prévisible et meilleure tolérance digestive.',
            'Polystyrène sulfonate de sodium (Kayexalate) : délai lent, efficacité médiocre en aigu et risque de nécrose colique → à éviter en urgence vitale.',
          ],
        },
        {
          id: 'hk-5-dial',
          title: 'Épuration extrarénale (dialyse)',
          severity: 'critical',
          summary: 'Seule élimination rapide et fiable en cas d’anurie, d’IRA sévère réfractaire, de lyse massive ou d’échec du traitement médical.',
        },
      ],
    },
    {
      id: 'hk-6-causes',
      number: 6,
      title: 'Étiologies & piège de la pseudo-hyperkaliémie',
      subtitle: 'Vérifier le K⁺ sur gazométrie héparinée si suspicion d’artefact',
      nodes: [
        {
          id: 'hk-6-list',
          title: 'Check-list rapide des causes',
          details: [
            'Pseudo-hyperkaliémie : hémolyse mécanique, garrot trop long/serré, pompage poing, hyperleucocytose (> 50–100 G/L) ou thrombocytose majeure (> 500–1 000 G/L).',
            'Défaut d’excrétion rénale : IRA, IRC sévère, médicaments (IEC, ARA2, spironolactone, éplérénone, amiloride, triméthoprime, AINS, ciclosporine, héparine), insuffisance surrénale.',
            'Lyse / transfert : rhabdomyolyse, syndrome de lyse tumorale, acidose métabolique, déficit insulinique (ACD), succinylcholine (CI si brûlure/alitement/écrasement !).',
          ],
          invokeToolIds: ['calc-ckd-epi'],
        },
      ],
    },
    {
      id: 'hk-7-myths',
      number: 7,
      title: 'Pièges classiques & mythes déboulonnés',
      subtitle: 'Les 5 fausses certitudes sur l’hyperkaliémie',
      nodes: [
        {
          id: 'hk-7-m1',
          title: '« Le Ringer Lactate est contre-indiqué car il contient 4 mmol/L de K⁺ »',
          severity: 'warning',
          summary: 'Faux : 4 mmol/L < kaliémie d’un patient hyperkaliémique ! Le NaCl 0,9 % acidifie et tend à faire MONTER le K⁺.',
        },
        {
          id: 'hk-7-m2',
          title: '« Le Kayexalate traite une hyperkaliémie menaçante aux urgences »',
          severity: 'warning',
          summary: 'Faux : action lente et incertaine + risque de nécrose colique.',
        },
        {
          id: 'hk-7-m3',
          title: '« ECG normal = pas de risque d’arrêt cardiaque imminent »',
          severity: 'critical',
          summary: 'Faux : un patient à K⁺ 7,0 mmol/L avec ECG quasi normal peut faire une FV brutalement.',
        },
        {
          id: 'hk-7-m4',
          title: '« Donner du bicarbonate IV systématiquement »',
          severity: 'warning',
          summary: 'Faux : peu ou pas efficace en l’absence d’acidose métabolique associée.',
        },
        {
          id: 'hk-7-m5',
          title: '« Faire 10 UI d’insuline sans contrôler la glycémie à H2–H4 »',
          severity: 'critical',
          summary: 'Faux : hypoglycémie tardive grave très fréquente chez l’insuffisant rénal.',
        },
      ],
    },
    {
      id: 'hk-8-ped',
      number: 8,
      title: 'Variantes pédiatriques',
      subtitle: 'Hyperkaliémie du nourrisson : penser au bloc surrénalien & à l’hémolyse',
      tone: 'pediatric',
      population: 'pediatric',
      nodes: [
        {
          id: 'hk-8-p1',
          title: 'Repères pédiatriques',
          details: [
            'Vérifier fréquemment la pseudo-hyperkaliémie (prélèvement capillaire au talon !), mais ne jamais retarder ECG/calcium si clinique sévère ou troubles rythmiques.',
            'Gluconate de calcium 10 % : 0,5 mL/kg (50 mg/kg) IVL sous scope · Insuline 0,1 UI/kg + glucose 0,5 g/kg.',
            'Chez le nouveau-né avec hyponatrémie + hyperkaliémie + choc : penser immédiatement à une hyperplasie congénitale des surrénales (déficit en 21-hydroxylase !).',
          ],
        },
      ],
    },
  ],
  sources: [
    {
      title: 'European Resuscitation Council Guidelines 2021: Cardiac arrest in special circumstances',
      organizationOrJournal: 'Resuscitation (ERC)',
      publicationYear: 2021,
      evidenceType: 'recommandation',
    },
    {
      title: 'KDIGO Controversies Conference on Dyskalemia',
      organizationOrJournal: 'Kidney International (Clase CM et al. / KDIGO)',
      publicationYear: 2020,
      evidenceType: 'recommandation',
    },
    {
      title: 'The Internet Book of Critical Care (IBCC) — Hyperkalemia (référence pédagogique)',
      organizationOrJournal: 'EMCrit (Farkas J)',
      publicationYear: 2024,
      evidenceType: 'revue',
    },
  ],
  lastVerifiedAt: '2026-12-29',
};

export const SHEET_HYPOKALEMIA: SheetBrick = {
  id: 'sheet-hypokalemia',
  type: 'point-d-appel',
  module: 'points-d-appel',
  title: 'Hypokaliémie (K U / Mg²⁺)',
  shortTitle: 'Hypokaliémie',
  subtitle:
    'ECG & QTc, déficit global, piège du magnésium obligatoire (ROMK), origine rénale vs extrarénale (K U / HCO₃⁻) & débits sécurisés KCl PO/VVP/VVC',
  keywords: [
    'hypokaliemie',
    'k',
    'potassium',
    'kcl',
    'magnesium',
    'mgso4',
    'onde u',
    'qtc',
    'torsade',
    'kaliurese',
    'ku',
    'romk',
    'diuretique',
    'paralysie periodique',
    'ibcc',
  ],
  specialties: ['nephro', 'cardio', 'rea-anesth'],
  contexts: ['urgences', 'ambulatoire', 'rea-bloc'],
  population: 'both',
  isDemoPhase0: true,
  summaryBanner:
    'Urgence rythmique (torsades de pointes, majoration toxicité digitalique). Règles d’or : doser et corriger le Mg²⁺ en parallèle (sans Mg²⁺ l’hypoK⁺ reste réfractaire !), préférer le KCl PO dès que possible, JAMAIS de bolus IVD ni de dilution dans le G5 %, et JAMAIS d’insuline IV tant que K⁺ < 3,3–3,5 mmol/L.',
  quickToolIds: ['calc-qtc'],
  blocks: [
    {
      id: 'lpk-1-h0',
      number: 1,
      title: 'Check-list immédiate',
      subtitle: 'Sécuriser le rythme et préparer un bilan étiologique propre',
      tone: 'danger',
      checklist: [
        {
          id: 'lpk-c1',
          category: 'ECG',
          label: 'ECG 12 dérivations + QTc + scope continu si K⁺ < 3,0 mmol/L, cardiopathie, digitalique ou anomalies électriques',
          required: true,
        },
        {
          id: 'lpk-c2',
          category: 'Mg²⁺',
          label: 'Doser systématiquement la magnésémie (et administrer MgSO₄ 2 g IVL si hypoK⁺ sévère ou réfractaire !)',
          required: true,
        },
        {
          id: 'lpk-c3',
          category: 'Urines',
          label: 'Prélever avant correction si possible : kaliurèse (K U), créatinine et gazométrie/HCO₃⁻ (acidose vs alcalose)',
          required: true,
        },
        {
          id: 'lpk-c4',
          category: 'Verrou',
          label: 'Vérifier qu’aucune insuline IV (ex. acidocétose) ni β2-mimétique non vital ne soit débuté avant correction du K⁺ ≥ 3,3–3,5 mmol/L',
          required: true,
        },
      ],
    },
    {
      id: 'lpk-2-physio',
      number: 2,
      title: 'Physiopathologie, déficit global & verrou du magnésium',
      subtitle: 'Pourquoi le K⁺ sérique sous-estime massivement la déplétion',
      nodes: [
        {
          id: 'lpk-2-mg',
          title: 'Déficit corporel total & ouverture des canaux ROMK en hypomagnésémie',
          why: 'Plus de 98 % du potassium est intracellulaire : hors transfert pur, une baisse de 0,3 à 0,5 mmol/L correspond grossièrement à un déficit de 100 à 200 mmol. De plus, l’hypomagnésémie lève l’inhibition des canaux ROMK du tube collecteur rénal → le rein continue de perdre du K⁺ malgré toute la supplémentation.',
        },
      ],
    },
    {
      id: 'lpk-3-ecg',
      number: 3,
      title: 'Signes ECG & manifestations de gravité',
      subtitle: 'Du trouble de repolarisation aux torsades de pointes',
      nodes: [
        {
          id: 'lpk-3-signs',
          title: 'Ondes U, QT long & paralysie',
          severity: 'critical',
          details: [
            'ECG : aplatissement/inversion onde T, sous-décalage ST, apparition d’une onde U, allongement apparent du QT/QU → torsades de pointes, FV.',
            'Terrain à risque maximal : cardiopathie ischémique, insuffisance cardiaque, traitement par digoxine ou antiarythmique allongeant le QT.',
            'Clinique : crampes, faiblesse musculaire ascendante (atteinte respiratoire rare), iléus paralytique, rhabdomyolyse.',
          ],
          invokeToolIds: ['calc-qtc'],
          linkToId: 'sheet-antiarrhythmics',
        },
      ],
    },
    {
      id: 'lpk-4-etiol',
      number: 4,
      title: 'Orientation étiologique (K U + Équilibre acido-basique)',
      subtitle: 'Distinguer transfert, pertes extrarénales et fuite rénale',
      nodes: [
        {
          id: 'lpk-4-shift',
          title: 'Transfert intracellulaire (risque de REBOND hyperK⁺ !)',
          summary: 'Insuline, β2-mimétiques, alcalose aiguë, paralysie périodique hypokaliémique / thyrotoxique.',
          details: ['Ne pas surcharger massivement en KCl : dès la levée du facteur de transfert, le K⁺ ressort et peut provoquer une hyperkaliémie de rebond !'],
        },
        {
          id: 'lpk-4-extra',
          title: 'K U < 20 mmol/L — Pertes extrarénales',
          summary: 'Le rein épargne correctement le potassium.',
          details: [
            'Avec acidose métabolique (HCO₃⁻ bas) : diarrhée aiguë ou chronique, fistule digestive.',
            'Avec alcalose métabolique (HCO₃⁻ élevé) : vomissements / aspiration gastrique (note : la perte de K⁺ est en fait majoritairement rénale secondaire à l’hyperaldostéronisme de contraction !).',
          ],
        },
        {
          id: 'lpk-4-renal',
          title: 'K U ≥ 20–30 mmol/L — Fuite rénale inappropriée',
          summary: 'Le rein laisse fuir le potassium malgré l’hypokaliémie.',
          details: [
            'Avec alcalose (HCO₃⁻ élevé) : diurétiques de l’anse/thiazides, hyperaldostéronisme primaire/secondaire, hypomagnésémie, Bartter/Gitelman, excès de corticoïdes/réglisse.',
            'Avec acidose (HCO₃⁻ bas) : acidose tubulaire rénale (ATR type 1 distale ou type 2 proximale), acidocétose diabétique.',
          ],
        },
      ],
    },
    {
      id: 'lpk-5-tx',
      number: 5,
      title: 'Prescription sécurisée (PO vs IVSE & débits max)',
      subtitle: 'Jamais de bolus IVD · diluer dans NaCl 0,9 %, PAS dans G5 %',
      tone: 'action',
      nodes: [
        {
          id: 'lpk-5-po',
          title: 'Voie orale (PO) — 1re intention dès que possible',
          summary: 'KCl sirop ou comprimés LP (20 à 40 mmol par prise) : absorption fiable, sans phlébite.',
        },
        {
          id: 'lpk-5-iv',
          title: 'Voie IVSE (si sévère < 2,5–3,0, ECG anormal ou intolérance digestive)',
          severity: 'warning',
          details: [
            'JAMAIS d’injection IV directe (risque d’arrêt cardiaque immédiat !).',
            'Dilution impérative dans NaCl 0,9 % (éviter le G5 % qui stimule l’insuline endogène et fait baisser transitoirement le K⁺ !).',
            'Sur VVP : concentration max ~40 mmol/L, débit usuel ≤ 10 mmol/h (douleur/phlébite veineuse).',
            'Sur VVC monitorée en réa : jusqu’à 20 mmol/h (exceptionnellement 40 mmol/h sur urgence rythmique sous scope continu).',
            'Associer systématiquement MgSO₄ 2 g IVL si hypokaliémie sévère ou réfractaire.',
          ],
        },
      ],
    },
    {
      id: 'lpk-6-myths',
      number: 6,
      title: 'Pièges classiques & mythes déboulonnés',
      subtitle: 'Les 5 erreurs fréquentes devant une hypokaliémie',
      nodes: [
        {
          id: 'lpk-6-m1',
          title: '« Diluer le KCl dans du G5 % »',
          severity: 'warning',
          summary: 'Faux : l’apport glucosé stimule l’insuline et aggrave transitoirement l’hypokaliémie.',
        },
        {
          id: 'lpk-6-m2',
          title: '« Multiplier le KCl sans vérifier ni corriger le Mg²⁺ »',
          severity: 'warning',
          summary: 'Faux : l’hypomagnésémie entretient la fuite rénale via les canaux ROMK.',
        },
        {
          id: 'lpk-6-m3',
          title: '« Surcharger en KCl une paralysie périodique par transfert »',
          severity: 'critical',
          summary: 'Faux : risque d’hyperkaliémie de rebond mortelle à la levée du transfert.',
        },
        {
          id: 'lpk-6-m4',
          title: '« Débuter l’insuline IV en acidocétose avec K⁺ à 2,9 mmol/L »',
          severity: 'critical',
          summary: 'Faux : corriger d’abord K⁺ ≥ 3,3–3,5 mmol/L pour éviter FV / torsades.',
        },
        {
          id: 'lpk-6-m5',
          title: '« Négliger une hypoK⁺ à 3,2 chez un patient sous digoxine ou post-SCA »',
          severity: 'warning',
          summary: 'Faux : cible K⁺ = 4,0–4,5 mmol/L chez le patient cardiaque / arythmique !',
        },
      ],
    },
    {
      id: 'lpk-7-ped',
      number: 7,
      title: 'Variantes pédiatriques',
      subtitle: 'Posologies pondérales strictes',
      tone: 'pediatric',
      population: 'pediatric',
      nodes: [
        {
          id: 'lpk-7-p1',
          title: 'Repères pédiatriques',
          details: [
            'Voie PO privilégiée (1–2 mmol/kg/j fractionnés).',
            'En urgence / IV : 0,25 à 0,5 mmol/kg/h max sous scope continu (avis réanimation pédiatrique). Ne jamais dépasser 40 mmol/L sur VVP.',
          ],
        },
      ],
    },
  ],
  sources: [
    {
      title: 'European Resuscitation Council Guidelines 2021: Cardiac arrest in special circumstances',
      organizationOrJournal: 'Resuscitation (ERC)',
      publicationYear: 2021,
      evidenceType: 'recommandation',
    },
    {
      title: 'KDIGO Controversies Conference on Dyskalemia',
      organizationOrJournal: 'Kidney International (Clase CM et al. / KDIGO)',
      publicationYear: 2020,
      evidenceType: 'recommandation',
    },
    {
      title: 'The Internet Book of Critical Care (IBCC) — Hypokalemia (référence pédagogique)',
      organizationOrJournal: 'EMCrit (Farkas J)',
      publicationYear: 2024,
      evidenceType: 'revue',
    },
  ],
  lastVerifiedAt: '2026-12-29',
};

export const SHEET_BRASH: SheetBrick = {
  id: 'sheet-brash',
  type: 'situation',
  module: 'points-d-appel',
  title: 'Syndrome BRASH (Synergie Bradycardie / HyperK⁺ / IRA)',
  shortTitle: 'Syndrome BRASH',
  subtitle:
    'Cercle vicieux mortel : Bradycardie + Renal failure + AV-nodal blocker + Shock + Hyperkaliémie (Farkas et al. 2020) — pourquoi l’atropine échoue',
  keywords: [
    'brash',
    'bradycardie',
    'hyperkaliemie',
    'ira',
    'betabloquant',
    'diltiazem',
    'verapamil',
    'atropine',
    'adrenaline',
    'isoprenaline',
    'choc',
    'farkas',
    'ibcc',
  ],
  specialties: ['cardio', 'nephro', 'rea-anesth'],
  contexts: ['urgences', 'rea-bloc'],
  population: 'both',
  isDemoPhase0: true,
  summaryBanner:
    'Le syndrome BRASH associe un bloqueur nodal à dose THÉRAPEUTIQUE et une hyperkaliémie parfois MODÉRÉE (5,2–6,0 mmol/L) dans un cercle vicieux auto-entretenu : bradycardie → bas débit rénal → IRA → hyperK⁺. Ne pas s’acharner sur l’atropine : traiter SIMULTANÉMENT par Calcium IV + shift K⁺ + adrénaline IVSE faible dose (ou isoprénaline) + volémie guidée.',
  quickToolIds: ['calc-ckd-epi', 'calc-qtc'],
  blocks: [
    {
      id: 'br-1-h0',
      number: 1,
      title: 'Check-list immédiate (Pentade BRASH)',
      subtitle: 'Reconnaître le cercle vicieux dès l’admission en SAUV',
      tone: 'danger',
      checklist: [
        {
          id: 'br-c1',
          category: 'Pentade',
          label: 'Vérifier les 5 lettres : Bradycardie · Renal failure (IRA) · AV-nodal blocker (βB / diltiazem / vérapamil) · Shock · Hyperkaliémie',
          required: true,
        },
        {
          id: 'br-c2',
          category: 'Ca²⁺',
          label: 'Gluconate de calcium 10 % 1–2 g IVL IMMÉDIAT (stabilise le nœud AV même si QRS fins et K⁺ seulement à 5,4 !)',
          required: true,
        },
        {
          id: 'br-c3',
          category: 'Shift K⁺',
          label: 'Insuline 5 UI (prudence IRA !) + glucose + salbutamol nébulisé ± HCO₃⁻ si acidose métabolique',
          required: true,
        },
        {
          id: 'br-c4',
          category: 'Hémodyn',
          label: 'Si choc / bradycardie persistante : adrénaline IVSE faible dose (ne pas s’acharner sur des bolus répétés d’atropine !)',
          required: true,
        },
        {
          id: 'br-c5',
          category: 'Stop',
          label: 'Suspendre bloqueurs nodaux, IEC/ARA2, spironolactone, AINS et rechercher le facteur déclenchant (déshydratation, sepsis, diarrhée)',
          required: true,
        },
      ],
    },
    {
      id: 'br-2-physio',
      number: 2,
      title: 'Physiopathologie du cercle vicieux',
      subtitle: 'Un exemple pur de synergie pharmacodynamique',
      nodes: [
        {
          id: 'br-2-cycle',
          title: 'Pourquoi une hyperkaliémie modérée peut tuer sous βB / ICa',
          why: 'Un événement banal (gastro-entérite, déshydratation, AINS) déclenche une légère IRA et une petite hausse de K⁺. En présence d’un bloqueur du nœud AV (même à dose thérapeutique normale !), cette hyperK⁺ modérée potentialise le bloc nodal → bradycardie sévère → chute du débit rénal → aggravation de l’IRA → rétention de K⁺ ET accumulation des médicaments à élimination rénale (ex. aténolol, nadolol, sotalol).',
        },
      ],
    },
    {
      id: 'br-3-diff',
      number: 3,
      title: 'Diagnostic différentiel',
      subtitle: 'Ne pas confondre BRASH avec une intoxication pure ou une hyperK⁺ isolée',
      nodes: [
        {
          id: 'br-3-comp',
          title: 'BRASH vs Intoxication βB/ICa vs Hyperkaliémie isolée',
          details: [
            'Syndrome BRASH : patient âgé / IRC prenant des doses THÉRAPEUTIQUES, pas de notion d’ingestion massive, bradycardie sévère disproportionnée pour un K⁺ souvent entre 5,2 et 6,2 mmol/L, QRS souvent fins.',
            'Intoxication pure βB/ICa : prise massive volontaire ou erreur de dose, kaliémie souvent normale initialement.',
            'Hyperkaliémie isolée sévère : pas de bloqueur nodal requis, anomalies ECG classiques (T pointues, QRS larges) apparaissant typiquement à K⁺ plus élevé.',
          ],
        },
      ],
    },
    {
      id: 'br-4-tx',
      number: 4,
      title: 'Traitement coordonné — les 4 leviers simultanés',
      subtitle: 'Casser la boucle à tous les niveaux en même temps',
      tone: 'action',
      nodes: [
        {
          id: 'br-4-levers',
          title: 'Action synchrone',
          details: [
            '1. Calcium IV : stabilise immédiatement la conduction AV (gluconate de calcium 10 % 1–2 g IVL, répétable).',
            '2. Shift potassium : insuline 5 UI + glucose (prudence hypoglycémie en IRA !) + salbutamol 10–20 mg nébulisé ± bicarbonate si acidose.',
            '3. Soutien chronotrope & PA : adrénaline IVSE faible dose (effet parfait : augmente FC, augmente PA ET fait entrer le K⁺ dans les cellules via β2 !) ou isoprénaline si PA conservée. L’atropine échoue dans la majorité des cas.',
            '4. Volémie & élimination : cristalloïde équilibré prudent si déshydratation + furosémide si congestion/diurèse conservée ; dialyse si anurie ou choc réfractaire.',
          ],
          linkToId: 'sheet-hyperkalemia',
        },
      ],
    },
    {
      id: 'br-5-myths',
      number: 5,
      title: 'Pièges classiques & mythes déboulonnés',
      subtitle: 'Les 5 erreurs qui retardent la sortie du cercle vicieux',
      nodes: [
        {
          id: 'br-5-m1',
          title: '« Suivre l’algorithme bradycardie standard : atropine puis sonde d’entraînement »',
          severity: 'warning',
          summary: 'Faux : beaucoup de BRASH se résolvent sans pacing dès qu’on associe calcium IV + shift K⁺ + adrénaline IVSE.',
        },
        {
          id: 'br-5-m2',
          title: '« Exclure BRASH parce que la kaliémie n’est qu’à 5,4 mmol/L »',
          severity: 'critical',
          summary: 'Faux : la synergie avec un bloqueur nodal rend déjà 5,3–5,8 mmol/L hautement toxique sur le nœud AV.',
        },
        {
          id: 'br-5-m3',
          title: '« Suspecter uniquement un surdosage volontaire en β-bloquant »',
          severity: 'warning',
          summary: 'Faux : un patient observant avec une déshydratation aiguë développe un BRASH à doses habituelles.',
        },
        {
          id: 'br-5-m4',
          title: '« Remplir agressivement un patient BRASH déjà congestif »',
          severity: 'warning',
          summary: 'Faux : évaluer la volémie à l’échoscopie (ETT/poumons) avant chaque bolus.',
        },
        {
          id: 'br-5-m5',
          title: '« Reprendre trop vite le β-bloquant / IEC dès le retour en rythme sinusal »',
          severity: 'warning',
          summary: 'Faux : attendre la stabilisation rénale et réévaluer toute l’ordonnance (risque majeur de récidive !).',
        },
      ],
    },
    {
      id: 'br-6-ped',
      number: 6,
      title: 'Variantes pédiatriques',
      subtitle: 'Rare chez l’enfant — rechercher cardiopathie ou intoxication',
      tone: 'pediatric',
      population: 'pediatric',
      nodes: [
        {
          id: 'br-6-p1',
          title: 'Particularité pédiatrique',
          details: ['Le BRASH vrai est exceptionnel en pédiatrie ; devant une bradycardie + IRA + hyperK⁺ chez l’enfant, penser en priorité à une intoxication accidentelle aux antiarythmiques/βB/ICa ou à une cardiopathie congénitale traitée.'],
        },
      ],
    },
  ],
  sources: [
    {
      title: 'BRASH Syndrome: Bradycardia, Renal Failure, AV Blockade, Shock, and Hyperkalemia',
      organizationOrJournal: 'Journal of Emergency Medicine (Farkas JD et al.)',
      publicationYear: 2020,
      evidenceType: 'revue',
    },
    {
      title: 'The Internet Book of Critical Care (IBCC) — BRASH Syndrome (référence pédagogique)',
      organizationOrJournal: 'EMCrit (Farkas J)',
      publicationYear: 2024,
      evidenceType: 'revue',
    },
  ],
  lastVerifiedAt: '2026-12-29',
};

export const IBCC_SHEETS_PART3: SheetBrick[] = [
  SHEET_HYPONATREMIA,
  SHEET_HYPERNATREMIA,
  SHEET_HYPERKALEMIA,
  SHEET_HYPOKALEMIA,
  SHEET_BRASH,
];
