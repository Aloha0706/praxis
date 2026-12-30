import type { PopulationMode } from '../../core/types/knowledge';
import type { PediatricAgeBandId } from '../../core/pediatrics/vitalNorms';
import { parseClinicalNumber } from '../../core/units/converter';

/**
 * Moteur pur — Évaluation de la Surface Corporelle Brûlée (SCB / TBSA)
 * selon la table exacte de Lund & Browder (1944) + estimation cristalloïdes (Parkland).
 *
 * GARANTIE MATHEMATIQUE : chacune des 6 tranches d'âge somme à EXACTEMENT 100,0 %.
 */

export type LundBrowderAgeGroup = '0' | '1-4' | '5-9' | '10-14' | '15' | 'adult';

export type BurnZoneCoverage = 0 | 0.5 | 1;

export type BurnZoneId =
  // Face antérieure (16 zones)
  | 'head_ant'
  | 'neck_ant'
  | 'trunk_ant'
  | 'genitalia'
  | 'arm_r_ant'
  | 'arm_l_ant'
  | 'forearm_r_ant'
  | 'forearm_l_ant'
  | 'hand_r_ant'
  | 'hand_l_ant'
  | 'thigh_r_ant'
  | 'thigh_l_ant'
  | 'leg_r_ant'
  | 'leg_l_ant'
  | 'foot_r_ant'
  | 'foot_l_ant'
  // Face postérieure (17 zones)
  | 'head_post'
  | 'neck_post'
  | 'trunk_post'
  | 'buttock_r'
  | 'buttock_l'
  | 'arm_r_post'
  | 'arm_l_post'
  | 'forearm_r_post'
  | 'forearm_l_post'
  | 'hand_r_post'
  | 'hand_l_post'
  | 'thigh_r_post'
  | 'thigh_l_post'
  | 'leg_r_post'
  | 'leg_l_post'
  | 'foot_r_post'
  | 'foot_l_post';

export interface BurnZoneDef {
  id: BurnZoneId;
  label: string;
  shortLabel: string;
  view: 'anterior' | 'posterior';
  criticalLocation?: boolean;
}

export const LUND_BROWDER_AGE_OPTIONS: ReadonlyArray<{
  id: LundBrowderAgeGroup;
  label: string;
  shortLabel: string;
}> = [
  { id: '0', label: '< 1 an', shortLabel: '< 1 an' },
  { id: '1-4', label: '1 – 4 ans', shortLabel: '1–4' },
  { id: '5-9', label: '5 – 9 ans', shortLabel: '5–9' },
  { id: '10-14', label: '10 – 14 ans', shortLabel: '10–14' },
  { id: '15', label: '15 ans', shortLabel: '15' },
  { id: 'adult', label: 'Adulte (≥ 16 ans)', shortLabel: 'Adulte' },
];

