import { Suspense, lazy } from 'react';
import { ArrowLeft, ExternalLink, X } from 'lucide-react';
import type {
  PopulationMode,
  RawCalculatorValues,
  SelectedUnitsMap,
} from '../../core/types/knowledge';
import type { PediatricAgeBandId } from '../../core/pediatrics/vitalNorms';
import { CALCULATORS_BY_ID, INTERPRETERS_BY_ID } from '../../content/registry';
import { CalculatorEngine } from '../../engines/calculator/CalculatorEngine';

const AbgEngineView = lazy(() =>
  import('../../engines/abg/AbgEngineView').then((m) => ({ default: m.AbgEngineView })),
);
const BurnsEngineView = lazy(() =>
  import('../../engines/burns/BurnsEngineView').then((m) => ({ default: m.BurnsEngineView })),
);
const TransfusionEngineView = lazy(() =>
  import('../../engines/transfusion/TransfusionEngineView').then((m) => ({
    default: m.TransfusionEngineView,
  })),
);
const VaccinesEngineView = lazy(() =>
  import('../../engines/vaccines/VaccinesEngineView').then((m) => ({
    default: m.VaccinesEngineView,
  })),
);

export interface ToolPrefill {
  values?: RawCalculatorValues;
  units?: SelectedUnitsMap;
}

interface ToolDrawerProps {
  toolStack: string[];
  toolPrefills?: Record<string, ToolPrefill>;
  populationMode: PopulationMode;
  pediatricBandId: PediatricAgeBandId;
  pediatricWeightKgRaw: string;
  onCloseAll: () => void;
  onPopTool: () => void;
  onPushTool: (toolId: string, prefill?: ToolPrefill) => void;
  onOpenFullPage: (brickId: string) => void;
}

/**
 * Tiroir d'invocation inline (« appeler un outil comme une fonction »).
 * Supporte les calculateurs ET les interpréteurs (ABG/VBG, Brûlures) par-dessus n'importe quelle fiche.
 */
export function ToolDrawer({
  toolStack,
  toolPrefills,
  populationMode,
  pediatricBandId,
  pediatricWeightKgRaw,
  onCloseAll,
  onPopTool,
  onPushTool,
  onOpenFullPage,
}: ToolDrawerProps) {
  const activeToolId = toolStack[toolStack.length - 1];
  if (!activeToolId) {
    return null;
  }

  const calculator = CALCULATORS_BY_ID.get(activeToolId);
  const interpreter = !calculator ? INTERPRETERS_BY_ID.get(activeToolId) : undefined;
  const activeBrick = calculator ?? interpreter;

  if (!activeBrick) {
    return null;
  }

  const prefill = toolPrefills?.[activeToolId];
  const engineKey = `${activeBrick.id}-${JSON.stringify(prefill ?? {})}`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/80 backdrop-blur-sm sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={activeBrick.title}
    >
      <div className="flex max-h-[90dvh] w-full max-w-lg flex-col rounded-t-3xl border border-slate-700/80 bg-[#090d16] shadow-2xl sm:rounded-3xl">
        {/* En-tête du tiroir */}
        <div className="flex items-center justify-between gap-2 border-b border-slate-800 px-4 py-3">
          <div className="flex items-center gap-2 min-w-0">
            {toolStack.length > 1 && (
              <button
                type="button"
                onClick={onPopTool}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-800 text-slate-200"
                aria-label="Outil précédent"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
            )}
            <div className="min-w-0">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-violet-300">
                {prefill ? 'Outil pré-rempli depuis la bio' : 'Outil appelé en surimpression'}
              </p>
              <h2 className="truncate text-sm font-bold text-slate-100">
                {activeBrick.title}
              </h2>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                onCloseAll();
                onOpenFullPage(activeBrick.id);
              }}
              className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-800/80 text-slate-300"
              title="Ouvrir en pleine page"
              aria-label="Ouvrir en pleine page"
            >
              <ExternalLink className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={onCloseAll}
              className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-800 text-slate-200"
              aria-label="Fermer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Corps scrollable */}
        <div className="overflow-y-auto p-4">
          {calculator && (
            <CalculatorEngine
              key={engineKey}
              calculator={calculator}
              compact
              initialValues={prefill?.values}
              initialUnits={prefill?.units}
              onNavigateBrick={(id) => {
                onCloseAll();
                onOpenFullPage(id);
              }}
              onInvokeTool={(tid) => onPushTool(tid)}
            />
          )}

          {interpreter && (
            <Suspense
              fallback={
                <div className="p-6 text-center text-xs text-slate-400">
                  Chargement…
                </div>
              }
            >
              {interpreter.interpreterId === 'abg' && (
                <AbgEngineView onInvokeTool={(tid) => onPushTool(tid)} />
              )}
              {interpreter.interpreterId === 'burns' && (
                <BurnsEngineView
                  populationMode={populationMode}
                  pediatricBandId={pediatricBandId}
                  pediatricWeightKgRaw={pediatricWeightKgRaw}
                  onNavigateBrick={(id) => {
                    onCloseAll();
                    onOpenFullPage(id);
                  }}
                />
              )}
              {interpreter.interpreterId === 'transfusion' && <TransfusionEngineView />}
              {interpreter.interpreterId === 'vaccines' && (
                <VaccinesEngineView populationMode={populationMode} />
              )}
            </Suspense>
          )}
        </div>
      </div>
    </div>
  );
}
