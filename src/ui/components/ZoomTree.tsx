import { useState } from 'react';
import { ArrowRight, Calculator, ChevronDown, ChevronRight } from 'lucide-react';
import type { PopulationMode, ZoomNode } from '../../core/types/knowledge';
import { matchesPopulation } from '../../core/registry/search';
import { CALCULATORS_BY_ID, getBrickById } from '../../content/registry';

interface ZoomTreeProps {
  nodes: ZoomNode[];
  populationMode: PopulationMode;
  onNavigateBrick: (id: string) => void;
  onInvokeTool: (toolId: string) => void;
  depth?: number;
}

const SEVERITY_BORDER: Record<NonNullable<ZoomNode['severity']>, string> = {
  neutral: 'border-slate-800 bg-slate-900/70',
  info: 'border-sky-500/30 bg-sky-950/20',
  warning: 'border-amber-500/35 bg-amber-950/20',
  critical: 'border-rose-500/45 bg-rose-950/25',
};

const BADGE_STYLE: Record<NonNullable<ZoomNode['severity']>, string> = {
  neutral: 'bg-slate-800 text-slate-300',
  info: 'bg-sky-500/20 text-sky-200',
  warning: 'bg-amber-500/20 text-amber-200',
  critical: 'bg-rose-500/25 text-rose-200',
};

export function ZoomTree({
  nodes,
  populationMode,
  onNavigateBrick,
  onInvokeTool,
  depth = 0,
}: ZoomTreeProps) {
  const visibleNodes = nodes.filter((n) => matchesPopulation(n.population, populationMode));

  if (visibleNodes.length === 0) {
    return null;
  }

  return (
    <div className={depth > 0 ? 'mt-2.5 space-y-2 border-l border-slate-700/80 pl-3' : 'space-y-2.5'}>
      {visibleNodes.map((node) => (
        <ZoomNodeCard
          key={node.id}
          node={node}
          populationMode={populationMode}
          onNavigateBrick={onNavigateBrick}
          onInvokeTool={onInvokeTool}
          depth={depth}
        />
      ))}
    </div>
  );
}

interface ZoomNodeCardProps {
  node: ZoomNode;
  populationMode: PopulationMode;
  onNavigateBrick: (id: string) => void;
  onInvokeTool: (toolId: string) => void;
  depth: number;
}

function ZoomNodeCard({
  node,
  populationMode,
  onNavigateBrick,
  onInvokeTool,
  depth,
}: ZoomNodeCardProps) {
  const hasZoomContent = Boolean(
    node.why ||
      (node.details && node.details.length > 0) ||
      (node.children && node.children.length > 0),
  );
  const [expanded, setExpanded] = useState(false);

  const sev = node.severity ?? 'neutral';
  const linkedBrick = node.linkToId ? getBrickById(node.linkToId) : undefined;

  return (
    <div className={`rounded-xl border p-3 transition-colors ${SEVERITY_BORDER[sev]}`}>
      <div className="flex items-start justify-between gap-2">
        <button
          type="button"
          onClick={() => {
            if (hasZoomContent) {
              setExpanded((prev) => !prev);
            }
          }}
          className={`flex flex-1 items-start gap-2 text-left ${
            hasZoomContent ? 'cursor-pointer' : 'cursor-default'
          }`}
        >
          {hasZoomContent && (
            <span className="mt-0.5 text-slate-400">
              {expanded ? (
                <ChevronDown className="h-4 w-4 text-sky-400" />
              ) : (
                <ChevronRight className="h-4 w-4" />
              )}
            </span>
          )}

          <div className="flex-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-sm font-semibold text-slate-100">{node.title}</span>
              {node.badge && (
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${BADGE_STYLE[sev]}`}
                >
                  {node.badge}
                </span>
              )}
              {hasZoomContent && !expanded && (
                <span className="text-[11px] font-medium text-sky-400/90">
                  Zoomer
                </span>
              )}
            </div>

            {node.summary && (
              <p className="mt-1 text-xs leading-relaxed text-slate-300">{node.summary}</p>
            )}
          </div>
        </button>
      </div>

      {/* Actions directes (Outils appelables inline + Saut dans le graphe) */}
      {(node.invokeToolIds?.length || linkedBrick) && (
        <div className="mt-2.5 flex flex-wrap gap-2">
          {node.invokeToolIds?.map((toolId) => {
            const calc = CALCULATORS_BY_ID.get(toolId);
            if (!calc) return null;
            return (
              <button
                key={toolId}
                type="button"
                onClick={() => onInvokeTool(toolId)}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-violet-500/40 bg-violet-500/15 px-3 py-1.5 text-xs font-semibold text-violet-200 active:scale-95"
              >
                <Calculator className="h-3.5 w-3.5" />
                {calc.shortTitle ?? calc.title}
              </button>
            );
          })}

          {linkedBrick && (
            <button
              type="button"
              onClick={() => onNavigateBrick(linkedBrick.id)}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-sky-500/35 bg-sky-500/15 px-3 py-1.5 text-xs font-semibold text-sky-200 active:scale-95"
            >
              <span>Voir : {linkedBrick.shortTitle ?? linkedBrick.title}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      )}

      {/* Niveau 2+ (Zoom fractal récursif) */}
      {expanded && hasZoomContent && (
        <div className="mt-3 space-y-2 border-t border-slate-800/80 pt-2.5">
          {node.why && (
            <p className="rounded-lg bg-slate-950/60 p-2.5 text-xs leading-relaxed text-slate-200">
              <span className="font-semibold text-sky-300">Pourquoi : </span>
              {node.why}
            </p>
          )}

          {node.details && node.details.length > 0 && (
            <ul className="space-y-1.5 pl-4 text-xs leading-relaxed text-slate-300 list-disc">
              {node.details.map((d, i) => (
                <li key={i}>{d}</li>
              ))}
            </ul>
          )}

          {node.children && node.children.length > 0 && (
            <ZoomTree
              nodes={node.children}
              populationMode={populationMode}
              onNavigateBrick={onNavigateBrick}
              onInvokeTool={onInvokeTool}
              depth={depth + 1}
            />
          )}
        </div>
      )}
    </div>
  );
}