export const BURN_ZONES: ReadonlyArray<BurnZoneDef> = [
  // Antérieur
  { id: 'head_ant', label: 'Visage / tête (ant.)', shortLabel: 'Tête ant.', view: 'anterior', criticalLocation: true },
  { id: 'neck_ant', label: 'Cou (ant.)', shortLabel: 'Cou ant.', view: 'anterior', criticalLocation: true },
  { id: 'trunk_ant', label: 'Tronc antérieur (thorax + abd.)', shortLabel: 'Tronc ant.', view: 'anterior' },
  { id: 'genitalia', label: 'Périnée / organes génitaux', shortLabel: 'Périnée', view: 'anterior', criticalLocation: true },
  { id: 'arm_r_ant', label: 'Bras droit (ant.)', shortLabel: 'Bras D', view: 'anterior' },
  { id: 'arm_l_ant', label: 'Bras gauche (ant.)', shortLabel: 'Bras G', view: 'anterior' },
  { id: 'forearm_r_ant', label: 'Avant-bras droit (ant.)', shortLabel: 'Av-b D', view: 'anterior' },
  { id: 'forearm_l_ant', label: 'Avant-bras gauche (ant.)', shortLabel: 'Av-b G', view: 'anterior' },
  { id: 'hand_r_ant', label: 'Main droite (ant.)', shortLabel: 'Main D', view: 'anterior', criticalLocation: true },
  { id: 'hand_l_ant', label: 'Main gauche (ant.)', shortLabel: 'Main G', view: 'anterior', criticalLocation: true },
  { id: 'thigh_r_ant', label: 'Cuisse droite (ant.)', shortLabel: 'Cuisse D', view: 'anterior' },
  { id: 'thigh_l_ant', label: 'Cuisse gauche (ant.)', shortLabel: 'Cuisse G', view: 'anterior' },
  { id: 'leg_r_ant', label: 'Jambe droite (ant.)', shortLabel: 'Jambe D', view: 'anterior' },
  { id: 'leg_l_ant', label: 'Jambe gauche (ant.)', shortLabel: 'Jambe G', view: 'anterior' },
  { id: 'foot_r_ant', label: 'Pied droit (ant.)', shortLabel: 'Pied D', view: 'anterior', criticalLocation: true },
  { id: 'foot_l_ant', label: 'Pied gauche (ant.)', shortLabel: 'Pied G', view: 'anterior', criticalLocation: true },

  // Postérieur
  { id: 'head_post', label: 'Crâne / nuque haute (post.)', shortLabel: 'Tête post.', view: 'posterior' },
  { id: 'neck_post', label: 'Nuque (post.)', shortLabel: 'Cou post.', view: 'posterior' },
  { id: 'trunk_post', label: 'Dos / tronc postérieur', shortLabel: 'Dos', view: 'posterior' },
  { id: 'buttock_r', label: 'Fesse droite', shortLabel: 'Fesse D', view: 'posterior' },
  { id: 'buttock_l', label: 'Fesse gauche', shortLabel: 'Fesse G', view: 'posterior' },
  { id: 'arm_r_post', label: 'Bras droit (post.)', shortLabel: 'Bras D', view: 'posterior' },
  { id: 'arm_l_post', label: 'Bras gauche (post.)', shortLabel: 'Bras G', view: 'posterior' },
  { id: 'forearm_r_post', label: 'Avant-bras droit (post.)', shortLabel: 'Av-b D', view: 'posterior' },
  { id: 'forearm_l_post', label: 'Avant-bras gauche (post.)', shortLabel: 'Av-b G', view: 'posterior' },
  { id: 'hand_r_post', label: 'Main droite (post.)', shortLabel: 'Main D', view: 'posterior', criticalLocation: true },
  { id: 'hand_l_post', label: 'Main gauche (post.)', shortLabel: 'Main G', view: 'posterior', criticalLocation: true },
  { id: 'thigh_r_post', label: 'Cuisse droite (post.)', shortLabel: 'Cuisse D', view: 'posterior' },
  { id: 'thigh_l_post', label: 'Cuisse gauche (post.)', shortLabel: 'Cuisse G', view: 'posterior' },
  { id: 'leg_r_post', label: 'Mollet / jambe droite (post.)', shortLabel: 'Jambe D', view: 'posterior' },
  { id: 'leg_l_post', label: 'Mollet / jambe gauche (post.)', shortLabel: 'Jambe G', view: 'posterior' },
  { id: 'foot_r_post', label: 'Pied droit (post.)', shortLabel: 'Pied D', view: 'posterior', criticalLocation: true },
  { id: 'foot_l_post', label: 'Pied gauche (post.)', shortLabel: 'Pied G', view: 'posterior', criticalLocation: true },
];

const CONSTANT_PCT: Partial<Record<BurnZoneId, number>> = {
  neck_ant: 1.0,
  neck_post: 1.0,
  trunk_ant: 13.0,
  trunk_post: 13.0,
  buttock_r: 2.5,
  buttock_l: 2.5,
  genitalia: 1.0,
  arm_r_ant: 2.0,
  arm_l_ant: 2.0,
  arm_r_post: 2.0,
  arm_l_post: 2.0,
  forearm_r_ant: 1.5,
  forearm_l_ant: 1.5,
  forearm_r_post: 1.5,
  forearm_l_post: 1.5,
  hand_r_ant: 1.25,
  hand_l_ant: 1.25,
  hand_r_post: 1.25,
  hand_l_post: 1.25,
  foot_r_ant: 1.75,
  foot_l_ant: 1.75,
  foot_r_post: 1.75,
  foot_l_post: 1.75,
};

