import { Suspense, lazy, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Baby,
  ChevronRight,
  Home,
  Search,
  Star,
  User,
} from 'lucide-react';
import { APP_NAME, APP_TAGLINE, APP_VERSION } from './core/config';
import type { ClinicalContext, ModuleTileId, PopulationMode } from './core/types/knowledge';
import {
  DEFAULT_PEDIATRIC_BAND_ID,
  type PediatricAgeBandId,
} from './core/pediatrics/vitalNorms';
import { loadPreferences, savePreferences } from './core/storage/preferences';
import { getBrickById } from './content/registry';
import { HomeScreen } from './ui/screens/HomeScreen';
import { PointsIndexScreen, type PointsTypeFilter } from './ui/screens/PointsIndexScreen';
import {
  ScoresIndexScreen,
  type ScoresGroupingMode,
  type ScoresToolKindFilter,
} from './ui/screens/ScoresIndexScreen';
import { FavoritesScreen } from './ui/screens/FavoritesScreen';
import { SearchScreen } from './ui/screens/SearchScreen';
import { CalculatorEngine } from './engines/calculator/CalculatorEngine';
import { ToolDrawer, type ToolPrefill } from './ui/components/ToolDrawer';
import { PediatricContextBar } from './ui/components/PediatricContextBar';
import { BRICK_TYPE_COLORS, BRICK_TYPE_LABELS } from './ui/labels';
import { SHEET_TO_IMAGING_IDS } from './engines/imaging/imagingData';

const SheetEngine = lazy(() =>
  import('./engines/sheet/SheetEngine').then((m) => ({ default: m.SheetEngine })),
);
const BioEngine = lazy(() =>
  import('./engines/bio/BioEngineView').then((m) => ({ default: m.BioEngine })),
);
const EcgEngine = lazy(() =>
  import('./engines/ecg/EcgEngine').then((m) => ({ default: m.EcgEngine })),
);
const AbgEngineView = lazy(() =>
  import('./engines/abg/AbgEngineView').then((m) => ({ default: m.AbgEngineView })),
);
const BurnsEngineView = lazy(() =>
  import('./engines/burns/BurnsEngineView').then((m) => ({ default: m.BurnsEngineView })),
);
const TransfusionEngineView = lazy(() =>
  import('./engines/transfusion/TransfusionEngineView').then((m) => ({
    default: m.TransfusionEngineView,
  })),
);
const VaccinesEngineView = lazy(() =>
  import('./engines/vaccines/VaccinesEngineView').then((m) => ({
    default: m.VaccinesEngineView,
  })),
);
const ToxPkEngineView = lazy(() =>
  import('./engines/tox/ToxPkEngineView').then((m) => ({
    default: m.ToxPkEngineView,
  })),
);
const AlcoholPkEngineView = lazy(() =>
  import('./engines/tox/AlcoholPkEngineView').then((m) => ({
    default: m.AlcoholPkEngineView,
  })),
);
const ParacetamolEngineView = lazy(() =>
  import('./engines/tox/ParacetamolEngineView').then((m) => ({
    default: m.ParacetamolEngineView,
  })),
);
const ImagingEngineView = lazy(() =>
  import('./engines/imaging/ImagingEngineView').then((m) => ({
    default: m.ImagingEngineView,
  })),
);
const PregnancyHubScreen = lazy(() =>
  import('./ui/screens/PregnancyHubScreen').then((m) => ({
    default: m.PregnancyHubScreen,
  })),
);
const PediatricsHubScreen = lazy(() =>
  import('./ui/screens/PediatricsHubScreen').then((m) => ({
    default: m.PediatricsHubScreen,
  })),
);
const PedagogyHubScreen = lazy(() =>
  import('./ui/screens/PedagogyHubScreen').then((m) => ({
    default: m.PedagogyHubScreen,
  })),
);
const AntimicrobialsHubScreen = lazy(() =>
  import('./ui/screens/AntimicrobialsHubScreen').then((m) => ({
    default: m.AntimicrobialsHubScreen,
  })),
);
const ResusHubScreen = lazy(() =>
  import('./ui/screens/ResusHubScreen').then((m) => ({
    default: m.ResusHubScreen,
  })),
);
const PharmacologyHubScreen = lazy(() =>
  import('./ui/screens/PharmacologyHubScreen').then((m) => ({
    default: m.PharmacologyHubScreen,
  })),
);

type Route =
  | { view: 'home' }
  | { view: 'favorites' }
  | { view: 'search' }
  | { view: 'tile'; tile: ModuleTileId }
  | { view: 'brick'; id: string }
  | { view: 'bio-prefill'; paramIds?: string[]; profileId?: string };

