import { describe, expect, it } from 'vitest';
import { convertUnit, parseClinicalNumber } from '../core/units/converter';

describe('Convertisseur d’unités SI canoniques', () => {
  it('convertit correctement kPa <-> mmHg avec invariance aller-retour', () => {
    const toMmHg = convertUnit(10, 'kPa', 'mmHg');
    expect(toMmHg.ok).toBe(true);
    if (toMmHg.ok) {
      expect(toMmHg.value).toBeCloseTo(75.0062, 3);
      const back = convertUnit(toMmHg.value, 'mmHg', 'kPa');
      expect(back.ok).toBe(true);
      if (back.ok) {
        expect(back.value).toBeCloseTo(10, 5);
      }
    }
  });

  it('convertit urée g/L <-> mmol/L et créatinine mg/L <-> µmol/L', () => {
    const urea = convertUnit(0.6, 'g/L', 'mmol/L', 'urea');
    expect(urea.ok).toBe(true);
    if (urea.ok) {
      expect(urea.value).toBeCloseTo(9.99, 2);
    }

    const creat = convertUnit(10, 'mg/L', 'umol/L', 'creatinine');
    expect(creat.ok).toBe(true);
    if (creat.ok) {
      expect(creat.value).toBeCloseTo(88.402, 2);
    }
  });

  it('rejette NaN, Infinity et les conversions incompatibles', () => {
    expect(convertUnit(Number.NaN, 'kPa', 'mmHg').ok).toBe(false);
    expect(convertUnit(Number.POSITIVE_INFINITY, 'kPa', 'mmHg').ok).toBe(false);
    expect(convertUnit(10, 'mmHg', 'mmol/L').ok).toBe(false);
  });

  it('parse correctement les saisies mobiles (virgule ou point) et bloque les saisies invalides', () => {
    expect(parseClinicalNumber('')).toBeNull();
    expect(parseClinicalNumber('   ')).toBeNull();
    expect(parseClinicalNumber('3,5')).toBe(3.5);
    expect(parseClinicalNumber('0.21')).toBe(0.21);
    expect(parseClinicalNumber('12abc')).toBe('invalid');
    expect(parseClinicalNumber('NaN')).toBe('invalid');
    expect(parseClinicalNumber('Infinity')).toBe('invalid');
  });
});
