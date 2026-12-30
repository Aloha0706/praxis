import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Calculator,
  ChevronDown,
  ChevronUp,
  Info,
  RotateCcw,
} from 'lucide-react';
import type {
  CalculatorBrick,
  RawCalculatorValues,
  SelectedUnitsMap,
} from '../../core/types/knowledge';
import { safeEvaluateCalculator } from '../../core/safety/calculatorGuard';
import { UNIT_LABELS } from '../../core/units/converter';
import { CALCULATORS_BY_ID } from '../../content/registry';
import { SEVERITY_STYLES } from '../../ui/labels';
import { SourceFooter } from '../../ui/components/SourceFooter';
import { RelatedLinksSection } from '../../ui/components/RelatedLinksSection';

interface CalculatorEngineProps {
  calculator: CalculatorBrick;
  compact?: boolean;
  initialValues?: RawCalculatorValues;
  initialUnits?: SelectedUnitsMap;
  onNavigateBrick: (id: string) => void;
  onInvokeTool: (toolId: string) => void;
}

function buildInitialValues(calc: CalculatorBrick): RawCalculatorValues {
  const initial: RawCalculatorValues = {};
  for (const field of calc.fields) {
    if (field.kind === 'boolean') {
      initial[field.id] = Boolean(field.defaultValue);
    } else if (field.kind === 'select') {
      initial[field.id] = field.defaultValue;
    } else {
      initial[field.id] = '';
    }
  }
  return initial;
}

function buildInitialUnits(calc: CalculatorBrick): SelectedUnitsMap {
  const initial: SelectedUnitsMap = {};
  for (const field of calc.fields) {
    if (field.kind === 'number') {
      // Préférence intuitive : % par défaut si disponible pour FiO2
      initial[field.id] = field.selectableUnits[0] ?? field.canonicalUnit;
    }
  }
  return initial;
}

