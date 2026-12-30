import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Calculator,
  CheckCircle2,
  GraduationCap,
  RotateCcw,
  Stethoscope,
  XCircle,
} from 'lucide-react';
import {
  ABG_DEMO_PRESETS,
  evaluateBloodGas,
  type AbgRawInput,
  type BloodGasSampleType,
} from './abgEngine';
import type { EvidenceSource } from '../../core/types/knowledge';
import { CALCULATORS_BY_ID } from '../../content/registry';
import { SEVERITY_STYLES } from '../../ui/labels';
import { SourceFooter } from '../../ui/components/SourceFooter';

interface AbgEngineViewProps {
  onInvokeTool: (toolId: string) => void;
}

const ABG_SOURCES: EvidenceSource[] = [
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
];

function emptyInput(sampleType: BloodGasSampleType = 'arterial'): AbgRawInput {
  return {
    sampleType,
    ph: '',
    pco2: '',
    pco2Unit: 'mmHg',
    hco3: '',
    pao2: '',
    pao2Unit: 'mmHg',
    fio2: '21',
    fio2Unit: 'percent',
    na: '',
    cl: '',
    albumin: '',
    albuminUnit: 'g/L',
    lactate: '',
    age: '',
  };
}

export function AbgEngineView({ onInvokeTool }: AbgEngineViewProps) {
  const [input, setInput] = useState<AbgRawInput>(() => emptyInput('arterial'));
  const [trainingMode, setTrainingMode] = useState(false);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, string>>({});

  const outcome = useMemo(() => evaluateBloodGas(input), [input]);

  const setField = <K extends keyof AbgRawInput>(key: K, value: AbgRawInput[K]) => {
    setInput((prev) => ({ ...prev, [key]: value }));
    setQuizAnswers({});
  };

  const loadPreset = (preset: AbgRawInput) => {
    setInput(preset);
    setQuizAnswers({});
  };

  const reset = () => {
    setInput(emptyInput(input.sampleType));
    setQuizAnswers({});
  };

  const allQuizAnswered =
    outcome.status === 'ok' &&
    outcome.quizSteps.length > 0 &&
    outcome.quizSteps.every((q) => Boolean(quizAnswers[q.id]));

  const isArterial = input.sampleType === 'arterial';

  return (
    <div className="space-y-4">
      {/* Ligne 1 : Artériel vs Veineux */}
      <div className="grid grid-cols-2 gap-1.5 rounded-2xl border border-slate-800 bg-slate-900/90 p-1">
        <button
          type="button"
          onClick={() => setField('sampleType', 'arterial')}
          className={`min-h-[42px] rounded-xl px-3 py-2 text-xs font-bold transition-colors ${
            isArterial
              ? 'bg-rose-500/20 text-rose-100 ring-1 ring-rose-500/50'
              : 'text-slate-400'
          }`}
        >
          Artériel (ABG)
        </button>
        <button
          type="button"
          onClick={() => setField('sampleType', 'venous')}
          className={`min-h-[42px] rounded-xl px-3 py-2 text-xs font-bold transition-colors ${
            !isArterial
              ? 'bg-indigo-500/20 text-indigo-100 ring-1 ring-indigo-500/50'
              : 'text-slate-400'
          }`}
        >
          Veineux (VBG)
        </button>
      </div>

      {/* Ligne 2 : Double mode Clinique / Entraînement (« Pêcher ») */}
      <div className="grid grid-cols-2 gap-1.5 rounded-2xl border border-slate-800 bg-slate-900/70 p-1">
        <button
          type="button"
          onClick={() => setTrainingMode(false)}
          className={`inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold ${
            !trainingMode
              ? 'bg-sky-500/20 text-sky-100 ring-1 ring-sky-500/50'
              : 'text-slate-400'
          }`}
        >
          <Stethoscope className="h-3.5 w-3.5" />
          Mode Clinique
        </button>
        <button
          type="button"
          onClick={() => {
            setTrainingMode(true);
            setQuizAnswers({});
          }}
          className={`inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold ${
            trainingMode
              ? 'bg-amber-500/20 text-amber-100 ring-1 ring-amber-500/50'
              : 'text-slate-400'
          }`}
        >
          <GraduationCap className="h-3.5 w-3.5" />
          Mode Entraînement
        </button>
      </div>

      {/* Exemples rapides en mode Entraînement */}
      {trainingMode && (
        <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-amber-500/30 bg-amber-950/20 p-3">
          <span className="text-[11px] font-semibold text-amber-200">
            Tester un cas :
          </span>
          {ABG_DEMO_PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => loadPreset(p.input)}
              className="rounded-xl border border-amber-500/40 bg-slate-950/70 px-2.5 py-1 text-[11px] font-semibold text-amber-100 active:scale-95"
            >
              {p.label}
            </button>
          ))}
        </div>
      )}

      {/* Alerte dédiée prélèvement veineux */}
      {!isArterial && (
        <div className="rounded-2xl border border-indigo-500/40 bg-indigo-950/30 p-3 text-xs leading-relaxed text-indigo-100">
          <span className="font-bold">Mode Veineux (VBG) :</span> les champs PaO₂ / FiO₂
          sont masqués car l’oxygénation n’est pas interprétable sur sang veineux.
          La PvCO₂ n’est pas interchangeable avec la PaCO₂ (Byrne 2014).
        </div>
      )}

      {/* Champs indispensables */}
      <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-bold uppercase tracking-wide text-slate-300">
            Paramètres essentiels
          </h2>
          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center gap-1 rounded-lg bg-slate-800 px-2 py-1 text-[11px] font-medium text-slate-300"
          >
            <RotateCcw className="h-3 w-3" />
            RAZ
          </button>
        </div>

        <div className="grid grid-cols-3 gap-2">
          <div>
            <label className="text-[11px] font-semibold text-slate-400">pH</label>
            <input
              type="text"
              inputMode="decimal"
              placeholder="7,40"
              value={input.ph}
              onChange={(e) => setField('ph', e.target.value)}
              className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-700 bg-slate-950 px-2.5 text-center text-sm font-bold text-slate-100 tabular-nums focus:border-sky-500 focus:outline-none"
            />
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label className="text-[11px] font-semibold text-slate-400">
                {isArterial ? 'PaCO₂' : 'PvCO₂'}
              </label>
              <button
                type="button"
                onClick={() =>
                  setField('pco2Unit', input.pco2Unit === 'mmHg' ? 'kPa' : 'mmHg')
                }
                className="text-[10px] font-bold text-sky-400"
              >
                {input.pco2Unit}
              </button>
            </div>
            <input
              type="text"
              inputMode="decimal"
              placeholder={input.pco2Unit === 'mmHg' ? '40' : '5,3'}
              value={input.pco2}
              onChange={(e) => setField('pco2', e.target.value)}
              className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-700 bg-slate-950 px-2.5 text-center text-sm font-bold text-slate-100 tabular-nums focus:border-sky-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="text-[11px] font-semibold text-slate-400">HCO₃⁻ (mmol/L)</label>
            <input
              type="text"
              inputMode="decimal"
              placeholder="24"
              value={input.hco3}
              onChange={(e) => setField('hco3', e.target.value)}
              className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-700 bg-slate-950 px-2.5 text-center text-sm font-bold text-slate-100 tabular-nums focus:border-sky-500 focus:outline-none"
            />
          </div>
        </div>

        {/* Oxygénation (artériel uniquement) */}
        {isArterial && (
          <div className="grid grid-cols-3 gap-2 border-t border-slate-800/80 pt-3">
            <div>
              <div className="flex items-center justify-between">
                <label className="text-[11px] font-semibold text-slate-400">PaO₂</label>
                <button
                  type="button"
                  onClick={() =>
                    setField('pao2Unit', input.pao2Unit === 'mmHg' ? 'kPa' : 'mmHg')
                  }
                  className="text-[10px] font-bold text-sky-400"
                >
                  {input.pao2Unit}
                </button>
              </div>
              <input
                type="text"
                inputMode="decimal"
                placeholder="ex. 78"
                value={input.pao2}
                onChange={(e) => setField('pao2', e.target.value)}
                className="mt-1 min-h-[42px] w-full rounded-xl border border-slate-700 bg-slate-950 px-2 text-center text-sm font-semibold text-slate-100 tabular-nums focus:border-sky-500 focus:outline-none"
              />
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label className="text-[11px] font-semibold text-slate-400">FiO₂</label>
                <button
                  type="button"
                  onClick={() =>
                    setField('fio2Unit', input.fio2Unit === 'percent' ? 'fraction' : 'percent')
                  }
                  className="text-[10px] font-bold text-sky-400"
                >
                  {input.fio2Unit === 'percent' ? '%' : 'frac'}
                </button>
              </div>
              <input
                type="text"
                inputMode="decimal"
                placeholder={input.fio2Unit === 'percent' ? '21' : '0,21'}
                value={input.fio2}
                onChange={(e) => setField('fio2', e.target.value)}
                className="mt-1 min-h-[42px] w-full rounded-xl border border-slate-700 bg-slate-950 px-2 text-center text-sm font-semibold text-slate-100 tabular-nums focus:border-sky-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="text-[11px] font-semibold text-slate-400">Âge (opt.)</label>
              <input
                type="text"
                inputMode="decimal"
                placeholder="ans"
                value={input.age}
                onChange={(e) => setField('age', e.target.value)}
                className="mt-1 min-h-[42px] w-full rounded-xl border border-slate-700 bg-slate-950 px-2 text-center text-sm font-semibold text-slate-100 tabular-nums focus:border-sky-500 focus:outline-none"
              />
            </div>
          </div>
        )}

        {/* Optionnels : TA, Figge & Lactates */}
        <div className="grid grid-cols-4 gap-2 border-t border-slate-800/80 pt-3">
          <div>
            <label className="text-[11px] font-semibold text-slate-400">Na⁺</label>
            <input
              type="text"
              inputMode="decimal"
              placeholder="140"
              value={input.na}
              onChange={(e) => setField('na', e.target.value)}
              className="mt-1 min-h-[40px] w-full rounded-xl border border-slate-700 bg-slate-950 px-1.5 text-center text-xs font-semibold text-slate-100 tabular-nums focus:border-sky-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="text-[11px] font-semibold text-slate-400">Cl⁻</label>
            <input
              type="text"
              inputMode="decimal"
              placeholder="102"
              value={input.cl}
              onChange={(e) => setField('cl', e.target.value)}
              className="mt-1 min-h-[40px] w-full rounded-xl border border-slate-700 bg-slate-950 px-1.5 text-center text-xs font-semibold text-slate-100 tabular-nums focus:border-sky-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="text-[11px] font-semibold text-slate-400">Alb (g/L)</label>
            <input
              type="text"
              inputMode="decimal"
              placeholder="40"
              value={input.albumin}
              onChange={(e) => setField('albumin', e.target.value)}
              className="mt-1 min-h-[40px] w-full rounded-xl border border-slate-700 bg-slate-950 px-1.5 text-center text-xs font-semibold text-slate-100 tabular-nums focus:border-sky-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="text-[11px] font-semibold text-slate-400">Lactates</label>
            <input
              type="text"
              inputMode="decimal"
              placeholder="mmol/L"
              value={input.lactate}
              onChange={(e) => setField('lactate', e.target.value)}
              className="mt-1 min-h-[40px] w-full rounded-xl border border-slate-700 bg-slate-950 px-1.5 text-center text-xs font-semibold text-slate-100 tabular-nums focus:border-sky-500 focus:outline-none"
            />
          </div>
        </div>
      </section>

      {/* Résultat / Erreur / Mode Entraînement */}
      {outcome.status === 'incomplete' && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4 text-xs text-slate-300">
          Renseignez au minimum :{' '}
          <span className="font-bold text-sky-300">
            {outcome.missingLabels.join(', ')}
          </span>
          .
        </div>
      )}

      {outcome.status === 'invalid' && (
        <div className="flex items-start gap-2.5 rounded-2xl border border-rose-500/60 bg-rose-950/40 p-4 text-xs text-rose-100">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
          <p>{outcome.reason}</p>
        </div>
      )}

      {outcome.status === 'ok' && (
        <div className="space-y-4">
          {/* Avertissements (Henderson-Hasselbalch / garde-fou veineux) */}
          {outcome.warnings.map((w, i) => (
            <div
              key={i}
              className="flex items-start gap-2 rounded-2xl border border-amber-500/50 bg-amber-950/35 p-3 text-xs leading-relaxed text-amber-100"
            >
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
              <p>{w}</p>
            </div>
          ))}

          {/* Mode Entraînement (« Pêcher ») : questions guidées avant verdict */}
          {trainingMode && (
            <section className="space-y-3 rounded-2xl border border-amber-500/40 bg-amber-950/15 p-4">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-amber-300">
                <GraduationCap className="h-4 w-4" />
                Raisonnement guidé étape par étape
              </div>

              {outcome.quizSteps.map((q, idx) => {
                const chosen = quizAnswers[q.id];
                const isRight = chosen === q.correctOptionId;
                return (
                  <div
                    key={q.id}
                    className="rounded-xl border border-slate-800 bg-slate-950/70 p-3 space-y-2"
                  >
                    <p className="text-xs font-bold text-slate-100">
                      {idx + 1}. {q.prompt}
                    </p>
                    <div className="grid gap-1.5">
                      {q.options.map((opt) => {
                        const selected = chosen === opt.id;
                        const revealCorrect = Boolean(chosen) && opt.id === q.correctOptionId;
                        const revealWrong = selected && opt.id !== q.correctOptionId;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() =>
                              setQuizAnswers((prev) => ({ ...prev, [q.id]: opt.id }))
                            }
                            className={`flex min-h-[38px] items-center justify-between rounded-xl border px-3 py-1.5 text-left text-xs font-medium ${
                              revealCorrect
                                ? 'border-emerald-500/70 bg-emerald-500/20 text-emerald-100'
                                : revealWrong
                                  ? 'border-rose-500/70 bg-rose-500/20 text-rose-100'
                                  : 'border-slate-800 bg-slate-900/70 text-slate-300'
                            }`}
                          >
                            <span>{opt.label}</span>
                            {revealCorrect && <CheckCircle2 className="h-4 w-4 text-emerald-400" />}
                            {revealWrong && <XCircle className="h-4 w-4 text-rose-400" />}
                          </button>
                        );
                      })}
                    </div>
                    {chosen && (
                      <div className="rounded-lg bg-slate-900/80 p-2 text-[11px] text-slate-200">
                        <span className={isRight ? 'font-bold text-emerald-300' : 'font-bold text-rose-300'}>
                          {isRight ? 'Exact ! ' : 'À ajuster : '}
                        </span>
                        {q.explanation}
                        {q.formula && (
                          <p className="mt-1 font-mono text-[10px] text-sky-300">{q.formula}</p>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </section>
          )}

          {/* Verdict direct + Cascade détaillée (affiché directement en Mode Clinique, ou une fois toutes les réponses validées en Entraînement) */}
          {(!trainingMode || allQuizAnswered) && (
            <>
              <div
                className={`rounded-2xl border p-4 ${SEVERITY_STYLES[outcome.severity].border} ${SEVERITY_STYLES[outcome.severity].bg}`}
              >
                <h3 className="text-base font-extrabold text-slate-50">
                  {outcome.headline}
                </h3>
                <p className="mt-1 text-xs text-slate-200">{outcome.summary}</p>

                <div className="mt-3 grid grid-cols-2 gap-2">
                  {outcome.metrics.map((m) => (
                    <div key={m.label} className="rounded-xl bg-slate-950/60 px-2.5 py-1.5">
                      <p className="text-[10px] text-slate-400">{m.label}</p>
                      <p className="text-xs font-bold text-slate-100 tabular-nums">{m.value}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-2.5">
                {outcome.steps.map((step) => (
                  <article
                    key={step.id}
                    className={`rounded-2xl border p-3.5 ${SEVERITY_STYLES[step.severity].border} bg-slate-900/75`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h4 className="text-sm font-bold text-slate-100">{step.title}</h4>
                      {step.badge && (
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${SEVERITY_STYLES[step.severity].badge}`}
                        >
                          {step.badge}
                        </span>
                      )}
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-200">
                      {step.explanation}
                    </p>
                    {step.formula && (
                      <p className="mt-1.5 rounded-lg bg-slate-950/70 px-2 py-1 font-mono text-[10px] text-sky-300">
                        {step.formula}
                      </p>
                    )}
                  </article>
                ))}
              </div>

              {outcome.suggestedToolIds.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {outcome.suggestedToolIds.map((toolId) => {
                    const calc = CALCULATORS_BY_ID.get(toolId);
                    if (!calc) return null;
                    return (
                      <button
                        key={toolId}
                        type="button"
                        onClick={() => onInvokeTool(toolId)}
                        className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-violet-500/40 bg-violet-500/15 px-3 py-1.5 text-xs font-semibold text-violet-200 active:scale-95"
                      >
                        <Calculator className="h-3.5 w-3.5" />
                        {calc.shortTitle ?? calc.title}
                      </button>
                    );
                  })}
                </div>
              )}
            </>
          )}
        </div>
      )}

      <SourceFooter
        sources={ABG_SOURCES}
        lastVerifiedAt="2026-12-28"
        isDemoPhase0
      />
    </div>
  );
}
