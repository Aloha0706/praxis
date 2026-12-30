import { describe, expect, it } from 'vitest';
import { evaluateBloodGas, type AbgRawInput } from '../engines/abg/abgEngine';

const BASE_ART: AbgRawInput = {
  sampleType: 'arterial',
  ph: '7,28',
  pco2: '26',
  pco2Unit: 'mmHg',
  hco3: '12',
  pao2: '98',
  pao2Unit: 'mmHg',
  fio2: '21',
  fio2Unit: 'percent',
  na: '138',
  cl: '98',
  albumin: '40',
  albuminUnit: 'g/L',
  lactate: '2,1',
  age: '28',
};

describe('Moteur GDS / GSV — Interprétation acido-basique & mode Entraînement', () => {
  it('détecte une acidose métabolique compensée (Winters exact) et génère le quiz', () => {
    const res = evaluateBloodGas(BASE_ART);
    expect(res.status).toBe('ok');
    if (res.status === 'ok') {
      expect(res.headline).toContain('Acidose métabolique');
      const comp = res.steps.find((s) => s.id === 'step-comp');
      expect(comp?.badge).toBe('Adaptée');
      expect(res.quizSteps.length).toBeGreaterThanOrEqual(4);
      expect(res.quizSteps.find((q) => q.id === 'quiz-comp')?.correctOptionId).toBe('adapted');
    }
  });

  it('repère une acidose respiratoire surajoutée (trouble mixte hors Winters)', () => {
    const res = evaluateBloodGas({
      ...BASE_ART,
      ph: '7,10',
      pco2: '40',
      hco3: '12',
    });
    expect(res.status).toBe('ok');
    if (res.status === 'ok') {
      expect(res.headline).toContain('acidose respiratoire');
      expect(res.quizSteps.find((q) => q.id === 'quiz-comp')?.correctOptionId).toBe('extra-acidosis');
    }
  });

  it('détecte une alcalose métabolique cachée (pH normal, TA élevé, Delta ratio > 2)', () => {
    const res = evaluateBloodGas({
      ...BASE_ART,
      ph: '7,38',
      pco2: '38',
      hco3: '22',
      na: '140',
      cl: '94',
      albumin: '40',
    });
    expect(res.status).toBe('ok');
    if (res.status === 'ok') {
      expect(res.headline).toContain('alcalose métabolique cachée');
      const ag = res.steps.find((s) => s.id === 'step-ag');
      expect(ag?.explanation).toContain('Delta ratio');
    }
  });

  it('détecte une incohérence Henderson-Hasselbalch', () => {
    const res = evaluateBloodGas({
      ...BASE_ART,
      ph: '7,60',
      pco2: '40',
      hco3: '12',
    });
    expect(res.status).toBe('ok');
    if (res.status === 'ok') {
      expect(res.warnings.some((w) => w.includes('Henderson-Hasselbalch'))).toBe(true);
    }
  });

  it('applique les verrous de sécurité veineux (Byrne 2014) et masque l’oxygénation', () => {
    const lowPv = evaluateBloodGas({
      ...BASE_ART,
      sampleType: 'venous',
      ph: '7,36',
      pco2: '42',
      hco3: '23',
      pao2: '38', // ignoré en veineux
    });
    expect(lowPv.status).toBe('ok');
    if (lowPv.status === 'ok') {
      expect(lowPv.steps.find((s) => s.id === 'step-o2')).toBeUndefined();
      expect(lowPv.warnings.some((w) => w.includes('peu probable'))).toBe(true);
    }

    const highPv = evaluateBloodGas({
      ...BASE_ART,
      sampleType: 'venous',
      ph: '7,28',
      pco2: '58',
      hco3: '26',
    });
    expect(highPv.status).toBe('ok');
    if (highPv.status === 'ok') {
      expect(highPv.warnings.some((w) => w.includes('NON') || w.includes('PAS cliniquement interchangeable'))).toBe(true);
    }
  });

  it('est invariant entre mmHg et kPa pour la pCO2 et bloque les valeurs hors bornes', () => {
    const mmHgRes = evaluateBloodGas({ ...BASE_ART, pco2: '40', pco2Unit: 'mmHg', ph: '7,40', hco3: '24' });
    const kPaRes = evaluateBloodGas({ ...BASE_ART, pco2: '5,333', pco2Unit: 'kPa', ph: '7,40', hco3: '24' });
    expect(mmHgRes.status).toBe('ok');
    expect(kPaRes.status).toBe('ok');
    if (mmHgRes.status === 'ok' && kPaRes.status === 'ok') {
      expect(mmHgRes.headline).toBe(kPaRes.headline);
    }

    const invalidPh = evaluateBloodGas({ ...BASE_ART, ph: '8,5' });
    expect(invalidPh.status).toBe('invalid');
  });
});