/**
 * Zones variables avec l'âge (chaque tranche totalise 40,0 % ; + 60,0 % constantes = 100,0 %).
 */
const AGE_VARIABLE_PCT: Record<
  LundBrowderAgeGroup,
  { headHalf: number; thighQuarter: number; legQuarter: number }
> = {
  '0': { headHalf: 9.5, thighQuarter: 2.75, legQuarter: 2.5 }, // 19 + 11 + 10 = 40
  '1-4': { headHalf: 8.5, thighQuarter: 3.25, legQuarter: 2.5 }, // 17 + 13 + 10 = 40
  '5-9': { headHalf: 6.5, thighQuarter: 4.0, legQuarter: 2.75 }, // 13 + 16 + 11 = 40
  '10-14': { headHalf: 5.5, thighQuarter: 4.25, legQuarter: 3.0 }, // 11 + 17 + 12 = 40
  '15': { headHalf: 4.5, thighQuarter: 4.5, legQuarter: 3.25 }, // 9 + 18 + 13 = 40
  adult: { headHalf: 3.5, thighQuarter: 4.75, legQuarter: 3.5 }, // 7 + 19 + 14 = 40
};

export function mapPediatricBandToBurnAge(
  populationMode: PopulationMode,
  bandId: PediatricAgeBandId,
): LundBrowderAgeGroup {
  if (populationMode === 'adult') {
    return 'adult';
  }
  switch (bandId) {
    case 'neonate':
    case 'infant_1_3m':
    case 'infant_3_12m':
      return '0';
    case 'toddler_1_2y':
    case 'preschool_2_5y':
      return '1-4';
    case 'school_5_12y':
      return '5-9';
    case 'adolescent_12_18y':
      return '15';
  }
}

export function getZonePercentage(
  ageGroup: LundBrowderAgeGroup,
  zoneId: BurnZoneId,
): number {
  const constant = CONSTANT_PCT[zoneId];
  if (constant !== undefined) {
    return constant;
  }
  const variable = AGE_VARIABLE_PCT[ageGroup];
  if (zoneId === 'head_ant' || zoneId === 'head_post') {
    return variable.headHalf;
  }
  if (
    zoneId === 'thigh_r_ant' ||
    zoneId === 'thigh_l_ant' ||
    zoneId === 'thigh_r_post' ||
    zoneId === 'thigh_l_post'
  ) {
    return variable.thighQuarter;
  }
  return variable.legQuarter;
}

export function getTotalPossiblePercentage(ageGroup: LundBrowderAgeGroup): number {
  return BURN_ZONES.reduce((sum, z) => sum + getZonePercentage(ageGroup, z.id), 0);
}

export function cycleCoverage(
  current: BurnZoneCoverage | undefined,
): BurnZoneCoverage {
  if (!current) return 0.5;
  if (current === 0.5) return 1;
  return 0;
}

export interface BurnDepthInfo {
  id: '1' | '2s' | '2p' | '3';
  title: string;
  countInTbsa: boolean;
  aspect: string;
  pain: string;
  blisters: string;
  blanching: string;
  healing: string;
}

