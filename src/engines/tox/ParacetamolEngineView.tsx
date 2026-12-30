import { useMemo, useState } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';
import { INTERP_PARACETAMOL } from '../../content/registry';
import { SourceFooter } from '../../ui/components/SourceFooter';
import {
  evaluateParacetamol,
  rumackThresholdMgL,
  type ParacetamolIngestionMode,
  type ParacetamolUnit,
} from './paracetamolEngine';

const QUICK_HOURS = ['4', '6', '8', '12', '16', '20'];

function parseDecimal(raw: string): number {
  const normalized = raw.trim().replace(',', '.');
  if (!normalized) return NaN;
  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? parsed : NaN;
}

// Géométrie du nomogramme semi-logarithmique SVG
const SVG_W = 340;
const SVG_H = 230;
const PAD_L = 42;
const PAD_R = 14;
const PAD_T = 14;
const PAD_B = 30;
const PLOT_W = SVG_W - PAD_L - PAD_R;
const PLOT_H = SVG_H - PAD_T - PAD_B;
const LOG_MIN = Math.log10(1);
const LOG_MAX = Math.log10(500);

function mapX(hours: number): number {
  const clamped = Math.max(4, Math.min(24, hours));
  return PAD_L + ((clamped - 4) / 20) * PLOT_W;
}

function mapY(mgL: number): number {
  const safe = Math.max(1, Math.min(500, mgL));
  const frac = (Math.log10(safe) - LOG_MIN) / (LOG_MAX - LOG_MIN);
  return PAD_T + PLOT_H - frac * PLOT_H;
}

function buildLinePath(line: 100 | 150 | 200): string {
  const pts: string[] = [];
  for (let h = 4; h <= 24; h += 0.5) {
    const val = rumackThresholdMgL(h, line);
    pts.push(`${h === 4 ? 'M' : 'L'} ${mapX(h).toFixed(1)} ${mapY(val).toFixed(1)}`);
  }
  return pts.join(' ');
}

const PATH_200 = buildLinePath(200);
const PATH_150 = buildLinePath(150);
const PATH_100 = buildLinePath(100);
const Y_TICKS = [1, 2, 5, 10, 20, 50, 100, 150, 200, 500];
const X_TICKS = [4, 8, 12, 16, 20, 24];

