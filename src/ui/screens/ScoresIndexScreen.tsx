import { useMemo, useState } from 'react';
import { ArrowRight, ChevronDown, ChevronUp } from 'lucide-react';
import type {
  CalculatorBrick,
  ClinicalContext,
  InterpreterBrick,
  PopulationMode,
  Specialty,
} from '../../core/types/knowledge';
import { isRelevantForPopulation } from '../../core/registry/search';
import { ALL_CALCULATORS, ALL_INTERPRETERS } from '../../content/registry';
import {
  CALCULATOR_CATEGORY_LABELS,
  CONTEXT_LABELS,
  SPECIALTY_LABELS,
} from '../labels';

export type ScoresGroupingMode = 'specialty' | 'alpha' | 'context' | 'category';
export type ScoresToolKindFilter = 'all' | 'score' | 'calcul';

type ToolKind = 'score' | 'calcul';
type ScoreModuleItem = CalculatorBrick | InterpreterBrick;

interface ScoresIndexScreenProps {
  populationMode: PopulationMode;
  kindFilter: ScoresToolKindFilter;
  groupBy: ScoresGroupingMode;
  contextFilter: ClinicalContext | 'all';
  onChangeKindFilter: (filter: ScoresToolKindFilter) => void;
  onChangeGroupBy: (mode: ScoresGroupingMode) => void;
  onChangeContextFilter: (ctx: ClinicalContext | 'all') => void;
  onOpenBrick: (id: string) => void;
}

function resolveToolKind(item: ScoreModuleItem): ToolKind {
  if (item.type === 'interpreter') {
    return 'calcul';
  }
  if (item.toolKind) {
    return item.toolKind;
  }
  return item.category === 'formule' || item.category === 'estimation'
    ? 'calcul'
    : 'score';
}

function getCategoryLabel(item: ScoreModuleItem): string {
  if (item.type === 'interpreter') {
    return 'Outil interactif';
  }
  return CALCULATOR_CATEGORY_LABELS[item.category];
}

