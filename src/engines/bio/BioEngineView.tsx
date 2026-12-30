import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Calculator,
  Check,
  ChevronDown,
  ChevronUp,
  FlaskConical,
  GraduationCap,
  Plus,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import type {
  PopulationMode,
  RawCalculatorValues,
  SelectedUnitsMap,
  UnitId,
} from '../../core/types/knowledge';
import { getPediatricBand, type PediatricAgeBandId } from '../../core/pediatrics/vitalNorms';
import {
  BIO_PARAMS,
  BIO_PARAMS_BY_ID,
  BIO_PROFILES,
  BIO_RATIOS,
} from '../../content/registry';
import {
  analyzeAdrenal,
  analyzeBhcg,
  analyzeDysnatremia,
  analyzeEosinophilia,
  analyzePhosphocalcic,
  analyzePotassium,
  analyzeThyroid,
  buildBioToolSuggestions,
  evaluateSelectedParams,
  findUnlockedRatios,
  matchBioProfiles,
} from './bioEngine';
import { UNIT_LABELS } from '../../core/units/converter';
import { SEVERITY_STYLES } from '../../ui/labels';
import { ZoomTree } from '../../ui/components/ZoomTree';
import { SourceFooter } from '../../ui/components/SourceFooter';
import { AbgEngineView } from '../abg/AbgEngineView';
import { TransfusionEngineView } from '../transfusion/TransfusionEngineView';
import { ImagingEngineView } from '../imaging/ImagingEngineView';

interface BioEngineProps {
  populationMode: PopulationMode;
  pediatricBandId: PediatricAgeBandId;
  initialParamIds?: string[];
  initialProfileId?: string;
  onNavigateBrick: (id: string) => void;
  onInvokeTool: (
    toolId: string,
    prefill?: { values?: RawCalculatorValues; units?: SelectedUnitsMap },
  ) => void;
}

type BioMode = 'a-to-b' | 'b-to-a' | 'abg' | 'transfusion' | 'imaging';

const URINARY_PANEL_IDS = ['bio-u-na', 'bio-u-k', 'bio-u-urea', 'bio-u-creat', 'bio-u-osm'];

const GROUP_LABELS: Record<string, string> = {
  renale: 'Fonction rénale (sang)',
  urinaire: 'Ionogramme urinaire',
  ionogramme: 'Ionogramme sanguin',
  hemato: 'NFS / Hémato',
  hemolyse: 'Hémolyse',
  hepatique: 'Bilan hépatique',
  inflammation: 'Inflammation & Infection',
  thyroide: 'Thyroïde',
  surrenale: 'Surrénales',
  phosphocalcique: 'Phosphocalcique',
  cardiaque: 'Biomarqueurs cardiaques',
  'grossesse-onco': 'Grossesse & Oncologie',
  coagulation: 'Coagulation / MTEV',
};

