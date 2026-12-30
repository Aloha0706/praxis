import type { EvidenceSource } from '../../core/types/knowledge';

export interface XAbcdeDifferential {
  clue: string;
  suspect: string;
  immediateAction: string;
  brickId?: string;
  brickLabel?: string;
  toolId?: string;
  toolLabel?: string;
}

export interface XAbcdeStep {
  id: 'X' | 'A' | 'B' | 'C' | 'D' | 'E';
  letter: 'X' | 'A' | 'B' | 'C' | 'D' | 'E';
  title: string;
  shortTitle: string;
  accent: string;
  goldenRule: string;
  first30s: string[];
  differentials: XAbcdeDifferential[];
}

export interface RescueCard {
  id: string;
  badge: string;
  badgeClass: string;
  title: string;
  summary: string;
  steps: string[];
  pearl: string;
  brickId?: string;
  brickLabel?: string;
  toolId?: string;
  toolLabel?: string;
}

export const XABCDE_STEPS: XAbcdeStep[] = [
  {
    id: 'X',
    letter: 'X',
    title: 'Hémorragie externe massive',
    shortTitle: 'Hémorragie',
    accent: 'border-rose-500/55 bg-rose-500/20 text-rose-100',
    goldenRule: 'Une hémorragie artérielle externe tue plus vite qu’une obstruction des voies aériennes : stopper le sang AVANT tout le reste.',
    first30s: [
      'Inspecter rapidement les membres, les zones jonctionnelles (aisselle, aine, cou) et le sol / brancard.',
      'Poser compression directe immédiate → garrot tourniquet si membre non contrôlé (noter l’HEURE exacte !).',
      'Si zone jonctionnelle non garrotable : packing hémostatique + compression manuelle maintenue.',
    ],
    differentials: [
      {
        clue: 'Saignement pulsatile rouge vif d’un membre',
        suspect: 'Lésion artérielle périphérique',
        immediateAction: 'Garrot en amont (5–8 cm au-dessus de la plaie), serrer jusqu’à arrêt complet du saignement + noter l’heure.',
      },
      {
        clue: 'Traumatisme pelvien / bassin instable + choc',
        suspect: 'Hémorragie rétropéritonéale pelvienne',
        immediateAction: 'Ceinture pelvienne centrée sur les grands trochanters (fermer le volume pelvien) + transfusion massive.',
        brickId: 'interp-transfusion',
        brickLabel: 'Transfusion / PSL',
      },
      {
        clue: 'Choc hémorragique sans saignement externe évident',
        suspect: 'Hémorragie interne (thorax, abdomen, rétropéritoine, fémur)',
        immediateAction: 'eFAST immédiat + acide tranexamique 1 g IVL < 3 h (CRASH-2) + 2 VVP gros calibre.',
        brickId: 'sheet-shock',
        brickLabel: 'Fiche Choc',
      },
    ],
  },
  {
    id: 'A',
    letter: 'A',
    title: 'Voies aériennes & rachis cervical',
    shortTitle: 'Airway',
    accent: 'border-amber-500/55 bg-amber-500/20 text-amber-100',
    goldenRule: 'Un patient qui parle clairement avec une voix normale a des voies aériennes libres (à cet instant). Tout trouble de voix, stridor ou GCS ≤ 8 impose d’anticiper la sécurisation.',
    first30s: [
      'Parler au patient : voix claire ? stridor ? gargouillis ? ronflement ? cyanose ?',
      'Ouvrir la bouche : corps étranger, sang, vomissures, œdème de langue/luette, brûlure faciale/suie.',
      'Manœuvre simple (subluxation mandibulaire si trauma, canule oropharyngée uniquement si inconscient sans réflexe nauséeux) + aspiration.',
    ],
    differentials: [
      {
        clue: 'Stridor inspiratoire + œdème lèvres/langue + urticaire ou hypotension',
        suspect: 'Anaphylaxie sévère / angio-œdème laryngé',
        immediateAction: 'Adrénaline 0,5 mg IM immédiate (cuisse externe) + O₂ MHC + appel réa/ORL (intubation précoce avant occlusion totale).',
        brickId: 'sheet-shock',
        brickLabel: 'Fiche Choc',
      },
      {
        clue: 'Gargouillis / vomissements + GCS ≤ 8',
        suspect: 'Incapacité à protéger les voies aériennes / risque d’inhalation',
        immediateAction: 'Position latérale si trauma exclu, aspiration prête, préparer ISR avec optimisation hémodynamique préalable (INTUBE).',
        toolId: 'calc-gcs',
        toolLabel: 'Score GCS',
      },
      {
        clue: 'Suies narinaires/buccales, raucité de voix, brûlure cervico-faciale',
        suspect: 'Brûlure des voies aériennes (œdème rapide)',
        immediateAction: 'Intubation précoce avant que l’œdème ne ferme la glotte (sonde non coupée, diamètre suffisant).',
        brickId: 'sheet-pain-analgesics',
        brickLabel: 'Analgésie',
      },
      {
        clue: 'Bruit de « cornage » fébrile, hypersialorrhée, position penchée en avant',
        suspect: 'Épiglottite aiguë / obstruction haute',
        immediateAction: 'NE PAS forcer l’abaisse-langue ni coucher le patient ; appel ORL + anesthésiste immédiatement.',
        brickId: 'sheet-orl-common-infections',
        brickLabel: 'Urgences ORL',
      },
    ],
  },
  {
    id: 'B',
    letter: 'B',
    title: 'Breathing — Ventilation & oxygénation',
    shortTitle: 'Ventilation',
    accent: 'border-sky-500/55 bg-sky-500/20 text-sky-100',
    goldenRule: 'Ne jamais s’arrêter au chiffre de SpO₂ : regarder la FR, le tirage, la symétrie, la capacité à parler et la capnographie/pH.',
    first30s: [
      'Compter la FR sur 15–30 s, noter SpO₂ (signal fiable ?), position trachéale, symétrie d’expansion, tirage / balancement thoraco-abdominal.',
      'Auscultation bilatérale (murmure vésiculaire, sibilants, crépitants, asymétrie) + échographie pulmonaire au lit si disponible.',
      'O₂ titré (cible 94–98 %, ou 88–92 % si BPCO hypercapnique) ; gazométrie (ABG/VBG) si détresse sévère.',
    ],
    differentials: [
      {
        clue: 'Silence auscultatoire unilatéral + tympanisme + hypotension / turgescence jugulaire',
        suspect: 'Pneumothorax suffocant (compressif)',
        immediateAction: 'EXSUFFLATION immédiate sans attendre la radio (2e EIC médioclaviculaire ou 4e–5e EIC ligne axillaire antérieure) puis drainage.',
        brickId: 'sheet-hypoxie-aigue',
        brickLabel: 'Hypoxie aiguë',
      },
      {
        clue: 'HTA sévère + crépitants bilatéraux diffus + début brutal « en flash »',
        suspect: 'OAP hypertensif (SCAPE)',
        immediateAction: 'VNI immédiate (VS-AI + PEP) + dérivés nitrés IV haute dose (sans attendre le furosémide !).',
        brickId: 'sheet-hypertensive-emergency',
        brickLabel: 'Urgence HTA / SCAPE',
      },
      {
        clue: 'Sibilants diffus puis silence auscultatoire + épuisement / hypercapnie',
        suspect: 'Asthme aigu grave (AAG) / décompensation BPCO sévère',
        immediateAction: 'Aérosols β2 + ipratropium + corticoïdes + MgSO₄ 2 g IV si AAG. Si épuisement : ventilation assistée prudente (I:E long, FR basse).',
        toolId: 'calc-pbw-ventilation',
        toolLabel: 'PBW / VT',
      },
      {
        clue: 'Hypoxémie sévère + auscultation claire + tachycardie / facteurs thromboemboliques',
        suspect: 'Embolie pulmonaire (EP) à risque élevé',
        immediateAction: 'ETT au lit (dilatation VD, septum paradoxal), angio-TDM si stable ou thrombolyse si choc réfractaire.',
        brickId: 'sheet-ep',
        brickLabel: 'Fiche EP',
      },
      {
        clue: 'Bradypnée (< 8–10/min) + myosis serré + coma calme',
        suspect: 'Overdose aux opioïdes',
        immediateAction: 'Ventilation au BAVU + titration Naloxone IV (0,04–0,4 mg répétés pour restaurer la FR sans réveiller brutalement).',
        brickId: 'sheet-toxicology-antidotes',
        brickLabel: 'Antidotes',
      },
    ],
  },
  {
    id: 'C',
    letter: 'C',
    title: 'Circulation — Hémodynamique & rythme',
    shortTitle: 'Circulation',
    accent: 'border-red-500/55 bg-red-500/20 text-red-100',
    goldenRule: 'Hypotension ≠ État de choc : regarder simultanément TRC (> 3 s), marbrures, lactates, conscience et diurèse. Un scope + ECG 12 dérivations dans les 5 minutes.',
    first30s: [
      'Prendre le pouls central : absent → DÉMARRER RCP + Chrono RCP immédiatement.',
      'Poser 2 VVP gros calibre (ou abord intra-osseux si échec rapide), prélever bilan (NFS, iono, créat, lactates, hémostase, groupe/RAI si saignement).',
      'Evaluer TRC, marbrures, TA/PAM, FC + ECG 12 dérivations + échoscopie cardiaque / IVC (RUSH).',
    ],
    differentials: [
      {
        clue: 'Absence de pouls / gasping',
        suspect: 'Arrêt cardiorespiratoire (ACR)',
        immediateAction: 'Basculer sur l’onglet « Chrono RCP » : compressions 100–120/min, DSA/défibrillation, adrénaline et recherche systématique des 5H/5T.',
        brickId: 'sheet-post-arrest',
        brickLabel: 'Post-ACR',
      },
      {
        clue: 'Choc + turgescence jugulaire + poumons clairs',
        suspect: 'Choc obstructif (tamponnade, EP massive, pneumothorax) ou infarctus VD',
        immediateAction: 'Échoscopie immédiate ! Ne PAS remplir à l’aveugle un VD dilaté ; exsuffler si PNO, drainer si tamponnade.',
        brickId: 'sheet-shock',
        brickLabel: 'Fiche Choc',
      },
      {
        clue: 'Fièvre/hypothermie + marbrures + extrémités chaudes puis froides + lactates ↑',
        suspect: 'Choc septique',
        immediateAction: 'Cristalloïdes équilibrés prudents + noradrénaline précoce (PAM ≥ 65 mmHg) + hémocultures et ATB IV 1re heure.',
        toolId: 'calc-sofa',
        toolLabel: 'Score SOFA',
      },
      {
        clue: 'Tachycardie extrême (FC > 150) ou bradycardie sévère (< 40) mal tolérée',
        suspect: 'Trouble du rythme instable',
        immediateAction: 'Tachycardie instable → cardioversion électrique synchronisée. Bradycardie instable → atropine / adrénaline / pacing.',
        brickId: 'sheet-antiarrhythmics',
        brickLabel: 'Antiarythmiques',
      },
      {
        clue: 'Douleur thoracique / ST+ ou équivalent OMI + choc',
        suspect: 'Choc cardiogénique ischémique',
        immediateAction: 'Coronarographie immédiate, noradrénaline ± dobutamine, éviter remplissage excessif et β-bloquants.',
        brickId: 'sheet-chest-pain',
        brickLabel: 'Douleur thoracique',
      },
    ],
  },
  {
    id: 'D',
    letter: 'D',
    title: 'Disability — Neurologie & métabolique',
    shortTitle: 'Neuro / Mét.',
    accent: 'border-violet-500/55 bg-violet-500/20 text-violet-100',
    goldenRule: 'AUCUN coma ni déficit neurologique ne se prend en charge sans glycémie capillaire IMMÉDIATE.',
    first30s: [
      'Glycémie capillaire à la seconde (si < 0,7 g/L ou symptomatique → resucrage IV immédiat).',
      'GCS détaillé (Y + V + M) + pupilles (taille, symétrie, réactivité) + déficit moteur focal / raideur de nuque.',
      'Rechercher signes d’imprégnation toxique (odeur, flacons, myosis/mydriase) ou morsure de langue / perte d’urine.',
    ],
    differentials: [
      {
        clue: 'Sueurs, agitation, déficit focal ou coma + glycémie basse',
        suspect: 'Hypoglycémie sévère',
        immediateAction: 'G30 % ou G10 % IV immédiat + thiamine B1 si terrain dénutri/alcool + octréotide si sulfamides.',
        brickId: 'sheet-hypoglycemia',
        brickLabel: 'Hypoglycémie',
      },
      {
        clue: 'Anisocorie / mydriase unilatérale + coma / HTA + bradycardie (Cushing)',
        suspect: 'Engagement cérébral / HTIC aiguë',
        immediateAction: 'Tête à 30°, normocapnie, mannitol ou NaCl hypertonique en bolus IV, TDM cérébral immédiat + avis neurochir.',
        brickId: 'sheet-head-trauma',
        brickLabel: 'Trauma crânien',
      },
      {
        clue: 'Convulsions > 5 min ou crises successives sans reprise de conscience',
        suspect: 'État de mal épileptique (EME)',
        immediateAction: 'Benzodiazépine IV (clonazépam / midazolam) en 1re ligne puis antiépileptique de 2e ligne (lévétiracétam / valproate / phosphénytoïne).',
        toolId: 'calc-gcs',
        toolLabel: 'Score GCS',
      },
      {
        clue: 'Fièvre + confusion / raideur de nuque / purpura',
        suspect: 'Méningite bactérienne / encéphalite / purpura fulminans',
        immediateAction: 'Hémocultures + dexaméthasone 10 mg IV + C3G IV (± amoxicilline / aciclovir) AVANT tout scanner !',
        brickId: 'sheet-meningitis-encephalitis',
        brickLabel: 'Méningite / Encéphalite',
      },
      {
        clue: 'Dyspnée de Kussmaul + haleine acétonique + hyperglycémie',
        suspect: 'Acidocétose diabétique (ACD) ou syndrome hyperosmolaire',
        immediateAction: 'Remplissage cristalloïde équilibré + vérifier K⁺ AVANT de débuter l’insuline IVSE.',
        brickId: 'sheet-dka-hhs',
        brickLabel: 'ACD & EHH',
      },
    ],
  },
  {
    id: 'E',
    letter: 'E',
    title: 'Exposition, environnement & réévaluation',
    shortTitle: 'Exposition',
    accent: 'border-emerald-500/55 bg-emerald-500/20 text-emerald-100',
    goldenRule: 'Exposer complètement pour ne rien rater (purpura, plaie dorsale, hématome), mais RECOUVRIR immédiatement pour prévenir l’hypothermie.',
    first30s: [
      'Déshabiller en préservant la pudeur et la thermie ; retourner en bloc si contexte traumatique (palper le rachis et le dos).',
      'Mesurer la température centrale (hypothermie < 35 °C ? hyperthermie maligne / coup de chaleur > 40 °C ?).',
      'Réévaluer systématiquement X-ABCDE après CHAQUE intervention et préparer l’orientation (bloc, coro, scanner, réa).',
    ],
    differentials: [
      {
        clue: 'Purpura extensif / nécrotique ≥ 3 mm + fièvre',
        suspect: 'Purpura fulminans',
        immediateAction: 'Ceftriaxone IV/IM IMMÉDIATE (1–2 g adulte) sans attendre ni hémoculture ni PL + remplissage.',
        brickId: 'sheet-thrombocytopenia-purpura',
        brickLabel: 'Purpuras',
      },
      {
        clue: 'Température < 32–35 °C + bradycardie / onde J d’Osborn',
        suspect: 'Hypothermie sévère',
        immediateAction: 'Réchauffement actif/passif selon stade, manipulations douces (risque FV !), éviter adrénaline/chocs répétés < 30 °C.',
      },
      {
        clue: 'Douleur cutanée disproportionnée, bulles hémorragiques, lividité',
        suspect: 'Fasciite nécrosante (DHBN)',
        immediateAction: 'Traçage au feutre + appel CHIRURGIEN immédiat + trithérapie anti-toxinique (ZÉRO AINS !).',
        brickId: 'sheet-necrotizing-ssti',
        brickLabel: 'DHBN / Fasciite',
      },
      {
        clue: 'Température > 40 °C + confusion / peau sèche ou rigidité musculaire',
        suspect: 'Coup de chaleur / syndrome sérotoninergique / malin des neuroleptiques',
        immediateAction: 'Refroidissement actif rapide + hydratation + benzodiazépine si agitation/rigidité ; discuter dantrolène selon étiologie.',
      },
    ],
  },
];

