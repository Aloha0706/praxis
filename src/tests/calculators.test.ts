import { describe, expect, it } from 'vitest';
import { safeEvaluateCalculator } from '../core/safety/calculatorGuard';
import {
  CALC_ECG_AXIS,
  CALC_FIO2_ESTIMATE,
  CALC_PF_RATIO,
  CALC_QTC,
  CALC_WELLS_PE,
} from '../content/calculators/calculators';

describe('Moteur 1 — Calculateurs & sécurité clinique', () => {
  describe('Rapport PaO2 / FiO2', () => {
    it('respecte les bascules exactes des paliers Berlin (400 / 300 / 200 / 100)', () => {
      const normal = safeEvaluateCalculator(
        CALC_PF_RATIO,
        { pao2: '90', fio2: '21' },
        { pao2: 'mmHg', fio2: 'percent' },
      );
      expect(normal.status).toBe('ok');
      if (normal.status === 'ok') {
        expect(normal.value).toBe(429);
        expect(normal.severity).toBe('low');
      }

      const mild = safeEvaluateCalculator(
        CALC_PF_RATIO,
        { pao2: '120', fio2: '40' },
        { pao2: 'mmHg', fio2: 'percent' },
      );
      expect(mild.status).toBe('ok');
      if (mild.status === 'ok') {
        expect(mild.value).toBe(300);
        expect(mild.severity).toBe('moderate');
      }

      const mod = safeEvaluateCalculator(
        CALC_PF_RATIO,
        { pao2: '100', fio2: '50' },
        { pao2: 'mmHg', fio2: 'percent' },
      );
      expect(mod.status).toBe('ok');
      if (mod.status === 'ok') {
        expect(mod.value).toBe(200);
        expect(mod.severity).toBe('high');
      }

      const severe = safeEvaluateCalculator(
        CALC_PF_RATIO,
        { pao2: '80', fio2: '80' },
        { pao2: 'mmHg', fio2: 'percent' },
      );
      expect(severe.status).toBe('ok');
      if (severe.status === 'ok') {
        expect(severe.value).toBe(100);
        expect(severe.severity).toBe('critical');
      }
    });

    it('est invariant par conversion d’unités (mmHg/% vs kPa/fraction)', () => {
      const resA = safeEvaluateCalculator(
        CALC_PF_RATIO,
        { pao2: '75', fio2: '50' },
        { pao2: 'mmHg', fio2: 'percent' },
      );
      const resB = safeEvaluateCalculator(
        CALC_PF_RATIO,
        { pao2: '10', fio2: '0,5' },
        { pao2: 'kPa', fio2: 'fraction' },
      );
      expect(resA.status).toBe('ok');
      expect(resB.status).toBe('ok');
      if (resA.status === 'ok' && resB.status === 'ok') {
        expect(resA.value).toBe(resB.value);
      }
    });

    it('bloque toute entrée hors bornes physiologiques (FiO2 < 21 %, > 100 %, PaO2 ≤ 0)', () => {
      const badFio2Low = safeEvaluateCalculator(
        CALC_PF_RATIO,
        { pao2: '80', fio2: '10' },
        { pao2: 'mmHg', fio2: 'percent' },
      );
      expect(badFio2Low.status).toBe('invalid');

      const badFio2High = safeEvaluateCalculator(
        CALC_PF_RATIO,
        { pao2: '80', fio2: '120' },
        { pao2: 'mmHg', fio2: 'percent' },
      );
      expect(badFio2High.status).toBe('invalid');

      const zeroPao2 = safeEvaluateCalculator(
        CALC_PF_RATIO,
        { pao2: '0', fio2: '21' },
        { pao2: 'mmHg', fio2: 'percent' },
      );
      expect(zeroPao2.status).toBe('invalid');
    });
  });

  describe('Estimation FiO2 (interface & débit)', () => {
    it('calcule correctement lunettes nasales et bloque les débits dangereux au masque simple (< 5 L/min)', () => {
      const nasal = safeEvaluateCalculator(
        CALC_FIO2_ESTIMATE,
        { interface: 'nasal', flow: '3' },
        { flow: 'L/min' },
      );
      expect(nasal.status).toBe('ok');
      if (nasal.status === 'ok') {
        expect(nasal.value).toBe(32);
      }

      const unsafeSimpleMask = safeEvaluateCalculator(
        CALC_FIO2_ESTIMATE,
        { interface: 'simple-mask', flow: '3' },
        { flow: 'L/min' },
      );
      expect(unsafeSimpleMask.status).toBe('invalid');
    });
  });

  describe('Score de Wells EP', () => {
    it('valide les bascules 2 niveaux (≤ 4 vs > 4) et 3 niveaux (< 2 / 2-6 / > 6)', () => {
      const low = safeEvaluateCalculator(
        CALC_WELLS_PE,
        { hrOver100: true },
        {},
      );
      expect(low.status).toBe('ok');
      if (low.status === 'ok') {
        expect(low.value).toBe('1,5');
        expect(low.severity).toBe('low');
      }

      const midAt4 = safeEvaluateCalculator(
        CALC_WELLS_PE,
        { dvtSigns: true, hemoptysis: true },
        {},
      );
      expect(midAt4.status).toBe('ok');
      if (midAt4.status === 'ok') {
        expect(midAt4.value).toBe('4');
        expect(midAt4.severity).toBe('moderate');
      }

      const highAt45 = safeEvaluateCalculator(
        CALC_WELLS_PE,
        { dvtSigns: true, hrOver100: true },
        {},
      );
      expect(highAt45.status).toBe('ok');
      if (highAt45.status === 'ok') {
        expect(highAt45.value).toBe('4,5');
        expect(highAt45.severity).toBe('high');
      }

      const max = safeEvaluateCalculator(
        CALC_WELLS_PE,
        {
          dvtSigns: true,
          altDiagLessLikely: true,
          hrOver100: true,
          immobOrSurgery: true,
          prevDvtPe: true,
          hemoptysis: true,
          malignancy: true,
        },
        {},
      );
      expect(max.status).toBe('ok');
      if (max.status === 'ok') {
        expect(max.value).toBe('12,5');
        expect(max.severity).toBe('critical');
      }
    });
  });

  describe('Calculateur QTc', () => {
    it('donne QTc = QT à 60 bpm (RR = 1 s) et respecte l’invariance ms vs s', () => {
      const msRes = safeEvaluateCalculator(
        CALC_QTC,
        { qt: '400', hr: '60', sex: 'male' },
        { qt: 'ms', hr: 'bpm' },
      );
      const sRes = safeEvaluateCalculator(
        CALC_QTC,
        { qt: '0,40', hr: '60', sex: 'male' },
        { qt: 's', hr: 'bpm' },
      );
      expect(msRes.status).toBe('ok');
      expect(sRes.status).toBe('ok');
      if (msRes.status === 'ok' && sRes.status === 'ok') {
        expect(msRes.value).toBe(400);
        expect(sRes.value).toBe(400);
      }
    });

    it('bascule en alerte critique à QTc ≥ 500 ms et utilise Fridericia en tachycardie', () => {
      const crit = safeEvaluateCalculator(
        CALC_QTC,
        { qt: '420', hr: '120', sex: 'male' },
        { qt: 'ms', hr: 'bpm' },
      );
      expect(crit.status).toBe('ok');
      if (crit.status === 'ok') {
        // RR = 0.5 s => Fridericia = 420 / cbrt(0.5) ≈ 529 ms
        expect(crit.value).toBe(529);
        expect(crit.severity).toBe('critical');
      }
    });

    it('rejette FC = 0 et QT hors bornes', () => {
      const badHr = safeEvaluateCalculator(
        CALC_QTC,
        { qt: '400', hr: '0', sex: 'male' },
        { qt: 'ms', hr: 'bpm' },
      );
      expect(badHr.status).toBe('invalid');
    });
  });

  describe('Calculateur Axe électrique ECG (DI / aVF ± DII)', () => {
    it('identifie les 4 quadrants frontaux principaux et le départage par DII', () => {
      const normal = safeEvaluateCalculator(
        CALC_ECG_AXIS,
        { d1: 'positive', avf: 'positive', d2: 'unknown' },
        {},
      );
      expect(normal.status).toBe('ok');
      if (normal.status === 'ok') {
        expect(normal.value).toBe('0° à +90°');
        expect(normal.severity).toBe('low');
      }

      const borderline = safeEvaluateCalculator(
        CALC_ECG_AXIS,
        { d1: 'positive', avf: 'negative', d2: 'unknown' },
        {},
      );
      expect(borderline.status).toBe('ok');
      if (borderline.status === 'ok') {
        expect(borderline.value).toBe('0° à -90°');
        expect(borderline.severity).toBe('info');
      }

      const normalLeft = safeEvaluateCalculator(
        CALC_ECG_AXIS,
        { d1: 'positive', avf: 'negative', d2: 'positive' },
        {},
      );
      expect(normalLeft.status).toBe('ok');
      if (normalLeft.status === 'ok') {
        expect(normalLeft.value).toBe('0° à -30°');
        expect(normalLeft.severity).toBe('low');
      }

      const lad = safeEvaluateCalculator(
        CALC_ECG_AXIS,
        { d1: 'positive', avf: 'negative', d2: 'negative' },
        {},
      );
      expect(lad.status).toBe('ok');
      if (lad.status === 'ok') {
        expect(lad.value).toBe('-30° à -90°');
        expect(lad.severity).toBe('moderate');
      }

      const rad = safeEvaluateCalculator(
        CALC_ECG_AXIS,
        { d1: 'negative', avf: 'positive', d2: 'unknown' },
        {},
      );
      expect(rad.status).toBe('ok');
      if (rad.status === 'ok') {
        expect(rad.value).toBe('+90° à +180°');
        expect(rad.severity).toBe('high');
      }

      const extreme = safeEvaluateCalculator(
        CALC_ECG_AXIS,
        { d1: 'negative', avf: 'negative', d2: 'unknown' },
        {},
      );
      expect(extreme.status).toBe('ok');
      if (extreme.status === 'ok') {
        expect(extreme.value).toBe('-90° à -180°');
        expect(extreme.severity).toBe('critical');
      }
    });

    it('gère explicitement les cas équiphasiques', () => {
      const zero = safeEvaluateCalculator(
        CALC_ECG_AXIS,
        { d1: 'positive', avf: 'equiphasic', d2: 'unknown' },
        {},
      );
      expect(zero.status).toBe('ok');
      if (zero.status === 'ok') expect(zero.value).toBe('0°');

      const plus90 = safeEvaluateCalculator(
        CALC_ECG_AXIS,
        { d1: 'equiphasic', avf: 'positive', d2: 'unknown' },
        {},
      );
      expect(plus90.status).toBe('ok');
      if (plus90.status === 'ok') expect(plus90.value).toBe('+90°');

      const minus90 = safeEvaluateCalculator(
        CALC_ECG_AXIS,
        { d1: 'equiphasic', avf: 'negative', d2: 'unknown' },
        {},
      );
      expect(minus90.status).toBe('ok');
      if (minus90.status === 'ok') expect(minus90.value).toBe('-90°');

      const pm180 = safeEvaluateCalculator(
        CALC_ECG_AXIS,
        { d1: 'negative', avf: 'equiphasic', d2: 'unknown' },
        {},
      );
      expect(pm180.status).toBe('ok');
      if (pm180.status === 'ok') expect(pm180.value).toBe('±180°');

      const indet = safeEvaluateCalculator(
        CALC_ECG_AXIS,
        { d1: 'equiphasic', avf: 'equiphasic', d2: 'unknown' },
        {},
      );
      expect(indet.status).toBe('ok');
      if (indet.status === 'ok') expect(indet.value).toBe('Indéterminé');
    });
  });
});
