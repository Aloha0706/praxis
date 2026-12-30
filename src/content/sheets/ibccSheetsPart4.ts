import type { SheetBrick } from '../../core/types/knowledge';

/**
 * Fiches profondes IBCC — Lot 2 Électrolytes :
 * - Hypocalcémie (`sheet-hypocalcemia`)
 * - Hypercalcémie (`sheet-hypercalcemia`)
 * - Hypo- & Hypermagnésémie (`sheet-magnesium`)
 *
 * Contenu original de synthèse en français adapté à la pratique française.
 * Marqué `isDemoPhase0: true` jusqu'à validation clinique humaine finale.
 */

export const SHEET_HYPOCALCEMIA: SheetBrick = {
  id: 'sheet-hypocalcemia',
  type: 'point-d-appel',
  module: 'points-d-appel',
  title: 'Hypocalcémie (Ca²⁺ ionisé)',
  shortTitle: 'Hypocalcémie',
  subtitle:
    'Ca²⁺ ionisé vs corrigé (effet du pH), QTc long, urgence (tétanie, laryngospasme, transfusion massive), Mg²⁺ obligatoire & incompatibilités IV',
  keywords: [
    'hypocalcemie',
    'calcium',
    'ca2+',
    'ionise',
    'tetanie',
    'trousseau',
    'chvostek',
    'laryngospasme',
    'qtc',
    'citrate',
    'transfusion massive',
    'gluconate calcium',
    'hypomagnesemie',
    'ibcc',
  ],
  specialties: ['endocrino', 'nephro', 'rea-anesth'],
  contexts: ['urgences', 'ambulatoire', 'rea-bloc'],
  population: 'both',
  isDemoPhase0: true,
  summaryBanner:
    'Toujours confirmer par le Ca²⁺ ionisé (gazométrie héparinée) en réanimation ou en cas d’hypoalbuminémie / alcalose. Si tétanie, laryngospasme, convulsions, QTc très long ou Ca²⁺ ionisé < 0,9 mmol/L : Gluconate de calcium 10 % 1–2 g IVL + correction systématique du Mg²⁺.',
  quickToolIds: ['calc-ca-corrected', 'calc-qtc'],
  blocks: [
    {
      id: 'hca-1-h0',
      number: 1,
      title: 'Check-list immédiate',
      subtitle: 'Confirmer la vraie hypocalcémie et protéger le rythme/les voies aériennes',
      tone: 'danger',
      checklist: [
        {
          id: 'hca-c1',
          category: 'ECG',
          label: 'ECG 12 dérivations + mesure QTc + scope continu si hypocalcémie sévère ou symptomatique',
          required: true,
        },
        {
          id: 'hca-c2',
          category: 'Ca²⁺ i',
          label: 'Doser le Ca²⁺ ionisé sur gazométrie héparinée (seule mesure fiable en réa, acidose/alcalose ou hypoalbuminémie !)',
          required: true,
        },
        {
          id: 'hca-c3',
          category: 'Traitement',
          label: 'Si symptômes sévères (tétanie, laryngospasme, convulsion, choc) ou Ca²⁺ ionisé < 0,9 mmol/L : Gluconate de Ca²⁺ 10 % 1–2 g IVL sur 10–20 min',
          required: true,
        },
        {
          id: 'hca-c4',
          category: 'Bilan',
          label: 'Prélever Mg²⁺, phosphate, créatinine, PTH et vitamine D (25-OH-D) pour le diagnostic étiologique',
          required: true,
        },
      ],
    },
    {
      id: 'hca-2-physio',
      number: 2,
      title: 'Physiopathologie : Ca²⁺ ionisé, albumine & effet du pH',
      subtitle: 'Pourquoi une alcalose aiguë déclenche instantanément des paresthésies',
      nodes: [
        {
          id: 'hca-2-ph',
          title: 'Liaison aux protéines & bascule pH-dépendante',
          why: 'Environ 40 % du calcium plasmatique est lié à l’albumine (inactif). Une hypoalbuminémie abaisse le Ca²⁺ total sans abaisser le Ca²⁺ ionisé actif. De plus, l’alcalose aiguë (ex. hyperventilation) libère des charges négatives sur l’albumine qui captent le Ca²⁺ libre → chute brutale du Ca²⁺ ionisé (fourmillements, spasme carpopédal) malgré une calcémie totale normale !',
          invokeToolIds: ['calc-ca-corrected'],
        },
      ],
    },
    {
      id: 'hca-3-clinic',
      number: 3,
      title: 'Clinique & signes ECG',
      subtitle: 'Hyperexcitabilité neuromusculaire et risque rythmique',
      nodes: [
        {
          id: 'hca-3-signs',
          title: 'Du signe subtil au laryngospasme',
          severity: 'critical',
          details: [
            'Neuromusculaire : paresthésies péribuccales/doigts, crampes, tétanie, signes de Trousseau et Chvostek, laryngospasme, bronchospasme, convulsions.',
            'Cardiovasculaire : allongement du QTc (segment ST prolongé) → torsades de pointes ; hypotension réfractaire et insuffisance cardiaque systolique réversible.',
          ],
          invokeToolIds: ['calc-qtc'],
        },
      ],
    },
    {
      id: 'hca-4-causes',
      number: 4,
      title: 'Étiologies majeures à rechercher',
      subtitle: 'Penser au citrate en transfusion massive et au magnésium',
      nodes: [
        {
          id: 'hca-4-list',
          title: 'Principales causes en urgence et réanimation',
          details: [
            'Post-chirurgical : thyroïdectomie / parathyroïdectomie récente (hypoparathyroïdie aiguë ou « hungry bone »).',
            'Transfusion massive : chélation rapide par le citrate des culots/PFC (majorée si insuffisance hépatique).',
            'Hypomagnésémie : bloque à la fois la sécrétion ET l’action périphérique de la PTH → hypocalcémie réfractaire tant que Mg²⁺ n’est pas corrigé !',
            'Chélation / précipitation : pancréatite aiguë, syndrome de lyse tumorale / rhabdomyolyse (hyperphosphatémie), bisphosphonates/dénosumab.',
            'Chroniques : carence sévère en vitamine D, IRC (défaut de 1α-hydroxylation).',
          ],
          linkToId: 'interp-transfusion',
        },
      ],
    },
    {
      id: 'hca-5-tx',
      number: 5,
      title: 'Traitement IV & règles de sécurité',
      subtitle: 'Incompatibilités physiques à ne jamais oublier',
      tone: 'action',
      nodes: [
        {
          id: 'hca-5-iv',
          title: 'Gluconate vs Chlorure de calcium & Mg²⁺ associé',
          details: [
            'Gluconate de calcium 10 % (1 g = 10 mL, préférable sur VVP) : 1 à 2 g IVL sur 10–20 min, puis IVSE si hypocalcémie profonde ou récidivante.',
            'Chlorure de calcium 10 % (3× plus de Ca²⁺ élémentaire) : réservé à la VVC ou au choc / ACR (nécrose cutanée grave si extravasation).',
            'Toujours associer MgSO₄ si hypomagnésémie présente ou suspectée.',
            'SÉCURITÉ : NE JAMAIS passer du calcium sur la même voie que du bicarbonate de sodium ou du phosphate (précipitation immédiate !).',
            'Prudence en cas d’hyperphosphatémie sévère (syndrome de lyse) : réserver le calcium IV aux formes symptomatiques ou menaçantes (risque de calcifications tissulaires).',
          ],
        },
      ],
    },
    {
      id: 'hca-6-myths',
      number: 6,
      title: 'Pièges classiques & mythes déboulonnés',
      subtitle: 'Les 5 erreurs fréquentes sur la calcémie',
      nodes: [
        {
          id: 'hca-6-m1',
          title: '« Se fier aveuglément au Ca²⁺ corrigé en réanimation »',
          severity: 'warning',
          summary: 'Faux : la formule de Payne perd en fiabilité chez le patient critique → demander un Ca²⁺ ionisé !',
        },
        {
          id: 'hca-6-m2',
          title: '« Oublier le magnésium devant une hypocalcémie résistante »',
          severity: 'warning',
          summary: 'Faux : tant que le Mg²⁺ reste bas, la PTH reste bloquée.',
        },
        {
          id: 'hca-6-m3',
          title: '« Passer du chlorure de calcium sur une petite VVP de la main »',
          severity: 'critical',
          summary: 'Faux : risque de nécrose tissulaire sévère → gluconate de calcium sur VVP.',
        },
        {
          id: 'hca-6-m4',
          title: '« Injecter du calcium sur la même tubulure que du bicarbonate »',
          severity: 'warning',
          summary: 'Faux : précipitation immédiate dans la ligne.',
        },
        {
          id: 'hca-6-m5',
          title: '« Traiter agressivement une hypocalcémie asymptomatique en pleine lyse tumorale »',
          severity: 'warning',
          summary: 'Faux : risque de précipitation phosphocalcique dans les reins et les tissus.',
        },
      ],
    },
    {
      id: 'hca-7-ped',
      number: 7,
      title: 'Variantes pédiatriques',
      subtitle: 'Néonatologie & convulsions hypocalcémiques',
      tone: 'pediatric',
      population: 'pediatric',
      nodes: [
        {
          id: 'hca-7-p1',
          title: 'Repères pédiatriques',
          details: ['Gluconate de calcium 10 % : 0,5 mL/kg (50 mg/kg) IVL sous scope continu. Chez le nourrisson, penser à la carence materno-fœtale en vitamine D et au syndrome de DiGeorge (délétion 22q11).'],
        },
      ],
    },
  ],
  sources: [
    {
      title: 'Emergency Management of Hypocalcaemia',
      organizationOrJournal: 'Endocrine Connections / Society for Endocrinology',
      publicationYear: 2016,
      evidenceType: 'recommandation',
    },
    {
      title: 'The Internet Book of Critical Care (IBCC) — Hypocalcemia (référence pédagogique)',
      organizationOrJournal: 'EMCrit (Farkas J)',
      publicationYear: 2024,
      evidenceType: 'revue',
    },
  ],
  lastVerifiedAt: '2026-12-29',
};

