import type { AnyBrick, Population, PopulationMode } from '../types/knowledge';

/**
 * Normalise une chaîne pour la recherche clinique :
 * - minuscules
 * - suppression des accents/diacritiques (é -> e, œ -> oe)
 * - normalisation des séparateurs (PaO2/FiO2 -> pao2 fio2)
 */
export function normalizeClinicalQuery(input: string): string {
  return input
    .toLowerCase()
    .replace(/œ/g, 'oe')
    .replace(/æ/g, 'ae')
    .replace(/µ/g, 'u')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

export function matchesPopulation(
  itemPopulation: Population | undefined,
  activeMode: PopulationMode,
): boolean {
  if (!itemPopulation || itemPopulation === 'both') {
    return true;
  }
  return itemPopulation === activeMode;
}

const PEDIATRIC_BLOCK_REGEX = /p[ée]diatr|enfant|nourrisson|nouveau-n[ée]/i;

/**
 * Filtrage pédiatrique strict :
 * - Mode Adulte : masque les briques strictement pédiatriques.
 * - Mode Pédiatrie : ne conserve QUE ce qui est réellement pertinent / documenté pour l'enfant.
 */
export function isRelevantForPopulation(
  brick: AnyBrick,
  activeMode: PopulationMode,
): boolean {
  if (activeMode === 'adult') {
    return brick.population !== 'pediatric';
  }

  if (brick.population === 'adult') {
    return false;
  }
  if (
    brick.population === 'pediatric' ||
    brick.specialties.includes('pediatrie') ||
    brick.contexts.includes('pediatrie')
  ) {
    return true;
  }
  if ('blocks' in brick) {
    return brick.blocks.some(
      (b) =>
        b.tone === 'pediatric' ||
        b.population === 'pediatric' ||
        PEDIATRIC_BLOCK_REGEX.test(b.title),
    );
  }
  if (
    brick.type === 'bio-param' ||
    brick.type === 'bio-ratio' ||
    brick.type === 'bio-profile'
  ) {
    return true;
  }
  return false;
}

export interface SearchHit {
  brick: AnyBrick;
  score: number;
  matchedKeyword?: string;
}

interface IndexedBrick {
  normTitle: string;
  normShort: string;
  normKeywords: Array<{ raw: string; norm: string }>;
  exactKeywordMap: Map<string, string>;
  fullCorpus: string;
}

const BRICK_INDEX_CACHE = new WeakMap<AnyBrick, IndexedBrick>();

function getIndexedBrick(brick: AnyBrick): IndexedBrick {
  const cached = BRICK_INDEX_CACHE.get(brick);
  if (cached) return cached;

  const normTitle = normalizeClinicalQuery(brick.title);
  const normShort = brick.shortTitle ? normalizeClinicalQuery(brick.shortTitle) : '';
  const normSubtitle = normalizeClinicalQuery(brick.subtitle);
  const normKeywords = brick.keywords.map((k) => ({
    raw: k,
    norm: normalizeClinicalQuery(k),
  }));
  const exactKeywordMap = new Map<string, string>();
  for (const kw of normKeywords) {
    if (!exactKeywordMap.has(kw.norm)) {
      exactKeywordMap.set(kw.norm, kw.raw);
    }
  }
  const fullCorpus = `${normTitle} ${normShort} ${normSubtitle} ${normKeywords
    .map((k) => k.norm)
    .join(' ')}`;

  const indexed: IndexedBrick = {
    normTitle,
    normShort,
    normKeywords,
    exactKeywordMap,
    fullCorpus,
  };
  BRICK_INDEX_CACHE.set(brick, indexed);
  return indexed;
}

/**
 * Recherche instantanée unifiée :
 * - Index pré-normalisé en WeakMap (évite les milliers de regex Unicode NFD par frappe)
 * - Priorité aux correspondances exactes d'abréviations / mots-clés (ex. "ep", "pf", "qtc")
 * - Tolérante aux accents et au multi-mots
 */
export function searchBricks(
  bricks: AnyBrick[],
  rawQuery: string,
  populationMode: PopulationMode,
): SearchHit[] {
  const normalized = normalizeClinicalQuery(rawQuery);
  if (!normalized) {
    return [];
  }

  const tokens = normalized.split(' ').filter(Boolean);
  const hits: SearchHit[] = [];

  for (const brick of bricks) {
    if (!isRelevantForPopulation(brick, populationMode)) {
      continue;
    }

    const { normTitle, normShort, normKeywords, exactKeywordMap, fullCorpus } =
      getIndexedBrick(brick);

    let score = 0;
    let matchedKeyword: string | undefined;

    // 1. Correspondance exacte d'abréviation / mot-clé en O(1)
    const exactMatch = exactKeywordMap.get(normalized);
    if (exactMatch) {
      score += 120;
      matchedKeyword = exactMatch;
    }

    // 2. Titre exact ou préfixe
    if (normTitle === normalized || normShort === normalized) {
      score += 110;
    } else if (normTitle.startsWith(normalized) || normShort.startsWith(normalized)) {
      score += 80;
    } else if (normTitle.includes(normalized)) {
      score += 55;
    }

    // 3. Mots-clés commençant par la requête
    if (!matchedKeyword) {
      const prefixKw = normKeywords.find((k) => k.norm.startsWith(normalized));
      if (prefixKw) {
        score += 70;
        matchedKeyword = prefixKw.raw;
      }
    }

    // 4. Tous les tokens présents dans le corpus pré-calculé
    const allTokensMatch = tokens.every((t) => fullCorpus.includes(t));
    if (allTokensMatch) {
      score += 35;
      if (!matchedKeyword) {
        const kwMatch = normKeywords.find((k) =>
          tokens.some((t) => k.norm.includes(t)),
        );
        if (kwMatch) {
          matchedKeyword = kwMatch.raw;
        }
      }
    }

    if (score > 0) {
      hits.push({ brick, score, matchedKeyword });
    }
  }

  return hits.sort((a, b) => b.score - a.score || a.brick.title.localeCompare(b.brick.title, 'fr'));
}
