import { useMemo, useState } from 'react';
import { ArrowRight, Search, X } from 'lucide-react';
import type { PopulationMode } from '../../core/types/knowledge';
import { searchBricks } from '../../core/registry/search';
import { ALL_BRICKS } from '../../content/registry';
import { BRICK_TYPE_COLORS, BRICK_TYPE_LABELS } from '../labels';

interface SearchScreenProps {
  populationMode: PopulationMode;
  onOpenBrick: (id: string) => void;
}

const SUGGESTIONS = ['ep', 'p/f', 'hypoxie', 'hemolyse', 'uree', 'abces', 'qtc'];

export function SearchScreen({ populationMode, onOpenBrick }: SearchScreenProps) {
  const [query, setQuery] = useState('');

  const hits = useMemo(
    () => searchBricks(ALL_BRICKS, query, populationMode),
    [query, populationMode],
  );

  return (
    <div className="space-y-4">
      <div className="relative">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-sky-400" />
        <input
          type="search"
          autoFocus
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Symptôme, score, bio, abréviation…"
          className="min-h-[52px] w-full rounded-2xl border border-slate-700 bg-slate-900 pl-11 pr-11 text-base text-slate-100 placeholder:text-slate-500 focus:border-sky-500 focus:outline-none"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery('')}
            className="absolute right-2.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-800"
            aria-label="Effacer la recherche"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {!query.trim() ? (
        <div className="space-y-2.5">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
            Exemples de recherche rapide (Phase 0)
          </p>
          <div className="flex flex-wrap gap-2">
            {SUGGESTIONS.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setQuery(s)}
                className="min-h-[38px] rounded-xl border border-slate-800 bg-slate-900/80 px-3 py-1.5 text-xs font-semibold text-sky-300 active:scale-95"
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      ) : hits.length > 0 ? (
        <div className="space-y-2">
          <p className="text-xs text-slate-400">
            {hits.length} résultat{hits.length > 1 ? 's' : ''}
          </p>
          {hits.map(({ brick, matchedKeyword }) => (
            <button
              key={brick.id}
              type="button"
              onClick={() => onOpenBrick(brick.id)}
              className="flex w-full items-center justify-between gap-3 rounded-2xl border border-slate-800 bg-slate-900/75 p-3.5 text-left active:scale-[0.99]"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span
                    className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${BRICK_TYPE_COLORS[brick.type]}`}
                  >
                    {BRICK_TYPE_LABELS[brick.type]}
                  </span>
                  {matchedKeyword && (
                    <span className="rounded-md bg-slate-800 px-1.5 py-0.5 text-[10px] text-slate-400">
                      mot-clé : {matchedKeyword}
                    </span>
                  )}
                </div>
                <p className="mt-1 text-sm font-bold text-slate-100">{brick.title}</p>
                <p className="truncate text-xs text-slate-400">{brick.subtitle}</p>
              </div>
              <ArrowRight className="h-4 w-4 shrink-0 text-slate-500" />
            </button>
          ))}
        </div>
      ) : (
        <p className="rounded-2xl border border-dashed border-slate-800 p-6 text-center text-xs text-slate-400">
          Aucun résultat pour « {query} » dans le squelette Phase 0.
        </p>
      )}
    </div>
  );
}
