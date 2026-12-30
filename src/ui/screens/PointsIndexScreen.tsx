import { useMemo, useState } from 'react';
import { ArrowRight, Calculator, ChevronDown, ChevronUp } from 'lucide-react';
import type { InterpreterBrick, PopulationMode, SheetBrick, Specialty } from '../../core/types/knowledge';
import { isRelevantForPopulation } from '../../core/registry/search';
import { ALL_INTERPRETERS, ALL_SHEETS } from '../../content/registry';
import { BRICK_TYPE_COLORS, BRICK_TYPE_LABELS, SPECIALTY_LABELS } from '../labels';

export type PointsTypeFilter =
  | 'all'
  | 'point-d-appel'
  | 'situation'
  | 'geste'
  | 'protocole';

interface PointsIndexScreenProps {
  populationMode: PopulationMode;
  typeFilter: PointsTypeFilter;
  onChangeTypeFilter: (filter: PointsTypeFilter) => void;
  onOpenBrick: (id: string) => void;
}

function getPrimarySpecialtyLabel(item: SheetBrick | InterpreterBrick): string {
  const primary: Specialty = item.specialties[0] ?? 'general';
  return SPECIALTY_LABELS[primary];
}

export function PointsIndexScreen({
  populationMode,
  typeFilter,
  onChangeTypeFilter,
  onOpenBrick,
}: PointsIndexScreenProps) {
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({});

  const filteredItems = useMemo<Array<SheetBrick | InterpreterBrick>>(() => {
    const moduleInterpreters = ALL_INTERPRETERS.filter((i) => i.module === 'points-d-appel');
    const combined: Array<SheetBrick | InterpreterBrick> = [...ALL_SHEETS, ...moduleInterpreters];
    return combined
      .filter((item) => {
        if (item.type === 'semiologie') return false;
        if (!isRelevantForPopulation(item, populationMode)) return false;
        if (typeFilter === 'all') return true;
        if (item.type === 'interpreter') {
          if (item.interpreterId === 'vaccines') return typeFilter === 'protocole';
          return typeFilter === 'geste';
        }
        return item.type === typeFilter;
      })
      .sort((a, b) => a.title.localeCompare(b.title, 'fr'));
  }, [populationMode, typeFilter]);

  const groupedBySpecialty = useMemo(() => {
    const map = new Map<string, Array<SheetBrick | InterpreterBrick>>();
    for (const item of filteredItems) {
      const label = getPrimarySpecialtyLabel(item);
      const list = map.get(label) ?? [];
      list.push(item);
      map.set(label, list);
    }

    return Array.from(map.entries())
      .sort((a, b) => a[0].localeCompare(b[0], 'fr'))
      .map(([label, items]) => ({
        label,
        items: items.sort((a, b) => a.title.localeCompare(b.title, 'fr')),
      }));
  }, [filteredItems]);

  const filterButtons: Array<{ id: PointsTypeFilter; label: string }> = [
    { id: 'all', label: 'Tout' },
    { id: 'point-d-appel', label: 'Points d’appel' },
    { id: 'situation', label: 'Situations / CAT' },
    { id: 'geste', label: 'Gestes / Modules' },
    { id: 'protocole', label: 'Protocoles / Pense-bêtes' },
  ];

  const allOpen =
    groupedBySpecialty.length > 0 &&
    groupedBySpecialty.every((g) => Boolean(openGroups[g.label]));

  const toggleAllGroups = () => {
    if (allOpen) {
      setOpenGroups({});
    } else {
      const next: Record<string, boolean> = {};
      for (const g of groupedBySpecialty) next[g.label] = true;
      setOpenGroups(next);
    }
  };

  const renderItemCard = (item: SheetBrick | InterpreterBrick) => (
    <button
      key={item.id}
      type="button"
      onClick={() => onOpenBrick(item.id)}
      className="flex w-full items-start justify-between gap-3 rounded-2xl border border-slate-800 bg-slate-900/75 p-4 text-left transition-colors hover:border-slate-700 active:scale-[0.99]"
    >
      <div className="min-w-0 flex-1 space-y-1.5">
        <div className="flex flex-wrap items-center gap-1.5">
          <span
            className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${BRICK_TYPE_COLORS[item.type]}`}
          >
            {BRICK_TYPE_LABELS[item.type]}
          </span>
          {item.specialties.slice(0, 2).map((sp) => (
            <span
              key={sp}
              className="rounded-full bg-slate-800 px-2 py-0.5 text-[10px] text-slate-400"
            >
              {SPECIALTY_LABELS[sp]}
            </span>
          ))}
          {item.type !== 'interpreter' && item.quickToolIds && item.quickToolIds.length > 0 && (
            <span className="inline-flex items-center gap-1 rounded-full bg-violet-500/15 px-2 py-0.5 text-[10px] font-medium text-violet-300">
              <Calculator className="h-3 w-3" />
              {item.quickToolIds.length} outil{item.quickToolIds.length > 1 ? 's' : ''}
            </span>
          )}
        </div>

        <h3 className="text-base font-bold text-slate-100">{item.title}</h3>
        <p className="text-xs leading-relaxed text-slate-400">{item.subtitle}</p>
      </div>

      <ArrowRight className="mt-1 h-5 w-5 shrink-0 text-slate-500" />
    </button>
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-1.5">
        {filterButtons.map((btn) => (
          <button
            key={btn.id}
            type="button"
            onClick={() => onChangeTypeFilter(btn.id)}
            className={`min-h-[38px] rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors ${
              typeFilter === btn.id
                ? 'border-sky-400 bg-sky-500/20 text-sky-100'
                : 'border-slate-800 bg-slate-900/70 text-slate-400'
            }`}
          >
            {btn.label}
          </button>
        ))}
      </div>

      {/* Sections regroupées par appareil / spécialité principale (repliées par défaut) */}
      {groupedBySpecialty.length > 0 && (
        <div className="space-y-2.5">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={toggleAllGroups}
              className="rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-1 text-[11px] font-semibold text-sky-300 active:scale-95"
            >
              {allOpen ? 'Tout replier' : 'Tout déplier'}
            </button>
          </div>
          {groupedBySpecialty.map((section) => {
            const isOpen = Boolean(openGroups[section.label]);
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
                  <span className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-sky-300/95">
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
                  <div className="space-y-2.5 border-t border-slate-800/70 p-2.5">
                    {section.items.map(renderItemCard)}
                  </div>
                )}
              </section>
            );
          })}
        </div>
      )}

      {filteredItems.length === 0 && (
        <p className="rounded-2xl border border-dashed border-slate-800 p-6 text-center text-xs text-slate-400">
          Aucune fiche ne correspond à ce filtre dans le mode{' '}
          {populationMode === 'pediatric' ? 'Pédiatrie' : 'Adulte'}.
        </p>
      )}
    </div>
  );
}
