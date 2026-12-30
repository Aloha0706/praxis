import { describe, expect, it } from 'vitest';
import { computePseDoseFromRate, computePseRate } from '../engines/pharma/pseEngine';
import { PHARMA_LIST } from '../engines/pharma/pharmaData';
import { FIVE_H_FIVE_T, RESCUE_CARDS, XABCDE_STEPS } from '../engines/resus/resusData';
import { BRICKS_BY_ID, CALCULATORS_BY_ID } from '../content/registry';

describe('Moteur PSE (calculateur de vitesse & conversion inverse)', () => {
  it('calcule Noradrénaline 0,2 µg/kg/min à 70 kg dans 8 mg / 50 mL → 5,25 mL/h', () => {
    const res = computePseRate({
      dose: 0.2,
      unit: 'mcg_kg_min',
      drugAmountMg: 8,
      volumeMl: 50,
      weightKg: 70,
    });
    expect(res.status).toBe('ok');
    if (res.status === 'ok') {
      expect(res.concentrationMgPerMl).toBeCloseTo(0.16, 4);
      expect(res.dosePerHourMg).toBeCloseTo(0.84, 4);
      expect(res.rateMlPerH).toBeCloseTo(5.25, 4);
      expect(res.autonomyHours).toBeCloseTo(50 / 5.25, 3);
    }
  });

  it('est exactement réversible (vitesse → dose → vitesse)', () => {
    const rev = computePseDoseFromRate({
      rateMlPerH: 5.25,
      unit: 'mcg_kg_min',
      drugAmountMg: 8,
      volumeMl: 50,
      weightKg: 70,
    });
    expect(rev.status).toBe('ok');
    if (rev.status === 'ok') {
      expect(rev.doseInUnit).toBeCloseTo(0.2, 4);
    }
  });

  it('calcule Nicardipine (mg/h) et Propofol (mg/kg/h) sans erreur', () => {
    const nic = computePseRate({
      dose: 5,
      unit: 'mg_h',
      drugAmountMg: 50,
      volumeMl: 50,
    });
    expect(nic.status === 'ok' && nic.rateMlPerH).toBeCloseTo(5, 4);

    const prop = computePseRate({
      dose: 2,
      unit: 'mg_kg_h',
      drugAmountMg: 500,
      volumeMl: 50,
      weightKg: 75,
    });
    expect(prop.status === 'ok' && prop.rateMlPerH).toBeCloseTo(15, 4);
  });

  it('rejette les valeurs invalides (NaN, <= 0, poids manquant)', () => {
    expect(
      computePseRate({ dose: 0.2, unit: 'mcg_kg_min', drugAmountMg: 8, volumeMl: 50 }).status,
    ).toBe('error');
    expect(
      computePseRate({ dose: 0, unit: 'mg_h', drugAmountMg: 50, volumeMl: 50 }).status,
    ).toBe('error');
    expect(
      computePseDoseFromRate({ rateMlPerH: Number.NaN, unit: 'mg_h', drugAmountMg: 50, volumeMl: 50 }).status,
    ).toBe('error');
  });
});

describe('Intégrité des liens Déchocage & Pharmacologie Lot 1', () => {
  it('vérifie que chaque brickId / toolId référencé existe dans le registre', () => {
    for (const step of XABCDE_STEPS) {
      for (const diff of step.differentials) {
        if (diff.brickId) {
          expect(BRICKS_BY_ID.has(diff.brickId), `brickId manquant: ${diff.brickId}`).toBe(true);
        }
        if (diff.toolId) {
          expect(CALCULATORS_BY_ID.has(diff.toolId), `toolId manquant: ${diff.toolId}`).toBe(true);
        }
      }
    }
    for (const card of RESCUE_CARDS) {
      if (card.brickId) {
        expect(BRICKS_BY_ID.has(card.brickId), `brickId manquant: ${card.brickId}`).toBe(true);
      }
      if (card.toolId) {
        expect(CALCULATORS_BY_ID.has(card.toolId), `toolId manquant: ${card.toolId}`).toBe(true);
      }
    }
    for (const drug of PHARMA_LIST) {
      for (const rel of drug.relatedBrickIds ?? []) {
        expect(BRICKS_BY_ID.has(rel.id), `relatedBrickId manquant: ${rel.id}`).toBe(true);
      }
    }
    expect(PHARMA_LIST).toHaveLength(36);
    expect(FIVE_H_FIVE_T).toHaveLength(10);
    expect(FIVE_H_FIVE_T.filter((x) => x.group === '5H')).toHaveLength(5);
    expect(FIVE_H_FIVE_T.filter((x) => x.group === '5T')).toHaveLength(5);
    expect(FIVE_H_FIVE_T.some((x) => x.id === 'h-hydrogene')).toBe(true);
    expect(FIVE_H_FIVE_T.some((x) => x.id === 't-sca')).toBe(true);
    expect(FIVE_H_FIVE_T.some((x) => x.id === 't-ep')).toBe(true);
  });
});
