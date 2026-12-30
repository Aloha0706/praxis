import { describe, expect, it } from 'vitest';
import { CALC_ACR_EULAR_RA, CALC_ASDAS_CRP, CALC_DAS28 } from '../content/calculators/rhumatoCalculators';

describe('Scores de Rhumatologie (DAS28, ACR/EULAR 2010, ASDAS-CRP)', () => {
  it('calcule DAS28-CRP et DAS28-VS correctement', () => {
    const crpRes = CALC_DAS28.compute({
      variant: 'crp',
      tjc: 4,
      sjc: 4,
      eva: 50,
      marker: 15,
    });
    expect(crpRes.status).toBe('ok');
    if (crpRes.status === 'ok') {
      // 0.56*2 + 0.28*2 + 0.36*ln(16) + 0.014*50 + 0.96 = 4.338
      expect(crpRes.value).toBe('4,34');
      expect(crpRes.headline).toContain('modérée');
    }

    const vsRes = CALC_DAS28.compute({
      variant: 'vs',
      tjc: 1,
      sjc: 0,
      eva: 10,
      marker: 10,
    });
    expect(vsRes.status).toBe('ok');
    if (vsRes.status === 'ok') {
      expect(vsRes.headline).toContain('Rémission');
    }
  });

  it('évalue ACR/EULAR 2010 (seuil ≥ 6/10)', () => {
    const res = CALC_ACR_EULAR_RA.compute({
      joints: '3',
      serology: '3',
      acute: '1',
      duration: '1',
    });
    expect(res.status).toBe('ok');
    if (res.status === 'ok') {
      expect(res.value).toBe('8 / 10');
      expect(res.severity).toBe('high');
    }
  });

  it('calcule ASDAS-CRP avec plancher CRP 2 mg/L', () => {
    const res = CALC_ASDAS_CRP.compute({
      backPain: 6,
      morning: 5,
      global: 6,
      periph: 2,
      crp: 0.5,
    });
    expect(res.status).toBe('ok');
    if (res.status === 'ok') {
      // 0.72 + 0.30 + 0.66 + 0.14 + 0.58*ln(3) = 2.457
      expect(res.value).toBe('2,46');
      expect(res.headline).toContain('forte');
    }
  });
});
