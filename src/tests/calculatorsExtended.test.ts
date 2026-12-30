import { describe, expect, it } from 'vitest';
import { safeEvaluateCalculator } from '../core/safety/calculatorGuard';
import {
  CALC_ANION_GAP,
  CALC_CA_CORRECTED,
  CALC_CKD_EPI,
  CALC_COCKCROFT,
  CALC_FENA,
  CALC_FEUREA,
  CALC_FREE_WATER_DEFICIT,
  CALC_NA_CORRECTED,
  CALC_OSMOLALITY,
} from '../content/calculators/ionsCalculators';
import {
  CALC_BASDAI,
  CALC_MCISAAC,
  CALC_PBW_VENTILATION,
  CALC_PEAK_FLOW,
  CALC_SPIROMETRY_GOLD,
} from '../content/calculators/pneumoMgCalculators';
import {
  CALC_4T_HIT,
  CALC_CCHR,
  CALC_CHA2DS2_VA,
  CALC_CUSHMAN,
  CALC_GCS,
  CALC_GENEVA_SIMPLIFIED,
  CALC_HBPM,
  CALC_HNF,
  CALC_MODIFIED_FISHER,
  CALC_NIHSS,
  CALC_PECARN_HEAD,
  CALC_PERC,
  CALC_PLASMIC,
  CALC_QSOFA,
  CALC_RCVS2,
  CALC_SOFA,
  CALC_WFNS,
  CALC_YEARS_PE,
} from '../content/calculators/urgencesReaCalculators';

