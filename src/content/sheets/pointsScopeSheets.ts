import type { SheetBrick } from '../../core/types/knowledge';

/**
 * Lot 3A — 6 fiches Points d'appel (Signes de scope & hémodynamique / infectio).
 * Règle stricte : zéro regroupement abusif (Tachycardie ≠ Palpitations,
 * Hypotension ≠ État de choc, Fièvre ≠ Sepsis).
 * Toutes en 10 blocs fractals, sources EBM datées, isDemoPhase0: true.
 */

export const SHEET_PALPITATIONS: SheetBrick = {
  id: 'sheet-palpitations',
  type: 'point-d-appel',
  module: 'points-d-appel',
  title: 'Palpitations',
  shortTitle: 'Palpitations',
  subtitle: 'Démarche symptomatique face à la perception anormale des battements cardiaques (distincte de la tachycardie au scope)',
  keywords: ['palpitations', 'extrasystole', 'esv', 'esa', 'fa', 'tsv', 'bouveret', 'rythme', 'coeur', 'flutter'],
  specialties: ['cardio', 'rea-anesth', 'general'],
  contexts: ['urgences', 'ambulatoire'],
  population: 'both',
  isDemoPhase0: true,
  summaryBanner:
    'Symptôme ≠ tachycardie objective : un patient peut avoir des palpitations à FC normale (ESV/baisse de tonus vagal). Chercher syncope/douleur thoracique, obtenir un ECG 12 dérivations per-critique dès que possible.',
  quickToolIds: ['calc-qtc', 'calc-cha2ds2-va'],
  blocks: [
    {
      id: 'palp-1',
      number: 1,
      title: 'Définir & confirmer',
      nodes: [
        {
          id: 'palp-1-def',
          title: 'Perception consciente, gênante ou anormale des battements cardiaques',
          summary: 'Peut traduire un trouble du rythme rapide, lent, irrégulier, ou un simple hyperdynamisme à FC normale.',
          details: [
            'Début et fin brutaux (« bouton on/off ») → oriente vers une tachycardie par réentrée (TSV / Bouveret).',
            'Rythme irrégulier en salves → oriente vers FA paroxystique, flutter variable ou extrasystoles fréquentes.',
            'Pause suivie d’un battement fort (« coup de bélier ») → typique d’extrasystole (ESV/ESA).',
          ],
        },
      ],
    },
    {
      id: 'palp-2',
      number: 2,
      title: 'Caractériser',
      nodes: [
        {
          id: 'palp-2-car',
          title: 'Recueillir les 5 caractéristiques clés',
          details: [
            'Circonstances : repos vs effort (effort = alerte cardiopathie / canalopathie / TV catécholergique).',
            'Mode de début et de fin : brutal vs progressif (sinusale).',
            'Durée, fréquence des épisodes, polyurie per/post-critique (ANP dans la TSV).',
            'Symptômes associés : dyspnée, oppression, lipothymie, sueurs.',
          ],
        },
      ],
    },
    {
      id: 'palp-3',
      number: 3,
      title: 'Gravité immédiate / Red flags',
      tone: 'danger',
      nodes: [
        {
          id: 'palp-3-rf',
          title: 'Critères imposant un avis urgent / scope immédiat',
          badge: 'Critique',
          severity: 'critical',
          details: [
            'Syncope ou pré-syncope contemporaine, douleur thoracique, dyspnée aiguë / OAP, hypotension.',
            'Cardiopathie structurelle connue (IC, IDM ancien, valvulopathie, cardiomyopathie).',
            'Antécédent familial de mort subite < 40–50 ans ou canalopathie connue (QT long, Brugada).',
            'Palpitations à l’effort ou à QRS larges documentés.',
          ],
        },
      ],
    },
    {
      id: 'palp-4',
      number: 4,
      title: 'Causes à ne pas rater',
      tone: 'danger',
      nodes: [
        {
          id: 'palp-4-cnm',
          title: 'Arythmies malignes & causes secondaires critiques',
          children: [
            {
              id: 'palp-4-card',
              title: 'Cardiaques / rythmiques',
              details: ['Tachycardie ventriculaire (TV), torsades de pointes (QTc long), FA rapide pré-excitée (WPW).'],
            },
            {
              id: 'palp-4-extra',
              title: 'Extracardiaques graves',
              details: ['Embolie pulmonaire, anémie/hémorragie occulte, hyperkaliémie/hypokaliémie, hypoxie, sepsis.'],
              linkToId: 'sheet-ep',
            },
          ],
        },
      ],
    },
    {
      id: 'palp-5',
      number: 5,
      title: 'Autres causes fréquentes',
      nodes: [
        {
          id: 'palp-5-freq',
          title: 'Causes bénignes ou fréquentes en ambulatoire / urgences',
          details: [
            'Extrasystoles atriales ou ventriculaires bénignes (fatigue, caféine, alcool, stress, manque de sommeil).',
            'TSV (Bouveret / réentrée intranodale), FA/flutter paroxystique.',
            'Hyperthyroïdie, fièvre, déshydratation, hypoglycémie, sympathomimétiques / β2-mimétiques.',
            'Tachycardie sinusale inappropriée ou anxiété / attaque de panique (diagnostic d’élimination !).',
          ],
        },
      ],
    },
    {
      id: 'palp-6',
      number: 6,
      title: 'Bilan & examens raisonnés',
      nodes: [
        {
          id: 'palp-6-ecg',
          title: 'ECG 12 dérivations systématique (même si asymptomatique au moment !)',
          summary: 'Chercher : onde delta (WPW), Brugada, QTc long, HVG, ondes epsilon (DAVD), séquelle d’infarctus.',
          invokeToolIds: ['calc-qtc'],
        },
        {
          id: 'palp-6-bio',
          title: 'Biologie ciblée selon contexte',
          details: [
            'Ionogramme (K⁺, Mg²⁺, Ca²⁺), NFS (anémie), TSH (hyperthyroïdie).',
            'Troponine / BNP uniquement si douleur thoracique, dyspnée ou suspicion d’insuffisance cardiaque.',
            'Holter ECG (24–72 h ou patch/enregistreur longue durée) si épisodes récidivants non captés.',
          ],
        },
      ],
    },
    {
      id: 'palp-7',
      number: 7,
      title: 'Prise en charge initiale',
      tone: 'action',
      nodes: [
        {
          id: 'palp-7-pec',
          title: 'Selon tolérance et tracé',
          details: [
            'Mal tolérée / choc → basculer sur conduite d’urgence rythmique (CEE synchronisé selon rythme).',
            'Si tachycardie objectivée : ouvrir la fiche dédiée Tachycardie.',
            'Si FA documentée : évaluer le risque thrombo-embolique (CHA₂DS₂-VA).',
          ],
          linkToId: 'sheet-tachycardie',
          invokeToolIds: ['calc-cha2ds2-va'],
        },
      ],
    },
    {
      id: 'palp-8',
      number: 8,
      title: 'Pièges & pearls',
      nodes: [
        {
          id: 'palp-8-p',
          title: 'Trois erreurs classiques',
          details: [
            'Étiqueter « anxiété » une jeune femme sans ECG 12 dérivations (TSV / Bouveret / hyperthyroïdie).',
            'Prescrire un bêtabloquant ou vérapamil sans avoir vérifié l’absence de pré-excitation (WPW) sur un tracé de repos.',
            'Oublier de demander une TSH et un ionogramme (K⁺/Mg²⁺) devant des palpitations récentes.',
          ],
        },
      ],
    },
    {
      id: 'palp-9',
      number: 9,
      title: 'Variantes pédiatriques',
      nodes: [
        {
          id: 'palp-9-ped',
          title: 'Particularités chez l’enfant et l’adolescent',
          details: [
            'La tachycardie supraventriculaire par réentrée (TSV) est le trouble du rythme symptomatique le plus fréquent.',
            'Palpitations à l’effort ou syncope = bilan cardiologique pédiatrique obligatoire (éliminer QT long, cardiomyopathie hypertrophique, TV catécholergique).',
          ],
        },
      ],
    },
    {
      id: 'palp-10',
      number: 10,
      title: 'Orientation & réévaluation',
      nodes: [
        {
          id: 'palp-10-or',
          title: 'Quand hospitaliser vs retour à domicile ?',
          details: [
            'Hospitalisation / scope : tout critère de gravité (bloc 3), arythmie soutenue, cardiopathie sous-jacente décompensée ou QTc ≥ 500 ms.',
            'Ambulatoire si asymptomatique, examen et ECG strictement normaux, sans red flag : consigne de revenir si malaise/douleur/dyspnée + suivi cardio/Holter.',
          ],
        },
      ],
    },
  ],
  sources: [
    {
      title: '2019 ESC Guidelines for the management of patients with supraventricular tachycardia',
      organizationOrJournal: 'European Heart Journal (ESC)',
      publicationYear: 2019,
      evidenceType: 'recommandation',
      pmidOrDoi: '10.1093/eurheartj/ehz467',
    },
    {
      title: '2024 ESC Guidelines for the management of atrial fibrillation',
      organizationOrJournal: 'European Heart Journal (ESC)',
      publicationYear: 2024,
      evidenceType: 'recommandation',
      pmidOrDoi: '10.1093/eurheartj/ehae176',
    },
  ],
  lastVerifiedAt: '2026-12-28',
};

