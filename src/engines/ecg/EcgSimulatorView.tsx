import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Grid,
  HelpCircle,
  Pause,
  Play,
  RotateCcw,
  Timer,
  Trophy,
  XCircle,
} from 'lucide-react';
import {
  ECG_SIM_CATEGORY_LABELS,
  ECG_SIM_RHYTHMS,
  generateQuizQuestion,
  getRhythmsByFilter,
  type EcgPoolFilter,
  type EcgQuizQuestion,
  type EcgRhythmCategory,
  type EcgRhythmSpec,
} from './ecgSimulatorEngine';

type SimMode = 'explorer' | 'quiz' | 'challenge';

const CHALLENGE_BEST_KEY = 'praxis_ecg_challenge_best_v1';
const WINDOW_SECONDS = 5.0; // 25 grands carreaux de 200 ms (balayage fixe style scope)

function readBestScore(): number {
  try {
    const raw = window.localStorage.getItem(CHALLENGE_BEST_KEY);
    const n = raw ? Number(raw) : 0;
    return Number.isFinite(n) && n >= 0 ? n : 0;
  } catch {
    return 0;
  }
}

function saveBestScore(score: number): void {
  try {
    window.localStorage.setItem(CHALLENGE_BEST_KEY, String(score));
  } catch {
    // ignore storage errors
  }
}

interface EcgCanvasProps {
  rhythm: EcgRhythmSpec;
  paused: boolean;
  showGrid: boolean;
  hideHr?: boolean;
}

