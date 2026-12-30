import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeftRight,
  ArrowRight,
  Calculator,
  ChevronDown,
  ChevronUp,
  FlaskConical,
  Pill,
  Search,
} from 'lucide-react';
import {
  PHARMA_FAMILY_LABELS,
  PHARMA_LIST,
  PHARMA_SOURCES,
  type PharmaFamily,
} from '../../engines/pharma/pharmaData';
import {
  computePseDoseFromRate,
  computePseRate,
  PSE_PRESETS,
  PSE_UNIT_LABELS,
  pseUnitRequiresWeight,
  type PseUnit,
} from '../../engines/pharma/pseEngine';
import { formatClinicalNumber } from '../../core/units/converter';
import { SourceFooter } from '../components/SourceFooter';

type PharmaTab = 'repertoire' | 'pse';
type PseDirection = 'dose-to-rate' | 'rate-to-dose';

const FAMILY_STYLES: Record<PharmaFamily, string> = {
  catecholamines: 'border-rose-500/40 bg-rose-500/20 text-rose-200',
  'isr-sedation': 'border-violet-500/40 bg-violet-500/20 text-violet-200',
  'cardio-ivse': 'border-sky-500/40 bg-sky-500/20 text-sky-200',
  'antidotes-urgence': 'border-amber-500/40 bg-amber-500/20 text-amber-200',
  antalgiques: 'border-emerald-500/40 bg-emerald-500/20 text-emerald-200',
  'hemostase-anticoag': 'border-red-500/40 bg-red-500/20 text-red-200',
  'neuro-metabolique': 'border-cyan-500/40 bg-cyan-500/20 text-cyan-200',
};

const ALL_FAMILIES: PharmaFamily[] = [
  'catecholamines',
  'isr-sedation',
  'cardio-ivse',
  'antidotes-urgence',
  'antalgiques',
  'hemostase-anticoag',
  'neuro-metabolique',
];

function parseDecimal(raw: string): number {
  const cleaned = raw.trim().replace(',', '.');
  if (!cleaned) return Number.NaN;
  return Number(cleaned);
}

