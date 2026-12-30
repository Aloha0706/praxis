/**
 * Moteur pur — Estimateur toxicocinétique : pic plasmatique (Tmax) & épuration (3×t½ / 5×t½).
 * Approche pragmatique pour l'anticipation aux urgences / déchocage (mono- ou poly-intoxication).
 * Zéro donnée stockée. Zéro NaN / Infinity.
 * Sources : Goldfrank's Toxicologic Emergencies (11e éd.), SRLF/SFMU, ANSM/RCP.
 */

export type ToxDrugGroup =
  | 'bzd'
  | 'antidepressant'
  | 'antipsychotic'
  | 'betablocker'
  | 'illicit'
  | 'other';

export interface ToxDrugPreset {
  id: string;
  name: string;
  drugClass: string;
  group: ToxDrugGroup;
  tmaxMinH: number;
  tmaxMaxH: number;
  overdoseTmaxMaxH: number;
  halfLifeMinH: number;
  halfLifeMaxH: number;
  isDefaultXr?: boolean;
  isCnsDepressant?: boolean;
  isQtOrQrsRisk?: boolean;
  hasDelayedToxicityTrap?: boolean;
  activeMetaboliteNote?: string;
  clinicalPearl: string;
  overdoseSigns: readonly string[];
  antidoteOrAction: string;
}

export const TOX_DRUG_GROUP_LABELS: Record<ToxDrugGroup, string> = {
  bzd: 'Benzodiazépines & Hypnotiques Z',
  antidepressant: 'Antidépresseurs (ISRS / IRSNA / ADT)',
  antipsychotic: 'Antipsychotiques & Antihistaminiques',
  betablocker: 'Bêta-bloquants',
  illicit: 'Drogues & Stupéfiants',
  other: 'Antalgiques & Thymorégulateurs',
};