export const SHEET_HYPERCALCEMIA: SheetBrick = {
  id: 'sheet-hypercalcemia',
  type: 'point-d-appel',
  module: 'points-d-appel',
  title: 'Hypercalcémie (PTH)',
  shortTitle: 'Hypercalcémie',
  subtitle:
    'QT court, cercle vicieux déshydratation/AVP-R, orientation par la PTH, réhydratation IV + calcitonine + bisphosphonate/dénosumab (sans furosémide systématique)',
  keywords: [
    'hypercalcemie',
    'calcium',
    'ca2+',
    'pth',
    'hyperparathyroidie',
    'myelome',
    'pthrp',
    'calcitonine',
    'zoledronique',
    'bisphosphonate',
    'denosumab',
    'qt court',
    'avp-r',
    'ibcc',
  ],
  specialties: ['endocrino', 'nephro', 'hemato'],
  contexts: ['urgences', 'ambulatoire', 'rea-bloc'],
  population: 'both',
  isDemoPhase0: true,
  summaryBanner:
    'Toute hypercalcémie symptomatique ou sévère (> 3,0–3,5 mmol/L) impose : ECG (QT court), prélever la PTH AVANT traitement spécifique, réhydratation IV isotonique généreuse (1re ligne absolue !), puis calcitonine (pont rapide) + bisphosphonate IV / dénosumab. Pas de furosémide systématique hors surcharge !',
  quickToolIds: ['calc-ca-corrected', 'calc-ckd-epi'],
  blocks: [
    {
      id: 'hpca-1-h0',
      number: 1,
      title: 'Check-list immédiate',
      subtitle: 'Réhydrater fort et sécuriser le diagnostic avant que le calcium ne chute',
      tone: 'danger',
      checklist: [
        {
          id: 'hpca-c1',
          category: 'Confirmer',
          label: 'Vérifier Ca²⁺ ionisé ou corrigé (albuminémie) + ECG 12 dérivations (QT court, bradycardie/BAV)',
          required: true,
        },
        {
          id: 'hpca-c2',
          category: 'PTH',
          label: 'Prélever la PTH intacte (et créat, phosphate, 25-OH-D, EPP si doute) AVANT tout traitement hypocalcémiant',
          required: true,
        },
        {
          id: 'hpca-c3',
          category: 'Volume',
          label: 'Débuter la réhydratation IV isotonique (200–300 mL/h adaptée à la tolérance cardiaque et à la diurèse)',
          required: true,
        },
        {
          id: 'hpca-c4',
          category: 'Stop',
          label: 'Arrêter calcium, vitamine D, thiazidiques, lithium si possible, immobilisation excessive',
          required: true,
        },
      ],
    },
    {
      id: 'hpca-2-physio',
      number: 2,
      title: 'Physiopathologie : le cercle vicieux déshydratation / AVP-R',
      subtitle: 'Pourquoi la réhydratation est toujours le geste n°1',
      nodes: [
        {
          id: 'hpca-2-avpr',
          title: 'Hypercalcémie → diabète insipide néphrogénique → IRA → hypercalcémie majorée',
          why: 'L’excès de calcium bloque les récepteurs V2/aquaporines rénales (AVP-R néphrogénique) et provoque une vasoconstriction artériolaire. Le patient se déshydrate massivement, perd sa filtration glomérulaire et ne peut plus excréter son calcium.',
          details: ['Clinique classique : polyurie/soif, constipation/nausées/pancréatite aiguë, douleurs osseuses/lithiases, asthénie/confusion/coma.'],
          linkToId: 'sheet-hypernatremia',
        },
      ],
    },
    {
      id: 'hpca-3-pth',
      number: 3,
      title: 'Orientation étiologique par la PTH',
      subtitle: 'Le pivot diagnostique unique',
      nodes: [
        {
          id: 'hpca-3-high',
          title: 'PTH élevée ou « inappropriément normale »',
          summary: 'Hyperparathyroïdie primaire (cause n°1 en ambulatoire), lithium, hypercalcémie hypocalciurique familiale (FHH).',
        },
        {
          id: 'hpca-3-low',
          title: 'PTH effondrée (indépendante de la PTH)',
          severity: 'warning',
          summary: 'Néoplasie en priorité (sécrétion PTHrP : poumon/rein/ORL ; ostéolyse : myélome, sein) · granulomatose (sarcoïdose, lymphome via 1,25-OH-D) · intoxication vitamine D · thyrotoxicose · immobilisation.',
        },
      ],
    },
    {
      id: 'hpca-4-tx',
      number: 4,
      title: 'Stratégie thérapeutique en cascade',
      subtitle: 'Rapidité de la calcitonine + durabilité des antirésorptifs',
      tone: 'action',
      nodes: [
        {
          id: 'hpca-4-steps',
          title: 'Les 5 leviers gradués',
          details: [
            '1. Réhydratation IV isotonique : 200–300 mL/h (viser diurèse ~100–150 mL/h si tolérance cardiaque ok).',
            '2. Calcitonine (4 UI/kg SC/IM toutes les 12 h) : agit en 4–6 h (pont immédiat !) mais tachyphylaxie en 48 h.',
            '3. Bisphosphonate IV (acide zolédronique 4 mg IVL sur 15–30 min, adapter au DFG) — délai d’action 2–4 jours mais durable. Alternative si IRC sévère ou réfractaire : Dénosumab (surveiller le risque d’hypocalcémie prolongée !).',
            '4. Corticoïdes : très efficaces si origine médiée par la 1,25-OH-D (sarcoïdose, lymphome, myélome, intoxication vitamine D).',
            '5. Épuration extrarénale (dialyse) : urgence extrême si hypercalcémie menaçante (> 4,0–4,5 mmol/L), troubles neuro graves ou anurie.',
          ],
          invokeToolIds: ['calc-ckd-epi'],
        },
      ],
    },
    {
      id: 'hpca-5-myths',
      number: 5,
      title: 'Pièges classiques & mythes déboulonnés',
      subtitle: 'Les 5 réflexes obsolètes à abandonner',
      nodes: [
        {
          id: 'hpca-5-m1',
          title: '« Prescrire du furosémide IV systématiquement pour éliminer le calcium »',
          severity: 'warning',
          summary: 'Faux : ces patients sont presque toujours hypovolémiques ! Le furosémide aggrave l’IRA et l’hypercalcémie ; il est réservé uniquement à la surcharge volémique prouvée.',
        },
        {
          id: 'hpca-5-m2',
          title: '« La calcitonine seule suffit à contrôler l’hypercalcémie »',
          severity: 'warning',
          summary: 'Faux : épuisement d’effet en 48 h → toujours l’associer à un traitement de fond (bisphosphonate/dénosumab/corticoïdes).',
        },
        {
          id: 'hpca-5-m3',
          title: '« Donner des corticoïdes à toutes les hypercalcémies néoplasiques »',
          severity: 'warning',
          summary: 'Faux : surtout efficaces dans les lymphomes, myélomes, granulomatoses et intoxications à la vitamine D.',
        },
        {
          id: 'hpca-5-m4',
          title: '« Attendre plusieurs jours pour réhydrater »',
          severity: 'warning',
          summary: 'Faux : la réhydratation IV reste le pilier le plus immédiat et rentable.',
        },
        {
          id: 'hpca-5-m5',
          title: '« Oublier que le bisphosphonate peut déclencher une hypocalcémie tardive »',
          severity: 'warning',
          summary: 'Faux : vérifier la 25-OH-D et surveiller le Ca²⁺ et la fonction rénale dans les jours suivants.',
        },
      ],
    },
    {
      id: 'hpca-6-ped',
      number: 6,
      title: 'Variantes pédiatriques',
      subtitle: 'Rare chez l’enfant — écarter intoxication vitamine D & néoplasie',
      tone: 'pediatric',
      population: 'pediatric',
      nodes: [
        {
          id: 'hpca-6-p1',
          title: 'Repères pédiatriques',
          details: ['Enfant : penser à un surdosage en vitamine D, une immobilisation prolongée, un syndrome de Williams ou une hémopathie. Réhydratation IV prudente et avis endocrino/néphropédiatre immédiat.'],
        },
      ],
    },
  ],
  sources: [
    {
      title: 'Treatment of Hypercalcemia of Malignancy in Adults: An Endocrine Society Clinical Practice Guideline',
      organizationOrJournal: 'Journal of Clinical Endocrinology & Metabolism (El-Hajj Fuleihan G et al.)',
      publicationYear: 2023,
      evidenceType: 'recommandation',
    },
    {
      title: 'The Internet Book of Critical Care (IBCC) — Hypercalcemia (référence pédagogique)',
      organizationOrJournal: 'EMCrit (Farkas J)',
      publicationYear: 2024,
      evidenceType: 'revue',
    },
  ],
  lastVerifiedAt: '2026-12-29',
};

