import { useState } from 'react';
import { Baby, Calculator, CheckSquare, RotateCcw, Square } from 'lucide-react';
import type { PopulationMode, SheetBrick } from '../../core/types/knowledge';
import { getPediatricBand, type PediatricAgeBandId } from '../../core/pediatrics/vitalNorms';
import { matchesPopulation } from '../../core/registry/search';
import { CALCULATORS_BY_ID } from '../../content/registry';
import { ZoomTree } from '../../ui/components/ZoomTree';
import { RelatedLinksSection } from '../../ui/components/RelatedLinksSection';
import { SourceFooter } from '../../ui/components/SourceFooter';

interface SheetEngineProps {
  sheet: SheetBrick;
  populationMode: PopulationMode;
  pediatricBandId: PediatricAgeBandId;
  onNavigateBrick: (id: string) => void;
  onInvokeTool: (toolId: string) => void;
}

const BLOCK_TONE_STYLES = {
  default: 'border-slate-800 bg-slate-900/50',
  danger: 'border-rose-500/40 bg-rose-950/20',
  info: 'border-sky-500/35 bg-sky-950/20',
  action: 'border-teal-500/40 bg-teal-950/20',
  pediatric: 'border-fuchsia-500/45 bg-fuchsia-950/25',
} as const;

export function SheetEngine({
  sheet,
  populationMode,
  pediatricBandId,
  onNavigateBrick,
  onInvokeTool,
}: SheetEngineProps) {
  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>({});
  const pedBand = populationMode === 'pediatric' ? getPediatricBand(pediatricBandId) : null;

  const filteredBlocks = sheet.blocks.filter((b) =>
    matchesPopulation(b.population, populationMode),
  );

  // En mode Pédiatrie, remonter les blocs spécifiquement pédiatriques tout en haut
  const visibleBlocks =
    populationMode === 'pediatric'
      ? [
          ...filteredBlocks.filter((b) => b.population === 'pediatric'),
          ...filteredBlocks.filter((b) => b.population !== 'pediatric'),
        ]
      : filteredBlocks;

  const toggleCheck = (id: string) => {
    setCheckedItems((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="space-y-4">
      {/* Bandeau résumé 3 secondes */}
      <div className="rounded-2xl border border-sky-500/30 bg-sky-950/25 p-4">
        <p className="text-sm leading-relaxed text-slate-100">{sheet.summaryBanner}</p>

        {sheet.quickToolIds && sheet.quickToolIds.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-2">
            {sheet.quickToolIds.map((toolId) => {
              const calc = CALCULATORS_BY_ID.get(toolId);
              if (!calc) return null;
              return (
                <button
                  key={toolId}
                  type="button"
                  onClick={() => onInvokeTool(toolId)}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-violet-400/45 bg-violet-500/20 px-3.5 py-2 text-xs font-semibold text-violet-100 active:scale-95"
                >
                  <Calculator className="h-4 w-4 text-violet-300" />
                  {calc.shortTitle ?? calc.title}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Encart pédiatrique dynamique adapté à la tranche d'âge */}
      {pedBand && (
        <div className="rounded-2xl border border-fuchsia-500/50 bg-fuchsia-950/30 p-3.5 space-y-2">
          <div className="flex items-center gap-1.5 text-xs font-bold text-fuchsia-200">
            <Baby className="h-4 w-4 text-fuchsia-300" />
            <span>Repères adaptés — {pedBand.label}</span>
          </div>

          {sheet.id === 'sheet-tachycardie' && (
            <div className="grid grid-cols-3 gap-2 text-xs">
              <div className="rounded-xl bg-slate-950/60 p-2">
                <p className="text-[10px] text-fuchsia-300/80">FC normale</p>
                <p className="font-bold text-slate-100 tabular-nums">{pedBand.hr.normalRange}</p>
              </div>
              <div className="rounded-xl bg-slate-950/60 p-2">
                <p className="text-[10px] text-rose-300">Tachycardie / TSV</p>
                <p className="font-bold text-rose-200 tabular-nums">
                  &gt; {pedBand.hr.tachycardiaThreshold} (TSV &gt; {pedBand.hr.svtAlertThreshold})
                </p>
              </div>
              <div className="rounded-xl bg-slate-950/60 p-2">
                <p className="text-[10px] text-fuchsia-300/80">PAS min (PALS)</p>
                <p className="font-bold text-slate-100 tabular-nums">≥ {pedBand.sbp.hypotensionThreshold} mmHg</p>
              </div>
            </div>
          )}

          {sheet.id === 'sheet-hypoxie-aigue' && (
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="rounded-xl bg-slate-950/60 p-2">
                <p className="text-[10px] text-fuchsia-300/80">FR normale ({pedBand.shortLabel})</p>
                <p className="font-bold text-slate-100 tabular-nums">{pedBand.rr.normalRange}</p>
              </div>
              <div className="rounded-xl bg-slate-950/60 p-2">
                <p className="text-[10px] text-amber-300">Seuil de polypnée</p>
                <p className="font-bold text-amber-200 tabular-nums">&gt; {pedBand.rr.tachypneaThreshold} /min</p>
              </div>
            </div>
          )}

          {sheet.id !== 'sheet-tachycardie' && sheet.id !== 'sheet-hypoxie-aigue' && (
            <div className="grid grid-cols-3 gap-2 text-xs">
              <div className="rounded-xl bg-slate-950/60 p-2">
                <p className="text-[10px] text-fuchsia-300/80">FC normale</p>
                <p className="font-bold text-slate-100 tabular-nums">{pedBand.hr.normalRange}</p>
              </div>
              <div className="rounded-xl bg-slate-950/60 p-2">
                <p className="text-[10px] text-fuchsia-300/80">FR normale</p>
                <p className="font-bold text-slate-100 tabular-nums">{pedBand.rr.normalRange}</p>
              </div>
              <div className="rounded-xl bg-slate-950/60 p-2">
                <p className="text-[10px] text-fuchsia-300/80">PAS min</p>
                <p className="font-bold text-slate-100 tabular-nums">≥ {pedBand.sbp.hypotensionThreshold} mmHg</p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Blocs structurés */}
      <div className="space-y-3.5">
        {visibleBlocks.map((block) => {
          const tone = block.tone ?? 'default';
          const totalChecklist = block.checklist?.length ?? 0;
          const checkedCount =
            block.checklist?.filter((item) => checkedItems[item.id]).length ?? 0;

          return (
            <section
              key={block.id}
              className={`rounded-2xl border p-4 ${BLOCK_TONE_STYLES[tone]}`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    {block.number !== undefined && (
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-slate-800 text-xs font-bold text-sky-300 tabular-nums">
                        {block.number}
                      </span>
                    )}
                    <h2 className="text-base font-bold text-slate-100">{block.title}</h2>
                  </div>
                  {block.subtitle && (
                    <p className="mt-1 text-xs text-slate-400">{block.subtitle}</p>
                  )}
                </div>

                {totalChecklist > 0 && (
                  <div className="flex items-center gap-2">
                    <span className="rounded-lg bg-teal-500/20 px-2 py-1 text-xs font-bold text-teal-200 tabular-nums">
                      {checkedCount}/{totalChecklist}
                    </span>
                    {checkedCount > 0 && (
                      <button
                        type="button"
                        onClick={() => setCheckedItems({})}
                        className="rounded-lg bg-slate-800 p-1.5 text-slate-300"
                        title="Réinitialiser la check-list"
                        aria-label="Réinitialiser la check-list"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* Check-list matériel interactivement cochable */}
              {block.checklist && block.checklist.length > 0 && (
                <div className="mt-3 space-y-2">
                  {block.checklist.map((item) => {
                    const isChecked = Boolean(checkedItems[item.id]);
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => toggleCheck(item.id)}
                        className={`flex min-h-[48px] w-full items-start gap-3 rounded-xl border p-3 text-left transition-colors ${
                          isChecked
                            ? 'border-teal-500/50 bg-teal-500/15 text-slate-400'
                            : 'border-slate-800 bg-slate-950/60 text-slate-100'
                        }`}
                      >
                        {isChecked ? (
                          <CheckSquare className="mt-0.5 h-5 w-5 shrink-0 text-teal-400" />
                        ) : (
                          <Square className="mt-0.5 h-5 w-5 shrink-0 text-slate-500" />
                        )}
                        <div className="flex-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            {item.category && (
                              <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-slate-300">
                                {item.category}
                              </span>
                            )}
                            <span
                              className={`text-sm font-medium ${
                                isChecked ? 'line-through' : ''
                              }`}
                            >
                              {item.label}
                            </span>
                          </div>
                          {item.note && (
                            <p className="mt-1 text-xs text-slate-400">{item.note}</p>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Arbre fractal (ZoomNode[]) */}
              {block.nodes && block.nodes.length > 0 && (
                <div className="mt-3">
                  <ZoomTree
                    nodes={block.nodes}
                    populationMode={populationMode}
                    onNavigateBrick={onNavigateBrick}
                    onInvokeTool={onInvokeTool}
                  />
                </div>
              )}
            </section>
          );
        })}
      </div>

      <RelatedLinksSection
        brickId={sheet.id}
        onNavigateBrick={onNavigateBrick}
        onInvokeTool={onInvokeTool}
      />

      <SourceFooter
        sources={sheet.sources}
        lastVerifiedAt={sheet.lastVerifiedAt}
        isDemoPhase0={sheet.isDemoPhase0}
      />
    </div>
  );
}