export const SHEET_HYPOTENSION: SheetBrick = {
  id: 'sheet-hypotension',
  type: 'point-d-appel',
  module: 'points-d-appel',
  title: 'Hypotension artérielle',
  shortTitle: 'Hypotension',
  subtitle: 'Chiffre tensionnel bas isolé ou symptomatique — distinguer hypotension bien tolérée et choc débutant',
  keywords: ['hypotension', 'pa basse', 'tas', 'pam', 'orthostatisme', 'malaise', 'hypovolemie', 'vasoplegie'],
  specialties: ['cardio', 'rea-anesth', 'nephro'],
  contexts: ['urgences', 'rea-bloc', 'ambulatoire'],
  population: 'both',
  isDemoPhase0: true,
  summaryBanner:
    'Chiffre bas ≠ automatiquement état de choc ! Chercher immédiatement des signes d’hypoperfusion tissulaire (marbrures, TRC > 3 s, oligurie, confusion, lactates). Si présents → fiche État de choc.',
  quickToolIds: ['calc-qsofa'],
  blocks: [
    {
      id: 'hypo-1',
      number: 1,
      title: 'Définir & confirmer',
      nodes: [
        {
          id: 'hypo-1-def',
          title: 'Seuils usuels et vérification du brassard',
          summary: 'Adulte : PAS < 90 mmHg ou PAM < 65 mmHg, ou chute ≥ 40 mmHg par rapport à la PA habituelle.',
          details: [
            'Vérifier la taille du brassard, mesurer aux deux bras (asymétrie > 20 mmHg → dissection aortique !).',
            'Rechercher une hypotension orthostatique si contexte compatible (chute PAS ≥ 20 ou PAD ≥ 10 mmHg dans les 3 min après lever).',
          ],
        },
      ],
    },
    {
      id: 'hypo-2',
      number: 2,
      title: 'Caractériser',
      nodes: [
        {
          id: 'hypo-2-car',
          title: 'Hypotension bien tolérée vs avec hypoperfusion',
          details: [
            'Fréquence cardiaque : tachycardie réflexe vs bradycardie inappropriée (β-bloquant, BAV, choc neurogénique, hémopéritoine vagal).',
            'Pincement de la différentielle (ex. 85/70) → hypovolémie/obstructif vs diastolique effondrée (90/40) → vasoplégie.',
          ],
        },
      ],
    },
    {
      id: 'hypo-3',
      number: 3,
      title: 'Gravité immédiate / Red flags',
      tone: 'danger',
      nodes: [
        {
          id: 'hypo-3-choc',
          title: 'Signes d’hypoperfusion = ÉTAT DE CHOC jusqu’à preuve du contraire',
          badge: 'Critique',
          severity: 'critical',
          details: [
            'Marbrures cutanées (score de marbrures), extrémités froides, TRC > 3 secondes.',
            'Confusion / agitation / somnolence, oligurie (< 0,5 mL/kg/h), lactates > 2 mmol/L.',
          ],
          linkToId: 'sheet-etat-de-choc',
        },
      ],
    },
    {
      id: 'hypo-4',
      number: 4,
      title: 'Causes à ne pas rater',
      tone: 'danger',
      nodes: [
        {
          id: 'hypo-4-cnm',
          title: 'Urgences vitales pouvant débuter par une PA basse isolée',
          details: [
            'Hémorragie occulte (digestive haute, rupture anévrisme aorte abdominale, GEU rompue).',
            'Sepsis débutant, anaphylaxie, insuffisance surrénalienne aiguë.',
            'SCA inférieur/VD, tamponnade, EP massive, pneumothorax compressif, dissection aortique.',
          ],
        },
      ],
    },
    {
      id: 'hypo-5',
      number: 5,
      title: 'Autres causes fréquentes',
      nodes: [
        {
          id: 'hypo-5-freq',
          title: 'Causes courantes non choquantes',
          details: [
            'Iatrogénie : antihypertenseurs (IEC/ARA2, diurétiques, calcibloqueurs, α-bloquants), nitrés, psychotropes, opioïdes.',
            'Déshydratation extracellulaire (gastro-entérite, canicule, apports insuffisants).',
            'Malaise vasovagal, dysautonomie (diabète, Parkinson), hypotension constitutionnelle (sujet jeune sportif).',
          ],
        },
      ],
    },
    {
      id: 'hypo-6',
      number: 6,
      title: 'Bilan & examens raisonnés',
      nodes: [
        {
          id: 'hypo-6-bilan',
          title: 'Évaluation ciblée selon contexte',
          details: [
            'Constantes complètes (FC, SpO₂, FR, T°), glycémie capillaire, ECG 12 dérivations.',
            'Si non clairement bénigne : ionogramme, urée/créat, NFS, lactates / gazométrie veineuse ou artérielle.',
            'Test β-hCG systématique chez la femme en âge de procréer si douleur abdo-pelvienne ou malaise.',
          ],
          linkToId: 'interp-abg',
        },
      ],
    },
    {
      id: 'hypo-7',
      number: 7,
      title: 'Prise en charge initiale',
      tone: 'action',
      nodes: [
        {
          id: 'hypo-7-pec',
          title: 'Mesures immédiates',
          details: [
            'Décubitus dorsal ± lever passif des jambes (si pas d’OAP / dyspnée majeure).',
            'Poser une VVP et discuter un test de remplissage cristalloïde (250–500 mL) si hypovolémie suspectée.',
            'Suspendre temporairement les médicaments hypotenseurs et néphrotoxiques.',
          ],
        },
      ],
    },
    {
      id: 'hypo-8',
      number: 8,
      title: 'Pièges & pearls',
      nodes: [
        {
          id: 'hypo-8-p',
          title: 'Points de vigilance',
          details: [
            'Chez un hypertendu chronique, une PA à 105/60 mmHg peut déjà représenter une hypotension relative sévère !',
            'Une PA normale n’exclut JAMAIS un état de choc compensé (sujet jeune, enfant, β-bloquants).',
            'Ne pas oublier l’insuffisance surrénalienne aiguë (hyponatrémie + hyperkaliémie + hypotension résistante au remplissage).',
          ],
        },
      ],
    },
    {
      id: 'hypo-9',
      number: 9,
      title: 'Variantes pédiatriques',
      nodes: [
        {
          id: 'hypo-9-ped',
          title: 'L’hypotension est un signe TRÈS TARDIF chez l’enfant !',
          severity: 'critical',
          details: [
            'Formule de seuil minimal de PAS (> 1 an) : PAS < 70 + (2 × âge en années).',
            'Avant l’hypotension, l’enfant compense par la tachycardie et la vasoconstriction : agir dès TRC > 3 s ou marbrures.',
          ],
        },
      ],
    },
    {
      id: 'hypo-10',
      number: 10,
      title: 'Orientation & réévaluation',
      nodes: [
        {
          id: 'hypo-10-or',
          title: 'Réévaluation systématique',
          details: [
            'Si signes d’hypoperfusion ou absence de correction après remplissage prudent → basculer sur filière État de choc / réanimation.',
            'Si orthostatisme bénin iatrogène corrigé : ajustement thérapeutique et réévaluation clinique.',
          ],
        },
      ],
    },
  ],
  sources: [
    {
      title: 'Consensus on circulatory shock and hemodynamic monitoring (ESICM)',
      organizationOrJournal: 'Intensive Care Medicine (Cecconi M et al.)',
      publicationYear: 2014,
      evidenceType: 'recommandation',
      pmidOrDoi: '10.1007/s00134-014-3525-z',
    },
    {
      title: '2024 ESC Guidelines for the management of elevated blood pressure and hypertension',
      organizationOrJournal: 'European Heart Journal (ESC)',
      publicationYear: 2024,
      evidenceType: 'recommandation',
    },
  ],
  lastVerifiedAt: '2026-12-28',
};

