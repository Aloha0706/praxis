import { useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Calculator,
  ChevronDown,
  ChevronUp,
  Compass,
  HeartPulse,
  Ruler,
  Zap,
} from 'lucide-react';
import type { PopulationMode } from '../../core/types/knowledge';
import { getPediatricBand, type PediatricAgeBandId } from '../../core/pediatrics/vitalNorms';
import {
  ECG_CORONARY_TERRITORIES,
  ECG_MEASUREMENTS,
  ECG_PATTERNS,
  ECG_SOURCES,
  ECG_STEMI_EQUIVALENTS,
  FRACHI_STEPS,
} from '../../content/ecg/ecgContent';
import { BRICKS_BY_ID, CALCULATORS_BY_ID } from '../../content/registry';
import { ZoomTree } from '../../ui/components/ZoomTree';
import { SourceFooter } from '../../ui/components/SourceFooter';
import { EcgSimulatorView } from './EcgSimulatorView';

interface EcgEngineProps {
  populationMode: PopulationMode;
  pediatricBandId: PediatricAgeBandId;
  onNavigateBrick: (id: string) => void;
  onInvokeTool: (toolId: string) => void;
}

type EcgTab = 'measures' | 'frachi' | 'stemi' | 'patterns' | 'simulator';
type PatternCategoryFilter = 'all' | 'syndromes' | 'electrolytes' | 'toxique-physique';

const ALL_SELECTABLE_LEADS = [
  'V1', 'V2', 'V3', 'V4', 'V5', 'V6',
  'DI', 'aVL', 'DII', 'DIII', 'aVF',
  'V3R', 'V4R', 'V7', 'V8', 'V9', 'aVR',
];

const STAGE_STYLES = {
  info: 'border-sky-500/40 bg-sky-950/30 text-sky-100',
  warning: 'border-amber-500/50 bg-amber-950/30 text-amber-100',
  critical: 'border-rose-500/65 bg-rose-950/40 text-rose-100',
};

function WellensSvg() {
  return (
    <div className="grid grid-cols-2 gap-2">
      <figure className="rounded-xl border border-slate-700 bg-slate-950/80 p-2">
        <svg viewBox="0 0 180 76" className="h-16 w-full" aria-label="Wellens Type A onde T biphasique">
          <line x1="0" y1="42" x2="180" y2="42" stroke="#334155" strokeWidth="1" strokeDasharray="3 3" />
          <path
            d="M 8 42 L 26 42 Q 33 34 40 42 L 50 42 L 54 48 L 62 14 L 70 46 L 78 42 L 96 42 C 108 18 118 18 126 42 C 134 66 146 66 158 42 L 172 42"
            fill="none"
            stroke="#fbbf24"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <text x="115" y="13" fill="#fde68a" fontSize="9" fontWeight="bold" textAnchor="middle">T +</text>
          <text x="142" y="72" fill="#fda4af" fontSize="9" fontWeight="bold" textAnchor="middle">T −</text>
        </svg>
        <figcaption className="mt-1 text-center text-[10px] font-bold text-amber-200">
          Wellens Type A (T biphasique +/−)
        </figcaption>
      </figure>
      <figure className="rounded-xl border border-slate-700 bg-slate-950/80 p-2">
        <svg viewBox="0 0 180 76" className="h-16 w-full" aria-label="Wellens Type B onde T profondément négative">
          <line x1="0" y1="34" x2="180" y2="34" stroke="#334155" strokeWidth="1" strokeDasharray="3 3" />
          <path
            d="M 8 34 L 26 34 Q 33 26 40 34 L 50 34 L 54 40 L 62 8 L 70 38 L 78 34 L 96 34 C 110 34 114 68 128 68 C 142 68 148 34 160 34 L 172 34"
            fill="none"
            stroke="#fb7185"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <text x="128" y="61" fill="#fecdd3" fontSize="8.5" fontWeight="bold" textAnchor="middle">T − −</text>
        </svg>
        <figcaption className="mt-1 text-center text-[10px] font-bold text-rose-200">
          Wellens Type B (T nég. symétrique)
        </figcaption>
      </figure>
    </div>
  );
}

