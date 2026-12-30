import { describe, expect, it } from 'vitest';
import {
  BIO_PARAMS_BY_ID,
  BIO_PROFILES,
  BIO_RATIOS,
} from '../content/registry';
import {
  analyzeAdrenal,
  analyzeBhcg,
  analyzeDysnatremia,
  analyzeEosinophilia,
  analyzePhosphocalcic,
  analyzePotassium,
  analyzeThyroid,
  buildBioToolSuggestions,
  evaluateSelectedParams,
  findUnlockedRatios,
  matchBioProfiles,
} from '../engines/bio/bioEngine';

describe('Moteur 2 — Bio combinatoire (A → B et B → A)', () => {
  it('débloque le rapport Urée/Créatinine et reste invariant entre SI et unités massiques', () => {
    const selected = ['bio-urea', 'bio-creatinine'];

    const evalSI = evaluateSelectedParams(
      selected,
      BIO_PARAMS_BY_ID,
      { 'bio-urea': '16,65', 'bio-creatinine': '88,4' },
      { 'bio-urea': 'mmol/L', 'bio-creatinine': 'umol/L' },
    );
    const ratiosSI = findUnlockedRatios(selected, evalSI, BIO_RATIOS);

    const evalMass = evaluateSelectedParams(
      selected,
      BIO_PARAMS_BY_ID,
      { 'bio-urea': '1,0', 'bio-creatinine': '10' },
      { 'bio-urea': 'g/L', 'bio-creatinine': 'mg/L' },
    );
    const ratiosMass = findUnlockedRatios(selected, evalMass, BIO_RATIOS);

    expect(ratiosSI).toHaveLength(1);
    expect(ratiosMass).toHaveLength(1);

    const outSI = ratiosSI[0]!.outcome;
    const outMass = ratiosMass[0]!.outcome;
    expect(outSI.status).toBe('ok');
    expect(outMass.status).toBe('ok');
    if (outSI.status === 'ok' && outMass.status === 'ok') {
      expect(outSI.value).toBe(outMass.value);
      expect(outSI.value).toBe(188);
      expect(outSI.severity).toBe('high');
    }
  });

  it('fonctionne sans valeurs chiffrées (mode raisonnement pur)', () => {
    const selected = ['bio-urea', 'bio-creatinine'];
    const evaluated = evaluateSelectedParams(selected, BIO_PARAMS_BY_ID, {}, {});
    const ratios = findUnlockedRatios(selected, evaluated, BIO_RATIOS);
    expect(ratios).toHaveLength(1);
    expect(ratios[0]!.outcome.status).toBe('incomplete');
  });

  it('détecte le profil Hémolyse, signale les paramètres manquants et évalue la concordance', () => {
    const selected = ['bio-ldh', 'bio-haptoglobin', 'bio-bilirubin'];
    const evaluated = evaluateSelectedParams(
      selected,
      BIO_PARAMS_BY_ID,
      {
        'bio-ldh': '620',
        'bio-haptoglobin': '0,05',
        'bio-bilirubin': '42',
      },
      {},
    );
    const matches = matchBioProfiles(selected, evaluated, BIO_PROFILES);
    const hemolysis = matches.find((m) => m.profile.id === 'profile-hemolysis');

    expect(hemolysis).toBeDefined();
    expect(hemolysis!.matchedCount).toBe(3);
    expect(hemolysis!.missingParamIds).toContain('bio-retic');
    expect(hemolysis!.directionConcordance).toBe('concordant');
  });

  it('bloque une valeur biologique hors bornes physiologiques', () => {
    const evaluated = evaluateSelectedParams(
      ['bio-creatinine'],
      BIO_PARAMS_BY_ID,
      { 'bio-creatinine': '-50' },
      { 'bio-creatinine': 'umol/L' },
    );
    expect(evaluated[0]!.error).toBeDefined();
    expect(evaluated[0]!.canonicalValue).toBeUndefined();
  });

  it('débloque FENa, FEurée, NaU/KU et ASAT/ALAT dans Bio combinatoire avec conversions d’unités', () => {
    const iraSelected = [
      'bio-u-na', 'bio-na', 'bio-creatinine', 'bio-u-creat',
      'bio-u-urea', 'bio-urea', 'bio-u-k',
    ];
    const evalMmol = evaluateSelectedParams(
      iraSelected,
      BIO_PARAMS_BY_ID,
      {
        'bio-u-na': '10',
        'bio-na': '140',
        'bio-creatinine': '140',
        'bio-u-creat': '10',
        'bio-u-urea': '150',
        'bio-urea': '15',
        'bio-u-k': '40',
      },
      { 'bio-u-creat': 'mmol/L', 'bio-u-urea': 'mmol/L' },
    );
    const ratios = findUnlockedRatios(iraSelected, evalMmol, BIO_RATIOS);
    const byId = new Map(ratios.map((r) => [r.ratio.id, r.outcome]));

    const fenaOut = byId.get('ratio-fena');
    expect(fenaOut?.status).toBe('ok');
    if (fenaOut?.status === 'ok') {
      expect(fenaOut.value).toBe('0,1 %');
    }

    const feureaOut = byId.get('ratio-feurea');
    expect(feureaOut?.status).toBe('ok');
    if (feureaOut?.status === 'ok') {
      // 100 * (150 * 140) / (15 * 10000) = 14%
      expect(feureaOut.value).toBe('14 %');
    }

    const nauKuOut = byId.get('ratio-nau-ku');
    expect(nauKuOut?.status).toBe('ok');
    if (nauKuOut?.status === 'ok') {
      expect(nauKuOut.value).toBe('0,25');
      expect(nauKuOut.severity).toBe('info');
    }

    // Invariance conversion bio-u-creat (umol/L) & bio-u-urea (g/L -> 150 / 16.65 = 9.009)
    const evalAlt = evaluateSelectedParams(
      ['bio-u-urea', 'bio-urea', 'bio-creatinine', 'bio-u-creat'],
      BIO_PARAMS_BY_ID,
      {
        'bio-u-urea': '9,01',
        'bio-urea': '15',
        'bio-creatinine': '140',
        'bio-u-creat': '10000',
      },
      { 'bio-u-creat': 'umol/L', 'bio-u-urea': 'g/L' },
    );
    const altFeurea = findUnlockedRatios(
      ['bio-u-urea', 'bio-urea', 'bio-creatinine', 'bio-u-creat'],
      evalAlt,
      BIO_RATIOS,
    ).find((r) => r.ratio.id === 'ratio-feurea');
    expect(altFeurea?.outcome.status).toBe('ok');
    if (altFeurea?.outcome.status === 'ok') {
      expect(altFeurea.outcome.value).toBe('14 %');
    }

    // Ratio ASAT / ALAT > 2
    const evalHep = evaluateSelectedParams(
      ['bio-asat', 'bio-alat'],
      BIO_PARAMS_BY_ID,
      { 'bio-asat': '180', 'bio-alat': '60' },
      {},
    );
    const deRitis = findUnlockedRatios(['bio-asat', 'bio-alat'], evalHep, BIO_RATIOS).find(
      (r) => r.ratio.id === 'ratio-asat-alat',
    );
    expect(deRitis?.outcome.status).toBe('ok');
    if (deRitis?.outcome.status === 'ok') {
      expect(deRitis.outcome.value).toBe('3');
      expect(deRitis.outcome.severity).toBe('high');
    }
  });

  it('détecte les profils IRA urinaire, hyponatrémie, hypokaliémie et alcoolisme chronique', () => {
    const iraMatches = matchBioProfiles(['bio-creatinine', 'bio-u-na', 'bio-u-creat'], [], BIO_PROFILES);
    expect(iraMatches.some((m) => m.profile.id === 'profile-ira-urinaire')).toBe(true);

    const hypoNaMatches = matchBioProfiles(['bio-na', 'bio-u-osm', 'bio-u-na'], [], BIO_PROFILES);
    expect(hypoNaMatches.some((m) => m.profile.id === 'profile-hyponatremia')).toBe(true);

    const hypoKMatches = matchBioProfiles(['bio-k', 'bio-u-k'], [], BIO_PROFILES);
    expect(hypoKMatches.some((m) => m.profile.id === 'profile-hypokalemia')).toBe(true);

    const alcoholMatches = matchBioProfiles(['bio-mcv', 'bio-ggt', 'bio-asat', 'bio-alat'], [], BIO_PROFILES);
    expect(alcoholMatches.some((m) => m.profile.id === 'profile-chronic-alcohol')).toBe(true);

    const inflamMatches = matchBioProfiles(['bio-crp', 'bio-pct', 'bio-vs'], [], BIO_PROFILES);
    expect(inflamMatches.some((m) => m.profile.id === 'profile-inflammation-vs-crp')).toBe(true);
  });

  it('propose les calculateurs pertinents pré-remplis depuis les valeurs saisies en bio', () => {
    const evaluated = evaluateSelectedParams(
      ['bio-creatinine', 'bio-ddimer'],
      BIO_PARAMS_BY_ID,
      { 'bio-creatinine': '92', 'bio-ddimer': '750' },
      { 'bio-creatinine': 'umol/L', 'bio-ddimer': 'ng/mL' },
    );
    const suggestions = buildBioToolSuggestions(evaluated);
    const ckd = suggestions.find((s) => s.toolId === 'calc-ckd-epi');
    const years = suggestions.find((s) => s.toolId === 'calc-years-pe');
    expect(ckd?.prefillValues.creat).toBe('92');
    expect(years?.prefillValues.ddimer).toBe('750');
  });

  it('débloque Trou anionique & Ratio R et détecte les 4 nouveaux profils B → A', () => {
    const evalAg = evaluateSelectedParams(
      ['bio-na', 'bio-cl', 'bio-hco3'],
      BIO_PARAMS_BY_ID,
      { 'bio-na': '140', 'bio-cl': '100', 'bio-hco3': '14' },
      {},
    );
    const agRatio = findUnlockedRatios(['bio-na', 'bio-cl', 'bio-hco3'], evalAg, BIO_RATIOS).find(
      (r) => r.ratio.id === 'ratio-anion-gap',
    );
    expect(agRatio?.outcome.status).toBe('ok');
    if (agRatio?.outcome.status === 'ok') {
      expect(agRatio.outcome.value).toBe('26');
      expect(agRatio.outcome.severity).toBe('critical');
    }

    const evalLiver = evaluateSelectedParams(
      ['bio-alat', 'bio-pal'],
      BIO_PARAMS_BY_ID,
      { 'bio-alat': '450', 'bio-pal': '120' },
      {},
    );
    const rLiver = findUnlockedRatios(['bio-alat', 'bio-pal'], evalLiver, BIO_RATIOS).find(
      (r) => r.ratio.id === 'ratio-r-liver',
    );
    expect(rLiver?.outcome.status === 'ok' && rLiver.outcome.headline).toContain('HÉPATOCELLULAIRE');

    expect(matchBioProfiles(['bio-alat', 'bio-pal', 'bio-ggt'], [], BIO_PROFILES).some((m) => m.profile.id === 'profile-cholestasis-cytolysis')).toBe(true);
    expect(matchBioProfiles(['bio-tsh', 'bio-t4l'], [], BIO_PROFILES).some((m) => m.profile.id === 'profile-thyroid')).toBe(true);
    expect(matchBioProfiles(['bio-ca', 'bio-phosphate', 'bio-uric-acid'], [], BIO_PROFILES).some((m) => m.profile.id === 'profile-phosphocalcic-lysis')).toBe(true);
    expect(matchBioProfiles(['bio-troponin', 'bio-ntprobnp'], [], BIO_PROFILES).some((m) => m.profile.id === 'profile-cardiac-markers')).toBe(true);
  });

  it('analyse finement hyponatrémie (ADH, extrarénale/rénale, SIADH, Fürst) et hypernatrémie (Osm U, diurèse osmotique, AVP-D/AVP-R)', () => {
    // Hyponatrémie avec Osm U <= 100 -> ADH freinée / potomanie
    const evPotomanie = evaluateSelectedParams(
      ['bio-na', 'bio-u-osm'],
      BIO_PARAMS_BY_ID,
      { 'bio-na': '122', 'bio-u-osm': '75' },
      {},
    );
    const dPot = analyzeDysnatremia(evPotomanie);
    expect(dPot?.kind).toBe('hyponatremia');
    expect(dPot?.originBadge).toContain('ADH freinée');

    // Hyponatrémie SIADH + rapport de Fürst > 1 + hypokaliémie
    const evSiadh = evaluateSelectedParams(
      ['bio-na', 'bio-u-osm', 'bio-u-na', 'bio-u-k', 'bio-uric-acid', 'bio-k'],
      BIO_PARAMS_BY_ID,
      {
        'bio-na': '120',
        'bio-u-osm': '480',
        'bio-u-na': '95',
        'bio-u-k': '40',
        'bio-uric-acid': '160',
        'bio-k': '3.1',
      },
      {},
    );
    const dSiadh = analyzeDysnatremia(evSiadh);
    expect(dSiadh?.originBadge).toContain('Rénale');
    expect(dSiadh?.furstRatio).toBeGreaterThan(1);
    expect(dSiadh?.arguments.some((a) => a.includes('SIADH'))).toBe(true);
    expect(dSiadh?.alerts.some((a) => a.includes('Fürst'))).toBe(true);
    expect(dSiadh?.alerts.some((a) => a.includes('KCl'))).toBe(true);

    // Hypernatrémie extrarénale (Osm U > 600)
    const evHyperExtra = evaluateSelectedParams(
      ['bio-na', 'bio-u-osm'],
      BIO_PARAMS_BY_ID,
      { 'bio-na': '156', 'bio-u-osm': '780' },
      {},
    );
    const dHyperExtra = analyzeDysnatremia(evHyperExtra);
    expect(dHyperExtra?.kind).toBe('hypernatremia');
    expect(dHyperExtra?.originBadge).toContain('Extrarénale');

    // Hypernatrémie diabète insipide néphrogénique (Osm U < 300 + hypercalcémie)
    const evDi = evaluateSelectedParams(
      ['bio-na', 'bio-u-osm', 'bio-ca'],
      BIO_PARAMS_BY_ID,
      { 'bio-na': '162', 'bio-u-osm': '150', 'bio-ca': '3.1' },
      {},
    );
    const dDi = analyzeDysnatremia(evDi);
    expect(dDi?.severity).toBe('critical');
    expect(dDi?.originBadge).toContain('Diabète insipide');
    expect(dDi?.alerts.some((a) => a.includes('AVP-R'))).toBe(true);
  });

  it('analyse dyskaliémies (K U, HCO₃⁻, Mg²⁺) et déclenche l’alerte BRASH', () => {
    const evBrash = evaluateSelectedParams(
      ['bio-k', 'bio-creatinine', 'bio-hco3'],
      BIO_PARAMS_BY_ID,
      { 'bio-k': '5.8', 'bio-creatinine': '220', 'bio-hco3': '17' },
      { 'bio-creatinine': 'umol/L' },
    );
    const pHyper = analyzePotassium(evBrash);
    expect(pHyper?.kind).toBe('hyperkalemia');
    expect(pHyper?.originBadge).toContain('BRASH');
    expect(pHyper?.alerts.some((a) => a.includes('BRASH'))).toBe(true);
    expect(pHyper?.arguments.some((a) => a.includes('acidose'))).toBe(true);

    const evHypo = evaluateSelectedParams(
      ['bio-k', 'bio-u-k', 'bio-hco3'],
      BIO_PARAMS_BY_ID,
      { 'bio-k': '2.7', 'bio-u-k': '42', 'bio-hco3': '32' },
      {},
    );
    const pHypo = analyzePotassium(evHypo);
    expect(pHypo?.kind).toBe('hypokalemia');
    expect(pHypo?.severity).toBe('high');
    expect(pHypo?.originBadge).toContain('Fuite rénale');
    expect(pHypo?.alerts.some((a) => a.includes('Mg²⁺'))).toBe(true);
    expect(pHypo?.missingParamIds).toContain('bio-mg');
    expect(pHypo?.arguments.some((a) => a.includes('alcalose'))).toBe(true);

    // Avec bio-mg saisi bas -> alerte spécifique ROMK
    const evHypoMg = evaluateSelectedParams(
      ['bio-k', 'bio-mg'],
      BIO_PARAMS_BY_ID,
      { 'bio-k': '2.9', 'bio-mg': '0.52' },
      {},
    );
    const pHypoMg = analyzePotassium(evHypoMg);
    expect(pHypoMg?.alerts.some((a) => a.includes('Hypomagnésémie'))).toBe(true);
    expect(pHypoMg?.missingParamIds).not.toContain('bio-mg');
  });

  it('analyse le bilan phosphocalcique et type HPT I / II / III vs non-PTH', () => {
    // HPT primaire (Ca ↑ + PTH non freinée + PO₄ ↓)
    const evHpt1 = evaluateSelectedParams(
      ['bio-ca', 'bio-pth', 'bio-phosphate'],
      BIO_PARAMS_BY_ID,
      { 'bio-ca': '2.85', 'bio-pth': '88', 'bio-phosphate': '0.68' },
      {},
    );
    const hpt1 = analyzePhosphocalcic(evHpt1);
    expect(hpt1?.kind).toBe('hypercalcemia');
    expect(hpt1?.originBadge).toContain('primaire');
    expect(hpt1?.arguments.some((a) => a.includes('Phosphate bas'))).toBe(true);

    // Hypercalcémie PTH-indépendante (néoplasie / vit D)
    const evNonPth = evaluateSelectedParams(
      ['bio-ca', 'bio-pth'],
      BIO_PARAMS_BY_ID,
      { 'bio-ca': '3.30', 'bio-pth': '8' },
      {},
    );
    const nonPth = analyzePhosphocalcic(evNonPth);
    expect(nonPth?.originBadge).toContain('PTH-indépendante');

    // HPT secondaire (Ca normal + PTH ↑ + Créat ↑)
    const evHpt2 = evaluateSelectedParams(
      ['bio-ca', 'bio-pth', 'bio-creatinine'],
      BIO_PARAMS_BY_ID,
      { 'bio-ca': '2.30', 'bio-pth': '140', 'bio-creatinine': '220' },
      { 'bio-creatinine': 'umol/L' },
    );
    const hpt2 = analyzePhosphocalcic(evHpt2);
    expect(hpt2?.kind).toBe('pth-abnormal');
    expect(hpt2?.originBadge).toContain('IRC');

    // Hypoparathyroïdie / hypoMg²⁺
    const evHypoPara = evaluateSelectedParams(
      ['bio-ca', 'bio-pth'],
      BIO_PARAMS_BY_ID,
      { 'bio-ca': '1.82', 'bio-pth': '10' },
      {},
    );
    const hypoPara = analyzePhosphocalcic(evHypoPara);
    expect(hypoPara?.kind).toBe('hypocalcemia');
    expect(hypoPara?.originBadge).toContain('Hypoparathyroïdie');
    expect(hypoPara?.missingParamIds).toContain('bio-mg');
  });

  it('analyse l’insuffisance surrénalienne primaire vs secondaire/tertiaire et la dyade Na ↓ + K ↑', () => {
    // Dyade Na bas + K haut sans cortisol -> alerte ISA primaire
    const evDyad = evaluateSelectedParams(
      ['bio-na', 'bio-k'],
      BIO_PARAMS_BY_ID,
      { 'bio-na': '126', 'bio-k': '5.7' },
      {},
    );
    const dDyad = analyzeAdrenal(evDyad);
    expect(dDyad?.kind).toBe('primary');
    expect(dDyad?.severity).toBe('critical');
    expect(dDyad?.missingParamIds).toContain('bio-cortisol');

    // Cortisol bas + ACTH haute -> Primaire
    const evPrim = evaluateSelectedParams(
      ['bio-cortisol', 'bio-acth', 'bio-na', 'bio-k'],
      BIO_PARAMS_BY_ID,
      { 'bio-cortisol': '80', 'bio-acth': '240', 'bio-na': '128', 'bio-k': '5.5' },
      {},
    );
    const dPrim = analyzeAdrenal(evPrim);
    expect(dPrim?.kind).toBe('primary');
    expect(dPrim?.originBadge).toContain('Primaire');

    // Cortisol bas + ACTH basse + K normal -> Secondaire / Tertiaire
    const evSec = evaluateSelectedParams(
      ['bio-cortisol', 'bio-acth', 'bio-na', 'bio-k'],
      BIO_PARAMS_BY_ID,
      { 'bio-cortisol': '70', 'bio-acth': '6', 'bio-na': '129', 'bio-k': '4.1' },
      {},
    );
    const dSec = analyzeAdrenal(evSec);
    expect(dSec?.kind).toBe('secondary');
    expect(dSec?.originBadge).toContain('Centrale');
    expect(dSec?.alerts.some((a) => a.includes('kaliémie normale'))).toBe(true);
  });

  it('analyse le bilan thyroïdien (hyper/hypo périphérique, centrale, De Quervain, piège L-T4, basse T3)', () => {
    const evHyper = evaluateSelectedParams(
      ['bio-tsh', 'bio-t4l'],
      BIO_PARAMS_BY_ID,
      { 'bio-tsh': '0.02', 'bio-t4l': '48' },
      {},
    );
    const thHyper = analyzeThyroid(evHyper);
    expect(thHyper?.kind).toBe('hyper-overt');
    expect(thHyper?.arguments.some((a) => a.includes('Basedow'))).toBe(true);
    expect(thHyper?.missingParamIds).toContain('bio-crp');

    // TSH ↓ + T4L ↑ + CRP ↑ -> orientation De Quervain (pas d'ATS)
    const evDeQuervainCrp = evaluateSelectedParams(
      ['bio-tsh', 'bio-t4l', 'bio-crp'],
      BIO_PARAMS_BY_ID,
      { 'bio-tsh': '0.02', 'bio-t4l': '45', 'bio-crp': '65' },
      {},
    );
    const thDqCrp = analyzeThyroid(evDeQuervainCrp);
    expect(thDqCrp?.kind).toBe('hyper-overt');
    expect(thDqCrp?.headline).toContain('De Quervain');
    expect(thDqCrp?.alerts.some((a) => a.includes('NE PAS prescrire d’antithyroïdiens'))).toBe(true);

    // Option douleur cervicale / post-viral sans CRP
    const thDqToggle = analyzeThyroid(evHyper, { neckPainPostViral: true });
    expect(thDqToggle?.headline).toContain('De Quervain');

    // TSH ↑ + T4L ↑ -> Hyperthyroïdie centrale / Résistance / Piège L-T4
    const evCentralHyper = evaluateSelectedParams(
      ['bio-tsh', 'bio-t4l'],
      BIO_PARAMS_BY_ID,
      { 'bio-tsh': '8.5', 'bio-t4l': '32' },
      {},
    );
    const thCentralHyper = analyzeThyroid(evCentralHyper);
    expect(thCentralHyper?.kind).toBe('central-hyper');
    expect(thCentralHyper?.originLabel).toContain('TSHoma');

    // Avec option onThyroidMeds -> piège L-T4 mis en avant
    const thCentralHyperMeds = analyzeThyroid(evCentralHyper, { onThyroidMeds: true });
    expect(thCentralHyperMeds?.alerts[0]).toContain('L-T4');

    // TSH ↑ isolée -> hypo-sub mais mentionne l'impossibilité d'exclure une hyperthyroïdie centrale sans T4L
    const evTshIso = evaluateSelectedParams(
      ['bio-tsh'],
      BIO_PARAMS_BY_ID,
      { 'bio-tsh': '7.2' },
      {},
    );
    const thIso = analyzeThyroid(evTshIso);
    expect(thIso?.kind).toBe('hypo-sub');
    expect(thIso?.originLabel).toContain('hyperthyroïdie centrale');
    expect(thIso?.originLabel).toContain('T4L');

    const evHypo = evaluateSelectedParams(
      ['bio-tsh', 'bio-t4l'],
      BIO_PARAMS_BY_ID,
      { 'bio-tsh': '85', 'bio-t4l': '4' },
      {},
    );
    const thHypo = analyzeThyroid(evHypo);
    expect(thHypo?.kind).toBe('hypo-overt');
    expect(thHypo?.arguments.some((a) => a.includes('Hashimoto'))).toBe(true);

    const evCentral = evaluateSelectedParams(
      ['bio-tsh', 'bio-t4l'],
      BIO_PARAMS_BY_ID,
      { 'bio-tsh': '1.2', 'bio-t4l': '5' },
      {},
    );
    const thCentral = analyzeThyroid(evCentral);
    expect(thCentral?.kind).toBe('central-hypo');
    expect(thCentral?.alerts.some((a) => a.includes('hydrocortisone'))).toBe(true);

    const evNti = evaluateSelectedParams(
      ['bio-tsh', 'bio-t4l', 'bio-t3l'],
      BIO_PARAMS_BY_ID,
      { 'bio-tsh': '1.5', 'bio-t4l': '14', 'bio-t3l': '2.1' },
      {},
    );
    expect(analyzeThyroid(evNti)?.kind).toBe('nti');
  });

  it('évalue bio-wbc (Leucocytes) et le rattache au profil inflammatoire', () => {
    const evHigh = evaluateSelectedParams(
      ['bio-crp', 'bio-wbc'],
      BIO_PARAMS_BY_ID,
      { 'bio-crp': '120', 'bio-wbc': '16.5' },
      {},
    );
    expect(evHigh[1]?.direction).toBe('high');

    const evLow = evaluateSelectedParams(
      ['bio-wbc'],
      BIO_PARAMS_BY_ID,
      { 'bio-wbc': '2.8' },
      {},
    );
    expect(evLow[0]?.direction).toBe('low');

    const evInvalid = evaluateSelectedParams(
      ['bio-wbc'],
      BIO_PARAMS_BY_ID,
      { 'bio-wbc': '500' },
      {},
    );
    expect(evInvalid[0]?.error).toBeDefined();

    const matches = matchBioProfiles(['bio-crp', 'bio-wbc'], evHigh, BIO_PROFILES);
    const sib = matches.find((m) => m.profile.id === 'profile-inflammation-vs-crp');
    expect(sib).toBeDefined();
    expect(sib!.matchedCount).toBe(2);
    expect(sib!.directionConcordance).toBe('concordant');
  });

  it('évalue bio-pnn (polynucléose & agranulocytose) et le rattache au profil inflammatoire', () => {
    const evHigh = evaluateSelectedParams(
      ['bio-crp', 'bio-wbc', 'bio-pnn'],
      BIO_PARAMS_BY_ID,
      { 'bio-crp': '90', 'bio-wbc': '14', 'bio-pnn': '11.2' },
      {},
    );
    expect(evHigh[2]?.direction).toBe('high');

    const evAgran = evaluateSelectedParams(
      ['bio-pnn'],
      BIO_PARAMS_BY_ID,
      { 'bio-pnn': '0.3' },
      {},
    );
    expect(evAgran[0]?.direction).toBe('low');

    const matches = matchBioProfiles(['bio-crp', 'bio-wbc', 'bio-pnn'], evHigh, BIO_PROFILES);
    const sib = matches.find((m) => m.profile.id === 'profile-inflammation-vs-crp');
    expect(sib?.matchedCount).toBe(3);
    expect(sib?.directionConcordance).toBe('concordant');
  });

  it('analyse l’éosinophilie / hyperéosinophilie (Löffler, DRESS, anguillulose / ivermectine)', () => {
    // Éosinophilie modérée
    const evMild = evaluateSelectedParams(
      ['bio-eos'],
      BIO_PARAMS_BY_ID,
      { 'bio-eos': '0.8' },
      {},
    );
    expect(analyzeEosinophilia(evMild)?.kind).toBe('mild');

    // HE >= 1,5 G/L -> suggère Tropo + NT-proBNP
    const evHe = evaluateSelectedParams(
      ['bio-eos'],
      BIO_PARAMS_BY_ID,
      { 'bio-eos': '2.2' },
      {},
    );
    const he = analyzeEosinophilia(evHe);
    expect(he?.kind).toBe('hypereosinophilia');
    expect(he?.severity).toBe('high');
    expect(he?.missingParamIds).toContain('bio-troponin');
    expect(he?.missingParamIds).toContain('bio-ntprobnp');

    // HE sévère >= 5 G/L
    const evSevere = evaluateSelectedParams(
      ['bio-eos'],
      BIO_PARAMS_BY_ID,
      { 'bio-eos': '6.0' },
      {},
    );
    expect(analyzeEosinophilia(evSevere)?.kind).toBe('severe');
    expect(analyzeEosinophilia(evSevere)?.severity).toBe('critical');

    // Croisement Tropo ↑ -> alerte critique cardiaque (Löffler)
    const evCardiac = evaluateSelectedParams(
      ['bio-eos', 'bio-troponin'],
      BIO_PARAMS_BY_ID,
      { 'bio-eos': '2.2', 'bio-troponin': '120' },
      {},
    );
    const heCard = analyzeEosinophilia(evCardiac);
    expect(heCard?.severity).toBe('critical');
    expect(heCard?.alerts.some((a) => a.includes('Löffler'))).toBe(true);

    // Croisement ALAT ↑ -> DRESS
    const evDress = evaluateSelectedParams(
      ['bio-eos', 'bio-alat'],
      BIO_PARAMS_BY_ID,
      { 'bio-eos': '2.0', 'bio-alat': '180' },
      {},
    );
    expect(analyzeEosinophilia(evDress)?.arguments.some((a) => a.includes('DRESS'))).toBe(true);

    // Toggle séjour tropical -> alerte ivermectine / anguillulose
    const heTrop = analyzeEosinophilia(evHe, { tropicalTravelHistory: true });
    expect(heTrop?.alerts.some((a) => a.includes('IVERMECTINE'))).toBe(true);
  });

  it('analyse les β-hCG plasmatiques (grossesse + datation indicative, GEU critique, môle ≥ 100 000 + TSH, tumeur germinale homme + LDH)', () => {
    // Négative (< 5 UI/L) -> null
    const evNeg = evaluateSelectedParams(
      ['bio-bhcg'],
      BIO_PARAMS_BY_ID,
      { 'bio-bhcg': '2' },
      {},
    );
    expect(analyzeBhcg(evNeg)).toBeNull();

    // Grossesse simple (2 500 UI/L) -> ~5–6 SA
    const evPreg = evaluateSelectedParams(
      ['bio-bhcg'],
      BIO_PARAMS_BY_ID,
      { 'bio-bhcg': '2500' },
      {},
    );
    const preg = analyzeBhcg(evPreg);
    expect(preg?.kind).toBe('pregnancy');
    expect(preg?.severity).toBe('info');
    expect(preg?.sheetId).toBe('sheet-pregnancy-follow-up');
    expect(preg?.estimatedGestation?.saRange).toBe('~5 – 6 SA');

    // Autres tranches de datation indicative
    const evEarly = evaluateSelectedParams(['bio-bhcg'], BIO_PARAMS_BY_ID, { 'bio-bhcg': '200' }, {});
    expect(analyzeBhcg(evEarly)?.estimatedGestation?.saRange).toBe('~4 – 5 SA');

    const evMid = evaluateSelectedParams(['bio-bhcg'], BIO_PARAMS_BY_ID, { 'bio-bhcg': '25000' }, {});
    expect(analyzeBhcg(evMid)?.estimatedGestation?.saRange).toBe('~6 – 7 SA');

    const evPeak = evaluateSelectedParams(['bio-bhcg'], BIO_PARAMS_BY_ID, { 'bio-bhcg': '70000' }, {});
    expect(analyzeBhcg(evPeak)?.estimatedGestation?.saRange).toBe('~7 – 10 SA');

    // GEU (douleur pelvienne / métrorragies) -> PAS de datation indicative
    const geu = analyzeBhcg(evPreg, { pelvicPainOrBleeding: true });
    expect(geu?.kind).toBe('geu-risk');
    expect(geu?.severity).toBe('critical');
    expect(geu?.originBadge).toContain('GEU');
    expect(geu?.estimatedGestation).toBeUndefined();

    // Môle hydatiforme (≥ 100 000 UI/L) -> suggère bio-tsh + garde fourchette pic/môle
    const evMolar = evaluateSelectedParams(
      ['bio-bhcg'],
      BIO_PARAMS_BY_ID,
      { 'bio-bhcg': '150000' },
      {},
    );
    const molar = analyzeBhcg(evMolar);
    expect(molar?.kind).toBe('molar-risk');
    expect(molar?.severity).toBe('high');
    expect(molar?.missingParamIds).toContain('bio-tsh');
    expect(molar?.estimatedGestation?.saRange).toContain('môle');

    // Homme / hors grossesse -> tumeur germinale + suggère bio-ldh + PAS de datation
    const male = analyzeBhcg(evPreg, { isMaleOrNonPregnant: true });
    expect(male?.kind).toBe('male-or-non-pregnant');
    expect(male?.severity).toBe('critical');
    expect(male?.missingParamIds).toContain('bio-ldh');
    expect(male?.estimatedGestation).toBeUndefined();
  });
});
