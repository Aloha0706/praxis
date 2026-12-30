import { describe, expect, it } from 'vitest';
import {
  PEDIATRIC_AGE_BANDS,
  PEDIATRIC_NORMS_SOURCES,
  getPediatricBand,
  resolveAgeBandFromAge,
} from '../core/pediatrics/vitalNorms';
import { computePediatricDoses } from '../core/pediatrics/pediatricDoses';

describe('Normes pédiatriques dynamiques par tranche d’âge', () => {
  it('couvre les 7 tranches avec des sources EBM datées', () => {
    expect(PEDIATRIC_AGE_BANDS).toHaveLength(7);
    expect(PEDIATRIC_NORMS_SOURCES.length).toBeGreaterThan(0);
    for (const s of PEDIATRIC_NORMS_SOURCES) {
      expect(s.publicationYear).toBeGreaterThan(2000);
    }
  });

  it('respecte la monotonie physiologique (FC/FR décroissantes, PAS min et poids croissants)', () => {
    for (let i = 1; i < PEDIATRIC_AGE_BANDS.length; i++) {
      const prev = PEDIATRIC_AGE_BANDS[i - 1]!;
      const curr = PEDIATRIC_AGE_BANDS[i]!;

      expect(curr.hr.tachycardiaThreshold).toBeLessThan(prev.hr.tachycardiaThreshold);
      expect(curr.hr.bradycardiaThreshold).toBeLessThan(prev.hr.bradycardiaThreshold);
      expect(curr.rr.tachypneaThreshold).toBeLessThan(prev.rr.tachypneaThreshold);
      expect(curr.sbp.hypotensionThreshold).toBeGreaterThanOrEqual(
        prev.sbp.hypotensionThreshold,
      );
      expect(curr.estimatedWeightKg.typical).toBeGreaterThan(
        prev.estimatedWeightKg.typical,
      );
    }
  });

  it('résout correctement les âges en mois et en années et rejette les valeurs invalides', () => {
    expect(resolveAgeBandFromAge(0.5, 'months')).toBe('neonate');
    expect(resolveAgeBandFromAge(1, 'months')).toBe('infant_1_3m');
    expect(resolveAgeBandFromAge(6, 'months')).toBe('infant_3_12m');
    expect(resolveAgeBandFromAge(18, 'months')).toBe('toddler_1_2y');
    expect(resolveAgeBandFromAge(4, 'years')).toBe('preschool_2_5y');
    expect(resolveAgeBandFromAge(8, 'years')).toBe('school_5_12y');
    expect(resolveAgeBandFromAge(15, 'years')).toBe('adolescent_12_18y');

    expect(resolveAgeBandFromAge(-1, 'years')).toBeNull();
    expect(resolveAgeBandFromAge(19, 'years')).toBeNull();
    expect(resolveAgeBandFromAge(Number.NaN, 'months')).toBeNull();
    expect(resolveAgeBandFromAge(Number.POSITIVE_INFINITY, 'years')).toBeNull();
  });

  it('retourne la tranche exacte via getPediatricBand', () => {
    const neo = getPediatricBand('neonate');
    expect(neo.hr.svtAlertThreshold).toBe(220);
    expect(neo.sbp.hypotensionThreshold).toBe(60);
  });

  it('calcule les doses pédiatriques d’urgence au poids avec CI < 3 mois et plafonds adultes', () => {
    const infant = computePediatricDoses(5, 'infant_1_3m');
    expect(infant.status).toBe('ok');
    if (infant.status === 'ok') {
      expect(infant.rows.find((r) => r.id === 'ibuprofene')?.contraindicated).toBe(true);
    }

    const child = computePediatricDoses(20, 'school_5_12y');
    expect(child.status).toBe('ok');
    if (child.status === 'ok') {
      expect(child.rows.find((r) => r.id === 'paracetamol')?.doseText).toBe('300 mg / prise');
      expect(child.rows.find((r) => r.id === 'ibuprofene')?.doseText).toBe('200 mg / prise');
      expect(child.rows.find((r) => r.id === 'epi-acr')?.doseText).toContain('200 µg');
      expect(child.rows.find((r) => r.id === 'epi-anaph')?.doseText).toContain('200 µg');
      expect(child.rows.find((r) => r.id === 'nacl')?.doseText).toBe('200 – 400 mL / bolus');
    }

    const teen = computePediatricDoses(85, 'adolescent_12_18y');
    expect(teen.status).toBe('ok');
    if (teen.status === 'ok') {
      expect(teen.rows.find((r) => r.id === 'paracetamol')?.doseText).toBe('1000 mg / prise');
      expect(teen.rows.find((r) => r.id === 'ibuprofene')?.doseText).toBe('400 mg / prise');
      expect(teen.rows.find((r) => r.id === 'epi-anaph')?.doseText).toContain('500 µg');
    }

    expect(computePediatricDoses(-2, 'school_5_12y').status).toBe('invalid');
    expect(computePediatricDoses(150, 'adolescent_12_18y').status).toBe('invalid');
  });
});