export const RESCUE_CARDS: RescueCard[] = [
  {
    id: 'rescue-hemorrhage',
    badge: 'X · CRASH-2',
    badgeClass: 'border-rose-500/45 bg-rose-500/20 text-rose-200',
    title: 'Hémorragie massive & protocole transfusionnel',
    summary: 'Casser la triade létale (hypothermie, acidose, coagulopathie) et éviter l’hypocalcémie.',
    steps: [
      'Ratio initial 1 CGR : 1 PFC : 1 unité plaquettes (ou concentré selon protocole local) + fibrinogène si < 1,5–2 g/L.',
      'Acide tranexamique (Exacyl) 1 g IVL sur 10 min dans les 3 h puis 1 g IVSE sur 8 h (CRASH-2 / CRASH-3).',
      'Calcium ionisé cible ≥ 1,0–1,1 mmol/L (chlorure ou gluconate de calcium IV dès transfusion massive : chélation par le citrate !).',
      'Réchauffement des fluides + contrôle chirurgical ou radio-interventionnel précoce ; hypotensive resuscitation prudente (hors TC grave).',
    ],
    pearl: 'Un hématocrite ou une hémoglobine normale à H0 n’exclut JAMAIS une hémorragie cataclysmique en cours.',
    brickId: 'interp-transfusion',
    brickLabel: 'Transfusion / PSL',
  },
  {
    id: 'rescue-isr',
    badge: 'A · INTUBE 2021',
    badgeClass: 'border-amber-500/45 bg-amber-500/20 text-amber-200',
    title: 'ISR sécurisée & prévention du collapsus post-IOT',
    summary: 'Optimiser l’oxygénation ET l’hémodynamique AVANT d’endormir le patient.',
    steps: [
      'Pré-oxygénation 3–5 min (VNI / OHD / MHC + oxygénation apnéique) et matériel d’aspiration + vide/bougie/masque laryngé prêts.',
      'Pré-remplissage modéré si hypovolémie + vasopresseur prêt en ligne (noradrénaline IVSE débutée avant induction si PAM limite / choc).',
      'Hypnotique adapté à l’hémodynamique : kétamine (1–2 mg/kg IV) ou étomidate (0,2–0,3 mg/kg IV) chez le patient instable (éviter propofol pleine dose !).',
      'Curare d’action rapide : succinylcholine 1 mg/kg IV (CI hyperK⁺, immobilisation prolongée, brûlé > 24 h) OU rocuronium 1,2 mg/kg IV.',
      'Si échec d’intubation : ventiler au BAVU, masque laryngé (2e génération) → si scénario « impossible d’intuber / impossible d’oxygéner » (CICO) : cricothyroïdotomie chirurgicale.',
    ],
    pearl: 'L’intubation elle-même déclenche un collapsus dans ~40 % des IOT de réanimation/déchocage (étude INTUBE, JAMA 2021) : anticiper la noradrénaline !',
  },
  {
    id: 'rescue-resp',
    badge: 'B · Ventilation',
    badgeClass: 'border-sky-500/45 bg-sky-500/20 text-sky-200',
    title: 'Réglages initiaux de ventilation protectrice',
    summary: 'Éviter le volotraumatisme et l’auto-PEP dès le branchement au respirateur.',
    steps: [
      'Calculer le poids idéal théorique (PBW) selon la taille et le sexe : VT 6–8 mL/kg PBW (jamais sur le poids réel !).',
      'Hypoxémie / SDRA : PEP ≥ 5–8 cmH₂O titrée, pression plateau ≤ 30 cmH₂O, driving pressure (Pplat − PEP) < 15 cmH₂O.',
      'Obstructif (AAG / BPCO) : FR basse (10–14/min), rapport I:E long (1:3 à 1:5), PEP faible (0–5 cmH₂O) pour laisser expirer et éviter l’auto-PEP.',
      'Titrer la FiO₂ pour SpO₂ 92–96 % (94–98 % post-ACR ; 88–92 % BPCO hypercapnique).',
    ],
    pearl: 'Toujours vérifier la position de la sonde sur la courbe d’ETCO₂ continue et l’auscultation bilatérale.',
    toolId: 'calc-pbw-ventilation',
    toolLabel: 'Calculer PBW / VT',
  },
  {
    id: 'rescue-acls',
    badge: 'C · ERC / ACLS',
    badgeClass: 'border-red-500/45 bg-red-500/20 text-red-200',
    title: 'Arrêt cardiorespiratoire (ACR) — Algorithme adulte',
    summary: 'Compressions de haute qualité ininterrompues, défibrillation précoce & traitement des causes réversibles.',
    steps: [
      'Rythme choquable (FV / TV sans pouls) : choc biphasique immédiat (150–200 J) → reprise RCP 2 min immédiate. Adrénaline 1 mg IV/IO + Amiodarone 300 mg IV après le 3e choc (150 mg après le 5e).',
      'Rythme non choquable (asystolie / AESP) : adrénaline 1 mg IV/IO dès que possible puis toutes les 3–5 min + RCP 2 min continue.',
      'Chercher et traiter activement les 5H / 5T à chaque cycle.',
      'Dès ROSC : normoxie (SpO₂ 94–98 %), normocapnie, ECG 12 dérivations, PAM ≥ 65 mmHg, prévention fièvre (≤ 37,5 °C).',
    ],
    pearl: 'La qualité des compressions (100–120/min, 5–6 cm, relâchement complet, interruptions < 5 s) et la défibrillation précoce pèsent plus que tous les médicaments.',
    brickId: 'sheet-post-arrest',
    brickLabel: 'Soins post-ACR',
  },
  {
    id: 'rescue-neuro',
    badge: 'D · Neuro',
    badgeClass: 'border-violet-500/45 bg-violet-500/20 text-violet-200',
    title: 'État de mal épileptique & HTIC aiguë',
    summary: 'Couper la crise vite et préserver la pression de perfusion cérébrale.',
    steps: [
      'EME (> 5 min) : 1re ligne benzodiazépine IV (clonazépam 1 mg ou midazolam) renouvelable à 5 min.',
      '2e ligne (si persistance) : lévétiracétam 60 mg/kg (max 4,5 g), valproate 40 mg/kg (CI grossesse/femme en âge de procréer !) ou phosphénytoïne.',
      'HTIC / engagement : tête à 30°, cou dans l’axe, normocapnie (PaCO₂ 35–40 mmHg), bolus NaCl hypertonique ou mannitol IV, éviter hypotonie et hyperthermie.',
    ],
    pearl: 'Toujours vérifier la glycémie capillaire, la natrémie et éliminer une grossesse (éclampsie = MgSO₄ !) devant un EME.',
    toolId: 'calc-gcs',
    toolLabel: 'Score GCS',
  },
];

