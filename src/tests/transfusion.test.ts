import { describe, expect, it } from 'vitest';
import {
  TRANSFUSION_COMPLICATIONS,
  TRANSFUSION_TRAINING_CASES,
  checkRbcCompatibility,
  inferAboFromAgglutination,
  type AboGroup,
} from '../engines/transfusion/transfusionEngine';

describe('Moteur Transfusion — Beth-Vincent & compatibilité ABO (CGR)', () => {
  it('déduit exactement les 4 groupes ABO depuis les agglutinations Anti-A / Anti-B', () => {
    expect(inferAboFromAgglutination({ antiA: false, antiB: false })).toBe('O');
    expect(inferAboFromAgglutination({ antiA: true, antiB: false })).toBe('A');
    expect(inferAboFromAgglutination({ antiA: false, antiB: true })).toBe('B');
    expect(inferAboFromAgglutination({ antiA: true, antiB: true })).toBe('AB');
  });

  it('vérifie la matrice complète 4×4 de compatibilité ABO (16 combinaisons CGR)', () => {
    const expected: Record<AboGroup, Record<AboGroup, boolean>> = {
      O: { O: true, A: false, B: false, AB: false },
      A: { O: true, A: true, B: false, AB: false },
      B: { O: true, A: false, B: true, AB: false },
      AB: { O: true, A: true, B: true, AB: true },
    };

    const groups: AboGroup[] = ['O', 'A', 'B', 'AB'];
    for (const patient of groups) {
      for (const donor of groups) {
        const res = checkRbcCompatibility(patient, donor);
        expect(res.compatible, `Compatibilité ${donor} -> ${patient}`).toBe(
          expected[patient][donor],
        );
      }
    }
  });

  it('garantit la cohérence de tous les cas d’entraînement (identité + ABO)', () => {
    expect(TRANSFUSION_TRAINING_CASES.length).toBeGreaterThanOrEqual(8);
    for (const c of TRANSFUSION_TRAINING_CASES) {
      const p = inferAboFromAgglutination(c.patientAgg);
      const d = inferAboFromAgglutination(c.donorAgg);
      const aboOk = checkRbcCompatibility(p, d).compatible;
      expect(c.shouldTransfuse, `Incohérence cas ${c.id}`).toBe(c.identityCheckOk && aboOk);
    }
    expect(TRANSFUSION_COMPLICATIONS.length).toBeGreaterThanOrEqual(6);
  });
});
