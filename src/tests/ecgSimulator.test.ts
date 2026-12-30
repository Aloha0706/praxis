import { describe, expect, it } from 'vitest';
import {
  asystoleSample,
  ECG_SIM_RHYTHMS,
  generateQuizQuestion,
  getRhythmsByFilter,
} from '../engines/ecg/ecgSimulatorEngine';
import { BRICKS_BY_ID } from '../content/registry';

describe('Simulateur ECG (28 rythmes & quiz)', () => {
  it('contient exactement 28 rythmes uniques sans NaN/Infinity sur 8 secondes', () => {
    expect(ECG_SIM_RHYTHMS).toHaveLength(28);
    const ids = new Set(ECG_SIM_RHYTHMS.map((r) => r.id));
    expect(ids.size).toBe(28);

    for (const rhythm of ECG_SIM_RHYTHMS) {
      for (let t = 0; t <= 8; t += 0.02) {
        const v = rhythm.sample(t);
        expect(Number.isFinite(v), `NaN/Infinity sur ${rhythm.id} à t=${t}`).toBe(true);
        expect(Math.abs(v), `amplitude hors bornes sur ${rhythm.id}`).toBeLessThan(10);
      }
      if (rhythm.relatedBrickId) {
        expect(
          BRICKS_BY_ID.has(rhythm.relatedBrickId),
          `relatedBrickId manquant: ${rhythm.relatedBrickId}`,
        ).toBe(true);
      }
    }
    expect(Number.isFinite(asystoleSample(1.2))).toBe(true);
  });

  it('filtre les pools (essentiel, blocs, all) et génère 4 options distinctes incluant la cible', () => {
    const ess = getRhythmsByFilter('essentiel');
    const blocs = getRhythmsByFilter('blocs');
    const all = getRhythmsByFilter('all');

    expect(ess.length).toBeGreaterThanOrEqual(8);
    expect(blocs.length).toBeGreaterThanOrEqual(8);
    expect(all).toHaveLength(28);

    const retro = ECG_SIM_RHYTHMS.find((r) => r.id === 'sim-junctional-retro');
    expect(retro).toBeDefined();
    // Onde P négative rétrograde bien visible à +0,105 s après le pic R
    expect(retro!.sample(0.105)).toBeLessThan(-0.18);

    const q = generateQuizQuestion(ess);
    expect(q.options).toHaveLength(4);
    expect(q.options.some((o) => o.id === q.target.id)).toBe(true);
    expect(new Set(q.options.map((o) => o.id)).size).toBe(4);
  });
});
