export type Population = 'adult' | 'pediatric' | 'both';

export type PopulationMode = 'adult' | 'pediatric';

export type ModuleTileId =
  | 'points-d-appel'
  | 'bio'
  | 'scores'
  | 'ecg'
  | 'grossesse'
  | 'pediatrie'
  | 'pedagogie'
  | 'antibiotherapie'
  | 'dechocage'
  | 'pharmacologie';

export type BrickType =
  | 'point-d-appel'
  | 'situation'
  | 'geste'
  | 'semiologie'
  | 'protocole'
  | 'calculator'
  | 'interpreter'
  | 'bio-param'
  | 'bio-ratio'
  | 'bio-profile'
  | 'ecg-tool';

export type Specialty =
  | 'cardio'
  | 'pneumo'
  | 'neuro'
  | 'nephro'
  | 'hepato-digestif'
  | 'hemato'
  | 'infectio'
  | 'endocrino'
  | 'locomoteur'
  | 'trauma'
  | 'rea-anesth'
  | 'dermato-chir'
  | 'orl-ophtalmo'
  | 'gyneco-obs'
  | 'psychiatrie'
  | 'toxico'
  | 'pediatrie'
  | 'general';

export type ClinicalContext = 'urgences' | 'ambulatoire' | 'rea-bloc' | 'pediatrie';

export type CalculatorCategory =
  | 'gravite'
  | 'probabilite'
  | 'decision'
  | 'formule'
  | 'estimation';

export type EvidenceType =
  | 'recommandation'
  | 'meta-analyse'
  | 'essai-randomise'
  | 'cohorte'
  | 'article-princeps'
  | 'revue';

/**
 * Référence EBM obligatoire sur chaque brique (sociétés savantes, PubMed, revues majeures).
 * Inclut systématiquement l'année de publication de la source.
 */
export interface EvidenceSource {
  title: string;
  organizationOrJournal: string;
  publicationYear: number;
  evidenceType?: EvidenceType;
  pmidOrDoi?: string;
}

export type LinkRelation =
  | 'peut-reveler'
  | 'a-caracteriser-par'
  | 'a-demander'
  | 'evalue-par'
  | 'geste-associe'
  | 'complication'
  | 'outil-utile';

/**
 * Lien multidirectionnel du graphe de connaissances.
 * Écrit une seule fois, traversable dans les deux sens avec son « pourquoi ».
 */
export interface KnowledgeLink {
  fromId: string;
  toId: string;
  relation: LinkRelation;
  why: string;
  reverseLabel?: string;
  strength?: 'majeur' | 'standard' | 'secondaire';
}

export interface BaseBrick {
  id: string;
  type: BrickType;
  module: ModuleTileId;
  title: string;
  shortTitle?: string;
  subtitle: string;
  keywords: string[];
  specialties: Specialty[];
  contexts: ClinicalContext[];
  population: Population;
  isDemoPhase0: boolean;
  sources: EvidenceSource[];
  lastVerifiedAt: string; // YYYY-MM-DD
}

/* ============================================================================
 * MOTEUR 1 — CALCULATEURS & OUTILS APPELABLES (« COMME DES FONCTIONS »)
 * ========================================================================== */

export type AnalyteConversionContext =
  | 'urea'
  | 'creatinine'
  | 'bilirubin'
  | 'glucose'
  | 'calcium'
  | 'cholesterol';

export type UnitId =
  | 'mmHg'
  | 'kPa'
  | 'percent'
  | 'fraction'
  | 'L/min'
  | 'mmol/L'
  | 'g/L'
  | 'g/dL'
  | 'umol/L'
  | 'mg/L'
  | 'mg/dL'
  | 'ms'
  | 's'
  | 'bpm'
  | 'G/L'
  | 'fL'
  | 'U/L'
  | 'ng/mL'
  | 'ug/L'
  | 'cm'
  | 'kg'
  | 'L'
  | 'mOsm/kg'
  | 'mL/min'
  | 'mm/h'
  | 'mUI/L'
  | 'pmol/L'
  | 'nmol/L'
  | 'pg/mL'
  | 'ng/L'
  | 'UI/L'
  | 'pts'
  | 'ans'
  | 'pH';