function DeWinterSvg() {
  return (
    <figure className="rounded-xl border border-slate-700 bg-slate-950/80 p-2">
      <svg viewBox="0 0 220 80" className="h-16 w-full" aria-label="Pattern de Winter sous-ST ascendant et grande onde T">
        <line x1="0" y1="46" x2="220" y2="46" stroke="#334155" strokeWidth="1" strokeDasharray="3 3" />
        <path
          d="M 10 46 L 36 46 Q 44 37 52 46 L 68 46 L 73 53 L 82 14 L 93 62 L 100 58 L 122 46 C 134 10 148 10 162 46 L 208 46"
          fill="none"
          stroke="#38bdf8"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <text x="97" y="74" fill="#fda4af" fontSize="8.5" fontWeight="bold" textAnchor="middle">Sous-ST ascendant</text>
        <text x="148" y="12" fill="#bae6fd" fontSize="9" fontWeight="bold" textAnchor="middle">T hyperaiguë +</text>
      </svg>
      <figcaption className="mt-1 text-center text-[10px] font-bold text-sky-200">
        Ondes de de Winter (point J abaissé ascendant + grande onde T symétrique en V1–V6)
      </figcaption>
    </figure>
  );
}

function SmithModifiedChecklist({
  checked,
  onToggle,
}: {
  checked: [boolean, boolean, boolean];
  onToggle: (idx: 0 | 1 | 2) => void;
}) {
  const positive = checked.some(Boolean);
  const items: Array<{ idx: 0 | 1 | 2; title: string; detail: string }> = [
    {
      idx: 0,
      title: '1. Sus-ST concordant ≥ 1 mm',
      detail: 'Dans ≥ 1 dérivation où le QRS est principalement positif (DI, aVL, V5–V6…).',
    },
    {
      idx: 1,
      title: '2. Sous-ST concordant ≥ 1 mm en V1–V3',
      detail: 'Dans ≥ 1 dérivation précordiale droite (V1, V2 ou V3).',
    },
    {
      idx: 2,
      title: '3. Sus-ST discordant ≥ 1 mm avec |ST / S| ≥ 0,25 (25 %)',
      detail: 'Critère modifié de Smith (2012) : mesure la disproportion ST vs onde S (ou R) opposée.',
    },
  ];
  return (
    <div className="space-y-2 rounded-xl border border-slate-700 bg-slate-950/75 p-3">
      <p className="text-[11px] font-bold uppercase tracking-wide text-amber-200">
        Checklist interactive — Critères de Smith modifiés (BBG / PM)
      </p>
      <div className="space-y-1.5">
        {items.map((it) => (
          <button
            key={it.idx}
            type="button"
            onClick={() => onToggle(it.idx)}
            className={`w-full rounded-xl border p-2.5 text-left text-xs transition-colors active:scale-[0.99] ${
              checked[it.idx]
                ? 'border-rose-400 bg-rose-500/25 text-rose-50'
                : 'border-slate-700 bg-slate-900/70 text-slate-200'
            }`}
          >
            <p className="font-bold">
              {checked[it.idx] ? '☑ ' : '☐ '}
              {it.title}
            </p>
            <p className="mt-0.5 text-[11px] opacity-85">{it.detail}</p>
          </button>
        ))}
      </div>
      <div
        className={`rounded-xl border p-2.5 text-xs font-bold ${
          positive
            ? 'border-rose-500 bg-rose-950/60 text-rose-100'
            : 'border-slate-700 bg-slate-900/70 text-slate-300'
        }`}
      >
        {positive
          ? 'OMI / Occlusion coronaire aiguë TRÈS PROBABLE (≥ 1 critère) → activer coronarographie urgente !'
          : '0/3 critère coché : l’occlusion aiguë reste moins probable (comparer au tracé antérieur & répéter l’ECG / troponine).'}
      </div>
    </div>
  );
}

