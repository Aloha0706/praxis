import type {
  AnyBrick,
  BioParamBrick,
  CalculatorBrick,
  InterpreterBrick,
  SheetBrick,
} from '../core/types/knowledge';
import { resolveRelatedBricks } from '../core/registry/graph';
import { ALL_CALCULATORS } from './calculators/calculators';
import { BIO_PARAMS, BIO_PROFILES, BIO_RATIOS } from './bio/bioContent';
import { ALL_SHEETS } from './sheets/sheets';
import { KNOWLEDGE_LINKS } from './links';

export const INTERP_ABG: InterpreterBrick = {
  id: 'interp-abg',
  type: 'interpreter',
  interpreterId: 'abg',
  module: 'bio',
  title: 'Interpréteur Gazométrie (ABG / VBG)',
  shortTitle: 'Gazométrie ABG/VBG',
  subtitle: 'Analyse acido-basique en cascade, Winters, Figge, P(A-a)O₂ et double mode Clinique / Entraînement',
  keywords: [
    'abg', 'vbg', 'gds', 'gsv', 'gaz', 'gazometrie', 'arteriel', 'veineux', 'acidose', 'alcalose',
    'winters', 'gradient', 'a-a', 'pao2', 'paco2', 'pvco2', 'ph', 'lactates', 'entrainement',
  ],
  specialties: ['rea-anesth', 'pneumo', 'nephro'],
  contexts: ['urgences', 'rea-bloc', 'pediatrie'],
  population: 'both',
  isDemoPhase0: true,
  sources: [
    {
      title: 'Physiological approach to assessment of acid-base disturbances',
      organizationOrJournal: 'New England Journal of Medicine (Berend K et al.)',
      publicationYear: 2014,
      evidenceType: 'revue',
    },
    {
      title: 'Peripheral venous and arterial blood gas analysis in adults: are they comparable? A systematic review and meta-analysis',
      organizationOrJournal: 'Respirology (Byrne AL et al.)',
      publicationYear: 2014,
      evidenceType: 'meta-analyse',
      pmidOrDoi: '24383789 / 10.1111/resp.12225',
    },
    {
      title: 'Anion gap and hypoalbuminemia',
      organizationOrJournal: 'Critical Care Medicine (Figge J et al.)',
      publicationYear: 1998,
      evidenceType: 'cohorte',
    },
  ],
  lastVerifiedAt: '2026-12-28',
};

export const INTERP_BURNS: InterpreterBrick = {
  id: 'interp-burns',
  type: 'interpreter',
  interpreterId: 'burns',
  module: 'scores',
  title: 'Évaluation Brûlures (Lund & Browder, UBS, rBaux & Parkland)',
  shortTitle: 'Brûlures (SCB / UBS)',
  subtitle: 'Schéma corporel interactif Adulte & Pédiatrie, profondeur, UBS, Baux révisé, CTB et Parkland',
  keywords: [
    'brulure', 'brulures', 'scb', 'tbsa', 'lund', 'browder', 'wallace',
    'ubs', 'unite brulure standard', 'baux', 'rbaux', '3e degre', 'inhalation',
    'parkland', 'degre', 'surface', 'pediatrie', 'ctb', 'ringer',
  ],
  specialties: ['dermato-chir', 'trauma', 'rea-anesth', 'pediatrie'],
  contexts: ['urgences', 'rea-bloc', 'pediatrie'],
  population: 'both',
  isDemoPhase0: true,
  sources: [
    {
      title: 'The estimation of areas of burns',
      organizationOrJournal: 'Surgery, Gynecology & Obstetrics (Lund CC, Browder NC)',
      publicationYear: 1944,
      evidenceType: 'article-princeps',
    },
    {
      title: 'Simplified estimates of the probability of death after burn injuries: extending and updating the Baux score',
      organizationOrJournal: 'Journal of Trauma (Osler T, Glance LG, Hosmer DW)',
      publicationYear: 2010,
      evidenceType: 'cohorte',
      pmidOrDoi: '20038856',
    },
    {
      title: 'SFAR / SFB guidelines: Management of severe thermal burns in the acute phase',
      organizationOrJournal: 'Anaesthesia Critical Care & Pain Medicine (SFAR / SFB)',
      publicationYear: 2020,
      evidenceType: 'recommandation',
    },
  ],
  lastVerifiedAt: '2026-12-28',
};

