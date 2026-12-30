import type { AnalyteConversionContext, UnitId } from '../types/knowledge';

/**
 * Table centrale de conversion vers les unités SI canoniques.
 * Règle de sécurité clinique : aucune conversion ad hoc dans les composants UI.
 */

export interface UnitConversionResult {
  ok: true;
  value: number;
}

export interface UnitConversionError {
  ok: false;
  reason: string;
}

export type ConversionOutcome = UnitConversionResult | UnitConversionError;

export const UNIT_LABELS: Record<UnitId, string> = {
  mmHg: 'mmHg',
  kPa: 'kPa',
  percent: '%',
  fraction: 'fraction (0,21–1)',
  'L/min': 'L/min',
  'mmol/L': 'mmol/L',
  'g/L': 'g/L',
  'g/dL': 'g/dL',
  'umol/L': 'µmol/L',
  'mg/L': 'mg/L',
  'mg/dL': 'mg/dL',
  ms: 'ms',
  s: 's',
  bpm: '/min',
  'G/L': 'G/L',
  fL: 'fL',
  'U/L': 'U/L',
  'ng/mL': 'ng/mL',
  'ug/L': 'µg/L',
  cm: 'cm',
  kg: 'kg',
  L: 'L',
  'mOsm/kg': 'mOsm/kg',
  'mL/min': 'mL/min',
  'mm/h': 'mm/h',
  'mUI/L': 'mUI/L',
  'pmol/L': 'pmol/L',
  'nmol/L': 'nmol/L',
  'pg/mL': 'pg/mL',
  'ng/L': 'ng/L',
  'UI/L': 'UI/L',
  pts: '/10',
  ans: 'ans',
  pH: 'pH',
};

/**
 * Facteurs moléculaires exacts utilisés pour les conversions masse <-> molaire :
 * - Pression : 1 kPa = 7.50062 mmHg
 * - Urée (MW 60.06 g/mol) : 1 g/L = 16.65 mmol/L
 * - Créatinine (MW 113.12 g/mol) : 1 mg/L = 8.8402 µmol/L ; 1 mg/dL = 88.402 µmol/L
 * - Glucose (MW 180.16 g/mol) : 1 g/L = 5.5506 mmol/L ; 1 mmol/L = 18.016 mg/dL
 * - Calcium (MW 40.078 g/mol) : 1 mmol/L = 40.078 mg/L = 4.0078 mg/dL
 * - Hémoglobine : 1 g/dL = 10 g/L
 * - D-dimères : 1 ng/mL = 1 µg/L (identiques)
 * - Bilirubine (MW 584.66 g/mol) : 1 mg/L = 1.7104 µmol/L ; 1 mg/dL = 17.104 µmol/L
 */
type ConversionKey = string;