export const SHEET_ETAT_DE_CHOC: SheetBrick = {
  id: 'sheet-etat-de-choc',
  type: 'point-d-appel',
  module: 'points-d-appel',
  title: 'État de choc',
  shortTitle: 'État de choc',
  subtitle: 'Défaillance circulatoire aiguë avec hypoperfusion tissulaire — classification en 4 mécanismes & réanimation immédiate',
  keywords: ['choc', 'etat de choc', 'hypovolemique', 'cardiogenique', 'distributif', 'obstructif', 'marbrures', 'lactates', 'noradrenaline'],
  specialties: ['rea-anesth', 'cardio'],
  contexts: ['urgences', 'rea-bloc'],
  population: 'both',
  isDemoPhase0: true,
  summaryBanner:
    'Insuffisance circulatoire aiguë menaçant le pronostic vital : identifier le mécanisme (Hypovolémique / Cardiogénique / Distributif / Obstructif) tout en restaurant immédiatement la perfusion (PAM ≥ 65 mmHg).',
  quickToolIds: ['calc-sofa', 'calc-qsofa'],
  blocks: [
    {
      id: 'choc-1',
      number: 1,
      title: 'Définir & confirmer',
      nodes: [
        {
          id: 'choc-1-def',
          title: 'Critères diagnostiques (ESICM 2014)',
          summary: 'Hypotension (souvent PAS < 90 ou PAM < 65 mmHg) + signes cliniques d’hypoperfusion + hyperlactatémie (> 2 mmol/L).',
          details: [
            'Peut exister avec PA conservée au stade compensé (catécholamines endogènes).',
            '3 fenêtres cliniques d’hypoperfusion : cutanée (marbrures, TRC > 3 s, extrémités froides), rénale (diurèse < 0,5 mL/kg/h), neurologique (confusion, somnolence).',
          ],
        },
      ],
    },
    {
      id: 'choc-2',
      number: 2,
      title: 'Caractériser (Les 4 types de choc)',
      nodes: [
        {
          id: 'choc-2-types',
          title: 'Ouvrir chaque mécanisme physiopathologique',
          children: [
            {
              id: 'choc-2-hypo',
              title: '1. Hypovolémique (précharge ↓)',
              summary: 'Hémorragique ou pertes hydriques majeures — jugulaires plates, extrémités froides.',
            },
            {
              id: 'choc-2-cardio',
              title: '2. Cardiogénique (pompe ↓)',
              summary: 'SCA, myocardite, valvulopathie aiguë, arythmie — signes de congestion / OAP, B3, TJ+.',
            },
            {
              id: 'choc-2-dist',
              title: '3. Distributif (résistances vasculaires ↓)',
              summary: 'Septique, anaphylactique, neurogénique — diastolique effondrée, initialement « chaud ».',
              linkToId: 'sheet-sepsis',
            },
            {
              id: 'choc-2-obs',
              title: '4. Obstructif (obstacle au remplissage/éjection)',
              summary: 'Tamponnade, EP grave, pneumothorax compressif — TJ+, pouls paradoxal, auscultation asymétrique.',
            },
          ],
        },
      ],
    },
    {
      id: 'choc-3',
      number: 3,
      title: 'Gravité immédiate / Red flags',
      tone: 'danger',
      nodes: [
        {
          id: 'choc-3-rf',
          title: 'Signes de défaillance multi-viscérale imminente',
          badge: 'Urgence vitale',
          severity: 'critical',
          details: [
            'Marbrures étendues au-delà du genou (score de marbrures ≥ 3–4).',
            'Lactates ≥ 4 mmol/L ou non-clairance après réanimation initiale.',
            'Troubles de conscience / GCS bas, détresse respiratoire / épuisement, anurie.',
          ],
        },
      ],
    },
    {
      id: 'choc-4',
      number: 4,
      title: 'Causes à ne pas rater',
      tone: 'danger',
      nodes: [
        {
          id: 'choc-4-cnm',
          title: 'Diagnostic différentiel & choc mixte',
          details: [
            'Toujours rechercher un choc MIXTE (ex. choc septique + cardiomyopathie septique, ou hémorragie + trauma thoracique).',
            'Ne jamais passer à côté d’un pneumothorax compressif ou d’une tamponnade (échoscopie rapide au lit !).',
          ],
        },
      ],
    },
    {
      id: 'choc-5',
      number: 5,
      title: 'Autres causes / Étiologies spécifiques',
      nodes: [
        {
          id: 'choc-5-spec',
          title: 'Causes rares mais réversibles',
          details: [
            'Anaphylaxie sévère (adrénaline IM immédiate 0,5 mg adulte !).',
            'Insuffisance surrénalienne aiguë (hydrocortisone IV 100 mg).',
            'Intoxication cardiotrope (bêtabloquants, inhibiteurs calciques, stabilisants de membrane).',
          ],
        },
      ],
    },
    {
      id: 'choc-6',
      number: 6,
      title: 'Bilan & examens raisonnés',
      nodes: [
        {
          id: 'choc-6-bilan',
          title: 'Bilan initial simultané à la réanimation',
          details: [
            'Gazométrie artérielle/veineuse + lactates répétés, NFS, groupe/RAI si hémorragie.',
            'Iono, créat, bilan hépatique, hémostase, troponine, ECG 12 dérivations, hémocultures si fièvre/sepsis.',
            'Échographie clinique au lit (ETT + VCI + poumons + abdomen/aorte) : accélère le diagnostic étiologique.',
          ],
          invokeToolIds: ['calc-sofa'],
          linkToId: 'interp-abg',
        },
      ],
    },
    {
      id: 'choc-7',
      number: 7,
      title: 'Prise en charge initiale',
      tone: 'action',
      nodes: [
        {
          id: 'choc-7-pec',
          title: 'ABCDE + traitement étiologique sans délai',
          details: [
            'O₂ adapté (cible SpO₂ ≥ 94 % ; 88–92 % si BPCO), 2 VVP gros calibre, monitorage continu (scope, SpO₂, PA rapprochée).',
            'Remplissage cristalloïde équilibré prudent (sauf OAP / choc cardiogénique franc !).',
            'Vasopresseur précoce (noradrénaline) si PAM < 65 mmHg persistante malgré remplissage.',
            'Décompression immédiate si pneumothorax compressif ; adrénaline IM si anaphylaxie ; revascularisation si SCA.',
          ],
        },
      ],
    },
    {
      id: 'choc-8',
      number: 8,
      title: 'Pièges & pearls',
      nodes: [
        {
          id: 'choc-8-p',
          title: 'Erreurs fatales à éviter',
          details: [
            'Remplir aveuglément un choc cardiogénique ou une EP massive avec dilatation VD sévère.',
            'Attendre le résultat de créatinine ou des hémocultures pour démarrer les vasopresseurs / antibiotiques.',
            'Oublier la cinétique des lactates (la non-décroissance prédit fortement la mortalité).',
          ],
        },
      ],
    },
    {
      id: 'choc-9',
      number: 9,
      title: 'Variantes pédiatriques',
      nodes: [
        {
          id: 'choc-9-ped',
          title: 'Réanimation hémodynamique pédiatrique',
          details: [
            'Bolus initiaux de cristalloïdes 10–20 mL/kg (réévaluation clinique systématique après chaque bolus : foie, crépitants !).',
            'Abord intra-osseux (IO) précoce si échec de VVP en 60–90 s chez l’enfant en choc décompensé.',
          ],
        },
      ],
    },
    {
      id: 'choc-10',
      number: 10,
      title: 'Orientation & réévaluation',
      nodes: [
        {
          id: 'choc-10-or',
          title: 'Alerte réanimation / déchocage immédiate',
          details: [
            'Tout état de choc relève d’une surveillance continue en soins critiques / réanimation ou bloc opératoire selon la cause.',
            'Réévaluer toutes les 15–30 min : PA/PAM, FC, marbrures, TRC, diurèse horaire, conscience, lactates.',
          ],
        },
      ],
    },
  ],
  sources: [
    {
      title: 'Consensus on circulatory shock and hemodynamic monitoring. Task force of the ESICM',
      organizationOrJournal: 'Intensive Care Medicine (Cecconi M et al.)',
      publicationYear: 2014,
      evidenceType: 'recommandation',
      pmidOrDoi: '10.1007/s00134-014-3525-z',
    },
    {
      title: 'Surviving Sepsis Campaign: International Guidelines for Management of Sepsis and Septic Shock 2021',
      organizationOrJournal: 'Intensive Care Medicine (Evans L et al.)',
      publicationYear: 2021,
      evidenceType: 'recommandation',
      pmidOrDoi: '10.1007/s00134-021-06506-y',
    },
  ],
  lastVerifiedAt: '2026-12-28',
};