export const TOX_DRUG_PRESETS: readonly ToxDrugPreset[] = [
  {
    id: 'oxazepam',
    name: 'Oxazépam (Séresta®)',
    drugClass: 'Benzodiazépine (action intermédiaire)',
    group: 'bzd',
    tmaxMinH: 2,
    tmaxMaxH: 4,
    overdoseTmaxMaxH: 6,
    halfLifeMinH: 5,
    halfLifeMaxH: 15,
    isCnsDepressant: true,
    clinicalPearl:
      'Glucuroconjugaison directe : pas de métabolite actif, tolérance hépatique plus favorable — mais synergie majeure avec l’alcool.',
    overdoseSigns: [
      'Somnolence, dysarthrie, ataxie, hypotonie, coma calme (myorelaxation)',
      'Dépression respiratoire modérée isolée — MAIS majeure si alcool / opioïde associé',
      'Hypotension légère et hypothermie possibles en intoxication profonde',
    ],
    antidoteOrAction:
      'Support ventilatoire & surveillance GCS/FR/SpO₂. Flumazénil réservé à de rares cas sélectionnés — CONTRE-INDIQUÉ si co-ingestion pro-convulsivante (ADT, tramadol, venlafaxine), épilepsie ou dépendance chronique aux BZD.',
  },
  {
    id: 'lorazepam',
    name: 'Lorazépam (Témesta®)',
    drugClass: 'Benzodiazépine (action intermédiaire)',
    group: 'bzd',
    tmaxMinH: 1.5,
    tmaxMaxH: 2.5,
    overdoseTmaxMaxH: 5,
    halfLifeMinH: 10,
    halfLifeMaxH: 20,
    isCnsDepressant: true,
    clinicalPearl:
      'Pas de métabolite actif. Sédation potentiellement prolongée si prise massive ou co-ingestion d’alcool.',
    overdoseSigns: [
      'Somnolence, confusion, dysarthrie, ataxie, coma hypotonique',
      'Dépression respiratoire (risque multiplié si éthanol ou opioïde)',
      'Réactions paradoxales possibles (agitation initiale chez sujet âgé / enfant)',
    ],
    antidoteOrAction:
      'Support respiratoire + position latérale de sécurité / intubation si GCS ≤ 8. Flumazénil contre-indiqué si dépendance chronique, épilepsie ou co-ingestion d’ADT / tramadol / venlafaxine.',
  },
  {
    id: 'alprazolam',
    name: 'Alprazolam (Xanax®)',
    drugClass: 'Benzodiazépine',
    group: 'bzd',
    tmaxMinH: 1,
    tmaxMaxH: 2,
    overdoseTmaxMaxH: 4,
    halfLifeMinH: 10,
    halfLifeMaxH: 15,
    isCnsDepressant: true,
    clinicalPearl:
      'Absorption relativement rapide ; attention à la forme LP si précisée sur la boîte (pic nettement retardé).',
    overdoseSigns: [
      'Sédation profonde, coma calme, dysarthrie, ataxie',
      'Dépression respiratoire (potentiellement plus marquée que d’autres BZD en surdosage)',
      'Bradycardie ou hypotension modérées possibles',
    ],
    antidoteOrAction:
      'Surveillance GCS/FR/SpO₂, oxygénation/ventilation si besoin. Éviter le flumazénil si risque de sevrage ou co-ingestion pro-convulsivante.',
  },
  {
    id: 'bromazepam',
    name: 'Bromazépam (Lexomil®)',
    drugClass: 'Benzodiazépine',
    group: 'bzd',
    tmaxMinH: 1,
    tmaxMaxH: 4,
    overdoseTmaxMaxH: 6,
    halfLifeMinH: 15,
    halfLifeMaxH: 20,
    isCnsDepressant: true,
    activeMetaboliteNote: 'Métabolite actif : 3-OH-bromazépam prolongeant la sédation.',
    clinicalPearl:
      'Surveillance prolongée en cas de co-ingestion d’éthanol ou de sujet âgé.',
    overdoseSigns: [
      'Somnolence prolongée, coma calme hypotonique, ataxie',
      'Dépression respiratoire surtout si alcool / opioïde co-ingéré',
      'Amnésie antérograde et confusion au réveil',
    ],
    antidoteOrAction:
      'Traitement symptomatique et surveillance prolongée (métabolite actif). Flumazénil uniquement en milieu réanimatoire si absence formelle de contre-indication.',
  },
  {
    id: 'diazepam',
    name: 'Diazépam (Valium®)',
    drugClass: 'Benzodiazépine (longue action)',
    group: 'bzd',
    tmaxMinH: 0.5,
    tmaxMaxH: 2,
    overdoseTmaxMaxH: 4,
    halfLifeMinH: 20,
    halfLifeMaxH: 50,
    isCnsDepressant: true,
    activeMetaboliteNote:
      'Métabolite actif nordiazépam (desméthyldiazépam) : t½ 50–100 h ! Accumulation et sédation très prolongées.',
    clinicalPearl:
      'Effet clinique initial parfois bref (redistribution) avant réveil retardé sous l’effet du métabolite actif.',
    overdoseSigns: [
      'Somnolence puis coma calme très prolongé (nordiazépam)',
      'Hypotonie, dysarthrie, dépression respiratoire (majeure si co-ingestion)',
      'Hypothermie possible si coma prolongé',
    ],
    antidoteOrAction:
      'Surveillance prolongée (ré-endormissement possible). Pas de flumazénil systématique (t½ très inférieure à celle du nordiazépam → récidive de sédation).',
  },
  {
    id: 'clorazepate',
    name: 'Clorazépate (Tranxène®)',
    drugClass: 'Benzodiazépine (très longue action)',
    group: 'bzd',
    tmaxMinH: 1,
    tmaxMaxH: 2,
    overdoseTmaxMaxH: 4,
    halfLifeMinH: 30,
    halfLifeMaxH: 100,
    isCnsDepressant: true,
    activeMetaboliteNote:
      'Prodrogue du desméthyldiazépam (t½ 30–100 h) : réveil potentiellement très tardif.',
    clinicalPearl:
      'En surdosage massif, prévoir une surveillance de plusieurs jours chez le sujet âgé ou hépatopathe.',
    overdoseSigns: [
      'Coma calme prolongé, somnolence résiduelle sur plusieurs jours',
      'Ataxie, dysarthrie, dépression respiratoire majorée par l’alcool',
      'Risque d’encombrement bronchique / inhalation chez sujet âgé',
    ],
    antidoteOrAction:
      'Support respiratoire et prévention des complications de décubitus / inhalation. Surveillance prolongée.',
  },
  {
    id: 'clonazepam',
    name: 'Clonazépam (Rivotril®)',
    drugClass: 'Benzodiazépine (longue action)',
    group: 'bzd',
    tmaxMinH: 1,
    tmaxMaxH: 4,
    overdoseTmaxMaxH: 6,
    halfLifeMinH: 20,
    halfLifeMaxH: 50,
    isCnsDepressant: true,
    clinicalPearl:
      'Demie-vie longue : ne pas se fier à une brève amélioration transitoire (attention au flumazénil contre-indiqué si épilepsie ou ADT co-ingéré).',
    overdoseSigns: [
      'Sédation / coma calme fluctuant prolongé',
      'Ataxie marquée, hypotonie, dépression respiratoire si poly-intoxication',
      'Bradycardie et hypotension discrètes possibles',
    ],
    antidoteOrAction:
      'Surveillance prolongée GCS/FR/SpO₂. Flumazénil STRICTEMENT contre-indiqué chez le patient épileptique traité par clonazépam (état de mal !).',
  },
  {
    id: 'zolpidem',
    name: 'Zolpidem (Stilnox®)',
    drugClass: 'Hypnotique Z',
    group: 'bzd',
    tmaxMinH: 0.5,
    tmaxMaxH: 3,
    overdoseTmaxMaxH: 4,
    halfLifeMinH: 1.5,
    halfLifeMaxH: 4,
    isCnsDepressant: true,
    clinicalPearl:
      'Pic rapide et t½ courte : si coma prolongé ou profond, suspecter fortement une co-ingestion cachée (alcool, BZD, opioïde).',
    overdoseSigns: [
      'Somnolence rapide, confusion, hallucinations / somnambulisme',
      'Coma habituellement bref en monothérapie (plus profond si alcool)',
      'Nausées, vomissements, dépression respiratoire rare isolée',
    ],
    antidoteOrAction:
      'Surveillance simple jusqu’au réveil clinique complet. Rechercher une co-ingestion si sédation > 6 h.',
  },
  {
    id: 'zopiclone',
    name: 'Zopiclone (Imovane®)',
    drugClass: 'Hypnotique Z',
    group: 'bzd',
    tmaxMinH: 1.5,
    tmaxMaxH: 2,
    overdoseTmaxMaxH: 4,
    halfLifeMinH: 4,
    halfLifeMaxH: 6,
    isCnsDepressant: true,
    clinicalPearl:
      'Épuration plus rapide que les BZD classiques ; toujours vérifier une co-ingestion.',
    overdoseSigns: [
      'Somnolence, ataxie, dysarthrie, coma léger à modéré',
      'Goût métallique, nausées, confusion',
      'Dépression respiratoire surtout si éthanol / opioïde associé',
    ],
    antidoteOrAction:
      'Traitement symptomatique, surveillance clinique et ECG (rechercher co-ingestion).',
  },
  {
    id: 'hydroxyzine',
    name: 'Hydroxyzine (Atarax®)',
    drugClass: 'Antihistaminique H1 / Anticholinergique',
    group: 'antipsychotic',
    tmaxMinH: 2,
    tmaxMaxH: 2,
    overdoseTmaxMaxH: 5,
    halfLifeMinH: 14,
    halfLifeMaxH: 25,
    isCnsDepressant: true,
    isQtOrQrsRisk: true,
    clinicalPearl:
      'Syndrome anticholinergique (retardant la vidange gastrique !) + risque d’allongement QTc / torsades → ECG + scope.',
    overdoseSigns: [
      'Tachycardie sinusale + allongement du QTc (risque de torsades de pointes)',
      'Syndrome anticholinergique : mydriase, bouche sèche, rétention aiguë d’urine, iléus, confusion/agitation',
      'Somnolence ou coma, convulsions possibles en surdosage massif',
    ],
    antidoteOrAction:
      'ECG + scope systématiques, correction K⁺ / Mg²⁺ (MgSO₄ si torsades). BZD en cas d’agitation sévère ou de convulsions.',
  },
  {
    id: 'cyamemazine',
    name: 'Cyamémazine (Tercian®)',
    drugClass: 'Neuroleptique phénothiazinique',
    group: 'antipsychotic',
    tmaxMinH: 1,
    tmaxMaxH: 3,
    overdoseTmaxMaxH: 6,
    halfLifeMinH: 10,
    halfLifeMaxH: 15,
    isCnsDepressant: true,
    isQtOrQrsRisk: true,
    clinicalPearl:
      'Effet sédatif + anticholinergique + hypotension orthostatique + risque QTc → ECG répété obligatoire.',
    overdoseSigns: [
      'Sédation profonde / coma, syndrome extrapyramidal / dystonie aiguë',
      'Tachycardie sinusale, hypotension orthostatique / vasoplégique (blocage α1)',
      'Allongement du QTc, syndrome anticholinergique (mydriase, RAU)',
    ],
    antidoteOrAction:
      'Remplissage cristalloïde si hypotension, ECG répété + scope, surveillance K⁺ / Mg²⁺. Bipéridène / tropatépine si dystonie aiguë.',
  },
  {
    id: 'quetiapine',
    name: 'Quétiapine (Xeroquel®)',
    drugClass: 'Antipsychotique atypique',
    group: 'antipsychotic',
    tmaxMinH: 1.5,
    tmaxMaxH: 6,
    overdoseTmaxMaxH: 10,
    halfLifeMinH: 6,
    halfLifeMaxH: 12,
    isCnsDepressant: true,
    isQtOrQrsRisk: true,
    clinicalPearl:
      'En surdosage massif : risque de pharmacobézoard / libération prolongée (pic tardif > 10 h !), hypotension α1 et QTc long.',
    overdoseSigns: [
      'Tachycardie sinusale très fréquente (100–140/min) + hypotension α1',
      'Coma / sédation profonde, délire anticholinergique (mydriase, RAU, iléus)',
      'Allongement du QTc (plus rarement QRS large en surdosage massif), convulsions possibles',
    ],
    antidoteOrAction:
      'Remplissage IV + noradrénaline si hypotension réfractaire (éviter adrénaline seule : effet β2 paradoxal !). ECG répété + scope prolongé (pic tardif si LP).',
  },
  {
    id: 'paroxetine',
    name: 'Paroxétine (Deroxat®)',
    drugClass: 'ISRS',
    group: 'antidepressant',
    tmaxMinH: 3,
    tmaxMaxH: 8,
    overdoseTmaxMaxH: 10,
    halfLifeMinH: 15,
    halfLifeMaxH: 24,
    isCnsDepressant: true,
    clinicalPearl:
      'Cinétique non linéaire en surdosage (auto-inhibition CYP2D6) : surveillance du syndrome sérotoninergique, sédation, tremblements et nausées.',
    overdoseSigns: [
      'Somnolence / sédation, nausées, vomissements, vertiges',
      'Tremblements, mydriase, tachycardie sinusale modérée',
      'Syndrome sérotoninergique (clonus, hyperréflexie, fièvre, agitation) surtout si co-ingestion',
    ],
    antidoteOrAction:
      'Traitement symptomatique + ECG + surveillance. BZD + refroidissement si syndrome sérotoninergique (cyproheptadine en réa si sévère).',
  },
  {
    id: 'sertraline',
    name: 'Sertraline (Zoloft®)',
    drugClass: 'ISRS',
    group: 'antidepressant',
    tmaxMinH: 4,
    tmaxMaxH: 8,
    overdoseTmaxMaxH: 10,
    halfLifeMinH: 22,
    halfLifeMaxH: 36,
    clinicalPearl:
      'Risque modéré en monothérapie mais syndrome sérotoninergique si co-ingestion (tramadol, venlafaxine, IMAO). Surveillance clinique et ECG.',
    overdoseSigns: [
      'Nausées, vomissements, somnolence, agitation, tremblements',
      'Tachycardie sinusale légère, mydriase',
      'Syndrome sérotoninergique si association à d’autres sérotoninergiques',
    ],
    antidoteOrAction:
      'Surveillance clinique + ECG. BZD si agitation / hyperréflexie sérotoninergique.',
  },
  {
    id: 'escitalopram',
    name: 'Escitalopram / Citalopram (Seroplex® / Seropram®)',
    drugClass: 'ISRS (risque QTc)',
    group: 'antidepressant',
    tmaxMinH: 2,
    tmaxMaxH: 4,
    overdoseTmaxMaxH: 6,
    halfLifeMinH: 27,
    halfLifeMaxH: 36,
    isQtOrQrsRisk: true,
    clinicalPearl:
      'PIÈGE CARDIAQUE : allongement QTc dose-dépendant et risque de torsades de pointes retardées → ECG + scope obligatoires (surveiller K⁺ / Mg²⁺).',
    overdoseSigns: [
      'Allongement du QTc dose-dépendant → torsades de pointes parfois RETARDÉES',
      'Tachycardie sinusale (ou bradycardie), convulsions',
      'Somnolence, tremblements, vomissements, syndrome sérotoninergique',
    ],
    antidoteOrAction:
      'Scope + ECG répétés prolongés (≥ 24 h si dose importante). Corriger K⁺ (> 4,0) et Mg²⁺ (MgSO₄ IV si QTc > 500 ms ou torsades).',
  },
  {
    id: 'fluoxetine',
    name: 'Fluoxétine (Prozac®)',
    drugClass: 'ISRS (très longue t½)',
    group: 'antidepressant',
    tmaxMinH: 6,
    tmaxMaxH: 8,
    overdoseTmaxMaxH: 12,
    halfLifeMinH: 48,
    halfLifeMaxH: 144,
    activeMetaboliteNote:
      'Métabolite actif norfluoxétine : t½ de 4 à 16 JOURS ! Épuration extrêmement lente et risque d’interactions sérotoninergiques prolongé.',
    clinicalPearl:
      'Ne pas négliger le risque d’interaction sérotoninergique même plusieurs jours après la prise.',
    overdoseSigns: [
      'Nausées, vomissements, agitation, somnolence, tremblements',
      'Tachycardie sinusale, allongement QTc modéré possible',
      'Syndrome sérotoninergique retardé / prolongé (norfluoxétine)',
    ],
    antidoteOrAction:
      'Traitement symptomatique + ECG + BZD si agitation / clonus. Éviter tout médicament sérotoninergique pendant plusieurs jours.',
  },
  {
    id: 'amitriptyline',
    name: 'Amitriptyline (Laroxyl®)',
    drugClass: 'Antidépresseur tricyclique (ADT)',
    group: 'antidepressant',
    tmaxMinH: 2,
    tmaxMaxH: 6,
    overdoseTmaxMaxH: 12,
    halfLifeMinH: 10,
    halfLifeMaxH: 28,
    isCnsDepressant: true,
    isQtOrQrsRisk: true,
    clinicalPearl:
      'URGENCE TOXICOLOGIQUE : effet stabilisant de membrane → QRS ≥ 100 ms / onde R en aVR → HCO₃⁻ 8,4 % IV ! Ralentit fortement la vidange gastrique (pic retardé).',
    overdoseSigns: [
      'Tachycardie sinusale, élargissement QRS ≥ 100 ms, onde R > 3 mm en aVR, arythmies ventriculaires',
      'Hypotension sévère / choc cardiogénique',
      'Coma, convulsions précoces, syndrome anticholinergique majeur (mydriase, RAU, iléus)',
    ],
    antidoteOrAction:
      'BICARBONATE DE SODIUM 8,4 % IV (1–2 mEq/kg bolus puis entretien si QRS ≥ 100 ms ou trouble du rythme, cible pH 7,45–7,55). BZD si convulsions. Flumazénil formellement contre-indiqué !',
  },
  {
    id: 'venlafaxine',
    name: 'Venlafaxine (Effexor® LP)',
    drugClass: 'IRSNA (forme LP standard)',
    group: 'antidepressant',
    tmaxMinH: 5,
    tmaxMaxH: 9,
    overdoseTmaxMaxH: 12,
    halfLifeMinH: 5,
    halfLifeMaxH: 11,
    isDefaultXr: true,
    isQtOrQrsRisk: true,
    clinicalPearl:
      'Forme LP par défaut en France : pic tardif ! Risque de convulsions, syndrome sérotoninergique, tachycardie et élargissement QRS/QTc.',
    overdoseSigns: [
      'Tachycardie sinusale régulière très fréquente (100–140/min, effet noradrénergique !)',
      'HTA initiale puis hypotension / choc cardiogénique en prise massive',
      'Mydriase, tremblements, syndrome sérotoninergique (clonus, hyperthermie)',
      'Convulsions parfois RETARDÉES (forme LP) et élargissement QRS / QTc',
    ],
    antidoteOrAction:
      'ECG + scope prolongés (forme LP). BZD en 1re intention si agitation, tachycardie/HTA sévère ou convulsions. HCO₃⁻ 8,4 % IV si QRS ≥ 100 ms. Flumazénil contre-indiqué !',
  },
  {
    id: 'propranolol',
    name: 'Propranolol (Avlocardyl®)',
    drugClass: 'Bêta-bloquant non sélectif (stabilisant de membrane)',
    group: 'betablocker',
    tmaxMinH: 1,
    tmaxMaxH: 2,
    overdoseTmaxMaxH: 4,
    halfLifeMinH: 3,
    halfLifeMaxH: 6,
    isCnsDepressant: true,
    isQtOrQrsRisk: true,
    clinicalPearl:
      'HAUT RISQUE : effet stabilisant de membrane (QRS large → HCO₃⁻ 8,4 % IV), choc cardiogénique, convulsions, hypoglycémie → glucagon / insuline euglycémique haute dose (HIE).',
    overdoseSigns: [
      'Bradycardie sévère, BAV, hypotension / choc cardiogénique',
      'Élargissement du QRS (effet stabilisant de membrane majeur !)',
      'Coma, convulsions précoces, bronchospasme, hypoglycémie',
    ],
    antidoteOrAction:
      'Atropine souvent insuffisante → Glucagon IV + Insuline euglycémique haute dose (HIE) + vasopresseurs/inotropes. HCO₃⁻ 8,4 % IV si QRS ≥ 100 ms.',
  },
  {
    id: 'bisoprolol',
    name: 'Bisoprolol (Cardensiel®)',
    drugClass: 'Bêta-bloquant cardiosélectif',
    group: 'betablocker',
    tmaxMinH: 2,
    tmaxMaxH: 4,
    overdoseTmaxMaxH: 6,
    halfLifeMinH: 10,
    halfLifeMaxH: 12,
    clinicalPearl:
      'La cardiosélectivité β1 est perdue en surdosage massif : risque de bradycardie sévère, hypotension, BAV et bronchospasme.',
    overdoseSigns: [
      'Bradycardie sinusale, BAV de haut degré',
      'Hypotension, choc cardiogénique en prise massive',
      'Hypoglycémie (signes masqués !) et bronchospasme (perte de sélectivité β1)',
    ],
    antidoteOrAction:
      'Atropine + remplissage ; si choc réfractaire : Glucagon IV, Insuline euglycémique haute dose (HIE), adrénaline/noradrénaline. Contrôler glycémie.',
  },
  {
    id: 'metoprolol',
    name: 'Métoprolol (Seloken® / Lopressor®)',
    drugClass: 'Bêta-bloquant cardiosélectif',
    group: 'betablocker',
    tmaxMinH: 1,
    tmaxMaxH: 2,
    overdoseTmaxMaxH: 6,
    halfLifeMinH: 3,
    halfLifeMaxH: 7,
    clinicalPearl:
      'Bradycardie, hypotension, choc cardiogénique et hypoglycémie possible ; cocher LP si forme à libération prolongée.',
    overdoseSigns: [
      'Bradycardie, BAV, hypotension, choc cardiogénique',
      'Somnolence, hypoglycémie, bronchospasme',
      'Survenue retardée si forme LP (Lopressor® LP / Seloken® LP)',
    ],
    antidoteOrAction:
      'Support hémodynamique, Glucagon IV, Insuline euglycémique haute dose (HIE) si choc sévère. Surveillance prolongée si forme LP.',
  },
  {
    id: 'sotalol',
    name: 'Sotalol (Sotalex®)',
    drugClass: 'Bêta-bloquant + Classe III (risque QTc)',
    group: 'betablocker',
    tmaxMinH: 2.5,
    tmaxMaxH: 4,
    overdoseTmaxMaxH: 6,
    halfLifeMinH: 10,
    halfLifeMaxH: 20,
    isQtOrQrsRisk: true,
    clinicalPearl:
      'URGENCE RYTHMIQUE : associe blocage β et allongement majeur du QTc → torsades de pointes retardées (scope prolongé + MgSO₄ + correction K⁺).',
    overdoseSigns: [
      'Bradycardie sévère + allongement MAJEUR du QTc',
      'Torsades de pointes / fibrillation ventriculaire parfois retardées',
      'Hypotension, BAV, choc cardiogénique',
    ],
    antidoteOrAction:
      'Scope prolongé + correction K⁺ (> 4,5) et Mg²⁺ (MgSO₄ 2 g IV). Accélérer la FC (isoprénaline ou entraînement électrosystolique) si torsades récidivantes.',
  },
  {
    id: 'tramadol',
    name: 'Tramadol',
    drugClass: 'Opioïde atypique',
    group: 'other',
    tmaxMinH: 1.5,
    tmaxMaxH: 3,
    overdoseTmaxMaxH: 6,
    halfLifeMinH: 6,
    halfLifeMaxH: 8,
    isCnsDepressant: true,
    clinicalPearl:
      'Double risque : dépression respiratoire opioïde (naloxone) + convulsions (seuil abaissé !) + hypoglycémie. Attention aux formes LP.',
    overdoseSigns: [
      'Somnolence / coma, myosis, dépression respiratoire (effet opioïde)',
      'Convulsions (même à dose modérément toxique !) et tachycardie',
      'Syndrome sérotoninergique (si co-ingestion) et hypoglycémie',
    ],
    antidoteOrAction:
      'Naloxone IV titrée si dépression respiratoire (prudemment : ne prévient pas les convulsions). BZD en cas de convulsions. Contrôler glycémie !',
  },
  {
    id: 'paracetamol',
    name: 'Paracétamol (Doliprane®)',
    drugClass: 'Antalgique — hépatotoxique',
    group: 'other',
    tmaxMinH: 0.5,
    tmaxMaxH: 2,
    overdoseTmaxMaxH: 4,
    halfLifeMinH: 2,
    halfLifeMaxH: 4,
    hasDelayedToxicityTrap: true,
    clinicalPearl:
      'PIÈGE MAJEUR : la toxicité hépatique (NAPQI) est indépendante de la t½ ! Paracétamolémie à H4 + nomogramme de Rumack-Matthew + N-acétylcystéine (NAC).',
    overdoseSigns: [
      'Phase initiale (< 24 h) : nausées, vomissements — ou TOTALEMENT ASYMPTOMATIQUE (piège !)',
      'Phase hépatique (24–72 h) : douleur HCD, cytolyse majeure (ASAT/ALAT > 1 000), chute TP / facteur V',
      'Acidose lactique, encéphalopathie hépatique, insuffisance rénale aiguë dans les formes graves',
    ],
    antidoteOrAction:
      'Paracétamolémie à H4 (≥ 4 h post-prise) + nomogramme de Rumack-Matthew → N-ACÉTYLCYSTÉINE (NAC) IV sans délai si seuil atteint, prise > 7,5–10 g ou heure inconnue.',
  },
  {
    id: 'lithium',
    name: 'Lithium (Téralithe®)',
    drugClass: 'Thymorégulateur',
    group: 'other',
    tmaxMinH: 1,
    tmaxMaxH: 6,
    overdoseTmaxMaxH: 12,
    halfLifeMinH: 18,
    halfLifeMaxH: 36,
    hasDelayedToxicityTrap: true,
    clinicalPearl:
      'PIÈGE : neurotoxicité retardée (surtout sur intoxication chronique / forme LP / IRA) mal corrélée au pic sanguin instantané. Lithiémies répétées !',
    overdoseSigns: [
      'Digestifs : nausées, vomissements, diarrhée (en aigu surtout)',
      'Neurologiques (parfois retardés) : tremblements grossiers, ataxie, confusion, myoclonies, convulsions, coma',
      'Cardiaques & rénaux : bradycardie/ondes T plates, diabète insipide néphrogénique (AVP-R), IRA',
    ],
    antidoteOrAction:
      'Hydratation NaCl 0,9 % IV (restaurer la clairance rénale), lithiémies répétées + iono/créat. Avis néphro/réa pour hémodialyse si signes neuro sévères ou lithiémie très élevée.',
  },
  {
    id: 'valproate',
    name: 'Valproate (Dépakine® / Dépakote®)',
    drugClass: 'Antiépileptique / Thymorégulateur',
    group: 'other',
    tmaxMinH: 2,
    tmaxMaxH: 6,
    overdoseTmaxMaxH: 12,
    halfLifeMinH: 10,
    halfLifeMaxH: 16,
    isCnsDepressant: true,
    hasDelayedToxicityTrap: true,
    clinicalPearl:
      'PIÈGE : coma et hyperammoniémie retardés possibles (formes gastro-résistantes / LP) ; surveiller ammoniémie, lactates, plaquettes et valproatémie répétée.',
    overdoseSigns: [
      'Somnolence évoluant vers un coma profond (parfois retardé en forme LP)',
      'Encéphalopathie hyperammoniémique (œdème cérébral), acidose lactique, hypernatrémie',
      'Tachycardie, hypotension, dépression respiratoire, thrombopénie',
    ],
    antidoteOrAction:
      'Valproatémie répétée + ammoniémie + lactates + iono. L-carnitine discutée en réa si hyperammoniémie / coma ; hémodialyse si intoxication massive grave.',
  },
  // --- Drogues & Stupéfiants ---
  {
    id: 'cocaine',
    name: 'Cocaïne',
    drugClass: 'Sympathomimétique / Anesthésique local (ESM)',
    group: 'illicit',
    tmaxMinH: 0.1,
    tmaxMaxH: 1,
    overdoseTmaxMaxH: 2,
    halfLifeMinH: 0.8,
    halfLifeMaxH: 1.5,
    isQtOrQrsRisk: true,
    activeMetaboliteNote:
      'Co-ingestion alcool → formation de COCAÉTHYLÈNE (plus cardiotoxique et t½ plus longue ≈ 2,5–4 h !).',
    clinicalPearl:
      'Double danger : vasospasme coronaire/cérébral ET effet stabilisant de membrane (QRS large). Éviter les β-bloquants purs !',
    overdoseSigns: [
      'Agitation extrême, paranoïa, mydriase, sueurs, hyperthermie, convulsions',
      'Tachycardie, HTA sévère, douleur thoracique / SCA (vasospasme coronaire)',
      'Élargissement QRS (effet stabilisant de membrane) / arythmies ventriculaires, AVC/dissection',
    ],
    antidoteOrAction:
      'BENZODIAZÉPINES IV en 1re intention (agitation, HTA, tachycardie, convulsions) + dérivés nitrés si douleur thoracique + refroidissement si hyperthermie. HCO₃⁻ 8,4 % IV si QRS ≥ 100 ms. Éviter les β-bloquants purs (risque d’effet α non opposé).',
  },
  {
    id: 'amphetamines',
    name: 'Amphétamines / Méthamphétamine (Speed)',
    drugClass: 'Sympathomimétique stimulant',
    group: 'illicit',
    tmaxMinH: 1,
    tmaxMaxH: 3,
    overdoseTmaxMaxH: 5,
    halfLifeMinH: 7,
    halfLifeMaxH: 34,
    clinicalPearl:
      'Durée d’action beaucoup plus longue que la cocaïne : surveiller agitation, hyperthermie, rhabdomyolyse et SCA.',
    overdoseSigns: [
      'Agitation, psychose / délire paranoïaque, bruxisme, mydriase, tremblements',
      'Tachycardie, HTA, arythmies, hyperthermie sévère',
      'Rhabdomyolyse (CPK ↑, IRA), convulsions, AVC hémorragique',
    ],
    antidoteOrAction:
      'Benzodiazépines IV titrées + refroidissement actif si > 39–40 °C + hydratation NaCl 0,9 % (prévention rhabdomyolyse) + ECG/CPK/iono.',
  },
  {
    id: 'mdma',
    name: 'MDMA / Ecstasy',
    drugClass: 'Stimulant / Entactogène sérotoninergique',
    group: 'illicit',
    tmaxMinH: 1.5,
    tmaxMaxH: 2.5,
    overdoseTmaxMaxH: 4,
    halfLifeMinH: 6,
    halfLifeMaxH: 9,
    clinicalPearl:
      'Deux tueurs silencieux : HYPERTHERMIE maligne et HYPONATRÉMIE aiguë sévère (SIADH + potomanie en milieu festif) !',
    overdoseSigns: [
      'Hyponatrémie aiguë sévère (SIADH + prise d’eau excessive → céphalées, vomissements, convulsions, coma, œdème cérébral !)',
      'Hyperthermie sévère (> 40 °C), rhabdomyolyse, CIVD, insuffisance hépatique aiguë',
      'Syndrome sérotoninergique (clonus, rigidité), tachycardie, HTA, bruxisme',
    ],
    antidoteOrAction:
      'Natrémie immédiate : si convulsions/coma sur hyponatrémie aiguë → bolus NaCl 3 % en urgence ! BZD + refroidissement rapide si hyperthermie. Hydratation contrôlée (ne jamais surcharger en eau libre !).',
  },
  {
    id: 'opioids-illicit',
    name: 'Héroïne / Opioïdes illicites / Fentanyl',
    drugClass: 'Opioïde (agoniste µ)',
    group: 'illicit',
    tmaxMinH: 0.1,
    tmaxMaxH: 0.5,
    overdoseTmaxMaxH: 1.5,
    halfLifeMinH: 1,
    halfLifeMaxH: 5,
    isCnsDepressant: true,
    clinicalPearl:
      'Attention à la RENARCOTISATION : la naloxone a une t½ courte (30–90 min) ! Surveiller la récidive de bradypnée (surtout fentanyl/méthadone).',
    overdoseSigns: [
      'Triade opioïde : myosis serré + bradypnée (< 12/min, pauses) + coma profond',
      'Hypoxémie sévère, œdème pulmonaire lésionnel non cardiogénique possible',
      'Hypothermie, hypotension, bradycardie modérée',
    ],
    antidoteOrAction:
      'Oxygénation / ventilation au masque immédiate + NALOXONE IV titrée (0,04 à 0,4 mg répétés toutes les 2–3 min pour restaurer une FR ≥ 12/min sans provoquer de sevrage brutal !). Surveillance ≥ 2–4 h (plus long si méthadone).',
  },
  {
    id: 'ghb',
    name: 'GHB / GBL',
    drugClass: 'Dépresseur SNC GABA-B',
    group: 'illicit',
    tmaxMinH: 0.5,
    tmaxMaxH: 1,
    overdoseTmaxMaxH: 2,
    halfLifeMinH: 0.5,
    halfLifeMaxH: 1,
    isCnsDepressant: true,
    clinicalPearl:
      '« Effet interrupteur » classique : coma très profond (GCS 3) de 2–4 h puis réveil brutal agité — si coma prolongé > 4–6 h, chercher une co-ingestion !',
    overdoseSigns: [
      'Coma brutal et profond (GCS 3–6), hypotonie, vomissements / risque d’inhalation',
      'Bradycardie sinusale, hypothermie, dépression respiratoire',
      'Réveil soudain fréquent (parfois agité/confus) en 2–4 heures',
    ],
    antidoteOrAction:
      'Aucun antidote ! Priorité : protection des VAS (PLS / aspiration / intubation si besoin) + surveillance SpO₂/scope/T°. Éviter d’intuber trop tard si vomissements/apnées, ne pas négliger une co-ingestion (alcool, kétamine).',
  },
  {
    id: 'ketamine',
    name: 'Kétamine',
    drugClass: 'Antagoniste NMDA (dissociatif)',
    group: 'illicit',
    tmaxMinH: 0.2,
    tmaxMaxH: 1,
    overdoseTmaxMaxH: 2,
    halfLifeMinH: 2,
    halfLifeMaxH: 3.5,
    clinicalPearl:
      'Réflexes laryngés habituellement préservés en mono-intoxication, mais risque de laryngospasme, d’hypersialorrhée et de traumatisme pendant la dissociation.',
    overdoseSigns: [
      'Dissociation psychique (« K-hole »), confusion, hallucinations, agitation',
      'Nystagmus (vertical/horizontal), hypersialorrhée, vomissements',
      'Tachycardie et HTA modérées (dépression respiratoire rare sauf co-ingestion)',
    ],
    antidoteOrAction:
      'Environnement calme peu stimulé + surveillance clinique/SpO₂. Benzodiazépines si agitation sévère. Chercher une co-ingestion (GHB, alcool, opioïdes) si coma profond ou bradypnée.',
  },
  {
    id: 'cannabis',
    name: 'Cannabis (THC) & Cannabinoïdes de synthèse (PTC)',
    drugClass: 'Cannabinoïde',
    group: 'illicit',
    tmaxMinH: 0.2,
    tmaxMaxH: 3,
    overdoseTmaxMaxH: 6,
    halfLifeMinH: 20,
    halfLifeMaxH: 36,
    clinicalPearl:
      'Ingestion orale (space cake) = pic retardé (2–6 h) ! Les cannabinoïdes de synthèse (« PTC / Buddha Blue / Spice ») sont infiniment plus toxiques.',
    overdoseSigns: [
      'THC : tachycardie, angoisse/attaque de panique, hypotension orthostatique, hyperémèse cannabinoïde (douches chaudes !)',
      'Cannabinoïdes de synthèse : agitation sévère, délire, convulsions, coma, IRA, arythmies / QTc',
      'Enfant (ingestion accidentelle de résine) : somnolence profonde / coma hypotonique',
    ],
    antidoteOrAction:
      'Réassurance, milieu calme, BZD si panique/agitation/convulsions. Hyperémèse cannabinoïde : halopéridol faible dose ou capsaïcine topique (antiémétiques classiques souvent inefficaces).',
  },
  {
    id: 'cathinones',
    name: 'Cathinones de synthèse (3-MMC / 4-MMC)',
    drugClass: 'Stimulant / Chemsex (amphétamine-like)',
    group: 'illicit',
    tmaxMinH: 0.5,
    tmaxMaxH: 2,
    overdoseTmaxMaxH: 4,
    halfLifeMinH: 2,
    halfLifeMaxH: 6,
    clinicalPearl:
      'Contexte fréquent de Chemsex avec poly-consommation (GHB/GBL, kétamine, sildénafil) → toujours vérifier les co-ingestions et les dérivés nitrés contre-indiqués !',
    overdoseSigns: [
      'Agitation majeure, paranoïa, hallucinations, mydriase, bruxisme',
      'Tachycardie, HTA, vasospasme coronaire / douleur thoracique, hyperthermie',
      'Hyponatrémie, rhabdomyolyse, convulsions, complications du sevrage/poly-intoxication',
    ],
    antidoteOrAction:
      'Benzodiazépines IV en 1re intention + refroidissement + hydratation + ECG/CPK/natrémie. ATTENTION : dérivés nitrés CONTRE-INDIQUÉS si prise associée d’IPDE5 (sildénafil/tadalafil) !',
  },
];

