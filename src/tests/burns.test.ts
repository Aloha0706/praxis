import { describe, expect, it } from 'vitest';
import {
  LUND_BROWDER_AGE_OPTIONS,
  cycleCoverage,
  evaluateBurns,
  getTotalPossiblePercentage,
  getZonePercentage,
  mapPediatricBandToBurnAge,
} from '../engines/burns/burnsEngine';

describe('Moteur Brûlures — Lund & Browder + Parkland', () => {
  it('garantit que chacune des 6 tranches d’âge Lund & Browder somme à EXACTEMENT 100,0 %', () => {
    for (const opt of LUND_BROWDER_AGE_OPTIONS) {
      expect(
        getTotalPossiblePercentage(opt.id),
        `Total invalide pour la tranche ${opt.id}`,
      ).toBeCloseTo(100, 6);
    }
  });

  it('reflète la croissance céphalique/jambes (tête nourrisson > adulte, cuisses adulte > nourrisson)', () => {
    const headInfant = getZonePercentage('0', 'head_ant') + getZonePercentage('0', 'head_post');
    const headAdult = getZonePercentage('adult', 'head_ant') + getZonePercentage('adult', 'head_post');
    expect(headInfant).toBe(19);
    expect(headAdult).toBe(7);
    expect(headInfant).toBeGreaterThan(headAdult);

    const thighInfant = getZonePercentage('0', 'thigh_r_ant');
    const thighAdult = getZonePercentage('adult', 'thigh_r_ant');
    expect(thighAdult).toBeGreaterThan(thighInfant);
  });

  it('cycle proprement 0 → 0,5 → 1 → 0', () => {
    expect(cycleCoverage(undefined)).toBe(0.5);
    expect(cycleCoverage(0)).toBe(0.5);
    expect(cycleCoverage(0.5)).toBe(1);
    expect(cycleCoverage(1)).toBe(0);
  });

  it('calcule correctement la SCB avec zones partielles/entières et détecte les localisations critiques', () => {
    const res = evaluateBurns({
      ageGroup: 'adult',
      coverages: {
        trunk_ant: 0.5, // 6.5 %
        hand_r_ant: 1, // 1.25 % (critique)
        head_ant: 1, // 3.5 % (critique)
      },
    });
    expect(res.tbsaPercent).toBeCloseTo(11.25, 2);
    expect(res.anteriorPercent).toBeCloseTo(11.25, 2);
    expect(res.posteriorPercent).toBe(0);
    expect(res.hasCriticalLocation).toBe(true);
    expect(res.severity).toBe('high');
  });

  it('calcule Parkland (24 h, 8 h restantes, débit horaire) et rejette les poids invalides', () => {
    const ok = evaluateBurns({
      ageGroup: 'adult',
      coverages: {
        trunk_ant: 1, // 13
        arm_r_ant: 1, // 2
        arm_l_ant: 1, // 2
        forearm_r_ant: 1, // 1.5
        forearm_l_ant: 1, // 1.5 -> total 20 %
      },
      weightKgRaw: '70',
      hoursSinceBurnRaw: '2',
    });
    expect(ok.tbsaPercent).toBe(20);
    expect(ok.severity).toBe('critical');
    expect(ok.parkland?.status).toBe('ok');
    if (ok.parkland?.status === 'ok') {
      // 4 * 70 * 20 = 5600 mL ; moitié = 2800 mL ; 8 - 2 = 6 h -> 467 mL/h
      expect(ok.parkland.total24hMl).toBe(5600);
      expect(ok.parkland.first8hMl).toBe(2800);
      expect(ok.parkland.remainingFirst8hHours).toBe(6);
      expect(ok.parkland.first8hRateMlH).toBe(467);
      expect(ok.parkland.indicationMet).toBe(true);
    }

    for (const badWeight of ['-5', 'abc', '400']) {
      const bad = evaluateBurns({
        ageGroup: 'adult',
        coverages: { trunk_ant: 1 },
        weightKgRaw: badWeight,
      });
      expect(bad.parkland?.status).toBe('invalid');
    }
  });

  it('synchronise proprement le mode Pédiatrie vers la bonne tranche Lund & Browder', () => {
    expect(mapPediatricBandToBurnAge('adult', 'neonate')).toBe('adult');
    expect(mapPediatricBandToBurnAge('pediatric', 'infant_3_12m')).toBe('0');
    expect(mapPediatricBandToBurnAge('pediatric', 'toddler_1_2y')).toBe('1-4');
    expect(mapPediatricBandToBurnAge('pediatric', 'school_5_12y')).toBe('5-9');
    expect(mapPediatricBandToBurnAge('pediatric', 'adolescent_12_18y')).toBe('15');
  });

  it('calcule UBS (SCB + 3 × 3e degré) et Baux révisé (Osler 2010)', () => {
    // SCB = 13 (trunk_ant) + 13 (trunk_post) = 26 %
    const ok = evaluateBurns({
      ageGroup: 'adult',
      coverages: { trunk_ant: 1, trunk_post: 1 },
      thirdDegreePctRaw: '12',
      patientAgeRaw: '50',
      inhalationInjury: true,
    });
    expect(ok.tbsaPercent).toBe(26);
    expect(ok.ubs?.status).toBe('ok');
    if (ok.ubs?.status === 'ok') {
      // 26 + 3 * 12 = 62 -> grave (>= 60)
      expect(ok.ubs.ubs).toBe(62);
      expect(ok.ubs.severity).toBe('high');
    }
    expect(ok.revisedBaux?.status).toBe('ok');
    if (ok.revisedBaux?.status === 'ok') {
      // 50 + 26 + 17 = 93
      expect(ok.revisedBaux.score).toBe(93);
      expect(ok.revisedBaux.severity).toBe('moderate');
    }

    const noInh = evaluateBurns({
      ageGroup: 'adult',
      coverages: { trunk_ant: 1, trunk_post: 1 },
      patientAgeRaw: '50',
      inhalationInjury: false,
    });
    expect(noInh.revisedBaux?.status === 'ok' && noInh.revisedBaux.score).toBe(76);

    const invalid3 = evaluateBurns({
      ageGroup: 'adult',
      coverages: { trunk_ant: 1 }, // 13 %
      thirdDegreePctRaw: '20',
    });
    expect(invalid3.ubs?.status).toBe('invalid');
  });
});
