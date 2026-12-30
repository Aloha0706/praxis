import type {
  AnalyteConversionContext,
  CalculationOutcome,
  CalculatorBrick,
  CanonicalCalculatorValues,
  RawCalculatorValues,
  SelectedUnitsMap,
} from '../types/knowledge';
import { convertUnit, parseClinicalNumber, UNIT_LABELS } from '../units/converter';

/**
 * Verrou de sécurité clinique pour tous les calculateurs.
 *
 * Garantit :
 * 1. Conversion systématique vers l'unité SI canonique.
 * 2. Rejet explicite de toute saisie non numérique, NaN, Infinity ou hors bornes physiologiques.
 * 3. Vérification post-calcul qu'aucune valeur retournée n'est NaN / Infinity.
 */
export function safeEvaluateCalculator(
  calculator: CalculatorBrick,
  rawValues: RawCalculatorValues,
  selectedUnits: SelectedUnitsMap,
  analyteContexts?: Record<string, AnalyteConversionContext>,
): CalculationOutcome {
  const canonicalValues: CanonicalCalculatorValues = {};
  const missingLabels: string[] = [];

  for (const field of calculator.fields) {
    if (field.kind === 'boolean') {
      const raw = rawValues[field.id];
      canonicalValues[field.id] =
        typeof raw === 'boolean' ? raw : Boolean(field.defaultValue);
      continue;
    }

    if (field.kind === 'select') {
      const raw = rawValues[field.id];
      canonicalValues[field.id] =
        typeof raw === 'string' && raw.length > 0 ? raw : field.defaultValue;
      continue;
    }

    // Champ numérique
    const raw = rawValues[field.id];
    const rawStr = typeof raw === 'string' ? raw : '';
    const parsed = parseClinicalNumber(rawStr);

    if (parsed === null) {
      if (field.required !== false) {
        missingLabels.push(field.label);
      }
      canonicalValues[field.id] = undefined;
      continue;
    }

    if (parsed === 'invalid') {
      return {
        status: 'invalid',
        fieldId: field.id,
        reason: `Saisie invalide pour « ${field.label} ». Utilisez uniquement un nombre valide.`,
      };
    }

    const activeUnit = selectedUnits[field.id] ?? field.canonicalUnit;
    const conv = convertUnit(
      parsed,
      activeUnit,
      field.canonicalUnit,
      field.analyteContext ?? analyteContexts?.[field.id],
    );

    if (!conv.ok) {
      return {
        status: 'invalid',
        fieldId: field.id,
        reason: conv.reason,
      };
    }

    const canonical = conv.value;

    // Contrôle strict des bornes physiologiques
    if (canonical < field.min || canonical > field.max) {
      const unitLabel = UNIT_LABELS[field.canonicalUnit];
      return {
        status: 'invalid',
        fieldId: field.id,
        reason: `Valeur hors bornes physiologiques pour « ${field.label} » (plage acceptée : ${field.min} à ${field.max} ${unitLabel}). Vérifiez la saisie et l'unité.`,
      };
    }

    canonicalValues[field.id] = canonical;
  }

  if (missingLabels.length > 0) {
    return {
      status: 'incomplete',
      missingLabels,
    };
  }

  const outcome = calculator.compute(canonicalValues);

  // Double verrou post-calcul : jamais de NaN ou Infinity affichés
  if (outcome.status === 'ok') {
    if (typeof outcome.value === 'number' && !Number.isFinite(outcome.value)) {
      return {
        status: 'invalid',
        reason: 'Résultat numérique invalide (division par zéro ou débordement).',
      };
    }
    if (typeof outcome.value === 'string' && /NaN|Infinity/i.test(outcome.value)) {
      return {
        status: 'invalid',
        reason: 'Résultat textuel invalide détecté par le garde-fou de sécurité.',
      };
    }
  }

  return outcome;
}
