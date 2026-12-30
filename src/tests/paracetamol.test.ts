import { describe, expect, it } from 'vitest';
import {
  computeNacRegimen,
  convertParacetamolToMgL,
  evaluateParacetamol,
  rumackThresholdMgL,
} from '../engines/tox/paracetamolEngine';

describe('Moteur Paracétamol — Nomogramme de Rumack-Matthew & NAC IV', () => {
  it('calcule les seuils exacts exponentiels (demi-vie 4 h) à H4, H8, H12 et H16', () => {
    expect(rumackThresholdMgL(4, 150)).toBeCloseTo(150, 2);
    expect(rumackThresholdMgL(8, 150)).toBeCloseTo(75, 2);
    expect(rumackThresholdMgL(12, 150)).toBeCloseTo(37.5, 2);
    expect(rumackThresholdMgL(16, 150)).toBeCloseTo(18.75, 2);
    expect(rumackThresholdMgL(4, 200)).toBeCloseTo(200, 2);
    expect(rumackThresholdMgL(8, 100)).toBeCloseTo(50, 2);
  });

  it('est invariant entre mg/L et µmol/L', () => {
    const mgL = evaluateParacetamol({
      ingestionMode: 'single-known',
      hoursSinceIngestion: 4,
      concentrationRaw: 160,
      unit: 'mg/L',
      highRiskTerrain: false,
      weightKg: 70,
    });
    const umolL = evaluateParacetamol({
      ingestionMode: 'single-known',
      hoursSinceIngestion: 4,
      concentrationRaw: 160 * 6.6155,
      unit: 'umol/L',
      highRiskTerrain: false,
      weightKg: 70,
    });

    expect(mgL.status).toBe('treat-standard');
    expect(umolL.status).toBe('treat-standard');
    expect(convertParacetamolToMgL(160 * 6.6155, 'umol/L')).toBeCloseTo(160, 1);
  });

  it('applique le seuil abaissé à 100 mg/L sur terrain à risque et détecte les prises massives', () => {
    const standard = evaluateParacetamol({
      ingestionMode: 'single-known',
      hoursSinceIngestion: 4,
      concentrationRaw: 120,
      unit: 'mg/L',
      highRiskTerrain: false,
    });
    const highRisk = evaluateParacetamol({
      ingestionMode: 'single-known',
      hoursSinceIngestion: 4,
      concentrationRaw: 120,
      unit: 'mg/L',
      highRiskTerrain: true,
    });
    const massive = evaluateParacetamol({
      ingestionMode: 'single-known',
      hoursSinceIngestion: 4,
      concentrationRaw: 350,
      unit: 'mg/L',
      highRiskTerrain: false,
    });

    expect(standard.status).toBe('below-line');
    expect(highRisk.status).toBe('treat-standard');
    expect(massive.status).toBe('treat-high');
    expect(massive.isMassiveOverdoseAlert).toBe(true);
  });

  it('signale H<4 trop précoce et nomogramme inapplicable sur H>24 ou prises répétées', () => {
    const early = evaluateParacetamol({
      ingestionMode: 'single-known',
      hoursSinceIngestion: 2,
      concentrationRaw: 180,
      unit: 'mg/L',
      highRiskTerrain: false,
    });
    expect(early.status).toBe('too-early');
    expect(early.showOnChart).toBe(false);

    const late = evaluateParacetamol({
      ingestionMode: 'single-known',
      hoursSinceIngestion: 28,
      concentrationRaw: 15,
      unit: 'mg/L',
      highRiskTerrain: false,
    });
    expect(late.status).toBe('inapplicable');

    const repeated = evaluateParacetamol({
      ingestionMode: 'repeated-or-unknown',
      hoursSinceIngestion: 6,
      concentrationRaw: 60,
      unit: 'mg/L',
      highRiskTerrain: false,
    });
    expect(repeated.status).toBe('inapplicable');
  });

  it('calcule les posologies NAC IV (Prescott 21 h & SNAP 12 h) avec plafonnement à 110 kg', () => {
    const p70 = computeNacRegimen(70, 'prescott-21h');
    expect(p70.weightCapped).toBe(false);
    expect(p70.steps[0]?.doseGrams).toBe(10.5);
    expect(p70.steps[1]?.doseGrams).toBe(3.5);
    expect(p70.steps[2]?.doseGrams).toBe(7);
    expect(p70.totalGrams).toBe(21);

    const s140 = computeNacRegimen(140, 'snap-12h');
    expect(s140.weightCapped).toBe(true);
    expect(s140.effectiveWeightKg).toBe(110);
    expect(s140.steps[0]?.doseGrams).toBe(11);
    expect(s140.steps[1]?.doseGrams).toBe(22);
    expect(s140.totalGrams).toBe(33);
  });
});
