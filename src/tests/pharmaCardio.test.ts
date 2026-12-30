import { describe, expect, it } from 'vitest';
import { safeEvaluateCalculator } from '../core/safety/calculatorGuard';
import {
  CALC_ANTIDIABETICS_RENAL,
  CALC_AOD,
  CALC_TROPONIN_ESC,
} from '../content/calculators/pharmaCardioCalculators';
import { BIO_PARAMS_BY_ID } from '../content/registry';
import { buildBioToolSuggestions, evaluateSelectedParams } from '../engines/bio/bioEngine';

describe('CALC_AOD (EHRA 2021 / ESC 2024)', () => {
  it('réduit l’apixaban en FA si ≥ 2/3 critères ou si ClCr 15–29 mL/min', () => {
    const twoCriteria = safeEvaluateCalculator(
      CALC_AOD,
      { drug: 'apixaban', indication: 'fa', crcl: '55', age: '82', weight: '58', creat: '90' },
      { creat: 'umol/L' },
    );
    expect(twoCriteria.status).toBe('ok');
    if (twoCriteria.status === 'ok') {
      expect(twoCriteria.value).toBe('2,5 mg × 2/j');
    }

    const lowCrcl = safeEvaluateCalculator(
      CALC_AOD,
      { drug: 'apixaban', indication: 'fa', crcl: '22' },
      {},
    );
    expect(lowCrcl.status).toBe('ok');
    if (lowCrcl.status === 'ok') {
      expect(lowCrcl.value).toBe('2,5 mg × 2/j');
    }

    const standard = safeEvaluateCalculator(
      CALC_AOD,
      { drug: 'apixaban', indication: 'fa', crcl: '75', age: '72', weight: '78', creat: '85' },
      { creat: 'umol/L' },
    );
    expect(standard.status).toBe('ok');
    if (standard.status === 'ok') {
      expect(standard.value).toBe('5 mg × 2/j');
    }
  });

  it('gère rivaroxaban FA vs MTEV, dabigatran CI < 30 et édoxaban > 95 / P-gp', () => {
    const rivaFaReduced = safeEvaluateCalculator(
      CALC_AOD,
      { drug: 'rivaroxaban', indication: 'fa', crcl: '40' },
      {},
    );
    expect(rivaFaReduced.status).toBe('ok');
    if (rivaFaReduced.status === 'ok') {
      expect(rivaFaReduced.value).toBe('15 mg × 1/j');
    }

    const rivaMtev = safeEvaluateCalculator(
      CALC_AOD,
      { drug: 'rivaroxaban', indication: 'mtev-aigu', crcl: '80' },
      {},
    );
    expect(rivaMtev.status).toBe('ok');
    if (rivaMtev.status === 'ok') {
      expect(String(rivaMtev.value)).toContain('15 mg × 2');
    }

    const dabiCi = safeEvaluateCalculator(
      CALC_AOD,
      { drug: 'dabigatran', indication: 'fa', crcl: '26' },
      {},
    );
    expect(dabiCi.status).toBe('ok');
    if (dabiCi.status === 'ok') {
      expect(dabiCi.value).toBe('Contre-indiqué');
      expect(dabiCi.severity).toBe('critical');
    }

    const edoxHigh = safeEvaluateCalculator(
      CALC_AOD,
      { drug: 'edoxaban', indication: 'fa', crcl: '105' },
      {},
    );
    expect(edoxHigh.status).toBe('ok');
    if (edoxHigh.status === 'ok') {
      expect(edoxHigh.headline).toContain('95 mL/min');
      expect(edoxHigh.severity).toBe('high');
    }

    const edoxPgp = safeEvaluateCalculator(
      CALC_AOD,
      { drug: 'edoxaban', indication: 'fa', crcl: '70', pgpInhibitor: true },
      {},
    );
    expect(edoxPgp.status).toBe('ok');
    if (edoxPgp.status === 'ok') {
      expect(edoxPgp.value).toBe('30 mg × 1/j');
    }
  });
  it('gère le mode préventif PTH/PTG et le calcul Cockcroft-Gault intégré', () => {
    const orthoApi = safeEvaluateCalculator(
      CALC_AOD,
      { drug: 'apixaban', indication: 'preventif-ortho', crcl: '70' },
      {},
    );
    expect(orthoApi.status).toBe('ok');
    if (orthoApi.status === 'ok') {
      expect(orthoApi.value).toBe('2,5 mg × 2/j');
    }

    const orthoEdox = safeEvaluateCalculator(
      CALC_AOD,
      { drug: 'edoxaban', indication: 'preventif-ortho', crcl: '70' },
      {},
    );
    expect(orthoEdox.status).toBe('ok');
    if (orthoEdox.status === 'ok') {
      expect(orthoEdox.value).toBe('Non indiqué');
    }

    const autoCockcroft = safeEvaluateCalculator(
      CALC_AOD,
      { drug: 'dabigatran', indication: 'fa', age: '84', weight: '60', creat: '160', sex: 'female' },
      { creat: 'umol/L' },
    );
    expect(autoCockcroft.status).toBe('ok');
    if (autoCockcroft.status === 'ok') {
      // ((140-84)*60*1.04)/160 ≈ 21.8 mL/min -> dabigatran CI
      expect(autoCockcroft.value).toBe('Contre-indiqué');
    }
  });
});

