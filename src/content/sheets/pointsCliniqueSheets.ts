import type { SheetBrick } from '../../core/types/knowledge';

/**
 * Lot 3B — 4 fiches Points d'appel cliniques (10 blocs fractals).
 * Dyspnée aiguë reste strictement distincte d'Hypoxie / Hypoxémie aiguë.
 */

export const SHEET_MELENA: SheetBrick = {
  id: 'sheet-melena',
  type: 'point-d-appel',
  module: 'points-d-appel',
  title: 'Méléna / Hémorragie digestive haute',
  shortTitle: 'Méléna / HDH',
  subtitle: 'Selles noires goudronneuses fétides — réanimation hémodynamique, seuils transfusionnels restrictifs et endoscopie (ESGE 2021)',
  keywords: ['melena', 'hemorragie digestive', 'hdh', 'hematemese', 'ulcere', 'varices', 'cirrhose', 'ipp', 'esge'],
  specialties: ['hepato-digestif', 'rea-anesth', 'hemato'],
  contexts: ['urgences', 'rea-bloc'],
  population: 'both',
  isDemoPhase0: true,
  summaryBanner:
    'Tout méléna est une hémorragie digestive haute (jusqu’à preuve du contraire) : stabiliser l’hémodynamique d’abord, transfusion restrictive (cible Hb 7–9 g/dL), et protocole spécifique immédiat si cirrhose (IPP + vasoactif + antibioprophylaxie).',
  quickToolIds: ['calc-ckd-epi'],
  blocks: [
    {
      id: 'mel-1',
      number: 1,
      title: 'Définir & confirmer',
      nodes: [
        {
          id: 'mel-1-def',
          title: 'Reconnaître le vrai méléna et écarter les faux positifs',
          summary: 'Selles noires, luisantes, « goudron », collantes et nauséabondes (sang digéré en amont de l’angle de Treitz le plus souvent).',
          details: [
            'Confirmer au toucher rectal (TR) ou par inspection directe.',
            'Faux positifs classiques : prise de fer, charbon actif, bismuth, épinards/réglisse/myrtilles (selles noires non fétides, TR négatif).',
          ],
        },
      ],
    },
    {
      id: 'mel-2',
      number: 2,
      title: 'Caractériser',
      nodes: [
        {
          id: 'mel-2-car',
          title: 'Terrain, médicaments et indice biologique',
          details: [
            'Hématémèse associée ? Rectorragies abondantes ? (une HDH massive peut donner du sang rouge !).',
            'Chercher cirrhose / hypertension portale (ictère, ascite, angiomes stellaires, thrombopénie).',
            'Traitements : AINS, aspirine, antiagrégants, AVK, AOD, héparine, corticoïdes, ISRS.',
            'Rapport Urée / Créatinine élevé (> 100 en SI) = indice classique d’absorption intestinale de sang.',
          ],
          linkToId: 'bio-urea',
        },
      ],
    },
    {
      id: 'mel-3',
      number: 3,
      title: 'Gravité immédiate / Red flags',
      tone: 'danger',
      nodes: [
        {
          id: 'mel-3-rf',
          title: 'Signes d’hémorragie grave / choc hémorragique',
          badge: 'Critique',
          severity: 'critical',
          details: [
            'Hypotension, tachycardie > 100–110 /min, marbrures, TRC > 3 s, lipothymie/syncope.',
            'Hématémèse abondante active, trouble de conscience (risque d’inhalation !).',
            'Terrain cirrhotique (rupture de varices œsophagiennes), anticoagulant actif.',
          ],
          linkToId: 'sheet-etat-de-choc',
        },
      ],
    },
    {
      id: 'mel-4',
      number: 4,
      title: 'Causes à ne pas rater',
      tone: 'danger',
      nodes: [
        {
          id: 'mel-4-cnm',
          title: 'Étiologies majeures d’HDH',
          details: [
            'Ulcère gastro-duodénal (cause la plus fréquente — H. pylori / AINS / stress).',
            'Rupture de varices œsophagiennes ou gastriques (hypertension portale / cirrhose).',
            'Fistule aorto-duodénale (rare mais cataclysmique : antécédent de prothèse aortique !).',
          ],
        },
      ],
    },
    {
      id: 'mel-5',
      number: 5,
      title: 'Autres causes fréquentes',
      nodes: [
        {
          id: 'mel-5-freq',
          title: 'Autres causes hautes (ou grêle/côlon droit à transit lent)',
          details: [
            'Œsophagite sévère, gastrite/duodénite érosive, syndrome de Mallory-Weiss.',
            'Angiodysplasies, tumeur gastrique ou duodénale, lésion de Dieulafoy.',
          ],
        },
      ],
    },
    {
      id: 'mel-6',
      number: 6,
      title: 'Bilan & examens raisonnés',
      nodes: [
        {
          id: 'mel-6-bilan',
          title: 'Biologie d’urgence & endoscopie',
          details: [
            '2 déterminations de groupe sanguin + RAI, NFS, plaquettes, TP/INR, TCA, fibrinogène, iono, urée/créat, bilan hépatique, lactates.',
            'FOGD (fibroscopie œso-gastro-duodénale) : < 24 h (ou ≤ 12 h si instabilité/cirrhose après stabilisation initiale).',
          ],
          linkToId: 'interp-transfusion',
        },
      ],
    },
    {
      id: 'mel-7',
      number: 7,
      title: 'Prise en charge initiale (ESGE 2021)',
      tone: 'action',
      nodes: [
        {
          id: 'mel-7-pec',
          title: 'Séquence thérapeutique',
          details: [
            '2 VVP gros calibre (16–18G), patient à jeun, scope continu, remplissage cristalloïde adapté.',
            'Transfusion CGR restrictive : seuil Hb < 7 g/dL (cible 7–9 g/dL ; seuil < 8 g/dL si maladie cardiovasculaire active / SCA).',
            'Anticoagulants : suspendre et discuter antagonisation si hémorragie grave (CCP/vit K si AVK, protamine si HNF, antidote spécifique si AOD).',
            'Si suspicion de cirrhose/HTAP : médicament vasoactif (terlipressine ou octréotide) + antibioprophylaxie (ceftriaxone 1 g/j IV) IMMÉDIATEMENT avant la FOGD !',
            'Érythromycine IV (250 mg sur 20–30 min) avant FOGD en cas d’hémorragie abondante pour vidanger l’estomac (après vérification QTc).',
          ],
        },
      ],
    },
    {
      id: 'mel-8',
      number: 8,
      title: 'Pièges & pearls',
      nodes: [
        {
          id: 'mel-8-p',
          title: 'Pièges classiques en garde',
          details: [
            'Une hémoglobine INITIALE normale n’élimine JAMAIS une hémorragie aiguë massive (hémodilution retardée de plusieurs heures !).',
            'La sur-transfusion dans la rupture de varices aggrave l’hypertension portale et fait ressaigner le patient !',
            'Un taux d’urée élevé isolé avec créatinine normale doit toujours faire demander la couleur des selles.',
          ],
        },
      ],
    },
    {
      id: 'mel-9',
      number: 9,
      title: 'Variantes pédiatriques',
      nodes: [
        {
          id: 'mel-9-ped',
          title: 'Chez l’enfant',
          details: [
            'Évoquer diverticule de Meckel, ulcère de stress, gastrite, ingestion de corps étranger (pile bouton !) ou sang maternel dégluti chez le nouveau-né.',
          ],
        },
      ],
    },
    {
      id: 'mel-10',
      number: 10,
      title: 'Orientation & réévaluation',
      nodes: [
        {
          id: 'mel-10-or',
          title: 'Hospitalisation systématique sauf très bas risque validé',
          details: [
            'Instabilité, Hb basse, cirrhose ou hémorragie active → USC / réanimation + gastro-entérologue de garde.',
            'Réévaluer hémodynamique, diurèse, selles et Hb de contrôle.',
          ],
        },
      ],
    },
  ],
  sources: [
    {
      title: 'Endoscopic diagnosis and management of nonvariceal upper gastrointestinal hemorrhage (NVUGIH): ESGE Guideline Update 2021',
      organizationOrJournal: 'Endoscopy (Gralnek IM et al., ESGE)',
      publicationYear: 2021,
      evidenceType: 'recommandation',
      pmidOrDoi: '33567467',
    },
    {
      title: 'Transfusion strategies for acute upper gastrointestinal bleeding',
      organizationOrJournal: 'New England Journal of Medicine (Villanueva C et al.)',
      publicationYear: 2013,
      evidenceType: 'essai-randomise',
      pmidOrDoi: '23281973',
    },
  ],
  lastVerifiedAt: '2026-12-28',
};

