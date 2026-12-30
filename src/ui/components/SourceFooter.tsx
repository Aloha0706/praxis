import { BookOpen, CalendarCheck2, FlaskConical } from 'lucide-react';
import type { EvidenceSource } from '../../core/types/knowledge';
import { PHASE0_DEMO_BANNER } from '../../core/config';

interface SourceFooterProps {
  sources: EvidenceSource[];
  lastVerifiedAt: string;
  isDemoPhase0?: boolean;
}

export function SourceFooter({
  sources,
  lastVerifiedAt,
  isDemoPhase0 = false,
}: SourceFooterProps) {
  return (
    <section className="mt-6 space-y-3 rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
      {isDemoPhase0 && (
        <div className="flex items-start gap-2.5 rounded-xl border border-amber-500/35 bg-amber-500/10 p-3 text-xs text-amber-200">
          <FlaskConical className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
          <p className="leading-relaxed">{PHASE0_DEMO_BANNER}</p>
        </div>
      )}

      <div className="flex items-center justify-between gap-2 text-xs text-slate-400">
        <span className="inline-flex items-center gap-1.5 font-semibold uppercase tracking-wide text-slate-300">
          <BookOpen className="h-3.5 w-3.5 text-sky-400" />
          Sources EBM ({sources.length})
        </span>
        <span className="inline-flex items-center gap-1 text-slate-400">
          <CalendarCheck2 className="h-3.5 w-3.5" />
          Vérifié le {lastVerifiedAt}
        </span>
      </div>

      <ul className="space-y-2 text-xs text-slate-300">
        {sources.map((src, idx) => (
          <li
            key={`${src.title}-${idx}`}
            className="rounded-xl border border-slate-800/80 bg-slate-950/60 p-2.5"
          >
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="rounded-md bg-sky-500/15 px-1.5 py-0.5 font-semibold text-sky-300 tabular-nums">
                {src.publicationYear}
              </span>
              <span className="font-medium text-slate-200">{src.organizationOrJournal}</span>
              {src.evidenceType && (
                <span className="rounded-md bg-slate-800 px-1.5 py-0.5 text-[11px] text-slate-400">
                  {src.evidenceType}
                </span>
              )}
            </div>
            <p className="mt-1 text-slate-400">{src.title}</p>
            {src.pmidOrDoi && (
              <p className="mt-0.5 font-mono text-[11px] text-slate-500">
                Réf : {src.pmidOrDoi}
              </p>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