export const BURN_DEPTH_GUIDE: ReadonlyArray<BurnDepthInfo> = [
  {
    id: '1',
    title: '1er degré (épidermique — coup de soleil)',
    countInTbsa: false,
    aspect: 'Érythème rouge vif, peau sèche, sans phlyctène.',
    pain: 'Douloureux / sensible au toucher.',
    blisters: 'Absentes.',
    blanching: 'Blanchit nettement à la vitropression.',
    healing: 'Spontanée en 3–5 jours, sans cicatrice.',
  },
  {
    id: '2s',
    title: '2e degré superficiel',
    countInTbsa: true,
    aspect: 'Derme rouge-rosé, luisant, humide et suintant.',
    pain: 'TRÈS douloureux (terminaisons nerveuses intactes).',
    blisters: 'Phlyctènes présentes, paroi épaisse.',
    blanching: 'Blanchit à la vitropression (recoloration rapide).',
    healing: '10–14 jours, cicatrice généralement minime.',
  },
  {
    id: '2p',
    title: '2e degré profond (intermédiaire)',
    countInTbsa: true,
    aspect: 'Aspect rouge pâle, chamois ou blanchâtre, moins humide.',
    pain: 'Sensibilité diminuée / douleur plus sourde.',
    blisters: 'Phlyctènes souvent rompues ou à fond pâle.',
    blanching: 'Blanchiment faible ou absent / lent.',
    healing: '> 2–3 semaines, risque cicatriciel / hypertrophique (avis chirurgical).',
  },
  {
    id: '3',
    title: '3e degré (pleine épaisseur)',
    countInTbsa: true,
    aspect: 'Cartonné, nacré, blanc cireux, brun ou carbonisé (escarre sèche).',
    pain: 'Indolore / anesthésie au centre (nerfs détruits).',
    blisters: 'Absentes.',
    blanching: 'Aucun blanchiment (vaisseaux thrombosés).',
    healing: 'Pas de cicatrisation spontanée → excision-greffe en CTB.',
  },
];

export interface ParklandResult {
  status: 'ok' | 'invalid';
  reason?: string;
  weightKg?: number;
  hoursSinceBurn?: number;
  total24hMl?: number;
  first8hMl?: number;
  next16hMl?: number;
  remainingFirst8hHours?: number;
  first8hRateMlH?: number;
  next16hRateMlH?: number;
  indicationMet?: boolean;
  abaLow24hMl?: number;
}

export interface UbsResult {
  status: 'ok' | 'invalid';
  reason?: string;
  thirdDegreePercent?: number;
  ubs?: number;
  severity?: 'neutral' | 'info' | 'moderate' | 'high' | 'critical';
  label?: string;
}

export interface RevisedBauxResult {
  status: 'ok' | 'invalid';
  reason?: string;
  age?: number;
  inhalationInjury?: boolean;
  score?: number;
  severity?: 'low' | 'moderate' | 'high' | 'critical';
  label?: string;
}

export interface BurnEvaluation {
  ageGroup: LundBrowderAgeGroup;
  tbsaPercent: number;
  anteriorPercent: number;
  posteriorPercent: number;
  affectedZones: Array<{
    zone: BurnZoneDef;
    coverage: BurnZoneCoverage;
    percent: number;
  }>;
  criticalZonesHit: BurnZoneDef[];
  hasCriticalLocation: boolean;
  ctbFlags: string[];
  severity: 'neutral' | 'info' | 'moderate' | 'high' | 'critical';
  headline: string;
  parkland?: ParklandResult;
  ubs?: UbsResult;
  revisedBaux?: RevisedBauxResult;
}