export const FIVE_H_FIVE_T = [
  { id: 'h-hypoxie', group: '5H', label: 'Hypoxie (VA, IOT, O₂ 100 %)' },
  { id: 'h-hypovolemie', group: '5H', label: 'Hypovolémie (saignement, choc)' },
  { id: 'h-hydrogene', group: '5H', label: 'Hydrogène / Acidose sévère (pH < 7,1)' },
  { id: 'h-hypo-hyperk', group: '5H', label: 'Hypo / Hyperkaliémie (ionogramme)' },
  { id: 'h-hypothermie', group: '5H', label: 'Hypothermie (< 35 °C)' },
  { id: 't-tension', group: '5T', label: 'Pneumothorax compressif (Tension)' },
  { id: 't-tamponnade', group: '5T', label: 'Tamponnade cardiaque' },
  { id: 't-toxiques', group: '5T', label: 'Toxiques (βB, ICa, ADT, opioïdes…)' },
  { id: 't-sca', group: '5T', label: 'Thrombose coronaire (SCA / IDM)' },
  { id: 't-ep', group: '5T', label: 'Thrombose pulmonaire (EP massive)' },
];

export const RESUS_SOURCES: EvidenceSource[] = [
  {
    title: 'ATLS — Advanced Trauma Life Support (10th Edition)',
    organizationOrJournal: 'American College of Surgeons',
    publicationYear: 2018,
    evidenceType: 'recommandation',
  },
  {
    title: 'European Resuscitation Council Guidelines 2021: Adult Advanced Life Support',
    organizationOrJournal: 'Resuscitation (ERC)',
    publicationYear: 2021,
    evidenceType: 'recommandation',
  },
  {
    title: 'Intubation Practices and Adverse Peri-intubation Events in Critically Ill Patients (INTUBE)',
    organizationOrJournal: 'JAMA (Russotto V et al.)',
    publicationYear: 2021,
    evidenceType: 'cohorte',
  },
  {
    title: 'Effects of tranexamic acid on death, vascular occlusive events, and blood transfusion in trauma patients (CRASH-2)',
    organizationOrJournal: 'The Lancet',
    publicationYear: 2010,
    evidenceType: 'essai-randomise',
  },
  {
    title: 'Recommandations formalisées d’experts — Intubation difficile et ISR',
    organizationOrJournal: 'SFAR',
    publicationYear: 2018,
    evidenceType: 'recommandation',
  },
];
