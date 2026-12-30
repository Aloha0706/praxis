import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  Copy,
  GraduationCap,
  ScanSearch,
  Search,
  ShieldAlert,
} from 'lucide-react';
import type { PopulationMode } from '../../core/types/knowledge';
import {
  IMAGING_CATEGORY_LABELS,
  IMAGING_GUIDES,
  IMAGING_SOURCES,
  type ImagingCategory,
} from './imagingData';
import { SourceFooter } from '../../ui/components/SourceFooter';

interface ImagingEngineViewProps {
  pedagogyMode: boolean;
  populationMode: PopulationMode;
  initialGuideIds?: string[];
  contextLabel?: string;
}

type ImagingSubTab = 'protocols' | 'safety';

export function ImagingEngineView({
  pedagogyMode,
  populationMode,
  initialGuideIds,
  contextLabel,
}: ImagingEngineViewProps) {
  const hasContext = Boolean(initialGuideIds && initialGuideIds.length > 0);
  const [subTab, setSubTab] = useState<ImagingSubTab>('protocols');
  const [contextFilterActive, setContextFilterActive] = useState<boolean>(hasContext);
  const [query, setQuery] = useState('');
  const [catFilter, setCatFilter] = useState<ImagingCategory | 'all'>('all');
  const [openId, setOpenId] = useState<string | null>(
    initialGuideIds && initialGuideIds.length > 0 ? initialGuideIds[0]! : null,
  );
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filteredGuides = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = IMAGING_GUIDES.filter((g) => {
      if (populationMode === 'pediatric' && g.population === 'adult') return false;
      if (populationMode === 'adult' && g.population === 'pediatric') return false;
      if (contextFilterActive && initialGuideIds && !initialGuideIds.includes(g.id)) return false;
      if (catFilter !== 'all' && g.category !== catFilter) return false;
      if (!q) return true;
      const haystack = `${g.title} ${g.firstLineExam} ${g.pediatricFocus ?? ''} ${g.keywords.join(' ')}`.toLowerCase();
      return haystack.includes(q);
    });
    if (populationMode === 'pediatric') {
      return [...list].sort((a, b) => {
        const aPeds = a.population === 'pediatric' ? 0 : 1;
        const bPeds = b.population === 'pediatric' ? 0 : 1;
        return aPeds - bPeds;
      });
    }
    return list;
  }, [query, catFilter, populationMode, contextFilterActive, initialGuideIds]);

  const copyTemplate = (id: string, text: string) => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(text).catch(() => {});
      setCopiedId(id);
      setTimeout(() => setCopiedId((curr) => (curr === id ? null : curr)), 1600);
    }
  };

  return (
    <div className="space-y-4">
      {/* 2 sous-onglets */}
      <div className="grid grid-cols-2 gap-1 rounded-2xl border border-slate-800 bg-slate-900/90 p-1">
        <button
          type="button"
          onClick={() => setSubTab('protocols')}
          className={`inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl px-2 text-xs font-bold transition-colors ${
            subTab === 'protocols'
              ? 'bg-cyan-500/20 text-cyan-100 ring-1 ring-cyan-400/50'
              : 'text-slate-400'
          }`}
        >
          <ScanSearch className="h-3.5 w-3.5" />
          Indications ({filteredGuides.length})
        </button>
        <button
          type="button"
          onClick={() => setSubTab('safety')}
          className={`inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl px-2 text-xs font-bold transition-colors ${
            subTab === 'safety'
              ? 'bg-amber-500/20 text-amber-100 ring-1 ring-amber-400/50'
              : 'text-slate-400'
          }`}
        >
          <ShieldAlert className="h-3.5 w-3.5" />
          Sécurité PDC & IRM
        </button>
      </div>

      {subTab === 'protocols' ? (
        <div className="space-y-3">
          {contextFilterActive && hasContext && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-cyan-400/55 bg-cyan-950/35 p-2.5 text-[11px] text-cyan-100">
              <p className="font-semibold">
                Examens ciblés pour : <span className="font-bold">{contextLabel ?? 'fiche sélectionnée'}</span>
              </p>
              <button
                type="button"
                onClick={() => setContextFilterActive(false)}
                className="rounded-lg border border-cyan-400/50 bg-cyan-500/20 px-2.5 py-1 text-[10px] font-bold text-cyan-100 active:scale-95"
              >
                Voir tous les protocoles
              </button>
            </div>
          )}
          {populationMode === 'pediatric' && (
            <p className="rounded-xl border border-fuchsia-400/50 bg-fuchsia-950/30 p-2.5 text-[11px] font-semibold text-fuchsia-100">
              Mode Pédiatrie actif : protocoles adultes masqués, indications pédiatriques prioritaires en tête.
            </p>
          )}
          {/* Recherche + filtres */}
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Rechercher (ex. EP, HSA, dissection, appendicite, IRM…)"
              className="min-h-[42px] w-full rounded-xl border border-slate-800 bg-slate-950 pl-9 pr-3 text-xs text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
            />
          </div>

          <div className="flex gap-1.5 overflow-x-auto pb-1">
            <button
              type="button"
              onClick={() => setCatFilter('all')}
              className={`min-h-[32px] shrink-0 rounded-xl border px-2.5 text-[11px] font-semibold ${
                catFilter === 'all'
                  ? 'border-cyan-400/60 bg-cyan-500/20 text-cyan-100'
                  : 'border-slate-800 bg-slate-900 text-slate-400'
              }`}
            >
              Tout
            </button>
            {(Object.keys(IMAGING_CATEGORY_LABELS) as ImagingCategory[]).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCatFilter(cat)}
                className={`min-h-[32px] shrink-0 rounded-xl border px-2.5 text-[11px] font-semibold ${
                  catFilter === cat
                    ? 'border-cyan-400/60 bg-cyan-500/20 text-cyan-100'
                    : 'border-slate-800 bg-slate-900 text-slate-400'
                }`}
              >
                {IMAGING_CATEGORY_LABELS[cat]}
              </button>
            ))}
          </div>

          <div className="space-y-2.5">
            {filteredGuides.map((guide) => {
              const isOpen = openId === guide.id;
              return (
                <article
                  key={guide.id}
                  className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/70"
                >
                  <button
                    type="button"
                    onClick={() => setOpenId(isOpen ? null : guide.id)}
                    className="flex w-full items-start justify-between gap-2 p-3.5 text-left"
                  >
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="inline-block rounded-full bg-cyan-500/15 px-2 py-0.5 text-[10px] font-semibold text-cyan-200">
                          {IMAGING_CATEGORY_LABELS[guide.category]}
                        </span>
                        <span className="rounded-md bg-emerald-500/20 px-1.5 py-0.5 text-[10px] font-bold text-emerald-200 tabular-nums">
                          Se {guide.sensitivity}
                        </span>
                        <span className="rounded-md bg-sky-500/20 px-1.5 py-0.5 text-[10px] font-bold text-sky-200 tabular-nums">
                          Sp {guide.specificity}
                        </span>
                      </div>
                      <h3 className="text-sm font-bold text-slate-100">{guide.title}</h3>
                      <p className="text-[11px] text-slate-400">{guide.firstLineExam}</p>
                    </div>
                    {isOpen ? (
                      <ChevronUp className="mt-1 h-4 w-4 shrink-0 text-slate-400" />
                    ) : (
                      <ChevronDown className="mt-1 h-4 w-4 shrink-0 text-slate-400" />
                    )}
                  </button>

                  {isOpen && (
                    <div className="space-y-2.5 border-t border-slate-800 p-3.5 text-xs">
                      {populationMode === 'pediatric' && guide.pediatricFocus && (
                        <div className="rounded-xl border border-fuchsia-400/50 bg-fuchsia-950/30 p-2.5 text-fuchsia-100">
                          <p className="font-bold text-fuchsia-200">Priorité pédiatrique</p>
                          <p className="mt-0.5 leading-relaxed">{guide.pediatricFocus}</p>
                        </div>
                      )}
                      <div className="rounded-xl border border-cyan-500/35 bg-cyan-950/20 p-2.5 space-y-1">
                        <p className="font-bold text-cyan-100">
                          Injection & Temps : {guide.injectionAndPhase}
                        </p>
                        <p className="text-slate-200 leading-relaxed">{guide.whyThisPhase}</p>
                      </div>

                      <div>
                        <p className="font-bold text-slate-100">Ce qu’on recherche exactement</p>
                        <ul className="mt-1 list-disc space-y-1 pl-4 text-slate-200 leading-relaxed">
                          {guide.whatToLookFor.map((item, idx) => (
                            <li key={idx}>{item}</li>
                          ))}
                        </ul>
                      </div>

                      <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-2.5">
                        <p className="font-bold text-slate-200">Alternatives (grossesse / IRC / pédiatrie)</p>
                        <p className="mt-0.5 text-slate-300 leading-relaxed">{guide.alternatives}</p>
                      </div>

                      <div className="rounded-xl border border-indigo-500/35 bg-indigo-950/20 p-2.5 space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <p className="font-bold text-indigo-200">Modèle de demande radio</p>
                          <button
                            type="button"
                            onClick={() => copyTemplate(guide.id, guide.requestTemplate)}
                            className="inline-flex items-center gap-1 rounded-lg bg-indigo-500/20 px-2 py-1 text-[10px] font-bold text-indigo-100 active:scale-95"
                          >
                            <Copy className="h-3 w-3" />
                            {copiedId === guide.id ? 'Copié !' : 'Copier'}
                          </button>
                        </div>
                        <p className="font-mono text-[11px] text-slate-200 leading-relaxed">
                          {guide.requestTemplate}
                        </p>
                      </div>

                      {pedagogyMode && (
                        <div className="rounded-xl border border-amber-400/45 bg-amber-950/25 p-2.5 text-amber-100">
                          <p className="flex items-center gap-1.5 font-bold text-amber-200">
                            <GraduationCap className="h-3.5 w-3.5" />
                            Note pédagogique
                          </p>
                          <p className="mt-1 leading-relaxed">{guide.pedagogicalPearl}</p>
                        </div>
                      )}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
          <SourceFooter sources={IMAGING_SOURCES} lastVerifiedAt="2026-12-29" isDemoPhase0 />
        </div>
      ) : (
        <div className="space-y-3 text-xs">
          <section className="rounded-2xl border border-sky-500/40 bg-sky-950/20 p-4 space-y-2.5">
            <h3 className="text-sm font-bold text-sky-100">
              Néphropathie de contraste : qu’en est-il RÉELLEMENT ? (ACR/NKF 2020 · AMACING · PRESERVE)
            </h3>
            <div className="rounded-xl border border-sky-400/35 bg-slate-950/60 p-2.5 space-y-1">
              <p className="font-bold text-sky-200">
                1. CA-AKI (associée) ≠ CI-AKI (induite par le produit)
              </p>
              <p className="text-slate-200 leading-relaxed">
                Le risque réel de néphropathie <span className="font-semibold">induite</span> par un PDC iodé IV a été{' '}
                <span className="font-bold">très largement surestimé</span> dans les anciennes études sans groupe contrôle (sepsis, choc, hypovolémie ou médicaments néphrotoxiques expliquent la majorité des hausses de créatinine observées après un scanner !).
              </p>
            </div>
            <ul className="list-disc space-y-1.5 pl-4 text-slate-200 leading-relaxed">
              <li>
                <span className="font-semibold">DFG ≥ 45 mL/min :</span> risque réel quasi nul (~0 %) → <span className="font-semibold">aucune précaution rénale</span> nécessaire.
              </li>
              <li>
                <span className="font-semibold">DFG 30 – 44 mL/min :</span> risque très faible (~0–2 %). Essai <em>AMACING</em> (<em>Lancet</em> 2017) : pas de bénéfice démontré d’une hydratation IV systématique chez ces patients stables !
              </li>
              <li>
                <span className="font-semibold">DFG &lt; 30 mL/min ou IRA :</span> risque modéré (~5–15 %, à pondérer par le terrain) → <span className="font-semibold">hydratation isotonique (NaCl 0,9 %)</span> si pas de surcharge/OAP, volume minimal de PDC, arrêt transitoire des AINS.
              </li>
              <li>
                <span className="font-bold text-rose-200">Règle d’or absolue :</span> ne JAMAIS refuser ni retarder un scanner injecté d’urgence vitale (AVC, dissection, EP massive, choc, polytrauma) pour la créatinine ou le DFG !
              </li>
              <li>
                <span className="font-semibold text-amber-200">Ce qui NE marche PAS :</span> N-acétylcystéine (Mucomyst®) et bicarbonate de sodium n’apportent AUCUNE supériorité vs NaCl 0,9 % (essai <em>PRESERVE</em>, <em>NEJM</em> 2018). L’hémodialyse prophylactique est inutile.
              </li>
              <li>
                <span className="font-semibold">Metformine :</span> maintenir si DFG ≥ 30 mL/min (en injection IV standard) ; suspendre le jour de l’injection si DFG &lt; 30 ou IRA, reprise à 48 h après contrôle de la créatinine.
              </li>
            </ul>
          </section>

          <section className="rounded-2xl border border-amber-500/40 bg-amber-950/20 p-4 space-y-1.5">
            <h3 className="flex items-center gap-1.5 text-sm font-bold text-amber-100">
              <AlertTriangle className="h-4 w-4 shrink-0 text-amber-300" />
              Allergie aux PDC (démontons le mythe !)
            </h3>
            <ul className="list-disc space-y-1 pl-4 text-slate-200 leading-relaxed">
              <li>
                <span className="font-semibold">FAUX mythe :</span> « allergie aux fruits de mer / Bétadine = allergie à l’iode » → aucune allergie croisée avec les PDC iodés !
              </li>
              <li>
                Seul compte un <span className="font-semibold">ATCD de réaction allergique vraie documentée à un PDC</span> (urticaire généralisée, bronchospasme, anaphylaxie → bilan allergologique + changement de molécule).
              </li>
            </ul>
          </section>

          <section className="rounded-2xl border border-pink-500/40 bg-pink-950/20 p-4 space-y-1.5">
            <h3 className="text-sm font-bold text-pink-100">Grossesse & Allaitement (CRAT / ESUR)</h3>
            <ul className="list-disc space-y-1 pl-4 text-slate-200 leading-relaxed">
              <li>
                <span className="font-semibold">Grossesse :</span> privilégier écho et IRM sans gadolinium. Si urgence vitale (EP, dissection, polytrauma), le scanner injecté reste autorisé (bilan thyroïdien néonatal systématique à J5–J10 déjà couvert par Guthrie). Éviter le gadolinium sauf nécessité absolue.
              </li>
              <li>
                <span className="font-semibold">Allaitement :</span> passage lacté négligeable des PDC iodés et gadolinés → <span className="font-bold">aucun arrêt de l’allaitement nécessaire</span> !
              </li>
            </ul>
          </section>

          <section className="rounded-2xl border border-rose-500/40 bg-rose-950/20 p-4 space-y-1.5">
            <h3 className="text-sm font-bold text-rose-100">Contre-indications IRM à vérifier</h3>
            <ul className="list-disc space-y-1 pl-4 text-slate-200 leading-relaxed">
              <li>Pace-maker / défibrillateur (vérifier compatibilité IRM-conditionnelle exacte !).</li>
              <li>Corps étranger métallique intra-oculaire ou clips neurochirurgicaux anciens non compatibles.</li>
              <li>Implants cochléaires, neurostimulateurs, certaines valves/prothèses récentes (carte implant).</li>
            </ul>
          </section>
          <SourceFooter sources={IMAGING_SOURCES} lastVerifiedAt="2026-12-29" isDemoPhase0 />
        </div>
      )}
    </div>
  );
}
