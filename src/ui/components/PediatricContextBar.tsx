import { useMemo, useState } from 'react';
import { AlertCircle, Baby, ChevronDown, ChevronUp, Syringe } from 'lucide-react';
import {
  PEDIATRIC_AGE_BANDS,
  getPediatricBand,
  type PediatricAgeBandId,
} from '../../core/pediatrics/vitalNorms';
import { computePediatricDoses } from '../../core/pediatrics/pediatricDoses';
import { parseClinicalNumber } from '../../core/units/converter';

interface PediatricContextBarProps {
  bandId: PediatricAgeBandId;
  weightKgRaw: string;
  onChangeBand: (id: PediatricAgeBandId) => void;
  onChangeWeightRaw: (raw: string) => void;
}

/**
 * Bandeau éphémère affiché uniquement lorsque le Mode Pédiatrie est actif.
 * Permet de choisir l'âge en 1 tap (et le poids facultatif) pour adapter
 * dynamiquement les constantes, normes et doses d'urgence dans toute l'application.
 * Aucune valeur n'est jamais enregistrée dans localStorage.
 */
export function PediatricContextBar({
  bandId,
  weightKgRaw,
  onChangeBand,
  onChangeWeightRaw,
}: PediatricContextBarProps) {
  const [showAlerts, setShowAlerts] = useState(false);
  const [showDoses, setShowDoses] = useState(false);
  const band = getPediatricBand(bandId);

  const doseCalc = useMemo(() => {
    const trimmed = weightKgRaw.trim();
    if (trimmed.length === 0) {
      return {
        isEstimated: true,
        result: computePediatricDoses(band.estimatedWeightKg.typical, bandId),
      };
    }
    const parsed = parseClinicalNumber(trimmed);
    if (parsed === null || parsed === 'invalid') {
      return {
        isEstimated: false,
        result: { status: 'invalid' as const, reason: 'Saisie de poids invalide (ex. 12,5).' },
      };
    }
    return {
      isEstimated: false,
      result: computePediatricDoses(parsed, bandId),
    };
  }, [weightKgRaw, band.estimatedWeightKg.typical, bandId]);

  return (
    <section
      aria-label="Contexte pédiatrique"
      className="border-b border-fuchsia-500/35 bg-fuchsia-950/25 px-4 py-2.5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-xs font-bold text-fuchsia-200">
          <Baby className="h-4 w-4 shrink-0 text-fuchsia-300" />
          <span>{band.label}</span>
        </div>

        <div className="flex items-center gap-2">
          <label className="flex items-center gap-1.5 text-[11px] text-fuchsia-200/80">
            <span>Poids</span>
            <input
              type="text"
              inputMode="decimal"
              autoComplete="off"
              value={weightKgRaw}
              onChange={(e) => onChangeWeightRaw(e.target.value)}
              placeholder={`~${band.estimatedWeightKg.typical}`}
              className="h-7 w-16 rounded-lg border border-fuchsia-500/40 bg-slate-950/80 px-2 text-center text-xs font-bold text-fuchsia-100 tabular-nums placeholder:font-normal placeholder:text-fuchsia-300/40 focus:border-fuchsia-400 focus:outline-none"
              aria-label="Poids de l'enfant en kilogrammes"
            />
            <span className="font-semibold text-fuchsia-300">kg</span>
          </label>
        </div>
      </div>

      {/* Sélecteur de tranche d'âge en 1 tap */}
      <div className="mt-2 flex gap-1.5 overflow-x-auto pb-1">
        {PEDIATRIC_AGE_BANDS.map((b) => {
          const active = b.id === bandId;
          return (
            <button
              key={b.id}
              type="button"
              onClick={() => onChangeBand(b.id)}
              className={`min-h-[32px] shrink-0 rounded-xl border px-2.5 py-1 text-[11px] font-bold transition-colors active:scale-95 ${
                active
                  ? 'border-fuchsia-400 bg-fuchsia-500 text-slate-950'
                  : 'border-fuchsia-500/30 bg-slate-950/60 text-fuchsia-200/90 hover:border-fuchsia-400/60'
              }`}
            >
              {b.shortLabel}
            </button>
          );
        })}
      </div>

      {/* Constantes clés adaptées à la tranche */}
      <div className="mt-2 grid grid-cols-4 gap-1.5 text-center">
        <div className="rounded-xl border border-fuchsia-500/20 bg-slate-950/60 px-1.5 py-1.5">
          <p className="text-[10px] font-medium text-fuchsia-300/80">FC (/min)</p>
          <p className="text-[11px] font-bold text-slate-100 tabular-nums">
            {band.hr.normalRange.replace(' /min', '')}
          </p>
          <p className="text-[9px] text-rose-300 tabular-nums">
            ↑ &gt; {band.hr.tachycardiaThreshold}
          </p>
        </div>

        <div className="rounded-xl border border-fuchsia-500/20 bg-slate-950/60 px-1.5 py-1.5">
          <p className="text-[10px] font-medium text-fuchsia-300/80">FR (/min)</p>
          <p className="text-[11px] font-bold text-slate-100 tabular-nums">
            {band.rr.normalRange.replace(' /min', '')}
          </p>
          <p className="text-[9px] text-amber-300 tabular-nums">
            ↑ &gt; {band.rr.tachypneaThreshold}
          </p>
        </div>

        <div className="rounded-xl border border-fuchsia-500/20 bg-slate-950/60 px-1.5 py-1.5">
          <p className="text-[10px] font-medium text-fuchsia-300/80">PAS min</p>
          <p className="text-[11px] font-bold text-slate-100 tabular-nums">
            ≥ {band.sbp.hypotensionThreshold}
          </p>
          <p className="text-[9px] text-slate-400">mmHg</p>
        </div>

        <div className="rounded-xl border border-fuchsia-500/20 bg-slate-950/60 px-1.5 py-1.5">
          <p className="text-[10px] font-medium text-fuchsia-300/80">Poids</p>
          <p className="text-[11px] font-bold text-slate-100 tabular-nums">
            {weightKgRaw.trim() ? `${weightKgRaw.trim()} kg` : `~${band.estimatedWeightKg.typical} kg`}
          </p>
          <p className="truncate text-[9px] text-slate-400">
            {weightKgRaw.trim() ? 'saisi' : band.estimatedWeightKg.range}
          </p>
        </div>
      </div>

      {/* Boutons dépliables : Vigilance & Doses urgences au poids */}
      <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setShowAlerts((v) => !v)}
            className="inline-flex items-center gap-1 text-[11px] font-semibold text-fuchsia-200 hover:text-fuchsia-100"
          >
            <AlertCircle className="h-3.5 w-3.5 text-fuchsia-300" />
            <span>Vigilance ({band.clinicalAlerts.length})</span>
            {showAlerts ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
          </button>

          <button
            type="button"
            onClick={() => setShowDoses((v) => !v)}
            className="inline-flex items-center gap-1 rounded-lg border border-fuchsia-400/40 bg-fuchsia-500/15 px-2 py-0.5 text-[11px] font-bold text-fuchsia-100 hover:bg-fuchsia-500/25 active:scale-95"
          >
            <Syringe className="h-3.5 w-3.5 text-fuchsia-300" />
            <span>Doses urgences au poids</span>
            {showDoses ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
          </button>
        </div>
        <span className="text-[10px] text-fuchsia-300/65">
          Éphémère — jamais enregistré
        </span>
      </div>

      {showAlerts && (
        <ul className="mt-2 list-disc space-y-1 rounded-xl border border-fuchsia-500/25 bg-slate-950/60 p-2.5 pl-6 text-[11px] leading-relaxed text-fuchsia-100">
          {band.clinicalAlerts.map((alert, i) => (
            <li key={i}>{alert}</li>
          ))}
        </ul>
      )}

      {showDoses && (
        <div className="mt-2 space-y-2 rounded-xl border border-fuchsia-500/35 bg-slate-950/75 p-2.5">
          {doseCalc.result.status === 'invalid' ? (
            <p className="text-xs font-semibold text-rose-300">{doseCalc.result.reason}</p>
          ) : (
            <>
              <p
                className={`rounded-lg px-2 py-1 text-[11px] font-semibold ${
                  doseCalc.isEstimated
                    ? 'bg-amber-950/50 text-amber-200 border border-amber-500/40'
                    : 'bg-emerald-950/40 text-emerald-200 border border-emerald-500/35'
                }`}
              >
                {doseCalc.isEstimated
                  ? `Basé sur le poids estimé (${doseCalc.result.weightKg} kg) — saisir le poids réel !`
                  : `Calculé pour ${doseCalc.result.weightKg} kg (poids saisi, plafonné aux doses adultes).`}
              </p>

              <div className="grid gap-1.5">
                {doseCalc.result.rows.map((row) => (
                  <div
                    key={row.id}
                    className={`rounded-lg border px-2.5 py-1.5 text-[11px] ${
                      row.contraindicated
                        ? 'border-rose-500/60 bg-rose-950/40 text-rose-100'
                        : row.tone === 'emergency'
                          ? 'border-amber-500/40 bg-amber-950/20 text-slate-100'
                          : 'border-slate-800 bg-slate-900/70 text-slate-200'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-1">
                      <span className="font-bold">{row.drug}</span>
                      <span
                        className={`font-extrabold tabular-nums ${
                          row.contraindicated
                            ? 'text-rose-300'
                            : row.tone === 'emergency'
                              ? 'text-amber-300'
                              : 'text-fuchsia-200'
                        }`}
                      >
                        {row.doseText}
                      </span>
                    </div>
                    <p className="text-[10px] text-slate-400">{row.indication} — {row.detail}</p>
                  </div>
                ))}
              </div>
              <p className="text-[10px] text-slate-500">
                Sources : ERC Paediatric Life Support 2021 / SFAR / SFP (à revérifier avant administration).
              </p>
            </>
          )}
        </div>
      )}
    </section>
  );
}
