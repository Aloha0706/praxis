import type { PopulationMode } from '../types/knowledge';

/**
 * Stockage local minimal réservé aux préférences utilisateur uniquement.
 * AUCUNE donnée patient, valeur biologique saisie ou historique clinique n'est jamais persisté.
 */

const STORAGE_KEY = 'praxis.preferences.v1';

export interface UserPreferences {
  favorites: string[];
  recentIds: string[];
  populationMode: PopulationMode;
}

const DEFAULT_PREFERENCES: UserPreferences = {
  favorites: [],
  recentIds: [],
  populationMode: 'adult',
};

export function loadPreferences(): UserPreferences {
  if (typeof window === 'undefined') {
    return DEFAULT_PREFERENCES;
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return DEFAULT_PREFERENCES;
    }
    const parsed = JSON.parse(raw) as Partial<UserPreferences>;
    return {
      favorites: Array.isArray(parsed.favorites)
        ? parsed.favorites.filter((x): x is string => typeof x === 'string')
        : [],
      recentIds: Array.isArray(parsed.recentIds)
        ? parsed.recentIds.filter((x): x is string => typeof x === 'string').slice(0, 8)
        : [],
      populationMode: parsed.populationMode === 'pediatric' ? 'pediatric' : 'adult',
    };
  } catch {
    return DEFAULT_PREFERENCES;
  }
}

export function savePreferences(prefs: UserPreferences): void {
  if (typeof window === 'undefined') {
    return;
  }
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // Stockage indisponible (mode privé strict) — on ignore silencieusement
  }
}