export interface NumberInputField {
  kind: 'number';
  id: string;
  label: string;
  helper?: string;
  canonicalUnit: UnitId;
  selectableUnits: UnitId[];
  analyteContext?: AnalyteConversionContext;
  /** Bornes physiologiques strictes dans l'unité canonique */
  min: number;
  max: number;
  step?: number;
  placeholder?: string;
  required?: boolean;
  /** Permet de pré-remplir ou d'invoquer un autre outil depuis ce champ (ex. estimer FiO2) */
  helperToolId?: string;
  helperToolLabel?: string;
}

export interface BooleanInputField {
  kind: 'boolean';
  id: string;
  label: string;
  helper?: string;
  pointsBadge?: string;
  defaultValue?: boolean;
}

export interface SelectOption {
  value: string;
  label: string;
  helper?: string;
  badge?: string;
}

export interface SelectInputField {
  kind: 'select';
  id: string;
  label: string;
  helper?: string;
  options: SelectOption[];
  defaultValue: string;
}

export type CalculatorField =
  | NumberInputField
  | BooleanInputField
  | SelectInputField;

export type RawCalculatorValues = Record<string, string | boolean>;
export type SelectedUnitsMap = Record<string, UnitId>;
export type CanonicalCalculatorValues = Record<string, number | boolean | string | undefined>;

export type ResultSeverity =
  | 'neutral'
  | 'info'
  | 'low'
  | 'moderate'
  | 'high'
  | 'critical';

export type CalculationOutcome =
  | {
      status: 'incomplete';
      missingLabels: string[];
    }
  | {
      status: 'invalid';
      reason: string;
      fieldId?: string;
    }
  | {
      status: 'ok';
      value: number | string;
      unit?: string;
      secondaryValues?: Array<{ label: string; value: string }>;
      severity: ResultSeverity;
      headline: string;
      interpretation: string;
      limits: string[];
      formulaText: string;
      suggestedToolIds?: string[];
    };

export interface CalculatorBrick extends BaseBrick {
  type: 'calculator';
  category: CalculatorCategory;
  /** Permet de distinguer explicitement les Scores cliniques des Calculs / formules */
  toolKind?: 'score' | 'calcul';
  /** Vrai si cet outil peut être invoqué dans un tiroir depuis d'autres fiches */
  callableInline: boolean;
  fields: CalculatorField[];
  compute: (values: CanonicalCalculatorValues) => CalculationOutcome;
}

/* ============================================================================
 * MOTEUR 3 — FICHES STRUCTURÉES & APPROCHE FRACTALE (ZOOM RÉCURSIF)
 * ========================================================================== */

export type NodeSeverity = 'neutral' | 'info' | 'warning' | 'critical';

/**
 * Nœud fractal récursif :
 * - Niveau 1 (dézoom) : title + summary + badge
 * - Niveau 2 (tap) : why + details + children (zoom progressif sans limite)
 * - Niveau 3 (saut) : linkToId vers une autre brique ou invokeToolIds inline
 */
export interface ZoomNode {
  id: string;
  title: string;
  summary?: string;
  badge?: string;
  severity?: NodeSeverity;
  why?: string;
  details?: string[];
  children?: ZoomNode[];
  invokeToolIds?: string[];
  linkToId?: string;
  population?: Population;
}

export interface ChecklistItem {
  id: string;
  category?: string;
  label: string;
  note?: string;
  required?: boolean;
}

export interface SheetBlock {
  id: string;
  number?: number;
  title: string;
  subtitle?: string;
  tone?: 'default' | 'danger' | 'info' | 'action' | 'pediatric';
  population?: Population;
  nodes?: ZoomNode[];
  checklist?: ChecklistItem[];
  invokeToolIds?: string[];
}