export function evaluateBurns(input: {
  ageGroup: LundBrowderAgeGroup;
  coverages: Partial<Record<BurnZoneId, BurnZoneCoverage>>;
  weightKgRaw?: string;
  hoursSinceBurnRaw?: string;
  thirdDegreePctRaw?: string;
  patientAgeRaw?: string;
  inhalationInjury?: boolean;
}): BurnEvaluation {
  let anteriorPercent = 0;
  let posteriorPercent = 0;
  const affectedZones: BurnEvaluation['affectedZones'] = [];
  const criticalZonesHit: BurnZoneDef[] = [];

  for (const zone of BURN_ZONES) {
    const cov = input.coverages[zone.id] ?? 0;
    if (cov === 0) continue;
    const pct = getZonePercentage(input.ageGroup, zone.id) * cov;
    if (zone.view === 'anterior') anteriorPercent += pct;
    else posteriorPercent += pct;
    affectedZones.push({ zone, coverage: cov, percent: pct });
    if (zone.criticalLocation) {
      criticalZonesHit.push(zone);
    }
  }

  const tbsaPercent = Math.round((anteriorPercent + posteriorPercent) * 100) / 100;
  const anteriorRounded = Math.round(anteriorPercent * 100) / 100;
  const posteriorRounded = Math.round(posteriorPercent * 100) / 100;
  const isPediatric = input.ageGroup !== 'adult';
  const hasCriticalLocation = criticalZonesHit.length > 0;

  const ctbFlags: string[] = [];
  if (!isPediatric && tbsaPercent >= 20) {
    ctbFlags.push('Adulte SCB ≥ 20 % : brûlé grave — transfert CTB et remplissage IV immédiats');
  } else if (!isPediatric && tbsaPercent >= 10) {
    ctbFlags.push('Adulte SCB ≥ 10 % : avis spécialisé Centre de Traitement des Brûlés (CTB — SFB)');
  }
  if (isPediatric && tbsaPercent >= 10) {
    ctbFlags.push('Enfant SCB ≥ 10 % : brûlé grave — transfert CTB et remplissage IV immédiats');
  } else if (isPediatric && tbsaPercent >= 5) {
    ctbFlags.push('Enfant SCB ≥ 5 % : avis spécialisé Centre de Traitement des Brûlés (CTB — SFB)');
  }
  if (hasCriticalLocation) {
    ctbFlags.push(
      `Localisation critique : ${Array.from(new Set(criticalZonesHit.map((z) => z.shortLabel))).join(', ')}`,
    );
  }

  let severity: BurnEvaluation['severity'] = 'neutral';
  let headline = 'Touchez une zone sur le schéma pour calculer la SCB (2e et 3e degrés uniquement)';
  if (tbsaPercent > 0) {
    if ((!isPediatric && tbsaPercent >= 20) || (isPediatric && tbsaPercent >= 10)) {
      severity = 'critical';
      headline = `Brûlure grave (${tbsaPercent} % SCB) — Réanimation & CTB`;
    } else if ((!isPediatric && tbsaPercent >= 10) || (isPediatric && tbsaPercent >= 5) || hasCriticalLocation) {
      severity = 'high';
      headline = `Avis / orientation CTB recommandé (${tbsaPercent} % SCB)`;
    } else {
      severity = 'moderate';
      headline = `Brûlure peu étendue (${tbsaPercent} % SCB) — vérifier profondeur & facteurs de risque`;
    }
  }

  let parkland: ParklandResult | undefined;
  const rawWeight = input.weightKgRaw?.trim() ?? '';
  if (rawWeight.length > 0 && tbsaPercent > 0) {
    const parsedW = parseClinicalNumber(rawWeight);
    if (parsedW === 'invalid' || parsedW === null || parsedW < 1 || parsedW > 300) {
      parkland = {
        status: 'invalid',
        reason: 'Poids invalide (plage acceptée : 1 à 300 kg).',
      };
    } else {
      const rawHours = input.hoursSinceBurnRaw?.trim() ?? '';
      let hoursSinceBurn = 0;
      if (rawHours.length > 0) {
        const parsedH = parseClinicalNumber(rawHours);
        if (parsedH === 'invalid' || parsedH === null || parsedH < 0 || parsedH > 24) {
          parkland = {
            status: 'invalid',
            reason: 'Délai depuis la brûlure invalide (plage acceptée : 0 à 24 h).',
          };
        } else {
          hoursSinceBurn = parsedH;
        }
      }

      if (!parkland) {
        const total24hMl = Math.round(4 * parsedW * tbsaPercent);
        const abaLow24hMl = Math.round(2 * parsedW * tbsaPercent);
        const first8hMl = Math.round(total24hMl / 2);
        const next16hMl = total24hMl - first8hMl;
        const remainingFirst8hHours = Math.max(0.5, 8 - hoursSinceBurn);
        const first8hRateMlH = Math.round(first8hMl / remainingFirst8hHours);
        const next16hRateMlH = Math.round(next16hMl / 16);
        const indicationMet = isPediatric ? tbsaPercent >= 10 : tbsaPercent >= 15;

        parkland = {
          status: 'ok',
          weightKg: parsedW,
          hoursSinceBurn,
          total24hMl,
          abaLow24hMl,
          first8hMl,
          next16hMl,
          remainingFirst8hHours,
          first8hRateMlH,
          next16hRateMlH,
          indicationMet,
        };
      }
    }
  }

  // Calcul UBS (Unité de Brûlure Standard = %SCB totale + 3 × %3e degré)
  let ubs: UbsResult | undefined;
  if (tbsaPercent > 0) {
    const raw3 = input.thirdDegreePctRaw?.trim() ?? '';
    let thirdDegreePercent = 0;
    if (raw3.length > 0) {
      const parsed3 = parseClinicalNumber(raw3);
      if (parsed3 === 'invalid' || parsed3 === null || parsed3 < 0 || parsed3 > tbsaPercent) {
        ubs = {
          status: 'invalid',
          reason: `La surface de 3e degré doit être comprise entre 0 et ${tbsaPercent} % (≤ SCB totale).`,
        };
      } else {
        thirdDegreePercent = parsed3;
      }
    }

    if (!ubs) {
      const score = Math.round((tbsaPercent + 3 * thirdDegreePercent) * 10) / 10;
      let ubsSeverity: UbsResult['severity'] = 'info';
      let label = 'Brûlure modérée (< 40 UBS)';
      if (score >= 150) {
        ubsSeverity = 'critical';
        label = 'Pronostic vital gravement engagé (≥ 150 UBS — survie exceptionnelle)';
      } else if (score >= 100) {
        ubsSeverity = 'critical';
        label = 'Brûlure très grave (100 – 149 UBS — réanimation / CTB)';
      } else if (score >= 60) {
        ubsSeverity = 'high';
        label = 'Brûlé grave (≥ 60 UBS — Centre de Traitement des Brûlés)';
      } else if (score >= 40) {
        ubsSeverity = 'moderate';
        label = 'Brûlure significative (40 – 59 UBS — avis spécialisé CTB)';
      }
      ubs = { status: 'ok', thirdDegreePercent, ubs: score, severity: ubsSeverity, label };
    }
  }

  // Calcul Baux révisé (Osler et al., J Trauma 2010 : Âge + %SCB + 17 si inhalation)
  let revisedBaux: RevisedBauxResult | undefined;
  const rawAge = input.patientAgeRaw?.trim() ?? '';
  if (rawAge.length > 0 && tbsaPercent > 0) {
    const parsedAge = parseClinicalNumber(rawAge);
    if (parsedAge === 'invalid' || parsedAge === null || parsedAge < 0 || parsedAge > 120) {
      revisedBaux = {
        status: 'invalid',
        reason: 'Âge invalide (plage acceptée : 0 à 120 ans).',
      };
    } else {
      const inh = Boolean(input.inhalationInjury);
      const score = Math.round((parsedAge + tbsaPercent + (inh ? 17 : 0)) * 10) / 10;
      let bauxSeverity: RevisedBauxResult['severity'] = 'low';
      let label = 'Risque faible (< 70)';
      if (score >= 140) {
        bauxSeverity = 'critical';
        label = 'Mortalité très élevée (≥ 140)';
      } else if (score >= 100) {
        bauxSeverity = 'high';
        label = 'Pronostic sévère (100 – 139)';
      } else if (score >= 70) {
        bauxSeverity = 'moderate';
        label = 'Mortalité modérée (70 – 99)';
      }
      revisedBaux = {
        status: 'ok',
        age: parsedAge,
        inhalationInjury: inh,
        score,
        severity: bauxSeverity,
        label,
      };
    }
  }

  return {
    ageGroup: input.ageGroup,
    tbsaPercent,
    anteriorPercent: anteriorRounded,
    posteriorPercent: posteriorRounded,
    affectedZones,
    criticalZonesHit,
    hasCriticalLocation,
    ctbFlags,
    severity,
    headline,
    parkland,
    ubs,
    revisedBaux,
  };
}