export function BioEngine({
  populationMode,
  pediatricBandId,
  initialParamIds = [],
  initialProfileId,
  onNavigateBrick,
  onInvokeTool,
}: BioEngineProps) {
  const pedBand = populationMode === 'pediatric' ? getPediatricBand(pediatricBandId) : null;
  const [mode, setMode] = useState<BioMode>(initialProfileId ? 'b-to-a' : 'a-to-b');
  const [selectedParamIds, setSelectedParamIds] = useState<string[]>(initialParamIds);
  const [rawValues, setRawValues] = useState<Record<string, string>>({});
  const [selectedUnits, setSelectedUnits] = useState<Record<string, UnitId>>({});
  const [activeProfileId, setActiveProfileId] = useState<string>(
    initialProfileId ?? BIO_PROFILES[0]?.id ?? '',
  );
  const [onDiuretics, setOnDiuretics] = useState(false);
  const [onAntibiotics, setOnAntibiotics] = useState(false);
  const [thyroidNeckPain, setThyroidNeckPain] = useState(false);
  const [thyroidOnMeds, setThyroidOnMeds] = useState(false);
  const [eosTropicalTravel, setEosTropicalTravel] = useState(false);
  const [bhcgMaleContext, setBhcgMaleContext] = useState(false);
  const [bhcgPelvicAlert, setBhcgPelvicAlert] = useState(false);
  const [pedagogyMode, setPedagogyMode] = useState(false);
  const [expandedParamIds, setExpandedParamIds] = useState<Record<string, boolean>>({});

  const toggleParam = (id: string) => {
    setSelectedParamIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  const addParam = (id: string) => {
    setSelectedParamIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
  };

  const loadProfileIntoCombinator = (profileId: string) => {
    const profile = BIO_PROFILES.find((p) => p.id === profileId);
    if (!profile) return;
    setSelectedParamIds(profile.expectedParams.map((e) => e.paramId));
    setMode('a-to-b');
  };

  const resetAll = () => {
    setSelectedParamIds([]);
    setRawValues({});
    setOnDiuretics(false);
    setOnAntibiotics(false);
    setThyroidNeckPain(false);
    setThyroidOnMeds(false);
    setEosTropicalTravel(false);
    setBhcgMaleContext(false);
    setBhcgPelvicAlert(false);
    setExpandedParamIds({});
  };

  const toggleUrinaryPanel = () => {
    const allSelected = URINARY_PANEL_IDS.every((id) => selectedParamIds.includes(id));
    if (allSelected) {
      setSelectedParamIds((prev) => prev.filter((id) => !URINARY_PANEL_IDS.includes(id)));
    } else {
      setSelectedParamIds((prev) => Array.from(new Set([...prev, ...URINARY_PANEL_IDS])));
    }
  };

  const evaluated = useMemo(
    () =>
      evaluateSelectedParams(
        selectedParamIds,
        BIO_PARAMS_BY_ID,
        rawValues,
        selectedUnits,
      ),
    [selectedParamIds, rawValues, selectedUnits],
  );

  const unlockedRatios = useMemo(
    () => findUnlockedRatios(selectedParamIds, evaluated, BIO_RATIOS),
    [selectedParamIds, evaluated],
  );

  const matchedProfiles = useMemo(
    () => matchBioProfiles(selectedParamIds, evaluated, BIO_PROFILES),
    [selectedParamIds, evaluated],
  );

  const toolSuggestions = useMemo(
    () => buildBioToolSuggestions(evaluated),
    [evaluated],
  );

  const groupedParams = useMemo(() => {
    const groups = new Map<string, typeof BIO_PARAMS>();
    for (const p of BIO_PARAMS) {
      const list = groups.get(p.group) ?? [];
      list.push(p);
      groups.set(p.group, list);
    }
    return Array.from(groups.entries());
  }, []);

  const activeProfile = BIO_PROFILES.find((p) => p.id === activeProfileId);

  return (
    <div className="space-y-4">
      {/* Sélecteur 5 modes : A->B, B->A, ABG/VBG, Transfusion, Imagerie (grille uniforme sans trou) */}
      <div className="grid grid-cols-6 gap-1 rounded-2xl border border-slate-800 bg-slate-900/90 p-1 sm:grid-cols-5">
        <button
          type="button"
          onClick={() => setMode('a-to-b')}
          className={`col-span-3 min-h-[40px] rounded-xl px-2 py-1.5 text-center text-[11px] font-bold transition-colors sm:col-span-1 ${
            mode === 'a-to-b'
              ? 'bg-rose-500/20 text-rose-200 ring-1 ring-rose-500/50'
              : 'text-slate-400'
          }`}
        >
          A → B
        </button>
        <button
          type="button"
          onClick={() => setMode('b-to-a')}
          className={`col-span-3 min-h-[40px] rounded-xl px-2 py-1.5 text-center text-[11px] font-bold transition-colors sm:col-span-1 ${
            mode === 'b-to-a'
              ? 'bg-fuchsia-500/20 text-fuchsia-200 ring-1 ring-fuchsia-500/50'
              : 'text-slate-400'
          }`}
        >
          B → A
        </button>
        <button
          type="button"
          onClick={() => setMode('abg')}
          className={`col-span-2 min-h-[40px] rounded-xl px-2 py-1.5 text-center text-[11px] font-bold transition-colors sm:col-span-1 ${
            mode === 'abg'
              ? 'bg-amber-500/20 text-amber-200 ring-1 ring-amber-500/50'
              : 'text-slate-400'
          }`}
        >
          ABG/VBG
        </button>
        <button
          type="button"
          onClick={() => setMode('transfusion')}
          className={`col-span-2 min-h-[40px] rounded-xl px-2 py-1.5 text-center text-[11px] font-bold transition-colors sm:col-span-1 ${
            mode === 'transfusion'
              ? 'bg-red-500/20 text-red-200 ring-1 ring-red-500/50'
              : 'text-slate-400'
          }`}
        >
          Transfusion
        </button>
        <button
          type="button"
          onClick={() => setMode('imaging')}
          className={`col-span-2 min-h-[40px] rounded-xl px-2 py-1.5 text-center text-[11px] font-bold transition-colors sm:col-span-1 ${
            mode === 'imaging'
              ? 'bg-cyan-500/20 text-cyan-200 ring-1 ring-cyan-500/50'
              : 'text-slate-400'
          }`}
        >
          Imagerie
        </button>
      </div>

      {/* Toggle discret Mode pédagogie (OFF par défaut) */}
      {(mode === 'a-to-b' || mode === 'imaging') && (
        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => setPedagogyMode((v) => !v)}
            className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-xl border px-3 py-1 text-[11px] font-semibold transition-colors active:scale-95 ${
              pedagogyMode
                ? 'border-amber-400/60 bg-amber-500/20 text-amber-100'
                : 'border-slate-800 bg-slate-900/70 text-slate-400'
            }`}
          >
            <GraduationCap className="h-3.5 w-3.5" />
            Mode pédagogie {pedagogyMode ? 'ACTIF' : ''}
          </button>
        </div>
      )}

      {mode === 'abg' ? (
        <AbgEngineView onInvokeTool={onInvokeTool} />
      ) : mode === 'transfusion' ? (
        <TransfusionEngineView />
      ) : mode === 'imaging' ? (
        <ImagingEngineView pedagogyMode={pedagogyMode} populationMode={populationMode} />
      ) : mode === 'a-to-b' ? (
        <div className="space-y-5">
          {/* Sélecteur de paramètres par groupe */}
          <section className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-bold text-slate-100">
                  Coche tes paramètres biologiques
                </h2>
                <p className="text-xs text-slate-400">
                  Valeurs facultatives : les ratios et profils se débloquent automatiquement.
                </p>
              </div>
              {selectedParamIds.length > 0 && (
                <button
                  type="button"
                  onClick={resetAll}
                  className="inline-flex items-center gap-1 rounded-xl bg-slate-800 px-2.5 py-1.5 text-xs font-medium text-slate-300"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Effacer
                </button>
              )}
            </div>

            <div className="mt-3 space-y-3">
              {groupedParams.map(([group, params]) => {
                const isUrinary = group === 'urinaire';
                const allUrinarySelected =
                  isUrinary && URINARY_PANEL_IDS.every((id) => selectedParamIds.includes(id));
                return (
                  <div key={group}>
                    <div className="mb-1.5 flex items-center justify-between gap-2">
                      <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                        {GROUP_LABELS[group] ?? group}
                      </p>
                      {isUrinary && (
                        <button
                          type="button"
                          onClick={toggleUrinaryPanel}
                          className={`inline-flex min-h-[28px] items-center gap-1 rounded-lg border px-2 py-0.5 text-[10px] font-bold transition-colors active:scale-95 ${
                            allUrinarySelected
                              ? 'border-rose-400/60 bg-rose-500/20 text-rose-100'
                              : 'border-sky-400/50 bg-sky-500/15 text-sky-200'
                          }`}
                        >
                          {allUrinarySelected ? 'Retirer iono U' : '+ Tout le iono U'}
                        </button>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {params.map((p) => {
                        const active = selectedParamIds.includes(p.id);
                        return (
                          <button
                            key={p.id}
                            type="button"
                            onClick={() => toggleParam(p.id)}
                            className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-all active:scale-95 ${
                              active
                                ? 'border-rose-400/60 bg-rose-500/20 text-rose-100'
                                : 'border-slate-800 bg-slate-950/70 text-slate-300'
                            }`}
                          >
                            {active && <Check className="h-3.5 w-3.5 text-rose-300" />}
                            {p.symbol}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Saisie optionnelle des valeurs pour les paramètres cochés */}
          {evaluated.length > 0 && (
            <section className="space-y-2.5">
              <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                Valeurs saisies (facultatif — jamais enregistrées)
              </h3>
              <div className="grid gap-2.5">
                {evaluated.map((ev) => (
                  <div
                    key={ev.param.id}
                    className={`rounded-2xl border p-3 ${
                      ev.error
                        ? 'border-rose-500/60 bg-rose-950/20'
                        : 'border-slate-800 bg-slate-900/70'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="text-sm font-bold text-slate-100">
                          {ev.param.title}
                        </span>
                        <span className="ml-2 text-xs text-slate-400">
                          Norme : {ev.param.adultRefRange.label}
                        </span>
                      </div>

                      {ev.param.selectableUnits.length > 1 && (
                        <div className="inline-flex rounded-lg border border-slate-700 bg-slate-950 p-0.5">
                          {ev.param.selectableUnits.map((u) => (
                            <button
                              key={u}
                              type="button"
                              onClick={() =>
                                setSelectedUnits((prev) => ({
                                  ...prev,
                                  [ev.param.id]: u,
                                }))
                              }
                              className={`rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                                ev.unit === u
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

                    <div className="mt-2 flex items-center gap-2">
                      <input
                        type="text"
                        inputMode="decimal"
                        autoComplete="off"
                        placeholder="Valeur facultative"
                        value={ev.rawValue}
                        onChange={(e) =>
                          setRawValues((prev) => ({
                            ...prev,
                            [ev.param.id]: e.target.value,
                          }))
                        }
                        className="min-h-[44px] flex-1 rounded-xl border border-slate-700 bg-slate-950 px-3 text-sm font-semibold text-slate-100 tabular-nums placeholder:font-normal placeholder:text-slate-600 focus:border-sky-500 focus:outline-none"
                      />
                      <span className="rounded-xl bg-slate-800 px-2.5 py-2.5 text-xs font-semibold text-slate-300">
                        {UNIT_LABELS[ev.unit]}
                      </span>
                      {ev.direction !== 'unknown' && (
                        <span
                          className={`rounded-xl px-2.5 py-2 text-xs font-bold uppercase ${
                            ev.direction === 'high'
                              ? 'bg-orange-500/20 text-orange-300'
                              : ev.direction === 'low'
                                ? 'bg-sky-500/20 text-sky-300'
                                : 'bg-emerald-500/20 text-emerald-300'
                          }`}
                        >
                          {ev.direction === 'high'
                            ? '↑ Haut'
                            : ev.direction === 'low'
                              ? '↓ Bas'
                              : 'Normal'}
                        </span>
                      )}
                    </div>

                    {ev.error && (
                      <p className="mt-1.5 flex items-center gap-1.5 text-xs text-rose-300">
                        <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                        {ev.error}
                      </p>
                    )}

                    {pedagogyMode && (
                      <div className="mt-2 rounded-xl border border-amber-400/40 bg-amber-950/20 p-2.5 text-[11px] text-amber-100 space-y-1">
                        <p className="flex items-center gap-1 font-bold text-amber-200">
                          <GraduationCap className="h-3.5 w-3.5" />
                          Rappel pédagogique — Pourquoi je prescris & ce que je cherche
                        </p>
                        <p className="leading-snug">{ev.param.subtitle}</p>
                        {ev.param.preAnalyticalTraps[0] && (
                          <p className="text-amber-100/85">
                            <span className="font-semibold">Piège :</span> {ev.param.preAnalyticalTraps[0]}
                          </p>
                        )}
                        {ev.param.gravitySigns[0] && (
                          <p className="text-rose-200">
                            <span className="font-semibold">Gravité :</span> {ev.param.gravitySigns[0]}
                          </p>
                        )}
                      </div>
                    )}

                    {populationMode === 'pediatric' && (() => {
                      const bandNote =
                        ev.param.id === 'bio-creatinine'
                          ? `Créatinine (${pedBand?.shortLabel}) : ${pedBand?.bio.creatinineRange}`
                          : ev.param.id === 'bio-urea'
                            ? `Urée (${pedBand?.shortLabel}) : ${pedBand?.bio.ureaRange}`
                            : ev.param.id === 'bio-hb'
                              ? `Hémoglobine (${pedBand?.shortLabel}) — anémie si : ${pedBand?.bio.hbLowerLimit}`
                              : ev.param.id === 'bio-mcv'
                                ? `VGM (${pedBand?.shortLabel}) : ${pedBand?.bio.mcvLowerHint}`
                                : ev.param.pediatricRefNote;
                      if (!bandNote) return null;
                      return (
                        <p className="mt-1.5 rounded-lg bg-fuchsia-950/40 px-2.5 py-1.5 text-xs text-fuchsia-200">
                          <span className="font-semibold">Pédiatrie ({pedBand?.label}) : </span>
                          {bandNote}
                        </p>
                      );
                    })()}
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Aide au raisonnement Dysnatrémie (Sang + Urines : Osm U, Na U, K U, Fürst, SIADH, AVP-D/AVP-R) */}
          {(() => {
            const dys = analyzeDysnatremia(evaluated);
            if (!dys) return null;
            const style =
              dys.severity === 'critical'
                ? 'border-rose-500/55 bg-rose-950/30 text-rose-100'
                : dys.severity === 'high'
                  ? 'border-orange-500/50 bg-orange-950/25 text-orange-100'
                  : 'border-sky-500/45 bg-sky-950/25 text-sky-100';
            return (
              <section className={`rounded-2xl border p-4 text-xs space-y-2.5 ${style}`}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-bold">{dys.headline}</p>
                  <span className="rounded-full bg-slate-950/70 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-slate-100">
                    {dys.originBadge}
                  </span>
                </div>
                <p className="leading-relaxed opacity-95">{dys.originLabel}</p>

                {dys.arguments.length > 0 && (
                  <ul className="list-disc space-y-1 pl-4 text-slate-100/95">
                    {dys.arguments.map((arg, idx) => (
                      <li key={idx}>{arg}</li>
                    ))}
                  </ul>
                )}

                {dys.alerts.length > 0 && (
                  <div className="space-y-1 rounded-xl border border-amber-400/40 bg-amber-950/35 p-2.5 text-amber-100">
                    {dys.alerts.map((al, idx) => (
                      <p key={idx} className="flex items-start gap-1.5 leading-snug">
                        <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-300" />
                        <span>{al}</span>
                      </p>
                    ))}
                  </div>
                )}

                <div className="flex flex-wrap gap-2 pt-0.5">
                  <button
                    type="button"
                    onClick={() => onNavigateBrick(dys.sheetId)}
                    className="inline-flex min-h-[36px] items-center gap-1 rounded-xl border border-sky-400/50 bg-sky-500/20 px-3 py-1.5 text-[11px] font-bold text-sky-100 active:scale-95"
                  >
                    Ouvrir fiche {dys.kind === 'hyponatremia' ? 'Hyponatrémie' : 'Hypernatrémie'}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                  {dys.missingParamIds.map((pid) => {
                    const p = BIO_PARAMS_BY_ID.get(pid);
                    if (!p) return null;
                    return (
                      <button
                        key={pid}
                        type="button"
                        onClick={() => addParam(pid)}
                        className="inline-flex min-h-[36px] items-center gap-1 rounded-xl border border-fuchsia-400/45 bg-fuchsia-500/15 px-2.5 py-1.5 text-[11px] font-semibold text-fuchsia-100 active:scale-95"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        {p.symbol}
                      </button>
                    );
                  })}
                </div>
              </section>
            );
          })()}

          {/* Aide au raisonnement Dyskaliémie & détection BRASH */}
          {(() => {
            const pot = analyzePotassium(evaluated);
            if (!pot) return null;
            const style =
              pot.severity === 'critical'
                ? 'border-rose-500/55 bg-rose-950/30 text-rose-100'
                : pot.severity === 'high'
                  ? 'border-orange-500/50 bg-orange-950/25 text-orange-100'
                  : 'border-amber-500/45 bg-amber-950/25 text-amber-100';
            return (
              <section className={`rounded-2xl border p-4 text-xs space-y-2.5 ${style}`}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-bold">{pot.headline}</p>
                  <span className="rounded-full bg-slate-950/70 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-slate-100">
                    {pot.originBadge}
                  </span>
                </div>
                <p className="leading-relaxed opacity-95">{pot.originLabel}</p>

                {pot.arguments.length > 0 && (
                  <ul className="list-disc space-y-1 pl-4 text-slate-100/95">
                    {pot.arguments.map((arg, idx) => (
                      <li key={idx}>{arg}</li>
                    ))}
                  </ul>
                )}

                {pot.alerts.length > 0 && (
                  <div className="space-y-1 rounded-xl border border-amber-400/40 bg-amber-950/35 p-2.5 text-amber-100">
                    {pot.alerts.map((al, idx) => (
                      <p key={idx} className="flex items-start gap-1.5 leading-snug">
                        <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-300" />
                        <span>{al}</span>
                      </p>
                    ))}
                  </div>
                )}

                <div className="flex flex-wrap gap-2 pt-0.5">
                  {pot.sheetIds.map((sh) => (
                    <button
                      key={sh.id}
                      type="button"
                      onClick={() => onNavigateBrick(sh.id)}
                      className="inline-flex min-h-[36px] items-center gap-1 rounded-xl border border-sky-400/50 bg-sky-500/20 px-3 py-1.5 text-[11px] font-bold text-sky-100 active:scale-95"
                    >
                      {sh.label}
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  ))}
                  {pot.missingParamIds.map((pid) => {
                    const p = BIO_PARAMS_BY_ID.get(pid);
                    if (!p) return null;
                    return (
                      <button
                        key={pid}
                        type="button"
                        onClick={() => addParam(pid)}
                        className="inline-flex min-h-[36px] items-center gap-1 rounded-xl border border-fuchsia-400/45 bg-fuchsia-500/15 px-2.5 py-1.5 text-[11px] font-semibold text-fuchsia-100 active:scale-95"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        {p.symbol}
                      </button>
                    );
                  })}
                </div>
              </section>
            );
          })()}

          {/* Aide au raisonnement Phosphocalcique & typage des Hyperparathyroïdies (Ca²⁺ + PTH + PO₄³⁻) */}
          {(() => {
            const pc = analyzePhosphocalcic(evaluated);
            if (!pc) return null;
            const style =
              pc.severity === 'critical'
                ? 'border-rose-500/55 bg-rose-950/30 text-rose-100'
                : pc.severity === 'high'
                  ? 'border-orange-500/50 bg-orange-950/25 text-orange-100'
                  : 'border-sky-500/45 bg-sky-950/25 text-sky-100';
            return (
              <section className={`rounded-2xl border p-4 text-xs space-y-2.5 ${style}`}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-bold">{pc.headline}</p>
                  <span className="rounded-full bg-slate-950/70 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-slate-100">
                    {pc.originBadge}
                  </span>
                </div>
                <p className="leading-relaxed opacity-95">{pc.originLabel}</p>

                {pc.arguments.length > 0 && (
                  <ul className="list-disc space-y-1 pl-4 text-slate-100/95">
                    {pc.arguments.map((arg, idx) => (
                      <li key={idx}>{arg}</li>
                    ))}
                  </ul>
                )}

                {pc.alerts.length > 0 && (
                  <div className="space-y-1 rounded-xl border border-amber-400/40 bg-amber-950/35 p-2.5 text-amber-100">
                    {pc.alerts.map((al, idx) => (
                      <p key={idx} className="flex items-start gap-1.5 leading-snug">
                        <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-300" />
                        <span>{al}</span>
                      </p>
                    ))}
                  </div>
                )}

                <div className="flex flex-wrap gap-2 pt-0.5">
                  <button
                    type="button"
                    onClick={() => onNavigateBrick(pc.sheetId)}
                    className="inline-flex min-h-[36px] items-center gap-1 rounded-xl border border-sky-400/50 bg-sky-500/20 px-3 py-1.5 text-[11px] font-bold text-sky-100 active:scale-95"
                  >
                    Ouvrir fiche {pc.sheetId === 'sheet-hypercalcemia' ? 'Hypercalcémie' : 'Hypocalcémie'}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                  {pc.missingParamIds.map((pid) => {
                    const p = BIO_PARAMS_BY_ID.get(pid);
                    if (!p) return null;
                    return (
                      <button
                        key={pid}
                        type="button"
                        onClick={() => addParam(pid)}
                        className="inline-flex min-h-[36px] items-center gap-1 rounded-xl border border-fuchsia-400/45 bg-fuchsia-500/15 px-2.5 py-1.5 text-[11px] font-semibold text-fuchsia-100 active:scale-95"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        {p.symbol}
                      </button>
                    );
                  })}
                </div>
              </section>
            );
          })()}

          {/* Aide au raisonnement Surrénales (Primaire / Addison vs Secondaire / Tertiaire) */}
          {(() => {
            const adr = analyzeAdrenal(evaluated);
            if (!adr) return null;
            const style =
              adr.severity === 'critical'
                ? 'border-rose-500/55 bg-rose-950/30 text-rose-100'
                : 'border-amber-500/50 bg-amber-950/25 text-amber-100';
            return (
              <section className={`rounded-2xl border p-4 text-xs space-y-2.5 ${style}`}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-bold">{adr.headline}</p>
                  <span className="rounded-full bg-slate-950/70 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-slate-100">
                    {adr.originBadge}
                  </span>
                </div>
                <p className="leading-relaxed opacity-95">{adr.originLabel}</p>

                {adr.arguments.length > 0 && (
                  <ul className="list-disc space-y-1 pl-4 text-slate-100/95">
                    {adr.arguments.map((arg, idx) => (
                      <li key={idx}>{arg}</li>
                    ))}
                  </ul>
                )}

                {adr.alerts.length > 0 && (
                  <div className="space-y-1 rounded-xl border border-amber-400/40 bg-amber-950/35 p-2.5 text-amber-100">
                    {adr.alerts.map((al, idx) => (
                      <p key={idx} className="flex items-start gap-1.5 leading-snug">
                        <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-300" />
                        <span>{al}</span>
                      </p>
                    ))}
                  </div>
                )}

                <div className="flex flex-wrap gap-2 pt-0.5">
                  <button
                    type="button"
                    onClick={() => onNavigateBrick(adr.sheetId)}
                    className="inline-flex min-h-[36px] items-center gap-1 rounded-xl border border-sky-400/50 bg-sky-500/20 px-3 py-1.5 text-[11px] font-bold text-sky-100 active:scale-95"
                  >
                    Ouvrir fiche Crise surrénalienne
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                  {adr.missingParamIds.map((pid) => {
                    const p = BIO_PARAMS_BY_ID.get(pid);
                    if (!p) return null;
                    return (
                      <button
                        key={pid}
                        type="button"
                        onClick={() => addParam(pid)}
                        className="inline-flex min-h-[36px] items-center gap-1 rounded-xl border border-fuchsia-400/45 bg-fuchsia-500/15 px-2.5 py-1.5 text-[11px] font-semibold text-fuchsia-100 active:scale-95"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        {p.symbol}
                      </button>
                    );
                  })}
                </div>
              </section>
            );
          })()}

          {/* Aide au raisonnement Thyroïde (TSH + T4L + T3L + CRP + contexte) */}
          {(() => {
            const th = analyzeThyroid(evaluated, {
              neckPainPostViral: thyroidNeckPain,
              onThyroidMeds: thyroidOnMeds,
            });
            if (!th) return null;
            const style =
              th.severity === 'high'
                ? 'border-amber-500/50 bg-amber-950/25 text-amber-100'
                : 'border-sky-500/45 bg-sky-950/25 text-sky-100';
            const sheetLabel =
              th.sheetId === 'sheet-thyroid-storm'
                ? 'Fiche Crise thyréotoxique'
                : th.sheetId === 'sheet-myxedema-coma'
                  ? 'Fiche Coma myxœdémateux'
                  : 'Fiche Crise surrénalienne';
            return (
              <section className={`rounded-2xl border p-4 text-xs space-y-2.5 ${style}`}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-bold">{th.headline}</p>
                  <span className="rounded-full bg-slate-950/70 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-slate-100">
                    {th.originBadge}
                  </span>
                </div>
                <p className="leading-relaxed opacity-95">{th.originLabel}</p>

                <div className="grid gap-1.5 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => setThyroidNeckPain((v) => !v)}
                    className={`flex min-h-[38px] w-full items-center justify-between rounded-xl border px-3 py-1.5 text-left text-[11px] font-semibold transition-colors ${
                      thyroidNeckPain
                        ? 'border-emerald-400 bg-emerald-500/20 text-emerald-100'
                        : 'border-slate-700 bg-slate-950/60 text-slate-300'
                    }`}
                  >
                    <span>Douleur cervicale / post-viral ?</span>
                    <span
                      className={`flex h-4 w-8 shrink-0 items-center rounded-full p-0.5 transition-colors ${
                        thyroidNeckPain ? 'bg-emerald-500' : 'bg-slate-700'
                      }`}
                    >
                      <span
                        className={`h-3 w-3 rounded-full bg-white shadow transition-transform ${
                          thyroidNeckPain ? 'translate-x-4' : 'translate-x-0'
                        }`}
                      />
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setThyroidOnMeds((v) => !v)}
                    className={`flex min-h-[38px] w-full items-center justify-between rounded-xl border px-3 py-1.5 text-left text-[11px] font-semibold transition-colors ${
                      thyroidOnMeds
                        ? 'border-emerald-400 bg-emerald-500/20 text-emerald-100'
                        : 'border-slate-700 bg-slate-950/60 text-slate-300'
                    }`}
                  >
                    <span>Sous L-T4 / Amiodarone / Lithium ?</span>
                    <span
                      className={`flex h-4 w-8 shrink-0 items-center rounded-full p-0.5 transition-colors ${
                        thyroidOnMeds ? 'bg-emerald-500' : 'bg-slate-700'
                      }`}
                    >
                      <span
                        className={`h-3 w-3 rounded-full bg-white shadow transition-transform ${
                          thyroidOnMeds ? 'translate-x-4' : 'translate-x-0'
                        }`}
                      />
                    </span>
                  </button>
                </div>

                {th.arguments.length > 0 && (
                  <ul className="list-disc space-y-1 pl-4 text-slate-100/95">
                    {th.arguments.map((arg, idx) => (
                      <li key={idx}>{arg}</li>
                    ))}
                  </ul>
                )}

                {th.alerts.length > 0 && (
                  <div className="space-y-1 rounded-xl border border-amber-400/40 bg-amber-950/35 p-2.5 text-amber-100">
                    {th.alerts.map((al, idx) => (
                      <p key={idx} className="flex items-start gap-1.5 leading-snug">
                        <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-300" />
                        <span>{al}</span>
                      </p>
                    ))}
                  </div>
                )}

                <div className="flex flex-wrap gap-2 pt-0.5">
                  {th.sheetId && (
                    <button
                      type="button"
                      onClick={() => onNavigateBrick(th.sheetId!)}
                      className="inline-flex min-h-[36px] items-center gap-1 rounded-xl border border-sky-400/50 bg-sky-500/20 px-3 py-1.5 text-[11px] font-bold text-sky-100 active:scale-95"
                    >
                      {sheetLabel}
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  )}
                  {th.missingParamIds.map((pid) => {
                    const p = BIO_PARAMS_BY_ID.get(pid);
                    if (!p) return null;
                    return (
                      <button
                        key={pid}
                        type="button"
                        onClick={() => addParam(pid)}
                        className="inline-flex min-h-[36px] items-center gap-1 rounded-xl border border-fuchsia-400/45 bg-fuchsia-500/15 px-2.5 py-1.5 text-[11px] font-semibold text-fuchsia-100 active:scale-95"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        {p.symbol}
                      </button>
                    );
                  })}
                </div>
              </section>
            );
          })()}

          {/* Aide au raisonnement Hyperéosinophilie (ICOG-EO 2023 / CEREO) */}
          {(() => {
            const eo = analyzeEosinophilia(evaluated, {
              tropicalTravelHistory: eosTropicalTravel,
            });
            if (!eo) return null;
            const style =
              eo.severity === 'critical'
                ? 'border-rose-500/55 bg-rose-950/30 text-rose-100'
                : eo.severity === 'high'
                  ? 'border-orange-500/50 bg-orange-950/25 text-orange-100'
                  : 'border-sky-500/45 bg-sky-950/25 text-sky-100';
            return (
              <section className={`rounded-2xl border p-4 text-xs space-y-2.5 ${style}`}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-bold">{eo.headline}</p>
                  <span className="rounded-full bg-slate-950/70 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-slate-100">
                    {eo.originBadge}
                  </span>
                </div>
                <p className="leading-relaxed opacity-95">{eo.originLabel}</p>

                <button
                  type="button"
                  onClick={() => setEosTropicalTravel((v) => !v)}
                  className={`flex min-h-[38px] w-full items-center justify-between rounded-xl border px-3 py-1.5 text-left text-[11px] font-semibold transition-colors ${
                    eosTropicalTravel
                      ? 'border-rose-400 bg-rose-500/25 text-rose-100'
                      : 'border-slate-700 bg-slate-950/60 text-slate-300'
                  }`}
                >
                  <span>Séjour tropical / Outre-mer (même ancien) ?</span>
                  <span
                    className={`flex h-4 w-8 shrink-0 items-center rounded-full p-0.5 transition-colors ${
                      eosTropicalTravel ? 'bg-rose-500' : 'bg-slate-700'
                    }`}
                  >
                    <span
                      className={`h-3 w-3 rounded-full bg-white shadow transition-transform ${
                        eosTropicalTravel ? 'translate-x-4' : 'translate-x-0'
                      }`}
                    />
                  </span>
                </button>

                {eo.arguments.length > 0 && (
                  <ul className="list-disc space-y-1 pl-4 text-slate-100/95">
                    {eo.arguments.map((arg, idx) => (
                      <li key={idx}>{arg}</li>
                    ))}
                  </ul>
                )}

                {eo.alerts.length > 0 && (
                  <div className="space-y-1 rounded-xl border border-amber-400/40 bg-amber-950/35 p-2.5 text-amber-100">
                    {eo.alerts.map((al, idx) => (
                      <p key={idx} className="flex items-start gap-1.5 leading-snug">
                        <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-300" />
                        <span>{al}</span>
                      </p>
                    ))}
                  </div>
                )}

                <div className="flex flex-wrap gap-2 pt-0.5">
                  <button
                    type="button"
                    onClick={() => onNavigateBrick(eo.sheetId)}
                    className="inline-flex min-h-[36px] items-center gap-1 rounded-xl border border-sky-400/50 bg-sky-500/20 px-3 py-1.5 text-[11px] font-bold text-sky-100 active:scale-95"
                  >
                    Ouvrir fiche Hyperéosinophilie
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                  {eo.missingParamIds.map((pid) => {
                    const p = BIO_PARAMS_BY_ID.get(pid);
                    if (!p) return null;
                    return (
                      <button
                        key={pid}
                        type="button"
                        onClick={() => addParam(pid)}
                        className="inline-flex min-h-[36px] items-center gap-1 rounded-xl border border-fuchsia-400/45 bg-fuchsia-500/15 px-2.5 py-1.5 text-[11px] font-semibold text-fuchsia-100 active:scale-95"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        {p.symbol}
                      </button>
                    );
                  })}
                </div>
              </section>
            );
          })()}

          {/* Aide au raisonnement β-hCG (Grossesse / GEU / Môle & Tumeurs germinales testiculaires) */}
          {(() => {
            const bh = analyzeBhcg(evaluated, {
              isMaleOrNonPregnant: bhcgMaleContext,
              pelvicPainOrBleeding: bhcgPelvicAlert,
            });
            if (!bh) return null;
            const style =
              bh.severity === 'critical'
                ? 'border-rose-500/55 bg-rose-950/30 text-rose-100'
                : bh.severity === 'high'
                  ? 'border-orange-500/50 bg-orange-950/25 text-orange-100'
                  : 'border-sky-500/45 bg-sky-950/25 text-sky-100';
            return (
              <section className={`rounded-2xl border p-4 text-xs space-y-2.5 ${style}`}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-bold">{bh.headline}</p>
                  <span className="rounded-full bg-slate-950/70 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-slate-100">
                    {bh.originBadge}
                  </span>
                </div>
                <p className="leading-relaxed opacity-95">{bh.originLabel}</p>

                <div className="grid gap-2 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => {
                      setBhcgMaleContext((v) => {
                        const next = !v;
                        if (next) setBhcgPelvicAlert(false);
                        return next;
                      });
                    }}
                    className={`flex min-h-[38px] w-full items-center justify-between rounded-xl border px-3 py-1.5 text-left text-[11px] font-semibold transition-colors ${
                      bhcgMaleContext
                        ? 'border-rose-400 bg-rose-500/25 text-rose-100'
                        : 'border-slate-700 bg-slate-950/60 text-slate-300'
                    }`}
                  >
                    <span>Homme / hors grossesse ?</span>
                    <span
                      className={`flex h-4 w-8 shrink-0 items-center rounded-full p-0.5 transition-colors ${
                        bhcgMaleContext ? 'bg-rose-500' : 'bg-slate-700'
                      }`}
                    >
                      <span
                        className={`h-3 w-3 rounded-full bg-white shadow transition-transform ${
                          bhcgMaleContext ? 'translate-x-4' : 'translate-x-0'
                        }`}
                      />
                    </span>
                  </button>

                  {!bhcgMaleContext && (
                    <button
                      type="button"
                      onClick={() => setBhcgPelvicAlert((v) => !v)}
                      className={`flex min-h-[38px] w-full items-center justify-between rounded-xl border px-3 py-1.5 text-left text-[11px] font-semibold transition-colors ${
                        bhcgPelvicAlert
                          ? 'border-rose-400 bg-rose-500/25 text-rose-100'
                          : 'border-slate-700 bg-slate-950/60 text-slate-300'
                      }`}
                    >
                      <span>Douleur pelvienne / métrorragies ?</span>
                      <span
                        className={`flex h-4 w-8 shrink-0 items-center rounded-full p-0.5 transition-colors ${
                          bhcgPelvicAlert ? 'bg-rose-500' : 'bg-slate-700'
                        }`}
                      >
                        <span
                          className={`h-3 w-3 rounded-full bg-white shadow transition-transform ${
                            bhcgPelvicAlert ? 'translate-x-4' : 'translate-x-0'
                          }`}
                        />
                      </span>
                    </button>
                  )}
                </div>

                {bh.estimatedGestation && (
                  <div className="rounded-xl border border-indigo-400/40 bg-indigo-950/35 p-3 space-y-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-[11px] font-bold uppercase tracking-wide text-indigo-200">
                        Datation indicative par β-hCG
                      </p>
                      <span className="rounded-full bg-indigo-500/25 px-2.5 py-0.5 text-[11px] font-bold text-indigo-100 tabular-nums">
                        {bh.estimatedGestation.saRange} · {bh.estimatedGestation.sgRange}
                      </span>
                    </div>
                    <p className="leading-snug text-indigo-100/95">
                      {bh.estimatedGestation.milestoneNote}
                    </p>
                    <p className="text-[10px] leading-snug text-indigo-200/80">
                      Estimation purement indicative (forte variabilité inter-individuelle) : seule la
                      longueur cranio-caudale (LCC) à l’échographie T1 (11–13+6 SA) date officiellement
                      la grossesse.
                    </p>
                  </div>
                )}

                {bh.arguments.length > 0 && (
                  <ul className="list-disc space-y-1 pl-4 text-slate-100/95">
                    {bh.arguments.map((arg, idx) => (
                      <li key={idx}>{arg}</li>
                    ))}
                  </ul>
                )}

                {bh.alerts.length > 0 && (
                  <div className="space-y-1 rounded-xl border border-amber-400/40 bg-amber-950/35 p-2.5 text-amber-100">
                    {bh.alerts.map((al, idx) => (
                      <p key={idx} className="flex items-start gap-1.5 leading-snug">
                        <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-300" />
                        <span>{al}</span>
                      </p>
                    ))}
                  </div>
                )}

                <div className="flex flex-wrap gap-2 pt-0.5">
                  {bh.sheetId && (
                    <button
                      type="button"
                      onClick={() => onNavigateBrick(bh.sheetId!)}
                      className="inline-flex min-h-[36px] items-center gap-1 rounded-xl border border-sky-400/50 bg-sky-500/20 px-3 py-1.5 text-[11px] font-bold text-sky-100 active:scale-95"
                    >
                      {bh.sheetId === 'sheet-pregnancy-follow-up'
                        ? 'Ouvrir fiche Suivi de grossesse & Allaitement'
                        : 'Ouvrir fiche Obstétrique critique'}
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  )}
                  {bh.missingParamIds.map((pid) => {
                    const p = BIO_PARAMS_BY_ID.get(pid);
                    if (!p) return null;
                    return (
                      <button
                        key={pid}
                        type="button"
                        onClick={() => addParam(pid)}
                        className="inline-flex min-h-[36px] items-center gap-1 rounded-xl border border-fuchsia-400/45 bg-fuchsia-500/15 px-2.5 py-1.5 text-[11px] font-semibold text-fuchsia-100 active:scale-95"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        {p.symbol}
                      </button>
                    );
                  })}
                </div>
              </section>
            );
          })()}

          {/* Aide contextuelle CRP + GB (Leucocytes) + PNN (paliers probabilistes + accès 7 foyers) & PCT (toggle ATB en cours) */}
          {(() => {
            const crpEval = evaluated.find((e) => e.param.id === 'bio-crp');
            const wbcEval = evaluated.find((e) => e.param.id === 'bio-wbc');
            const pnnEval = evaluated.find((e) => e.param.id === 'bio-pnn');
            const pctEval = evaluated.find((e) => e.param.id === 'bio-pct');
            const hasWbcSelected = selectedParamIds.includes('bio-wbc');
            const hasPnnSelected = selectedParamIds.includes('bio-pnn');
            const hasPctSelected = selectedParamIds.includes('bio-pct');
            const crpVal = crpEval?.canonicalValue;
            const wbcVal = wbcEval?.canonicalValue;
            const pnnVal = pnnEval?.canonicalValue;
            const pctVal = pctEval?.canonicalValue;

            if (
              crpVal === undefined &&
              wbcVal === undefined &&
              pnnVal === undefined &&
              !hasPctSelected
            ) {
              return null;
            }

            let pnnAlert: { title: string; text: string; style: string } | null = null;
            if (pnnVal !== undefined) {
              if (pnnVal < 0.5) {
                pnnAlert = {
                  title: `ALERTE AGRANULOCYTOSE / NEUTROPÉNIE FÉBRILE (PNN ${pnnVal.toFixed(2)} G/L < 0,5)`,
                  text: 'Si fièvre ≥ 38,3 °C (ou ≥ 38,0 °C pendant 1 h) : urgence absolue → hémocultures + antibiothérapie large spectre anti-Pseudomonas < 1 h ! Penser chimiothérapie, ATS (carbimazole/PTU), clozapine, métamizole.',
                  style: 'border-rose-500/70 bg-rose-950/50 text-rose-100',
                };
              } else if (pnnVal < 1.5) {
                pnnAlert = {
                  title: `Neutropénie modérée (PNN ${pnnVal.toFixed(2)} G/L)`,
                  text: 'Évoquer virose, sepsis sévère, carence B12/folates, hypersplénisme ou origine ethnique bénigne (Duffy-négatif). Surveiller la clinique et la fièvre.',
                  style: 'border-amber-500/50 bg-amber-950/35 text-amber-100',
                };
              } else if (pnnVal > 7) {
                pnnAlert = {
                  title: `Polynucléose neutrophile (PNN ${pnnVal.toFixed(1)} G/L > 7)`,
                  text: 'Renforce fortement l’orientation bactérienne aiguë (coupler à la CRP et aux 7 foyers). Penser aussi au piège corticoïdes (démarginalisation rapide), stress aigu, douleur, tabac ou LMC si myélémie.',
                  style: 'border-amber-400/50 bg-amber-950/35 text-amber-100',
                };
              }
            }

            let crpTier: { label: string; style: string; text: string } | null = null;
            if (crpVal !== undefined) {
              if (crpVal < 10) {
                crpTier = {
                  label: 'Normale / subnormale (< 10 mg/L)',
                  style: 'border-emerald-500/40 bg-emerald-950/25 text-emerald-100',
                  text: 'N’exclut JAMAIS une infection bactérienne précoce (< 6–12 h), un sepsis fulminant ni une poussée lupique pure.',
                };
              } else if (crpVal < 50) {
                crpTier = {
                  label: 'Élévation modérée (10–50 mg/L · zone grise)',
                  style: 'border-sky-500/40 bg-sky-950/25 text-sky-100',
                  text: 'Souvent en faveur d’une cause virale, d’une infection localisée débutante, d’une inflammation chronique ou d’une TVP/EP — sans exclure un bactérien précoce.',
                };
              } else if (crpVal < 100) {
                crpTier = {
                  label: 'Élévation franche (50–100 mg/L)',
                  style: 'border-amber-500/45 bg-amber-950/25 text-amber-100',
                  text: 'Oriente davantage vers une infection bactérienne ou une poussée inflammatoire significative. Vérifier la clinique et les 7 foyers.',
                };
              } else {
                crpTier = {
                  label:
                    crpVal >= 200
                      ? 'Très élevée (≥ 200 mg/L · alerte foyer profond)'
                      : 'Élevée (100–199 mg/L)',
                  style: 'border-rose-500/50 bg-rose-950/30 text-rose-100',
                  text: 'Forte orientation vers une infection bactérienne profonde/invasive (pneumopathie, PNA, angiocholite, abcès, endocardite, méningite) ou inflammation/nécrose majeure (Horton, pancréatite). Exception : grippe/COVID/adénovirus sévères.',
                };
              }
            }

            let crossCrpWbc: { title: string; text: string; style: string } | null = null;
            if (crpVal !== undefined && wbcVal !== undefined) {
              if (wbcVal < 4) {
                crossCrpWbc = {
                  title: `Alerte gravité — Leucopénie (${wbcVal.toFixed(1)} G/L < 4)`,
                  text: 'Dans un contexte inflammatoire/fébrile, une leucopénie est un signe de gravité (sepsis sévère, aplasie fébrile, infection virale sévère) — ne JAMAIS être rassuré ! Vérifier les PNN (< 0,5 G/L = agranulocytose fébrile → ATB large spectre immédiate).',
                  style: 'border-rose-500/60 bg-rose-950/45 text-rose-100',
                };
              } else if (wbcVal > 10 && crpVal >= 10) {
                crossCrpWbc = {
                  title: `Syndrome inflammatoire biologique confirmé (CRP ↑ + GB ${wbcVal.toFixed(1)} G/L)`,
                  text: 'Renforce l’orientation bactérienne / inflammatoire aiguë (vérifier la formule PNN vs lymphocytes et le piège corticoïdes).',
                  style: 'border-amber-400/50 bg-amber-950/35 text-amber-100',
                };
              } else if (wbcVal > 10 && crpVal < 10) {
                crossCrpWbc = {
                  title: `Hyperleucocytose isolée à CRP basse (GB ${wbcVal.toFixed(1)} G/L)`,
                  text: 'Évoquer corticothérapie (démarginalisation), stress aigu/douleur, infection très précoce (< 6–12 h avant montée de CRP) ou hémopathie.',
                  style: 'border-sky-400/45 bg-sky-950/35 text-sky-100',
                };
              } else if (wbcVal >= 4 && wbcVal <= 10 && crpVal >= 50) {
                crossCrpWbc = {
                  title: `CRP élevée à GB normaux (${wbcVal.toFixed(1)} G/L)`,
                  text: 'N’exclut JAMAIS une infection bactérienne (sujet âgé, immunodéprimé, foyer profond).',
                  style: 'border-slate-500/45 bg-slate-900/60 text-slate-100',
                };
              }
            }

            let wbcSoloCard: { title: string; text: string; style: string } | null = null;
            if (crpVal === undefined && wbcVal !== undefined) {
              if (wbcVal < 4) {
                wbcSoloCard = {
                  title: `GB (Leucocytes) — Leucopénie (${wbcVal.toFixed(1)} G/L < 4 · alerte gravité)`,
                  text: 'Signe de gravité potentiel : sepsis sévère (SIRS), aplasie / neutropénie fébrile (PNN < 0,5 G/L → ATB large spectre immédiate), agranulocytose médicamenteuse (ATS, chimio) ou virose.',
                  style: 'border-rose-500/55 bg-rose-950/35 text-rose-100',
                };
              } else if (wbcVal > 10) {
                wbcSoloCard = {
                  title: `GB (Leucocytes) — Hyperleucocytose (${wbcVal.toFixed(1)} G/L > 10)`,
                  text: 'Évoquer infection bactérienne à PNN (coupler à la CRP et aux 7 foyers), corticothérapie, stress aigu / douleur ou hémopathie (frottis si > 30–50 G/L).',
                  style: 'border-amber-500/45 bg-amber-950/25 text-amber-100',
                };
              } else {
                wbcSoloCard = {
                  title: `GB (Leucocytes) — Normaux (${wbcVal.toFixed(1)} G/L)`,
                  text: 'N’exclut jamais une infection bactérienne ou un sepsis (sujet âgé, immunodéprimé, foyer précoce). Ajouter la CRP pour compléter.',
                  style: 'border-emerald-500/40 bg-emerald-950/25 text-emerald-100',
                };
              }
            }

            let pctMessage: string | null = null;
            if (hasPctSelected && pctVal !== undefined) {
              if (onAntibiotics) {
                if (pctVal < 0.25) {
                  pctMessage = 'Sous ATB : PCT < 0,25 ng/mL → argument très fort pour ARRÊTER l’antibiothérapie si patient stabilisé (hors endocardite, ostéo-articulaire, abcès non drainé).';
                } else if (pctVal < 0.5) {
                  pctMessage = 'Sous ATB : PCT 0,25–0,5 ng/mL → désescalade/arrêt à discuter en réa si clinique améliorée (ou baisse ≥ 80 % du pic — PRORATA / SAPS / SSC 2021).';
                } else {
                  pctMessage = 'Sous ATB : PCT ≥ 0,5 ng/mL → poursuivre / réévaluer l’efficacité ATB et le contrôle du foyer (suivre la cinétique : baisse ≥ 80 % du pic rassure).';
                }
              } else {
                if (pctVal < 0.25) {
                  pctMessage = 'Hors ATB : PCT < 0,25 ng/mL → origine bactérienne systémique peu probable hors gravité (ne jamais retarder une ATB en cas de choc/sepsis !).';
                } else if (pctVal < 0.5) {
                  pctMessage = 'Hors ATB : PCT 0,25–0,5 ng/mL → zone grise (surveillance clinique ± contrôle cinétique si doute).';
                } else if (pctVal < 2) {
                  pctMessage = 'Hors ATB : PCT 0,5–2 ng/mL → en faveur d’une infection bactérienne probable (confronter aux 7 foyers et à la gravité).';
                } else {
                  pctMessage = 'Hors ATB : PCT ≥ 2 ng/mL → forte probabilité d’infection bactérienne invasive / sepsis (prélèvements + ATB sans délai si instable).';
                }
              }
            }

            return (
              <section className="space-y-2.5">
                {pnnAlert && (
                  <div className={`rounded-2xl border p-3.5 text-xs ${pnnAlert.style}`}>
                    <p className="flex items-center gap-1.5 font-bold">
                      {pnnVal !== undefined && pnnVal < 0.5 && (
                        <AlertTriangle className="h-4 w-4 shrink-0 text-rose-300" />
                      )}
                      {pnnAlert.title}
                    </p>
                    <p className="mt-1 leading-relaxed opacity-95">{pnnAlert.text}</p>
                  </div>
                )}

                {crpTier && (
                  <div className={`rounded-2xl border p-3.5 text-xs ${crpTier.style}`}>
                    <p className="font-bold">CRP — {crpTier.label}</p>
                    <p className="mt-1 leading-relaxed opacity-95">{crpTier.text}</p>
                    {crossCrpWbc && (
                      <div className={`mt-2.5 rounded-xl border p-2.5 ${crossCrpWbc.style}`}>
                        <p className="font-bold">{crossCrpWbc.title}</p>
                        <p className="mt-0.5 leading-relaxed opacity-95">{crossCrpWbc.text}</p>
                      </div>
                    )}
                    <div className="mt-2.5 flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => onNavigateBrick('sheet-inflammatory-syndrome')}
                        className="inline-flex min-h-[36px] items-center gap-1 rounded-xl border border-sky-400/50 bg-sky-500/20 px-3 py-1.5 text-[11px] font-bold text-sky-100 active:scale-95"
                      >
                        Explorer les 7 foyers (SIB sans porte d’entrée)
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                      {!hasWbcSelected && (
                        <button
                          type="button"
                          onClick={() => addParam('bio-wbc')}
                          className="inline-flex min-h-[36px] items-center gap-1 rounded-xl border border-slate-600 bg-slate-900/80 px-3 py-1.5 text-[11px] font-semibold text-slate-200 active:scale-95"
                        >
                          <Plus className="h-3.5 w-3.5" />
                          GB (Leuco)
                        </button>
                      )}
                      {!hasPnnSelected && (
                        <button
                          type="button"
                          onClick={() => addParam('bio-pnn')}
                          className="inline-flex min-h-[36px] items-center gap-1 rounded-xl border border-slate-600 bg-slate-900/80 px-3 py-1.5 text-[11px] font-semibold text-slate-200 active:scale-95"
                        >
                          <Plus className="h-3.5 w-3.5" />
                          PNN
                        </button>
                      )}
                      {!hasPctSelected && (
                        <button
                          type="button"
                          onClick={() => addParam('bio-pct')}
                          className="inline-flex min-h-[36px] items-center gap-1 rounded-xl border border-slate-600 bg-slate-900/80 px-3 py-1.5 text-[11px] font-semibold text-slate-200 active:scale-95"
                        >
                          <Plus className="h-3.5 w-3.5" />
                          Ajouter PCT
                        </button>
                      )}
                    </div>
                  </div>
                )}

                {wbcSoloCard && (
                  <div className={`rounded-2xl border p-3.5 text-xs ${wbcSoloCard.style}`}>
                    <p className="font-bold">{wbcSoloCard.title}</p>
                    <p className="mt-1 leading-relaxed opacity-95">{wbcSoloCard.text}</p>
                    <div className="mt-2.5 flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => onNavigateBrick('sheet-inflammatory-syndrome')}
                        className="inline-flex min-h-[36px] items-center gap-1 rounded-xl border border-sky-400/50 bg-sky-500/20 px-3 py-1.5 text-[11px] font-bold text-sky-100 active:scale-95"
                      >
                        Explorer les 7 foyers (SIB sans porte d’entrée)
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                      {!hasPnnSelected && (
                        <button
                          type="button"
                          onClick={() => addParam('bio-pnn')}
                          className="inline-flex min-h-[36px] items-center gap-1 rounded-xl border border-slate-600 bg-slate-900/80 px-3 py-1.5 text-[11px] font-semibold text-slate-200 active:scale-95"
                        >
                          <Plus className="h-3.5 w-3.5" />
                          PNN
                        </button>
                      )}
                      {!selectedParamIds.includes('bio-crp') && (
                        <button
                          type="button"
                          onClick={() => addParam('bio-crp')}
                          className="inline-flex min-h-[36px] items-center gap-1 rounded-xl border border-slate-600 bg-slate-900/80 px-3 py-1.5 text-[11px] font-semibold text-slate-200 active:scale-95"
                        >
                          <Plus className="h-3.5 w-3.5" />
                          Ajouter CRP
                        </button>
                      )}
                    </div>
                  </div>
                )}

                {hasPctSelected && (
                  <div className="rounded-2xl border border-indigo-500/40 bg-indigo-950/25 p-3.5 text-xs text-indigo-100">
                    <button
                      type="button"
                      onClick={() => setOnAntibiotics((v) => !v)}
                      className={`flex min-h-[42px] w-full items-center justify-between rounded-xl border px-3 py-2 text-left text-xs font-semibold transition-colors ${
                        onAntibiotics
                          ? 'border-emerald-400 bg-emerald-500/20 text-emerald-100'
                          : 'border-slate-700 bg-slate-950/60 text-slate-300'
                      }`}
                    >
                      <span>PCT — Patient déjà sous antibiothérapie ?</span>
                      <span
                        className={`flex h-5 w-9 items-center rounded-full p-0.5 transition-colors ${
                          onAntibiotics ? 'bg-emerald-500' : 'bg-slate-700'
                        }`}
                      >
                        <span
                          className={`h-4 w-4 rounded-full bg-white shadow transition-transform ${
                            onAntibiotics ? 'translate-x-4' : 'translate-x-0'
                          }`}
                        />
                      </span>
                    </button>
                    {pctMessage ? (
                      <p className="mt-2 leading-relaxed">{pctMessage}</p>
                    ) : (
                      <p className="mt-2 text-indigo-200/80">
                        Saisis la valeur de PCT (ng/L ou µg/L = ng/mL) pour obtenir l’aide à{' '}
                        {onAntibiotics ? 'la désescalade/arrêt ATB' : 'l’initiation hors gravité'}.
                      </p>
                    )}
                  </div>
                )}
              </section>
            );
          })()}

          {/* Alerte automatique d'accumulation rénale des marqueurs cardiaques */}
          {(() => {
            const creatEval = evaluated.find((e) => e.param.id === 'bio-creatinine');
            const hasCardiacMarker = evaluated.some(
              (e) => e.param.id === 'bio-troponin' || e.param.id === 'bio-ntprobnp',
            );
            if (creatEval?.direction !== 'high' || !hasCardiacMarker) return null;
            return (
              <div className="rounded-2xl border border-amber-500/50 bg-amber-950/30 p-3.5 text-xs text-amber-100">
                <p className="flex items-center gap-1.5 font-bold text-amber-200">
                  <AlertTriangle className="h-4 w-4 shrink-0" />
                  Insuffisance rénale associée : accumulation possible de Troponine hs / NT-proBNP
                </p>
                <p className="mt-1 leading-relaxed text-amber-100/90">
                  Une élévation de la créatinine peut expliquer un niveau basal élevé par baisse de
                  clairance rénale — <span className="font-bold">sans jamais exclure</span> un SCA ni
                  une insuffisance cardiaque aiguë ! S’appuyer sur le{' '}
                  <span className="font-bold">delta cinétique (H0/H1/H2/H3)</span>, l’ECG et la clinique.
                </p>
              </div>
            );
          })()}

          {/* Calculateurs suggérés avec valeurs déjà pré-remplies (remontés juste sous la saisie pour visibilité immédiate) */}
          {toolSuggestions.length > 0 && (
            <section className="space-y-2 rounded-2xl border border-violet-500/35 bg-violet-950/20 p-3.5">
              <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-violet-200">
                <Calculator className="h-4 w-4 text-violet-300" />
                Calculateurs suggérés (valeurs déjà pré-remplies)
              </h3>
              <div className="flex flex-wrap gap-2">
                {toolSuggestions.map((sug) => (
                  <button
                    key={sug.toolId}
                    type="button"
                    onClick={() =>
                      onInvokeTool(sug.toolId, {
                        values: sug.prefillValues,
                        units: sug.prefillUnits,
                      })
                    }
                    className="inline-flex min-h-[40px] flex-col items-start rounded-xl border border-violet-400/50 bg-violet-500/15 px-3 py-1.5 text-left active:scale-95"
                  >
                    <span className="text-xs font-bold text-violet-100">{sug.label}</span>
                    <span className="text-[10px] text-violet-300">{sug.reason}</span>
                  </button>
                ))}
              </div>
            </section>
          )}

          {/* 1. Ratios débloqués automatiquement */}
          {unlockedRatios.length > 0 && (
            <section className="space-y-2.5">
              <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-amber-300">
                <Sparkles className="h-4 w-4" />
                Ratios débloqués ({unlockedRatios.length})
              </h3>
              {unlockedRatios.map(({ ratio, outcome }) => {
                const isFenaBlocked = ratio.id === 'ratio-fena' && onDiuretics;
                return (
                  <div
                    key={ratio.id}
                    className={`rounded-2xl border p-4 ${
                      isFenaBlocked
                        ? 'border-rose-500/70 bg-rose-950/35'
                        : outcome.status === 'ok'
                          ? `${SEVERITY_STYLES[outcome.severity].border} ${SEVERITY_STYLES[outcome.severity].bg}`
                          : 'border-amber-500/40 bg-amber-950/20'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h4 className="text-sm font-bold text-slate-100">{ratio.title}</h4>
                        <p className="mt-0.5 text-xs text-slate-300">{ratio.clinicalPurpose}</p>
                      </div>
                      {!isFenaBlocked && outcome.status === 'ok' && (
                        <span
                          className={`shrink-0 text-2xl font-bold tabular-nums ${SEVERITY_STYLES[outcome.severity].value}`}
                        >
                          {outcome.value}
                        </span>
                      )}
                    </div>

                    {ratio.id === 'ratio-fena' && (
                      <button
                        type="button"
                        onClick={() => setOnDiuretics((v) => !v)}
                        className={`mt-3 flex min-h-[42px] w-full items-center justify-between rounded-xl border px-3 py-2 text-left text-xs font-semibold transition-colors ${
                          onDiuretics
                            ? 'border-rose-400 bg-rose-500/25 text-rose-100'
                            : 'border-slate-700 bg-slate-950/60 text-slate-300'
                        }`}
                      >
                        <span>Patient sous diurétiques ?</span>
                        <span
                          className={`flex h-5 w-9 items-center rounded-full p-0.5 transition-colors ${
                            onDiuretics ? 'bg-rose-500' : 'bg-slate-700'
                          }`}
                        >
                          <span
                            className={`h-4 w-4 rounded-full bg-white shadow transition-transform ${
                              onDiuretics ? 'translate-x-4' : 'translate-x-0'
                            }`}
                          />
                        </span>
                      </button>
                    )}

                    {isFenaBlocked ? (
                      <div className="mt-2.5 space-y-2.5 rounded-xl border border-rose-500/50 bg-rose-950/50 p-3 text-xs text-rose-100">
                        <p className="flex items-center gap-1.5 font-bold text-rose-200">
                          <AlertTriangle className="h-4 w-4 shrink-0" />
                          FENa ININTERPRÉTABLE sous diurétiques — utilisez la FEurée
                        </p>
                        <p className="leading-relaxed">
                          Les diurétiques de l’anse et thiazidiques forcent la natriurèse et
                          élèvent artificiellement la FENa (&gt; 2 %) malgré une hypovolémie vraie.
                        </p>
                        <button
                          type="button"
                          onClick={() =>
                            setSelectedParamIds((prev) => {
                              const next = new Set(prev);
                              next.add('bio-u-urea');
                              next.add('bio-urea');
                              next.add('bio-creatinine');
                              next.add('bio-u-creat');
                              return Array.from(next);
                            })
                          }
                          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-amber-400 px-3 py-1.5 text-xs font-bold text-slate-950 active:scale-95"
                        >
                          <Plus className="h-3.5 w-3.5" />
                          Ajouter Urée U & Urée sang pour calculer la FEurée
                        </button>
                      </div>
                    ) : (
                      <>
                        {outcome.status === 'incomplete' && (
                          <p className="mt-2.5 rounded-xl bg-slate-950/60 p-2.5 text-xs text-amber-200">
                            Saisis les valeurs ci-dessus ({outcome.missingLabels.join(' et ')}) pour obtenir le calcul instantané.
                          </p>
                        )}

                        {outcome.status === 'invalid' && (
                          <p className="mt-2.5 rounded-xl bg-rose-950/60 p-2.5 text-xs text-rose-200">
                            {outcome.reason}
                          </p>
                        )}

                        {outcome.status === 'ok' && (
                          <div className="mt-2.5 space-y-1.5">
                            <p className="text-xs font-semibold text-slate-100">
                              {outcome.headline}
                            </p>
                            <p className="text-xs leading-relaxed text-slate-300">
                              {outcome.interpretation}
                            </p>
                            <p className="font-mono text-[11px] text-slate-400">
                              {outcome.formulaText}
                            </p>
                            {outcome.suggestedToolIds && outcome.suggestedToolIds.length > 0 && (
                              <div className="pt-1 flex flex-wrap gap-1.5">
                                {outcome.suggestedToolIds.map((tid) => (
                                  <button
                                    key={tid}
                                    type="button"
                                    onClick={() => onInvokeTool(tid)}
                                    className="inline-flex min-h-[32px] items-center gap-1 rounded-xl border border-violet-400/40 bg-violet-500/15 px-2.5 py-1 text-[11px] font-semibold text-violet-200 active:scale-95"
                                  >
                                    Ouvrir {tid === 'calc-feurea' ? 'FEurée' : tid}
                                    <ArrowRight className="h-3 w-3" />
                                  </button>
                                ))}
                              </div>
                            )}
                          </div>
                        )}
                      </>
                    )}
                  </div>
                );
              })}
            </section>
          )}

          {/* 2. Profils / Stigmates détectés */}
          {matchedProfiles.length > 0 && (
            <section className="space-y-2.5">
              <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-fuchsia-300">
                <FlaskConical className="h-4 w-4" />
                Profils / stigmates évoqués ({matchedProfiles.length})
              </h3>
              {matchedProfiles.map((match) => (
                <div
                  key={match.profile.id}
                  className="rounded-2xl border border-fuchsia-500/40 bg-fuchsia-950/20 p-4"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h4 className="text-sm font-bold text-slate-100">
                        {match.profile.title}
                      </h4>
                      <p className="mt-0.5 text-xs text-slate-300">
                        {match.profile.interpretationSummary}
                      </p>
                    </div>
                    <span className="shrink-0 rounded-full bg-fuchsia-500/20 px-2.5 py-1 text-xs font-bold text-fuchsia-200 tabular-nums">
                      {match.matchedCount}/{match.totalCount}
                    </span>
                  </div>

                  {match.directionConcordance !== 'unmeasured' && (
                    <p className="mt-2 text-xs font-semibold text-fuchsia-200">
                      Concordance des valeurs saisies :{' '}
                      {match.directionConcordance === 'concordant'
                        ? 'Concordante avec le profil'
                        : match.directionConcordance === 'partial'
                          ? 'Partielle'
                          : 'Discordante'}
                    </p>
                  )}

                  {match.missingParamIds.length > 0 && (
                    <div className="mt-3">
                      <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                        Manquant pour compléter ce profil (tap pour ajouter) :
                      </p>
                      <div className="mt-1.5 flex flex-wrap gap-1.5">
                        {match.missingParamIds.map((pid) => {
                          const p = BIO_PARAMS_BY_ID.get(pid);
                          if (!p) return null;
                          return (
                            <button
                              key={pid}
                              type="button"
                              onClick={() => addParam(pid)}
                              className="inline-flex min-h-[34px] items-center gap-1 rounded-xl border border-fuchsia-400/40 bg-fuchsia-500/15 px-2.5 py-1 text-xs font-semibold text-fuchsia-100 active:scale-95"
                            >
                              <Plus className="h-3.5 w-3.5" />
                              {p.symbol}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  <div className="mt-3 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setActiveProfileId(match.profile.id);
                        setMode('b-to-a');
                      }}
                      className="inline-flex min-h-[36px] items-center gap-1 rounded-xl border border-slate-700 bg-slate-900/80 px-3 py-1.5 text-xs font-semibold text-slate-200"
                    >
                      Voir le « pourquoi » de chaque paramètre
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                    {match.profile.linkedSheetId && (
                      <button
                        type="button"
                        onClick={() => onNavigateBrick(match.profile.linkedSheetId!)}
                        className="inline-flex min-h-[36px] items-center gap-1 rounded-xl border border-sky-500/40 bg-sky-500/15 px-3 py-1.5 text-xs font-semibold text-sky-200"
                      >
                        Ouvrir la fiche clinique liée
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </section>
          )}

          {/* 3. Interprétation isolée de chaque paramètre coché (anti-pâté : replié par défaut dès ≥ 2 paramètres) */}
          {evaluated.length > 0 ? (
            <section className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                  Analyse isolée par paramètre ({evaluated.length})
                </h3>
                {evaluated.length >= 2 && (
                  <button
                    type="button"
                    onClick={() => {
                      const allOpen = evaluated.every((e) => Boolean(expandedParamIds[e.param.id]));
                      const next: Record<string, boolean> = {};
                      for (const e of evaluated) {
                        next[e.param.id] = !allOpen;
                      }
                      setExpandedParamIds(next);
                    }}
                    className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 text-[11px] font-semibold text-sky-300 active:scale-95"
                  >
                    {evaluated.every((e) => Boolean(expandedParamIds[e.param.id]))
                      ? 'Tout replier'
                      : 'Tout déplier'}
                  </button>
                )}
              </div>
              {evaluated.map(({ param, direction }) => {
                const isExpanded =
                  evaluated.length === 1 || Boolean(expandedParamIds[param.id]);
                const summaryOneLine =
                  direction === 'high'
                    ? param.highSummary
                    : direction === 'low'
                      ? param.lowSummary
                      : param.subtitle;
                return (
                  <article
                    key={param.id}
                    className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/60"
                  >
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedParamIds((prev) => ({
                          ...prev,
                          [param.id]: !isExpanded,
                        }))
                      }
                      className="flex w-full items-center justify-between gap-3 p-3.5 text-left"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h4 className="text-sm font-bold text-slate-100">{param.title}</h4>
                          {direction !== 'unknown' && (
                            <span
                              className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                                direction === 'high'
                                  ? 'bg-orange-500/20 text-orange-300'
                                  : direction === 'low'
                                    ? 'bg-sky-500/20 text-sky-300'
                                    : 'bg-emerald-500/20 text-emerald-300'
                              }`}
                            >
                              {direction === 'high'
                                ? '↑ Haut'
                                : direction === 'low'
                                  ? '↓ Bas'
                                  : 'Normal'}
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 truncate text-xs text-slate-400">
                          {summaryOneLine}
                        </p>
                      </div>
                      {isExpanded ? (
                        <ChevronUp className="h-4 w-4 shrink-0 text-slate-400" />
                      ) : (
                        <ChevronDown className="h-4 w-4 shrink-0 text-slate-400" />
                      )}
                    </button>

                    {isExpanded && (
                      <div className="space-y-3 border-t border-slate-800 p-4">

                  {(direction === 'unknown' || direction === 'high') &&
                    param.highCauses.length > 0 && (
                      <div>
                        <p className="mb-1.5 text-xs font-bold uppercase tracking-wide text-orange-300">
                          Si élevé (↑)
                        </p>
                        <p className="mb-2 text-xs text-slate-300">{param.highSummary}</p>
                        <ZoomTree
                          nodes={param.highCauses}
                          populationMode={populationMode}
                          onNavigateBrick={onNavigateBrick}
                          onInvokeTool={onInvokeTool}
                        />
                      </div>
                    )}

                  {(direction === 'unknown' || direction === 'low') &&
                    param.lowCauses.length > 0 && (
                      <div>
                        <p className="mb-1.5 text-xs font-bold uppercase tracking-wide text-sky-300">
                          Si abaissé (↓)
                        </p>
                        <p className="mb-2 text-xs text-slate-300">{param.lowSummary}</p>
                        <ZoomTree
                          nodes={param.lowCauses}
                          populationMode={populationMode}
                          onNavigateBrick={onNavigateBrick}
                          onInvokeTool={onInvokeTool}
                        />
                      </div>
                    )}

                  {param.gravitySigns.length > 0 && (
                    <div className="rounded-xl border border-rose-500/35 bg-rose-950/20 p-3">
                      <p className="text-xs font-bold uppercase tracking-wide text-rose-300">
                        Signes de gravité à chercher
                      </p>
                      <ul className="mt-1.5 list-disc space-y-1 pl-4 text-xs text-rose-100">
                        {param.gravitySigns.map((s, i) => (
                          <li key={i}>{s}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {param.preAnalyticalTraps.length > 0 && (
                    <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3">
                      <p className="text-xs font-bold uppercase tracking-wide text-slate-300">
                        Pièges pré-analytiques & d’interprétation
                      </p>
                      <ul className="mt-1.5 list-disc space-y-1 pl-4 text-xs text-slate-400">
                        {param.preAnalyticalTraps.map((t, i) => (
                          <li key={i}>{t}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                      </div>
                    )}
                  </article>
                );
              })}
            </section>
          ) : (
            <div className="rounded-2xl border border-dashed border-slate-800 p-6 text-center">
              <p className="text-sm font-medium text-slate-300">
                Coche 1 ou plusieurs paramètres ci-dessus pour démarrer.
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Astuce : essaie « Urée + Créat » ou « LDH + Hapto + Bili » pour voir le déblocage automatique.
              </p>
            </div>
          )}
        </div>
      ) : (
        /* MODE B -> A : Partir d'un tableau / suspicion pour savoir quoi demander et pourquoi */
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {BIO_PROFILES.map((prof) => {
              const active = prof.id === activeProfileId;
              return (
                <button
                  key={prof.id}
                  type="button"
                  onClick={() => setActiveProfileId(prof.id)}
                  className={`min-h-[42px] rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors ${
                    active
                      ? 'border-fuchsia-400 bg-fuchsia-500/20 text-fuchsia-100'
                      : 'border-slate-800 bg-slate-900/70 text-slate-300'
                  }`}
                >
                  {prof.title}
                </button>
              );
            })}
          </div>

          {activeProfile && (
            <div className="space-y-4">
              <div className="rounded-2xl border border-fuchsia-500/40 bg-fuchsia-950/20 p-4">
                <h2 className="text-base font-bold text-slate-100">
                  {activeProfile.title}
                </h2>
                <p className="mt-1 text-xs text-fuchsia-200">
                  {activeProfile.clinicalQuestion}
                </p>
                <p className="mt-2 text-xs leading-relaxed text-slate-200">
                  {activeProfile.interpretationSummary}
                </p>

                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => loadProfileIntoCombinator(activeProfile.id)}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-fuchsia-500 px-3.5 py-2 text-xs font-bold text-slate-950 active:scale-95"
                  >
                    Charger ces paramètres en mode A → B
                    <ArrowRight className="h-4 w-4" />
                  </button>
                  {activeProfile.id === 'profile-cardiac-markers' && (
                    <button
                      type="button"
                      onClick={() => onInvokeTool('calc-troponin-esc')}
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-violet-400/50 bg-violet-500/20 px-3.5 py-2 text-xs font-semibold text-violet-100 active:scale-95"
                    >
                      <Calculator className="h-4 w-4 text-violet-300" />
                      Cinétique Troponine ESC 2023 (H0/H1/H2/H3)
                    </button>
                  )}
                  {activeProfile.linkedSheetId && (
                    <button
                      type="button"
                      onClick={() => onNavigateBrick(activeProfile.linkedSheetId!)}
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-sky-500/40 bg-sky-500/15 px-3.5 py-2 text-xs font-semibold text-sky-200"
                    >
                      Fiche clinique associée
                    </button>
                  )}
                </div>
              </div>

              <div className="space-y-2.5">
                <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                  Paramètres à demander — et pourquoi chacun compte
                </h3>
                {activeProfile.expectedParams.map((exp) => {
                  const p = BIO_PARAMS_BY_ID.get(exp.paramId);
                  if (!p) return null;
                  return (
                    <div
                      key={exp.paramId}
                      className="rounded-2xl border border-slate-800 bg-slate-900/75 p-3.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-bold text-slate-100">
                            {p.title}
                          </span>
                          {exp.essential && (
                            <span className="rounded-full bg-fuchsia-500/20 px-2 py-0.5 text-[10px] font-bold uppercase text-fuchsia-200">
                              Clé
                            </span>
                          )}
                        </div>
                        <span className="rounded-lg bg-slate-800 px-2 py-0.5 text-xs font-bold text-slate-200">
                          Attendu :{' '}
                          {exp.expectedDirection === 'high'
                            ? '↑ Haut'
                            : exp.expectedDirection === 'low'
                              ? '↓ Bas'
                              : 'Variable'}
                        </span>
                      </div>

                      {exp.thresholdHint && (
                        <p className="mt-1 text-xs font-medium text-sky-300">
                          Repère : {exp.thresholdHint}
                        </p>
                      )}
                      <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                        <span className="font-semibold text-slate-100">Pourquoi : </span>
                        {exp.why}
                      </p>
                    </div>
                  );
                })}
              </div>

              {activeProfile.pitfalls.length > 0 && (
                <div className="rounded-2xl border border-amber-500/35 bg-amber-950/20 p-4">
                  <p className="text-xs font-bold uppercase tracking-wide text-amber-300">
                    Pièges classiques
                  </p>
                  <ul className="mt-2 list-disc space-y-1.5 pl-4 text-xs text-amber-100">
                    {activeProfile.pitfalls.map((pit, i) => (
                      <li key={i}>{pit}</li>
                    ))}
                  </ul>
                </div>
              )}

              <SourceFooter
                sources={activeProfile.sources}
                lastVerifiedAt={activeProfile.lastVerifiedAt}
                isDemoPhase0={activeProfile.isDemoPhase0}
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
}