describe('Pack Ions & Néphrologie (7 calculateurs)', () => {
  it('Natrémie corrigée : Katz vs Hillier et invariance mmol/L vs g/L', () => {
    const katzMmol = safeEvaluateCalculator(
      CALC_NA_CORRECTED,
      { na: '130', glucose: '16,65' },
      { na: 'mmol/L', glucose: 'mmol/L' },
    );
    const katzGL = safeEvaluateCalculator(
      CALC_NA_CORRECTED,
      { na: '130', glucose: '3,0' },
      { na: 'mmol/L', glucose: 'g/L' },
    );
    expect(katzMmol.status).toBe('ok');
    expect(katzGL.status).toBe('ok');
    if (katzMmol.status === 'ok' && katzGL.status === 'ok') {
      // 130 + 1.6 * 2 = 133.2
      expect(katzMmol.value).toBe('133,2');
      expect(katzMmol.value).toBe(katzGL.value);
    }

    const hillier = safeEvaluateCalculator(
      CALC_NA_CORRECTED,
      { na: '130', glucose: '27,75' },
      { na: 'mmol/L', glucose: 'mmol/L' },
    );
    expect(hillier.status).toBe('ok');
    if (hillier.status === 'ok') {
      // 130 + 2.4 * 4 = 139.6
      expect(hillier.value).toBe('139,6');
    }
  });

  it('Calcémie corrigée : formule de Payne et invariance mmol/L vs mg/L', () => {
    const mmol = safeEvaluateCalculator(
      CALC_CA_CORRECTED,
      { ca: '2,0', albumin: '25' },
      { ca: 'mmol/L', albumin: 'g/L' },
    );
    const mgL = safeEvaluateCalculator(
      CALC_CA_CORRECTED,
      { ca: '80,16', albumin: '2,5' },
      { ca: 'mg/L', albumin: 'g/dL' },
    );
    expect(mmol.status).toBe('ok');
    expect(mgL.status).toBe('ok');
    if (mmol.status === 'ok' && mgL.status === 'ok') {
      // 2.0 + 0.02 * 15 = 2.30
      expect(mmol.value).toBe('2,3');
      expect(mgL.value).toBe('2,3');
    }
  });

  it('Trou anionique + Figge + Delta ratio', () => {
    const res = safeEvaluateCalculator(
      CALC_ANION_GAP,
      { na: '140', cl: '100', hco3: '14', albumin: '20' },
      { na: 'mmol/L', cl: 'mmol/L', hco3: 'mmol/L', albumin: 'g/L' },
    );
    expect(res.status).toBe('ok');
    if (res.status === 'ok') {
      // raw AG = 26 ; Figge = 26 + 0.25 * 20 = 31
      expect(res.value).toBe('31');
      expect(res.severity).toBe('critical');
    }
  });

  it('Osmolalité calculée & Trou osmolaire toxique', () => {
    const res = safeEvaluateCalculator(
      CALC_OSMOLALITY,
      { na: '140', glucose: '5,5', urea: '5', measuredOsm: '320' },
      { na: 'mmol/L', glucose: 'mmol/L', urea: 'mmol/L', measuredOsm: 'mOsm/kg' },
    );
    expect(res.status).toBe('ok');
    if (res.status === 'ok') {
      // osmCalc = 280 + 5.5 + 5 = 290.5 -> gap = 29.5
      expect(res.value).toBe('29,5');
      expect(res.severity).toBe('critical');
    }
  });

  it('FENa & FEurée : invariance d’unités créat urinaire (mmol/L vs µmol/L)', () => {
    const fenaMmol = safeEvaluateCalculator(
      CALC_FENA,
      { uNa: '10', pNa: '140', pCreat: '140', uCreat: '10' },
      { uNa: 'mmol/L', pNa: 'mmol/L', pCreat: 'umol/L', uCreat: 'mmol/L' },
    );
    const fenaUmol = safeEvaluateCalculator(
      CALC_FENA,
      { uNa: '10', pNa: '140', pCreat: '140', uCreat: '10000' },
      { uNa: 'mmol/L', pNa: 'mmol/L', pCreat: 'umol/L', uCreat: 'umol/L' },
    );
    expect(fenaMmol.status).toBe('ok');
    expect(fenaUmol.status).toBe('ok');
    if (fenaMmol.status === 'ok' && fenaUmol.status === 'ok') {
      // 100 * (10 * 140) / (140 * 10000) = 0.10%
      expect(fenaMmol.value).toBe('0,1');
      expect(fenaMmol.value).toBe(fenaUmol.value);
    }

    const feurea = safeEvaluateCalculator(
      CALC_FEUREA,
      { uUrea: '150', pUrea: '15', pCreat: '180', uCreat: '9' },
      { uUrea: 'mmol/L', pUrea: 'mmol/L', pCreat: 'umol/L', uCreat: 'mmol/L' },
    );
    expect(feurea.status).toBe('ok');
    if (feurea.status === 'ok') {
      // 100 * (150 * 180) / (15 * 9000) = 20%
      expect(feurea.value).toBe('20');
      expect(feurea.severity).toBe('info');
    }
  });

  it('FENa : filtre de sécurité diurétiques bloque immédiatement et renvoie vers FEurée', () => {
    const blocked = safeEvaluateCalculator(
      CALC_FENA,
      { onDiuretics: true },
      {},
    );
    expect(blocked.status).toBe('ok');
    if (blocked.status === 'ok') {
      expect(blocked.value).toBe('Ininterprétable');
      expect(blocked.severity).toBe('critical');
      expect(blocked.suggestedToolIds).toContain('calc-feurea');
    }

    const incompleteNoDiuretics = safeEvaluateCalculator(
      CALC_FENA,
      { onDiuretics: false, uNa: '10' },
      { uNa: 'mmol/L' },
    );
    expect(incompleteNoDiuretics.status).toBe('incomplete');
  });

  it('CKD-EPI 2021 : calcul exact et invariance µmol/L vs mg/dL', () => {
    const umol = safeEvaluateCalculator(
      CALC_CKD_EPI,
      { creat: '88,4', age: '50', sex: 'male' },
      { creat: 'umol/L', age: 'ans' },
    );
    const mgdl = safeEvaluateCalculator(
      CALC_CKD_EPI,
      { creat: '1,0', age: '50', sex: 'male' },
      { creat: 'mg/dL', age: 'ans' },
    );
    expect(umol.status).toBe('ok');
    expect(mgdl.status).toBe('ok');
    if (umol.status === 'ok' && mgdl.status === 'ok') {
      expect(umol.value).toBe(mgdl.value);
      expect(umol.value).toBe(92);
    }
  });
});