export function ParacetamolEngineView() {
  const [ingestionMode, setIngestionMode] = useState<ParacetamolIngestionMode>('single-known');
  const [highRiskTerrain, setHighRiskTerrain] = useState(false);
  const [hoursRaw, setHoursRaw] = useState('4');
  const [concRaw, setConcRaw] = useState('160');
  const [unit, setUnit] = useState<ParacetamolUnit>('mg/L');
  const [weightRaw, setWeightRaw] = useState('70');
  const [nacProtocol, setNacProtocol] = useState<'prescott-21h' | 'snap-12h'>('prescott-21h');

  const resetAll = () => {
    setIngestionMode('single-known');
    setHighRiskTerrain(false);
    setHoursRaw('4');
    setConcRaw('160');
    setUnit('mg/L');
    setWeightRaw('70');
    setNacProtocol('prescott-21h');
  };

  const result = useMemo(() => {
    const w = parseDecimal(weightRaw);
    return evaluateParacetamol({
      ingestionMode,
      hoursSinceIngestion: parseDecimal(hoursRaw),
      concentrationRaw: parseDecimal(concRaw),
      unit,
      highRiskTerrain,
      weightKg: Number.isFinite(w) ? w : undefined,
    });
  }, [ingestionMode, hoursRaw, concRaw, unit, highRiskTerrain, weightRaw]);

  const activeRegimen =
    nacProtocol === 'snap-12h' ? result.nacSnap : result.nacPrescott;

  const verdictStyle =
    result.severity === 'critical'
      ? 'border-rose-500/65 bg-rose-950/35 text-rose-100'
      : result.severity === 'high'
        ? 'border-amber-500/60 bg-amber-950/30 text-amber-100'
        : result.severity === 'low'
          ? 'border-emerald-500/50 bg-emerald-950/25 text-emerald-100'
          : 'border-sky-500/45 bg-sky-950/25 text-sky-100';

  const patientDotColor =
    result.status === 'treat-high'
      ? '#fb7185'
      : result.status === 'treat-standard'
        ? '#fbbf24'
        : '#34d399';

  return (
    <div className="space-y-4">
      {/* Mode d'ingestion & Terrain */}
      <section className="space-y-2.5 rounded-2xl border border-slate-800 bg-slate-900/70 p-3.5">
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-bold uppercase tracking-wide text-slate-300">
            Paramètres de l’intoxication
          </p>
          <button
            type="button"
            onClick={resetAll}
            className="inline-flex min-h-[30px] items-center gap-1 rounded-xl bg-slate-800 px-2.5 py-1 text-[11px] font-medium text-slate-300 active:scale-95"
          >
            <RotateCcw className="h-3 w-3" />
            Réinitialiser
          </button>
        </div>

        <div className="grid grid-cols-2 gap-1.5 rounded-xl border border-slate-800 bg-slate-950/70 p-1">
          <button
            type="button"
            onClick={() => setIngestionMode('single-known')}
            className={`min-h-[40px] rounded-lg px-2 py-1 text-[11px] font-bold transition-colors ${
              ingestionMode === 'single-known'
                ? 'bg-sky-500/20 text-sky-100 ring-1 ring-sky-400/50'
                : 'text-slate-400'
            }`}
          >
            Prise unique · heure connue
          </button>
          <button
            type="button"
            onClick={() => setIngestionMode('repeated-or-unknown')}
            className={`min-h-[40px] rounded-lg px-2 py-1 text-[11px] font-bold transition-colors ${
              ingestionMode === 'repeated-or-unknown'
                ? 'bg-amber-500/20 text-amber-100 ring-1 ring-amber-400/50'
                : 'text-slate-400'
            }`}
          >
            Répétées / inconnue / LP
          </button>
        </div>

        <button
          type="button"
          onClick={() => setHighRiskTerrain((v) => !v)}
          className={`flex min-h-[40px] w-full items-center justify-between rounded-xl border px-3 py-1.5 text-left text-[11px] font-semibold transition-colors ${
            highRiskTerrain
              ? 'border-fuchsia-400 bg-fuchsia-500/20 text-fuchsia-100'
              : 'border-slate-700 bg-slate-950/60 text-slate-300'
          }`}
        >
          <span>Terrain à risque (alcool, dénutrition, jeûne, CYP) → seuil 100 mg/L</span>
          <span
            className={`flex h-4 w-8 shrink-0 items-center rounded-full p-0.5 transition-colors ${
              highRiskTerrain ? 'bg-fuchsia-500' : 'bg-slate-700'
            }`}
          >
            <span
              className={`h-3 w-3 rounded-full bg-white shadow transition-transform ${
                highRiskTerrain ? 'translate-x-4' : 'translate-x-0'
              }`}
            />
          </span>
        </button>

        {/* Saisie Délai */}
        <div className="space-y-1.5">
          <label className="text-[11px] font-semibold text-slate-400">
            Délai depuis l’ingestion (heures)
          </label>
          <div className="flex flex-wrap items-center gap-1.5">
            <input
              type="text"
              inputMode="decimal"
              value={hoursRaw}
              onChange={(e) => setHoursRaw(e.target.value)}
              className="min-h-[42px] w-20 rounded-xl border border-slate-700 bg-slate-950 px-3 text-sm font-bold text-slate-100 tabular-nums focus:border-sky-500 focus:outline-none"
            />
            {QUICK_HOURS.map((h) => (
              <button
                key={h}
                type="button"
                onClick={() => setHoursRaw(h)}
                className={`min-h-[34px] rounded-lg border px-2 text-[11px] font-bold active:scale-95 ${
                  hoursRaw === h
                    ? 'border-sky-400 bg-sky-500/20 text-sky-100'
                    : 'border-slate-700 bg-slate-950 text-slate-400'
                }`}
              >
                H{h}
              </button>
            ))}
          </div>
        </div>

        {/* Saisie Paracétamolémie + Unité + Poids */}
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-slate-400">
              Paracétamolémie
            </label>
            <div className="flex items-center gap-1.5">
              <input
                type="text"
                inputMode="decimal"
                value={concRaw}
                onChange={(e) => setConcRaw(e.target.value)}
                className="min-h-[42px] flex-1 rounded-xl border border-slate-700 bg-slate-950 px-3 text-sm font-bold text-slate-100 tabular-nums focus:border-sky-500 focus:outline-none"
              />
              <div className="inline-flex rounded-xl border border-slate-700 bg-slate-950 p-0.5">
                {(['mg/L', 'umol/L'] as const).map((u) => (
                  <button
                    key={u}
                    type="button"
                    onClick={() => setUnit(u)}
                    className={`rounded-lg px-2 py-1.5 text-[11px] font-bold ${
                      unit === u ? 'bg-sky-500 text-slate-950' : 'text-slate-400'
                    }`}
                  >
                    {u === 'umol/L' ? 'µmol/L' : 'mg/L'}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-slate-400">
              Poids du patient (kg — pour posologie NAC)
            </label>
            <input
              type="text"
              inputMode="decimal"
              value={weightRaw}
              onChange={(e) => setWeightRaw(e.target.value)}
              className="min-h-[42px] w-full rounded-xl border border-slate-700 bg-slate-950 px-3 text-sm font-bold text-slate-100 tabular-nums focus:border-sky-500 focus:outline-none"
            />
          </div>
        </div>
      </section>

      {/* Nomogramme SVG semi-logarithmique */}
      <section className="space-y-2 rounded-2xl border border-slate-800 bg-slate-900/75 p-3">
        <div className="flex flex-wrap items-center justify-between gap-2 px-1">
          <p className="text-xs font-bold uppercase tracking-wide text-slate-200">
            Nomogramme de Rumack-Matthew (H4 → H24)
          </p>
          <div className="flex flex-wrap items-center gap-2 text-[10px] font-semibold">
            <span className="text-rose-300">● 200 mg/L</span>
            <span className="text-amber-300">● 150 mg/L</span>
            <span className="text-fuchsia-300">┅ 100 mg/L</span>
          </div>
        </div>

        <svg
          viewBox={`0 0 ${SVG_W} ${SVG_H}`}
          className="h-auto w-full rounded-xl bg-slate-950/90"
          role="img"
          aria-label="Nomogramme semi-logarithmique de Rumack-Matthew"
        >
          {/* Grille horizontale */}
          {Y_TICKS.map((val) => {
            const y = mapY(val);
            return (
              <g key={`y-${val}`}>
                <line
                  x1={PAD_L}
                  y1={y}
                  x2={SVG_W - PAD_R}
                  y2={y}
                  stroke="#1e293b"
                  strokeWidth={1}
                />
                <text
                  x={PAD_L - 6}
                  y={y + 3}
                  textAnchor="end"
                  fontSize={9}
                  fill="#94a3b8"
                >
                  {val}
                </text>
              </g>
            );
          })}

          {/* Grille verticale */}
          {X_TICKS.map((h) => {
            const x = mapX(h);
            return (
              <g key={`x-${h}`}>
                <line
                  x1={x}
                  y1={PAD_T}
                  x2={x}
                  y2={SVG_H - PAD_B}
                  stroke="#1e293b"
                  strokeWidth={1}
                />
                <text
                  x={x}
                  y={SVG_H - PAD_B + 13}
                  textAnchor="middle"
                  fontSize={9}
                  fill="#94a3b8"
                >
                  H{h}
                </text>
              </g>
            );
          })}

          {/* Axes */}
          <text
            x={PAD_L + PLOT_W / 2}
            y={SVG_H - 4}
            textAnchor="middle"
            fontSize={9}
            fill="#cbd5e1"
          >
            Heures après ingestion
          </text>
          <text
            x={10}
            y={PAD_T + PLOT_H / 2}
            textAnchor="middle"
            fontSize={9}
            fill="#cbd5e1"
            transform={`rotate(-90 10 ${PAD_T + PLOT_H / 2})`}
          >
            mg/L (échelle log)
          </text>

          {/* Courbes Rumack-Matthew */}
          <path d={PATH_200} fill="none" stroke="#fb7185" strokeWidth={2} />
          <path d={PATH_150} fill="none" stroke="#fbbf24" strokeWidth={2.2} />
          <path
            d={PATH_100}
            fill="none"
            stroke="#e879f9"
            strokeWidth={highRiskTerrain ? 2.4 : 1.5}
            strokeDasharray="4 3"
          />

          {/* Point patient */}
          {!result.error && result.showOnChart && (() => {
            const px = mapX(result.hours);
            const py = mapY(result.concMgL);
            return (
              <g>
                <line
                  x1={px}
                  y1={PAD_T}
                  x2={px}
                  y2={SVG_H - PAD_B}
                  stroke={patientDotColor}
                  strokeWidth={1}
                  strokeDasharray="3 3"
                  opacity={0.7}
                />
                <line
                  x1={PAD_L}
                  y1={py}
                  x2={SVG_W - PAD_R}
                  y2={py}
                  stroke={patientDotColor}
                  strokeWidth={1}
                  strokeDasharray="3 3"
                  opacity={0.7}
                />
                <circle
                  cx={px}
                  cy={py}
                  r={5.5}
                  fill={patientDotColor}
                  stroke="#0f172a"
                  strokeWidth={2}
                />
                <text
                  x={px < SVG_W - 85 ? px + 8 : px - 8}
                  y={Math.max(PAD_T + 12, py - 8)}
                  textAnchor={px < SVG_W - 85 ? 'start' : 'end'}
                  fontSize={9.5}
                  fontWeight="bold"
                  fill="#f8fafc"
                >
                  H{result.hours.toFixed(1).replace(/\.0$/, '')} · {result.concMgL.toFixed(0)} mg/L
                </text>
              </g>
            );
          })()}
        </svg>
      </section>

      {/* Verdict clinique */}
      {result.error ? (
        <div className="rounded-2xl border border-rose-500/50 bg-rose-950/30 p-3.5 text-xs text-rose-200">
          <p className="flex items-center gap-1.5 font-semibold">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            {result.error}
          </p>
        </div>
      ) : (
        <section className={`space-y-2.5 rounded-2xl border p-4 text-xs ${verdictStyle}`}>
          <p className="text-sm font-extrabold">{result.headline}</p>
          <p className="leading-relaxed opacity-95">{result.interpretation}</p>

          <p className="rounded-xl bg-slate-950/60 px-3 py-2 text-[11px] tabular-nums text-slate-200">
            Mesure saisie : <strong>{result.concMgL.toFixed(1)} mg/L</strong> ({result.concUmolL.toFixed(0)} µmol/L)
            {result.showOnChart && (
              <>
                {' · '}Seuils à H{result.hours.toFixed(1).replace(/\.0$/, '')} :{' '}
                <span className="text-fuchsia-300">100 → {result.line100AtT.toFixed(1)}</span> ·{' '}
                <span className="text-amber-300">150 → {result.line150AtT.toFixed(1)}</span> ·{' '}
                <span className="text-rose-300">200 → {result.line200AtT.toFixed(1)} mg/L</span>
              </>
            )}
          </p>

          {result.alerts.length > 0 && (
            <div className="space-y-1.5 rounded-xl border border-amber-400/45 bg-amber-950/40 p-2.5 text-amber-100">
              {result.alerts.map((al, i) => (
                <p key={i} className="flex items-start gap-1.5 leading-snug">
                  <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-300" />
                  <span>{al}</span>
                </p>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Protocole NAC IV */}
      {!result.error && activeRegimen && (
        <section className="space-y-3 rounded-2xl border border-slate-800 bg-slate-900/75 p-4 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-xs font-bold uppercase tracking-wide text-slate-200">
              Posologies N-acétylcystéine (NAC) IV
            </h3>
            <span className="rounded-lg bg-slate-800 px-2 py-0.5 text-[10px] font-semibold text-slate-300 tabular-nums">
              Poids retenu : {activeRegimen.effectiveWeightKg} kg
              {activeRegimen.weightCapped ? ' (plafonné à 110 kg)' : ''}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-1.5 rounded-xl border border-slate-800 bg-slate-950/70 p-1">
            <button
              type="button"
              onClick={() => setNacProtocol('prescott-21h')}
              className={`min-h-[38px] rounded-lg px-2 text-[11px] font-bold transition-colors ${
                nacProtocol === 'prescott-21h'
                  ? 'bg-sky-500/20 text-sky-100 ring-1 ring-sky-400/50'
                  : 'text-slate-400'
              }`}
            >
              Prescott 21 h (3 poches)
            </button>
            <button
              type="button"
              onClick={() => setNacProtocol('snap-12h')}
              className={`min-h-[38px] rounded-lg px-2 text-[11px] font-bold transition-colors ${
                nacProtocol === 'snap-12h'
                  ? 'bg-emerald-500/20 text-emerald-100 ring-1 ring-emerald-400/50'
                  : 'text-slate-400'
              }`}
            >
              SNAP 12 h (2 poches)
            </button>
          </div>

          <div className="space-y-2">
            {activeRegimen.steps.map((st) => (
              <div
                key={st.order}
                className="flex items-center justify-between gap-2 rounded-xl border border-slate-800 bg-slate-950/70 px-3 py-2.5"
              >
                <div>
                  <p className="font-bold text-slate-100">
                    {st.label} — {st.doseMgKg} mg/kg
                  </p>
                  <p className="text-[11px] text-slate-400">
                    dans {st.diluent} · en <strong>{st.duration}</strong>
                  </p>
                </div>
                <span className="shrink-0 rounded-xl bg-sky-500/15 px-2.5 py-1 text-sm font-extrabold tabular-nums text-sky-200">
                  {st.doseGrams} g
                </span>
              </div>
            ))}
          </div>

          <p className="text-[11px] leading-relaxed text-slate-400">
            <strong className="text-slate-200">Total : {activeRegimen.totalGrams} g</strong> ·
            Réaction anaphylactoïde (rash, bronchospasme) : ralentir / suspendre brièvement + antihistaminique puis reprendre (NE PAS abandonner la NAC). Contrôler ALAT/INR/paracétamolémie avant d’arrêter.
          </p>

          <div className="rounded-xl border border-rose-500/35 bg-rose-950/25 p-2.5 text-[11px] text-rose-100">
            <p className="font-bold text-rose-200">
              Critères de King’s College (avis centre de greffe hépatique)
            </p>
            <p className="mt-0.5 leading-relaxed">
              pH artériel &lt; 7,30 (ou lactates &gt; 3,0–3,5 mmol/L après remplissage) OU association INR &gt; 6,5 (TP &lt; 10 %) + créatinine &gt; 300 µmol/L + encéphalopathie grade III–IV.
            </p>
          </div>
        </section>
      )}

      <SourceFooter
        sources={INTERP_PARACETAMOL.sources}
        lastVerifiedAt={INTERP_PARACETAMOL.lastVerifiedAt}
        isDemoPhase0={INTERP_PARACETAMOL.isDemoPhase0}
      />
    </div>
  );
}