export const TOX_PRESETS_BY_ID: ReadonlyMap<string, ToxDrugPreset> = new Map(
  TOX_DRUG_PRESETS.map((p) => [p.id, p]),
);

export interface ToxEntryInput {
  id: string;
  presetId: string; // ID d'un preset ou 'custom'
  customName?: string;
  customTmaxH?: number;
  customHalfLifeH?: number;
  isExtendedRelease: boolean;
  hoursSinceIngestion: number;
  doseNote?: string;
}

export type ToxPkPhase = 'rising' | 'peak-window' | 'decay';

export interface ToxSubstanceEvaluation {
  entryId: string;
  label: string;
  drugClass: string;
  error?: string;
  isExtendedReleaseApplied: boolean;
  tmaxMinH: number;
  tmaxMaxH: number;
  activePeakEndH: number;
  halfLifeMinH: number;
  halfLifeMaxH: number;
  hoursSinceIngestion: number;
  phase: ToxPkPhase;
  remainingToPeakMinH: number;
  remainingToPeakMaxH: number;
  remainingTo3HalfLivesMinH: number;
  remainingTo3HalfLivesMaxH: number;
  remainingTo5HalfLivesMinH: number;
  remainingTo5HalfLivesMaxH: number;
  theoreticalPercentRemainingMax: number;
  progressPercent: number;
  peakClockLabel: string;
  t3ClockLabel: string;
  t5ClockLabel: string;
  isCnsDepressant: boolean;
  isQtOrQrsRisk: boolean;
  hasDelayedToxicityTrap: boolean;
  activeMetaboliteNote?: string;
  clinicalPearl: string;
  overdoseSigns: readonly string[];
  antidoteOrAction: string;
}