describe('Pack Pneumologie & MG (4 calculateurs)', () => {
  it('McIsaac : bornes de −1 à +5', () => {
    const min = safeEvaluateCalculator(CALC_MCISAAC, { ageGroup: '45+' }, {});
    expect(min.status).toBe('ok');
    if (min.status === 'ok') expect(min.value).toBe(-1);

    const max = safeEvaluateCalculator(
      CALC_MCISAAC,
      { fever: true, noCough: true, tenderNodes: true, tonsillarExudate: true, ageGroup: '3-14' },
      {},
    );
    expect(max.status).toBe('ok');
    if (max.status === 'ok') {
      expect(max.value).toBe(5);
      expect(max.severity).toBe('high');
    }
  });

  it('Peak Flow (Nunn & Gregg) : prédit cohérent et zone rouge < 50 %', () => {
    const res = safeEvaluateCalculator(
      CALC_PEAK_FLOW,
      { sex: 'male', age: '35', height: '175', measured: '250' },
      { age: 'ans', height: 'cm', measured: 'L/min' },
    );
    expect(res.status).toBe('ok');
    if (res.status === 'ok') {
      expect(res.severity).toBe('critical');
    }
  });

  it('Spirométrie / GOLD : rejette VEMS > CVF et classe GOLD E', () => {
    const invalid = safeEvaluateCalculator(
      CALC_SPIROMETRY_GOLD,
      { fev1: '3,5', fvc: '3,0' },
      { fev1: 'L', fvc: 'L' },
    );
    expect(invalid.status).toBe('invalid');

    const goldE = safeEvaluateCalculator(
      CALC_SPIROMETRY_GOLD,
      { fev1: '1,5', fvc: '3,0', fev1PctPred: '48', exacerbations: 'high', symptoms: 'high' },
      { fev1: 'L', fvc: 'L', fev1PctPred: 'percent' },
    );
    expect(goldE.status).toBe('ok');
    if (goldE.status === 'ok') {
      expect(goldE.value).toBe('50 %');
      expect(goldE.unit).toBe('GOLD E');
    }
  });

  it('PBW ARDSNet : calcule poids idéal sur la taille', () => {
    const res = safeEvaluateCalculator(
      CALC_PBW_VENTILATION,
      { sex: 'male', height: '175' },
      { height: 'cm' },
    );
    expect(res.status).toBe('ok');
    if (res.status === 'ok') {
      // 50 + 0.91 * (175 - 152.4) = 70.566 -> 70,6
      expect(res.value).toBe('70,6');
    }
  });
});