export const SHEET_FIEVRE: SheetBrick = {
  id: 'sheet-fievre',
  type: 'point-d-appel',
  module: 'points-d-appel',
  title: 'Fièvre aiguë',
  shortTitle: 'Fièvre aiguë',
  subtitle: 'Démarche face à une élévation thermique ≥ 38 °C — chercher le foyer, le terrain et dépister un sepsis (fiche séparée)',
  keywords: ['fievre', 'hyperthermie', 'temperature', 'frissons', 'infection', 'neutropenie', 'paludisme'],
  specialties: ['infectio', 'general', 'rea-anesth'],
  contexts: ['urgences', 'ambulatoire', 'pediatrie'],
  population: 'both',
  isDemoPhase0: true,
  summaryBanner:
    'Fièvre ≠ sepsis ! Rechercher d’abord les signes de sepsis (ΔSOFA ≥ 2, marbrures, hypotension → fiche Sepsis), les terrains à haut risque (neutropénie, splénectomie, prothèse, grossesse) et les causes non infectieuses.',
  quickToolIds: ['calc-qsofa', 'calc-sofa'],
  blocks: [
    {
      id: 'fiev-1',
      number: 1,
      title: 'Définir & confirmer',
      nodes: [
        {
          id: 'fiev-1-def',
          title: 'Seuil et méthode de mesure',
          summary: 'Température centrale ≥ 38,0 °C (ou ≥ 38,3 °C selon contexte hospitalier) en dehors d’un effort ou d’une hyperthermie environnementale.',
          details: [
            'Fièvre = dérèglement du thermostat hypothalamique (vs hyperthermie maligne / coup de chaleur où les antipyrétiques sont inefficaces !).',
            'Toujours vérifier les autres constantes : FC, FR, SpO₂, PA.',
          ],
        },
      ],
    },
    {
      id: 'fiev-2',
      number: 2,
      title: 'Caractériser',
      nodes: [
        {
          id: 'fiev-2-car',
          title: 'Terrain, chronologie et voyage',
          details: [
            'Date de début, frissons solennels (= bactériémie probable), sueurs profuses.',
            'Voyage récent (< 3 mois en zone tropicale → paludisme = urgence vitale !).',
            'Terrain : immunodépression, chimiothérapie (neutropénie fébrile !), asplénie, prothèse valvulaire/articulaire, grossesse.',
          ],
        },
      ],
    },
    {
      id: 'fiev-3',
      number: 3,
      title: 'Gravité immédiate / Red flags',
      tone: 'danger',
      nodes: [
        {
          id: 'fiev-3-rf',
          title: 'Quand basculer immédiatement en urgence vitale / Sepsis',
          badge: 'Critique',
          severity: 'critical',
          details: [
            'Purpura fébrile (purpura fulminans → C3G IV/IM immédiate sans attendre !).',
            'Syndrome méningé / troubles de conscience, marbrures, hypotension, détresse respiratoire.',
            'Neutropénie fébrile (PNN < 0,5 G/L) ou patient splénectomisé.',
          ],
          linkToId: 'sheet-sepsis',
        },
      ],
    },
    {
      id: 'fiev-4',
      number: 4,
      title: 'Causes à ne pas rater',
      tone: 'danger',
      nodes: [
        {
          id: 'fiev-4-cnm',
          title: 'Infections graves & urgences non infectieuses',
          details: [
            'Méningite / méningo-encéphalite, endocardite infectieuse, choc toxique, fasciite nécrosante (DHBN).',
            'Pyélonéphrite obstructive (lithiase !), angiocholite, péritonite, paludisme à P. falciparum.',
            'Non infectieuses critiques : syndrome malin des neuroleptiques, syndrome sérotoninergique, tempête thyroïdienne, EP, coup de chaleur.',
          ],
        },
      ],
    },
    {
      id: 'fiev-5',
      number: 5,
      title: 'Autres causes fréquentes',
      nodes: [
        {
          id: 'fiev-5-freq',
          title: 'Foyers courants',
          details: [
            'ORL / respiratoire (angine, grippe, COVID-19, pneumopathie aiguë).',
            'Urinaire (PNA simple), digestive (gastro-entérite, diverticulite, appendicite), cutanée (érysipèle).',
            'Fièvre médicamenteuse ou réaction post-vaccinale.',
          ],
        },
      ],
    },
    {
      id: 'fiev-6',
      number: 6,
      title: 'Bilan & examens raisonnés',
      nodes: [
        {
          id: 'fiev-6-bilan',
          title: 'Pas de bilan systématique sur virose bénigne — ciblé selon gravité',
          details: [
            'Foyer clinique simple sans gravité : parfois aucun examen (ou BU / TDR angine selon McIsaac).',
            'Fièvre mal tolérée / terrain à risque : hémocultures (2 paires avant ATB), NFS, CRP ± PCT, iono/créat, BU/ECBU, radio thorax.',
            'Retour de zone d’endémie : frottis sanguin + goutte épaisse / TDR paludisme en urgence !',
          ],
          invokeToolIds: ['calc-mcisaac'],
        },
      ],
    },
    {
      id: 'fiev-7',
      number: 7,
      title: 'Prise en charge initiale',
      tone: 'action',
      nodes: [
        {
          id: 'fiev-7-pec',
          title: 'Confort & traitement ciblé',
          details: [
            'La fièvre en elle-même se traite uniquement si mal tolérée (paracétamol ; éviter AINS si varicelle, infection bactérienne invasive suspectée, déshydratation ou IR).',
            'Antibiothérapie probabiliste uniquement si foyer bactérien probable/confirmé ou urgence septique/neutropénie/purpura.',
          ],
        },
      ],
    },
    {
      id: 'fiev-8',
      number: 8,
      title: 'Pièges & pearls',
      nodes: [
        {
          id: 'fiev-8-p',
          title: 'Points de vigilance',
          details: [
            'Un sujet âgé ou immunodéprimé peut présenter une infection gravissime SANS fièvre (ou en hypothermie !).',
            'Ne jamais prescrire d’antibiotique à l’aveugle sur une fièvre isolée sans avoir cherché un foyer et fait des hémocultures si hospitalisation.',
            'Une « fièvre » avec peau sèche, brûlante et raideur musculaire doit faire évoquer coup de chaleur / syndrome malin des neuroleptiques / sérotoninergique.',
          ],
        },
      ],
    },
    {
      id: 'fiev-9',
      number: 9,
      title: 'Variantes pédiatriques',
      nodes: [
        {
          id: 'fiev-9-ped',
          title: 'Règles d’or chez l’enfant',
          severity: 'warning',
          details: [
            'Nourrisson < 3 mois avec T° ≥ 38 °C = urgence hospitalière systématique (risque d’infection bactérienne invasive).',
            'Éviter l’aspirine (syndrome de Reye) et les AINS en cas de varicelle (risque de fasciite nécrosante).',
          ],
        },
      ],
    },
    {
      id: 'fiev-10',
      number: 10,
      title: 'Orientation & réévaluation',
      nodes: [
        {
          id: 'fiev-10-or',
          title: 'Critères d’hospitalisation vs retour',
          details: [
            'Hospitalisation si signes de sepsis, purpura, neutropénie, âge < 3 mois, foyer nécessitant geste/IV ou impossibilité de suivi.',
            'Ambulatoire si bien tolérée : consignes claires de reconsultation (aggravation, dyspnée, confusion, purpura, persistance > 48–72 h).',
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
      pmidOrDoi: '10.1007/s00134-021-06506-y',
    },
    {
      title: 'Recommandations de bonne pratique : Antibiothérapie probabiliste des états septiques graves / Prise en charge de la fièvre aiguë',
      organizationOrJournal: 'SPILF / SFMU / SRLF',
      publicationYear: 2021,
      evidenceType: 'recommandation',
    },
  ],
  lastVerifiedAt: '2026-12-28',
};

export const SHEET_SEPSIS: SheetBrick = {
  id: 'sheet-sepsis',
  type: 'point-d-appel',
  module: 'points-d-appel',
  title: 'Sepsis & Choc septique',
  shortTitle: 'Sepsis',
  subtitle: 'Définition Sepsis-3 (ΔSOFA ≥ 2), choc septique et bundle H1 (Surviving Sepsis Campaign 2021)',
  keywords: ['sepsis', 'choc septique', 'sepsis-3', 'sofa', 'qsofa', 'lactates', 'hemocultures', 'noradrenaline', 'bundle'],
  specialties: ['rea-anesth', 'infectio'],
  contexts: ['urgences', 'rea-bloc'],
  population: 'both',
  isDemoPhase0: true,
  summaryBanner:
    'Sepsis-3 = infection suspectée + dysfonction d’organe (ΔSOFA ≥ 2). Choc septique = besoin de vasopresseurs pour PAM ≥ 65 mmHg ET lactates > 2 mmol/L malgré remplissage adéquat.',
  quickToolIds: ['calc-sofa', 'calc-qsofa'],
  blocks: [
    {
      id: 'sep-1',
      number: 1,
      title: 'Définir & confirmer (Sepsis-3)',
      nodes: [
        {
          id: 'sep-1-def',
          title: 'Différencier Sepsis et Choc septique',
          summary: 'qSOFA est une simple alerte (ne définit PAS le sepsis) : utiliser le score SOFA.',
          invokeToolIds: ['calc-sofa', 'calc-qsofa'],
        },
      ],
    },
    {
      id: 'sep-2',
      number: 2,
      title: 'Caractériser',
      nodes: [
        {
          id: 'sep-2-car',
          title: 'Identifier la porte d’entrée et les terrains à risque',
          details: [
            'Portes d’entrée par fréquence : pulmonaire, urinaire, abdominale/biliaire, cutanée/parties molles, cathéter, méningée.',
            'Rechercher immunodépression, diabète, portage BMR, antibiothérapie récente (< 3 mois), hospitalisation récente.',
          ],
        },
      ],
    },
    {
      id: 'sep-3',
      number: 3,
      title: 'Gravité immédiate / Red flags',
      tone: 'danger',
      nodes: [
        {
          id: 'sep-3-rf',
          title: 'Signes de défaillance viscérale aiguë',
          badge: 'Critique',
          severity: 'critical',
          details: [
            'Marbrures, TRC > 3 s, hypotension persistante, lactates > 2 mmol/L (ou ≥ 4 mmol/L).',
            'SpO₂ basse / PaO₂/FiO₂ diminué, confusion aiguë, oligurie < 0,5 mL/kg/h, thrombopénie aiguë / CIVD.',
          ],
        },
      ],
    },
    {
      id: 'sep-4',
      number: 4,
      title: 'Causes à ne pas rater (Urgences chirurgicales / contrôle de source)',
      tone: 'danger',
      nodes: [
        {
          id: 'sep-4-src',
          title: 'Foyers nécessitant un drainage ou une chirurgie EN URGENCE',
          details: [
            'Pyélonéphrite obstructive (sonde JJ / néphrostomie), angiocholite (CPRE / drainage).',
            'Péritonite, ischémie mésentérique, fasciite nécrosante (débridement chirurgical immédiat), abcès profond, retrait d’un cathéter infecté.',
          ],
        },
      ],
    },
    {
      id: 'sep-5',
      number: 5,
      title: 'Autres diagnostics différentiels (mimes du sepsis)',
      nodes: [
        {
          id: 'sep-5-dd',
          title: 'Quand un tableau « septique » n’est pas infectieux',
          details: [
            'Pancréatite aiguë grave, EP massive, choc cardiogénique, intoxication, tempête thyroïdienne, insuffisance surrénalienne aiguë.',
          ],
        },
      ],
    },
    {
      id: 'sep-6',
      number: 6,
      title: 'Bilan & examens raisonnés',
      nodes: [
        {
          id: 'sep-6-bilan',
          title: 'Prélèvements microbiologiques sans retarder les antibiotiques (> 45 min)',
          details: [
            '2 paires d’hémocultures (aérobie/anaérobie) + prélèvement de la porte d’entrée (ECBU, crachats, ponction, etc.).',
            'Gazométrie + lactates (à recontrôler dans les 2–4 h si > 2 mmol/L), NFS, plaquettes, TP/TCA, iono, créat, biliruine, CRP/PCT.',
          ],
          linkToId: 'interp-abg',
        },
      ],
    },
    {
      id: 'sep-7',
      number: 7,
      title: 'Prise en charge initiale (Bundle H1 — SSC 2021)',
      tone: 'action',
      nodes: [
        {
          id: 'sep-7-h1',
          title: 'Les 5 actions immédiates de la 1re heure',
          details: [
            '1. Mesurer les lactates (et recontrôler si > 2 mmol/L).',
            '2. Prélever les hémocultures AVANT l’antibiothérapie (sans retarder l’injection).',
            '3. Antibiothérapie IV probabiliste à large spectre adaptée au foyer suspecté (< 1 h si choc septique / forte probabilité).',
            '4. Remplissage cristalloïde équilibré 30 mL/kg dans les 3 premières heures si hypoperfusion ou choc (en surveillant la tolérance).',
            '5. Noradrénaline précoce (possible sur VVP proximale temporairement) si PAM < 65 mmHg.',
          ],
        },
      ],
    },
    {
      id: 'sep-8',
      number: 8,
      title: 'Pièges & pearls',
      nodes: [
        {
          id: 'sep-8-p',
          title: 'Rappels essentiels',
          details: [
            'L’absence de fièvre (ou l’hypothermie) n’élimine pas le sepsis et est même de mauvais pronostic.',
            'La PCT aide à désescalader/arrêter les antibiotiques, JAMAIS à retarder leur initiation dans un sepsis avéré.',
            'Réévaluer à H48–H72 pour désescalade microbiologique.',
          ],
        },
      ],
    },
    {
      id: 'sep-9',
      number: 9,
      title: 'Variantes pédiatriques',
      nodes: [
        {
          id: 'sep-9-ped',
          title: 'Sepsis pédiatrique',
          details: [
            'Dépister dès tachycardie inexpliquée, marbrures, TRC > 3 s ou trouble du tonus/comportement.',
            'Remplissage par bolus prudents 10–20 mL/kg (réévaluation clinique systématique). Antibiotiques IV < 1 h si choc.',
          ],
        },
      ],
    },
    {
      id: 'sep-10',
      number: 10,
      title: 'Orientation & réévaluation',
      nodes: [
        {
          id: 'sep-10-or',
          title: 'Soins critiques / Réanimation',
          details: [
            'Choc septique ou ΔSOFA élevé / lactates persistants → réanimation / USC.',
            'Réévaluation continue : PAM ≥ 65 mmHg, diurèse ≥ 0,5 mL/kg/h, marbrures, lactates.',
          ],
        },
      ],
    },
  ],
  sources: [
    {
      title: 'The Third International Consensus Definitions for Sepsis and Septic Shock (Sepsis-3)',
      organizationOrJournal: 'JAMA (Singer M et al.)',
      publicationYear: 2016,
      evidenceType: 'recommandation',
      pmidOrDoi: '26903338',
    },
    {
      title: 'Surviving Sepsis Campaign: International Guidelines for Management of Sepsis and Septic Shock 2021',
      organizationOrJournal: 'Intensive Care Medicine (Evans L et al.)',
      publicationYear: 2021,
      evidenceType: 'recommandation',
      pmidOrDoi: '10.1007/s00134-021-06506-y',
    },
  ],
  lastVerifiedAt: '2026-12-28',
};

export const SHEET_HTA_SEVERE: SheetBrick = {
  id: 'sheet-hta-severe',
  type: 'point-d-appel',
  module: 'points-d-appel',
  title: 'HTA sévère & Urgence hypertensive',
  shortTitle: 'HTA sévère',
  subtitle: 'PA ≥ 180/120 mmHg : différencier poussée hypertensive simple et urgence hypertensive (souffrance d’organe cible)',
  keywords: ['hta', 'hypertension', 'urgence hypertensive', 'poussee', 'oap', 'dissection', 'encephalopathie', 'preeclampsie'],
  specialties: ['cardio', 'nephro', 'neuro', 'rea-anesth'],
  contexts: ['urgences', 'ambulatoire', 'rea-bloc'],
  population: 'both',
  isDemoPhase0: true,
  summaryBanner:
    'Règle absolue : le CHIFFRE seul (même 210/115) ne fait pas l’urgence hypertensive ! Seule une SOUFFRANCE D’ORGANE CIBLE aiguë impose une baisse IV immédiate et contrôlée (sinon risque d’ischémie cérébrale/rénale).',
  blocks: [
    {
      id: 'hta-1',
      number: 1,
      title: 'Définir & confirmer',
      nodes: [
        {
          id: 'hta-1-def',
          title: 'Confirmer au calme avec brassard adapté',
          summary: 'HTA sévère : PAS ≥ 180 mmHg et/ou PAD ≥ 120 mmHg (mesures répétées après 5–10 min au calme).',
          details: [
            'Mesurer aux deux bras si douleur thoracique ou déficit neuro (asymétrie > 20 mmHg → dissection aortique !).',
            'Toujours vérifier si le patient a juste oublié ses traitements, est anxieux, algique ou en globe vésical.',
          ],
        },
      ],
    },
    {
      id: 'hta-2',
      number: 2,
      title: 'Caractériser (causes « réactionnelles » à écarter)',
      nodes: [
        {
          id: 'hta-2-reac',
          title: 'Chercher une cause déclenchante réversible avant de baisser la PA !',
          details: [
            'Douleur aiguë, globe vésical (échographie vésicale !), anxiété / attaque de panique.',
            'Hypoxie ou hypercapnie (toujours vérifier SpO₂ / gazométrie si doute !), fièvre.',
            'Sevrage (alcool, benzodiazépines, clonidine, β-bloquant).',
            'Toxiques / iatrogènes : cocaïne, amphétamines, adrénaline, AINS, corticoïdes, sympathomimétiques nasaux.',
          ],
        },
      ],
    },
    {
      id: 'hta-3',
      number: 3,
      title: 'Gravité immédiate — Souffrance d’organe cible (zoom fractal)',
      tone: 'danger',
      nodes: [
        {
          id: 'hta-3-neuro',
          title: 'Neurologique',
          badge: 'Urgence',
          severity: 'critical',
          summary: 'Encéphalopathie hypertensive, AVC, céphalées brutales.',
          details: ['Confusion, somnolence, convulsions, troubles visuels (PRES), déficit focal (AVC ischémique ou hémorragique).'],
        },
        {
          id: 'hta-3-cardio',
          title: 'Cardiaque / Aortique',
          badge: 'Urgence',
          severity: 'critical',
          summary: 'SCA, OAP hypertensif, dissection aortique.',
          details: ['Douleur thoracique rétrosternale / migratrice dorsale, oppression, dyspnée aiguë, crépitants bilatéraux, asymétrie tensionnelle.'],
        },
        {
          id: 'hta-3-renal',
          title: 'Rénale / Hématologique (HTA maligne / MAT)',
          badge: 'Urgence',
          severity: 'critical',
          summary: 'IRA aiguë, oligurie, hémolyse microangiopathique (schizocytes).',
          linkToId: 'sheet-mat',
        },
        {
          id: 'hta-3-obs',
          title: 'Obstétricale',
          badge: 'Urgence',
          severity: 'critical',
          summary: 'Prééclampsie sévère / éclampsie / HELLP syndrome (femme enceinte > 20 SA ou post-partum).',
        },
      ],
    },
    {
      id: 'hta-4',
      number: 4,
      title: 'Causes à ne pas rater',
      tone: 'danger',
      nodes: [
        {
          id: 'hta-4-cnm',
          title: 'Urgences secondaires rares',
          details: [
            'HTIC (triade de Cushing : HTA + bradycardie + bradypnée).',
            'Phéochromocytome (sueurs + palpitations + céphalées ; CI β-bloquant seul !).',
            'Hyperthyroïdie sévère, sténose serrée des artères rénales.',
          ],
        },
      ],
    },
    {
      id: 'hta-5',
      number: 5,
      title: 'Autres causes fréquentes',
      nodes: [
        {
          id: 'hta-5-freq',
          title: 'Majorité des passages aux urgences',
          details: [
            'Mauvaise observance ou arrêt récent du traitement antihypertenseur.',
            'HTA essentielle méconnue ou déséquilibrée sans retentissement aigu.',
          ],
        },
      ],
    },
    {
      id: 'hta-6',
      number: 6,
      title: 'Bilan & examens raisonnés',
      nodes: [
        {
          id: 'hta-6-bilan',
          title: 'Ciblé sur la recherche de souffrance d’organe',
          details: [
            'ECG 12 dérivations, bandelette urinaire (protéinurie/hématurie), fond d’œil si disponible (hémorragies/œdème papillaire).',
            'Si symptôme ou doute : créat/iono, NFS + plaquettes + schizocytes/haptoglobine/LDH, troponine, radio thorax / TDM selon organe.',
          ],
        },
      ],
    },
    {
      id: 'hta-7',
      number: 7,
      title: 'Prise en charge initiale',
      tone: 'action',
      nodes: [
        {
          id: 'hta-7-pec',
          title: 'Deux scénarios totalement opposés (ESC 2024)',
          children: [
            {
              id: 'hta-7-sans',
              title: 'SANS souffrance d’organe cible (poussée simple)',
              summary: 'Traiter la cause (douleur, globe, anxiété), repos, reprendre/adapter le traitement PO — PAS de bolus IV ni de nifédipine sublinguale !',
            },
            {
              id: 'hta-7-avec',
              title: 'AVEC souffrance d’organe cible (urgence hypertensive)',
              severity: 'critical',
              summary: 'Antihypertenseur IV titrable (nicardipine, urapidil, labétalol) sous scope : baisse progressive de 20–25 % de la PAM sur la 1re heure (EXCEPTIONS : dissection aortique → cible PAS < 120 mmHg immédiate ! OAP → vasodilatateur/nitrés).',
            },
          ],
        },
      ],
    },
    {
      id: 'hta-8',
      number: 8,
      title: 'Pièges & pearls',
      nodes: [
        {
          id: 'hta-8-p',
          title: 'Interdits formels',
          details: [
            'JAMAIS de nifédipine sublinguale (chute tensionnelle brutale incontrôlable → AVC/IDM ischémique).',
            'AVC ischémique aigu : tolérer une HTA permissive jusqu’à 220/120 mmHg (≤ 185/110 si thrombolyse IV !).',
          ],
          linkToId: 'proto-ci-thrombolyse-avc',
        },
      ],
    },
    {
      id: 'hta-9',
      number: 9,
      title: 'Variantes pédiatriques',
      nodes: [
        {
          id: 'hta-9-ped',
          title: 'HTA chez l’enfant',
          details: [
            'Les seuils dépendent de l’âge, du sexe et de la taille (percentiles).',
            'Toute HTA sévère de l’enfant est suspecte d’être SECONDAIRE (rénale, coarctation de l’aorte, endocrine) → bilan spécialisé urgent.',
          ],
        },
      ],
    },
    {
      id: 'hta-10',
      number: 10,
      title: 'Orientation & réévaluation',
      nodes: [
        {
          id: 'hta-10-or',
          title: 'Orientation selon souffrance d’organe',
          details: [
            'Urgence hypertensive → hospitalisation sous scope / soins intensifs ou réanimation.',
            'Poussée simple asymptomatique → retour possible après réévaluation au calme et organisation d’un suivi rapproché médecin traitant.',
          ],
        },
      ],
    },
  ],
  sources: [
    {
      title: '2024 ESC Guidelines for the management of elevated blood pressure and hypertension',
      organizationOrJournal: 'European Heart Journal (ESC)',
      publicationYear: 2024,
      evidenceType: 'recommandation',
    },
    {
      title: 'ESC Council on hypertension position document on the management of hypertensive emergencies',
      organizationOrJournal: 'European Heart Journal - Cardiovascular Pharmacotherapy (van den Born BH et al.)',
      publicationYear: 2019,
      evidenceType: 'recommandation',
      pmidOrDoi: '30165588',
    },
  ],
  lastVerifiedAt: '2026-12-28',
};

export const POINTS_SCOPE_SHEETS: SheetBrick[] = [
  SHEET_PALPITATIONS,
  SHEET_HYPOTENSION,
  SHEET_ETAT_DE_CHOC,
  SHEET_FIEVRE,
  SHEET_SEPSIS,
  SHEET_HTA_SEVERE,
];
