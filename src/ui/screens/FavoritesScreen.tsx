import { ArrowRight, Star } from 'lucide-react';
import { getBrickById } from '../../content/registry';
import { BRICK_TYPE_COLORS, BRICK_TYPE_LABELS } from '../labels';

interface FavoritesScreenProps {
  favorites: string[];
  onOpenBrick: (id: string) => void;
  onToggleFavorite: (id: string) => void;
}

export function FavoritesScreen({
  favorites,
  onOpenBrick,
  onToggleFavorite,
}: FavoritesScreenProps) {
  const items = favorites
    .map((id) => getBrickById(id))
    .filter((b): b is NonNullable<typeof b> => Boolean(b));

  if (items.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-800 p-8 text-center">
        <Star className="mx-auto h-8 w-8 text-slate-600" />
        <h2 className="mt-3 text-sm font-bold text-slate-200">Aucun favori épinglé</h2>
        <p className="mt-1 text-xs leading-relaxed text-slate-400">
          Appuie sur l’étoile en haut d’un score, d’une fiche ou d’un geste pour le retrouver
          en 1 seconde depuis l’accueil.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-2.5">
      {items.map((brick) => (
        <div
          key={brick.id}
          className="flex items-center justify-between gap-2 rounded-2xl border border-slate-800 bg-slate-900/75 p-3.5"
        >
          <button
            type="button"
            onClick={() => onOpenBrick(brick.id)}
            className="min-w-0 flex-1 text-left"
          >
            <span
              className={`inline-block rounded-full border px-2 py-0.5 text-[10px] font-semibold ${BRICK_TYPE_COLORS[brick.type]}`}
            >
              {BRICK_TYPE_LABELS[brick.type]}
            </span>
            <p className="mt-1 truncate text-sm font-bold text-slate-100">{brick.title}</p>
            <p className="truncate text-xs text-slate-400">{brick.subtitle}</p>
          </button>

          <button
            type="button"
            onClick={() => onToggleFavorite(brick.id)}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 text-amber-400"
            aria-label="Retirer des favoris"
          >
            <Star className="h-4 w-4 fill-amber-400" />
          </button>
          <button
            type="button"
            onClick={() => onOpenBrick(brick.id)}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-800 text-slate-300"
            aria-label="Ouvrir"
          >
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      ))}
    </div>
  );
}