export interface ToxCohortEvaluation {
  items: ToxSubstanceEvaluation[];
  validCount: number;
  overallPhase: 'aggravation-possible' | 'decay-phase' | 'empty';
  maxRemainingToPeakH: number;
  maxRemainingTo3HalfLivesH: number;
  maxRemainingTo5HalfLivesH: number;
  peakHorizonClockLabel: string;
  t3HorizonClockLabel: string;
  t5HorizonClockLabel: string;
  alerts: string[];
  suggestedToolIds: string[];
}

function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

export function formatDurationH(hours: number): string {
  if (!Number.isFinite(hours) || hours <= 0) return '0 min';
  const totalMinutes = Math.round(hours * 60);
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  if (h === 0) return `${m} min`;
  if (m === 0) return `${h} h`;
  return `${h} h ${String(m).padStart(2, '0')}`;
}

export function formatClockOffset(nowDate: Date, addHours: number): string {
  const safeHours = Number.isFinite(addHours) ? Math.max(0, addHours) : 0;
  const target = new Date(nowDate.getTime() + safeHours * 3_600_000);
  const hh = String(target.getHours()).padStart(2, '0');
  const mm = String(target.getMinutes()).padStart(2, '0');

  const startDay = new Date(nowDate.getFullYear(), nowDate.getMonth(), nowDate.getDate()).getTime();
  const targetDay = new Date(target.getFullYear(), target.getMonth(), target.getDate()).getTime();
  const diffDays = Math.round((targetDay - startDay) / 86_400_000);

  if (diffDays <= 0) return `${hh}h${mm}`;
  return `J+${diffDays} ${hh}h${mm}`;
}