export function ScoresIndexScreen({
  populationMode,
  kindFilter,
  groupBy,
  contextFilter,
  onChangeKindFilter,
  onChangeGroupBy,
  onChangeContextFilter,
  onOpenBrick,
}: ScoresIndexScreenProps) {
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({});

  const baseItems = useMemo<ScoreModuleItem[]>(() => {
    const scoreInterpreters = ALL_INTERPRETERS.filter((i) => i.module === 'scores');
    return [...ALL_CALCULATORS, ...scoreInterpreters]
      .filter((item) => {
        if (!isRelevantForPopulation(item, populationMode)) return false;
        if (contextFilter !== 'all' && !item.contexts.includes(contextFilter)) return false;
        return true;
      })
      .sort((a, b) => a.title.localeCompare(b.title, 'fr'));
  }, [populationMode, contextFilter]);

  const counts = useMemo(() => {
    let scoreCount = 0;
    let calculCount = 0;
    for (const item of baseItems) {
      if (resolveToolKind(item) === 'score') scoreCount += 1;
      else calculCount += 1;
    }
    return { all: baseItems.length, score: scoreCount, calcul: calculCount };
  }, [baseItems]);

  const visibleItems = useMemo(() => {
    if (kindFilter === 'all') return baseItems;
    return baseItems.filter((item) => resolveToolKind(item) === kindFilter);
  }, [baseItems, kindFilter]);

  const grouped = useMemo(() => {
    if (groupBy === 'alpha') {
      const title =
        kindFilter === 'score'
          ? 'Scores cliniques (A → Z)'
          : kindFilter === 'calcul'
            ? 'Calculs & outils interactifs (A → Z)'
            : 'Ordre alphabétique (A → Z)';
      return [{ label: title, items: visibleItems }];
    }

    const map = new Map<string, ScoreModuleItem[]>();

    for (const item of visibleItems) {
      let keys: string[] = [];
      if (groupBy === 'specialty') {
        // Spécialité principale uniquement pour éviter de dupliquer chaque outil sur plusieurs appareils
        const primary: Specialty = item.specialties[0] ?? 'general';
        keys = [SPECIALTY_LABELS[primary]];
      } else if (groupBy === 'context') {
        keys = item.contexts.map((ctx: ClinicalContext) => CONTEXT_LABELS[ctx]);
      } else {
        keys = [getCategoryLabel(item)];
      }

      for (const k of keys) {
        const arr = map.get(k) ?? [];
        arr.push(item);
        map.set(k, arr);
      }
    }

    return Array.from(map.entries())
      .sort((a, b) => a[0].localeCompare(b[0], 'fr'))
      .map(([label, items]) => ({
        label,
        items: items.sort((a, b) => a.title.localeCompare(b.title, 'fr')),
      }));
  }, [groupBy, kindFilter, visibleItems]);

  const viewModes: Array<{ id: ScoresGroupingMode; label: string }> = [
    { id: 'specialty', label: 'Appareil' },
    { id: 'alpha', label: 'A → Z' },
    { id: 'context', label: 'Contexte' },
    { id: 'category', label: 'Type' },
  ];

  const contexts: Array<{ id: ClinicalContext | 'all'; label: string }> = [
    { id: 'all', label: 'Tous contextes' },
    { id: 'urgences', label: 'Urgences' },
    { id: 'ambulatoire', label: 'MG / Ambu' },
    { id: 'rea-bloc', label: 'Réa / Bloc' },
  ];

  return (
    <div className="space-y-4">
      {/* Séparation explicite Scores vs Calculs (mémorisée au retour depuis une fiche) */}
      <div className="grid grid-cols-3 gap-1.5 rounded-2xl border border-slate-800 bg-slate-900/95 p-1">
        <button
          type="button"
          onClick={() => onChangeKindFilter('all')}
          className={`min-h-[42px] rounded-xl px-2 py-1.5 text-xs font-bold transition-colors ${
            kindFilter === 'all'
              ? 'bg-slate-700/80 text-slate-50 ring-1 ring-slate-500/70'
              : 'text-slate-400'
          }`}
        >
          Tout ({counts.all})
        </button>
        <button
          type="button"
          onClick={() => onChangeKindFilter('score')}
          className={`min-h-[42px] rounded-xl px-2 py-1.5 text-xs font-bold transition-colors ${
            kindFilter === 'score'
              ? 'bg-violet-500/25 text-violet-100 ring-1 ring-violet-400/60'
              : 'text-slate-400'
          }`}
        >
          Scores ({counts.score})
        </button>
        <button
          type="button"
          onClick={() => onChangeKindFilter('calcul')}
          className={`min-h-[42px] rounded-xl px-2 py-1.5 text-xs font-bold transition-colors ${
            kindFilter === 'calcul'
              ? 'bg-sky-500/25 text-sky-100 ring-1 ring-sky-400/60'
              : 'text-slate-400'
          }`}
        >
          Calculs ({counts.calcul})
        </button>
      </div>

      {/* Vues interchangeables en 1 tap */}
      <div className="grid grid-cols-4 gap-1 rounded-2xl border border-slate-800 bg-slate-900/90 p-1">
        {viewModes.map((vm) => (
          <button
            key={vm.id}
            type="button"
            onClick={() => onChangeGroupBy(vm.id)}
            className={`min-h-[38px] rounded-xl px-2 py-1.5 text-xs font-bold transition-colors ${
              groupBy === vm.id
                ? 'bg-violet-500/25 text-violet-100 ring-1 ring-violet-400/50'
                : 'text-slate-400'
            }`}
          >
            {vm.label}
          </button>
        ))}
      </div>

      {/* Filtre de contexte combinable */}
      <div className="flex flex-wrap gap-1.5">
        {contexts.map((ctx) => (
          <button
            key={ctx.id}
            type="button"
            onClick={() => onChangeContextFilter(ctx.id)}
            className={`min-h-[34px] rounded-xl border px-3 py-1 text-xs font-semibold ${
              contextFilter === ctx.id
                ? 'border-sky-400/60 bg-sky-500/15 text-sky-200'
                : 'border-slate-800 bg-slate-900/60 text-slate-400'
            }`}
          >
            {ctx.label}
          </button>
        ))}
      </div>

      {/* Liste groupée (sections repliées par défaut) */}
      <div className="space-y-2.5">
        {grouped.length > 1 && (
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => {
                const allOpen = grouped.every((g) => Boolean(openGroups[g.label]));
                if (allOpen) {
                  setOpenGroups({});
                } else {
                  const next: Record<string, boolean> = {};
                  for (const g of grouped) next[g.label] = true;
                  setOpenGroups(next);
                }
              }}
              className="rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-1 text-[11px] font-semibold text-violet-300 active:scale-95"
            >
              {grouped.every((g) => Boolean(openGroups[g.label]))
                ? 'Tout replier'
                : 'Tout déplier'}
            </button>
          </div>
        )}
        {grouped.map((section) => {
          const isOpen = groupBy === 'alpha' || Boolean(openGroups[section.label]);
          return (
            <section
              key={section.label}
              className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/50"
            >
              <button
                type="button"
                onClick={() =>
                  setOpenGroups((prev) => ({
                    ...prev,
                    [section.label]: !isOpen,
                  }))
                }
                className="flex min-h-[48px] w-full items-center justify-between gap-2 px-4 py-3 text-left transition-colors hover:bg-slate-800/40"
              >
                <span className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-violet-300/95">
                  <span>{section.label}</span>
                  <span className="rounded-full bg-slate-800 px-2 py-0.5 text-[10px] font-semibold text-slate-300">
                    {section.items.length}
                  </span>
                </span>
                {isOpen ? (
                  <ChevronUp className="h-4 w-4 shrink-0 text-slate-400" />
                ) : (
                  <ChevronDown className="h-4 w-4 shrink-0 text-slate-400" />
                )}
              </button>
              {isOpen && (
                <div className="space-y-2 border-t border-slate-800/70 p-2.5">
                  {section.items.map((item) => {
                    const kind = resolveToolKind(item);
                    return (
                      <button
                        key={`${section.label}-${item.id}`}
                        type="button"
                        onClick={() => onOpenBrick(item.id)}
                        className="flex w-full items-center justify-between gap-3 rounded-2xl border border-slate-800 bg-slate-900/75 p-4 text-left transition-colors hover:border-slate-700 active:scale-[0.99]"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span
                              className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                                kind === 'score'
                                  ? 'bg-violet-500/20 text-violet-200'
                                  : 'bg-sky-500/20 text-sky-200'
                              }`}
                            >
                              {kind === 'score' ? 'Score' : 'Calcul'}
                            </span>
                            <span className="rounded-full bg-slate-800 px-2 py-0.5 text-[10px] font-medium text-slate-300">
                              {getCategoryLabel(item)}
                            </span>
                            {item.type === 'calculator' && item.callableInline && (
                              <span className="rounded-full bg-slate-800/70 px-2 py-0.5 text-[10px] text-slate-400">
                                Appelable inline
                              </span>
                            )}
                          </div>
                          <h4 className="mt-1 text-sm font-bold text-slate-100">{item.title}</h4>
                          <p className="mt-0.5 text-xs text-slate-400">{item.subtitle}</p>
                        </div>
                        <ArrowRight className="h-5 w-5 shrink-0 text-slate-500" />
                      </button>
                    );
                  })}
                </div>
              )}
            </section>
          );
        })}

        {visibleItems.length === 0 && (
          <p className="rounded-2xl border border-dashed border-slate-800 p-6 text-center text-xs text-slate-400">
            Aucun outil ne correspond à ces filtres dans le mode{' '}
            {populationMode === 'pediatric' ? 'Pédiatrie' : 'Adulte'}.
          </p>
        )}
      </div>
    </div>
  );
}
