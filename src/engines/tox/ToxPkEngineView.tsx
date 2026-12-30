import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Clock,
  Plus,
  RotateCcw,
  Search,
  Trash2,
} from 'lucide-react';
import { INTERP_TOX_PK } from '../../content/registry';
import { SourceFooter } from '../../ui/components/SourceFooter';
import {
  TOX_DRUG_GROUP_LABELS,
  TOX_DRUG_PRESETS,
  evaluateToxCohort,
  formatDurationH,
  type ToxDrugGroup,
  type ToxEntryInput,
} from './toxPkEngine';

interface ToxPkEngineViewProps {
  onInvokeTool: (toolId: string) => void;
  onNavigateBrick?: (id: string) => void;
}

interface EditableRow {
  id: string;
  presetId: string;
  customName: string;
  customTmaxRaw: string;
  customHalfLifeRaw: string;
  hoursRaw: string;
  isExtendedRelease: boolean;
  useTabletCalc: boolean;
  doseMgRaw: string;
  tabletCountRaw: string;
  tabletStrengthMgRaw: string;
}

const QUICK_HOURS = ['1', '2', '3', '4', '6', '12'];
const GROUP_ORDER: ToxDrugGroup[] = [
  'bzd',
  'antidepressant',
  'antipsychotic',
  'betablocker',
  'illicit',
  'other',
];

function parseDecimal(raw: string): number {
  const normalized = raw.trim().replace(',', '.');
  if (!normalized) return NaN;
  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? parsed : NaN;
}

function getComputedDoseMg(row: EditableRow): number | null {
  if (row.useTabletCalc) {
    const count = parseDecimal(row.tabletCountRaw);
    const strength = parseDecimal(row.tabletStrengthMgRaw);
    if (Number.isFinite(count) && count > 0 && Number.isFinite(strength) && strength > 0) {
      return Math.round(count * strength * 100) / 100;
    }
    return null;
  }
  const mg = parseDecimal(row.doseMgRaw);
  return Number.isFinite(mg) && mg > 0 ? Math.round(mg * 100) / 100 : null;
}

function createRow(id: string, presetId: string, hoursRaw: string): EditableRow {
  return {
    id,
    presetId,
    customName: '',
    customTmaxRaw: '2',
    customHalfLifeRaw: '12',
    hoursRaw,
    isExtendedRelease: false,
    useTabletCalc: false,
    doseMgRaw: '',
    tabletCountRaw: '',
    tabletStrengthMgRaw: '',
  };
}