export function PharmacologyHubScreen({
  onOpenBrick,
}: {
  onOpenBrick: (id: string) => void;
}) {
  const [tab, setTab] = useState<PharmaTab>('repertoire');
  const [query, setQuery] = useState('');
  const [family, setFamily] = useState<PharmaFamily | 'all'>('all');
  const [showIncompMemo, setShowIncompMemo] = useState(false);

  // État Calculateur PSE
  const defaultPreset = PSE_PRESETS[0]!;
  const [presetId, setPresetId] = useState<string>(defaultPreset.id);
  const [direction, setDirection] = useState<PseDirection>('dose-to-rate');
  const [drugAmountRaw, setDrugAmountRaw] = useState(String(defaultPreset.drugAmountMg));
  const [volumeRaw, setVolumeRaw] = useState(String(defaultPreset.volumeMl));
  const [unit, setUnit] = useState<PseUnit>(defaultPreset.defaultUnit);
  const [weightRaw, setWeightRaw] = useState('70');
  const [doseRaw, setDoseRaw] = useState(String(defaultPreset.defaultDose));
  const [rateRaw, setRateRaw] = useState('5');

  const filteredDrugs = useMemo(() => {
    const q = query.trim().toLowerCase();
    return PHARMA_LIST.filter((d) => {
      if (family !== 'all' && d.family !== family) return false;
      if (!q) return true;
      return `${d.name} ${d.brandNames} ${d.drugClass} ${d.indicationsAndDoses} ${d.pitfalls} ${d.incompatibilities ?? ''} ${d.antidote ?? ''}`
        .toLowerCase()
        .includes(q);
    });
  }, [query, family]);

  const applyPreset = (id: string) => {
    setPresetId(id);
    const p = PSE_PRESETS.find((x) => x.id === id);
    if (!p) return;
    setDrugAmountRaw(String(p.drugAmountMg));
    setVolumeRaw(String(p.volumeMl));
    setUnit(p.defaultUnit);
    setDoseRaw(String(p.defaultDose));
  };

  const openPseWithPreset = (id: string) => {
    applyPreset(id);
    setDirection('dose-to-rate');
    setTab('pse');
  };

  const selectedPreset = PSE_PRESETS.find((p) => p.id === presetId);
  const needsWeight = pseUnitRequiresWeight(unit);

  const pseResult = useMemo(() => {
    const drugAmountMg = parseDecimal(drugAmountRaw);
    const volumeMl = parseDecimal(volumeRaw);
    const weightKg = parseDecimal(weightRaw);
    if (direction === 'dose-to-rate') {
      return computePseRate({
        dose: parseDecimal(doseRaw),
        unit,
        drugAmountMg,
        volumeMl,
        weightKg,
      });
    }
    return computePseDoseFromRate({
      rateMlPerH: parseDecimal(rateRaw),
      unit,
      drugAmountMg,
      volumeMl,
      weightKg,
    });
  }, [direction, doseRaw, rateRaw, unit, drugAmountRaw, volumeRaw, weightRaw]);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-1 rounded-2xl border border-slate-800 bg-slate-900/90 p-1">
        <button
          type="button"
          onClick={() => setTab('repertoire')}
          className={`inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl px-3 py-1.5 text-[11px] font-bold transition-colors ${
            tab === 'repertoire'
              ? 'border border-indigo-400/50 bg-indigo-500/20 text-indigo-100'
              : 'text-slate-400'
          }`}
        >
          <Pill className="h-3.5 w-3.5" />
          Répertoire ({PHARMA_LIST.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('pse')}
          className={`inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl px-3 py-1.5 text-[11px] font-bold transition-colors ${
            tab === 'pse'
              ? 'border border-cyan-400/50 bg-cyan-500/20 text-cyan-100'
              : 'text-slate-400'
          }`}
        >
          <Calculator className="h-3.5 w-3.5" />
          Calculateur PSE
        </button>
      </div>

      {tab === 'repertoire' && (
        <div className="space-y-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Rechercher DCI, nom commercial, classe (Noradré, Loxen, Bridion…)"
              className="min-h-[42px] w-full rounded-xl border border-slate-800 bg-slate-950 pl-9 pr-3 text-xs text-slate-100 placeholder:text-slate-500 focus:border-indigo-400 focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setFamily('all')}
              className={`min-h-[30px] rounded-xl border px-2.5 text-[10px] font-bold ${
                family === 'all'
                  ? 'border-indigo-400 bg-indigo-500/20 text-indigo-100'
                  : 'border-slate-800 bg-slate-900 text-slate-400'
              }`}
            >
              Toutes ({PHARMA_LIST.length})
            </button>
            {ALL_FAMILIES.map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFamily(family === f ? 'all' : f)}
                className={`min-h-[30px] rounded-xl border px-2.5 text-[10px] font-bold ${
                  family === f
                    ? FAMILY_STYLES[f]
                    : 'border-slate-800 bg-slate-900 text-slate-400'
                }`}
              >
                {PHARMA_FAMILY_LABELS[f]}
              </button>
            ))}
          </div>

          <div className="rounded-2xl border border-fuchsia-500/35 bg-fuchsia-950/20 overflow-hidden text-xs">
            <button
              type="button"
              onClick={() => setShowIncompMemo((v) => !v)}
              className="flex min-h-[40px] w-full items-center justify-between gap-2 px-3.5 py-2 text-left font-bold text-fuchsia-100"
            >
              <span className="inline-flex items-center gap-1.5 text-[11px]">
                <FlaskConical className="h-3.5 w-3.5 text-fuchsia-300" />
                Mémo Incompatibilités IV / Solvants critiques
              </span>
              {showIncompMemo ? (
                <ChevronUp className="h-4 w-4 text-fuchsia-300" />
              ) : (
                <ChevronDown className="h-4 w-4 text-fuchsia-300" />
              )}
            </button>
            {showIncompMemo && (
              <ul className="list-disc space-y-1 border-t border-fuchsia-500/25 px-7 py-2.5 text-[11px] text-fuchsia-50 leading-relaxed">
                <li><span className="font-bold">Amiodarone :</span> <span className="font-bold">G5 % UNIQUEMENT</span> (précipite dans NaCl 0,9 %, héparine, bicarbonates, furosémide).</li>
                <li><span className="font-bold">Calcium + Bicarbonates / Phosphates / Ceftriaxone :</span> précipitation immédiate → ne jamais mélanger sur la même ligne.</li>
                <li><span className="font-bold">Catécholamines / Propofol / Insuline :</span> <span className="font-bold">voie dédiée</span> (inactivation alcaline des catécholamines ; émulsion lipidique du propofol).</li>
                <li><span className="font-bold">Furosémide (pH alcalin) :</span> précipite en Y avec midazolam, nicardipine, dobutamine, amiodarone, morphine, aminosides.</li>
                <li><span className="font-bold">Acide tranexamique :</span> ne pas perfuser dans la même ligne que les PSL (CGR/PFC) ni les pénicillines.</li>
              </ul>
            )}
          </div>

          <div className="space-y-2.5 text-xs">
            {filteredDrugs.map((drug) => (
              <article
                key={drug.id}
                className="rounded-2xl border border-slate-800 bg-slate-900/75 p-3.5 space-y-2"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-bold text-slate-100">{drug.name}</h3>
                    <p className="text-[11px] text-slate-400">
                      {drug.brandNames} · <span className="text-indigo-300">{drug.drugClass}</span>
                    </p>
                  </div>
                  <span className={`rounded-md border px-1.5 py-0.5 text-[10px] font-bold ${FAMILY_STYLES[drug.family]}`}>
                    {PHARMA_FAMILY_LABELS[drug.family]}
                  </span>
                </div>

                <p className="text-slate-300 leading-relaxed">
                  <span className="font-semibold text-slate-100">Mécanisme :</span> {drug.mechanism}
                </p>
                <p className="text-slate-200 leading-relaxed">
                  <span className="font-semibold text-slate-100">Indications &amp; doses :</span>{' '}
                  {drug.indicationsAndDoses}
                </p>

                <div className="grid grid-cols-2 gap-1.5 rounded-xl border border-slate-800 bg-slate-950/70 p-2.5 text-[11px]">
                  <div>
                    <span className="text-slate-500">Délai : </span>
                    <span className="font-semibold text-slate-200">{drug.pkPd.onset}</span>
                  </div>
                  <div>
                    <span className="text-slate-500">Pic : </span>
                    <span className="font-semibold text-slate-200">{drug.pkPd.peak}</span>
                  </div>
                  <div>
                    <span className="text-slate-500">t½ : </span>
                    <span className="font-semibold text-slate-200">{drug.pkPd.halfLife}</span>
                  </div>
                  <div>
                    <span className="text-slate-500">Élim. : </span>
                    <span className="font-semibold text-slate-200">{drug.pkPd.elimination}</span>
                  </div>
                </div>

                {drug.pseDilution && (
                  <p className="rounded-xl border border-cyan-500/35 bg-cyan-950/20 p-2 text-[11px] text-cyan-100">
                    <span className="font-bold">PSE :</span> {drug.pseDilution}
                  </p>
                )}

                {drug.incompatibilities && (
                  <p className="flex items-start gap-1.5 rounded-xl border border-fuchsia-500/35 bg-fuchsia-950/20 p-2 text-[11px] text-fuchsia-100">
                    <FlaskConical className="mt-0.5 h-3.5 w-3.5 shrink-0 text-fuchsia-300" />
                    <span><span className="font-bold">Incompatibilités / Solvant :</span> {drug.incompatibilities}</span>
                  </p>
                )}

                <p className="flex items-start gap-1.5 rounded-xl border border-amber-500/35 bg-amber-950/20 p-2 text-[11px] text-amber-100">
                  <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-300" />
                  <span>{drug.pitfalls}</span>
                </p>

                {drug.antidote && (
                  <p className="rounded-xl border border-emerald-500/35 bg-emerald-950/20 p-2 text-[11px] text-emerald-100">
                    <span className="font-bold">Antidote :</span> {drug.antidote}
                  </p>
                )}

                {(drug.psePresetId || (drug.relatedBrickIds && drug.relatedBrickIds.length > 0)) && (
                  <div className="flex flex-wrap gap-2 pt-0.5">
                    {drug.psePresetId && (
                      <button
                        type="button"
                        onClick={() => openPseWithPreset(drug.psePresetId!)}
                        className="inline-flex min-h-[32px] items-center gap-1 rounded-xl border border-cyan-500/45 bg-cyan-500/15 px-2.5 text-[11px] font-bold text-cyan-100"
                      >
                        <Calculator className="h-3 w-3" />
                        Calculer PSE
                      </button>
                    )}
                    {drug.relatedBrickIds?.map((rel) => (
                      <button
                        key={rel.id}
                        type="button"
                        onClick={() => onOpenBrick(rel.id)}
                        className="inline-flex min-h-[32px] items-center gap-1 rounded-xl border border-sky-500/40 bg-sky-500/15 px-2.5 text-[11px] font-bold text-sky-100"
                      >
                        {rel.label}
                        <ArrowRight className="h-3 w-3" />
                      </button>
                    ))}
                  </div>
                )}
              </article>
            ))}
          </div>
        </div>
      )}

      {tab === 'pse' && (
        <div className="space-y-3 text-xs">
          <div className="rounded-2xl border border-amber-500/35 bg-amber-950/20 p-3 text-[11px] text-amber-100">
            Double vérification humaine OBLIGATOIRE au lit du patient (dilution, unité, sel, poids et débit affiché sur la pompe).
          </div>

          <section className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 space-y-3">
            <div>
              <label className="mb-1 block text-[11px] font-bold text-slate-300">
                Préparation standard (preset)
              </label>
              <select
                value={presetId}
                onChange={(e) => applyPreset(e.target.value)}
                className="min-h-[42px] w-full rounded-xl border border-slate-700 bg-slate-950 px-3 text-xs text-slate-100 focus:border-cyan-400 focus:outline-none"
              >
                {PSE_PRESETS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.label}
                  </option>
                ))}
                <option value="custom">Personnalisé</option>
              </select>
              {selectedPreset && (
                <p className="mt-1.5 text-[11px] text-slate-400">{selectedPreset.note}</p>
              )}
            </div>

            <button
              type="button"
              onClick={() =>
                setDirection((d) => (d === 'dose-to-rate' ? 'rate-to-dose' : 'dose-to-rate'))
              }
              className="flex min-h-[40px] w-full items-center justify-center gap-2 rounded-xl border border-cyan-500/40 bg-cyan-500/15 font-bold text-cyan-100"
            >
              <ArrowLeftRight className="h-4 w-4" />
              {direction === 'dose-to-rate'
                ? 'Mode : Dose prescrite → Débit (mL/h)'
                : 'Mode : Débit (mL/h) → Dose reçue'}
            </button>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-slate-300">
                  Médicament (mg)
                </label>
                <input
                  type="text"
                  inputMode="decimal"
                  value={drugAmountRaw}
                  onChange={(e) => {
                    setPresetId('custom');
                    setDrugAmountRaw(e.target.value);
                  }}
                  className="min-h-[42px] w-full rounded-xl border border-slate-700 bg-slate-950 px-3 text-sm font-semibold text-slate-100"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-slate-300">
                  Volume total (mL)
                </label>
                <input
                  type="text"
                  inputMode="decimal"
                  value={volumeRaw}
                  onChange={(e) => {
                    setPresetId('custom');
                    setVolumeRaw(e.target.value);
                  }}
                  className="min-h-[42px] w-full rounded-xl border border-slate-700 bg-slate-950 px-3 text-sm font-semibold text-slate-100"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-slate-300">
                  Unité de dose
                </label>
                <select
                  value={unit}
                  onChange={(e) => setUnit(e.target.value as PseUnit)}
                  className="min-h-[42px] w-full rounded-xl border border-slate-700 bg-slate-950 px-3 text-xs text-slate-100"
                >
                  {(Object.keys(PSE_UNIT_LABELS) as PseUnit[]).map((u) => (
                    <option key={u} value={u}>
                      {PSE_UNIT_LABELS[u]}
                    </option>
                  ))}
                </select>
              </div>
              {needsWeight && (
                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-slate-300">
                    Poids patient (kg)
                  </label>
                  <input
                    type="text"
                    inputMode="decimal"
                    value={weightRaw}
                    onChange={(e) => setWeightRaw(e.target.value)}
                    className="min-h-[42px] w-full rounded-xl border border-slate-700 bg-slate-950 px-3 text-sm font-semibold text-slate-100"
                  />
                </div>
              )}
            </div>

            {direction === 'dose-to-rate' ? (
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-slate-300">
                  Dose souhaitée ({PSE_UNIT_LABELS[unit]})
                </label>
                <input
                  type="text"
                  inputMode="decimal"
                  value={doseRaw}
                  onChange={(e) => setDoseRaw(e.target.value)}
                  className="min-h-[44px] w-full rounded-xl border border-cyan-500/50 bg-slate-950 px-3 text-base font-bold text-cyan-100"
                />
              </div>
            ) : (
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-slate-300">
                  Débit actuel affiché (mL/h)
                </label>
                <input
                  type="text"
                  inputMode="decimal"
                  value={rateRaw}
                  onChange={(e) => setRateRaw(e.target.value)}
                  className="min-h-[44px] w-full rounded-xl border border-cyan-500/50 bg-slate-950 px-3 text-base font-bold text-cyan-100"
                />
              </div>
            )}
          </section>

          {pseResult.status === 'error' ? (
            <div className="rounded-2xl border border-rose-500/40 bg-rose-950/25 p-3 text-xs text-rose-100">
              {pseResult.reason}
            </div>
          ) : (
            <section className="rounded-2xl border border-cyan-500/45 bg-cyan-950/20 p-4 space-y-3">
              <div className="text-center">
                <p className="text-[11px] font-bold uppercase tracking-wide text-cyan-300">
                  {direction === 'dose-to-rate' ? 'Débit PSE à régler' : 'Dose reçue'}
                </p>
                <p className="mt-1 font-mono text-3xl font-black text-slate-50">
                  {direction === 'dose-to-rate'
                    ? `${formatClinicalNumber(pseResult.rateMlPerH, 2)} mL/h`
                    : `${formatClinicalNumber(pseResult.doseInUnit, 3)} ${PSE_UNIT_LABELS[pseResult.unit]}`}
                </p>
              </div>
              <div className="grid grid-cols-3 gap-2 text-center text-[11px]">
                <div className="rounded-xl bg-slate-950/70 p-2">
                  <p className="text-slate-400">Conc.</p>
                  <p className="font-bold text-slate-100">
                    {formatClinicalNumber(pseResult.concentrationMgPerMl, 2)} mg/mL
                  </p>
                </div>
                <div className="rounded-xl bg-slate-950/70 p-2">
                  <p className="text-slate-400">Dose / h</p>
                  <p className="font-bold text-slate-100">
                    {formatClinicalNumber(pseResult.dosePerHourMg, 2)} mg/h
                  </p>
                </div>
                <div className="rounded-xl bg-slate-950/70 p-2">
                  <p className="text-slate-400">Autonomie</p>
                  <p className="font-bold text-slate-100">
                    {formatClinicalNumber(pseResult.autonomyHours, 1)} h
                  </p>
                </div>
              </div>
            </section>
          )}
        </div>
      )}

      <SourceFooter sources={PHARMA_SOURCES} lastVerifiedAt="2026-12-30" isDemoPhase0 />
    </div>
  );
}
