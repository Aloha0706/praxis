import { describe, expect, it } from 'vitest';
import {
  CALC_CRB65,
  CALC_HEART,
  CALC_PHQ9,
  CALC_SCORE2,
} from '../content/calculators/mgCardioCalculators';
import { safeEvaluateCalculator } from '../core/safety/calculatorGuard';

describe('Pack Scores MG & Cardio (HEART, SCORE2, CRB-65, PHQ-9)', () => {
  it('classe correctement le score HEART (0–3 faible, 4–6 intermédiaire, 7–10 élevé)', () => {
    const low = CALC_HEART.compute({ history: '0', ecg: '0', age: '0', riskFactors: '1', troponin: '0' });
    expect(low.status === 'ok' && low.value).toBe(1);
    expect(low.status === 'ok' && low.severity).toBe('low');

    const mod = CALC_HEART.compute({ history: '1', ecg: '1', age: '1', riskFactors: '1', troponin: '1' });
    expect(mod.status === 'ok' && mod.value).toBe(5);
    expect(mod.status === 'ok' && mod.severity).toBe('high');

    const high = CALC_HEART.compute({ history: '2', ecg: '2', age: '2', riskFactors: '2', troponin: '2' });
    expect(high.status === 'ok' && high.value).toBe(10);
    expect(high.status === 'ok' && high.severity).toBe('critical');
  });

  it('calcule SCORE2 (France faible risque) avec invariance g/L vs mmol/L et rejette les valeurs invalides', () => {
    const resMmol = safeEvaluateCalculator(
      CALC_SCORE2,
      {
        region: 'low',
        sex: 'male',
        age: '55',
        smoking: true,
        sbp: '140',
        totalChol: '5.5',
        hdlChol: '1.2',
      },
      { totalChol: 'mmol/L', hdlChol: 'mmol/L' },
    );
    const resGL = safeEvaluateCalculator(
      CALC_SCORE2,
      {
        region: 'low',
        sex: 'male',
        age: '55',
        smoking: true,
        sbp: '140',
        totalChol: String(5.5 / 2.5863),
        hdlChol: String(1.2 / 2.5863),
      },
      { totalChol: 'g/L', hdlChol: 'g/L' },
    );

    expect(resMmol.status).toBe('ok');
    expect(resGL.status).toBe('ok');
    if (resMmol.status === 'ok' && resGL.status === 'ok') {
      expect(resMmol.value).toBe(resGL.value);
      expect(resMmol.secondaryValues?.some((s) => s.label.includes('non-HDL'))).toBe(true);
    }

    // Femme jeune non fumeuse à faible risque
    const lowFemale = CALC_SCORE2.compute({
      region: 'low',
      sex: 'female',
      age: 42,
      smoking: false,
      sbp: 115,
      totalChol: 4.5,
      hdlChol: 1.6,
    });
    expect(lowFemale.status === 'ok' && lowFemale.severity).toBe('low');

    // HDL >= Chol total rejeté
    const badHdl = CALC_SCORE2.compute({
      region: 'low',
      sex: 'male',
      age: 55,
      smoking: false,
      sbp: 130,
      totalChol: 4.0,
      hdlChol: 4.5,
    });
    expect(badHdl.status).toBe('invalid');

    // Âge hors 40-69 rejeté
    const badAge = CALC_SCORE2.compute({
      region: 'low',
      sex: 'male',
      age: 74,
      smoking: false,
      sbp: 130,
      totalChol: 5.0,
      hdlChol: 1.3,
    });
    expect(badAge.status).toBe('invalid');
  });

  it('classe correctement CRB-65 (/4) et bascule en CURB-65 (/5) avec l’option urée', () => {
    const c0 = CALC_CRB65.compute({ confusion: false, urea: 'not-done', respRate: false, lowBp: false, age65: false });
    expect(c0.status === 'ok' && c0.unit).toBe('/4');
    expect(c0.status === 'ok' && c0.severity).toBe('low');

    const c2 = CALC_CRB65.compute({ confusion: false, urea: 'not-done', respRate: true, lowBp: false, age65: true });
    expect(c2.status === 'ok' && c2.value).toBe(2);
    expect(c2.status === 'ok' && c2.severity).toBe('high');

    const c4 = CALC_CRB65.compute({ confusion: true, urea: 'not-done', respRate: true, lowBp: true, age65: true });
    expect(c4.status === 'ok' && c4.value).toBe(4);
    expect(c4.status === 'ok' && c4.severity).toBe('critical');

    // Mode CURB-65 (/5)
    const curbLow = CALC_CRB65.compute({ confusion: false, urea: 'normal', respRate: false, lowBp: false, age65: true });
    expect(curbLow.status === 'ok' && curbLow.unit).toBe('/5');
    expect(curbLow.status === 'ok' && curbLow.value).toBe(1);
    expect(curbLow.status === 'ok' && curbLow.severity).toBe('low');

    const curbMod = CALC_CRB65.compute({ confusion: false, urea: 'high', respRate: false, lowBp: false, age65: true });
    expect(curbMod.status === 'ok' && curbMod.value).toBe(2);
    expect(curbMod.status === 'ok' && curbMod.severity).toBe('high');

    const curbHigh = CALC_CRB65.compute({ confusion: true, urea: 'high', respRate: true, lowBp: false, age65: true });
    expect(curbHigh.status === 'ok' && curbHigh.value).toBe(4);
    expect(curbHigh.status === 'ok' && curbHigh.severity).toBe('critical');
  });

  it('déclenche l’alerte critique PHQ-9 dès que l’item 9 est >= 1 même sur score total bas', () => {
    const lowSafe = CALC_PHQ9.compute({
      q1: '1', q2: '0', q3: '0', q4: '0', q5: '0', q6: '0', q7: '0', q8: '0', q9: '0',
    });
    expect(lowSafe.status === 'ok' && lowSafe.value).toBe(1);
    expect(lowSafe.status === 'ok' && lowSafe.severity).toBe('low');

    const lowWithItem9 = CALC_PHQ9.compute({
      q1: '0', q2: '0', q3: '0', q4: '0', q5: '0', q6: '0', q7: '0', q8: '0', q9: '1',
    });
    expect(lowWithItem9.status === 'ok' && lowWithItem9.value).toBe(1);
    expect(lowWithItem9.status === 'ok' && lowWithItem9.severity).toBe('critical');
    expect(lowWithItem9.status === 'ok' && lowWithItem9.headline).toContain('ALERTE ITEM 9');
  });
});
