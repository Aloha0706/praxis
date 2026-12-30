import type { AnyBrick, KnowledgeLink, LinkRelation } from '../types/knowledge';

export interface ResolvedRelatedBrick {
  brick: AnyBrick;
  direction: 'outgoing' | 'incoming';
  relation: LinkRelation;
  relationLabel: string;
  why: string;
  strength: 'majeur' | 'standard' | 'secondaire';
}

const FORWARD_LABELS: Record<LinkRelation, string> = {
  'peut-reveler': 'Peut révéler',
  'a-caracteriser-par': 'À caractériser par',
  'a-demander': 'Examen / bio à demander',
  'evalue-par': 'Évalué par',
  'geste-associe': 'Geste associé',
  complication: 'Complication possible',
  'outil-utile': 'Outil utile',
};

const REVERSE_LABELS: Record<LinkRelation, string> = {
  'peut-reveler': 'Point d’appel évocateur',
  'a-caracteriser-par': 'Permet de caractériser',
  'a-demander': 'Orienté par ce paramètre',
  'evalue-par': 'Sert à évaluer',
  'geste-associe': 'Indication clinique',
  complication: 'Peut se compliquer de',
  'outil-utile': 'Utilisé dans',
};

/**
 * Résout tous les liens multidirectionnels (sortants ET entrants) autour d'une brique.
 * Chaque lien n'est déclaré qu'une seule fois dans le registre.
 */
export function resolveRelatedBricks(
  brickId: string,
  bricksById: ReadonlyMap<string, AnyBrick>,
  links: readonly KnowledgeLink[],
): ResolvedRelatedBrick[] {
  const results: ResolvedRelatedBrick[] = [];
  const seen = new Set<string>();

  for (const link of links) {
    if (link.fromId === brickId) {
      const target = bricksById.get(link.toId);
      if (target && !seen.has(`out:${target.id}:${link.relation}`)) {
        seen.add(`out:${target.id}:${link.relation}`);
        results.push({
          brick: target,
          direction: 'outgoing',
          relation: link.relation,
          relationLabel: FORWARD_LABELS[link.relation],
          why: link.why,
          strength: link.strength ?? 'standard',
        });
      }
    } else if (link.toId === brickId) {
      const source = bricksById.get(link.fromId);
      if (source && !seen.has(`in:${source.id}:${link.relation}`)) {
        seen.add(`in:${source.id}:${link.relation}`);
        results.push({
          brick: source,
          direction: 'incoming',
          relation: link.relation,
          relationLabel: link.reverseLabel ?? REVERSE_LABELS[link.relation],
          why: link.why,
          strength: link.strength ?? 'standard',
        });
      }
    }
  }

  const order: Record<'majeur' | 'standard' | 'secondaire', number> = {
    majeur: 0,
    standard: 1,
    secondaire: 2,
  };

  return results.sort(
    (a, b) =>
      order[a.strength] - order[b.strength] ||
      a.brick.title.localeCompare(b.brick.title, 'fr'),
  );
}
