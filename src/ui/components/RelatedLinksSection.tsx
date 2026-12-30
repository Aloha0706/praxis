import { ArrowUpRight, Calculator, Network } from 'lucide-react';
import { getRelatedForBrick } from '../../content/registry';
import { BRICK_TYPE_COLORS, BRICK_TYPE_LABELS } from '../labels';

interface RelatedLinksSectionProps {
  brickId: string;
  onNavigateBrick: (id: string) => void;
  onInvokeTool: (toolId: string) => void;
}

export function RelatedLinksSection({
  brickId,
  onNavigateBrick,
  onInvokeTool,
}: RelatedLinksSectionProps) {
  const related = getRelatedForBrick(brickId);
  if (related.length === 0) {
    return null;
  }

  return (
    <section className="mt-6 space-y-2.5">
      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-400">
        <Network className="h-4 w-4 text-sky-400" />
        Liens dans le graphe ({related.length})
      </div>

      <div className="grid gap-2.5">
        {related.map((item) => {
          const isInlineCalc =
            item.brick.type === 'calculator' && item.brick.callableInline;

          return (
            <div
              key={`${item.direction}-${item.brick.id}-${item.relation}`}
              className="rounded-2xl border border-slate-800 bg-slate-900/75 p-3.5 transition-colors hover:border-slate-700"
            >
              <div className="flex items-start justify-between gap-2">
                <button
                  type="button"
                  onClick={() => onNavigateBrick(item.brick.id)}
                  className="flex-1 text-left"
                >
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[11px] font-medium text-slate-400">
                      {item.relationLabel}
                    </span>
                    <span
                      className={`rounded-full border px-2 py-0.5 text-[10px] font-medium ${BRICK_TYPE_COLORS[item.brick.type]}`}
                    >
                      {BRICK_TYPE_LABELS[item.brick.type]}
                    </span>
                  </div>
                  <div className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-slate-100">
                    <span>{item.brick.title}</span>
                    <ArrowUpRight className="h-4 w-4 shrink-0 text-slate-500" />
                  </div>
                </button>

                {isInlineCalc && (
                  <button
                    type="button"
                    onClick={() => onInvokeTool(item.brick.id)}
                    className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-xl border border-violet-500/40 bg-violet-500/15 px-3 py-1.5 text-xs font-semibold text-violet-200 active:scale-95"
                  >
                    <Calculator className="h-3.5 w-3.5" />
                    Ouvrir ici
                  </button>
                )}
              </div>

              <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                <span className="font-semibold text-slate-300">Pourquoi : </span>
                {item.why}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