describe('CALC_ANTIDIABETICS_RENAL (multi-médicaments, KDIGO 2022)', () => {
  it('évalue une ordonnance complète (Metformine + iSGLT2 + Insuline) avec DFG direct ou calculé', () => {
    const ordonnance = safeEvaluateCalculator(
      CALC_ANTIDIABETICS_RENAL,
      {
        egfr: '35',
        acuteContext: false,
        hasMetformine: true,
        hasSglt2: true,
        hasInsulin: true,
      },
      {},
    );
    expect(ordonnance.status).toBe('ok');
    if (ordonnance.status === 'ok') {
      expect(ordonnance.value).toBe('2 à adapter / 3');
      expect(ordonnance.interpretation).toContain('Metformine');
      expect(ordonnance.interpretation).toContain('iSGLT2');
      expect(ordonnance.interpretation).toContain('Insuline');
    }

    const acuteOrdo = safeEvaluateCalculator(
      CALC_ANTIDIABETICS_RENAL,
      {
        egfr: '70',
        acuteContext: true,
        hasMetformine: true,
        hasSglt2: true,
        hasSulfamides: true,
        hasInsulin: true,
      },
      {},
    );
    expect(acuteOrdo.status).toBe('ok');
    if (acuteOrdo.status === 'ok') {
      expect(acuteOrdo.value).toBe('3 à suspendre / 4');
      expect(acuteOrdo.severity).toBe('critical');
    }

    const viaCreat = safeEvaluateCalculator(
      CALC_ANTIDIABETICS_RENAL,
      {
        creat: '240',
        age: '72',
        sex: 'male',
        hasMetformine: true,
        hasLinagliptine: true,
      },
      { creat: 'umol/L' },
    );
    expect(viaCreat.status).toBe('ok');
    if (viaCreat.status === 'ok') {
      expect(viaCreat.formulaText).toContain('CKD-EPI 2021');
      expect(viaCreat.interpretation).toContain('ARRÊTER (CI < 30)');
      expect(viaCreat.interpretation).toContain('Linagliptine → MAINTENIR');
    }
  });
});