export const INTERP_TRANSFUSION: InterpreterBrick = {
  id: 'interp-transfusion',
  type: 'interpreter',
  interpreterId: 'transfusion',
  module: 'bio',
  title: 'Transfusion, PSL, Beth-Vincent, RAI & Rhophylac',
  shortTitle: 'Transfusion / PSL',
  subtitle: 'Contrôle ultime Beth-Vincent, seuils CGR/Plaquettes/PFC/Fibrinogène, RAI, Rhophylac® (anti-D), Kleihauer, accidents & entraînement',
  keywords: [
    'transfusion', 'psl', 'cgr', 'plaquettes', 'cpa', 'mcp', 'pfc', 'plasma', 'fibrinogene', 'ccp',
    'seuils', 'beth-vincent', 'beth vincent', 'abo', 'compatibilite', 'rai', 'rhophylac', 'anti-d',
    'rhesus', 'kleihauer', 'uvi', 'taco', 'trali', 'hemolyse', 'efs', 'sang', 'culot', 'entrainement', 'rfnh',
  ],
  specialties: ['hemato', 'rea-anesth'],
  contexts: ['urgences', 'rea-bloc', 'pediatrie'],
  population: 'both',
  isDemoPhase0: true,
  sources: [
    {
      title: 'Instruction relative à l’acte transfusionnel et au contrôle ultime pré-transfusionnel (Beth-Vincent)',
      organizationOrJournal: 'EFS / ANSM / DGS-DGOS',
      publicationYear: 2021,
      evidenceType: 'recommandation',
    },
    {
      title: 'Transfusions de globules rouges homologues : produits, indications, alternatives & Transfusion de plaquettes / PFC',
      organizationOrJournal: 'HAS / ANSM',
      publicationYear: 2015,
      evidenceType: 'recommandation',
    },
    {
      title: 'Prévention de l’allo-immunisation anti-RH1 fœto-maternelle (anti-D / Rhophylac®)',
      organizationOrJournal: 'CNGOF',
      publicationYear: 2005,
      evidenceType: 'recommandation',
    },
  ],
  lastVerifiedAt: '2026-12-29',
};

export const INTERP_VACCINES: InterpreterBrick = {
  id: 'interp-vaccines',
  type: 'interpreter',
  interpreterId: 'vaccines',
  module: 'pediatrie',
  title: 'Calendrier vaccinal 2025/2026 (noms commerciaux)',
  shortTitle: 'Vaccins 2025/26',
  subtitle: 'Obligatoires, recommandés, grossesse, senior ≥ 65 ans & spécialités prescriptibles en France',
  keywords: [
    'vaccin', 'vaccins', 'vaccinal', 'calendrier vaccinal', 'bexsero', 'prevenar',
    'nimenrix', 'menquadfi', 'infanrix', 'hexyon', 'vaxelis', 'priorix', 'gardasil',
    'shingrix', 'abrysvo', 'beyfortus', 'arexvy', 'boostrixtetra', 'repevax', 'revaxis',
  ],
  specialties: ['general', 'infectio', 'pediatrie'],
  contexts: ['ambulatoire', 'pediatrie', 'urgences'],
  population: 'both',
  isDemoPhase0: true,
  sources: [
    {
      title: 'Calendrier des vaccinations et recommandations vaccinales 2025',
      organizationOrJournal: 'Ministère de la Santé / HAS (France)',
      publicationYear: 2025,
      evidenceType: 'recommandation',
    },
  ],
  lastVerifiedAt: '2026-12-28',
};