export function evaluateSubstancePk(
  entry: ToxEntryInput,
  options: { massiveOverdoseDelay: boolean; nowDate?: Date },
): ToxSubstanceEvaluation {
  const nowDate = options.nowDate ?? new Date();
  const isCustom = entry.presetId === 'custom';
  const preset = isCustom ? undefined : TOX_PRESETS_BY_ID.get(entry.presetId);

  const baseError = (label: string, error: string): ToxSubstanceEvaluation => ({
    entryId: entry.id,
    label,
    drugClass: isCustom ? 'Personnalisé' : (preset?.drugClass ?? ''),
    error,
    isExtendedReleaseApplied: false,
    tmaxMinH: 0,
    tmaxMaxH: 0,
    activePeakEndH: 0,
    halfLifeMinH: 0,
    halfLifeMaxH: 0,
    hoursSinceIngestion: 0,
    phase: 'decay',
    remainingToPeakMinH: 0,
    remainingToPeakMaxH: 0,
    remainingTo3HalfLivesMinH: 0,
    remainingTo3HalfLivesMaxH: 0,
    remainingTo5HalfLivesMinH: 0,
    remainingTo5HalfLivesMaxH: 0,
    theoreticalPercentRemainingMax: 0,
    progressPercent: 0,
    peakClockLabel: '—',
    t3ClockLabel: '—',
    t5ClockLabel: '—',
    isCnsDepressant: false,
    isQtOrQrsRisk: false,
    hasDelayedToxicityTrap: false,
    clinicalPearl: '',
    overdoseSigns: [],
    antidoteOrAction: '',
  });

  if (!isCustom && !preset) {
    return baseError('Médicament inconnu', 'Sélectionne une molécule valide.');
  }

  const label = isCustom
    ? (entry.customName?.trim() || 'Médicament personnalisé')
    : preset!.name;

  if (
    !Number.isFinite(entry.hoursSinceIngestion) ||
    entry.hoursSinceIngestion < 0 ||
    entry.hoursSinceIngestion > 168
  ) {
    return baseError(label, 'Délai depuis la prise invalide (attendu : 0 à 168 h).');
  }

  let tmaxMinH: number;
  let tmaxMaxH: number;
  let overdoseTmaxMaxH: number;
  let halfLifeMinH: number;
  let halfLifeMaxH: number;

  if (isCustom) {
    const ct = entry.customTmaxH;
    const ch = entry.customHalfLifeH;
    if (ct === undefined || !Number.isFinite(ct) || ct < 0.2 || ct > 48) {
      return baseError(label, 'Tmax personnalisé invalide (attendu : 0,2 à 48 h).');
    }
    if (ch === undefined || !Number.isFinite(ch) || ch < 0.2 || ch > 240) {
      return baseError(label, 'Demi-vie t½ personnalisée invalide (attendue : 0,2 à 240 h).');
    }
    tmaxMinH = Math.max(0.2, ct * 0.8);
    tmaxMaxH = ct;
    overdoseTmaxMaxH = Math.max(ct * 1.5, ct + 2);
    halfLifeMinH = ch;
    halfLifeMaxH = ch;
  } else {
    tmaxMinH = preset!.tmaxMinH;
    tmaxMaxH = preset!.tmaxMaxH;
    overdoseTmaxMaxH = preset!.overdoseTmaxMaxH;
    halfLifeMinH = preset!.halfLifeMinH;
    halfLifeMaxH = preset!.halfLifeMaxH;
  }

  const applyXr = entry.isExtendedRelease && !preset?.isDefaultXr;
  if (applyXr) {
    tmaxMinH = Math.max(tmaxMinH * 2, 4);
    tmaxMaxH = Math.max(tmaxMaxH * 2, 8);
    overdoseTmaxMaxH = Math.max(overdoseTmaxMaxH * 2, 12);
  }

  const activePeakEndH = options.massiveOverdoseDelay ? overdoseTmaxMaxH : tmaxMaxH;
  const t = entry.hoursSinceIngestion;

  let phase: ToxPkPhase;
  let remainingToPeakMinH = 0;
  let remainingToPeakMaxH = 0;

  if (t < tmaxMinH) {
    phase = 'rising';
    remainingToPeakMinH = tmaxMinH - t;
    remainingToPeakMaxH = activePeakEndH - t;
  } else if (t <= activePeakEndH) {
    phase = 'peak-window';
    remainingToPeakMinH = 0;
    remainingToPeakMaxH = activePeakEndH - t;
  } else {
    phase = 'decay';
    remainingToPeakMinH = 0;
    remainingToPeakMaxH = 0;
  }

  const elapsedPostPeak = Math.max(0, t - activePeakEndH);
  const t3TotalMinH = activePeakEndH + 3 * halfLifeMinH;
  const t3TotalMaxH = activePeakEndH + 3 * halfLifeMaxH;
  const t5TotalMinH = activePeakEndH + 5 * halfLifeMinH;
  const t5TotalMaxH = activePeakEndH + 5 * halfLifeMaxH;

  const remainingTo3HalfLivesMinH = Math.max(0, t3TotalMinH - t);
  const remainingTo3HalfLivesMaxH = Math.max(0, t3TotalMaxH - t);
  const remainingTo5HalfLivesMinH = Math.max(0, t5TotalMinH - t);
  const remainingTo5HalfLivesMaxH = Math.max(0, t5TotalMaxH - t);

  const theoreticalPercentRemainingMax = clamp(
    Math.round(100 * Math.pow(0.5, elapsedPostPeak / halfLifeMaxH)),
    0,
    100,
  );

  const progressPercent = t5TotalMaxH > 0 ? clamp((t / t5TotalMaxH) * 100, 0, 100) : 100;

  return {
    entryId: entry.id,
    label,
    drugClass: isCustom ? 'Molécule personnalisée' : preset!.drugClass,
    isExtendedReleaseApplied: applyXr || Boolean(preset?.isDefaultXr),
    tmaxMinH,
    tmaxMaxH,
    activePeakEndH,
    halfLifeMinH,
    halfLifeMaxH,
    hoursSinceIngestion: t,
    phase,
    remainingToPeakMinH,
    remainingToPeakMaxH,
    remainingTo3HalfLivesMinH,
    remainingTo3HalfLivesMaxH,
    remainingTo5HalfLivesMinH,
    remainingTo5HalfLivesMaxH,
    theoreticalPercentRemainingMax,
    progressPercent,
    peakClockLabel: formatClockOffset(nowDate, remainingToPeakMaxH),
    t3ClockLabel: formatClockOffset(nowDate, remainingTo3HalfLivesMaxH),
    t5ClockLabel: formatClockOffset(nowDate, remainingTo5HalfLivesMaxH),
    isCnsDepressant: Boolean(preset?.isCnsDepressant),
    isQtOrQrsRisk: Boolean(preset?.isQtOrQrsRisk),
    hasDelayedToxicityTrap: Boolean(preset?.hasDelayedToxicityTrap),
    activeMetaboliteNote: preset?.activeMetaboliteNote,
    clinicalPearl: isCustom
      ? 'Vérifie toujours la forme galénique (LP ?), les métabolites actifs et le risque cardiaque (ECG / QTc / QRS).'
      : preset!.clinicalPearl,
    overdoseSigns: isCustom
      ? ['Consulter le RCP / centre antipoison pour le toxidrome exact de cette molécule.']
      : preset!.overdoseSigns,
    antidoteOrAction: isCustom
      ? 'Surveillance clinique (GCS, FR, SpO₂), ECG systématique et avis Centre Antipoison.'
      : preset!.antidoteOrAction,
  };
}