describe('Pack Urgences / Cardio / Réa (5 scores)', () => {
  it('Genève révisé simplifié : seuils 2 et 3 niveaux', () => {
    const low = safeEvaluateCalculator(CALC_GENEVA_SIMPLIFIED, { hr: '75-94' }, {});
    expect(low.status).toBe('ok');
    if (low.status === 'ok') {
      expect(low.value).toBe(1);
      expect(low.severity).toBe('low');
    }

    const high = safeEvaluateCalculator(
      CALC_GENEVA_SIMPLIFIED,
      { ageOver65: true, hemoptysis: true, malignancy: true, hr: '>=95' },
      {},
    );
    expect(high.status).toBe('ok');
    if (high.status === 'ok') {
      expect(high.value).toBe(5);
      expect(high.severity).toBe('critical');
    }
  });

  it('PERC : 0/8 exclut si pré-test faible, ≥ 1 impose poursuite', () => {
    const zero = safeEvaluateCalculator(CALC_PERC, {}, {});
    expect(zero.status).toBe('ok');
    if (zero.status === 'ok') expect(zero.value).toBe('0 / 8');

    const one = safeEvaluateCalculator(CALC_PERC, { age50: true }, {});
    expect(one.status).toBe('ok');
    if (one.status === 'ok') expect(one.severity).toBe('high');
  });

  it('CHA₂DS₂-VA (ESC 2024) : évite le double comptage d’âge et retire le sexe', () => {
    const res = safeEvaluateCalculator(
      CALC_CHA2DS2_VA,
      { ageBand: '>=75', htn: true, stroke: true },
      {},
    );
    expect(res.status).toBe('ok');
    if (res.status === 'ok') {
      expect(res.value).toBe(5);
      expect(res.severity).toBe('high');
    }
  });

  it('Glasgow (GCS) & extension Glasgow-Liège (/20) : alerte si ≤ 8 ou R ≤ 2', () => {
    const coma = safeEvaluateCalculator(
      CALC_GCS,
      { eye: '2', verbal: '2', motor: '4', brainstem: 'none' },
      {},
    );
    expect(coma.status).toBe('ok');
    if (coma.status === 'ok') {
      expect(coma.value).toBe('8 / 15');
      expect(coma.severity).toBe('critical');
    }

    const gls = safeEvaluateCalculator(
      CALC_GCS,
      { eye: '1', verbal: '1', motor: '2', brainstem: '2' },
      {},
    );
    expect(gls.status).toBe('ok');
    if (gls.status === 'ok') {
      expect(gls.value).toBe('6 / 20');
      expect(gls.severity).toBe('critical');
      expect(gls.secondaryValues?.some((sv) => sv.value === 'Y1 V1 M2 R2')).toBe(true);
    }
  });

  it('YEARS (EP) : seuil 1 000 ng/mL si 0 item vs 500 ng/mL si ≥ 1 item', () => {
    const zeroExcluded = safeEvaluateCalculator(
      CALC_YEARS_PE,
      { ddimer: '850' },
      { ddimer: 'ng/mL' },
    );
    expect(zeroExcluded.status).toBe('ok');
    if (zeroExcluded.status === 'ok') {
      expect(zeroExcluded.value).toBe('EP exclue');
      expect(zeroExcluded.severity).toBe('low');
    }

    const oneCtpa = safeEvaluateCalculator(
      CALC_YEARS_PE,
      { hemoptysis: true, ddimer: '850' },
      { ddimer: 'ng/mL' },
    );
    expect(oneCtpa.status).toBe('ok');
    if (oneCtpa.status === 'ok') {
      expect(oneCtpa.value).toBe('Angioscanner');
      expect(oneCtpa.severity).toBe('high');
    }

    const oneExcluded = safeEvaluateCalculator(
      CALC_YEARS_PE,
      { dvtSigns: true, ddimer: '420' },
      { ddimer: 'ng/mL' },
    );
    expect(oneExcluded.status).toBe('ok');
    if (oneExcluded.status === 'ok') {
      expect(oneExcluded.value).toBe('EP exclue');
    }

    const noDdimer = safeEvaluateCalculator(CALC_YEARS_PE, {}, {});
    expect(noDdimer.status).toBe('ok');
    if (noDdimer.status === 'ok') {
      expect(noDdimer.value).toBe('< 1000 ng/mL');
    }
  });

  it('Canadian CT Head Rule : exclusions, haut risque, risque modéré et 0 critère', () => {
    const pedExcl = safeEvaluateCalculator(CALC_CCHR, { exclAgeUnder16: true }, {});
    expect(pedExcl.status).toBe('ok');
    if (pedExcl.status === 'ok') {
      expect(pedExcl.value).toBe('Hors règle');
      expect(pedExcl.headline).toContain('PECARN');
    }

    const anticoagExcl = safeEvaluateCalculator(CALC_CCHR, { exclAnticoag: true }, {});
    expect(anticoagExcl.status).toBe('ok');
    if (anticoagExcl.status === 'ok') {
      expect(anticoagExcl.value).toBe('Hors règle');
      expect(anticoagExcl.severity).toBe('critical');
    }

    const highRisk = safeEvaluateCalculator(CALC_CCHR, { hrAge65: true }, {});
    expect(highRisk.status).toBe('ok');
    if (highRisk.status === 'ok') {
      expect(highRisk.value).toBe('TDM urgent');
      expect(highRisk.severity).toBe('critical');
    }

    const medRisk = safeEvaluateCalculator(CALC_CCHR, { mrAmnesia30: true }, {});
    expect(medRisk.status).toBe('ok');
    if (medRisk.status === 'ok') {
      expect(medRisk.value).toBe('TDM indiqué');
      expect(medRisk.severity).toBe('high');
    }

    const none = safeEvaluateCalculator(CALC_CCHR, {}, {});
    expect(none.status).toBe('ok');
    if (none.status === 'ok') {
      expect(none.value).toBe('Pas de TDM');
      expect(none.severity).toBe('low');
    }
  });

  it('WFNS (HSA) : grades I à V selon GCS et déficit moteur', () => {
    const g1 = safeEvaluateCalculator(CALC_WFNS, { gcsBand: '15', motorDeficit: false }, {});
    expect(g1.status === 'ok' && g1.value).toBe('Grade I');

    const g2 = safeEvaluateCalculator(CALC_WFNS, { gcsBand: '13-14', motorDeficit: false }, {});
    expect(g2.status === 'ok' && g2.value).toBe('Grade II');

    const g3 = safeEvaluateCalculator(CALC_WFNS, { gcsBand: '13-14', motorDeficit: true }, {});
    expect(g3.status === 'ok' && g3.value).toBe('Grade III');

    const g4 = safeEvaluateCalculator(CALC_WFNS, { gcsBand: '7-12', motorDeficit: false }, {});
    expect(g4.status === 'ok' && g4.value).toBe('Grade IV');

    const g5 = safeEvaluateCalculator(CALC_WFNS, { gcsBand: '3-6', motorDeficit: true }, {});
    expect(g5.status === 'ok' && g5.value).toBe('Grade V');
  });

  it('PECARN (TC léger pédiatrique) : haut risque, intermédiaire et très faible risque', () => {
    const low = safeEvaluateCalculator(CALC_PECARN_HEAD, { ageBand: '<2' }, {});
    expect(low.status === 'ok' && low.value).toBe('Pas de TDM');

    const mid = safeEvaluateCalculator(CALC_PECARN_HEAD, { ageBand: '>=2', loc: true }, {});
    expect(mid.status === 'ok' && mid.value).toBe('Obs. vs TDM');

    const high = safeEvaluateCalculator(CALC_PECARN_HEAD, { ageBand: '<2', gcsBelow15OrAms: true }, {});
    expect(high.status === 'ok' && high.value).toBe('TDM recommandé');
  });

  it('BASDAI (SpA) : formule exacte (Q1+Q2+Q3+Q4+(Q5+Q6)/2)/5 et seuil 4/10', () => {
    // (6+6+4+4+(8+6)/2)/5 = 27/5 = 5.4
    const active = safeEvaluateCalculator(
      CALC_BASDAI,
      { q1: '6', q2: '6', q3: '4', q4: '4', q5: '8', q6: '6' },
      {},
    );
    expect(active.status).toBe('ok');
    if (active.status === 'ok') {
      expect(active.value).toBe('5,4');
      expect(active.severity).toBe('high');
    }

    const inactive = safeEvaluateCalculator(
      CALC_BASDAI,
      { q1: '2', q2: '3', q3: '1', q4: '1', q5: '2', q6: '2' },
      {},
    );
    expect(inactive.status).toBe('ok');
    if (inactive.status === 'ok') {
      expect(inactive.severity).toBe('low');
    }
  });

  it('HBPM : verrous TIH & ClCr < 30, doses curatives exactes Énoxaparine vs Tinzaparine', () => {
    const hit = safeEvaluateCalculator(
      CALC_HBPM,
      { molecule: 'enoxaparin', indication: 'curative', weight: '70', clcr: '80', historyHit: true },
      {},
    );
    expect(hit.status === 'ok' && hit.value).toBe('CONTRE-INDIQUÉ');

    const renalCur = safeEvaluateCalculator(
      CALC_HBPM,
      { molecule: 'enoxaparin', indication: 'curative', weight: '70', clcr: '25' },
      {},
    );
    expect(renalCur.status === 'ok' && renalCur.value).toBe('HNF préférée');

    const renalPrev = safeEvaluateCalculator(
      CALC_HBPM,
      { molecule: 'enoxaparin', indication: 'prophylaxis-high', weight: '70', clcr: '25' },
      {},
    );
    expect(renalPrev.status === 'ok' && renalPrev.value).toBe('2 000 UI × 1/j');

    const enox70 = safeEvaluateCalculator(
      CALC_HBPM,
      { molecule: 'enoxaparin', indication: 'curative', weight: '70', clcr: '80' },
      {},
    );
    expect(enox70.status === 'ok' && enox70.value).toContain('7');
    expect(enox70.status === 'ok' && enox70.value).toContain('× 2/j');

    const tinza70 = safeEvaluateCalculator(
      CALC_HBPM,
      { molecule: 'tinzaparin', indication: 'curative', weight: '70', clcr: '80' },
      {},
    );
    expect(tinza70.status === 'ok' && tinza70.value).toContain('12');
    expect(tinza70.status === 'ok' && tinza70.value).toContain('× 1/j');
  });

  it('Cockcroft-Gault : homme/femme, invariance unités et seuil critique < 30 mL/min', () => {
    const maleUmol = safeEvaluateCalculator(
      CALC_COCKCROFT,
      { sex: 'male', age: '70', weight: '70', creat: '176,8' },
      { age: 'ans', weight: 'kg', creat: 'umol/L' },
    );
    const maleMgDl = safeEvaluateCalculator(
      CALC_COCKCROFT,
      { sex: 'male', age: '70', weight: '70', creat: '2,0' },
      { age: 'ans', weight: 'kg', creat: 'mg/dL' },
    );
    expect(maleUmol.status).toBe('ok');
    expect(maleMgDl.status).toBe('ok');
    if (maleUmol.status === 'ok' && maleMgDl.status === 'ok') {
      // (70 * 70 * 1.23) / 176.804 = 34
      expect(maleUmol.value).toBe(maleMgDl.value);
      expect(maleUmol.value).toBe(34);
    }

    const severe = safeEvaluateCalculator(
      CALC_COCKCROFT,
      { sex: 'female', age: '82', weight: '50', creat: '120' },
      { age: 'ans', weight: 'kg', creat: 'umol/L' },
    );
    expect(severe.status).toBe('ok');
    if (severe.status === 'ok') {
      // (58 * 50 * 1.04) / 120 = 25
      expect(severe.value).toBe(25);
      expect(severe.severity).toBe('critical');
    }
  });

  it('4T (TIH) : faible / intermédiaire / élevée', () => {
    const low = safeEvaluateCalculator(CALC_4T_HIT, { thrombocytopenia: '1', timing: '1', thrombosis: '0', otherCauses: '0' }, {});
    expect(low.status === 'ok' && low.severity).toBe('low');
    const mid = safeEvaluateCalculator(CALC_4T_HIT, { thrombocytopenia: '2', timing: '2', thrombosis: '0', otherCauses: '1' }, {});
    expect(mid.status === 'ok' && mid.severity).toBe('high');
    const high = safeEvaluateCalculator(CALC_4T_HIT, { thrombocytopenia: '2', timing: '2', thrombosis: '2', otherCauses: '1' }, {});
    expect(high.status === 'ok' && high.severity).toBe('critical');
  });

  it('Cushman (sevrage alcoolique) : < 7 / 7–14 / > 14', () => {
    const mild = safeEvaluateCalculator(CALC_CUSHMAN, { fc: '1', pas: '1', fr: '0', tremor: '1', sweating: '0', agitation: '0', sensory: '0' }, {});
    expect(mild.status === 'ok' && mild.value).toBe('3 / 21');
    const mod = safeEvaluateCalculator(CALC_CUSHMAN, { fc: '2', pas: '2', fr: '1', tremor: '2', sweating: '1', agitation: '1', sensory: '0' }, {});
    expect(mod.status === 'ok' && mod.severity).toBe('high');
    const sev = safeEvaluateCalculator(CALC_CUSHMAN, { fc: '3', pas: '2', fr: '2', tremor: '3', sweating: '2', agitation: '2', sensory: '2' }, {});
    expect(sev.status === 'ok' && sev.severity).toBe('critical');
  });

  it('NIHSS (AVC) & Fisher modifié (HSA)', () => {
    const zero = safeEvaluateCalculator(CALC_NIHSS, {}, {});
    expect(zero.status === 'ok' && zero.value).toBe('0 / 42');
    const minor = safeEvaluateCalculator(CALC_NIHSS, { i4: '1', i5a: '1', i10: '1' }, {});
    expect(minor.status === 'ok' && minor.value).toBe('3 / 42');
    const severe = safeEvaluateCalculator(CALC_NIHSS, { i1a: '2', i1b: '2', i1c: '2', i2: '2', i3: '2', i4: '3', i5a: '4', i6a: '4', i9: '2' }, {});
    expect(severe.status === 'ok' && severe.severity).toBe('critical');

    const f4 = safeEvaluateCalculator(CALC_MODIFIED_FISHER, { grade: '4' }, {});
    expect(f4.status === 'ok' && f4.value).toBe('Grade 4');
    expect(f4.status === 'ok' && f4.severity).toBe('critical');
  });

  it('Déficit en eau libre (Adrogué & Madias) & Score SOFA (Sepsis-3)', () => {
    const fwd = safeEvaluateCalculator(
      CALC_FREE_WATER_DEFICIT,
      { profile: 'male', weight: '70', na: '154', targetNa: '140' },
      { weight: 'kg', na: 'mmol/L', targetNa: 'mmol/L' },
    );
    expect(fwd.status).toBe('ok');
    if (fwd.status === 'ok') {
      // 0.6 * 70 * (154/140 - 1) = 4.2 L
      expect(fwd.value).toBe('4,2');
      expect(fwd.unit).toBe('L');
    }

    const sofa0 = safeEvaluateCalculator(CALC_SOFA, {}, {});
    expect(sofa0.status === 'ok' && sofa0.value).toBe('0 / 24');

    const sepsis = safeEvaluateCalculator(
      CALC_SOFA,
      { resp: '2', coag: '1', renal: '1' },
      {},
    );
    expect(sepsis.status === 'ok' && sepsis.value).toBe('4 / 24');
    expect(sepsis.status === 'ok' && sepsis.severity).toBe('moderate');

    const severe = safeEvaluateCalculator(
      CALC_SOFA,
      { resp: '4', coag: '3', liver: '2', cv: '4', cns: '2', renal: '3' },
      {},
    );
    expect(severe.status === 'ok' && severe.value).toBe('18 / 24');
    expect(severe.status === 'ok' && severe.severity).toBe('critical');
  });

  it('HNF (IVSE / Calciparine) : bolus, vitesses mL/h, plafonnement SCA, préventif SC et verrou TIH', () => {
    const mtev = safeEvaluateCalculator(
      CALC_HNF,
      { molecule: 'ivse', indication: 'mtev', weight: '70', syringeConc: '500', historyHit: false },
      { weight: 'kg' },
    );
    expect(mtev.status).toBe('ok');
    if (mtev.status === 'ok') {
      expect(mtev.value).toBe('1 250 UI/h');
      expect(mtev.unit).toBe('2,5 mL/h');
      expect(mtev.headline).toContain('5 600 UI');
    }

    const scaCapped = safeEvaluateCalculator(
      CALC_HNF,
      { molecule: 'ivse', indication: 'sca', weight: '100', syringeConc: '500', historyHit: false },
      { weight: 'kg' },
    );
    expect(scaCapped.status).toBe('ok');
    if (scaCapped.status === 'ok') {
      expect(scaCapped.value).toBe('1 000 UI/h');
      expect(scaCapped.unit).toBe('2,0 mL/h');
      expect(scaCapped.headline).toContain('4 000 UI');
      expect(scaCapped.headline).toContain('plafonnées');
    }

    const calci = safeEvaluateCalculator(
      CALC_HNF,
      { molecule: 'calciparine', indication: 'mtev', weight: '60', historyHit: false },
      { weight: 'kg' },
    );
    expect(calci.status).toBe('ok');
    if (calci.status === 'ok') {
      expect(calci.value).toBe('15 000 UI × 2/j');
    }

    const prev = safeEvaluateCalculator(
      CALC_HNF,
      { molecule: 'calciparine', indication: 'preventif-sc', historyHit: false },
      {},
    );
    expect(prev.status).toBe('ok');
    if (prev.status === 'ok') {
      expect(prev.value).toBe('5 000 UI × 2 à 3/j');
    }

    const tih = safeEvaluateCalculator(
      CALC_HNF,
      { molecule: 'ivse', indication: 'mtev', weight: '70', historyHit: true },
      { weight: 'kg' },
    );
    expect(tih.status).toBe('ok');
    if (tih.status === 'ok') {
      expect(tih.value).toBe('CONTRE-INDIQUÉ');
      expect(tih.severity).toBe('critical');
    }
  });

  it('PLASMIC (PTT / ADAMTS13) : paliers faible (0), intermédiaire (5) et élevé (7)', () => {
    const low = safeEvaluateCalculator(CALC_PLASMIC, {}, {});
    expect(low.status === 'ok' && low.value).toBe('0 / 7');
    expect(low.status === 'ok' && low.severity).toBe('info');

    const mid = safeEvaluateCalculator(
      CALC_PLASMIC,
      { platelets: true, hemolysis: true, noCancer: true, noTransplant: true, mcv: true },
      {},
    );
    expect(mid.status === 'ok' && mid.value).toBe('5 / 7');
    expect(mid.status === 'ok' && mid.severity).toBe('high');

    const high = safeEvaluateCalculator(
      CALC_PLASMIC,
      {
        platelets: true,
        hemolysis: true,
        noCancer: true,
        noTransplant: true,
        mcv: true,
        inr: true,
        creat: true,
      },
      {},
    );
    expect(high.status === 'ok' && high.value).toBe('7 / 7');
    expect(high.status === 'ok' && high.severity).toBe('critical');
  });

  it('qSOFA : avertit explicitement que 0/3 n’exclut jamais un sepsis', () => {
    const zero = safeEvaluateCalculator(CALC_QSOFA, {}, {});
    expect(zero.status).toBe('ok');
    if (zero.status === 'ok') {
      expect(zero.headline).toContain('N’EXCLUT JAMAIS');
    }
  });

  it('RCVS₂ : haute probabilité ≥ 5, intermédiaire 3–4, faible ≤ 2 avec carotide interne (−2)', () => {
    const high = safeEvaluateCalculator(
      CALC_RCVS2,
      { thunderclap: true, trigger: true, female: true, sah: true, carotid: false },
      {},
    );
    expect(high.status === 'ok' && high.value).toBe(10);
    expect(high.status === 'ok' && high.severity).toBe('high');

    const mid = safeEvaluateCalculator(
      CALC_RCVS2,
      { thunderclap: true, carotid: true, trigger: false, female: false, sah: false },
      {},
    );
    expect(mid.status === 'ok' && mid.value).toBe(3);
    expect(mid.status === 'ok' && mid.severity).toBe('moderate');

    const low = safeEvaluateCalculator(
      CALC_RCVS2,
      { thunderclap: false, carotid: true, trigger: false, female: true, sah: false },
      {},
    );
    expect(low.status === 'ok' && low.value).toBe(-1);
    expect(low.status === 'ok' && low.severity).toBe('low');
  });
});