describe('CALC_TROPONIN_ESC (ESC 2023) & suggestion Bio', () => {
  it('priorise STEMI/OMI à l’ECG sur tout résultat biologique', () => {
    const stemi = safeEvaluateCalculator(
      CALC_TROPONIN_ESC,
      { ecgStemi: true, assay: 'roche-t', onsetHours: 'lt3', protocol: '0h1h', t0: '2' },
      { t0: 'ng/L' },
    );
    expect(stemi.status).toBe('ok');
    if (stemi.status === 'ok') {
      expect(stemi.value).toBe('STEMI / OMI (ECG)');
      expect(stemi.severity).toBe('critical');
    }
  });

  it('applique les seuils Roche Elecsys hs-cTnT (0h, 0h/1h, Observe, H3)', () => {
    const ruleOutH0 = safeEvaluateCalculator(
      CALC_TROPONIN_ESC,
      { assay: 'roche-t', onsetHours: 'ge3', protocol: '0h1h', t0: '4' },
      { t0: 'ng/L' },
    );
    expect(ruleOutH0.status).toBe('ok');
    if (ruleOutH0.status === 'ok') {
      expect(ruleOutH0.value).toBe('Rule-out (H0)');
    }

    const tooEarly = safeEvaluateCalculator(
      CALC_TROPONIN_ESC,
      { assay: 'roche-t', onsetHours: 'lt3', protocol: '0h1h', t0: '4' },
      { t0: 'ng/L' },
    );
    expect(tooEarly.status).toBe('ok');
    if (tooEarly.status === 'ok') {
      expect(tooEarly.value).toBe('Contrôle H1/H2');
    }

    const ruleInH0 = safeEvaluateCalculator(
      CALC_TROPONIN_ESC,
      { assay: 'roche-t', onsetHours: 'ge3', protocol: '0h1h', t0: '60' },
      { t0: 'ng/L' },
    );
    expect(ruleInH0.status).toBe('ok');
    if (ruleInH0.status === 'ok') {
      expect(ruleInH0.value).toBe('Rule-in (H0)');
    }

    const ruleInDelta = safeEvaluateCalculator(
      CALC_TROPONIN_ESC,
      { assay: 'roche-t', onsetHours: 'ge3', protocol: '0h1h', t0: '15', tFollow: '21' },
      { t0: 'ng/L', tFollow: 'ng/L' },
    );
    expect(ruleInDelta.status).toBe('ok');
    if (ruleInDelta.status === 'ok') {
      expect(ruleInDelta.value).toBe('Rule-in (NSTEMI ?)');
    }

    const observe = safeEvaluateCalculator(
      CALC_TROPONIN_ESC,
      { assay: 'roche-t', onsetHours: 'ge3', protocol: '0h1h', t0: '18', tFollow: '20' },
      { t0: 'ng/L', tFollow: 'ng/L' },
    );
    expect(observe.status).toBe('ok');
    if (observe.status === 'ok') {
      expect(observe.value).toBe('Zone Observe → H3');
    }

    const h3Dynamic = safeEvaluateCalculator(
      CALC_TROPONIN_ESC,
      { assay: 'roche-t', onsetHours: 'ge3', protocol: '0h3h', t0: '20', tFollow: '32' },
      { t0: 'ng/L', tFollow: 'ng/L' },
    );
    expect(h3Dynamic.status).toBe('ok');
    if (h3Dynamic.status === 'ok') {
      expect(h3Dynamic.value).toBe('NSTEMI / Lésion aiguë');
    }

    const h3Plateau = safeEvaluateCalculator(
      CALC_TROPONIN_ESC,
      { assay: 'roche-t', onsetHours: 'ge3', protocol: '0h3h', t0: '20', tFollow: '21' },
      { t0: 'ng/L', tFollow: 'ng/L' },
    );
    expect(h3Plateau.status).toBe('ok');
    if (h3Plateau.status === 'ok') {
      expect(h3Plateau.value).toBe('Plateau / Moins probable');
    }
  });

  it('applique les seuils Abbott Architect et Siemens Atellica', () => {
    const abbottOut = safeEvaluateCalculator(
      CALC_TROPONIN_ESC,
      { assay: 'abbott-i', onsetHours: 'ge3', protocol: '0h1h', t0: '4', tFollow: '5' },
      { t0: 'ng/L', tFollow: 'ng/L' },
    );
    expect(abbottOut.status).toBe('ok');
    if (abbottOut.status === 'ok') {
      expect(abbottOut.value).toBe('Rule-out (exclu)');
    }

    const siemensIn = safeEvaluateCalculator(
      CALC_TROPONIN_ESC,
      { assay: 'siemens-i', onsetHours: 'ge3', protocol: '0h1h', t0: '10', tFollow: '25' },
      { t0: 'ng/L', tFollow: 'ng/L' },
    );
    expect(siemensIn.status).toBe('ok');
    if (siemensIn.status === 'ok') {
      expect(siemensIn.value).toBe('Rule-in (NSTEMI ?)');
    }
  });

  it('propose automatiquement calc-troponin-esc pré-rempli depuis bioEngine', () => {
    const evaluated = evaluateSelectedParams(
      ['bio-troponin'],
      BIO_PARAMS_BY_ID,
      { 'bio-troponin': '19' },
      { 'bio-troponin': 'ng/L' },
    );
    const suggestions = buildBioToolSuggestions(evaluated);
    const tropoSug = suggestions.find((s) => s.toolId === 'calc-troponin-esc');
    expect(tropoSug).toBeDefined();
    expect(tropoSug?.prefillValues?.t0).toBe('19');
    expect(tropoSug?.prefillUnits?.t0).toBe('ng/L');
  });
});