export function evaluateToxCohort(
  entries: readonly ToxEntryInput[],
  options: { coIngestedAlcohol: boolean; massiveOverdoseDelay: boolean; nowDate?: Date },
): ToxCohortEvaluation {
  const nowDate = options.nowDate ?? new Date();
  const items = entries.map((e) =>
    evaluateSubstancePk(e, {
      massiveOverdoseDelay: options.massiveOverdoseDelay,
      nowDate,
    }),
  );
  const valid = items.filter((i) => !i.error);

  if (valid.length === 0) {
    return {
      items,
      validCount: 0,
      overallPhase: 'empty',
      maxRemainingToPeakH: 0,
      maxRemainingTo3HalfLivesH: 0,
      maxRemainingTo5HalfLivesH: 0,
      peakHorizonClockLabel: '—',
      t3HorizonClockLabel: '—',
      t5HorizonClockLabel: '—',
      alerts: [],
      suggestedToolIds: [],
    };
  }

  const hasRisingOrPeak = valid.some((i) => i.phase === 'rising' || i.phase === 'peak-window');
  const maxRemainingToPeakH = Math.max(...valid.map((i) => i.remainingToPeakMaxH));
  const maxRemainingTo3HalfLivesH = Math.max(...valid.map((i) => i.remainingTo3HalfLivesMaxH));
  const maxRemainingTo5HalfLivesH = Math.max(...valid.map((i) => i.remainingTo5HalfLivesMaxH));

  const alerts: string[] = [];
  const hasCns = valid.some((i) => i.isCnsDepressant);
  const hasQtOrQrs = valid.some((i) => i.isQtOrQrsRisk);
  const hasDelayedTrap = valid.some((i) => i.hasDelayedToxicityTrap);
  const hasMetabolite = valid.some((i) => Boolean(i.activeMetaboliteNote));

  if (options.coIngestedAlcohol) {
    alerts.push(
      hasCns
        ? 'ALCOOL + DÉPRESSEUR SNC : synergie respiratoire et neurologique majeure ! L’éthanol suit une cinétique d’ORDRE 0 (≈ 0,10–0,15 g/L/h, indépendante de la demi-vie) : contrôler l’alcoolémie et surveiller le GCS.'
        : 'ALCOOL CO-INGÉRÉ : l’éthanol suit une cinétique d’ORDRE 0 (≈ 0,10–0,15 g/L/h, non exponentielle) et potentialise les risques neurologiques et digestifs.',
    );
  }

  if (hasQtOrQrs) {
    alerts.push(
      'RISQUE CARDIOTOXIQUE (QTc / QRS) : ECG 12 dérivations + scope rapprochés. Un QRS ≥ 100 ms sous ADT/stabilisant de membrane impose bicarbonate de sodium 8,4 % IV.',
    );
  }

  if (hasMetabolite) {
    alerts.push(
      'MÉTABOLITE(S) ACTIF(S) : une ou plusieurs substances génèrent un métabolite actif prolongé prolongeant la sédation au-delà de la demi-vie de la molécule mère.',
    );
  }

  if (hasDelayedTrap) {
    alerts.push(
      'TOXICITÉ RETARDÉE INDÉPENDANTE DE LA t½ : paracétamol (dosage H4 + Rumack-Matthew + NAC), lithium ou valproate → ne JAMAIS conclure à la sécurité sur la seule décroissance théorique !',
    );
  }

  alerts.push(
    'RÈGLE D’OR : un modèle pharmacocinétique ne remplace JAMAIS la clinique (GCS, FR, SpO₂, ECG). Les prises sont souvent imprécises, multiples ou massives (pharmacobézoard, vidange gastrique ralentie).',
  );

  const suggestedToolIds: string[] = [];
  if (hasCns || options.coIngestedAlcohol) suggestedToolIds.push('calc-gcs');
  if (hasQtOrQrs) suggestedToolIds.push('calc-qtc');

  return {
    items,
    validCount: valid.length,
    overallPhase: hasRisingOrPeak ? 'aggravation-possible' : 'decay-phase',
    maxRemainingToPeakH,
    maxRemainingTo3HalfLivesH,
    maxRemainingTo5HalfLivesH,
    peakHorizonClockLabel: formatClockOffset(nowDate, maxRemainingToPeakH),
    t3HorizonClockLabel: formatClockOffset(nowDate, maxRemainingTo3HalfLivesH),
    t5HorizonClockLabel: formatClockOffset(nowDate, maxRemainingTo5HalfLivesH),
    alerts,
    suggestedToolIds,
  };
}