export interface SheetBrick extends BaseBrick {
  type: 'point-d-appel' | 'situation' | 'geste' | 'semiologie' | 'protocole';
  summaryBanner: string;
  quickToolIds?: string[];
  blocks: SheetBlock[];
}

/* ============================================================================
 * MOTEUR 2 — BIO COMBINATOIRE (A → B ET B → A)
 * ========================================================================== */

export interface BioParamBrick extends BaseBrick {
  type: 'bio-param';
  symbol: string;
  group:
    | 'renale'
    | 'urinaire'
    | 'ionogramme'
    | 'hemato'
    | 'hemolyse'
    | 'hepatique'
    | 'inflammation'
    | 'thyroide'
    | 'surrenale'
    | 'phosphocalcique'
    | 'cardiaque'
    | 'grossesse-onco'
    | 'coagulation'
    | 'gazometrie';
  canonicalUnit: UnitId;
  selectableUnits: UnitId[];
  physiologicalBounds: { min: number; max: number };
  adultRefRange: { min?: number; max?: number; label: string };
  pediatricRefNote?: string;
  highSummary: string;
  lowSummary: string;
  highCauses: ZoomNode[];
  lowCauses: ZoomNode[];
  preAnalyticalTraps: string[];
  gravitySigns: string[];
}

export interface BioRatioBrick extends BaseBrick {
  type: 'bio-ratio';
  requiredParamIds: string[];
  formulaText: string;
  clinicalPurpose: string;
  compute: (canonicalParamValues: Record<string, number | undefined>) => CalculationOutcome;
}

export interface ProfileParamExpectation {
  paramId: string;
  expectedDirection: 'high' | 'low' | 'normal-or-high' | 'any';
  essential: boolean;
  why: string;
  thresholdHint?: string;
}

export interface BioProfileBrick extends BaseBrick {
  type: 'bio-profile';
  clinicalQuestion: string;
  expectedParams: ProfileParamExpectation[];
  interpretationSummary: string;
  pitfalls: string[];
  linkedSheetId?: string;
}

/* ============================================================================
 * MOTEUR 4 — ECG (MESURES OBJECTIVES + LECTURE FRACHI)
 * ========================================================================== */

export interface EcgMeasurementGuide {
  id: string;
  title: string;
  symbol: string;
  howToMeasure: string;
  adultNorm: string;
  pediatricNorm: string;
  redFlags: string[];
  invokeToolId?: string;
}

export interface FrachiStep {
  letter: 'F' | 'R' | 'A' | 'C' | 'H' | 'I';
  title: string;
  coreQuestion: string;
  invokeToolIds?: string[];
  nodes: ZoomNode[];
}

export interface EcgPatternStage {
  stage: string;
  severity: 'info' | 'warning' | 'critical';
  signs: string;
  actionHint?: string;
}

export interface EcgPatternGuide {
  id: string;
  title: string;
  category: 'electrolytes' | 'syndromes' | 'toxique-physique';
  badge: string;
  summary: string;
  stages: EcgPatternStage[];
  pearls: string[];
  invokeToolIds?: string[];
  linkToIds?: string[];
}

export interface EcgCoronaryTerritory {
  id: string;
  name: string;
  leads: string[];
  artery: string;
  mirrorLeads: string;
  extraLeadsToRecord?: string;
  clinicalPearls: string[];
  severity: 'warning' | 'critical';
}

export interface EcgStemiEquivalent {
  id: string;
  name: string;
  badge: string;
  artery: string;
  ecgCriteria: string[];
  clinicalTraps: string[];
  actionUrgent: string;
}

export interface InterpreterBrick extends BaseBrick {
  type: 'interpreter';
  interpreterId: 'abg' | 'burns' | 'transfusion' | 'vaccines' | 'tox-pk' | 'alcohol-pk' | 'paracetamol' | 'imaging';
}

export type AnyBrick =
  | CalculatorBrick
  | InterpreterBrick
  | SheetBrick
  | BioParamBrick
  | BioRatioBrick
  | BioProfileBrick;