const CONVERTERS: Partial<Record<ConversionKey, (v: number) => number>> = {
  // Pression (PaO2, PaCO2)
  'kPa->mmHg': (v) => v * 7.50062,
  'mmHg->kPa': (v) => v / 7.50062,

  // FiO2 (% <-> fraction)
  'percent->fraction': (v) => v / 100,
  'fraction->percent': (v) => v * 100,

  // Temps (QT, RR)
  's->ms': (v) => v * 1000,
  'ms->s': (v) => v / 1000,

  // Hémoglobine & Albumine (g/L <-> g/dL)
  'g/L->g/dL': (v) => v / 10,
  'g/dL->g/L': (v) => v * 10,

  // Concentration molaire directe (ex. créatinine urinaire mmol/L <-> µmol/L)
  'mmol/L->umol/L': (v) => v * 1000,
  'umol/L->mmol/L': (v) => v / 1000,

  // D-dimères & biomarqueurs cardiaques
  'ug/L->ng/mL': (v) => v,
  'ng/mL->ug/L': (v) => v,
  'pg/mL->ng/L': (v) => v,
  'ng/L->pg/mL': (v) => v,

  // Glucose (dépend de la masse molaire)
  'glucose:g/L->mmol/L': (v) => v * 5.5506,
  'glucose:mmol/L->g/L': (v) => v / 5.5506,
  'glucose:mg/dL->mmol/L': (v) => v / 18.016,
  'glucose:mmol/L->mg/dL': (v) => v * 18.016,

  // Calcium (dépend de la masse molaire)
  'calcium:mg/L->mmol/L': (v) => v / 40.078,
  'calcium:mmol/L->mg/L': (v) => v * 40.078,
  'calcium:mg/dL->mmol/L': (v) => v / 4.0078,
  'calcium:mmol/L->mg/dL': (v) => v * 4.0078,

  // Cholestérol (MW 386.65 g/mol : 1 g/L = 2.5863 mmol/L)
  'cholesterol:g/L->mmol/L': (v) => v * 2.5863,
  'cholesterol:mmol/L->g/L': (v) => v / 2.5863,

  // Urée (dépend de la masse molaire -> clé préfixée par analyte)
  'urea:g/L->mmol/L': (v) => v * 16.65,
  'urea:mmol/L->g/L': (v) => v / 16.65,
  'urea:mg/dL->mmol/L': (v) => v * 0.1665,
  'urea:mmol/L->mg/dL': (v) => v / 0.1665,

  // Créatinine (dépend de la masse molaire -> clé préfixée par analyte)
  'creatinine:mg/L->umol/L': (v) => v * 8.8402,
  'creatinine:umol/L->mg/L': (v) => v / 8.8402,
  'creatinine:mg/dL->umol/L': (v) => v * 88.402,
  'creatinine:umol/L->mg/dL': (v) => v / 88.402,

  // Bilirubine
  'bilirubin:mg/L->umol/L': (v) => v * 1.7104,
  'bilirubin:umol/L->mg/L': (v) => v / 1.7104,
  'bilirubin:mg/dL->umol/L': (v) => v * 17.104,
  'bilirubin:umol/L->mg/dL': (v) => v / 17.104,
};

export function convertUnit(
  value: number,
  from: UnitId,
  to: UnitId,
  analyteContext?: AnalyteConversionContext,
): ConversionOutcome {
  if (!Number.isFinite(value)) {
    return { ok: false, reason: 'Valeur numérique non finie.' };
  }

  if (from === to) {
    return { ok: true, value };
  }

  if (analyteContext) {
    const analyteKey: ConversionKey = `${analyteContext}:${from}->${to}`;
    const analyteFn = CONVERTERS[analyteKey];
    if (analyteFn) {
      const converted = analyteFn(value);
      if (!Number.isFinite(converted)) {
        return { ok: false, reason: 'Débordement numérique lors de la conversion.' };
      }
      return { ok: true, value: converted };
    }
  }

  const genericKey: ConversionKey = `${from}->${to}`;
  const genericFn = CONVERTERS[genericKey];
  if (genericFn) {
    const converted = genericFn(value);
    if (!Number.isFinite(converted)) {
      return { ok: false, reason: 'Débordement numérique lors de la conversion.' };
    }
    return { ok: true, value: converted };
  }

  return {
    ok: false,
    reason: `Conversion impossible de ${from} vers ${to}.`,
  };
}

/**
 * Parse une chaîne saisie au clavier mobile (accepte virgule ou point décimal).
 * Retourne `null` si vide, `'invalid'` si syntaxe invalide ou non finie.
 */
export function parseClinicalNumber(raw: string): number | null | 'invalid' {
  const trimmed = raw.trim();
  if (trimmed === '') {
    return null;
  }
  const normalized = trimmed.replace(',', '.');
  if (!/^[+-]?(\d+(\.\d*)?|\.\d+)$/.test(normalized)) {
    return 'invalid';
  }
  const num = Number(normalized);
  if (!Number.isFinite(num)) {
    return 'invalid';
  }
  return num;
}

export function formatClinicalNumber(value: number, decimals = 1): string {
  if (!Number.isFinite(value)) {
    return '—';
  }
  return new Intl.NumberFormat('fr-FR', {
    minimumFractionDigits: 0,
    maximumFractionDigits: decimals,
  }).format(value);
}
