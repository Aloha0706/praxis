import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  GraduationCap,
  HeartPulse,
  Pause,
  Play,
  RotateCcw,
  ShieldAlert,
  Stethoscope,
  Zap,
} from 'lucide-react';
import {
  FIVE_H_FIVE_T,
  RESCUE_CARDS,
  RESUS_SOURCES,
  XABCDE_STEPS,
} from '../../engines/resus/resusData';
import { SourceFooter } from '../components/SourceFooter';

type ResusTab = 'abord' | 'sauvetage' | 'rcp';

interface RcpEvent {
  id: string;
  elapsedSec: number;
  label: string;
  tone: 'neutral' | 'shock' | 'drug' | 'rosc';
}

function formatMmSs(totalSec: number): string {
  const s = Math.max(0, Math.floor(totalSec));
  const mm = Math.floor(s / 60);
  const ss = s % 60;
  return `${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}`;
}

export function ResusHubScreen({
  onOpenBrick,
  onInvokeTool,
}: {
  onOpenBrick: (id: string) => void;
  onInvokeTool: (id: string) => void;
}) {
  const [tab, setTab] = useState<ResusTab>('abord');
  const [activeLetter, setActiveLetter] = useState<'X' | 'A' | 'B' | 'C' | 'D' | 'E'>('X');

  // Chrono RCP pédagogique
  const [running, setRunning] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [cycleStartSec, setCycleStartSec] = useState(0);
  const [lastAdreSec, setLastAdreSec] = useState<number | null>(null);
  const [shocksCount, setShocksCount] = useState(0);
  const [adreCount, setAdreCount] = useState(0);
  const [amioCount, setAmioCount] = useState(0);
  const [events, setEvents] = useState<RcpEvent[]>([]);
  const [checkedHT, setCheckedHT] = useState<Record<string, boolean>>({});
  const [pedagogyMode, setPedagogyMode] = useState(true);
  const [rhythmType, setRhythmType] = useState<'shockable' | 'non-shockable'>('shockable');

  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => {
      setElapsedSec((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [running]);

  const currentStep = XABCDE_STEPS.find((s) => s.id === activeLetter) ?? XABCDE_STEPS[0]!;
  const cycleSec = elapsedSec - cycleStartSec;
  const cycleAlert = running && cycleSec >= 120;
  const adreElapsed = lastAdreSec !== null ? elapsedSec - lastAdreSec : null;
  const adreAlert = running && adreElapsed !== null && adreElapsed >= 180;

  const logEvent = (label: string, tone: RcpEvent['tone']) => {
    setEvents((prev) => [
      { id: `${Date.now()}-${prev.length}`, elapsedSec, label, tone },
      ...prev,
    ]);
  };

  const handleToggleRun = () => {
    if (!running && elapsedSec === 0) {
      logEvent('Début RCP (T0)', 'neutral');
    }
    setRunning((r) => !r);
  };

  const handleShock = () => {
    const next = shocksCount + 1;
    setShocksCount(next);
    setCycleStartSec(elapsedSec);
    if (!running) setRunning(true);
    logEvent(`Choc CEE #${next} (nouveau cycle 2 min)`, 'shock');
  };

  const handleAdre = () => {
    const next = adreCount + 1;
    setAdreCount(next);
    setLastAdreSec(elapsedSec);
    if (!running) setRunning(true);
    logEvent(`Adrénaline 1 mg IV/IO (#${next})`, 'drug');
  };

  const handleAmio = () => {
    const next = amioCount + 1;
    setAmioCount(next);
    const dose = next === 1 ? '300 mg' : next === 2 ? '150 mg' : 'dose';
    if (!running) setRunning(true);
    logEvent(`Amiodarone ${dose} IV (#${next})`, 'drug');
  };

  const handleRosc = () => {
    setRunning(false);
    logEvent('ROSC — reprise d’activité circulatoire spontanée', 'rosc');
  };

  const handleResetRcp = () => {
    setRunning(false);
    setElapsedSec(0);
    setCycleStartSec(0);
    setLastAdreSec(null);
    setShocksCount(0);
    setAdreCount(0);
    setAmioCount(0);
    setEvents([]);
    setCheckedHT({});
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-1 rounded-2xl border border-slate-800 bg-slate-900/90 p-1">
        <button
          type="button"
          onClick={() => setTab('abord')}
          className={`inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl px-2 py-1.5 text-[11px] font-bold transition-colors ${
            tab === 'abord'
              ? 'border border-rose-500/45 bg-rose-500/20 text-rose-100'
              : 'text-slate-400'
          }`}
        >
          <Stethoscope className="h-3.5 w-3.5" />
          Abord X-ABCDE
        </button>
        <button
          type="button"
          onClick={() => setTab('sauvetage')}
          className={`inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl px-2 py-1.5 text-[11px] font-bold transition-colors ${
            tab === 'sauvetage'
              ? 'border border-amber-500/45 bg-amber-500/20 text-amber-100'
              : 'text-slate-400'
          }`}
        >
          <ShieldAlert className="h-3.5 w-3.5" />
          Sauvetage
        </button>
        <button
          type="button"
          onClick={() => setTab('rcp')}
          className={`inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl px-2 py-1.5 text-[11px] font-bold transition-colors ${
            tab === 'rcp'
              ? 'border border-red-500/45 bg-red-500/20 text-red-100'
              : 'text-slate-400'
          }`}
        >
          <HeartPulse className="h-3.5 w-3.5" />
          Chrono RCP
        </button>
      </div>

      {tab === 'abord' && (
        <div className="space-y-3 text-xs">
          <div className="grid grid-cols-6 gap-1 rounded-2xl border border-slate-800 bg-slate-900/75 p-1">
            {XABCDE_STEPS.map((step) => {
              const active = step.id === activeLetter;
              return (
                <button
                  key={step.id}
                  type="button"
                  onClick={() => setActiveLetter(step.id)}
                  className={`flex min-h-[44px] flex-col items-center justify-center rounded-xl border text-center transition-colors ${
                    active
                      ? step.accent
                      : 'border-transparent text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <span className="text-sm font-black leading-none">{step.letter}</span>
                  <span className="mt-0.5 text-[9px] font-semibold leading-none truncate max-w-full px-0.5">
                    {step.shortTitle}
                  </span>
                </button>
              );
            })}
          </div>

          <section className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 space-y-3">
            <div>
              <span className={`inline-block rounded-lg border px-2 py-0.5 text-[10px] font-bold ${currentStep.accent}`}>
                Étape {currentStep.letter}
              </span>
              <h3 className="mt-1.5 text-base font-extrabold text-slate-50">
                {currentStep.title}
              </h3>
            </div>

            <p className="flex items-start gap-2 rounded-xl border border-amber-500/35 bg-amber-950/20 p-2.5 text-[11px] text-amber-100 leading-relaxed">
              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-300" />
              <span>{currentStep.goldenRule}</span>
            </p>

            <div className="space-y-1.5">
              <p className="text-[11px] font-bold uppercase tracking-wide text-slate-400">
                Mes 30 premières secondes
              </p>
              <ul className="list-disc space-y-1 pl-4 text-slate-200 leading-relaxed">
                {currentStep.first30s.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          </section>

          <section className="space-y-2">
            <p className="px-1 text-[11px] font-bold uppercase tracking-wide text-slate-400">
              Ça coince sur « {currentStep.letter} » ? Ce qui m’oriente :
            </p>
            {currentStep.differentials.map((diff) => (
              <article
                key={diff.suspect}
                className="rounded-2xl border border-slate-800 bg-slate-900/75 p-3.5 space-y-2"
              >
                <div className="space-y-1">
                  <p className="text-[11px] font-semibold text-sky-300">{diff.clue}</p>
                  <h4 className="text-sm font-bold text-slate-100">→ {diff.suspect}</h4>
                  <p className="text-slate-200 leading-relaxed">{diff.immediateAction}</p>
                </div>
                {(diff.brickId || diff.toolId) && (
                  <div className="flex flex-wrap gap-2 pt-0.5">
                    {diff.brickId && (
                      <button
                        type="button"
                        onClick={() => onOpenBrick(diff.brickId!)}
                        className="inline-flex min-h-[32px] items-center gap-1 rounded-xl border border-sky-500/40 bg-sky-500/15 px-2.5 text-[11px] font-bold text-sky-100"
                      >
                        {diff.brickLabel ?? 'Voir fiche'}
                        <ArrowRight className="h-3 w-3" />
                      </button>
                    )}
                    {diff.toolId && (
                      <button
                        type="button"
                        onClick={() => onInvokeTool(diff.toolId!)}
                        className="inline-flex min-h-[32px] items-center gap-1 rounded-xl border border-violet-500/40 bg-violet-500/15 px-2.5 text-[11px] font-bold text-violet-100"
                      >
                        {diff.toolLabel ?? 'Ouvrir outil'}
                        <ArrowRight className="h-3 w-3" />
                      </button>
                    )}
                  </div>
                )}
              </article>
            ))}
          </section>
        </div>
      )}

      {tab === 'sauvetage' && (
        <div className="space-y-3 text-xs">
          <p className="rounded-2xl border border-slate-800 bg-slate-900/75 p-3 text-[11px] text-slate-300">
            Une fois le problème identifié en X-ABCDE : actions réflexes et gestes de sauvetage. La décision clinique revient EXCLUSIVEMENT au médecin.
          </p>
          {RESCUE_CARDS.map((card) => (
            <article
              key={card.id}
              className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 space-y-2.5"
            >
              <div className="space-y-1">
                <span className={`inline-block rounded-md border px-2 py-0.5 text-[10px] font-bold ${card.badgeClass}`}>
                  {card.badge}
                </span>
                <h3 className="text-sm font-bold text-slate-100">{card.title}</h3>
                <p className="text-[11px] text-slate-400">{card.summary}</p>
              </div>
              <ul className="list-disc space-y-1 pl-4 text-slate-200 leading-relaxed">
                {card.steps.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
              <p className="rounded-xl border border-amber-500/30 bg-amber-950/20 p-2 text-[11px] text-amber-100">
                <span className="font-bold">Piège :</span> {card.pearl}
              </p>
              {(card.brickId || card.toolId) && (
                <div className="flex flex-wrap gap-2">
                  {card.brickId && (
                    <button
                      type="button"
                      onClick={() => onOpenBrick(card.brickId!)}
                      className="inline-flex min-h-[34px] items-center gap-1 rounded-xl border border-sky-500/40 bg-sky-500/15 px-3 text-[11px] font-bold text-sky-100"
                    >
                      {card.brickLabel ?? 'Ouvrir fiche'}
                      <ArrowRight className="h-3 w-3" />
                    </button>
                  )}
                  {card.toolId && (
                    <button
                      type="button"
                      onClick={() => onInvokeTool(card.toolId!)}
                      className="inline-flex min-h-[34px] items-center gap-1 rounded-xl border border-violet-500/40 bg-violet-500/15 px-3 text-[11px] font-bold text-violet-100"
                    >
                      {card.toolLabel ?? 'Ouvrir outil'}
                      <ArrowRight className="h-3 w-3" />
                    </button>
                  )}
                </div>
              )}
            </article>
          ))}
        </div>
      )}

      {tab === 'rcp' && (
        <div className="space-y-3 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="flex-1 rounded-2xl border border-amber-500/35 bg-amber-950/20 p-2.5 text-[11px] text-amber-100">
              Outil d’entraînement / simulation. Ne remplace pas la feuille de réanimation officielle.
            </p>
            <button
              type="button"
              onClick={() => setPedagogyMode((v) => !v)}
              className={`inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-xl border px-3 py-1 text-[11px] font-bold transition-colors ${
                pedagogyMode
                  ? 'border-amber-400/60 bg-amber-500/20 text-amber-100'
                  : 'border-slate-800 bg-slate-900 text-slate-400'
              }`}
            >
              <GraduationCap className="h-3.5 w-3.5" />
              Mode pédagogie
            </button>
          </div>

          {pedagogyMode && (
            <section className="rounded-2xl border border-amber-500/40 bg-amber-950/20 p-3.5 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-amber-200">
                  <GraduationCap className="h-3.5 w-3.5" />
                  Coach RCP — Prochaine étape
                </p>
                <div className="flex gap-1 rounded-lg border border-amber-500/30 bg-slate-950/70 p-0.5 text-[10px] font-bold">
                  <button
                    type="button"
                    onClick={() => setRhythmType('shockable')}
                    className={`rounded-md px-2 py-1 ${
                      rhythmType === 'shockable'
                        ? 'bg-amber-500/30 text-amber-100'
                        : 'text-slate-400'
                    }`}
                  >
                    FV / TVsp
                  </button>
                  <button
                    type="button"
                    onClick={() => setRhythmType('non-shockable')}
                    className={`rounded-md px-2 py-1 ${
                      rhythmType === 'non-shockable'
                        ? 'bg-sky-500/30 text-sky-100'
                        : 'text-slate-400'
                    }`}
                  >
                    Asyst. / AESP
                  </button>
                </div>
              </div>

              <div className="space-y-1 text-[11px] text-amber-50 leading-relaxed">
                {rhythmType === 'shockable' ? (
                  shocksCount < 2 ? (
                    <p>
                      <span className="font-bold">Action :</span> délivrer le choc puis <span className="font-bold">reprendre immédiatement la RCP 2 min</span> (NE PAS prendre le pouls juste après le choc : les compressions immédiates protègent la perfusion coronaire).
                    </p>
                  ) : shocksCount === 2 ? (
                    <p>
                      <span className="font-bold">Après le 3e choc :</span> reprendre la RCP 2 min puis injecter <span className="font-bold">Adrénaline 1 mg IV/IO</span> + <span className="font-bold">Amiodarone 300 mg IV</span> (bolus).
                    </p>
                  ) : shocksCount === 4 ? (
                    <p>
                      <span className="font-bold">Après le 5e choc :</span> <span className="font-bold">Amiodarone 150 mg IV</span> (2e dose) et poursuivre l’adrénaline toutes les 3–5 min.
                    </p>
                  ) : (
                    <p>
                      <span className="font-bold">Poursuivre :</span> RCP continue, chocs à chaque réévaluation 2 min si FV/TVsp persistante, Adrénaline 1 mg toutes les 3–5 min et chasse active aux <span className="font-bold">5H / 5T</span>.
                    </p>
                  )
                ) : adreCount === 0 ? (
                  <p>
                    <span className="font-bold">Rythme non choquable :</span> injecter <span className="font-bold">Adrénaline 1 mg IV/IO dès que possible</span> (sans attendre le 3e cycle !), RCP continue 2 min et rechercher immédiatement les <span className="font-bold">5H / 5T</span> (surtout hypoxie, hypovolémie, hyperK⁺, PNO, tamponnade, EP).
                  </p>
                ) : (
                  <p>
                    <span className="font-bold">Rythme non choquable en cours :</span> réévaluer le rythme toutes les 2 min, Adrénaline 1 mg toutes les 3–5 min. Si un rythme choquable apparaît → basculer sur <span className="font-bold">FV / TVsp</span>.
                  </p>
                )}
                <p className="text-amber-200/90">
                  Qualité RCP : 100–120/min · 5–6 cm · relâchement complet · interruptions &lt; 5 s · ETCO₂ &gt; 10–15 mmHg (saut brutal = suspecter ROSC !).
                </p>
              </div>
            </section>
          )}

          <section className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 space-y-3">
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
                <p className="text-[10px] font-semibold uppercase text-slate-400">Chrono total</p>
                <p className="mt-0.5 font-mono text-xl font-black text-slate-50">
                  {formatMmSs(elapsedSec)}
                </p>
              </div>
              <div
                className={`rounded-xl border p-2.5 ${
                  cycleAlert
                    ? 'border-rose-400 bg-rose-500/25 text-rose-100'
                    : 'border-slate-800 bg-slate-950 text-sky-200'
                }`}
              >
                <p className="text-[10px] font-semibold uppercase opacity-80">Cycle 2 min</p>
                <p className="mt-0.5 font-mono text-xl font-black">{formatMmSs(cycleSec)}</p>
              </div>
              <div
                className={`rounded-xl border p-2.5 ${
                  adreAlert
                    ? 'border-amber-400 bg-amber-500/25 text-amber-100'
                    : 'border-slate-800 bg-slate-950 text-emerald-200'
                }`}
              >
                <p className="text-[10px] font-semibold uppercase opacity-80">Adré (3–5m)</p>
                <p className="mt-0.5 font-mono text-xl font-black">
                  {adreElapsed !== null ? formatMmSs(adreElapsed) : '--:--'}
                </p>
              </div>
            </div>

            {(cycleAlert || adreAlert) && (
              <div className="rounded-xl border border-rose-500/50 bg-rose-950/30 p-2 text-[11px] font-bold text-rose-100 text-center">
                {cycleAlert && 'Cycle 2 min écoulé → réévaluer rythme / pouls ! '}
                {adreAlert && 'Délai adrénaline atteint (3–5 min) !'}
              </div>
            )}

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={handleToggleRun}
                className={`inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border font-bold ${
                  running
                    ? 'border-amber-500/50 bg-amber-500/20 text-amber-100'
                    : 'border-emerald-500/50 bg-emerald-500/20 text-emerald-100'
                }`}
              >
                {running ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                {running ? 'Pause' : elapsedSec === 0 ? 'Démarrer RCP' : 'Reprendre'}
              </button>
              <button
                type="button"
                onClick={handleResetRcp}
                className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800/80 font-bold text-slate-200"
              >
                <RotateCcw className="h-4 w-4" />
                Réinitialiser
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={handleShock}
                className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-amber-400/50 bg-amber-500/15 font-bold text-amber-100"
              >
                <Zap className="h-4 w-4" />
                + Choc ({shocksCount})
              </button>
              <button
                type="button"
                onClick={handleAdre}
                className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-rose-400/50 bg-rose-500/15 font-bold text-rose-100"
              >
                + Adré 1 mg ({adreCount})
              </button>
              <button
                type="button"
                onClick={handleAmio}
                className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-sky-400/50 bg-sky-500/15 font-bold text-sky-100"
              >
                + Amio ({amioCount})
              </button>
              <button
                type="button"
                onClick={handleRosc}
                className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-emerald-400/50 bg-emerald-500/20 font-bold text-emerald-100"
              >
                <CheckCircle2 className="h-4 w-4" />
                ROSC
              </button>
            </div>
          </section>

          <section className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wide text-slate-300">
              Causes réversibles (5H / 5T)
            </h3>
            <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
              {FIVE_H_FIVE_T.map((item) => {
                const checked = Boolean(checkedHT[item.id]);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() =>
                      setCheckedHT((prev) => ({ ...prev, [item.id]: !prev[item.id] }))
                    }
                    className={`flex min-h-[38px] items-center gap-2 rounded-xl border px-3 py-1.5 text-left text-[11px] font-medium transition-colors ${
                      checked
                        ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-100'
                        : 'border-slate-800 bg-slate-950/70 text-slate-300'
                    }`}
                  >
                    <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[9px] font-bold text-slate-200">
                      {item.group}
                    </span>
                    <span className={checked ? 'line-through opacity-80' : ''}>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </section>

          {events.length > 0 && (
            <section className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 space-y-2">
              <h3 className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-slate-300">
                <Clock className="h-3.5 w-3.5" />
                Journal horodaté ({events.length})
              </h3>
              <ul className="space-y-1 text-[11px]">
                {events.map((ev) => (
                  <li
                    key={ev.id}
                    className="flex items-center gap-2 rounded-lg bg-slate-950/70 px-2.5 py-1.5 text-slate-200"
                  >
                    <span className="font-mono font-bold text-sky-300">
                      {formatMmSs(ev.elapsedSec)}
                    </span>
                    <span>{ev.label}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      )}

      <SourceFooter sources={RESUS_SOURCES} lastVerifiedAt="2026-12-30" isDemoPhase0 />
    </div>
  );
}