export const SHEET_DOULEUR_THORACIQUE: SheetBrick = {
  id: 'sheet-douleur-thoracique',
  type: 'point-d-appel',
  module: 'points-d-appel',
  title: 'Douleur thoracique aiguë',
  shortTitle: 'Douleur thoracique',
  subtitle: 'Éliminer en priorité les 5 urgences vitales (SCA, EP, dissection aortique, tamponnade, pneumothorax/rupture œsophage) — ECG < 10 min',
  keywords: ['douleur thoracique', 'dt', 'sca', 'stemi', 'dissection', 'pneumothorax', 'tamponnade', 'pied', 'boerhaave', 'troponine'],
  specialties: ['cardio', 'pneumo', 'rea-anesth'],
  contexts: ['urgences', 'rea-bloc', 'ambulatoire'],
  population: 'both',
  isDemoPhase0: true,
  summaryBanner:
    'OBJECTIF N°1 : ECG 12 dérivations interprété en < 10 minutes ! Toujours éliminer le carré/pentagone vital : SCA, EP, Dissection aortique, Tamponnade, Pneumothorax compressif (et Boerhaave si vomissements).',
  quickToolIds: ['calc-wells-pe', 'calc-years-pe'],
  blocks: [
    {
      id: 'dt-1',
      number: 1,
      title: 'Définir & confirmer',
      nodes: [
        {
          id: 'dt-1-ecg',
          title: 'ECG 12 dérivations en < 10 minutes (ESC 2023)',
          badge: 'Impératif',
          severity: 'critical',
          summary: 'Même si la douleur a cessé ou semble atypique ! Comparer au tracé antérieur.',
          details: [
            'Enregistrer V3R–V4R et V7–V8–V9 si SCA inférieur ou sous-décalage V1–V3.',
            'Chercher les équivalents STEMI : Wellens, ondes de de Winter, Sgarbossa modifié.',
          ],
        },
      ],
    },
    {
      id: 'dt-2',
      number: 2,
      title: 'Caractériser',
      nodes: [
        {
          id: 'dt-2-car',
          title: 'Sémiologie fine (sans s’y fier aveuglément !)',
          details: [
            'Rétrosternale constrictive irradiant mâchoire/bras G → SCA (mais présentations atypiques fréquentes : femme, diabétique, sujet âgé).',
            'Déchirante brutale d’emblée maximale, migratrice dans le dos → dissection aortique.',
            'Basithoracique pleurale + dyspnée brutale → EP ou pneumothorax.',
            'Majorée en décubitus, calmée en antéflexion → péricardite.',
          ],
        },
      ],
    },
    {
      id: 'dt-3',
      number: 3,
      title: 'Gravité immédiate / Red flags',
      tone: 'danger',
      nodes: [
        {
          id: 'dt-3-rf',
          title: 'Drapeaux rouges absolus',
          badge: 'Critique',
          severity: 'critical',
          details: [
            'Instabilité hémodynamique, asymétrie tensionnelle > 20 mmHg, déficit neuro focal associé (dissection !).',
            'Hypoxémie, turgescence jugulaire, bruits du cœur assourdis (tamponnade), abolition unilatérale du MV + tympanisme (pneumothorax).',
            'Vomissements violents + emphysème sous-cutané (rupture de l’œsophage / Boerhaave).',
          ],
        },
      ],
    },
    {
      id: 'dt-4',
      number: 4,
      title: 'Causes à ne pas rater',
      tone: 'danger',
      nodes: [
        {
          id: 'dt-4-cnm',
          title: 'Les 6 urgences vitales',
          details: [
            '1. Syndrome coronarien aigu (STEMI / NSTEMI / équivalents Wellens, de Winter).',
            '2. Embolie pulmonaire.',
            '3. Dissection aortique aiguë.',
            '4. Tamponnade péricardique.',
            '5. Pneumothorax (notamment compressif).',
            '6. Rupture œsophagienne (syndrome de Boerhaave).',
          ],
          linkToId: 'sheet-ep',
        },
      ],
    },
    {
      id: 'dt-5',
      number: 5,
      title: 'Autres causes fréquentes',
      nodes: [
        {
          id: 'dt-5-freq',
          title: 'Diagnostics fréquents non immédiatement mortels',
          details: [
            'Péricardite / myocardite aiguë, pneumopathie / pleurésie.',
            'RGO, spasme œsophagien, colique biliaire/pancréatite projetée.',
            'Pariétale / costochondrite / zona (chercher vésicules !), anxiété (diagnostic d’élimination).',
          ],
        },
      ],
    },
    {
      id: 'dt-6',
      number: 6,
      title: 'Bilan & examens raisonnés',
      nodes: [
        {
          id: 'dt-6-bilan',
          title: 'Selon l’hypothèse clinique principale',
          details: [
            'Troponine hs (algorithme cinétique H0/H1 ou H0/H2 ESC 2023) si suspicion SCA.',
            'D-dimères uniquement après score de probabilité (Wells / Genève / YEARS) — jamais « systématiques » !',
            'Angioscanner thoracique : protocole EP vs protocole aorte (dissection) selon l’orientation clinique.',
            'Radio thorax si pneumothorax / pneumopathie / épanchement.',
          ],
          linkToId: 'bio-troponin',
          invokeToolIds: ['calc-wells-pe', 'calc-years-pe'],
        },
      ],
    },
    {
      id: 'dt-7',
      number: 7,
      title: 'Prise en charge initiale',
      tone: 'action',
      nodes: [
        {
          id: 'dt-7-pec',
          title: 'Conditionnement immédiat',
          details: [
            'Scope continu, SpO₂ (O₂ uniquement si hypoxémie < 90–94 % dans le SCA !), VVP, repos.',
            'Ne PAS donner d’antiagrégants/anticoagulants à pleine dose avant d’avoir écarté une dissection aortique suspectée.',
            'Analgésie titrée (morphine IV si douleur sévère ; prudence sur le masking diagnostic et l’absorption P2Y12).',
          ],
        },
      ],
    },
    {
      id: 'dt-8',
      number: 8,
      title: 'Pièges & pearls',
      nodes: [
        {
          id: 'dt-8-p',
          title: 'Trois pièges mortels',
          details: [
            'La sensibilité à la palpation pariétale ou la trinitrine positive NE permettent PAS d’exclure un SCA.',
            'La dissection aortique peut mimer un STEMI inférieur (extension à l’ostium coronaire droit) : donner une charge antiagrégante/anticoagulante serait catastrophique !',
            'Toujours répéter l’ECG si la douleur persiste ou se modifie.',
          ],
        },
      ],
    },
    {
      id: 'dt-9',
      number: 9,
      title: 'Variantes pédiatriques',
      nodes: [
        {
          id: 'dt-9-ped',
          title: 'Chez l’enfant et l’adolescent',
          details: [
            'Causes le plus souvent bénignes (pariétales, asthme, RGO), MAIS chercher attentivement une cause cardiaque (myocardite, péricardite, anomalie coronaire, Kawasaki, canalopathie) si douleur à l’effort ou syncope.',
          ],
        },
      ],
    },
    {
      id: 'dt-10',
      number: 10,
      title: 'Orientation & réévaluation',
      nodes: [
        {
          id: 'dt-10-or',
          title: 'Filière dédiée selon risque',
          details: [
            'STEMI ou équivalent → salle de coronarographie / SAMU immédiatement.',
            'NSTEMI / haut risque / dissection / tamponnade / EP grave → USIC / réanimation / chirurgie.',
            'Sortie uniquement après exclusion fiable des causes vitales et consignes claires.',
          ],
        },
      ],
    },
  ],
  sources: [
    {
      title: '2023 ESC Guidelines for the management of acute coronary syndromes',
      organizationOrJournal: 'European Heart Journal (ESC)',
      publicationYear: 2023,
      evidenceType: 'recommandation',
      pmidOrDoi: '10.1093/eurheartj/ehad191',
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

export const SHEET_DYSPNEE_AIGUE: SheetBrick = {
  id: 'sheet-dyspnee-aigue',
  type: 'point-d-appel',
  module: 'points-d-appel',
  title: 'Dyspnée aiguë',
  shortTitle: 'Dyspnée aiguë',
  subtitle: 'Sensation subjective de gêne respiratoire — raisonner avec ou sans hypoxémie (distincte de la fiche Hypoxie aiguë)',
  keywords: ['dyspnee', 'essoufflement', 'oap', 'bpco', 'asthme', 'ep', 'acidose', 'kussmaul', 'ntprobnp'],
  specialties: ['pneumo', 'cardio', 'rea-anesth'],
  contexts: ['urgences', 'ambulatoire', 'rea-bloc'],
  population: 'both',
  isDemoPhase0: true,
  summaryBanner:
    'Dyspnée ≠ hypoxémie ! Un patient peut être gravement dyspnéique à SpO₂ normale (acidose métabolique / Kussmaul, anémie aiguë, EP, tamponnade, début de bronchospasme).',
  quickToolIds: ['calc-pf-ratio', 'calc-peak-flow'],
  blocks: [
    {
      id: 'dysp-1',
      number: 1,
      title: 'Définir & confirmer',
      nodes: [
        {
          id: 'dysp-1-def',
          title: 'Évaluer la fréquence respiratoire et la parole',
          summary: 'Compter la FR sur 1 minute complète (normale adulte 12–20 /min) + vérifier SpO₂, FC, PA, T°.',
          details: ['Écouter si le patient peut finir une phrase sans reprendre son souffle.'],
        },
      ],
    },
    {
      id: 'dysp-2',
      number: 2,
      title: 'Caractériser (Auscultation & temps respiratoire)',
      nodes: [
        {
          id: 'dysp-2-ausc',
          title: 'Orientation immédiate par l’auscultation',
          children: [
            {
              id: 'dysp-2-cr',
              title: 'Crépitants bilatéraux',
              summary: 'OAP cardiogénique (pneumopathie bilatérale / SDRA / fibrose).',
            },
            {
              id: 'dysp-2-sib',
              title: 'Sibilants expiratoires',
              summary: 'Asthme aigu, exacerbation BPCO — MAIS attention au « pseudo-asthme cardiaque » chez le sujet âgé !',
            },
            {
              id: 'dysp-2-cl',
              title: 'Auscultation normale / claire',
              summary: 'Penser EP, acidose métabolique (Kussmaul), anémie aiguë, intoxication (CO, cyanure), tamponnade.',
            },
            {
              id: 'dysp-2-asym',
              title: 'Silence unilatéral ou stridor',
              summary: 'Pneumothorax, épanchement massif, corps étranger / œdème de Quincke / épiglottite.',
            },
          ],
        },
      ],
    },
    {
      id: 'dysp-3',
      number: 3,
      title: 'Gravité immédiate / Red flags',
      tone: 'danger',
      nodes: [
        {
          id: 'dysp-3-rf',
          title: 'Signes de détresse et d’épuisement respiratoire',
          badge: 'Critique',
          severity: 'critical',
          details: [
            'Tirage musculaire accessoire, battement des ailes du nez, respiration abdominale paradoxale.',
            'Silence auscultatoire dans une crise d’asthme grave, somnolence/sueurs/asterixis (hypercapnie).',
            'Bradypnée, pauses respiratoires, cyanose, choc associé.',
          ],
          linkToId: 'sheet-hypoxie-aigue',
        },
      ],
    },
    {
      id: 'dysp-4',
      number: 4,
      title: 'Causes à ne pas rater',
      tone: 'danger',
      nodes: [
        {
          id: 'dysp-4-cnm',
          title: 'Diagnostics vitaux à exclure',
          details: [
            'Obstacle des voies aériennes supérieures (stridor, anaphylaxie), pneumothorax compressif.',
            'OAP massif, EP grave, asthme aigu grave, pneumonie sévère, tamponnade, acidocétose diabétique.',
          ],
        },
      ],
    },
    {
      id: 'dysp-5',
      number: 5,
      title: 'Autres causes fréquentes',
      nodes: [
        {
          id: 'dysp-5-freq',
          title: 'Causes courantes',
          details: [
            'Exacerbation de BPCO, crise d’asthme légère/modérée, pneumopathie aiguë, épanchement pleural.',
            'Décompensation cardiaque gauche progressive, anémie chronique aggravée.',
          ],
        },
      ],
    },
    {
      id: 'dysp-6',
      number: 6,
      title: 'Bilan & examens raisonnés',
      nodes: [
        {
          id: 'dysp-6-bilan',
          title: 'Outils ciblés',
          details: [
            'Gazométrie artérielle (si détresse, BPCO, suspicion d’hypercapnie ou d’acidose métabolique).',
            'Peak Flow (DEP) dans l’asthme.',
            'NT-proBNP (cut-off ESC 2021 : exclusion aiguë < 300 pg/mL), troponine, D-dimères si EP suspectée.',
            'Échographie pulmonaire (lignes B diffuses = OAP) / radio thorax / ECG.',
          ],
          linkToId: 'bio-ntprobnp',
          invokeToolIds: ['calc-peak-flow', 'calc-pf-ratio'],
        },
      ],
    },
    {
      id: 'dysp-7',
      number: 7,
      title: 'Prise en charge initiale',
      tone: 'action',
      nodes: [
        {
          id: 'dysp-7-pec',
          title: 'Position + O₂ titré + traitement syndromique',
          details: [
            'Position demi-assise, O₂ titré (SpO₂ 94–98 % ; 88–92 % si BPCO).',
            'OAP : VNI précoce + dérivés nitrés IV (si PAS > 110 mmHg et pas d’infarctus VD) + furosémide IV.',
            'Bronchospasme : nébulisations β2-mimétiques ± anticholinergiques + corticoïdes.',
            'Anaphylaxie : adrénaline IM 0,5 mg immédiate.',
          ],
        },
      ],
    },
    {
      id: 'dysp-8',
      number: 8,
      title: 'Pièges & pearls',
      nodes: [
        {
          id: 'dysp-8-p',
          title: 'Rappels anti-erreur',
          details: [
            'Une SpO₂ à 98 % peut masquer une acidose métabolique sévère (hyperventilation de Kussmaul) ou une intoxication au CO.',
            'Chez un BPCO, un débit d’O₂ excessif peut aggraver l’hypercapnie : cibler 88–92 % et recontrôler les gaz.',
          ],
        },
      ],
    },
    {
      id: 'dysp-9',
      number: 9,
      title: 'Variantes pédiatriques',
      nodes: [
        {
          id: 'dysp-9-ped',
          title: 'Détresse respiratoire de l’enfant',
          details: [
            'Bronchiolite aiguë du nourrisson, laryngite aiguë (stridor inspiratoire), asthme, inhalation de corps étranger.',
            'Observer le score de tirage (balancement thoraco-abdominal, entonnoir xiphoïdien, géignement expiratoire).',
          ],
        },
      ],
    },
    {
      id: 'dysp-10',
      number: 10,
      title: 'Orientation & réévaluation',
      nodes: [
        {
          id: 'dysp-10-or',
          title: 'Réévaluation clinique rapide après traitement initial',
          details: [
            'Si échec de réponse, hypercapnie croissante, épuisement ou nécessité de VNI/OHD/intubation → réanimation / USC.',
          ],
        },
      ],
    },
  ],
  sources: [
    {
      title: '2021 ESC Guidelines for the diagnosis and treatment of acute and chronic heart failure',
      organizationOrJournal: 'European Heart Journal (McDonagh TA et al.)',
      publicationYear: 2021,
      evidenceType: 'recommandation',
      pmidOrDoi: '34447992',
    },
    {
      title: 'Global Strategy for the Diagnosis, Management, and Prevention of Chronic Obstructive Pulmonary Disease (GOLD 2024)',
      organizationOrJournal: 'GOLD',
      publicationYear: 2024,
      evidenceType: 'recommandation',
    },
  ],
  lastVerifiedAt: '2026-12-28',
};

export const SHEET_CONFUSION: SheetBrick = {
  id: 'sheet-confusion',
  type: 'point-d-appel',
  module: 'points-d-appel',
  title: 'Confusion aiguë (Syndrome confusionnel)',
  shortTitle: 'Confusion aiguë',
  subtitle: 'Troubles de la vigilance/attention d’apparition aiguë — glycémie capillaire réflexe, causes organiques/iatrogènes et sevrage',
  keywords: ['confusion', 'delirium', 'desorientation', 'agitation', 'encephalopathie', 'sevrage', 'cushman', 'globe', 'hypoglycemie'],
  specialties: ['neuro', 'rea-anesth', 'toxico', 'general'],
  contexts: ['urgences', 'rea-bloc', 'ambulatoire'],
  population: 'both',
  isDemoPhase0: true,
  summaryBanner:
    'RÉFLEXE N°0 : glycémie capillaire + SpO₂ + constantes + examen neuro complet + vérification globe vésical / fécalome ! La confusion est TOUJOURS organique jusqu’à preuve du contraire.',
  quickToolIds: ['calc-gcs', 'calc-cushman'],
  blocks: [
    {
      id: 'conf-1',
      number: 1,
      title: 'Définir & confirmer',
      nodes: [
        {
          id: 'conf-1-def',
          title: 'Début aigu + fluctuation + trouble de l’attention',
          summary: 'Différencier de la démence (chronique, progressive, attention longtemps préservée).',
          details: ['Évaluer le GCS (Y + V + M) et rechercher une inversion du rythme nycthéméral / délire onirique.'],
          invokeToolIds: ['calc-gcs'],
        },
      ],
    },
    {
      id: 'conf-2',
      number: 2,
      title: 'Caractériser (Interrogatoire de l’entourage)',
      nodes: [
        {
          id: 'conf-2-car',
          title: 'État cognitif de base & facteurs précipitants',
          details: [
            'Date et heure des derniers symptômes normaux (si focal → AVC ?).',
            'Liste exhaustive des médicaments (changements récents !), alcool, toxiques, traumatisme crânien (chute ?).',
          ],
        },
      ],
    },
    {
      id: 'conf-3',
      number: 3,
      title: 'Gravité immédiate / Red flags',
      tone: 'danger',
      nodes: [
        {
          id: 'conf-3-rf',
          title: 'Signes imposant une prise en charge immédiate',
          badge: 'Critique',
          severity: 'critical',
          details: [
            'GCS ≤ 8 ou baisse rapide de vigilance, signes focaux, convulsions, raideur de nuque / fièvre.',
            'Hypoxie, hypercapnie (astérixis), choc, hypoglycémie, agitation mettant en danger le patient ou l’équipe.',
          ],
        },
      ],
    },
    {
      id: 'conf-4',
      number: 4,
      title: 'Causes à ne pas rater (Mnémonique urgence)',
      tone: 'danger',
      nodes: [
        {
          id: 'conf-4-cnm',
          title: 'Causes réversibles ou mortelles',
          details: [
            'Métaboliques : hypoglycémie, hyponatrémie/hypernatrémie, hypercalcémie, encéphalopathie hépatique / urémique, Gayet-Wernicke (carence B1).',
            'Infectieuses : méningite / méningo-encéphalite, sepsis (urinaire, pulmonaire).',
            'Neurologiques : AVC, hématome sous-dural (même sans TC évident chez le sujet âgé / anticoagulé !), état de mal non convulsif.',
            'Toxiques / sevrage : alcool (Cushman), benzodiazépines, anticholinergiques, opioïdes, CO.',
          ],
          invokeToolIds: ['calc-cushman'],
        },
      ],
    },
    {
      id: 'conf-5',
      number: 5,
      title: 'Autres causes fréquentes (sujet âgé : « triggers silencieux »)',
      nodes: [
        {
          id: 'conf-5-freq',
          title: 'Causes très fréquentes et simples à corriger',
          details: [
            'Globe vésical (rétention aiguë d’urine), fécalome, douleur non exprimée, déshydratation.',
            'Iatrogénie : anticholinergiques, benzodiazépines, zolpidem, opioïdes, corticoïdes, fluoroquinolones.',
          ],
        },
      ],
    },
    {
      id: 'conf-6',
      number: 6,
      title: 'Bilan & examens raisonnés',
      nodes: [
        {
          id: 'conf-6-bilan',
          title: 'Bilan ciblé de débrouillage',
          details: [
            'Glycémie capillaire, ECG, gazométrie (hypercapnie / acidose / CO), iono (Na⁺, Ca²⁺), créat/urée, NFS, CRP, bilan hépatique, TSH si chronique.',
            'BU/ECBU (piège : bactériurie asymptomatique du sujet âgé !), radio thorax.',
            'TDM cérébral si : déficit focal, TC récent, anticoagulants, fièvre/céphalée, ou absence de cause évidente.',
            'Ponction lombaire si fièvre + suspicion de méningite / encéphalite.',
          ],
        },
      ],
    },
    {
      id: 'conf-7',
      number: 7,
      title: 'Prise en charge initiale',
      tone: 'action',
      nodes: [
        {
          id: 'conf-7-pec',
          title: 'Traiter la cause avant de sédater !',
          details: [
            'Apaisement verbal, environnement calme et éclairé, lunettes/prothèses auditives, présence d’un proche.',
            'Vitamine B1 IV (thiamine) systématique avant glucose si suspicion de dénutrition / alcoolisme (prévention Gayet-Wernicke).',
            'Éviter la contention et la sédation chimique sauf danger imminent (et utiliser les doses minimales efficaces).',
          ],
          linkToId: 'proto-contention',
        },
      ],
    },
    {
      id: 'conf-8',
      number: 8,
      title: 'Pièges & pearls',
      nodes: [
        {
          id: 'conf-8-p',
          title: 'Trois erreurs classiques',
          details: [
            'Attribuer une confusion à une « infection urinaire » sur une simple BU positive sans avoir écarté globe, déshydratation ou médicament !',
            'Donner du glucose IV à un patient dénutri/alcoolique sans vitamine B1.',
            'Oublier la possibilité d’un hématome sous-dural chronique sous anticoagulants après une chute banale passée inaperçue.',
          ],
        },
      ],
    },
    {
      id: 'conf-9',
      number: 9,
      title: 'Variantes pédiatriques',
      nodes: [
        {
          id: 'conf-9-ped',
          title: 'Chez l’enfant',
          details: [
            'Penser en premier à : hypoglycémie, intoxication accidentelle, méningo-encéphalite, TC, post-ictal, invagination intestinale (léthargie chez le nourrisson).',
          ],
        },
      ],
    },
    {
      id: 'conf-10',
      number: 10,
      title: 'Orientation & réévaluation',
      nodes: [
        {
          id: 'conf-10-or',
          title: 'Surveillance & suivi',
          details: [
            'Hospitalisation habituelle tant que la cause n’est pas identifiée et stabilisée (et la sécurité assurée).',
            'Réévaluer régulièrement l’état cognitif et la réversibilité.',
          ],
        },
      ],
    },
  ],
  sources: [
    {
      title: 'Delirium (Primer & diagnostic framework)',
      organizationOrJournal: 'The Lancet / Nature Reviews Disease Primers (Wilson JE et al.)',
      publicationYear: 2020,
      evidenceType: 'revue',
      pmidOrDoi: '33184265',
    },
    {
      title: 'Clinical practice guidelines for the prevention and management of pain, agitation/sedation, delirium (PADIS)',
      organizationOrJournal: 'Critical Care Medicine (Devlin JW et al., SCCM)',
      publicationYear: 2018,
      evidenceType: 'recommandation',
      pmidOrDoi: '30113379',
    },
  ],
  lastVerifiedAt: '2026-12-28',
};

export const POINTS_CLINIQUE_SHEETS: SheetBrick[] = [
  SHEET_MELENA,
  SHEET_DOULEUR_THORACIQUE,
  SHEET_DYSPNEE_AIGUE,
  SHEET_CONFUSION,
];
