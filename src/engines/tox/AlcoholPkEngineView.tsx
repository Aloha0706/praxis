import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Clock,
  Minus,
  Plus,
  RotateCcw,
} from 'lucide-react';
import { INTERP_ALCOHOL_PK } from '../../content/registry';
import { SourceFooter } from '../../ui/components/SourceFooter';
import {
  ALCOHOL_DRINK_PRESETS,
  computeGramsOfEthanol,
  evaluateAlcoholPk,
  type AlcoholDrinkEntry,
} from './alcoholPkEngine';
import { formatDurationH } from './toxPkEngine';

const QUICK_HOURS = ['0', '1', '2', '3', '4', '6'];

function parseDecimal(raw: string): number {
  const normalized = raw.trim().replace(',', '.');
  if (!normalized) return NaN;
  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? parsed : NaN;
}

export function AlcoholPkEngineView() {
  const [sex, setSex] = useState<'male' | 'female'>('male');
  const [weightRaw, setWeightRaw] = useState('75');
  const [ageRaw, setAgeRaw] = useState('');
  const [heightRaw, setHeightRaw] = useState('');
  const [fasting, setFasting] = useState(false);
  const [chronicHeavyDrinker, setChronicHeavyDrinker] = useState(false);
  const [hoursFirstRaw, setHoursFirstRaw] = useState('2');
  const [hoursLastRaw, setHoursLastRaw] = useState('1');
  const [drinks, setDrinks] = useState<AlcoholDrinkEntry[]>([
    { id: 'beer-50', label: 'Pinte bière (50 cL · 5°)', volumeCl: 50, abvPercent: 5, count: 2 },
  ]);
  const [customVolRaw, setCustomVolRaw] = useState('15');
  const [customAbvRaw, setCustomAbvRaw] = useState('14');
  const [customNextId, setCustomNextId] = useState(1);

  const addPresetDrink = (presetId: string) => {
    const preset = ALCOHOL_DRINK_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setDrinks((prev) => {
      const existing = prev.find((d) => d.id === presetId);
      if (existing) {
        return prev.map((d) => (d.id === presetId ? { ...d, count: d.count + 1 } : d));
      }
      return [
        ...prev,
        {
          id: preset.id,
          label: preset.label,
          volumeCl: preset.volumeCl,
          abvPercent: preset.abvPercent,
          count: 1,
        },
      ];
    });
  };

  const addCustomDrink = () => {
    const vol = parseDecimal(customVolRaw);
    const abv = parseDecimal(customAbvRaw);
    if (!Number.isFinite(vol) || vol <= 0 || !Number.isFinite(abv) || abv <= 0) return;
    setDrinks((prev) => [
      ...prev,
      {
        id: `custom-${customNextId}`,
        label: `Verre perso (${vol} cL · ${abv}°)`,
        volumeCl: vol,
        abvPercent: abv,
        count: 1,
      },
    ]);
    setCustomNextId((n) => n + 1);
  };

  const changeDrinkCount = (id: string, delta: number) => {
    setDrinks((prev) =>
      prev
        .map((d) => (d.id === id ? { ...d, count: d.count + delta } : d))
        .filter((d) => d.count > 0),
    );
  };

  const resetAll = () => {
    setSex('male');
    setWeightRaw('75');
    setAgeRaw('');
    setHeightRaw('');
    setFasting(false);
    setChronicHeavyDrinker(false);
    setHoursFirstRaw('2');
    setHoursLastRaw('1');
    setDrinks([
      { id: 'beer-50', label: 'Pinte bière (50 cL · 5°)', volumeCl: 50, abvPercent: 5, count: 2 },
    ]);
  };

  const result = useMemo(() => {
    const ageVal = parseDecimal(ageRaw);
    const heightVal = parseDecimal(heightRaw);
    return evaluateAlcoholPk({
      sex,
      weightKg: parseDecimal(weightRaw),
      ageYears: Number.isFinite(ageVal) ? ageVal : undefined,
      heightCm: Number.isFinite(heightVal) ? heightVal : undefined,
      fasting,
      chronicHeavyDrinker,
      hoursSinceFirstDrink: parseDecimal(hoursFirstRaw),
      hoursSinceLastDrink: parseDecimal(hoursLastRaw),
      drinks,
    });
  }, [
    sex,
    weightRaw,
    ageRaw,
    heightRaw,
    fasting,
    chronicHeavyDrinker,
    hoursFirstRaw,
    hoursLastRaw,
    drinks,
  ]);

  const maxBar = Math.max(0.5, result.currentGPerLConservative, result.peakTheoreticalGPerL);

  return (
    <div className="space-y-4">
      {/* Profil de la personne */}
      <section className="space-y-3 rounded-2xl border border-slate-800 bg-slate-900/70 p-3.5">
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-bold uppercase tracking-wide text-slate-300">
            Profil de la personne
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

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setSex('male')}
            className={`min-h-[42px] rounded-xl border text-xs font-bold transition-colors ${
              sex === 'male'
                ? 'border-sky-400 bg-sky-500/20 text-sky-100'
                : 'border-slate-700 bg-slate-950/60 text-slate-400'
            }`}
          >
            Homme (r = 0,68)
          </button>
          <button
            type="button"
            onClick={() => setSex('female')}
            className={`min-h-[42px] rounded-xl border text-xs font-bold transition-colors ${
              sex === 'female'
                ? 'border-fuchsia-400 bg-fuchsia-500/20 text-fuchsia-100'
                : 'border-slate-700 bg-slate-950/60 text-slate-400'
            }`}
          >
            Femme (r = 0,55)
          </button>
        </div>

        <div className="grid grid-cols-3 gap-2">
          <div>
            <label className="text-[10px] font-semibold text-slate-400">Poids (kg)</label>
            <input
              type="text"
              inputMode="decimal"
              value={weightRaw}
              onChange={(e) => setWeightRaw(e.target.value)}
              className="mt-0.5 min-h-[42px] w-full rounded-xl border border-slate-700 bg-slate-950 px-3 text-sm font-bold text-slate-100 tabular-nums focus:border-sky-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="text-[10px] font-semibold text-slate-400">Âge (ans, opt.)</label>
            <input
              type="text"
              inputMode="decimal"
              placeholder="Ex : 28"
              value={ageRaw}
              onChange={(e) => setAgeRaw(e.target.value)}
              className="mt-0.5 min-h-[42px] w-full rounded-xl border border-slate-700 bg-slate-950 px-3 text-sm font-semibold text-slate-100 tabular-nums placeholder:font-normal placeholder:text-slate-600 focus:border-sky-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="text-[10px] font-semibold text-slate-400">Taille (cm, opt.)</label>
            <input
              type="text"
              inputMode="decimal"
              placeholder="Ex : 178"
              value={heightRaw}
              onChange={(e) => setHeightRaw(e.target.value)}
              className="mt-0.5 min-h-[42px] w-full rounded-xl border border-slate-700 bg-slate-950 px-3 text-sm font-semibold text-slate-100 tabular-nums placeholder:font-normal placeholder:text-slate-600 focus:border-sky-500 focus:outline-none"
            />
          </div>
        </div>

        <div className="grid gap-2 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => setFasting((v) => !v)}
            className={`flex min-h-[38px] w-full items-center justify-between rounded-xl border px-3 py-1.5 text-left text-[11px] font-semibold transition-colors ${
              fasting
                ? 'border-amber-400 bg-amber-500/20 text-amber-100'
                : 'border-slate-700 bg-slate-950/60 text-slate-300'
            }`}
          >
            <span>À jeun ? (absorption rapide ~45 min)</span>
            <span
              className={`flex h-4 w-8 shrink-0 items-center rounded-full p-0.5 transition-colors ${
                fasting ? 'bg-amber-500' : 'bg-slate-700'
              }`}
            >
              <span
                className={`h-3 w-3 rounded-full bg-white shadow transition-transform ${
                  fasting ? 'translate-x-4' : 'translate-x-0'
                }`}
              />
            </span>
          </button>

          <button
            type="button"
            onClick={() => setChronicHeavyDrinker((v) => !v)}
            className={`flex min-h-[38px] w-full items-center justify-between rounded-xl border px-3 py-1.5 text-left text-[11px] font-semibold transition-colors ${
              chronicHeavyDrinker
                ? 'border-emerald-400 bg-emerald-500/20 text-emerald-100'
                : 'border-slate-700 bg-slate-950/60 text-slate-300'
            }`}
          >
            <span>Consommation chronique / tolérance ?</span>
            <span
              className={`flex h-4 w-8 shrink-0 items-center rounded-full p-0.5 transition-colors ${
                chronicHeavyDrinker ? 'bg-emerald-500' : 'bg-slate-700'
              }`}
            >
              <span
                className={`h-3 w-3 rounded-full bg-white shadow transition-transform ${
                  chronicHeavyDrinker ? 'translate-x-4' : 'translate-x-0'
                }`}
              />
            </span>
          </button>
        </div>
      </section>

      {/* Consommations */}
      <section className="space-y-3 rounded-2xl border border-slate-800 bg-slate-900/70 p-3.5">
        <p className="text-xs font-bold uppercase tracking-wide text-slate-300">
          Consommations (tap pour ajouter)
        </p>

        <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
          {ALCOHOL_DRINK_PRESETS.map((p) => {
            const g = Math.round(computeGramsOfEthanol(p.volumeCl, p.abvPercent, 1) * 10) / 10;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => addPresetDrink(p.id)}
                className="flex min-h-[46px] flex-col items-start justify-center rounded-xl border border-slate-700 bg-slate-950/70 px-2.5 py-1.5 text-left active:scale-95"
              >
                <span className="text-[11px] font-bold text-slate-100">+ {p.shortLabel}</span>
                <span className="text-[10px] text-slate-400">{g} g éthanol</span>
              </button>
            );
          })}
        </div>

        {/* Ajout verre personnalisé */}
        <div className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-800 bg-slate-950/50 p-2.5">
          <span className="text-[11px] font-semibold text-slate-400">Verre perso :</span>
          <input
            type="text"
            inputMode="decimal"
            value={customVolRaw}
            onChange={(e) => setCustomVolRaw(e.target.value)}
            className="min-h-[36px] w-16 rounded-lg border border-slate-700 bg-slate-950 px-2 text-xs font-bold text-slate-100 tabular-nums"
          />
          <span className="text-[11px] text-slate-400">cL ·</span>
          <input
            type="text"
            inputMode="decimal"
            value={customAbvRaw}
            onChange={(e) => setCustomAbvRaw(e.target.value)}
            className="min-h-[36px] w-14 rounded-lg border border-slate-700 bg-slate-950 px-2 text-xs font-bold text-slate-100 tabular-nums"
          />
          <span className="text-[11px] text-slate-400">°</span>
          <button
            type="button"
            onClick={addCustomDrink}
            className="ml-auto inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-sky-400/60 bg-sky-500/20 px-2.5 py-1 text-[11px] font-bold text-sky-100 active:scale-95"
          >
            <Plus className="h-3.5 w-3.5" />
            Ajouter
          </button>
        </div>

        {/* Liste des verres saisis */}
        {drinks.length > 0 && (
          <div className="space-y-1.5">
            {drinks.map((d) => (
              <div
                key={d.id}
                className="flex items-center justify-between gap-2 rounded-xl border border-slate-800 bg-slate-950/70 px-3 py-2 text-xs"
              >
                <div>
                  <p className="font-semibold text-slate-100">{d.label}</p>
                  <p className="text-[10px] text-slate-400 tabular-nums">
                    {Math.round(computeGramsOfEthanol(d.volumeCl, d.abvPercent, d.count) * 10) / 10} g éthanol pur
                  </p>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => changeDrinkCount(d.id, -1)}
                    aria-label="Retirer un verre"
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-700 bg-slate-900 text-slate-200 active:scale-95"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="w-6 text-center text-sm font-bold tabular-nums text-slate-50">
                    {d.count}
                  </span>
                  <button
                    type="button"
                    onClick={() => changeDrinkCount(d.id, 1)}
                    aria-label="Ajouter un verre"
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-700 bg-slate-900 text-slate-200 active:scale-95"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Timing */}
      <section className="grid gap-3 rounded-2xl border border-slate-800 bg-slate-900/70 p-3.5 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label className="text-[11px] font-semibold text-slate-400">
            Début de consommation (il y a X h)
          </label>
          <div className="flex flex-wrap items-center gap-1.5">
            <input
              type="text"
              inputMode="decimal"
              value={hoursFirstRaw}
              onChange={(e) => setHoursFirstRaw(e.target.value)}
              className="min-h-[40px] w-20 rounded-xl border border-slate-700 bg-slate-950 px-3 text-sm font-bold text-slate-100 tabular-nums"
            />
            {QUICK_HOURS.map((h) => (
              <button
                key={`f-${h}`}
                type="button"
                onClick={() => setHoursFirstRaw(h)}
                className={`min-h-[32px] rounded-lg border px-2 text-[11px] font-bold ${
                  hoursFirstRaw === h
                    ? 'border-sky-400 bg-sky-500/20 text-sky-100'
                    : 'border-slate-700 bg-slate-950 text-slate-400'
                }`}
              >
                {h}h
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-[11px] font-semibold text-slate-400">
            Dernier verre (il y a X h)
          </label>
          <div className="flex flex-wrap items-center gap-1.5">
            <input
              type="text"
              inputMode="decimal"
              value={hoursLastRaw}
              onChange={(e) => setHoursLastRaw(e.target.value)}
              className="min-h-[40px] w-20 rounded-xl border border-slate-700 bg-slate-950 px-3 text-sm font-bold text-slate-100 tabular-nums"
            />
            {QUICK_HOURS.map((h) => (
              <button
                key={`l-${h}`}
                type="button"
                onClick={() => setHoursLastRaw(h)}
                className={`min-h-[32px] rounded-lg border px-2 text-[11px] font-bold ${
                  hoursLastRaw === h
                    ? 'border-sky-400 bg-sky-500/20 text-sky-100'
                    : 'border-slate-700 bg-slate-950 text-slate-400'
                }`}
              >
                {h}h
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Résultat */}
      {result.error ? (
        <div className="rounded-2xl border border-rose-500/50 bg-rose-950/30 p-3.5 text-xs text-rose-200">
          <p className="flex items-center gap-1.5 font-semibold">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            {result.error}
          </p>
        </div>
      ) : (
        <section className="space-y-3 rounded-2xl border border-sky-500/45 bg-sky-950/25 p-4 text-xs text-sky-100">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wide text-sky-300">
                Alcoolémie actuelle estimée ({result.formulaUsed}, r = {result.diffusionCoeffR})
              </p>
              <p className="mt-0.5 text-3xl font-extrabold tabular-nums text-slate-50">
                {result.currentGPerLStandard.toFixed(2)} g/L
              </p>
              <p className="text-[11px] text-sky-200/90 tabular-nums">
                Fourchette prudente (0,10 g/L/h) : jusqu’à {result.currentGPerLConservative.toFixed(2)} g/L · Total : {result.totalGrams} g ({result.standardUnits} verres standard)
              </p>
            </div>
            {result.absorptionStillOngoing && (
              <span className="rounded-full border border-amber-400/60 bg-amber-500/20 px-2.5 py-1 text-[10px] font-bold uppercase text-amber-100">
                Absorption encore en cours
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            <div className="rounded-xl bg-slate-950/60 p-2.5">
              <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                Retour &lt; 0,50 g/L
              </p>
              <p className="mt-0.5 text-sm font-bold tabular-nums text-slate-50">
                {result.hoursTo050Standard > 0
                  ? `~${formatDurationH(result.hoursTo050Standard)}`
                  : 'Déjà atteint'}
              </p>
              {result.hoursTo050Standard > 0 && (
                <p className="mt-0.5 flex items-center gap-1 text-[11px] text-slate-300">
                  <Clock className="h-3 w-3" />≈ {result.clockTo050Standard} (prudent {result.clockTo050Conservative})
                </p>
              )}
            </div>

            <div className="rounded-xl bg-slate-950/60 p-2.5">
              <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                Retour &lt; 0,20 g/L
              </p>
              <p className="mt-0.5 text-sm font-bold tabular-nums text-slate-50">
                {result.hoursTo020Standard > 0
                  ? `~${formatDurationH(result.hoursTo020Standard)}`
                  : 'Déjà atteint'}
              </p>
              {result.hoursTo020Standard > 0 && (
                <p className="mt-0.5 flex items-center gap-1 text-[11px] text-slate-300">
                  <Clock className="h-3 w-3" />≈ {result.clockTo020Standard} (prudent {result.clockTo020Conservative})
                </p>
              )}
            </div>

            <div className="rounded-xl bg-slate-950/60 p-2.5">
              <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                Élimination complète (0,00)
              </p>
              <p className="mt-0.5 text-sm font-bold tabular-nums text-slate-50">
                {result.hoursTo000Standard > 0
                  ? `~${formatDurationH(result.hoursTo000Standard)}`
                  : 'Atteinte'}
              </p>
              {result.hoursTo000Standard > 0 && (
                <p className="mt-0.5 flex items-center gap-1 text-[11px] text-slate-300">
                  <Clock className="h-3 w-3" />≈ {result.clockTo000Standard} (prudent {result.clockTo000Conservative})
                </p>
              )}
            </div>
          </div>

          {/* Courbe d'élimination heure par heure */}
          <div className="space-y-1.5 rounded-xl bg-slate-950/55 p-3">
            <p className="text-[11px] font-bold uppercase tracking-wide text-slate-300">
              Projection heure par heure (ordre 0 · {result.eliminationRateStandard} g/L/h)
            </p>
            <div className="max-h-56 space-y-1 overflow-y-auto pr-1">
              {result.timeline.map((pt) => (
                <div key={pt.hourOffset} className="flex items-center gap-2 text-[11px] tabular-nums">
                  <span className="w-16 shrink-0 text-slate-400">{pt.clockLabel}</span>
                  <div className="relative h-2.5 flex-1 overflow-hidden rounded-full bg-slate-800">
                    <div
                      className="absolute inset-y-0 left-0 bg-amber-500/35"
                      style={{ width: `${Math.min(100, (pt.conservativeGPerL / maxBar) * 100)}%` }}
                    />
                    <div
                      className="absolute inset-y-0 left-0 bg-sky-400"
                      style={{ width: `${Math.min(100, (pt.standardGPerL / maxBar) * 100)}%` }}
                    />
                  </div>
                  <span className="w-14 shrink-0 text-right font-bold text-slate-100">
                    {pt.standardGPerL.toFixed(2)} g/L
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-amber-400/40 bg-amber-950/35 p-2.5 text-amber-100">
            <p className="flex items-start gap-1.5 leading-snug">
              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-300" />
              <span>
                Estimation théorique purement indicative : ne remplace JAMAIS un éthylomètre ni une
                alcoolémie veineuse, et ne constitue en aucun cas une autorisation de conduire.
              </span>
            </p>
          </div>
        </section>
      )}

      <SourceFooter
        sources={INTERP_ALCOHOL_PK.sources}
        lastVerifiedAt={INTERP_ALCOHOL_PK.lastVerifiedAt}
        isDemoPhase0={INTERP_ALCOHOL_PK.isDemoPhase0}
      />
    </div>
  );
}