export const INTERP_TOX_PK: InterpreterBrick = {
  id: 'interp-tox-pk',
  type: 'interpreter',
  interpreterId: 'tox-pk',
  module: 'scores',
  title: 'Toxicocinétique : Pic, t½ & Effets en surdosage',
  shortTitle: 'Pic & t½ (Toxico)',
  subtitle: 'Estime pic plasmatique (Tmax), épuration 3×t½ / 5×t½ et consulte hors-ligne les effets indésirables & antidotes de 34 molécules (incl. drogues)',
  keywords: [
    'toxico', 'toxicocinetique', 'demi-vie', 't1/2', 'tmax', 'pic', 'pic plasmatique',
    'epuration', 'surdosage', 'imv', 'ts', 'tentative suicide', 'seresta', 'oxazepam',
    'lorazepam', 'temesta', 'xanax', 'valium', 'benzodiazepine', 'bzd', 'alcool',
    'paroxetine', 'deroxat', 'sertraline', 'escitalopram', 'fluoxetine', 'isrs',
    'propranolol', 'bisoprolol', 'metoprolol', 'sotalol', 'betabloquant',
    'paracetamol', 'lithium', 'laroxyl', 'effexor', 'quetiapine', 'tramadol',
    'effets indesirables', 'toxidrome', 'tachycardie', 'antidote', 'flumazenil', 'nac',
    'cocaine', 'mdma', 'ecstasy', 'amphetamine', 'ghb', 'gbl', 'ketamine',
    'heroine', 'opioide', 'fentanyl', 'cannabis', '3-mmc', 'cathinone', 'drogue', 'stupefiant',
  ],
  specialties: ['toxico', 'rea-anesth'],
  contexts: ['urgences', 'rea-bloc'],
  population: 'both',
  isDemoPhase0: true,
  sources: [
    {
      title: 'Goldfrank’s Toxicologic Emergencies (11th Edition) — Toxicokinetics',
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
  ],
  lastVerifiedAt: '2026-12-29',
};

export const INTERP_ALCOHOL_PK: InterpreterBrick = {
  id: 'interp-alcohol-pk',
  type: 'interpreter',
  interpreterId: 'alcohol-pk',
  module: 'scores',
  title: 'Alcoolémie & Élimination (Widmark / Watson)',
  shortTitle: 'Alcoolémie (Widmark)',
  subtitle: 'Estime l’alcoolémie théorique (g/L) et les délais d’élimination d’ordre 0 (< 0,50 / < 0,20 / 0,00 g/L) selon le profil et les verres',
  keywords: [
    'alcool', 'alcoolemie', 'ethanol', 'widmark', 'watson', 'elimination', 'ordre 0',
    'biere', 'vin', 'spiritueux', 'verre', 'ivresse', 'toxique', 'conduite', 'toxico',
  ],
  specialties: ['toxico', 'general'],
  contexts: ['urgences', 'ambulatoire', 'rea-bloc'],
  population: 'adult',
  isDemoPhase0: true,
  sources: [
    {
      title: 'Die theoretischen Grundlagen und die praktische Verwendbarkeit der gerichtlich-medizinischen Alkoholbestimmung',
      organizationOrJournal: 'Urban & Schwarzenberg (Widmark EMP)',
      publicationYear: 1932,
      evidenceType: 'article-princeps',
    },
    {
      title: 'Prediction of blood alcohol concentrations in human subjects. Updating the Widmark equation',
      organizationOrJournal: 'Journal of Studies on Alcohol (Watson PE et al.)',
      publicationYear: 1980,
      evidenceType: 'cohorte',
    },
  ],
  lastVerifiedAt: '2026-12-29',
};

export const INTERP_PARACETAMOL: InterpreterBrick = {
  id: 'interp-paracetamol',
  type: 'interpreter',
  interpreterId: 'paracetamol',
  module: 'scores',
  title: 'Paracétamol : Nomogramme de Rumack-Matthew & NAC',
  shortTitle: 'Paracétamol (NAC)',
  subtitle: 'Nomogramme semi-log interactif (courbes 100 / 150 / 200 mg/L), conversion µmol/L ↔ mg/L et posologies NAC IV (Prescott 21 h & SNAP 12 h)',
  keywords: [
    'paracetamol', 'acetaminophen', 'doliprane', 'dafalgan', 'efferalgan',
    'rumack', 'matthew', 'rumack-matthew', 'nomogramme', 'nac', 'n-acetylcysteine',
    'fluimucil', 'snap', 'prescott', 'hepatite', 'toxico', 'imv', 'kings college',
  ],
  specialties: ['toxico', 'hepato-digestif', 'rea-anesth'],
  contexts: ['urgences', 'rea-bloc', 'pediatrie'],
  population: 'both',
  isDemoPhase0: true,
  sources: [
    {
      title: 'Acetaminophen poisoning and toxicity (Rumack-Matthew nomogram)',
      organizationOrJournal: 'Pediatrics (Rumack BH, Matthew H)',
      publicationYear: 1975,
      evidenceType: 'article-princeps',
    },
    {
      title: 'Safety and efficacy of the SNAP 12-hour acetylcysteine regimen for the treatment of paracetamol overdose',
      organizationOrJournal: 'The Lancet / EClinicalMedicine (Pettie JM et al.)',
      publicationYear: 2019,
      evidenceType: 'essai-randomise',
    },
    {
      title: 'Recommandations formalisées d’experts : Prise en charge des intoxications médicamenteuses graves',
      organizationOrJournal: 'SRLF / SFMU',
      publicationYear: 2017,
      evidenceType: 'recommandation',
    },
  ],
  lastVerifiedAt: '2026-12-29',
};

export const INTERP_IMAGING: InterpreterBrick = {
  id: 'interp-imaging',
  type: 'interpreter',
  interpreterId: 'imaging',
  module: 'bio',
  title: 'Imagerie & Prescriptions (Indications, Injection & Sécurité PDC)',
  shortTitle: 'Imagerie & PDC',
  subtitle: '19 protocoles SFR/GBU, IRM vs TDM, temps d’injection, modèles de demande radio & sécurité PDC/IRM',
  keywords: [
    'imagerie', 'scanner', 'tdm', 'irm', 'radio', 'rtx', 'echographie', 'echo', 'doppler',
    'injection', 'pdc', 'iode', 'gadolinium', 'cirtaci', 'esur', 'gbu', 'bebe secoue', 'sbs',
  ],
  specialties: ['general', 'rea-anesth', 'trauma', 'neuro', 'pediatrie'],
  contexts: ['urgences', 'ambulatoire', 'rea-bloc', 'pediatrie'],
  population: 'both',
  isDemoPhase0: true,
  sources: [
    {
      title: 'Guide du Bon Usage des examens d’imagerie médicale (GBU)',
      organizationOrJournal: 'SFR / ASN (France)',
      publicationYear: 2022,
      evidenceType: 'recommandation',
    },
    {
      title: 'ESUR Guidelines on Contrast Agents (v10.0) & Recommandations CIRTACI',
      organizationOrJournal: 'ESUR / SFR-CIRTACI',
      publicationYear: 2018,
      evidenceType: 'recommandation',
    },
  ],
  lastVerifiedAt: '2026-12-29',
};

export const ALL_INTERPRETERS: InterpreterBrick[] = [
  INTERP_ABG,
  INTERP_BURNS,
  INTERP_TRANSFUSION,
  INTERP_VACCINES,
  INTERP_TOX_PK,
  INTERP_ALCOHOL_PK,
  INTERP_PARACETAMOL,
  INTERP_IMAGING,
];

export const ALL_BRICKS: AnyBrick[] = [
  ...ALL_SHEETS,
  ...ALL_CALCULATORS,
  ...ALL_INTERPRETERS,
  ...BIO_PARAMS,
  ...BIO_RATIOS,
  ...BIO_PROFILES,
];

export const BRICKS_BY_ID: ReadonlyMap<string, AnyBrick> = new Map(
  ALL_BRICKS.map((b) => [b.id, b]),
);

export const CALCULATORS_BY_ID: ReadonlyMap<string, CalculatorBrick> = new Map(
  ALL_CALCULATORS.map((c) => [c.id, c]),
);

export const INTERPRETERS_BY_ID: ReadonlyMap<string, InterpreterBrick> = new Map(
  ALL_INTERPRETERS.map((i) => [i.id, i]),
);

export const SHEETS_BY_ID: ReadonlyMap<string, SheetBrick> = new Map(
  ALL_SHEETS.map((s) => [s.id, s]),
);

export const BIO_PARAMS_BY_ID: ReadonlyMap<string, BioParamBrick> = new Map(
  BIO_PARAMS.map((p) => [p.id, p]),
);

export function getBrickById(id: string): AnyBrick | undefined {
  return BRICKS_BY_ID.get(id);
}

const RELATED_CACHE = new Map<string, ReturnType<typeof resolveRelatedBricks>>();

export function getRelatedForBrick(brickId: string) {
  const cached = RELATED_CACHE.get(brickId);
  if (cached) return cached;
  const resolved = resolveRelatedBricks(brickId, BRICKS_BY_ID, KNOWLEDGE_LINKS);
  RELATED_CACHE.set(brickId, resolved);
  return resolved;
}

export { ALL_CALCULATORS, ALL_SHEETS, BIO_PARAMS, BIO_PROFILES, BIO_RATIOS, KNOWLEDGE_LINKS };