export function ToxPkEngineView({ onInvokeTool, onNavigateBrick }: ToxPkEngineViewProps) {
  const [activeTab, setActiveTab] = useState<'pk' | 'effects'>('pk');
  const [effectsQuery, setEffectsQuery] = useState('');
  const [expandedEffects, setExpandedEffects] = useState<Record<string, boolean>>({});
  const [rows, setRows] = useState<EditableRow[]>([
    createRow('row-1', 'oxazepam', '3'),
  ]);
  const [coIngestedAlcohol, setCoIngestedAlcohol] = useState(false);
  const [massiveOverdoseDelay, setMassiveOverdoseDelay] = useState(true);
  const [nextId, setNextId] = useState(2);

  const normalizeText = (s: string) =>
    s
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');

  const filteredPresets = useMemo(() => {
    const q = normalizeText(effectsQuery.trim());
    if (!q) return TOX_DRUG_PRESETS;
    return TOX_DRUG_PRESETS.filter((p) => {
      const hay = normalizeText(
        [
          p.name,
          p.drugClass,
          p.clinicalPearl,
          p.antidoteOrAction,
          p.activeMetaboliteNote ?? '',
          ...p.overdoseSigns,
        ].join(' '),
      );
      return hay.includes(q);
    });
  }, [effectsQuery]);

  const addPresetFromDirectory = (presetId: string) => {
    setRows((prev) => {
      if (prev.length === 1 && prev[0]?.presetId === 'oxazepam' && !prev[0].doseMgRaw) {
        return [createRow(prev[0].id, presetId, prev[0].hoursRaw)];
      }
      return [...prev, createRow(`row-${nextId}`, presetId, '2')];
    });
    setNextId((n) => n + 1);
    setActiveTab('pk');
  };

  const groupedPresets = useMemo(
    () =>
      GROUP_ORDER.map((group) => ({
        group,
        label: TOX_DRUG_GROUP_LABELS[group],
        items: TOX_DRUG_PRESETS.filter((p) => p.group === group),
      })),
    [],
  );

  const updateRow = (id: string, patch: Partial<EditableRow>) => {
    setRows((prev) => prev.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  };

  const addRow = () => {
    const fallbackPreset =
      rows.length === 1 && rows[0]?.presetId === 'oxazepam' ? 'lorazepam' : 'oxazepam';
    setRows((prev) => [...prev, createRow(`row-${nextId}`, fallbackPreset, '2')]);
    setNextId((n) => n + 1);
  };

  const removeRow = (id: string) => {
    setRows((prev) => (prev.length <= 1 ? prev : prev.filter((r) => r.id !== id)));
  };

  const resetAll = () => {
    setRows([createRow('row-1', 'oxazepam', '3')]);
    setCoIngestedAlcohol(false);
    setMassiveOverdoseDelay(true);
    setNextId(2);
  };

  const cohort = useMemo(() => {
    const entries: ToxEntryInput[] = rows.map((r) => {
      const doseMg = getComputedDoseMg(r);
      return {
        id: r.id,
        presetId: r.presetId,
        customName: r.customName,
        customTmaxH: parseDecimal(r.customTmaxRaw),
        customHalfLifeH: parseDecimal(r.customHalfLifeRaw),
        isExtendedRelease: r.isExtendedRelease,
        hoursSinceIngestion: parseDecimal(r.hoursRaw),
        doseNote: doseMg !== null ? `${doseMg} mg` : undefined,
      };
    });
    return evaluateToxCohort(entries, {
      coIngestedAlcohol,
      massiveOverdoseDelay,
    });
  }, [rows, coIngestedAlcohol, massiveOverdoseDelay]);

  const verdictStyle =
    cohort.overallPhase === 'aggravation-possible'
      ? 'border-amber-500/60 bg-amber-950/35 text-amber-100'
      : cohort.overallPhase === 'decay-phase'
        ? 'border-emerald-500/50 bg-emerald-950/25 text-emerald-100'
        : 'border-slate-800 bg-slate-900/60 text-slate-300';

  return (
    <div className="space-y-4">
      {/* Sélecteur 2 onglets : Estimateur Pic & t½ / Effets & Toxidromes (hors-ligne) */}
      <div className="grid grid-cols-2 gap-1.5 rounded-2xl border border-slate-800 bg-slate-900/95 p-1">
        <button
          type="button"
          onClick={() => setActiveTab('pk')}
          className={`min-h-[42px] rounded-xl px-2 py-1.5 text-xs font-bold transition-colors ${
            activeTab === 'pk'
              ? 'bg-sky-500/20 text-sky-100 ring-1 ring-sky-400/50'
              : 'text-slate-400'
          }`}
        >
          Estimateur Pic &amp; t½
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('effects')}
          className={`min-h-[42px] rounded-xl px-2 py-1.5 text-xs font-bold transition-colors ${
            activeTab === 'effects'
              ? 'bg-amber-500/20 text-amber-100 ring-1 ring-amber-400/50'
              : 'text-slate-400'
          }`}
        >
          Effets &amp; Toxidromes ({TOX_DRUG_PRESETS.length})
        </button>
      </div>

      {activeTab === 'pk' ? (
        <>
      {/* Toggles globaux */}
      <section className="space-y-2 rounded-2xl border border-slate-800 bg-slate-900/70 p-3.5">
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-bold uppercase tracking-wide text-slate-300">
            Paramètres globaux de l’intoxication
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

        <div className="grid gap-2 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => setCoIngestedAlcohol((v) => !v)}
            className={`flex min-h-[42px] w-full items-center justify-between rounded-xl border px-3 py-2 text-left text-xs font-semibold transition-colors ${
              coIngestedAlcohol
                ? 'border-rose-400 bg-rose-500/20 text-rose-100'
                : 'border-slate-700 bg-slate-950/60 text-slate-300'
            }`}
          >
            <span>Co-ingestion d’alcool ?</span>
            <span
              className={`flex h-5 w-9 shrink-0 items-center rounded-full p-0.5 transition-colors ${
                coIngestedAlcohol ? 'bg-rose-500' : 'bg-slate-700'
              }`}
            >
              <span
                className={`h-4 w-4 rounded-full bg-white shadow transition-transform ${
                  coIngestedAlcohol ? 'translate-x-4' : 'translate-x-0'
                }`}
              />
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMassiveOverdoseDelay((v) => !v)}
            className={`flex min-h-[42px] w-full items-center justify-between rounded-xl border px-3 py-2 text-left text-xs font-semibold transition-colors ${
              massiveOverdoseDelay
                ? 'border-amber-400 bg-amber-500/20 text-amber-100'
                : 'border-slate-700 bg-slate-950/60 text-slate-300'
            }`}
          >
            <span>Surdosage massif / absorption retardée</span>
            <span
              className={`flex h-5 w-9 shrink-0 items-center rounded-full p-0.5 transition-colors ${
                massiveOverdoseDelay ? 'bg-amber-500' : 'bg-slate-700'
              }`}
            >
              <span
                className={`h-4 w-4 rounded-full bg-white shadow transition-transform ${
                  massiveOverdoseDelay ? 'translate-x-4' : 'translate-x-0'
                }`}
              />
            </span>
          </button>
        </div>

        {coIngestedAlcohol && onNavigateBrick && (
          <button
            type="button"
            onClick={() => onNavigateBrick('interp-alcohol-pk')}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-rose-400/50 bg-rose-500/15 px-3 py-1.5 text-[11px] font-bold text-rose-100 active:scale-95"
          >
            Estimer l’alcoolémie &amp; élimination (Widmark)
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        )}
      </section>

      {/* Liste dynamique des substances co-ingérées */}
      <section className="space-y-3">
        {rows.map((row, idx) => {
          const isCustom = row.presetId === 'custom';
          const evalItem = cohort.items[idx];
          const computedDoseMg = getComputedDoseMg(row);
          return (
            <div
              key={row.id}
              className="space-y-2.5 rounded-2xl border border-slate-800 bg-slate-900/70 p-3.5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wide text-sky-300">
                  Substance #{idx + 1}
                </span>
                {rows.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeRow(row.id)}
                    aria-label="Supprimer cette substance"
                    className="inline-flex min-h-[30px] items-center gap-1 rounded-lg border border-slate-700 bg-slate-950/70 px-2 py-1 text-[11px] text-rose-300 active:scale-95"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Retirer
                  </button>
                )}
              </div>

              <select
                value={row.presetId}
                onChange={(e) => updateRow(row.id, { presetId: e.target.value })}
                className="min-h-[44px] w-full rounded-xl border border-slate-700 bg-slate-950 px-3 text-sm font-semibold text-slate-100 focus:border-sky-500 focus:outline-none"
              >
                {groupedPresets.map((grp) => (
                  <optgroup key={grp.group} label={grp.label}>
                    {grp.items.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} — Tmax {p.tmaxMinH}–{p.tmaxMaxH} h · t½ {p.halfLifeMinH}–{p.halfLifeMaxH} h
                      </option>
                    ))}
                  </optgroup>
                ))}
                <optgroup label="Autre">
                  <option value="custom">Médicament personnalisé (saisie libre)</option>
                </optgroup>
              </select>

              {isCustom && (
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                  <input
                    type="text"
                    placeholder="Nom du médicament"
                    value={row.customName}
                    onChange={(e) => updateRow(row.id, { customName: e.target.value })}
                    className="min-h-[42px] rounded-xl border border-slate-700 bg-slate-950 px-3 text-xs font-semibold text-slate-100 placeholder:font-normal placeholder:text-slate-600"
                  />
                  <input
                    type="text"
                    inputMode="decimal"
                    placeholder="Tmax (h)"
                    value={row.customTmaxRaw}
                    onChange={(e) => updateRow(row.id, { customTmaxRaw: e.target.value })}
                    className="min-h-[42px] rounded-xl border border-slate-700 bg-slate-950 px-3 text-xs font-semibold text-slate-100 tabular-nums placeholder:font-normal placeholder:text-slate-600"
                  />
                  <input
                    type="text"
                    inputMode="decimal"
                    placeholder="Demi-vie t½ (h)"
                    value={row.customHalfLifeRaw}
                    onChange={(e) => updateRow(row.id, { customHalfLifeRaw: e.target.value })}
                    className="min-h-[42px] rounded-xl border border-slate-700 bg-slate-950 px-3 text-xs font-semibold text-slate-100 tabular-nums placeholder:font-normal placeholder:text-slate-600"
                  />
                </div>
              )}

              <div className="space-y-1.5">
                <label className="text-[11px] font-semibold text-slate-400">
                  Délai depuis la prise (heures)
                </label>
                <div className="flex flex-wrap items-center gap-1.5">
                  <input
                    type="text"
                    inputMode="decimal"
                    autoComplete="off"
                    placeholder="Ex : 3"
                    value={row.hoursRaw}
                    onChange={(e) => updateRow(row.id, { hoursRaw: e.target.value })}
                    className="min-h-[42px] w-24 rounded-xl border border-slate-700 bg-slate-950 px-3 text-sm font-bold text-slate-100 tabular-nums focus:border-sky-500 focus:outline-none"
                  />
                  <div className="flex flex-wrap gap-1">
                    {QUICK_HOURS.map((h) => (
                      <button
                        key={h}
                        type="button"
                        onClick={() => updateRow(row.id, { hoursRaw: h })}
                        className={`min-h-[34px] rounded-lg border px-2 text-[11px] font-bold transition-colors active:scale-95 ${
                          row.hoursRaw === h
                            ? 'border-sky-400 bg-sky-500/20 text-sky-100'
                            : 'border-slate-700 bg-slate-950 text-slate-400'
                        }`}
                      >
                        {h}h
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Dose totale en mg ou calculateur nb de cp × dosage */}
              <div className="space-y-2 rounded-xl border border-slate-800/90 bg-slate-950/50 p-2.5">
                <button
                  type="button"
                  onClick={() =>
                    updateRow(row.id, { useTabletCalc: !row.useTabletCalc })
                  }
                  className={`flex min-h-[34px] w-full items-center justify-between rounded-lg border px-2.5 py-1 text-left text-[11px] font-semibold transition-colors ${
                    row.useTabletCalc
                      ? 'border-sky-400/70 bg-sky-500/20 text-sky-100'
                      : 'border-slate-700 bg-slate-900/70 text-slate-300'
                  }`}
                >
                  <span>Calculer par nb de cp × dosage ?</span>
                  <span
                    className={`flex h-4 w-8 shrink-0 items-center rounded-full p-0.5 transition-colors ${
                      row.useTabletCalc ? 'bg-sky-500' : 'bg-slate-700'
                    }`}
                  >
                    <span
                      className={`h-3 w-3 rounded-full bg-white shadow transition-transform ${
                        row.useTabletCalc ? 'translate-x-4' : 'translate-x-0'
                      }`}
                    />
                  </span>
                </button>

                {row.useTabletCalc ? (
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="flex-1 min-w-[90px]">
                      <label className="text-[10px] font-semibold text-slate-400">
                        Nb de cp
                      </label>
                      <input
                        type="text"
                        inputMode="decimal"
                        autoComplete="off"
                        placeholder="Ex : 40"
                        value={row.tabletCountRaw}
                        onChange={(e) =>
                          updateRow(row.id, { tabletCountRaw: e.target.value })
                        }
                        className="mt-0.5 min-h-[40px] w-full rounded-xl border border-slate-700 bg-slate-950 px-3 text-xs font-bold text-slate-100 tabular-nums placeholder:font-normal placeholder:text-slate-600 focus:border-sky-500 focus:outline-none"
                      />
                    </div>
                    <span className="mt-4 text-xs font-bold text-slate-400">×</span>
                    <div className="flex-1 min-w-[100px]">
                      <label className="text-[10px] font-semibold text-slate-400">
                        Dosage / cp (mg)
                      </label>
                      <input
                        type="text"
                        inputMode="decimal"
                        autoComplete="off"
                        placeholder="Ex : 10"
                        value={row.tabletStrengthMgRaw}
                        onChange={(e) =>
                          updateRow(row.id, { tabletStrengthMgRaw: e.target.value })
                        }
                        className="mt-0.5 min-h-[40px] w-full rounded-xl border border-slate-700 bg-slate-950 px-3 text-xs font-bold text-slate-100 tabular-nums placeholder:font-normal placeholder:text-slate-600 focus:border-sky-500 focus:outline-none"
                      />
                    </div>
                    <div className="mt-4 rounded-xl bg-sky-500/15 px-2.5 py-2 text-xs font-bold text-sky-200 tabular-nums">
                      = {computedDoseMg !== null ? `${computedDoseMg} mg` : '— mg'}
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      inputMode="decimal"
                      autoComplete="off"
                      placeholder="Dose totale estimée (facultatif, ex : 400)"
                      value={row.doseMgRaw}
                      onChange={(e) => updateRow(row.id, { doseMgRaw: e.target.value })}
                      className="min-h-[40px] flex-1 rounded-xl border border-slate-700 bg-slate-950 px-3 text-xs font-semibold text-slate-100 tabular-nums placeholder:font-normal placeholder:text-slate-600 focus:border-sky-500 focus:outline-none"
                    />
                    <span className="rounded-xl bg-slate-800 px-2.5 py-2 text-xs font-semibold text-slate-300">
                      mg
                    </span>
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() =>
                  updateRow(row.id, { isExtendedRelease: !row.isExtendedRelease })
                }
                className={`flex min-h-[38px] w-full items-center justify-between rounded-xl border px-3 py-1.5 text-left text-[11px] font-semibold transition-colors ${
                  row.isExtendedRelease
                    ? 'border-violet-400 bg-violet-500/20 text-violet-100'
                    : 'border-slate-700 bg-slate-950/60 text-slate-400'
                }`}
              >
                <span>Forme LP (libération prolongée — pic retardé)</span>
                <span
                  className={`flex h-4 w-8 shrink-0 items-center rounded-full p-0.5 transition-colors ${
                    row.isExtendedRelease ? 'bg-violet-500' : 'bg-slate-700'
                  }`}
                >
                  <span
                    className={`h-3 w-3 rounded-full bg-white shadow transition-transform ${
                      row.isExtendedRelease ? 'translate-x-4' : 'translate-x-0'
                    }`}
                  />
                </span>
              </button>

              {evalItem?.error && (
                <p className="flex items-center gap-1.5 text-xs text-rose-300">
                  <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                  {evalItem.error}
                </p>
              )}
            </div>
          );
        })}

        <button
          type="button"
          onClick={addRow}
          className="flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-2xl border border-dashed border-sky-500/50 bg-sky-500/10 px-4 py-2 text-xs font-bold text-sky-200 active:scale-[0.99]"
        >
          <Plus className="h-4 w-4" />
          Ajouter une substance co-ingérée
        </button>
      </section>

      {/* Carte de synthèse globale */}
      {cohort.validCount > 0 && (
        <section className={`space-y-3 rounded-2xl border p-4 text-xs ${verdictStyle}`}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm font-extrabold">
              {cohort.overallPhase === 'aggravation-possible'
                ? 'Risque d’aggravation encore présent (pic non dépassé)'
                : 'Phase de décroissance théorique'}
            </p>
            <span className="rounded-full bg-slate-950/70 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-slate-100">
              {cohort.validCount} substance{cohort.validCount > 1 ? 's' : ''}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            <div className="rounded-xl bg-slate-950/55 p-2.5">
              <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                Fin de pic la plus tardive
              </p>
              <p className="mt-0.5 text-sm font-bold tabular-nums text-slate-50">
                {cohort.maxRemainingToPeakH > 0
                  ? `dans ~${formatDurationH(cohort.maxRemainingToPeakH)}`
                  : 'Dépassée'}
              </p>
              {cohort.maxRemainingToPeakH > 0 && (
                <p className="mt-0.5 flex items-center gap-1 text-[11px] text-slate-300">
                  <Clock className="h-3 w-3" />≈ {cohort.peakHorizonClockLabel}
                </p>
              )}
            </div>

            <div className="rounded-xl bg-slate-950/55 p-2.5">
              <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                Épuration ~87,5 % (3×t½ max)
              </p>
              <p className="mt-0.5 text-sm font-bold tabular-nums text-slate-50">
                {cohort.maxRemainingTo3HalfLivesH > 0
                  ? `dans ~${formatDurationH(cohort.maxRemainingTo3HalfLivesH)}`
                  : 'Atteinte'}
              </p>
              {cohort.maxRemainingTo3HalfLivesH > 0 && (
                <p className="mt-0.5 flex items-center gap-1 text-[11px] text-slate-300">
                  <Clock className="h-3 w-3" />≈ {cohort.t3HorizonClockLabel}
                </p>
              )}
            </div>

            <div className="rounded-xl bg-slate-950/55 p-2.5">
              <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                Épuration ~97 % (5×t½ max)
              </p>
              <p className="mt-0.5 text-sm font-bold tabular-nums text-slate-50">
                {cohort.maxRemainingTo5HalfLivesH > 0
                  ? `dans ~${formatDurationH(cohort.maxRemainingTo5HalfLivesH)}`
                  : 'Atteinte'}
              </p>
              {cohort.maxRemainingTo5HalfLivesH > 0 && (
                <p className="mt-0.5 flex items-center gap-1 text-[11px] text-slate-300">
                  <Clock className="h-3 w-3" />≈ {cohort.t5HorizonClockLabel}
                </p>
              )}
            </div>
          </div>

          {cohort.alerts.length > 0 && (
            <div className="space-y-1.5 rounded-xl border border-amber-400/40 bg-amber-950/35 p-3 text-amber-100">
              {cohort.alerts.map((al, i) => (
                <p key={i} className="flex items-start gap-1.5 leading-snug">
                  <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-300" />
                  <span>{al}</span>
                </p>
              ))}
            </div>
          )}

          {cohort.suggestedToolIds.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {cohort.suggestedToolIds.map((tid) => (
                <button
                  key={tid}
                  type="button"
                  onClick={() => onInvokeTool(tid)}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-violet-400/50 bg-violet-500/20 px-3 py-1.5 text-[11px] font-bold text-violet-100 active:scale-95"
                >
                  {tid === 'calc-gcs' ? 'Ouvrir Glasgow (GCS)' : 'Ouvrir QTc'}
                </button>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Timeline visuelle par substance */}
      {cohort.items.some((i) => !i.error) && (
        <section className="space-y-2.5">
          <h3 className="text-xs font-bold uppercase tracking-wide text-slate-400">
            Détail &amp; timeline par substance
          </h3>
          {cohort.items
            .filter((item) => !item.error)
            .map((item, idx) => {
              const row = rows.find((r) => r.id === item.entryId);
              const doseMg = row ? getComputedDoseMg(row) : null;
              const t5Total = item.activePeakEndH + 5 * item.halfLifeMaxH;
              const peakPct = t5Total > 0 ? (item.activePeakEndH / t5Total) * 100 : 10;
              const t3Pct =
                t5Total > 0
                  ? ((item.activePeakEndH + 3 * item.halfLifeMaxH) / t5Total) * 100
                  : 60;
              const phaseBadge =
                item.phase === 'rising'
                  ? 'bg-rose-500/25 text-rose-200 border-rose-500/40'
                  : item.phase === 'peak-window'
                    ? 'bg-amber-500/25 text-amber-200 border-amber-500/40'
                    : 'bg-emerald-500/20 text-emerald-200 border-emerald-500/40';
              const phaseLabel =
                item.phase === 'rising'
                  ? 'Montée vers le pic'
                  : item.phase === 'peak-window'
                    ? 'Fenêtre de pic'
                    : 'Décroissance';

              return (
                <article
                  key={`${item.entryId}-${idx}`}
                  className="space-y-2.5 rounded-2xl border border-slate-800 bg-slate-900/70 p-3.5 text-xs"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-bold text-slate-100">
                        {item.label}
                        {doseMg !== null && (
                          <span className="ml-2 rounded-lg bg-slate-800 px-2 py-0.5 text-[11px] font-semibold text-sky-200 tabular-nums">
                            {doseMg} mg
                          </span>
                        )}
                      </p>
                      <p className="text-[11px] text-slate-400">
                        {item.drugClass}
                        {item.isExtendedReleaseApplied ? ' · LP appliquée' : ''}
                      </p>
                    </div>
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase ${phaseBadge}`}
                    >
                      {phaseLabel}
                    </span>
                  </div>

                  {/* Barre de progression [Pic] → [3×t½] → [5×t½] */}
                  <div className="space-y-1">
                    <div className="relative h-3 w-full overflow-hidden rounded-full bg-slate-800">
                      <div
                        className="absolute inset-y-0 left-0 bg-amber-500/35"
                        style={{ width: `${Math.min(100, peakPct)}%` }}
                      />
                      <div
                        className="absolute inset-y-0 bg-sky-500/25"
                        style={{
                          left: `${Math.min(100, peakPct)}%`,
                          width: `${Math.max(0, Math.min(100, t3Pct) - Math.min(100, peakPct))}%`,
                        }}
                      />
                      <div
                        className="absolute top-0 bottom-0 w-1 bg-white shadow"
                        style={{ left: `calc(${item.progressPercent}% - 2px)` }}
                        title="Maintenant"
                      />
                    </div>
                    <div className="flex justify-between text-[10px] text-slate-400 tabular-nums">
                      <span>Prise (0h)</span>
                      <span>Pic ≤ {item.activePeakEndH}h</span>
                      <span>3×t½ ({Math.round(item.activePeakEndH + 3 * item.halfLifeMaxH)}h)</span>
                      <span>5×t½ ({Math.round(t5Total)}h)</span>
                    </div>
                  </div>

                  <p className="text-slate-300 leading-relaxed">
                    Prise il y a{' '}
                    <strong className="text-slate-100">
                      {formatDurationH(item.hoursSinceIngestion)}
                    </strong>
                    {item.phase === 'decay' ? (
                      <>
                        {' · '}reste théorique max ≈{' '}
                        <strong className="text-sky-200">
                          {item.theoreticalPercentRemainingMax} %
                        </strong>
                      </>
                    ) : (
                      <>
                        {' · '}fin de fenêtre de pic dans ≈{' '}
                        <strong className="text-amber-200">
                          {formatDurationH(item.remainingToPeakMaxH)}
                        </strong>{' '}
                        (≈ {item.peakClockLabel})
                      </>
                    )}
                    {' · '}3×t½ ≈ {item.t3ClockLabel} · 5×t½ ≈ {item.t5ClockLabel}.
                  </p>

                  {item.activeMetaboliteNote && (
                    <p className="rounded-xl border border-orange-500/35 bg-orange-950/25 px-2.5 py-1.5 text-[11px] text-orange-200">
                      {item.activeMetaboliteNote}
                    </p>
                  )}

                  <p className="text-[11px] leading-relaxed text-slate-400">
                    {item.clinicalPearl}
                  </p>

                  {item.overdoseSigns.length > 0 && (() => {
                    const isOpen =
                      cohort.validCount === 1 || Boolean(expandedEffects[item.entryId]);
                    return (
                      <div className="overflow-hidden rounded-xl border border-slate-800 bg-slate-950/60">
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedEffects((prev) => ({
                              ...prev,
                              [item.entryId]: !isOpen,
                            }))
                          }
                          className="flex min-h-[38px] w-full items-center justify-between px-3 py-1.5 text-left text-[11px] font-bold text-amber-200"
                        >
                          <span>Effets en surdosage &amp; CAT ({item.overdoseSigns.length})</span>
                          {isOpen ? (
                            <ChevronUp className="h-4 w-4 shrink-0 text-slate-400" />
                          ) : (
                            <ChevronDown className="h-4 w-4 shrink-0 text-slate-400" />
                          )}
                        </button>
                        {isOpen && (
                          <div className="space-y-2 border-t border-slate-800/80 px-3 py-2.5 text-[11px]">
                            <ul className="list-disc space-y-1 pl-4 text-slate-200">
                              {item.overdoseSigns.map((s, si) => (
                                <li key={si}>{s}</li>
                              ))}
                            </ul>
                            {item.antidoteOrAction && (
                              <p className="rounded-lg border border-sky-500/35 bg-sky-950/35 px-2.5 py-1.5 text-sky-100">
                                <span className="font-bold">Conduite / Antidote : </span>
                                {item.antidoteOrAction}
                              </p>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })()}
                </article>
              );
            })}
        </section>
      )}
        </>
      ) : (
        <section className="space-y-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              value={effectsQuery}
              onChange={(e) => setEffectsQuery(e.target.value)}
              placeholder="Rechercher molécule ou symptôme (ex : tachycardie, qtc, convulsion, venlafaxine)…"
              className="min-h-[44px] w-full rounded-2xl border border-slate-700 bg-slate-950 pl-9 pr-3 text-xs font-medium text-slate-100 placeholder:text-slate-500 focus:border-amber-400 focus:outline-none"
            />
          </div>

          <p className="text-[11px] text-slate-400">
            {filteredPresets.length} molécule{filteredPresets.length > 1 ? 's' : ''} consultable{filteredPresets.length > 1 ? 's' : ''} 100 % hors-ligne.
          </p>

          <div className="space-y-2.5">
            {filteredPresets.map((p) => (
              <article
                key={p.id}
                className="space-y-2 rounded-2xl border border-slate-800 bg-slate-900/70 p-3.5 text-xs"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-bold text-slate-100">{p.name}</p>
                    <p className="text-[11px] text-slate-400">
                      {p.drugClass} · Tmax {p.tmaxMinH}–{p.tmaxMaxH} h (surdosage ≤ {p.overdoseTmaxMaxH} h) · t½ {p.halfLifeMinH}–{p.halfLifeMaxH} h
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => addPresetFromDirectory(p.id)}
                    className="inline-flex min-h-[34px] items-center gap-1 rounded-xl border border-sky-400/50 bg-sky-500/15 px-2.5 py-1 text-[11px] font-bold text-sky-100 active:scale-95"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Ajouter à l’estimateur
                  </button>
                </div>

                <ul className="list-disc space-y-1 pl-4 text-slate-200">
                  {p.overdoseSigns.map((s, si) => (
                    <li key={si}>{s}</li>
                  ))}
                </ul>

                <p className="rounded-xl border border-sky-500/35 bg-sky-950/30 px-2.5 py-1.5 text-[11px] text-sky-100">
                  <span className="font-bold">Conduite / Antidote : </span>
                  {p.antidoteOrAction}
                </p>

                {p.activeMetaboliteNote && (
                  <p className="rounded-xl border border-orange-500/35 bg-orange-950/25 px-2.5 py-1.5 text-[11px] text-orange-200">
                    {p.activeMetaboliteNote}
                  </p>
                )}
              </article>
            ))}

            {filteredPresets.length === 0 && (
              <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-4 text-center text-xs text-slate-400">
                Aucune molécule ne correspond à « {effectsQuery} ».
              </div>
            )}
          </div>
        </section>
      )}

      <SourceFooter
        sources={INTERP_TOX_PK.sources}
        lastVerifiedAt={INTERP_TOX_PK.lastVerifiedAt}
        isDemoPhase0={INTERP_TOX_PK.isDemoPhase0}
      />
    </div>
  );
}