interface HistorySnapshot {
  route: Route;
  trail: Route[];
  toolStack: string[];
}

function getRouteKey(route: Route): string {
  switch (route.view) {
    case 'home':
      return 'home';
    case 'favorites':
      return 'favorites';
    case 'search':
      return 'search';
    case 'tile':
      return `tile:${route.tile}`;
    case 'brick':
      return `brick:${route.id}`;
    case 'bio-prefill':
      return `bio:${route.profileId ?? ''}:${(route.paramIds ?? []).join(',')}`;
  }
}

function routeToHash(route: Route): string {
  switch (route.view) {
    case 'home':
      return '#/';
    case 'favorites':
      return '#/favorites';
    case 'search':
      return '#/search';
    case 'tile':
      return `#/tile/${route.tile}`;
    case 'brick':
      return `#/brick/${encodeURIComponent(route.id)}`;
    case 'bio-prefill': {
      const params = new URLSearchParams();
      if (route.profileId) params.set('profile', route.profileId);
      if (route.paramIds && route.paramIds.length > 0) {
        params.set('params', route.paramIds.join(','));
      }
      const qs = params.toString();
      return qs ? `#/bio?${qs}` : '#/bio';
    }
  }
}

function parseHashToRoute(hash: string): Route {
  const cleaned = hash.replace(/^#/, '');
  if (!cleaned || cleaned === '/') return { view: 'home' };
  if (cleaned === '/favorites') return { view: 'favorites' };
  if (cleaned === '/search') return { view: 'search' };

  if (cleaned.startsWith('/tile/')) {
    const tile = cleaned.slice('/tile/'.length);
    if (
      tile === 'points-d-appel' ||
      tile === 'bio' ||
      tile === 'scores' ||
      tile === 'ecg' ||
      tile === 'grossesse' ||
      tile === 'pediatrie' ||
      tile === 'pedagogie' ||
      tile === 'antibiotherapie' ||
      tile === 'dechocage' ||
      tile === 'pharmacologie'
    ) {
      return { view: 'tile', tile };
    }
  }

  if (cleaned.startsWith('/brick/')) {
    const id = decodeURIComponent(cleaned.slice('/brick/'.length));
    if (getBrickById(id)) {
      return { view: 'brick', id };
    }
  }

  if (cleaned.startsWith('/bio')) {
    const qIdx = cleaned.indexOf('?');
    if (qIdx >= 0) {
      const qs = new URLSearchParams(cleaned.slice(qIdx + 1));
      const profileId = qs.get('profile') ?? undefined;
      const paramIdsRaw = qs.get('params');
      const paramIds = paramIdsRaw ? paramIdsRaw.split(',').filter(Boolean) : undefined;
      return { view: 'bio-prefill', profileId, paramIds };
    }
    return { view: 'tile', tile: 'bio' };
  }

  return { view: 'home' };
}

function getRouteShortLabel(route: Route): string {
  switch (route.view) {
    case 'home':
      return 'Accueil';
    case 'favorites':
      return 'Favoris';
    case 'search':
      return 'Recherche';
    case 'bio-prefill':
      return 'Bio';
    case 'tile':
      switch (route.tile) {
        case 'points-d-appel':
          return 'Points d’appel';
        case 'bio':
          return 'Bio';
        case 'scores':
          return 'Scores';
        case 'ecg':
          return 'ECG';
        case 'grossesse':
          return 'Grossesse';
        case 'pediatrie':
          return 'Pédiatrie';
        case 'pedagogie':
          return 'Pédagogie';
        case 'antibiotherapie':
          return 'Antibiothérapie';
        case 'dechocage':
          return 'Déchocage';
        case 'pharmacologie':
          return 'Pharmacologie';
      }
      break;
    case 'brick': {
      const b = getBrickById(route.id);
      return b?.shortTitle ?? b?.title ?? 'Fiche';
    }
  }
}

function isHistorySnapshot(value: unknown): value is HistorySnapshot {
  if (!value || typeof value !== 'object') return false;
  const candidate = value as Partial<HistorySnapshot>;
  return (
    Boolean(candidate.route && typeof candidate.route === 'object') &&
    Array.isArray(candidate.trail) &&
    Array.isArray(candidate.toolStack)
  );
}

function getInitialSnapshot(): HistorySnapshot {
  if (typeof window !== 'undefined' && isHistorySnapshot(window.history.state)) {
    return window.history.state;
  }
  const initialRoute =
    typeof window !== 'undefined' ? parseHashToRoute(window.location.hash) : { view: 'home' as const };
  const trail: Route[] =
    initialRoute.view === 'home' ? [{ view: 'home' }] : [{ view: 'home' }, initialRoute];
  return { route: initialRoute, trail, toolStack: [] };
}

export function App() {
  const [prefs, setPrefs] = useState(loadPreferences);
  const [navState, setNavState] = useState<HistorySnapshot>(getInitialSnapshot);

  // Contexte pédiatrique purement éphémère (jamais persisté dans localStorage)
  const [pediatricBandId, setPediatricBandId] = useState<PediatricAgeBandId>(
    DEFAULT_PEDIATRIC_BAND_ID,
  );
  const [pediatricWeightKgRaw, setPediatricWeightKgRaw] = useState('');
  // Pré-remplissages éphémères (ex. Bio -> Calculateurs), jamais persistés
  const [toolPrefills, setToolPrefills] = useState<Record<string, ToolPrefill>>({});

  // Mémoire de session des filtres d'index (conservée au Retour depuis une fiche, réinitialisée au clic sur Accueil)
  const [pointsTypeFilter, setPointsTypeFilter] = useState<PointsTypeFilter>('all');
  const [scoresKindFilter, setScoresKindFilter] = useState<ScoresToolKindFilter>('all');
  const [scoresGroupBy, setScoresGroupBy] = useState<ScoresGroupingMode>('specialty');
  const [scoresContextFilter, setScoresContextFilter] = useState<ClinicalContext | 'all'>('all');

  const resetTileFilters = () => {
    setPointsTypeFilter('all');
    setScoresKindFilter('all');
    setScoresGroupBy('specialty');
    setScoresContextFilter('all');
  };

  const prevRouteKeyRef = useRef<string>(getRouteKey(navState.route));
  // Vrai uniquement si le mode Pédiatrie a été activé automatiquement en ouvrant la tuile Pédiatrie
  const autoPedsFromTileRef = useRef<boolean>(false);

  useEffect(() => {
    savePreferences(prefs);
  }, [prefs]);

  useEffect(() => {
    if (navState.route.view === 'home' && autoPedsFromTileRef.current) {
      autoPedsFromTileRef.current = false;
      setPrefs((prev) =>
        prev.populationMode === 'pediatric'
          ? { ...prev, populationMode: 'adult' }
          : prev,
      );
      setPediatricBandId(DEFAULT_PEDIATRIC_BAND_ID);
      setPediatricWeightKgRaw('');
    }
  }, [navState.route.view]);

  // Initialisation de l'état dans window.history et synchronisation popstate (Précédent/Suivant PC & geste Retour Android)
  useEffect(() => {
    const initial = getInitialSnapshot();
    window.history.replaceState(initial, '', routeToHash(initial.route));

    const handlePopState = (event: PopStateEvent) => {
      let next: HistorySnapshot;
      if (isHistorySnapshot(event.state)) {
        next = event.state;
      } else {
        const parsed = parseHashToRoute(window.location.hash);
        next = {
          route: parsed,
          trail: parsed.view === 'home' ? [{ view: 'home' }] : [{ view: 'home' }, parsed],
          toolStack: [],
        };
      }

      const nextKey = getRouteKey(next.route);
      const routeChanged = nextKey !== prevRouteKeyRef.current;
      prevRouteKeyRef.current = nextKey;
      setNavState(next);

      if (routeChanged) {
        window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const commitHistoryPush = (next: HistorySnapshot, scrollTop: boolean) => {
    prevRouteKeyRef.current = getRouteKey(next.route);
    window.history.pushState(next, '', routeToHash(next.route));
    setNavState(next);
    if (scrollTop) {
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    }
  };

  const pushRoute = (route: Route) => {
    const currentKey = getRouteKey(navState.route);
    const targetKey = getRouteKey(route);
    if (currentKey === targetKey && navState.toolStack.length === 0) {
      return;
    }

    // Si on cible un élément déjà présent dans le fil d'Ariane, on tronque pour éviter les boucles infinies
    const existingIdx = navState.trail.findIndex((r) => getRouteKey(r) === targetKey);
    const nextTrail =
      existingIdx >= 0
        ? navState.trail.slice(0, existingIdx + 1)
        : [...navState.trail, route];

    commitHistoryPush({ route, trail: nextTrail, toolStack: [] }, true);
  };

  const resetToRoute = (route: Route) => {
    if (route.view === 'home') {
      resetTileFilters();
    }
    if (
      getRouteKey(navState.route) === getRouteKey(route) &&
      navState.toolStack.length === 0
    ) {
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
      return;
    }
    const nextTrail: Route[] =
      route.view === 'home' ? [{ view: 'home' }] : [{ view: 'home' }, route];
    commitHistoryPush({ route, trail: nextTrail, toolStack: [] }, true);
  };

  const jumpToTrailIndex = (idx: number) => {
    const target = navState.trail[idx];
    if (!target) return;
    if (idx === 0 || target.view === 'home') {
      resetTileFilters();
    }
    if (idx === navState.trail.length - 1 && navState.toolStack.length === 0) {
      return;
    }
    const nextTrail = navState.trail.slice(0, idx + 1);
    commitHistoryPush({ route: target, trail: nextTrail, toolStack: [] }, true);
  };

  const goBack = () => {
    if (navState.toolStack.length > 0 || navState.trail.length > 1) {
      window.history.back();
      return;
    }
    resetToRoute({ view: 'home' });
  };

  const openBrick = (id: string) => {
    const brick = getBrickById(id);
    if (!brick) return;

    setPrefs((prev) => ({
      ...prev,
      recentIds: [id, ...prev.recentIds.filter((x) => x !== id)].slice(0, 8),
    }));

    // Les paramètres / ratios / profils bio ouvrent directement le moteur Bio pré-rempli
    if (brick.type === 'bio-param') {
      pushRoute({ view: 'bio-prefill', paramIds: [brick.id] });
      return;
    }
    if (brick.type === 'bio-ratio') {
      pushRoute({ view: 'bio-prefill', paramIds: brick.requiredParamIds });
      return;
    }
    if (brick.type === 'bio-profile') {
      pushRoute({ view: 'bio-prefill', profileId: brick.id });
      return;
    }

    pushRoute({ view: 'brick', id });
  };

  const openBrickFromDrawer = (id: string) => {
    // Pousse directement la fiche sans empiler un history.go() asynchrone
    openBrick(id);
  };

  const toggleFavorite = (id: string) => {
    setPrefs((prev) => ({
      ...prev,
      favorites: prev.favorites.includes(id)
        ? prev.favorites.filter((x) => x !== id)
        : [id, ...prev.favorites],
    }));
  };

  const togglePopulationMode = () => {
    // Un clic manuel prime toujours et reste en mémoire
    autoPedsFromTileRef.current = false;
    const next: PopulationMode =
      prefs.populationMode === 'adult' ? 'pediatric' : 'adult';
    if (next === 'adult') {
      // Réinitialisation du contexte pédiatrique éphémère au retour en Adulte
      setPediatricBandId(DEFAULT_PEDIATRIC_BAND_ID);
      setPediatricWeightKgRaw('');
    }
    setPrefs((prev) => ({ ...prev, populationMode: next }));
  };

  const openToolInline = (toolId: string, prefill?: ToolPrefill) => {
    setToolPrefills((prev) => {
      const next = { ...prev };
      if (prefill) {
        next[toolId] = prefill;
      } else {
        delete next[toolId];
      }
      return next;
    });
    const nextStack = [...navState.toolStack, toolId];
    commitHistoryPush({ ...navState, toolStack: nextStack }, false);
  };

  const popToolInline = () => {
    if (navState.toolStack.length > 0) {
      window.history.back();
    }
  };

  const closeAllTools = () => {
    if (navState.toolStack.length > 0) {
      // Si l'ouverture a poussé `toolStack.length` états, reculer d'autant restaure la fiche sans empiler de bruit
      window.history.go(-navState.toolStack.length);
    }
  };

  const currentRoute = navState.route;
  const activeBrick =
    currentRoute.view === 'brick' ? getBrickById(currentRoute.id) : undefined;
  const isFavorite = activeBrick ? prefs.favorites.includes(activeBrick.id) : false;

  const getHeaderTitle = (): { title: string; subtitle?: string } => {
    if (currentRoute.view === 'home') {
      return { title: APP_NAME, subtitle: APP_TAGLINE };
    }
    if (currentRoute.view === 'favorites') {
      return { title: 'Favoris', subtitle: 'Accès rapide en garde' };
    }
    if (currentRoute.view === 'search') {
      return { title: 'Recherche', subtitle: 'Abréviations, signes, scores, bio' };
    }
    if (currentRoute.view === 'bio-prefill') {
      return { title: 'Bio combinatoire', subtitle: 'Raisonnement A → B & B → A' };
    }
    if (currentRoute.view === 'tile') {
      switch (currentRoute.tile) {
        case 'points-d-appel':
          return {
            title: 'Points d’appel & situations',
            subtitle: 'Signes, CAT et gestes techniques',
          };
        case 'bio':
          return { title: 'Bio combinatoire', subtitle: 'Raisonnement A → B & B → A' };
        case 'scores':
          return { title: 'Scores & calculs', subtitle: 'Vues interchangeables' };
        case 'ecg':
          return { title: 'ECG', subtitle: 'Mesures objectives & FRACHI' };
        case 'grossesse':
          return {
            title: 'Grossesse & Allaitement',
            subtitle: 'Préconception, T1–T3, urgences & allaitement',
          };
        case 'pediatrie':
          return {
            title: 'Pédiatrie',
            subtitle: 'Développement, mensurations, vaccins & normes',
          };
        case 'pedagogie':
          return {
            title: 'Pédagogie & Sémiologie',
            subtitle: 'Sémiologie, anamnèse & examens de chef (LR+/LR−)',
          };
        case 'antibiotherapie':
          return {
            title: 'Antibiothérapie',
            subtitle: 'Spectres, antifongiques, antiviraux & AMS',
          };
        case 'dechocage':
          return {
            title: 'Déchocage',
            subtitle: 'Abord clinique X-ABCDE, sauvetage & Chrono RCP',
          };
        case 'pharmacologie':
          return {
            title: 'Pharmacologie',
            subtitle: 'Répertoire PK/PD, dilutions & calculateur PSE',
          };
      }
    }
    if (activeBrick) {
      return { title: activeBrick.shortTitle ?? activeBrick.title };
    }
    return { title: APP_NAME };
  };

  const headerInfo = getHeaderTitle();
  const canGoBack = currentRoute.view !== 'home' || navState.toolStack.length > 0;
  const showHomeShortcut = currentRoute.view !== 'home' && navState.trail.length >= 2;
  const showBreadcrumb = navState.trail.length >= 2;

  return (
    <div className="mx-auto flex min-h-dvh max-w-xl flex-col bg-[#090d16] text-slate-100">
      {/* Barre supérieure persistante */}
      <header className="safe-top sticky top-0 z-30 border-b border-slate-800/90 bg-[#090d16]/95 px-4 pb-3 backdrop-blur">
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2">
            {canGoBack && (
              <button
                type="button"
                onClick={goBack}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-800 bg-slate-900 text-slate-200 active:scale-95"
                aria-label="Retour"
              >
                <ArrowLeft className="h-5 w-5" />
              </button>
            )}
            {showHomeShortcut && (
              <button
                type="button"
                onClick={() => resetToRoute({ view: 'home' })}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-800 bg-slate-900/70 text-sky-400 active:scale-95"
                aria-label="Retour à l'accueil"
                title="Accueil"
              >
                <Home className="h-4 w-4" />
              </button>
            )}
            <div className="min-w-0">
              <h1 className="truncate text-base font-extrabold tracking-tight text-slate-50">
                {headerInfo.title}
              </h1>
              {headerInfo.subtitle && (
                <p className="truncate text-[11px] text-slate-400">
                  {headerInfo.subtitle}
                </p>
              )}
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            {/* Bouton Favori sur une brique */}
            {activeBrick && (
              <button
                type="button"
                onClick={() => toggleFavorite(activeBrick.id)}
                className={`flex h-10 w-10 items-center justify-center rounded-xl border transition-colors ${
                  isFavorite
                    ? 'border-amber-500/50 bg-amber-500/15 text-amber-400'
                    : 'border-slate-800 bg-slate-900 text-slate-400'
                }`}
                aria-label={isFavorite ? 'Retirer des favoris' : 'Ajouter aux favoris'}
              >
                <Star className={`h-4 w-4 ${isFavorite ? 'fill-amber-400' : ''}`} />
              </button>
            )}

            {/* Toggle dédié Adulte / Pédiatrie */}
            <button
              type="button"
              onClick={togglePopulationMode}
              className={`inline-flex h-10 items-center gap-1.5 rounded-xl border px-2.5 text-xs font-bold transition-colors active:scale-95 ${
                prefs.populationMode === 'pediatric'
                  ? 'border-fuchsia-400/70 bg-fuchsia-500/20 text-fuchsia-100'
                  : 'border-slate-700/80 bg-slate-900 text-slate-300'
              }`}
              title="Basculer entre le mode Adulte et le mode Pédiatrie"
            >
              {prefs.populationMode === 'pediatric' ? (
                <>
                  <Baby className="h-4 w-4 text-fuchsia-300" />
                  <span>Pédiatrie</span>
                </>
              ) : (
                <>
                  <User className="h-4 w-4 text-sky-400" />
                  <span>Adulte</span>
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Fil d'Ariane cliquable pour remonter sans tout fermer un par un */}
      {showBreadcrumb && (
        <nav
          aria-label="Fil d'Ariane"
          className="flex items-center gap-1 overflow-x-auto border-b border-slate-800/70 bg-slate-950/70 px-4 py-2 text-xs"
        >
          {navState.trail.map((step, idx) => {
            const isLast = idx === navState.trail.length - 1;
            const label = getRouteShortLabel(step);
            return (
              <div key={`${getRouteKey(step)}-${idx}`} className="flex shrink-0 items-center gap-1">
                {idx > 0 && <ChevronRight className="h-3.5 w-3.5 text-slate-600" />}
                <button
                  type="button"
                  onClick={() => jumpToTrailIndex(idx)}
                  disabled={isLast && navState.toolStack.length === 0}
                  className={`rounded-md px-1.5 py-0.5 transition-colors ${
                    isLast
                      ? 'font-bold text-slate-100'
                      : 'font-medium text-sky-400 hover:bg-slate-800/70 active:scale-95'
                  }`}
                >
                  {label}
                </button>
              </div>
            );
          })}
        </nav>
      )}

      {/* Barre de contexte pédiatrique dynamique (âge + poids facultatif) */}
      {prefs.populationMode === 'pediatric' && (
        <PediatricContextBar
          bandId={pediatricBandId}
          weightKgRaw={pediatricWeightKgRaw}
          onChangeBand={setPediatricBandId}
          onChangeWeightRaw={setPediatricWeightKgRaw}
        />
      )}

      {/* Contenu principal */}
      <main className="flex-1 px-4 pb-24 pt-4">
        {currentRoute.view === 'home' && (
          <HomeScreen
            populationMode={prefs.populationMode}
            favorites={prefs.favorites}
            recentIds={prefs.recentIds}
            onOpenTile={(tile) => {
              if (tile === 'pediatrie' && prefs.populationMode === 'adult') {
                autoPedsFromTileRef.current = true;
                setPrefs((prev) => ({ ...prev, populationMode: 'pediatric' }));
              }
              pushRoute({ view: 'tile', tile });
            }}
            onOpenSearch={() => pushRoute({ view: 'search' })}
            onOpenBrick={openBrick}
          />
        )}

        {currentRoute.view === 'favorites' && (
          <FavoritesScreen
            favorites={prefs.favorites}
            onOpenBrick={openBrick}
            onToggleFavorite={toggleFavorite}
          />
        )}

        {currentRoute.view === 'search' && (
          <SearchScreen
            populationMode={prefs.populationMode}
            onOpenBrick={openBrick}
          />
        )}

        {currentRoute.view === 'tile' && currentRoute.tile === 'points-d-appel' && (
          <PointsIndexScreen
            populationMode={prefs.populationMode}
            typeFilter={pointsTypeFilter}
            onChangeTypeFilter={setPointsTypeFilter}
            onOpenBrick={openBrick}
          />
        )}

        {currentRoute.view === 'tile' && currentRoute.tile === 'scores' && (
          <ScoresIndexScreen
            populationMode={prefs.populationMode}
            kindFilter={scoresKindFilter}
            groupBy={scoresGroupBy}
            contextFilter={scoresContextFilter}
            onChangeKindFilter={setScoresKindFilter}
            onChangeGroupBy={setScoresGroupBy}
            onChangeContextFilter={setScoresContextFilter}
            onOpenBrick={openBrick}
          />
        )}

        {currentRoute.view === 'tile' && currentRoute.tile === 'bio' && (
          <Suspense fallback={<div className="p-6 text-center text-xs text-slate-400">Chargement…</div>}>
            <BioEngine
              populationMode={prefs.populationMode}
              pediatricBandId={pediatricBandId}
              onNavigateBrick={openBrick}
              onInvokeTool={openToolInline}
            />
          </Suspense>
        )}

        {currentRoute.view === 'bio-prefill' && (
          <Suspense fallback={<div className="p-6 text-center text-xs text-slate-400">Chargement…</div>}>
            <BioEngine
              key={`${currentRoute.profileId ?? ''}-${(currentRoute.paramIds ?? []).join(',')}`}
              populationMode={prefs.populationMode}
              pediatricBandId={pediatricBandId}
              initialParamIds={currentRoute.paramIds}
              initialProfileId={currentRoute.profileId}
              onNavigateBrick={openBrick}
              onInvokeTool={openToolInline}
            />
          </Suspense>
        )}

        {currentRoute.view === 'tile' && currentRoute.tile === 'ecg' && (
          <Suspense fallback={<div className="p-6 text-center text-xs text-slate-400">Chargement…</div>}>
            <EcgEngine
              populationMode={prefs.populationMode}
              pediatricBandId={pediatricBandId}
              onNavigateBrick={openBrick}
              onInvokeTool={openToolInline}
            />
          </Suspense>
        )}

        {currentRoute.view === 'tile' && currentRoute.tile === 'grossesse' && (
          <Suspense fallback={<div className="p-6 text-center text-xs text-slate-400">Chargement…</div>}>
            <PregnancyHubScreen
              onOpenBrick={openBrick}
              onOpenBioBhcg={() => pushRoute({ view: 'bio-prefill', paramIds: ['bio-bhcg'] })}
            />
          </Suspense>
        )}

        {currentRoute.view === 'tile' && currentRoute.tile === 'pediatrie' && (
          <Suspense fallback={<div className="p-6 text-center text-xs text-slate-400">Chargement…</div>}>
            <PediatricsHubScreen
              pediatricBandId={pediatricBandId}
              weightKgRaw={pediatricWeightKgRaw}
              onChangeBand={setPediatricBandId}
              onChangeWeightRaw={setPediatricWeightKgRaw}
              onOpenBrick={openBrick}
            />
          </Suspense>
        )}

        {currentRoute.view === 'tile' && currentRoute.tile === 'pedagogie' && (
          <Suspense fallback={<div className="p-6 text-center text-xs text-slate-400">Chargement…</div>}>
            <PedagogyHubScreen
              populationMode={prefs.populationMode}
              onOpenBrick={openBrick}
            />
          </Suspense>
        )}

        {currentRoute.view === 'tile' && currentRoute.tile === 'antibiotherapie' && (
          <Suspense fallback={<div className="p-6 text-center text-xs text-slate-400">Chargement…</div>}>
            <AntimicrobialsHubScreen onOpenBrick={openBrick} />
          </Suspense>
        )}

        {currentRoute.view === 'tile' && currentRoute.tile === 'dechocage' && (
          <Suspense fallback={<div className="p-6 text-center text-xs text-slate-400">Chargement…</div>}>
            <ResusHubScreen onOpenBrick={openBrick} onInvokeTool={openToolInline} />
          </Suspense>
        )}

        {currentRoute.view === 'tile' && currentRoute.tile === 'pharmacologie' && (
          <Suspense fallback={<div className="p-6 text-center text-xs text-slate-400">Chargement…</div>}>
            <PharmacologyHubScreen onOpenBrick={openBrick} />
          </Suspense>
        )}

        {currentRoute.view === 'brick' && activeBrick && (
          <div className="space-y-4">
            <div className="space-y-1">
              <span
                className={`inline-block rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${BRICK_TYPE_COLORS[activeBrick.type]}`}
              >
                {BRICK_TYPE_LABELS[activeBrick.type]}
              </span>
              <h2 className="text-xl font-extrabold tracking-tight text-slate-50">
                {activeBrick.title}
              </h2>
              <p className="text-xs leading-relaxed text-slate-400">
                {activeBrick.subtitle}
              </p>
            </div>

            {activeBrick.type === 'calculator' && (
              <CalculatorEngine
                key={activeBrick.id}
                calculator={activeBrick}
                onNavigateBrick={openBrick}
                onInvokeTool={openToolInline}
              />
            )}

            {activeBrick.type === 'interpreter' && activeBrick.interpreterId === 'abg' && (
              <Suspense fallback={<div className="p-6 text-center text-xs text-slate-400">Chargement…</div>}>
                <AbgEngineView onInvokeTool={openToolInline} />
              </Suspense>
            )}

            {activeBrick.type === 'interpreter' && activeBrick.interpreterId === 'burns' && (
              <Suspense fallback={<div className="p-6 text-center text-xs text-slate-400">Chargement…</div>}>
                <BurnsEngineView
                  populationMode={prefs.populationMode}
                  pediatricBandId={pediatricBandId}
                  pediatricWeightKgRaw={pediatricWeightKgRaw}
                  onNavigateBrick={openBrick}
                />
              </Suspense>
            )}

            {activeBrick.type === 'interpreter' && activeBrick.interpreterId === 'transfusion' && (
              <Suspense fallback={<div className="p-6 text-center text-xs text-slate-400">Chargement…</div>}>
                <TransfusionEngineView />
              </Suspense>
            )}

            {activeBrick.type === 'interpreter' && activeBrick.interpreterId === 'vaccines' && (
              <Suspense fallback={<div className="p-6 text-center text-xs text-slate-400">Chargement…</div>}>
                <VaccinesEngineView populationMode={prefs.populationMode} />
              </Suspense>
            )}

            {activeBrick.type === 'interpreter' && activeBrick.interpreterId === 'tox-pk' && (
              <Suspense fallback={<div className="p-6 text-center text-xs text-slate-400">Chargement…</div>}>
                <ToxPkEngineView
                  onInvokeTool={openToolInline}
                  onNavigateBrick={openBrick}
                />
              </Suspense>
            )}

            {activeBrick.type === 'interpreter' && activeBrick.interpreterId === 'alcohol-pk' && (
              <Suspense fallback={<div className="p-6 text-center text-xs text-slate-400">Chargement…</div>}>
                <AlcoholPkEngineView />
              </Suspense>
            )}

            {activeBrick.type === 'interpreter' && activeBrick.interpreterId === 'paracetamol' && (
              <Suspense fallback={<div className="p-6 text-center text-xs text-slate-400">Chargement…</div>}>
                <ParacetamolEngineView />
              </Suspense>
            )}

            {activeBrick.type === 'interpreter' && activeBrick.interpreterId === 'imaging' && (() => {
              const prevRoute = navState.trail[navState.trail.length - 2];
              const sourceSheetId = prevRoute?.view === 'brick' ? prevRoute.id : undefined;
              const initialGuideIds = sourceSheetId ? SHEET_TO_IMAGING_IDS[sourceSheetId] : undefined;
              const sourceBrick = sourceSheetId ? getBrickById(sourceSheetId) : undefined;
              return (
                <Suspense fallback={<div className="p-6 text-center text-xs text-slate-400">Chargement…</div>}>
                  <ImagingEngineView
                    key={sourceSheetId ?? 'all'}
                    pedagogyMode={false}
                    populationMode={prefs.populationMode}
                    initialGuideIds={initialGuideIds}
                    contextLabel={sourceBrick?.shortTitle ?? sourceBrick?.title}
                  />
                </Suspense>
              );
            })()}

            {(activeBrick.type === 'point-d-appel' ||
              activeBrick.type === 'situation' ||
              activeBrick.type === 'geste' ||
              activeBrick.type === 'semiologie' ||
              activeBrick.type === 'protocole') && (
              <Suspense fallback={<div className="p-6 text-center text-xs text-slate-400">Chargement…</div>}>
                <SheetEngine
                  key={activeBrick.id}
                  sheet={activeBrick}
                  populationMode={prefs.populationMode}
                  pediatricBandId={pediatricBandId}
                  onNavigateBrick={openBrick}
                  onInvokeTool={openToolInline}
                />
              </Suspense>
            )}
          </div>
        )}

        {/* Pied discret de version sur l'accueil */}
        {currentRoute.view === 'home' && (
          <footer className="mt-8 text-center text-[11px] text-slate-600">
            {APP_NAME} · {APP_VERSION} · 100 % hors-ligne · Zéro donnée patient
          </footer>
        )}
      </main>

      {/* Barre de navigation inférieure (3 onglets minimalistes) */}
      <nav
        aria-label="Navigation principale"
        className="safe-bottom fixed bottom-0 left-0 right-0 z-30 border-t border-slate-800/90 bg-[#090d16]/95 backdrop-blur"
      >
        <div className="mx-auto grid max-w-xl grid-cols-3 px-2 pt-1.5">
          <button
            type="button"
            onClick={() => resetToRoute({ view: 'home' })}
            className={`flex min-h-[50px] flex-col items-center justify-center gap-0.5 rounded-xl text-[11px] font-semibold ${
              currentRoute.view === 'home' ? 'text-sky-400' : 'text-slate-400'
            }`}
          >
            <Home className="h-5 w-5" />
            <span>Accueil</span>
          </button>

          <button
            type="button"
            onClick={() => resetToRoute({ view: 'favorites' })}
            className={`flex min-h-[50px] flex-col items-center justify-center gap-0.5 rounded-xl text-[11px] font-semibold ${
              currentRoute.view === 'favorites' ? 'text-amber-400' : 'text-slate-400'
            }`}
          >
            <Star className="h-5 w-5" />
            <span>Favoris</span>
          </button>

          <button
            type="button"
            onClick={() => resetToRoute({ view: 'search' })}
            className={`flex min-h-[50px] flex-col items-center justify-center gap-0.5 rounded-xl text-[11px] font-semibold ${
              currentRoute.view === 'search' ? 'text-sky-400' : 'text-slate-400'
            }`}
          >
            <Search className="h-5 w-5" />
            <span>Recherche</span>
          </button>
        </div>
      </nav>

      {/* Tiroir global d'invocation inline (« appeler un outil comme une fonction ») */}
      <ToolDrawer
        toolStack={navState.toolStack}
        toolPrefills={toolPrefills}
        populationMode={prefs.populationMode}
        pediatricBandId={pediatricBandId}
        pediatricWeightKgRaw={pediatricWeightKgRaw}
        onCloseAll={closeAllTools}
        onPopTool={popToolInline}
        onPushTool={openToolInline}
        onOpenFullPage={openBrickFromDrawer}
      />
    </div>
  );
}
