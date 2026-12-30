import type {
  BrickType,
  CalculatorCategory,
  ClinicalContext,
  ResultSeverity,
  Specialty,
} from '../core/types/knowledge';

export const SPECIALTY_LABELS: Record<Specialty, string> = {
  cardio: 'Cardiologie',
  pneumo: 'Pneumologie',
  neuro: 'Neurologie',
  nephro: 'Néphrologie',
  'hepato-digestif': 'Hépato-digestif',
  hemato: 'Hématologie',
  infectio: 'Infectiologie',
  endocrino: 'Endocrinologie',
  locomoteur: 'Locomoteur / Rhumato',
  trauma: 'Traumatologie',
  'rea-anesth': 'Réa / Anesthésie',
  'dermato-chir': 'Dermato / Petite chir',
  'orl-ophtalmo': 'ORL / Ophtalmo / Stomato',
  'gyneco-obs': 'Gynéco / Obstétrique',
  psychiatrie: 'Psychiatrie',
  toxico: 'Toxicologie',
  pediatrie: 'Pédiatrie',
  general: 'Médecine générale',
};

export const CONTEXT_LABELS: Record<ClinicalContext, string> = {
  urgences: 'Urgences / Garde',
  ambulatoire: 'Ambulatoire / MG',
  'rea-bloc': 'Réa / Bloc',
  pediatrie: 'Pédiatrie',
};

export const CALCULATOR_CATEGORY_LABELS: Record<CalculatorCategory, string> = {
  gravite: 'Gravité',
  probabilite: 'Probabilité diagnostique',
  decision: 'Aide à la décision',
  formule: 'Formule / Correction',
  estimation: 'Estimation lit du malade',
};

export const BRICK_TYPE_LABELS: Record<BrickType, string> = {
  'point-d-appel': 'Point d’appel',
  situation: 'Situation / CAT',
  geste: 'Geste technique',
  semiologie: 'Sémiologie',
  protocole: 'Protocole / Pense-bête',
  calculator: 'Score / Calcul',
  interpreter: 'Interpréteur',
  'bio-param': 'Paramètre bio',
  'bio-ratio': 'Ratio bio',
  'bio-profile': 'Profil bio',
  'ecg-tool': 'ECG',
};

export const BRICK_TYPE_COLORS: Record<BrickType, string> = {
  'point-d-appel': 'bg-sky-500/15 text-sky-300 border-sky-500/30',
  situation: 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30',
  geste: 'bg-teal-500/15 text-teal-300 border-teal-500/30',
  semiologie: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30',
  protocole: 'bg-emerald-500/15 text-emerald-200 border-emerald-500/35',
  calculator: 'bg-violet-500/15 text-violet-300 border-violet-500/30',
  interpreter: 'bg-amber-500/15 text-amber-200 border-amber-500/40',
  'bio-param': 'bg-rose-500/15 text-rose-300 border-rose-500/30',
  'bio-ratio': 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  'bio-profile': 'bg-fuchsia-500/15 text-fuchsia-300 border-fuchsia-500/30',
  'ecg-tool': 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
};

export const SEVERITY_STYLES: Record<
  ResultSeverity,
  { border: string; bg: string; badge: string; value: string }
> = {
  neutral: {
    border: 'border-slate-700',
    bg: 'bg-slate-900/90',
    badge: 'bg-slate-700 text-slate-200',
    value: 'text-slate-100',
  },
  info: {
    border: 'border-sky-500/40',
    bg: 'bg-sky-950/40',
    badge: 'bg-sky-500/20 text-sky-200',
    value: 'text-sky-300',
  },
  low: {
    border: 'border-emerald-500/40',
    bg: 'bg-emerald-950/35',
    badge: 'bg-emerald-500/20 text-emerald-200',
    value: 'text-emerald-300',
  },
  moderate: {
    border: 'border-amber-500/50',
    bg: 'bg-amber-950/35',
    badge: 'bg-amber-500/20 text-amber-200',
    value: 'text-amber-300',
  },
  high: {
    border: 'border-orange-500/60',
    bg: 'bg-orange-950/40',
    badge: 'bg-orange-500/20 text-orange-200',
    value: 'text-orange-300',
  },
  critical: {
    border: 'border-rose-500/70',
    bg: 'bg-rose-950/45',
    badge: 'bg-rose-500/25 text-rose-200',
    value: 'text-rose-300',
  },
};