export function CalculatorEngine({
  calculator,
  compact = false,
  initialValues,
  initialUnits,
  onNavigateBrick,
  onInvokeTool,
}: CalculatorEngineProps) {
  const [rawValues, setRawValues] = useState<RawCalculatorValues>(() => ({
    ...buildInitialValues(calculator),
    ...(initialValues ?? {}),
  }));
  const [selectedUnits, setSelectedUnits] = useState<SelectedUnitsMap>(() => ({
    ...buildInitialUnits(calculator),
    ...(initialUnits ?? {}),
  }));
  const [showFormula, setShowFormula] = useState(false);

  const outcome = useMemo(
    () => safeEvaluateCalculator(calculator, rawValues, selectedUnits),
    [calculator, rawValues, selectedUnits],
  );

  const handleReset = () => {
    setRawValues(buildInitialValues(calculator));
    setSelectedUnits(buildInitialUnits(calculator));
  };

  return (
    <div className="space-y-4">
      {/* Bandeau résultat toujours visible en temps réel */}
      <div className="sticky top-0 z-10 -mx-1 rounded-2xl bg-[#090d16]/95 p-1 backdrop-blur">
        {outcome.status === 'incomplete' && (
          <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                Résultat en temps réel
              </span>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs text-slate-400 hover:bg-slate-800 hover:text-slate-200"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                RAZ
              </button>
            </div>
            <p className="mt-1.5 text-sm text-slate-300">
              Renseignez :{' '}
              <span className="font-medium text-sky-300">
                {outcome.missingLabels.join(', ')}
              </span>
            </p>
          </div>
        )}

        {outcome.status === 'invalid' && (
          <div className="rounded-2xl border border-rose-500/60 bg-rose-950/50 p-4">
            <div className="flex items-start gap-2.5">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-400" />
              <div className="flex-1">
                <p className="text-xs font-semibold uppercase tracking-wide text-rose-300">
                  Saisie hors bornes ou invalide — calcul bloqué
                </p>
                <p className="mt-1 text-sm text-rose-100">{outcome.reason}</p>
              </div>
              <button
                type="button"
                onClick={handleReset}
                className="rounded-lg bg-rose-900/60 px-2.5 py-1.5 text-xs font-medium text-rose-100"
              >
                RAZ
              </button>
            </div>
          </div>
        )}

        {outcome.status === 'ok' && (
          <div
            className={`rounded-2xl border p-4 transition-colors ${SEVERITY_STYLES[outcome.severity].border} ${SEVERITY_STYLES[outcome.severity].bg}`}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex items-baseline gap-2">
                  <span
                    className={`text-3xl font-bold tracking-tight tabular-nums ${SEVERITY_STYLES[outcome.severity].value}`}
                  >
                    {outcome.value}
                  </span>
                  {outcome.unit && (
                    <span className="text-sm font-medium text-slate-300">
                      {outcome.unit}
                    </span>
                  )}
                </div>
                <p className="mt-1 text-sm font-semibold text-slate-100">
                  {outcome.headline}
                </p>
              </div>

              <button
                type="button"
                onClick={handleReset}
                className="inline-flex min-h-[36px] shrink-0 items-center gap-1 rounded-xl border border-slate-700/70 bg-slate-900/70 px-2.5 py-1.5 text-xs font-medium text-slate-300 active:scale-95"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                RAZ
              </button>
            </div>

            <p className="mt-2 text-xs leading-relaxed text-slate-200">
              {outcome.interpretation}
            </p>

            {outcome.secondaryValues && outcome.secondaryValues.length > 0 && (
              <div className="mt-3 grid grid-cols-2 gap-2">
                {outcome.secondaryValues.map((sec) => (
                  <div
                    key={sec.label}
                    className="rounded-xl bg-slate-950/60 px-2.5 py-1.5"
                  >
                    <p className="text-[11px] text-slate-400">{sec.label}</p>
                    <p className="text-xs font-semibold text-slate-100 tabular-nums">
                      {sec.value}
                    </p>
                  </div>
                ))}
              </div>
            )}

            {outcome.suggestedToolIds && outcome.suggestedToolIds.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {outcome.suggestedToolIds.map((toolId) => {
                  const target = CALCULATORS_BY_ID.get(toolId);
                  if (!target) return null;
                  return (
                    <button
                      key={toolId}
                      type="button"
                      onClick={() => onInvokeTool(toolId)}
                      className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-violet-400/40 bg-violet-500/20 px-3 py-1.5 text-xs font-semibold text-violet-100 active:scale-95"
                    >
                      <Calculator className="h-3.5 w-3.5" />
                      Enchaîner : {target.shortTitle ?? target.title}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Champs déclaratifs */}
      <div className="space-y-3">
        {calculator.fields.map((field) => {
          if (field.kind === 'boolean') {
            const checked = Boolean(rawValues[field.id]);
            return (
              <button
                key={field.id}
                type="button"
                onClick={() =>
                  setRawValues((prev) => ({ ...prev, [field.id]: !checked }))
                }
                className={`flex min-h-[54px] w-full items-center justify-between gap-3 rounded-2xl border p-3.5 text-left transition-all active:scale-[0.99] ${
                  checked
                    ? 'border-sky-500/70 bg-sky-500/15 text-slate-100'
                    : 'border-slate-800 bg-slate-900/70 text-slate-300'
                }`}
              >
                <div className="flex-1">
                  <span className="text-sm font-medium leading-snug">
                    {field.label}
                  </span>
                  {field.helper && (
                    <p className="mt-0.5 text-xs text-slate-400">{field.helper}</p>
                  )}
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  {field.pointsBadge && (
                    <span
                      className={`rounded-lg px-2 py-0.5 text-xs font-bold tabular-nums ${
                        checked
                          ? 'bg-sky-500 text-slate-950'
                          : 'bg-slate-800 text-slate-400'
                      }`}
                    >
                      {field.pointsBadge}
                    </span>
                  )}
                  <span
                    className={`flex h-6 w-11 items-center rounded-full p-0.5 transition-colors ${
                      checked ? 'bg-sky-500' : 'bg-slate-700'
                    }`}
                  >
                    <span
                      className={`h-5 w-5 rounded-full bg-white shadow transition-transform ${
                        checked ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </span>
                </div>
              </button>
            );
          }

          if (field.kind === 'select') {
            const current = String(rawValues[field.id] ?? field.defaultValue);
            return (
              <div
                key={field.id}
                className="rounded-2xl border border-slate-800 bg-slate-900/70 p-3.5"
              >
                <label className="block text-sm font-semibold text-slate-200">
                  {field.label}
                </label>
                {field.helper && (
                  <p className="mt-0.5 text-xs text-slate-400">{field.helper}</p>
                )}
                <div className="mt-2.5 grid gap-2">
                  {field.options.map((opt) => {
                    const active = current === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() =>
                          setRawValues((prev) => ({ ...prev, [field.id]: opt.value }))
                        }
                        className={`flex min-h-[46px] items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-left transition-colors ${
                          active
                            ? 'border-sky-500 bg-sky-500/15 text-slate-100'
                            : 'border-slate-800 bg-slate-950/60 text-slate-300'
                        }`}
                      >
                        <div>
                          <div className="text-sm font-medium">{opt.label}</div>
                          {opt.helper && (
                            <div className="text-xs text-slate-400">{opt.helper}</div>
                          )}
                        </div>
                        {opt.badge && (
                          <span className="shrink-0 rounded-lg bg-slate-800 px-2 py-0.5 text-xs font-semibold text-slate-200 tabular-nums">
                            {opt.badge}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          }

          // Champ numérique
          const activeUnit = selectedUnits[field.id] ?? field.canonicalUnit;
          const isFieldInvalid =
            outcome.status === 'invalid' && outcome.fieldId === field.id;
          const currentRaw = rawValues[field.id];
          const textValue = typeof currentRaw === 'string' ? currentRaw : '';

          return (
            <div
              key={field.id}
              className={`rounded-2xl border p-3.5 ${
                isFieldInvalid
                  ? 'border-rose-500/70 bg-rose-950/20'
                  : 'border-slate-800 bg-slate-900/70'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label
                  htmlFor={`field-${calculator.id}-${field.id}`}
                  className="text-sm font-semibold text-slate-200"
                >
                  {field.label}
                </label>

                {field.selectableUnits.length > 1 && (
                  <div className="inline-flex rounded-xl border border-slate-700 bg-slate-950 p-0.5">
                    {field.selectableUnits.map((u) => (
                      <button
                        key={u}
                        type="button"
                        onClick={() =>
                          setSelectedUnits((prev) => ({ ...prev, [field.id]: u }))
                        }
                        className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors ${
                          activeUnit === u
                            ? 'bg-sky-500 text-slate-950'
                            : 'text-slate-400'
                        }`}
                      >
                        {UNIT_LABELS[u]}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {field.helper && (
                <p className="mt-0.5 text-xs text-slate-400">{field.helper}</p>
              )}

              <div className="mt-2.5 flex items-center gap-2">
                <input
                  id={`field-${calculator.id}-${field.id}`}
                  type="text"
                  inputMode="decimal"
                  autoComplete="off"
                  value={textValue}
                  placeholder={field.placeholder ?? ''}
                  onChange={(e) =>
                    setRawValues((prev) => ({ ...prev, [field.id]: e.target.value }))
                  }
                  className="min-h-[48px] w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 text-base font-semibold text-slate-100 tabular-nums placeholder:font-normal placeholder:text-slate-600 focus:border-sky-500 focus:outline-none"
                />
                <span className="shrink-0 rounded-xl bg-slate-800 px-3 py-3 text-xs font-semibold text-slate-300">
                  {UNIT_LABELS[activeUnit]}
                </span>
              </div>

              {field.helperToolId && (
                <button
                  type="button"
                  onClick={() => onInvokeTool(field.helperToolId!)}
                  className="mt-2.5 inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-violet-500/40 bg-violet-500/10 px-3 py-1.5 text-xs font-semibold text-violet-200 active:scale-95"
                >
                  <Calculator className="h-3.5 w-3.5" />
                  {field.helperToolLabel ?? 'Ouvrir l’outil d’aide'}
                </button>
              )}
            </div>
          );
        })}
      </div>

      {/* Limites & formule dépliables */}
      {outcome.status === 'ok' && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-3.5">
          <button
            type="button"
            onClick={() => setShowFormula((v) => !v)}
            className="flex w-full items-center justify-between text-xs font-semibold uppercase tracking-wide text-slate-300"
          >
            <span className="inline-flex items-center gap-1.5">
              <Info className="h-4 w-4 text-sky-400" />
              Limites d’utilisation & formule
            </span>
            {showFormula ? (
              <ChevronUp className="h-4 w-4 text-slate-400" />
            ) : (
              <ChevronDown className="h-4 w-4 text-slate-400" />
            )}
          </button>

          {showFormula && (
            <div className="mt-3 space-y-2.5 border-t border-slate-800 pt-3 text-xs text-slate-300">
              <div className="rounded-xl bg-slate-950/70 p-2.5 font-mono text-[11px] text-sky-200">
                {outcome.formulaText}
              </div>
              <ul className="list-disc space-y-1.5 pl-4 text-slate-300">
                {outcome.limits.map((lim, i) => (
                  <li key={i}>{lim}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {!compact && (
        <>
          <RelatedLinksSection
            brickId={calculator.id}
            onNavigateBrick={onNavigateBrick}
            onInvokeTool={onInvokeTool}
          />
          <SourceFooter
            sources={calculator.sources}
            lastVerifiedAt={calculator.lastVerifiedAt}
            isDemoPhase0={calculator.isDemoPhase0}
          />
        </>
      )}
    </div>
  );
}