export const SHEET_MAGNESIUM: SheetBrick = {
  id: 'sheet-magnesium',
  type: 'point-d-appel',
  module: 'points-d-appel',
  title: 'Hypo- & Hypermagnésémie',
  shortTitle: 'Magnésium (Hypo / Hyper)',
  subtitle:
    'HypoMg²⁺ (IPP, alcool, ROMK → hypoK⁺/hypoCa²⁺ réfractaires, recharge lente MgSO₄) & HyperMg²⁺ (iatrogène, abolition des ROT, antagoniste Ca²⁺ IV)',
  keywords: [
    'magnesium',
    'hypomagnesemie',
    'hypermagnesemie',
    'mgso4',
    'sulfate magnesium',
    'rot',
    'reflexes',
    'ipp',
    'romk',
    'torsade',
    'preeclampsie',
    'ibcc',
  ],
  specialties: ['nephro', 'cardio', 'rea-anesth'],
  contexts: ['urgences', 'ambulatoire', 'rea-bloc'],
  population: 'both',
  isDemoPhase0: true,
  summaryBanner:
    'Le Mg²⁺ est le verrou silencieux du K⁺ et du Ca²⁺ : une hypomagnésémie entretient hypoK⁺ et hypoCa²⁺ réfractaires. À l’inverse, l’hypermagnésémie est quasi toujours iatrogène (MgSO₄ obstétrique, laxatifs chez IRC) : le 1er signe d’alarme est l’abolition des ROT et l’antidote immédiat est le gluconate de calcium IV.',
  quickToolIds: ['calc-qtc', 'calc-ckd-epi'],
  blocks: [
    {
      id: 'mg-1-h0',
      number: 1,
      title: 'Check-list immédiate',
      subtitle: 'Repérer la gravité aux deux extrêmes',
      tone: 'danger',
      checklist: [
        {
          id: 'mg-c1',
          category: 'HypoMg²⁺',
          label: 'ECG + QTc + doser K⁺ et Ca²⁺ conjointement · MgSO₄ 2 g IVL si torsades, arythmie ou hypokaliémie sévère',
          required: true,
        },
        {
          id: 'mg-c2',
          category: 'HyperMg²⁺',
          label: 'Tester immédiatement les ROT (abolition = 1er signe de toxicité !), vérifier FR, SpO₂, PA, ECG (PR/QRS/BAV)',
          required: true,
        },
        {
          id: 'mg-c3',
          category: 'Stop',
          label: 'Si hyperMg²⁺ : arrêter tout MgSO₄ / antiacide / laxatif magnésien · Gluconate de Ca²⁺ 10 % 1–2 g IVL si détresse / BAV / apnée',
          required: true,
        },
      ],
    },
    {
      id: 'mg-2-hypo',
      number: 2,
      title: 'Hypomagnésémie (< 0,70 mmol/L)',
      subtitle: 'Fréquente en réa, souvent méconnue — verrou ROMK et PTH',
      nodes: [
        {
          id: 'mg-2-causes',
          title: 'Causes classiques à traquer',
          details: [
            'Digestives / apports : alcoolisme chronique, diarrhée chronique, dénutrition, syndrome de renutrition, IPP au long cours (malabsorption TRPM6/7 !).',
            'Rénales : diurétiques de l’anse/thiazides, aminosides, cisplatine, amphotéricine B, tacrolimus, hypercalcémie.',
          ],
        },
        {
          id: 'mg-2-tx',
          title: 'Recharge intelligente (éviter la fuite rénale du bolus)',
          why: 'Le magnésium perfusé trop rapidement crée un pic plasmatique qui sature la réabsorption rénale : ~50 % part directement dans les urines !',
          details: [
            'Urgence rythmique / torsades de pointes : MgSO₄ 2 g IVL sur 10–15 min.',
            'Déficit chronique / recharge non urgente : 2 à 4 g IV perfusés lentement sur plusieurs heures (meilleure rétention cellulaire), puis relais PO si toléré (attention aux diarrhées osmotiques).',
            'Réduire la dose en cas d’insuffisance rénale sévère (contrôle régulier).',
          ],
          linkToId: 'sheet-hypokalemia',
        },
      ],
    },
    {
      id: 'mg-3-hyper',
      number: 3,
      title: 'Hypermagnésémie (> 1,05 mmol/L)',
      subtitle: 'Quasi exclusivement iatrogène chez l’insuffisant rénal ou en obstétrique',
      nodes: [
        {
          id: 'mg-3-signs',
          title: 'Corrélation clinique dose-dépendante',
          severity: 'critical',
          details: [
            '1,5–2,5 mmol/L : nausées, bouffées de chaleur, somnolence légère.',
            '2,5–4,0 mmol/L : ABOLITION DES RÉFLEXES OSTÉOTENDINEUX (ROT), faiblesse musculaire, hypotension.',
            '> 4,0–5,0 mmol/L : détresse respiratoire / apnée, BAV complet, bradycardie sévère, arrêt cardiaque.',
          ],
        },
        {
          id: 'mg-3-tx',
          title: 'Traitement d’urgence',
          details: [
            '1. Stopper immédiatement toute source de magnésium (MgSO₄ obstétrique, laxatifs/antiacides type magnésie).',
            '2. Gluconate de calcium 10 % 1–2 g IVL : antagoniste physiologique immédiat du Mg²⁺ sur la plaque motrice et le cœur.',
            '3. Élimination : hydratation IV + furosémide si fonction rénale conservée ; épuration extrarénale (dialyse) si IRA sévère ou anurie.',
          ],
          linkToId: 'sheet-cardio-obstetrics',
        },
      ],
    },
    {
      id: 'mg-4-myths',
      number: 4,
      title: 'Pièges classiques & mythes déboulonnés',
      subtitle: 'Les 4 erreurs les plus fréquentes sur le magnésium',
      nodes: [
        {
          id: 'mg-4-m1',
          title: '« Une magnésémie normale exclut un déficit tissulaire en Mg²⁺ »',
          severity: 'warning',
          summary: 'Faux : < 1 % du Mg²⁺ est extracellulaire ; un déficit intracellulaire important peut coexister avec un taux sérique limite.',
        },
        {
          id: 'mg-4-m2',
          title: '« Oublier les IPP comme cause d’hypomagnésémie sévère »',
          severity: 'warning',
          summary: 'Faux : cause très fréquente et réversible d’hypoMg²⁺ chronique résistante à la supplémentation orale.',
        },
        {
          id: 'mg-4-m3',
          title: '« Passer 4 g de MgSO₄ en 10 min pour recharger plus vite »',
          severity: 'warning',
          summary: 'Faux : la moitié part dans les urines et le bolus rapide provoque hypotension/bouffées de chaleur.',
        },
        {
          id: 'mg-4-m4',
          title: '« Donner un laxatif magnésien sans regarder la créatinine »',
          severity: 'critical',
          summary: 'Faux : risque d’hypermagnésémie sévère/fatale chez l’insuffisant rénal chronique !',
        },
      ],
    },
    {
      id: 'mg-5-ped',
      number: 5,
      title: 'Variantes pédiatriques',
      subtitle: 'Asthme aigu grave & torsades pédiatriques',
      tone: 'pediatric',
      population: 'pediatric',
      nodes: [
        {
          id: 'mg-5-p1',
          title: 'Repères pédiatriques',
          details: ['MgSO₄ IV (asthme sévère / torsades / hypoMg²⁺ grave) : 25–50 mg/kg IVL sur 15–30 min (max 2 g). Surveillance PA, FR et ROT si perfusions répétées.'],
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
      title: 'The Internet Book of Critical Care (IBCC) — Magnesium (référence pédagogique)',
      organizationOrJournal: 'EMCrit (Farkas J)',
      publicationYear: 2024,
      evidenceType: 'revue',
    },
  ],
  lastVerifiedAt: '2026-12-29',
};

export const SHEET_PHOSPHATE: SheetBrick = {
  id: 'sheet-phosphate',
  type: 'point-d-appel',
  module: 'points-d-appel',
  title: 'Hypo- & Hyperphosphatémie',
  shortTitle: 'Phosphate (Hypo / Hyper)',
  subtitle:
    'HypoPO₄³⁻ (syndrome de renutrition, échec de sevrage ventilatoire, ACD, recharge IV prudente) & HyperPO₄³⁻ (lyse tumorale, rhabdomyolyse, IRC, précipitation Ca²⁺)',
  keywords: [
    'phosphate',
    'phosphore',
    'phosphatemie',
    'hypophosphatemie',
    'hyperphosphatemie',
    'renutrition',
    'sevrage ventilatoire',
    'lyse tumorale',
    'rhabdomyolyse',
    'atp',
    'ibcc',
  ],
  specialties: ['nephro', 'rea-anesth', 'endocrino'],
  contexts: ['urgences', 'ambulatoire', 'rea-bloc'],
  population: 'both',
  isDemoPhase0: true,
  summaryBanner:
    'Le phosphate est le carburant de l’ATP : une hypophosphatémie profonde (< 0,32 mmol/L) bloque le diaphragme (échec de sevrage ventilatoire !), l’hémolyse et le choc. Une hyperphosphatémie aiguë (lyse tumorale / rhabdomyolyse) précipite avec le calcium → hypocalcémie et néphrocalcinose. Ne jamais passer PO₄³⁻ et Ca²⁺ sur la même ligne IV.',
  quickToolIds: ['calc-ca-corrected', 'calc-ckd-epi'],
  blocks: [
    {
      id: 'phos-1-h0',
      number: 1,
      title: 'Check-list immédiate',
      subtitle: 'Dépister les tableaux à risque et éviter l’incompatibilité IV',
      tone: 'danger',
      checklist: [
        {
          id: 'phos-c1',
          category: 'HypoPO₄³⁻',
          label: 'Rechercher terrain à risque : dénutrition/renutrition, alcoolisme, acidocétose diabétique sous insuline, sevrage ventilatoire difficile, alcalose respiratoire',
          required: true,
        },
        {
          id: 'phos-c2',
          category: 'HyperPO₄³⁻',
          label: 'Doser Ca²⁺ ionisé, K⁺, acide urique, LDH, CPK et créatinine si hyperphosphatémie aiguë (syndrome de lyse tumorale ou rhabdomyolyse !)',
          required: true,
        },
        {
          id: 'phos-c3',
          category: 'Sécurité IV',
          label: 'NE JAMAIS perfuser phosphate et calcium sur la même tubulure (précipitation phosphocalcique immédiate)',
          required: true,
        },
      ],
    },
    {
      id: 'phos-2-hypo',
      number: 2,
      title: 'Hypophosphatémie (< 0,80 mmol/L · sévère < 0,32 mmol/L)',
      subtitle: 'Déficit en ATP et en 2,3-DPG : retentissement diaphragmatique et cardiaque',
      nodes: [
        {
          id: 'phos-2-causes',
          title: 'Les 3 grands mécanismes',
          details: [
            'Transfert intracellulaire (souvent brutal) : syndrome de renutrition inappropriée, insulinothérapie (ACD), alcalose respiratoire sévère, « hungry bone », catécholamines.',
            'Défaut d’absorption : dénutrition, diarrhée chronique, chélateurs/antiacides (aluminium/magnésium), carence sévère en vitamine D.',
            'Fuite rénale : hyperparathyroïdie primaire, tubulopathie proximale (Fanconi), diurétiques, alcoolisme, perfusion IV de fer (carboxymaltose ferrique !).',
          ],
        },
        {
          id: 'phos-2-signs',
          title: 'Clinique grave (surtout < 0,32 mmol/L)',
          severity: 'critical',
          details: [
            'Respiratoire : faiblesse diaphragmatique aiguë → ÉCHEC DE SEVRAGE VENTILATOIRE / insuffisance respiratoire.',
            'Cardiaque : bas débit réversible, arythmies. Neuro : encéphalopathie, paresthésies, convulsions. Hémato : hémolyse, thrombopénie. Musculaire : rhabdomyolyse.',
          ],
        },
        {
          id: 'phos-2-tx',
          title: 'Recharge sécurisée (PO vs IVSE)',
          details: [
            'Légère à modérée (0,50–0,80) asymptomatique : voie orale privilégiée (aliments riches / suppléments PO).',
            'Sévère (< 0,32–0,50) ou symptomatique / réa : recharge IV lente (jamais en bolus !). Vérifier la kaliémie (phosphate dipotassique vs sodique) et le Ca²⁺ (chute du Ca²⁺ ionisé possible !).',
          ],
        },
      ],
    },
    {
      id: 'phos-3-hyper',
      number: 3,
      title: 'Hyperphosphatémie (> 1,45 mmol/L)',
      subtitle: 'Pensez en priorité à l’IRC et à la lyse cellulaire aiguë',
      nodes: [
        {
          id: 'phos-3-causes',
          title: 'Causes principales & urgence lyse',
          details: [
            'IRC / IRA (cause la plus fréquente : défaut d’excrétion rénale).',
            'Lyse cellulaire massive : syndrome de lyse tumorale (K⁺ ↑, urique ↑, Ca²⁺ ↓), rhabdomyolyse, hémolyse sévère, ischémie mésentérique.',
            'Autres : hypoparathyroïdie, intoxication vitamine D, lavements/laxatifs phosphatés chez l’IRC (néphropathie aiguë aux phosphates !).',
          ],
          linkToId: 'profile-phosphocalcic-lysis',
        },
        {
          id: 'phos-3-tx',
          title: 'Traitement & prudence calcium',
          details: [
            'Hyperphosphatémie aiguë : hydratation IV isotonique (si non anurique), contrôle des causes de lyse, épuration extrarénale (dialyse) si IRA sévère / anurie / menace vitale.',
            'Chronique (IRC) : restriction alimentaire + chélateurs digestifs du phosphate aux repas.',
            'Ne pas surcorriger une hypocalcémie asymptomatique en pleine hyperphosphatémie majeure (précipitation tissulaire et rénale !).',
          ],
          linkToId: 'sheet-hypocalcemia',
        },
      ],
    },
    {
      id: 'phos-4-myths',
      number: 4,
      title: 'Pièges classiques & mythes déboulonnés',
      subtitle: 'Les 4 erreurs les plus fréquentes',
      nodes: [
        {
          id: 'phos-4-m1',
          title: '« Oublier le phosphate devant un échec de sevrage ventilatoire »',
          severity: 'warning',
          summary: 'Faux : l’hypophosphatémie sévère est une cause classique et rapidement réversible de faiblesse diaphragmatique.',
        },
        {
          id: 'phos-4-m2',
          title: '« Renutrir un patient dénutri sévère sans surveiller PO₄³⁻, K⁺ et Mg²⁺ + thiamine »',
          severity: 'critical',
          summary: 'Faux : le syndrome de renutrition inappropriée provoque un effondrement mortel des 3 électrolytes.',
        },
        {
          id: 'phos-4-m3',
          title: '« Passer phosphate et calcium sur la même tubulure IV »',
          severity: 'warning',
          summary: 'Faux : précipitation cristalline immédiate.',
        },
        {
          id: 'phos-4-m4',
          title: '« Ignorer la perfusion récente de fer IV devant une hypophosphatémie persistante »',
          severity: 'warning',
          summary: 'Faux : le carboxymaltose ferrique augmente le FGF23 et induit une fuite rénale prolongée de phosphate.',
        },
      ],
    },
    {
      id: 'phos-5-ped',
      number: 5,
      title: 'Variantes pédiatriques',
      subtitle: 'Normes plus élevées chez l’enfant en croissance',
      tone: 'pediatric',
      population: 'pediatric',
      nodes: [
        {
          id: 'phos-5-p1',
          title: 'Repères pédiatriques',
          details: ['Les valeurs normales de phosphatémie sont physiologiquement PLUS ÉLEVÉES chez le nourrisson/enfant (croissance osseuse : jusqu’à 1,5–2,2 mmol/L chez le nourrisson). Ne jamais interpréter avec les bornes adultes !'],
        },
      ],
    },
  ],
  sources: [
    {
      title: 'KDIGO 2017 Clinical Practice Guideline Update for Chronic Kidney Disease–Mineral and Bone Disorder (CKD-MBD)',
      organizationOrJournal: 'Kidney International Supplements (KDIGO)',
      publicationYear: 2017,
      evidenceType: 'recommandation',
    },
    {
      title: 'The Internet Book of Critical Care (IBCC) — Phosphate (référence pédagogique)',
      organizationOrJournal: 'EMCrit (Farkas J)',
      publicationYear: 2024,
      evidenceType: 'revue',
    },
  ],
  lastVerifiedAt: '2026-12-29',
};

export const SHEET_RENAL_PHYSIOLOGY: SheetBrick = {
  id: 'sheet-renal-physiology',
  type: 'protocole',
  module: 'points-d-appel',
  title: 'Physiologie rénale appliquée (Garde & Réanimation)',
  shortTitle: 'Physiologie rénale',
  subtitle:
    'Pression de perfusion (PAM − PVC), « triple whammy », néphron segment par segment & sites des diurétiques, ionogramme/trou anionique urinaire & ATR 1/2/4',
  keywords: [
    'physiologie renale',
    'nephron',
    'pam pvc',
    'autoregulation',
    'triple whammy',
    'diuretique',
    'trou anionique urinaire',
    'tau',
    'atr',
    'acidose tubulaire',
    'fanconi',
    'bartter',
    'gitelman',
    'fena',
    'feurea',
    'ibcc',
  ],
  specialties: ['nephro', 'rea-anesth'],
  contexts: ['urgences', 'ambulatoire', 'rea-bloc'],
  population: 'both',
  isDemoPhase0: true,
  summaryBanner:
    'Comprendre le rein au lit du patient = 4 piliers : (1) perfusion glomérulaire = PAM − PVC (pas seulement la PAM !), (2) équilibre artériole afférente (AINS !) / efférente (IEC/ARA2 !), (3) action segmentaire des diurétiques le long du néphron, et (4) lecture logique du ionogramme urinaire & du trou anionique urinaire.',
  quickToolIds: ['calc-ckd-epi', 'calc-feurea', 'calc-fena', 'calc-anion-gap'],
  blocks: [
    {
      id: 'rp-1-h0',
      number: 1,
      title: 'Check-list de néphroprotection au lit du malade',
      subtitle: 'Les 4 réflexes immédiats devant toute oligurie ou hausse de créatinine',
      tone: 'danger',
      checklist: [
        {
          id: 'rp-c1',
          category: 'Obstacle',
          label: 'Écarter systématiquement une cause post-rénale / obstructive (globe vésical, sonde urinaire bouchée, échographie rénale)',
          required: true,
        },
        {
          id: 'rp-c2',
          category: 'Perfusion',
          label: 'Évaluer la pression de perfusion rénale réelle (PAM − PVC) et la congestion veineuse (pas uniquement la volémie artérielle !)',
          required: true,
        },
        {
          id: 'rp-c3',
          category: 'Toxiques',
          label: 'Stopper immédiatement le « triple whammy » (AINS + IEC/ARA2 + diurétiques excessifs) et les néphrotoxiques (aminosides, vancomycine)',
          required: true,
        },
        {
          id: 'rp-c4',
          category: 'Urines',
          label: 'Adapter le test urinaire au contexte : FEUrée si patient sous diurétiques (la FENa est faussée !)',
          required: true,
        },
      ],
    },
    {
      id: 'rp-2-hemo',
      number: 2,
      title: 'Hémodynamique glomérulaire : PAM − PVC & « Triple Whammy »',
      subtitle: 'Pourquoi la congestion veineuse et l’association AINS + IEC tuent le DFG',
      nodes: [
        {
          id: 'rp-2-pp',
          title: 'Gradient de perfusion rénale = PAM − PVC',
          why: 'La filtration glomérulaire dépend de la différence entre pression d’entrée (PAM) et pression de sortie veineuse (PVC). En insuffisance cardiaque ou surcharge massive, une PVC élevée réduit autant le DFG qu’une hypotension !',
        },
        {
          id: 'rp-2-whammy',
          title: 'Artériole afférente vs efférente (« Triple Whammy »)',
          details: [
            'AINS : bloquent les prostaglandines → vasoconstriction de l’artériole AFFÉRENTE (ferment le robinet d’entrée).',
            'IEC / ARA2 : bloquent l’angiotensine II → vasodilatation de l’artériole EFFÉRENTE (ouvrent le drain de sortie).',
            'Diurétique : baisse le volume circulant efficace.',
            'La combinaison des 3 (« triple whammy ») effondre la pression intraglomérulaire et déclenche une IRA sévère !',
          ],
          linkToId: 'sheet-diuresis',
        },
      ],
    },
    {
      id: 'rp-3-nephron',
      number: 3,
      title: 'Le néphron segment par segment & sites des diurétiques',
      subtitle: 'La carte mentale pour retenir les effets ioniques de chaque classe',
      nodes: [
        {
          id: 'rp-3-seg',
          title: 'De proximal à distal',
          details: [
            'Tube contourné proximal (TCP) : réabsorbe ~65 % Na⁺/eau, HCO₃⁻, glucose, phosphate, acide urique. Cibles : ACÉTAZOLAMIDE (Diamox), iSGLT2. Dysfonction : syndrome de Fanconi.',
            'Anse de Henle (branche large ascendante) : pompe NKCC2 (~25 % Na⁺, + réabsorption Ca²⁺/Mg²⁺). Cible : FUROSÉMIDE / BUMÉTANIDE. Dysfonction génétique : syndrome de Bartter.',
            'Tube contourné distal (TCD) : pompe NCC (~5 % Na⁺, épargne Ca²⁺ !). Cible : THIAZIDES (hydrochlorothiazide). Dysfonction génétique : syndrome de Gitelman.',
            'Tube collecteur : réabsorption Na⁺ via ENaC + sécrétion K⁺ (ROMK) et H⁺ sous ALDOSTÉRONE ; réabsorption eau libre via aquaporines-2 sous ADH. Cibles : SPIRONOLACTONE, AMILORIDE, VAPTANS/DDAVP.',
          ],
        },
      ],
    },
    {
      id: 'rp-4-urine',
      number: 4,
      title: 'Lecture rapide du ionogramme urinaire & trou anionique urinaire (TAU)',
      subtitle: 'Ne jamais interpréter un chiffre urinaire hors contexte clinique',
      nodes: [
        {
          id: 'rp-4-fena',
          title: 'Pré-rénale vs NTA : FENa vs FEUrée',
          details: [
            'FENa < 1 % (pré-rénale) vs > 2 % (NTA) : FIABLE UNIQUEMENT SANS DIURÉTIQUES.',
            'FEUrée ≤ 35 % (pré-rénale) vs > 50 % (NTA) : reste interprétable SOUS DIURÉTIQUES.',
            'Rapport Na U / K U < 1 : traduit un hyperaldostéronisme secondaire (hypovolémie efficace).',
          ],
          invokeToolIds: ['calc-fena', 'calc-feurea'],
        },
        {
          id: 'rp-4-tau',
          title: 'Trou anionique urinaire (TAU = Na U + K U − Cl U)',
          details: [
            'Devant une acidose métabolique hyperchlorémique (à trou anionique plasmatique normal) :',
            'TAU NÉGATIF (Cl U élevé = excrétion de NH₄Cl adaptée) → perte digestive de bicarbonates (diarrhée).',
            'TAU POSITIF (défaut d’excrétion de NH₄⁺) → origine rénale : Acidose Tubulaire Rénale (ATR).',
          ],
          invokeToolIds: ['calc-anion-gap'],
        },
      ],
    },
    {
      id: 'rp-5-atr',
      number: 5,
      title: 'Acidoses tubulaires rénales (ATR types 1, 2 et 4)',
      subtitle: 'Mémorisation rapide par le K⁺ et le pH urinaire',
      nodes: [
        {
          id: 'rp-5-types',
          title: 'Comparatif pratique des 3 ATR',
          details: [
            'ATR type 1 (distale — défaut sécrétion H⁺) : K⁺ BAS, pH urinaire INAPPROPRIÉMENT > 5,5, risque de néphrolithiase / néphrocalcinose (Gougerot-Sjögren, lupus).',
            'ATR type 2 (proximale — fuite HCO₃⁻) : K⁺ BAS, pH urinaire variable (< 5,5 si acidose sévère), souvent intégrée à un Fanconi (myélome, ténofovir).',
            'ATR type 4 (hypoaldostéronisme / résistance) : K⁺ ÉLEVÉ ! Cause fréquente : diabète ancien, IRC, IEC/ARA2/spironolactone, triméthoprime, insuffisance surrénale.',
          ],
        },
      ],
    },
    {
      id: 'rp-6-myths',
      number: 6,
      title: 'Pièges classiques & mythes déboulonnés',
      subtitle: 'Les 4 raccourcis qui font rater une physiologie rénale',
      nodes: [
        {
          id: 'rp-6-m1',
          title: '« Utiliser CKD-EPI pour doser un médicament en pleine IRA instable »',
          severity: 'warning',
          summary: 'Faux : toutes les formules (CKD-EPI, Cockcroft) supposent un état d’équilibre de la créatinine.',
        },
        {
          id: 'rp-6-m2',
          title: '« Une créatinine normale = pas d’IRA »',
          severity: 'warning',
          summary: 'Faux : la créatinine met 24–48 h à monter ; la baisse de diurèse (< 0,5 mL/kg/h) précède souvent l’élévation biologique.',
        },
        {
          id: 'rp-6-m3',
          title: '« Interpréter une FENa élevée sous diurétiques comme une NTA »',
          severity: 'warning',
          summary: 'Faux : utiliser systématiquement la FEUrée sous diurétiques.',
        },
        {
          id: 'rp-6-m4',
          title: '« Oublier la congestion veineuse (PVC) dans la perfusion rénale »',
          severity: 'warning',
          summary: 'Faux : un rein congestif cesse de filtrer même si la PAM semble correcte.',
        },
      ],
    },
    {
      id: 'rp-7-ped',
      number: 7,
      title: 'Variantes pédiatriques',
      subtitle: 'Formule de Schwartz & maturation rénale du nourrisson',
      tone: 'pediatric',
      population: 'pediatric',
      nodes: [
        {
          id: 'rp-7-p1',
          title: 'Repères pédiatriques',
          details: ['Ne jamais utiliser CKD-EPI ni Cockcroft chez l’enfant : utiliser la formule de Schwartz (basée sur la taille). La créatinine normale du nourrisson est nettement plus basse (masse musculaire faible) !'],
        },
      ],
    },
  ],
  sources: [
    {
      title: 'KDIGO Clinical Practice Guideline for Acute Kidney Injury',
      organizationOrJournal: 'Kidney International Supplements (KDIGO)',
      publicationYear: 2012,
      evidenceType: 'recommandation',
    },
    {
      title: 'KDIGO 2024 Clinical Practice Guideline for the Evaluation and Management of Chronic Kidney Disease',
      organizationOrJournal: 'Kidney International (KDIGO)',
      publicationYear: 2024,
      evidenceType: 'recommandation',
    },
  ],
  lastVerifiedAt: '2026-12-29',
};

export const IBCC_SHEETS_PART4: SheetBrick[] = [
  SHEET_HYPOCALCEMIA,
  SHEET_HYPERCALCEMIA,
  SHEET_MAGNESIUM,
  SHEET_PHOSPHATE,
  SHEET_RENAL_PHYSIOLOGY,
];
