import { useMemo } from 'react';
import {
  Activity,
  Baby,
  Bug,
  Calculator,
  Compass,
  Droplets,
  GraduationCap,
  Heart,
  Pill,
  Search,
  ShieldAlert,
  Siren,
  Star,
  Clock,
} from 'lucide-react';
import {
  PUBLIC_DISCLAIMER_TEXT,
  PUBLIC_DISCLAIMER_TITLE,
  SHOW_PUBLIC_DISCLAIMER,
} from '../../core/config';
import type { ModuleTileId, PopulationMode } from '../../core/types/knowledge';
import { isRelevantForPopulation } from '../../core/registry/search';
import { ALL_CALCULATORS, ALL_INTERPRETERS, ALL_SHEETS, BIO_PARAMS, getBrickById } from '../../content/registry';
import { BRICK_TYPE_COLORS, BRICK_TYPE_LABELS } from '../labels';

interface HomeScreenProps {
  populationMode: PopulationMode;
  favorites: string[];
  recentIds: string[];
  onOpenTile: (tile: ModuleTileId) => void;
  onOpenSearch: () => void;
  onOpenBrick: (id: string) => void;
}

export function HomeScreen({
  populationMode,
  favorites,
  recentIds,
  onOpenTile,
  onOpenSearch,
  onOpenBrick,
}: HomeScreenProps) {
  const { pointsCount, semioCount, scoresCount } = useMemo(() => {
    const pts =
      ALL_SHEETS.filter(
        (s) => s.type !== 'semiologie' && isRelevantForPopulation(s, populationMode),
      ).length +
      ALL_INTERPRETERS.filter(
        (i) => i.module === 'points-d-appel' && isRelevantForPopulation(i, populationMode),
      ).length;
    const sem = ALL_SHEETS.filter(
      (s) => s.type === 'semiologie' && isRelevantForPopulation(s, populationMode),
    ).length;
    const sco =
      ALL_CALCULATORS.filter((c) => isRelevantForPopulation(c, populationMode)).length +
      ALL_INTERPRETERS.filter(
        (i) => i.module === 'scores' && isRelevantForPopulation(i, populationMode),
      ).length;
    return { pointsCount: pts, semioCount: sem, scoresCount: sco };
  }, [populationMode]);

  const tiles: Array<{
    id: ModuleTileId;
    title: string;
    subtitle: string;
    countLabel: string;
    icon: typeof Compass;
    accent: string;
  }> = [
    {
      id: 'points-d-appel',
      title: 'Points d’appel & situations',
      subtitle: 'Signes, CAT, gestes, protocoles',
      countLabel: `${pointsCount} fiches`,
      icon: Compass,
      accent: 'from-sky-500/20 to-indigo-500/10 border-sky-500/35 text-sky-300',
    },
    {
      id: 'bio',
      title: 'Bio combinatoire',
      subtitle: 'A↔B · Gazométrie ABG/VBG',
      countLabel: `${BIO_PARAMS.length} param. + ABG`,
      icon: Droplets,
      accent: 'from-rose-500/20 to-fuchsia-500/10 border-rose-500/35 text-rose-300',
    },
    {
      id: 'scores',
      title: 'Scores & calculs',
      subtitle: 'Scores, calculs & brûlures',
      countLabel: `${scoresCount} outils`,
      icon: Calculator,
      accent: 'from-violet-500/20 to-purple-500/10 border-violet-500/35 text-violet-300',
    },
    {
      id: 'ecg',
      title: 'ECG',
      subtitle: 'Mesures + lecture FRACHI',
      countLabel: 'QTc + FRACHI',
      icon: Activity,
      accent: 'from-emerald-500/20 to-teal-500/10 border-emerald-500/35 text-emerald-300',
    },
    {
      id: 'grossesse',
      title: 'Grossesse & Allaitement',
      subtitle: 'T1–T3, datation, CRAT, urgences',
      countLabel: 'Suivi + Urg.',
      icon: Heart,
      accent: 'from-pink-500/20 to-rose-500/10 border-pink-500/35 text-pink-300',
    },
    {
      id: 'pediatrie',
      title: 'Pédiatrie',
      subtitle: 'Développement, PC, sens, vaccins',
      countLabel: '0–18 + Vacc.',
      icon: Baby,
      accent: 'from-fuchsia-500/20 to-purple-500/10 border-fuchsia-500/35 text-fuchsia-300',
    },
    {
      id: 'pedagogie',
      title: 'Pédagogie & Sémiologie',
      subtitle: 'Sémio, anamnèse, examens (LR)',
      countLabel: `${semioCount} sémio + LR`,
      icon: GraduationCap,
      accent: 'from-amber-500/20 to-orange-500/10 border-amber-500/35 text-amber-300',
    },
    {
      id: 'antibiotherapie',
      title: 'Antibiothérapie',
      subtitle: 'Spectres, antifong., antivir., AMS',
      countLabel: 'SPILF · HAS',
      icon: Bug,
      accent: 'from-teal-500/20 to-emerald-500/10 border-teal-500/35 text-teal-300',
    },
    {
      id: 'dechocage',
      title: 'Déchocage',
      subtitle: 'Abord X-ABCDE, sauvetage & RCP',
      countLabel: 'X-ABCDE · RCP',
      icon: Siren,
      accent: 'from-red-500/25 to-rose-500/10 border-red-500/40 text-red-300',
    },
    {
      id: 'pharmacologie',
      title: 'Pharmacologie',
      subtitle: 'PK/PD, doses, dilutions & PSE',
      countLabel: '36 mol. + PSE',
      icon: Pill,
      accent: 'from-indigo-500/25 to-violet-500/10 border-indigo-500/40 text-indigo-300',
    },
  ];

  const favoriteBricks = useMemo(
    () =>
      favorites
        .map((id) => getBrickById(id))
        .filter((b): b is NonNullable<typeof b> => Boolean(b)),
    [favorites],
  );

  const recentBricks = useMemo(
    () =>
      recentIds
        .map((id) => getBrickById(id))
        .filter((b): b is NonNullable<typeof b> => Boolean(b))
        .slice(0, 4),
    [recentIds],
  );

  return (
    <div className="space-y-5">
      {/* Avertissement public (masqué en usage perso tant que SHOW_PUBLIC_DISCLAIMER === false) */}
      {SHOW_PUBLIC_DISCLAIMER && (
        <div className="rounded-2xl border border-amber-500/50 bg-amber-950/35 p-3.5 text-xs text-amber-100">
          <div className="flex items-start gap-2">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
            <div>
              <p className="font-bold">{PUBLIC_DISCLAIMER_TITLE}</p>
              <p className="mt-1 font-medium leading-relaxed">{PUBLIC_DISCLAIMER_TEXT}</p>
            </div>
          </div>
        </div>
      )}

      {/* Recherche instantanée universelle (« Règle des 3 secondes ») */}
      <button
        type="button"
        onClick={onOpenSearch}
        className="flex min-h-[52px] w-full items-center gap-3 rounded-2xl border border-slate-700/80 bg-slate-900/90 px-4 text-left text-sm text-slate-400 shadow-inner transition-colors hover:border-sky-500/50"
      >
        <Search className="h-5 w-5 shrink-0 text-sky-400" />
        <span className="truncate">
          Rechercher (ex. « ep », « hnf », « vaccins », « wellens »)…
        </span>
      </button>

      {populationMode === 'pediatric' && (
        <div className="rounded-2xl border border-fuchsia-500/45 bg-fuchsia-950/30 px-3.5 py-2.5 text-xs text-fuchsia-200">
          <span className="font-bold">Mode Pédiatrie actif :</span> affichage des normes,
          repères et blocs pédiatriques ; les scores strictement adultes sont masqués.
        </div>
      )}

      {/* 4 tuiles actives épurées */}
      <section className="grid grid-cols-2 gap-3">
        {tiles.map((tile) => {
          const Icon = tile.icon;
          return (
            <button
              key={tile.id}
              type="button"
              onClick={() => onOpenTile(tile.id)}
              className={`flex min-h-[132px] flex-col justify-between rounded-3xl border bg-gradient-to-br p-4 text-left transition-transform active:scale-[0.98] ${tile.accent}`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-slate-950/60">
                  <Icon className="h-5 w-5" />
                </span>
                <span className="rounded-full bg-slate-950/60 px-2 py-0.5 text-[10px] font-semibold text-slate-300">
                  {tile.countLabel}
                </span>
              </div>

              <div className="mt-3">
                <h2 className="text-sm font-bold leading-snug text-slate-100">
                  {tile.title}
                </h2>
                <p className="mt-0.5 text-[11px] leading-snug text-slate-300/85">
                  {tile.subtitle}
                </p>
              </div>
            </button>
          );
        })}
      </section>

      {/* Favoris épinglés */}
      {favoriteBricks.length > 0 && (
        <section className="space-y-2">
          <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-amber-300">
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
            Favoris épinglés
          </h3>
          <div className="flex flex-wrap gap-2">
            {favoriteBricks.map((brick) => (
              <button
                key={brick.id}
                type="button"
                onClick={() => onOpenBrick(brick.id)}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-amber-500/35 bg-amber-500/10 px-3 py-1.5 text-xs font-semibold text-amber-100 active:scale-95"
              >
                {brick.shortTitle ?? brick.title}
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Accès récents */}
      {recentBricks.length > 0 && (
        <section className="space-y-2">
          <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-400">
            <Clock className="h-3.5 w-3.5" />
            Consultés récemment
          </h3>
          <div className="space-y-2">
            {recentBricks.map((brick) => (
              <button
                key={brick.id}
                type="button"
                onClick={() => onOpenBrick(brick.id)}
                className="flex min-h-[52px] w-full items-center justify-between gap-2 rounded-2xl border border-slate-800 bg-slate-900/60 px-3.5 py-2.5 text-left active:scale-[0.99]"
              >
                <span className="truncate text-sm font-semibold text-slate-100">
                  {brick.title}
                </span>
                <span
                  className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-medium ${BRICK_TYPE_COLORS[brick.type]}`}
                >
                  {BRICK_TYPE_LABELS[brick.type]}
                </span>
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
