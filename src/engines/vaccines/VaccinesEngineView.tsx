import { useMemo, useState } from 'react';
import { Calendar, Search, ShieldCheck, Syringe } from 'lucide-react';
import type { PopulationMode } from '../../core/types/knowledge';
import {
  VACCINE_AUDIENCE_TABS,
  VACCINE_CALENDAR_VINTAGE,
  VACCINE_ENTRIES,
  type VaccineAudienceId,
  type VaccineStatus,
} from './vaccinesData';

interface VaccinesEngineViewProps {
  populationMode: PopulationMode;
}

const STATUS_BADGE: Record<VaccineStatus, { label: string; cls: string }> = {
  obligatoire: {
    label: 'Obligatoire',
    cls: 'border-rose-500/50 bg-rose-500/20 text-rose-100',
  },
  recommande: {
    label: 'Recommandé',
    cls: 'border-sky-500/50 bg-sky-500/20 text-sky-100',
  },
  anticorps: {
    label: 'Anticorps monoclonal',
    cls: 'border-fuchsia-500/50 bg-fuchsia-500/20 text-fuchsia-100',
  },
};

function normalize(str: string): string {
  return str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

export function VaccinesEngineView({ populationMode }: VaccinesEngineViewProps) {
  const [audience, setAudience] = useState<VaccineAudienceId>(
    populationMode === 'pediatric' ? 'nourrisson' : 'adulte',
  );
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = normalize(query.trim());
    return VACCINE_ENTRIES.filter((entry) => {
      if (!q && entry.audience !== audience) return false;
      if (!q) return true;
      const haystack = normalize(
        [
          entry.ageLabel,
          entry.diseases,
          entry.schedule,
          ...entry.commercialNames,
          ...entry.keywords,
          ...entry.keyNotes,
        ].join(' '),
      );
      return haystack.includes(q);
    });
  }, [audience, query]);

  return (
    <div className="space-y-4">
      {/* Bandeau millésime */}
      <div className="flex items-start gap-2.5 rounded-2xl border border-emerald-500/45 bg-emerald-950/30 p-3.5 text-xs text-emerald-100">
        <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
        <div>
          <p className="font-bold">{VACCINE_CALENDAR_VINTAGE}</p>
          <p className="mt-0.5 text-[11px] text-emerald-200/80">
            Noms commerciaux usuels prescriptibles en France. Toujours vérifier les AMM/disponibilités et contre-indications spécifiques (immunodépression, grossesse, allergie).
          </p>
        </div>
      </div>

      {/* Recherche rapide */}
      <div className="relative">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Filtrer (ex. Bexsero, Prevenar 20, Shingrix, grossesse…)"
          className="min-h-[46px] w-full rounded-2xl border border-slate-700/80 bg-slate-900/90 pl-10 pr-4 text-sm text-slate-100 placeholder:text-slate-500 focus:border-emerald-400 focus:outline-none"
        />
      </div>

      {/* Onglets de tranche d'âge */}
      {!query.trim() && (
        <div className="flex flex-wrap gap-1.5">
          {VACCINE_AUDIENCE_TABS.map((tab) => {
            const active = tab.id === audience;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setAudience(tab.id)}
                className={`min-h-[36px] rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors ${
                  active
                    ? 'border-emerald-400 bg-emerald-500/20 text-emerald-100'
                    : 'border-slate-800 bg-slate-900/70 text-slate-400'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      )}

      {/* Liste des vaccins */}
      <div className="space-y-3">
        {filtered.map((entry) => {
          const badge = STATUS_BADGE[entry.status];
          return (
            <article
              key={entry.id}
              className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 space-y-2.5"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="space-y-0.5">
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wide text-emerald-300">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    {entry.ageLabel}
                  </span>
                  <h3 className="text-sm font-extrabold text-slate-100">
                    {entry.diseases}
                  </h3>
                </div>
                <span className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-bold ${badge.cls}`}>
                  {badge.label}
                </span>
              </div>

              {/* Noms commerciaux */}
              <div className="flex flex-wrap items-center gap-1.5">
                <Syringe className="h-3.5 w-3.5 text-slate-400" />
                {entry.commercialNames.map((name) => (
                  <span
                    key={name}
                    className="rounded-lg border border-violet-500/35 bg-violet-500/15 px-2 py-0.5 text-xs font-bold text-violet-100"
                  >
                    {name}
                  </span>
                ))}
              </div>

              <p className="text-xs leading-relaxed text-slate-200">
                <span className="font-semibold text-slate-100">Schéma : </span>
                {entry.schedule}
              </p>

              <ul className="list-disc space-y-1 pl-4 text-xs text-slate-300">
                {entry.keyNotes.map((n, i) => (
                  <li key={i}>{n}</li>
                ))}
              </ul>
            </article>
          );
        })}

        {filtered.length === 0 && (
          <p className="rounded-2xl border border-dashed border-slate-800 p-6 text-center text-xs text-slate-400">
            Aucun vaccin ne correspond à « {query} ».
          </p>
        )}
      </div>
    </div>
  );
}