function EcgMonitorCanvas({ rhythm, paused, showGrid, hideHr = false }: EcgCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const tRef = useRef<number>(WINDOW_SECONDS);

  // Remplir immédiatement le scope avec un tracé net dès le changement de rythme
  useEffect(() => {
    tRef.current = WINDOW_SECONDS;
  }, [rhythm.id]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let lastTs = performance.now();

    const draw = (now: number) => {
      const dt = Math.min(0.08, Math.max(0, (now - lastTs) / 1000));
      lastTs = now;
      if (!paused) {
        tRef.current += dt;
      }

      const dpr = window.devicePixelRatio || 1;
      const cssWidth = canvas.clientWidth || 320;
      const cssHeight = canvas.clientHeight || 168;
      if (canvas.width !== Math.round(cssWidth * dpr) || canvas.height !== Math.round(cssHeight * dpr)) {
        canvas.width = Math.round(cssWidth * dpr);
        canvas.height = Math.round(cssHeight * dpr);
      }

      ctx.save();
      ctx.scale(dpr, dpr);

      // Fond moniteur sombre
      ctx.fillStyle = '#04080f';
      ctx.fillRect(0, 0, cssWidth, cssHeight);

      const pxPerSec = cssWidth / WINDOW_SECONDS;
      const smallBox = pxPerSec * 0.04; // 40 ms
      const bigBox = pxPerSec * 0.2; // 200 ms

      if (showGrid) {
        if (smallBox >= 4) {
          ctx.strokeStyle = 'rgba(16, 185, 129, 0.10)';
          ctx.lineWidth = 0.6;
          ctx.beginPath();
          for (let x = 0; x <= cssWidth; x += smallBox) {
            ctx.moveTo(x, 0);
            ctx.lineTo(x, cssHeight);
          }
          for (let y = 0; y <= cssHeight; y += smallBox) {
            ctx.moveTo(0, y);
            ctx.lineTo(cssWidth, y);
          }
          ctx.stroke();
        }
        ctx.strokeStyle = 'rgba(16, 185, 129, 0.24)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (let x = 0; x <= cssWidth; x += bigBox) {
          ctx.moveTo(x, 0);
          ctx.lineTo(x, cssHeight);
        }
        for (let y = 0; y <= cssHeight; y += bigBox) {
          ctx.moveTo(0, y);
          ctx.lineTo(cssWidth, y);
        }
        ctx.stroke();
      }

      const baselineY = cssHeight * 0.56;
      const ampPx = cssHeight * 0.31;
      const currentT = tRef.current;

      // Vrai balayage fixe de moniteur (sweep-bar gauche → droite sans tremblement des QRS)
      const sweepIdx = Math.floor(currentT / WINDOW_SECONDS);
      const cursorTime = currentT - sweepIdx * WINDOW_SECONDS;
      const gapSec = 0.22;
      const stepPx = 0.5; // sur-échantillonnage fin pour des spikes PM & pics R toujours nets

      const drawSegment = (startX: number, endX: number, baseTime: number) => {
        if (endX <= startX) return;
        ctx.beginPath();
        let started = false;
        for (let x = startX; x <= endX; x += stepPx) {
          const sampleT = baseTime + x / pxPerSec;
          const y = baselineY - rhythm.sample(sampleT) * ampPx;
          if (!started) {
            ctx.moveTo(x, y);
            started = true;
          } else {
            ctx.lineTo(x, y);
          }
        }
        ctx.stroke();
      };

      const cursorX = cursorTime * pxPerSec;
      const gapEndX = (cursorTime + gapSec) * pxPerSec;

      ctx.strokeStyle = '#34d399';
      ctx.lineWidth = 2.0;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.shadowColor = 'rgba(52, 211, 153, 0.5)';
      ctx.shadowBlur = 4;

      // Segment gauche (balayage courant, immobile)
      drawSegment(0, cursorX, sweepIdx * WINDOW_SECONDS);
      // Segment droit (balayage précédent, immobile, effacé progressivement devant la tête)
      drawSegment(gapEndX, cssWidth, (sweepIdx - 1) * WINDOW_SECONDS);
      ctx.shadowBlur = 0;

      // Point lumineux de tête de lecture
      const headVal = rhythm.sample(sweepIdx * WINDOW_SECONDS + cursorTime);
      const headY = baselineY - headVal * ampPx;
      ctx.fillStyle = '#d1fae5';
      ctx.beginPath();
      ctx.arc(cursorX, headY, 3, 0, Math.PI * 2);
      ctx.fill();

      // Overlay DII & FC
      ctx.font = 'bold 11px ui-monospace, SFMono-Regular, monospace';
      ctx.fillStyle = 'rgba(110, 231, 183, 0.85)';
      ctx.fillText('DII · 25 mm/s', 10, 18);

      const hrText = hideHr ? 'FC : ???' : `FC : ${rhythm.displayHr} /min`;
      ctx.font = 'bold 13px ui-monospace, SFMono-Regular, monospace';
      ctx.fillStyle = hideHr ? '#fcd34d' : '#34d399';
      const w = ctx.measureText(hrText).width;
      ctx.fillText(hrText, cssWidth - w - 10, 18);

      ctx.restore();
      rafId = window.requestAnimationFrame(draw);
    };

    rafId = window.requestAnimationFrame(draw);
    return () => window.cancelAnimationFrame(rafId);
  }, [rhythm, paused, showGrid, hideHr]);

  return (
    <canvas
      ref={canvasRef}
      className="h-[168px] w-full rounded-2xl border border-emerald-500/35 bg-[#04080f] block"
      aria-label="Moniteur ECG temps réel"
    />
  );
}

function RhythmFrachiCard({
  rhythm,
  onNavigateBrick,
}: {
  rhythm: EcgRhythmSpec;
  onNavigateBrick: (id: string) => void;
}) {
  return (
    <article className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 space-y-2.5 text-xs">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <span className="inline-block rounded-md border border-emerald-500/40 bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-bold text-emerald-200">
            {ECG_SIM_CATEGORY_LABELS[rhythm.category]}
          </span>
          <h3 className="mt-1 text-sm font-extrabold text-slate-50">{rhythm.name}</h3>
        </div>
        <span className="rounded-lg bg-slate-950 px-2 py-1 font-mono text-xs font-bold text-emerald-300">
          {rhythm.displayHr} /min
        </span>
      </div>

      <div className="grid grid-cols-1 gap-1.5 rounded-xl border border-slate-800 bg-slate-950/70 p-2.5 text-[11px] sm:grid-cols-2">
        <div><span className="text-slate-500">Régularité : </span><span className="font-semibold text-slate-200">{rhythm.regularity}</span></div>
        <div><span className="text-slate-500">Ondes P : </span><span className="font-semibold text-slate-200">{rhythm.pWaves}</span></div>
        <div><span className="text-slate-500">PR : </span><span className="font-semibold text-slate-200">{rhythm.prInterval}</span></div>
        <div><span className="text-slate-500">QRS : </span><span className="font-semibold text-slate-200">{rhythm.qrsWidth}</span></div>
      </div>

      <p className="text-slate-200 leading-relaxed">
        <span className="font-bold text-emerald-300">Comment le reconnaître : </span>
        {rhythm.howToSpot}
      </p>
      <p className="text-slate-300 leading-relaxed">
        <span className="font-bold text-amber-300">Ne pas confondre avec : </span>
        {rhythm.confusers}
      </p>
      <p className="rounded-xl border border-sky-500/35 bg-sky-950/20 p-2.5 text-[11px] text-sky-100 leading-relaxed">
        <span className="font-bold">CAT réflexe : </span>
        {rhythm.management}
      </p>

      {rhythm.relatedBrickId && (
        <button
          type="button"
          onClick={() => onNavigateBrick(rhythm.relatedBrickId!)}
          className="inline-flex min-h-[34px] items-center gap-1 rounded-xl border border-sky-500/40 bg-sky-500/15 px-3 text-[11px] font-bold text-sky-100"
        >
          Ouvrir fiche {rhythm.relatedBrickLabel ?? 'liée'}
          <ArrowRight className="h-3 w-3" />
        </button>
      )}
    </article>
  );
}