export function EcgEngine({
  populationMode,
  pediatricBandId,
  onNavigateBrick,
  onInvokeTool,
}: EcgEngineProps) {
  const [tab, setTab] = useState<EcgTab>('measures');
  const [activeLetter, setActiveLetter] = useState<string>('F');
  const [openPatternId, setOpenPatternId] = useState<string>('ecg-pat-pe');
  const [patternFilter, setPatternFilter] = useState<PatternCategoryFilter>('all');
  const [selectedLeads, setSelectedLeads] = useState<string[]>([]);
  const [smithChecked, setSmithChecked] = useState<[boolean, boolean, boolean]>([false, false, false]);
  const toggleSmith = (idx: 0 | 1 | 2) =>
    setSmithChecked((prev) => {
      const next: [boolean, boolean, boolean] = [...prev] as [boolean, boolean, boolean];
      next[idx] = !next[idx];
      return next;
    });
  const pedBand = populationMode === 'pediatric' ? getPediatricBand(pediatricBandId) : null;

  const visiblePatterns = useMemo(
    () =>
      patternFilter === 'all'
        ? ECG_PATTERNS
        : ECG_PATTERNS.filter((p) => p.category === patternFilter),
    [patternFilter],
  );

  const currentStep =
    FRACHI_STEPS.find((s) => s.letter === activeLetter) ?? FRACHI_STEPS[0]!;

  const toggleLead = (lead: string) => {
    setSelectedLeads((prev) =>
      prev.includes(lead) ? prev.filter((l) => l !== lead) : [...prev, lead],
    );
  };

  const filteredTerritories = useMemo(() => {
    if (selectedLeads.length === 0) {
      return ECG_CORONARY_TERRITORIES;
    }
    return ECG_CORONARY_TERRITORIES.map((t) => ({
      territory: t,
      hits: selectedLeads.filter((l) => t.leads.includes(l)).length,
    }))
      .filter((x) => x.hits > 0)
      .sort((a, b) => b.hits - a.hits)
      .map((x) => x.territory);
  }, [selectedLeads]);

  return (
    <div className="space-y-4">
      {/* Switch 5 onglets uniformes sans trou : Mesures / FRACHI / Territoires / Signes / Scope & Quiz */}
      <div className="grid grid-cols-6 gap-1 rounded-2xl border border-slate-800 bg-slate-900/90 p-1 sm:grid-cols-5">
        <button
          type="button"
          onClick={() => setTab('measures')}
          className={`col-span-3 inline-flex min-h-[42px] items-center justify-center gap-1 rounded-xl px-1.5 py-2 text-[11px] font-bold transition-colors sm:col-span-1 ${
            tab === 'measures'
              ? 'bg-emerald-500/20 text-emerald-200 ring-1 ring-emerald-500/50'
              : 'text-slate-400'
          }`}
        >
          <Ruler className="h-3.5 w-3.5 shrink-0" />
          <span>Mesures</span>
        </button>
        <button
          type="button"
          onClick={() => setTab('frachi')}
          className={`col-span-3 inline-flex min-h-[42px] items-center justify-center gap-1 rounded-xl px-1.5 py-2 text-[11px] font-bold transition-colors sm:col-span-1 ${
            tab === 'frachi'
              ? 'bg-emerald-500/20 text-emerald-200 ring-1 ring-emerald-500/50'
              : 'text-slate-400'
          }`}
        >
          <Activity className="h-3.5 w-3.5 shrink-0" />
          <span>FRACHI</span>
        </button>
        <button
          type="button"
          onClick={() => setTab('stemi')}
          className={`col-span-2 inline-flex min-h-[42px] items-center justify-center gap-1 rounded-xl px-1.5 py-2 text-[11px] font-bold transition-colors sm:col-span-1 ${
            tab === 'stemi'
              ? 'bg-rose-500/25 text-rose-100 ring-1 ring-rose-500/60'
              : 'text-slate-400'
          }`}
        >
          <HeartPulse className="h-3.5 w-3.5 shrink-0" />
          <span>Territoires</span>
        </button>
        <button
          type="button"
          onClick={() => setTab('patterns')}
          className={`col-span-2 inline-flex min-h-[42px] items-center justify-center gap-1 rounded-xl px-1.5 py-2 text-[11px] font-bold transition-colors sm:col-span-1 ${
            tab === 'patterns'
              ? 'bg-amber-500/20 text-amber-100 ring-1 ring-amber-500/50'
              : 'text-slate-400'
          }`}
        >
          <Zap className="h-3.5 w-3.5 shrink-0" />
          <span>Signes</span>
        </button>
        <button
          type="button"
          onClick={() => setTab('simulator')}
          className={`col-span-2 inline-flex min-h-[42px] items-center justify-center gap-1 rounded-xl px-1.5 py-2 text-[11px] font-bold transition-colors sm:col-span-1 ${
            tab === 'simulator'
              ? 'bg-cyan-500/20 text-cyan-100 ring-1 ring-cyan-500/50'
              : 'text-slate-400'
          }`}
        >
          <Activity className="h-3.5 w-3.5 shrink-0" />
          <span>Scope/Quiz</span>
        </button>
      </div>

      {/* Boutons rapides QTc & Axe électrique toujours accessibles */}
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => onInvokeTool('calc-qtc')}
          className="flex min-h-[54px] flex-col justify-between rounded-2xl border border-violet-500/40 bg-violet-500/15 p-3 text-left active:scale-[0.98]"
        >
          <div className="flex items-center gap-1.5 text-violet-300">
            <Calculator className="h-4 w-4" />
            <span className="text-xs font-bold text-violet-100">Calculateur QTc</span>
          </div>
          <p className="mt-1 text-[10px] text-violet-300/80">Fridericia & Bazett</p>
        </button>

        <button
          type="button"
          onClick={() => onInvokeTool('calc-ecg-axis')}
          className="flex min-h-[54px] flex-col justify-between rounded-2xl border border-emerald-500/40 bg-emerald-500/15 p-3 text-left active:scale-[0.98]"
        >
          <div className="flex items-center gap-1.5 text-emerald-300">
            <Compass className="h-4 w-4" />
            <span className="text-xs font-bold text-emerald-100">Axe électrique</span>
          </div>
          <p className="mt-1 text-[10px] text-emerald-300/80">DI / aVF ± DII</p>
        </button>
      </div>

      {tab === 'measures' && (
        <div className="space-y-3">
          {ECG_MEASUREMENTS.map((m) => (
            <article
              key={m.id}
              className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4 space-y-2.5"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="rounded-lg bg-emerald-500/15 px-2.5 py-1 text-xs font-bold text-emerald-300">
                    {m.symbol}
                  </span>
                  <h3 className="text-sm font-bold text-slate-100">{m.title}</h3>
                </div>
                {m.invokeToolId && (
                  <button
                    type="button"
                    onClick={() => onInvokeTool(m.invokeToolId!)}
                    className="inline-flex min-h-[34px] items-center gap-1 rounded-xl border border-violet-500/40 bg-violet-500/15 px-2.5 py-1 text-xs font-semibold text-violet-200"
                  >
                    <Calculator className="h-3.5 w-3.5" />
                    Calculer
                  </button>
                )}
              </div>

              <p className="text-xs leading-relaxed text-slate-300">
                <span className="font-semibold text-slate-100">Comment mesurer : </span>
                {m.howToMeasure}
              </p>

              <div className="rounded-xl bg-slate-950/70 p-2.5 text-xs">
                <p className="text-emerald-200">
                  <span className="font-semibold">Norme adulte : </span>
                  {m.adultNorm}
                </p>
                {pedBand && (() => {
                  const bandValue =
                    m.id === 'ecg-hr'
                      ? `${pedBand.hr.normalRange} (tachy > ${pedBand.hr.tachycardiaThreshold}, alerte TSV > ${pedBand.hr.svtAlertThreshold})`
                      : m.id === 'ecg-pr'
                        ? pedBand.ecg.prRangeMs
                        : m.id === 'ecg-qrs'
                          ? `< ${pedBand.ecg.qrsMaxMs} ms`
                          : m.id === 'ecg-axis'
                            ? pedBand.ecg.axisNote
                            : m.pediatricNorm;
                  return (
                    <p className="mt-1.5 text-fuchsia-200">
                      <span className="font-semibold">Pédiatrie ({pedBand.shortLabel}) : </span>
                      {bandValue}
                    </p>
                  );
                })()}
              </div>

              {m.redFlags.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {m.redFlags.map((rf, i) => (
                    <span
                      key={i}
                      className="rounded-lg border border-rose-500/35 bg-rose-950/30 px-2 py-1 text-[11px] font-medium text-rose-200"
                    >
                      ⚠ {rf}
                    </span>
                  ))}
                </div>
              )}
            </article>
          ))}
        </div>
      )}

      {tab === 'frachi' && (
        <div className="space-y-4">
          <div className="grid grid-cols-6 gap-1.5">
            {FRACHI_STEPS.map((step) => {
              const active = step.letter === activeLetter;
              return (
                <button
                  key={step.letter}
                  type="button"
                  onClick={() => setActiveLetter(step.letter)}
                  className={`flex min-h-[52px] flex-col items-center justify-center rounded-2xl border font-bold transition-all active:scale-95 ${
                    active
                      ? 'border-emerald-400 bg-emerald-500/20 text-emerald-100'
                      : 'border-slate-800 bg-slate-900/70 text-slate-400'
                  }`}
                >
                  <span className="text-lg leading-none">{step.letter}</span>
                  <span className="mt-0.5 text-[9px] font-medium truncate max-w-full px-1">
                    {step.title.slice(0, 5)}
                  </span>
                </button>
              );
            })}
          </div>

          <section className="rounded-2xl border border-emerald-500/35 bg-slate-900/75 p-4 space-y-3">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-300">
                Étape {currentStep.letter}
              </span>
              <h3 className="text-lg font-bold text-slate-100">{currentStep.title}</h3>
              <p className="mt-1 text-xs text-slate-300">{currentStep.coreQuestion}</p>

              {currentStep.invokeToolIds && currentStep.invokeToolIds.length > 0 && (
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {currentStep.invokeToolIds.map((toolId) => {
                    const calc = CALCULATORS_BY_ID.get(toolId);
                    if (!calc) return null;
                    return (
                      <button
                        key={toolId}
                        type="button"
                        onClick={() => onInvokeTool(toolId)}
                        className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-violet-500/40 bg-violet-500/15 px-3 py-1.5 text-xs font-semibold text-violet-200 active:scale-95"
                      >
                        <Calculator className="h-3.5 w-3.5" />
                        {calc.shortTitle ?? calc.title}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <ZoomTree
              nodes={currentStep.nodes}
              populationMode={populationMode}
              onNavigateBrick={onNavigateBrick}
              onInvokeTool={onInvokeTool}
            />
            {currentStep.letter === 'I' && (
              <SmithModifiedChecklist checked={smithChecked} onToggle={toggleSmith} />
            )}
          </section>
        </div>
      )}

      {tab === 'stemi' && (
        <div className="space-y-4">
          <section className="rounded-2xl border border-rose-500/35 bg-slate-900/75 p-3.5 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-xs font-bold uppercase tracking-wide text-rose-200">
                Coche les dérivations avec sus-décalage ST
              </h3>
              {selectedLeads.length > 0 && (
                <button
                  type="button"
                  onClick={() => setSelectedLeads([])}
                  className="rounded-lg bg-slate-800 px-2 py-1 text-[11px] font-semibold text-slate-300"
                >
                  Effacer
                </button>
              )}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {ALL_SELECTABLE_LEADS.map((lead) => {
                const active = selectedLeads.includes(lead);
                return (
                  <button
                    key={lead}
                    type="button"
                    onClick={() => toggleLead(lead)}
                    className={`min-h-[34px] rounded-xl border px-2.5 py-1 text-xs font-bold transition-colors active:scale-95 ${
                      active
                        ? 'border-rose-400 bg-rose-500/30 text-rose-50'
                        : 'border-slate-700 bg-slate-950/70 text-slate-300'
                    }`}
                  >
                    {lead}
                  </button>
                );
              })}
            </div>
            <p className="text-[11px] text-slate-400">
              ESC 2023 : STEMI si sus-décalage au point J dans ≥ 2 dérivations contiguës (≥ 1 mm ; V2–V3 : ≥ 2 mm H ≥ 40 a, ≥ 2,5 mm H &lt; 40 a, ≥ 1,5 mm F ; V7–V9 : ≥ 0,5 mm).
            </p>
          </section>

          <div className="space-y-3">
            {filteredTerritories.map((t) => (
              <article
                key={t.id}
                className={`rounded-2xl border p-4 space-y-2.5 ${
                  t.severity === 'critical'
                    ? 'border-rose-500/45 bg-rose-950/20'
                    : 'border-amber-500/40 bg-amber-950/15'
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h4 className="text-sm font-extrabold text-slate-100">{t.name}</h4>
                    <p className="mt-0.5 text-xs font-semibold text-sky-300">
                      Artère : {t.artery}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {t.leads.map((l) => (
                      <span
                        key={l}
                        className={`rounded-md px-1.5 py-0.5 text-[10px] font-bold ${
                          selectedLeads.includes(l)
                            ? 'bg-rose-500 text-white'
                            : 'bg-slate-800 text-slate-200'
                        }`}
                      >
                        {l}
                      </span>
                    ))}
                  </div>
                </div>

                <p className="text-xs text-slate-300">
                  <span className="font-semibold text-slate-100">Miroir attendu : </span>
                  {t.mirrorLeads}
                </p>

                {t.extraLeadsToRecord && (
                  <div className="flex items-start gap-2 rounded-xl border border-rose-500/50 bg-rose-950/45 p-2.5 text-xs font-semibold text-rose-100">
                    <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-400" />
                    <span>{t.extraLeadsToRecord}</span>
                  </div>
                )}

                <ul className="list-disc space-y-1 pl-4 text-xs text-slate-300">
                  {t.clinicalPearls.map((p, i) => (
                    <li key={i}>{p}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>

          <section className="space-y-3 pt-2">
            <div className="flex items-center gap-2 border-t border-slate-800 pt-4">
              <Zap className="h-4 w-4 text-amber-400" />
              <h3 className="text-xs font-bold uppercase tracking-wide text-amber-200">
                Équivalents STEMI à ne JAMAIS manquer (Wellens · de Winter · Sgarbossa)
              </h3>
            </div>

            {ECG_STEMI_EQUIVALENTS.map((eq) => (
              <article
                key={eq.id}
                className="rounded-2xl border border-amber-500/45 bg-amber-950/20 p-4 space-y-2.5"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h4 className="text-sm font-extrabold text-amber-50">{eq.name}</h4>
                    <p className="mt-0.5 text-xs font-semibold text-sky-300">
                      {eq.artery}
                    </p>
                  </div>
                  <span className="rounded-full border border-rose-500/50 bg-rose-500/20 px-2 py-0.5 text-[10px] font-bold text-rose-200">
                    {eq.badge}
                  </span>
                </div>

                <div className="space-y-1">
                  <p className="text-[11px] font-bold uppercase tracking-wide text-slate-300">
                    Critères ECG
                  </p>
                  <ul className="list-disc space-y-1 pl-4 text-xs text-slate-200">
                    {eq.ecgCriteria.map((c, i) => (
                      <li key={i}>{c}</li>
                    ))}
                  </ul>
                </div>

                {eq.id === 'eq-wellens' && <WellensSvg />}
                {eq.id === 'eq-de-winter' && <DeWinterSvg />}
                {eq.id === 'eq-sgarbossa' && (
                  <SmithModifiedChecklist checked={smithChecked} onToggle={toggleSmith} />
                )}

                <div className="space-y-1">
                  <p className="text-[11px] font-bold uppercase tracking-wide text-amber-300">
                    Pièges cliniques
                  </p>
                  <ul className="list-disc space-y-1 pl-4 text-xs text-amber-100/90">
                    {eq.clinicalTraps.map((p, i) => (
                      <li key={i}>{p}</li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-xl border border-rose-500/50 bg-rose-950/45 p-2.5 text-xs font-semibold text-rose-100">
                  {eq.actionUrgent}
                </div>
              </article>
            ))}
          </section>
        </div>
      )}

      {tab === 'patterns' && (
        <div className="space-y-3">
          <p className="text-xs text-slate-400">
            Signes ECG incontournables : syndromes (EP, péricardite, WPW, Brugada, tamponnade), troubles électrolytiques, onde J d’Osborn vs Pardee, digitaliques &amp; ESM.
          </p>
          <div className="grid grid-cols-4 gap-1 rounded-2xl border border-slate-800 bg-slate-900/80 p-1">
            {(
              [
                { id: 'all', label: `Tous (${ECG_PATTERNS.length})` },
                { id: 'syndromes', label: 'Syndromes' },
                { id: 'electrolytes', label: 'Ions' },
                { id: 'toxique-physique', label: 'Toxico/Phys' },
              ] as const
            ).map((flt) => (
              <button
                key={flt.id}
                type="button"
                onClick={() => setPatternFilter(flt.id)}
                className={`min-h-[34px] rounded-xl px-1 text-[10px] font-bold transition-colors ${
                  patternFilter === flt.id
                    ? 'bg-amber-500/20 text-amber-100 ring-1 ring-amber-400/50'
                    : 'text-slate-400'
                }`}
              >
                {flt.label}
              </button>
            ))}
          </div>
          {visiblePatterns.map((pat) => {
            const isOpen = openPatternId === pat.id;
            return (
              <article
                key={pat.id}
                className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/75"
              >
                <button
                  type="button"
                  onClick={() => setOpenPatternId(isOpen ? '' : pat.id)}
                  className="flex w-full items-start justify-between gap-3 p-4 text-left"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          pat.category === 'electrolytes'
                            ? 'bg-rose-500/20 text-rose-200'
                            : pat.category === 'syndromes'
                              ? 'bg-sky-500/20 text-sky-200'
                              : 'bg-amber-500/20 text-amber-200'
                        }`}
                      >
                        {pat.badge}
                      </span>
                    </div>
                    <h3 className="text-sm font-bold text-slate-100">{pat.title}</h3>
                    <p className="text-xs leading-relaxed text-slate-400">{pat.summary}</p>
                  </div>
                  {isOpen ? (
                    <ChevronUp className="mt-1 h-4 w-4 shrink-0 text-slate-400" />
                  ) : (
                    <ChevronDown className="mt-1 h-4 w-4 shrink-0 text-slate-400" />
                  )}
                </button>

                {isOpen && (
                  <div className="space-y-3 border-t border-slate-800 p-4">
                    <div className="space-y-2">
                      {pat.stages.map((st, idx) => (
                        <div
                          key={idx}
                          className={`rounded-xl border p-3 text-xs ${STAGE_STYLES[st.severity]}`}
                        >
                          <p className="font-bold">{st.stage}</p>
                          <p className="mt-1 leading-relaxed">{st.signs}</p>
                          {st.actionHint && (
                            <p className="mt-1.5 font-semibold underline decoration-dotted underline-offset-2">
                              Action : {st.actionHint}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>

                    {pat.pearls.length > 0 && (
                      <div className="rounded-xl border border-amber-500/35 bg-amber-950/20 p-3 text-xs text-amber-100">
                        <p className="flex items-center gap-1.5 font-bold text-amber-300">
                          <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                          Pièges & repères clés
                        </p>
                        <ul className="mt-1.5 list-disc space-y-1 pl-4">
                          {pat.pearls.map((p, i) => (
                            <li key={i}>{p}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {((pat.invokeToolIds && pat.invokeToolIds.length > 0) ||
                      (pat.linkToIds && pat.linkToIds.length > 0)) && (
                      <div className="flex flex-wrap gap-2">
                        {pat.invokeToolIds?.map((tid) => {
                          const calc = CALCULATORS_BY_ID.get(tid);
                          if (!calc) return null;
                          return (
                            <button
                              key={tid}
                              type="button"
                              onClick={() => onInvokeTool(tid)}
                              className="inline-flex min-h-[34px] items-center gap-1.5 rounded-xl border border-violet-500/40 bg-violet-500/15 px-3 py-1 text-xs font-semibold text-violet-200 active:scale-95"
                            >
                              <Calculator className="h-3.5 w-3.5" />
                              {calc.shortTitle ?? calc.title}
                            </button>
                          );
                        })}
                        {pat.linkToIds?.map((lid) => {
                          const target = BRICKS_BY_ID.get(lid);
                          const label = target?.shortTitle ?? target?.title ?? lid;
                          return (
                            <button
                              key={lid}
                              type="button"
                              onClick={() => onNavigateBrick(lid)}
                              className="inline-flex min-h-[34px] items-center gap-1 rounded-xl border border-sky-500/40 bg-sky-500/15 px-3 py-1 text-xs font-semibold text-sky-200 active:scale-95"
                            >
                              Ouvrir : {label}
                              <ArrowRight className="h-3 w-3" />
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      {tab === 'simulator' && (
        <EcgSimulatorView onNavigateBrick={onNavigateBrick} />
      )}

      <SourceFooter
        sources={ECG_SOURCES}
        lastVerifiedAt="2026-12-29"
        isDemoPhase0
      />
    </div>
  );
}