const ALL_CATEGORIES: EcgRhythmCategory[] = [
  'sinusal',
  'supraventriculaire',
  'bav',
  'ventriculaire',
  'special',
];

export function EcgSimulatorView({
  onNavigateBrick,
}: {
  onNavigateBrick: (id: string) => void;
}) {
  const [mode, setMode] = useState<SimMode>('explorer');
  const [paused, setPaused] = useState(false);
  const [showGrid, setShowGrid] = useState(true);

  // Mode Explorer
  const [catFilter, setCatFilter] = useState<EcgRhythmCategory | 'all'>('all');
  const [selectedId, setSelectedId] = useState<string>(ECG_SIM_RHYTHMS[0]!.id);

  // Modes Quiz & Défi 60 s
  const [poolFilter, setPoolFilter] = useState<EcgPoolFilter>('essentiel');
  const pool = useMemo(() => getRhythmsByFilter(poolFilter), [poolFilter]);
  const [question, setQuestion] = useState<EcgQuizQuestion>(() =>
    generateQuizQuestion(getRhythmsByFilter('essentiel')),
  );
  const [pickedId, setPickedId] = useState<string | null>(null);
  const [streak, setStreak] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [totalCount, setTotalCount] = useState(0);

  // Défi 60 s
  const [challengeRunning, setChallengeRunning] = useState(false);
  const [challengeDone, setChallengeDone] = useState(false);
  const [timeLeft, setTimeLeft] = useState(60);
  const [challengeScore, setChallengeScore] = useState(0);
  const [challengeMissed, setChallengeMissed] = useState<EcgRhythmSpec[]>([]);
  const [bestScore, setBestScore] = useState<number>(() => readBestScore());

  useEffect(() => {
    if (!challengeRunning) return;
    const id = window.setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          setChallengeRunning(false);
          setChallengeDone(true);
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [challengeRunning]);

  useEffect(() => {
    if (challengeDone && challengeScore > bestScore) {
      setBestScore(challengeScore);
      saveBestScore(challengeScore);
    }
  }, [challengeDone, challengeScore, bestScore]);

  const visibleExplorerRhythms = useMemo(
    () =>
      catFilter === 'all'
        ? ECG_SIM_RHYTHMS
        : ECG_SIM_RHYTHMS.filter((r) => r.category === catFilter),
    [catFilter],
  );

  const activeExplorerRhythm =
    ECG_SIM_RHYTHMS.find((r) => r.id === selectedId) ?? ECG_SIM_RHYTHMS[0]!;

  const displayedRhythm = mode === 'explorer' ? activeExplorerRhythm : question.target;
  const hideHrOnScope = mode !== 'explorer' && pickedId === null;

  const startNewQuizQuestion = (nextPool: readonly EcgRhythmSpec[] = pool) => {
    setPickedId(null);
    setPaused(false);
    setQuestion(generateQuizQuestion(nextPool, question.target.id));
  };

  const handleChangePool = (nextFilter: EcgPoolFilter) => {
    setPoolFilter(nextFilter);
    const nextPool = getRhythmsByFilter(nextFilter);
    setPickedId(null);
    setQuestion(generateQuizQuestion(nextPool));
  };

  const handlePickOption = (optId: string) => {
    if (pickedId !== null) return;
    const ok = optId === question.target.id;
    setPickedId(optId);
    setTotalCount((n) => n + 1);
    if (ok) {
      setCorrectCount((n) => n + 1);
      setStreak((s) => s + 1);
      if (mode === 'challenge' && challengeRunning) {
        setChallengeScore((s) => s + 1);
        window.setTimeout(() => {
          setPickedId(null);
          setQuestion((prev) => generateQuizQuestion(pool, prev.target.id));
        }, 450);
      }
    } else {
      setStreak(0);
      if (mode === 'challenge' && challengeRunning) {
        setChallengeMissed((prev) =>
          prev.some((r) => r.id === question.target.id) ? prev : [...prev, question.target],
        );
        window.setTimeout(() => {
          setPickedId(null);
          setQuestion((prev) => generateQuizQuestion(pool, prev.target.id));
        }, 700);
      }
    }
  };

  const startChallenge = () => {
    setMode('challenge');
    setChallengeDone(false);
    setChallengeRunning(true);
    setTimeLeft(60);
    setChallengeScore(0);
    setChallengeMissed([]);
    setPickedId(null);
    setPaused(false);
    setQuestion(generateQuizQuestion(pool));
  };

  const openInExplorer = (id: string) => {
    setCatFilter('all');
    setSelectedId(id);
    setMode('explorer');
  };

  return (
    <div className="space-y-3 text-xs">
      {/* Sous-navigation 3 modes */}
      <div className="grid grid-cols-3 gap-1 rounded-2xl border border-slate-800 bg-slate-900/90 p-1">
        <button
          type="button"
          onClick={() => {
            setChallengeRunning(false);
            setMode('explorer');
          }}
          className={`inline-flex min-h-[38px] items-center justify-center gap-1 rounded-xl px-2 text-[11px] font-bold ${
            mode === 'explorer'
              ? 'border border-emerald-500/45 bg-emerald-500/20 text-emerald-100'
              : 'text-slate-400'
          }`}
        >
          Explorer ({ECG_SIM_RHYTHMS.length})
        </button>
        <button
          type="button"
          onClick={() => {
            setChallengeRunning(false);
            setMode('quiz');
            setPickedId(null);
          }}
          className={`inline-flex min-h-[38px] items-center justify-center gap-1 rounded-xl px-2 text-[11px] font-bold ${
            mode === 'quiz'
              ? 'border border-sky-500/45 bg-sky-500/20 text-sky-100'
              : 'text-slate-400'
          }`}
        >
          <HelpCircle className="h-3.5 w-3.5" />
          Quiz libre
        </button>
        <button
          type="button"
          onClick={() => setMode('challenge')}
          className={`inline-flex min-h-[38px] items-center justify-center gap-1 rounded-xl px-2 text-[11px] font-bold ${
            mode === 'challenge'
              ? 'border border-amber-500/45 bg-amber-500/20 text-amber-100'
              : 'text-slate-400'
          }`}
        >
          <Timer className="h-3.5 w-3.5" />
          Défi 60 s
        </button>
      </div>

      {/* Scope ECG temps réel */}
      <EcgMonitorCanvas
        rhythm={displayedRhythm}
        paused={paused}
        showGrid={showGrid}
        hideHr={hideHrOnScope}
      />

      {/* Contrôles rapides du scope */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex gap-1.5">
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            className="inline-flex min-h-[34px] items-center gap-1 rounded-xl border border-slate-700 bg-slate-900 px-3 text-[11px] font-bold text-slate-200"
          >
            {paused ? <Play className="h-3.5 w-3.5 text-emerald-300" /> : <Pause className="h-3.5 w-3.5 text-amber-300" />}
            {paused ? 'Reprendre' : 'Figer'}
          </button>
          <button
            type="button"
            onClick={() => setShowGrid((g) => !g)}
            className={`inline-flex min-h-[34px] items-center gap-1 rounded-xl border px-3 text-[11px] font-bold ${
              showGrid
                ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-200'
                : 'border-slate-700 bg-slate-900 text-slate-400'
            }`}
          >
            <Grid className="h-3.5 w-3.5" />
            Grille
          </button>
        </div>

        {mode === 'quiz' && (
          <span className="rounded-xl border border-slate-800 bg-slate-900 px-2.5 py-1.5 font-mono text-[11px] text-slate-300">
            Score {correctCount}/{totalCount} · Série {streak}
          </span>
        )}
        {mode === 'challenge' && (
          <span className="inline-flex items-center gap-1.5 rounded-xl border border-amber-500/40 bg-amber-950/30 px-2.5 py-1.5 font-mono text-[11px] font-bold text-amber-100">
            <Timer className="h-3.5 w-3.5" />
            {timeLeft}s · {challengeScore} pts
          </span>
        )}
      </div>

      {/* MODE EXPLORER */}
      {mode === 'explorer' && (
        <div className="space-y-3">
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setCatFilter('all')}
              className={`min-h-[30px] rounded-xl border px-2.5 text-[10px] font-bold ${
                catFilter === 'all'
                  ? 'border-emerald-400 bg-emerald-500/20 text-emerald-100'
                  : 'border-slate-800 bg-slate-900 text-slate-400'
              }`}
            >
              Tous ({ECG_SIM_RHYTHMS.length})
            </button>
            {ALL_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCatFilter(catFilter === cat ? 'all' : cat)}
                className={`min-h-[30px] rounded-xl border px-2.5 text-[10px] font-bold ${
                  catFilter === cat
                    ? 'border-emerald-400 bg-emerald-500/20 text-emerald-100'
                    : 'border-slate-800 bg-slate-900 text-slate-400'
                }`}
              >
                {ECG_SIM_CATEGORY_LABELS[cat]}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap gap-1.5">
            {visibleExplorerRhythms.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => {
                  setSelectedId(r.id);
                  setPaused(false);
                }}
                className={`min-h-[32px] rounded-xl border px-2.5 text-[11px] font-semibold transition-colors ${
                  r.id === activeExplorerRhythm.id
                    ? 'border-emerald-400/70 bg-emerald-500/20 text-emerald-100'
                    : 'border-slate-800 bg-slate-900/70 text-slate-300'
                }`}
              >
                {r.shortName}
              </button>
            ))}
          </div>

          <RhythmFrachiCard rhythm={activeExplorerRhythm} onNavigateBrick={onNavigateBrick} />
        </div>
      )}

      {/* MODE QUIZ LIBRE */}
      {mode === 'quiz' && (
        <div className="space-y-3">
          <div className="flex flex-wrap gap-1.5">
            {([
              { id: 'essentiel', label: 'Essentiels ACR & Urg.' },
              { id: 'blocs', label: 'Blocs & Arythmies' },
              { id: 'all', label: `Tous (${ECG_SIM_RHYTHMS.length})` },
            ] as Array<{ id: EcgPoolFilter; label: string }>).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => handleChangePool(f.id)}
                className={`min-h-[30px] rounded-xl border px-2.5 text-[10px] font-bold ${
                  poolFilter === f.id
                    ? 'border-sky-400 bg-sky-500/20 text-sky-100'
                    : 'border-slate-800 bg-slate-900 text-slate-400'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {question.options.map((opt) => {
              const isPicked = pickedId === opt.id;
              const isRight = opt.id === question.target.id;
              let cls = 'border-slate-700 bg-slate-900 text-slate-100 hover:border-sky-500/60';
              if (pickedId !== null) {
                if (isRight) cls = 'border-emerald-400 bg-emerald-500/20 text-emerald-100';
                else if (isPicked) cls = 'border-rose-400 bg-rose-500/20 text-rose-100';
                else cls = 'border-slate-800 bg-slate-900/40 text-slate-500';
              }
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handlePickOption(opt.id)}
                  className={`flex min-h-[46px] items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left text-xs font-bold transition-colors ${cls}`}
                >
                  <span>{opt.name}</span>
                  {pickedId !== null && isRight && <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-300" />}
                  {pickedId !== null && isPicked && !isRight && <XCircle className="h-4 w-4 shrink-0 text-rose-300" />}
                </button>
              );
            })}
          </div>

          {pickedId !== null && (
            <div className="space-y-2.5">
              <button
                type="button"
                onClick={() => startNewQuizQuestion()}
                className="flex min-h-[42px] w-full items-center justify-center gap-1.5 rounded-xl border border-sky-400/60 bg-sky-500/20 text-xs font-bold text-sky-100"
              >
                Tracé suivant
                <ArrowRight className="h-4 w-4" />
              </button>
              <RhythmFrachiCard rhythm={question.target} onNavigateBrick={onNavigateBrick} />
            </div>
          )}
        </div>
      )}

      {/* MODE DÉFI 60 S */}
      {mode === 'challenge' && (
        <div className="space-y-3">
          {!challengeRunning && !challengeDone && (
            <section className="rounded-2xl border border-amber-500/40 bg-amber-950/20 p-4 text-center space-y-3">
              <Trophy className="mx-auto h-7 w-7 text-amber-300" />
              <div>
                <h3 className="text-sm font-extrabold text-amber-100">Défi chrono 60 secondes</h3>
                <p className="mt-1 text-[11px] text-amber-50/85">
                  Enchaîne un maximum de rythmes ECG en 60 s. Record local : <span className="font-bold">{bestScore} pts</span>.
                </p>
              </div>
              <div className="flex flex-wrap justify-center gap-1.5">
                {([
                  { id: 'essentiel', label: 'Essentiels ACR' },
                  { id: 'blocs', label: 'Blocs & Arythmies' },
                  { id: 'all', label: `Tous (${ECG_SIM_RHYTHMS.length})` },
                ] as Array<{ id: EcgPoolFilter; label: string }>).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => handleChangePool(f.id)}
                    className={`min-h-[30px] rounded-xl border px-2.5 text-[10px] font-bold ${
                      poolFilter === f.id
                        ? 'border-amber-400 bg-amber-500/25 text-amber-100'
                        : 'border-slate-700 bg-slate-900 text-slate-400'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={startChallenge}
                className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-amber-400 bg-amber-500/25 px-5 text-xs font-extrabold text-amber-50"
              >
                <Play className="h-4 w-4" />
                Lancer le défi 60 s
              </button>
            </section>
          )}

          {challengeRunning && (
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {question.options.map((opt) => {
                const isPicked = pickedId === opt.id;
                const isRight = opt.id === question.target.id;
                let cls = 'border-slate-700 bg-slate-900 text-slate-100';
                if (pickedId !== null) {
                  if (isRight) cls = 'border-emerald-400 bg-emerald-500/20 text-emerald-100';
                  else if (isPicked) cls = 'border-rose-400 bg-rose-500/20 text-rose-100';
                }
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handlePickOption(opt.id)}
                    className={`flex min-h-[48px] items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left text-xs font-bold ${cls}`}
                  >
                    <span>{opt.name}</span>
                  </button>
                );
              })}
            </div>
          )}

          {challengeDone && (
            <section className="rounded-2xl border border-emerald-500/40 bg-emerald-950/20 p-4 space-y-3">
              <div className="text-center">
                <p className="text-[11px] font-bold uppercase text-emerald-300">Temps écoulé !</p>
                <p className="mt-1 font-mono text-3xl font-black text-slate-50">
                  {challengeScore} pts
                </p>
                <p className="text-[11px] text-slate-300">Meilleur score local : {bestScore} pts</p>
              </div>
              {challengeMissed.length > 0 && (
                <div className="space-y-1.5">
                  <p className="text-[11px] font-bold text-amber-200">
                    À revoir dans Explorer ({challengeMissed.length}) :
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {challengeMissed.map((r) => (
                      <button
                        key={r.id}
                        type="button"
                        onClick={() => openInExplorer(r.id)}
                        className="rounded-xl border border-amber-500/40 bg-amber-500/15 px-2.5 py-1.5 text-[11px] font-bold text-amber-100"
                      >
                        {r.shortName} →
                      </button>
                    ))}
                  </div>
                </div>
              )}
              <button
                type="button"
                onClick={startChallenge}
                className="flex min-h-[42px] w-full items-center justify-center gap-1.5 rounded-xl border border-emerald-400/60 bg-emerald-500/20 font-bold text-emerald-100"
              >
                <RotateCcw className="h-4 w-4" />
                Rejouer (60 s)
              </button>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
