import type { ResultSeverity, UnitId } from '../../core/types/knowledge';
import { convertUnit, formatClinicalNumber, parseClinicalNumber } from '../../core/units/converter';

export type BloodGasSampleType = 'arterial' | 'venous';

export interface AbgRawInput {
  sampleType: BloodGasSampleType;
  ph: string;
  pco2: string;
  pco2Unit: 'mmHg' | 'kPa';
  hco3: string;
  pao2: string;
  pao2Unit: 'mmHg' | 'kPa';
  fio2: string;
  fio2Unit: 'percent' | 'fraction';
  na: string;
  cl: string;
  albumin: string;
  albuminUnit: 'g/L' | 'g/dL';
  lactate: string;
  age: string;
}

export interface AbgStep {
  id: string;
  title: string;
  badge?: string;
  valueSummary?: string;
  explanation: string;
  formula?: string;
  severity: ResultSeverity;
}

export interface AbgQuizOption {
  id: string;
  label: string;
}

export interface AbgQuizQuestion {
  id: string;
  prompt: string;
  options: AbgQuizOption[];
  correctOptionId: string;
  explanation: string;
  formula?: string;
}

export type AbgOutcome =
  | {
      status: 'incomplete';
      missingLabels: string[];
    }
  | {
      status: 'invalid';
      reason: string;
      field?: string;
    }
  | {
      status: 'ok';
      sampleType: BloodGasSampleType;
      severity: ResultSeverity;
      headline: string;
      summary: string;
      warnings: string[];
      metrics: Array<{ label: string; value: string }>;
      steps: AbgStep[];
      quizSteps: AbgQuizQuestion[];
      suggestedToolIds: string[];
    };

function parseOptionalBounded(
  raw: string,
  label: string,
  unit: UnitId,
  canonicalUnit: UnitId,
  min: number,
  max: number,
): { ok: true; value?: number } | { ok: false; reason: string } {
  const parsed = parseClinicalNumber(raw);
  if (parsed === null) {
    return { ok: true, value: undefined };
  }
  if (parsed === 'invalid') {
    return { ok: false, reason: `Saisie numérique invalide pour « ${label} ».` };
  }
  const conv = convertUnit(parsed, unit, canonicalUnit);
  if (!conv.ok) {
    return { ok: false, reason: conv.reason };
  }
  if (conv.value < min || conv.value > max) {
    return {
      ok: false,
      reason: `Valeur hors bornes physiologiques pour « ${label} » (${min}–${max} ${canonicalUnit}).`,
    };
  }
  return { ok: true, value: conv.value };
}

export function evaluateBloodGas(input: AbgRawInput): AbgOutcome {
  const phRes = parseOptionalBounded(input.ph, 'pH', 'pH', 'pH', 6.6, 7.8);
  if (!phRes.ok) return { status: 'invalid', field: 'ph', reason: phRes.reason };

  const pco2Res = parseOptionalBounded(
    input.pco2,
    input.sampleType === 'arterial' ? 'PaCO₂' : 'PvCO₂',
    input.pco2Unit,
    'mmHg',
    10,
    150,
  );
  if (!pco2Res.ok) return { status: 'invalid', field: 'pco2', reason: pco2Res.reason };

  const hco3Res = parseOptionalBounded(input.hco3, 'HCO₃⁻', 'mmol/L', 'mmol/L', 2, 60);
  if (!hco3Res.ok) return { status: 'invalid', field: 'hco3', reason: hco3Res.reason };

  const missing: string[] = [];
  if (phRes.value === undefined) missing.push('pH');
  if (pco2Res.value === undefined) missing.push(input.sampleType === 'arterial' ? 'PaCO₂' : 'PvCO₂');
  if (hco3Res.value === undefined) missing.push('HCO₃⁻');
  if (missing.length > 0) {
    return { status: 'incomplete', missingLabels: missing };
  }

  const ph = phRes.value!;
  const pco2 = pco2Res.value!;
  const hco3 = hco3Res.value!;
  const isArterial = input.sampleType === 'arterial';

  // Champs optionnels (oxygénation strictement ignorée en veineux !)
  let pao2: number | undefined;
  let fio2: number | undefined;
  if (isArterial) {
    const pao2Check = parseOptionalBounded(input.pao2, 'PaO₂', input.pao2Unit, 'mmHg', 15, 650);
    if (!pao2Check.ok) return { status: 'invalid', field: 'pao2', reason: pao2Check.reason };
    pao2 = pao2Check.value;

    const fio2Check = parseOptionalBounded(input.fio2, 'FiO₂', input.fio2Unit, 'fraction', 0.21, 1.0);
    if (!fio2Check.ok) return { status: 'invalid', field: 'fio2', reason: fio2Check.reason };
    fio2 = fio2Check.value;
  }

  const naRes = parseOptionalBounded(input.na, 'Na⁺', 'mmol/L', 'mmol/L', 100, 190);
  if (!naRes.ok) return { status: 'invalid', field: 'na', reason: naRes.reason };
  const clRes = parseOptionalBounded(input.cl, 'Cl⁻', 'mmol/L', 'mmol/L', 60, 150);
  if (!clRes.ok) return { status: 'invalid', field: 'cl', reason: clRes.reason };
  const albRes = parseOptionalBounded(input.albumin, 'Albumine', input.albuminUnit, 'g/L', 5, 65);
  if (!albRes.ok) return { status: 'invalid', field: 'albumin', reason: albRes.reason };
  const lacRes = parseOptionalBounded(input.lactate, 'Lactates', 'mmol/L', 'mmol/L', 0.1, 35);
  if (!lacRes.ok) return { status: 'invalid', field: 'lactate', reason: lacRes.reason };
  const ageRes = parseOptionalBounded(input.age, 'Âge', 'ans', 'ans', 1, 110);
  if (!ageRes.ok) return { status: 'invalid', field: 'age', reason: ageRes.reason };

  const warnings: string[] = [];
  const steps: AbgStep[] = [];
  const quizSteps: AbgQuizQuestion[] = [];
  const metrics: Array<{ label: string; value: string }> = [
    { label: isArterial ? 'pH artériel' : 'pH veineux', value: formatClinicalNumber(ph, 2) },
    { label: isArterial ? 'PaCO₂' : 'PvCO₂', value: `${formatClinicalNumber(pco2, 1)} mmHg` },
    { label: 'HCO₃⁻', value: `${formatClinicalNumber(hco3, 1)} mmol/L` },
  ];

  // Contrôle de cohérence Henderson-Hasselbalch
  const expectedPh = 6.1 + Math.log10(hco3 / (0.03 * pco2));
  if (Math.abs(ph - expectedPh) > 0.08) {
    warnings.push(
      `Incohérence possible de saisie (Henderson-Hasselbalch attend pH ≈ ${formatClinicalNumber(expectedPh, 2)} pour cette pCO₂ et ces HCO₃⁻, contre ${formatClinicalNumber(ph, 2)} saisi). Vérifiez le ticket.`,
    );
  }

  // Verrou veineux Byrne 2014
  if (!isArterial) {
    if (pco2 <= 45) {
      warnings.push(
        'Prélèvement veineux (GSV) : pH utilisable (≈ 0,03 plus bas que l’artériel, Byrne 2014). PvCO₂ ≤ 45 mmHg rend une hypercapnie artérielle significative peu probable — oxygénation (PaO₂ / P/F) non évaluable sur sang veineux.',
      );
    } else {
      warnings.push(
        'ATTENTION (Byrne, Respirology 2014) : PvCO₂ > 45 mmHg — la PvCO₂ n’est PAS cliniquement interchangeable avec la PaCO₂. Réaliser un GDS artériel en cas de suspicion d’hypercapnie ou d’instabilité.',
      );
    }
  }

  // ÉTAPE 1 — État acido-basique
  const phLow = isArterial ? 7.35 : 7.32;
  const phHigh = isArterial ? 7.45 : 7.42;
  const acidBaseState: 'acidemia' | 'alkalemia' | 'normal' =
    ph < phLow ? 'acidemia' : ph > phHigh ? 'alkalemia' : 'normal';

  const abLabel =
    acidBaseState === 'acidemia'
      ? 'Acidémie'
      : acidBaseState === 'alkalemia'
        ? 'Alcalémie'
        : 'pH dans la norme';

  steps.push({
    id: 'step-ph',
    title: '1. État acido-basique',
    badge: abLabel,
    severity: acidBaseState === 'normal' ? 'low' : ph < 7.2 || ph > 7.6 ? 'critical' : 'moderate',
    explanation: isArterial
      ? `Norme artérielle : 7,35 – 7,45. Ici pH = ${formatClinicalNumber(ph, 2)} → ${abLabel}.${
          acidBaseState === 'normal' && (pco2 < 35 || pco2 > 45 || hco3 < 22 || hco3 > 26)
            ? ' Attention : un pH normal avec pCO₂ ou HCO₃⁻ anormaux signe un probable trouble MIXTE !'
            : ''
        }`
      : `Norme veineuse indicative : 7,32 – 7,42 (pH artériel ≈ pH veineux + 0,03, Byrne 2014). Ici pH = ${formatClinicalNumber(ph, 2)} → ${abLabel}.`,
    formula: `Seuil ${isArterial ? 'artériel' : 'veineux'} : ${formatClinicalNumber(phLow, 2)} – ${formatClinicalNumber(phHigh, 2)}.`,
  });

  quizSteps.push({
    id: 'quiz-ph',
    prompt: `Que montre ce pH ${isArterial ? 'artériel' : 'veineux'} (${formatClinicalNumber(ph, 2)}) ?`,
    options: [
      { id: 'acidemia', label: 'Acidémie' },
      { id: 'normal', label: 'pH dans la norme' },
      { id: 'alkalemia', label: 'Alcalémie' },
    ],
    correctOptionId: acidBaseState,
    explanation: `Pour un prélèvement ${isArterial ? 'artériel (7,35–7,45)' : 'veineux (7,32–7,42)'}, ${formatClinicalNumber(ph, 2)} correspond à : ${abLabel}.`,
  });

  // ÉTAPE 2 — Trouble primaire
  type PrimaryId = 'metab-acidosis' | 'metab-alkalosis' | 'resp-acidosis' | 'resp-alkalosis' | 'mixed-or-normal';
  let primary: PrimaryId = 'mixed-or-normal';
  let primaryLabel = 'Équilibre normal (ou trouble mixte parfaitement compensé)';
  let primarySeverity: ResultSeverity = 'low';

  if (acidBaseState === 'acidemia') {
    if (hco3 < 22 && pco2 > 45) {
      primary = 'mixed-or-normal';
      primaryLabel = 'Acidose mixte (métabolique ET respiratoire)';
      primarySeverity = 'critical';
    } else if (hco3 < 22) {
      primary = 'metab-acidosis';
      primaryLabel = 'Acidose métabolique';
      primarySeverity = ph < 7.2 || hco3 < 12 ? 'critical' : 'high';
    } else if (pco2 > 45) {
      primary = 'resp-acidosis';
      primaryLabel = 'Acidose respiratoire';
      primarySeverity = ph < 7.25 || pco2 > 60 ? 'critical' : 'high';
    } else {
      primary = 'metab-acidosis';
      primaryLabel = 'Acidose métabolique probable (vérifier saisie)';
      primarySeverity = 'moderate';
    }
  } else if (acidBaseState === 'alkalemia') {
    if (hco3 > 26 && pco2 < 35) {
      primary = 'mixed-or-normal';
      primaryLabel = 'Alcalose mixte (métabolique ET respiratoire)';
      primarySeverity = 'high';
    } else if (hco3 > 26) {
      primary = 'metab-alkalosis';
      primaryLabel = 'Alcalose métabolique';
      primarySeverity = ph > 7.55 ? 'high' : 'moderate';
    } else if (pco2 < 35) {
      primary = 'resp-alkalosis';
      primaryLabel = 'Alcalose respiratoire';
      primarySeverity = ph > 7.55 ? 'high' : 'moderate';
    } else {
      primary = 'metab-alkalosis';
      primaryLabel = 'Alcalose (vérifier cohérence saisie)';
      primarySeverity = 'moderate';
    }
  } else {
    // pH normal
    if ((pco2 < 35 || pco2 > 45) || (hco3 < 22 || hco3 > 26)) {
      primary = 'mixed-or-normal';
      primaryLabel = 'Trouble mixte probable (pH normal mais pCO₂/HCO₃⁻ anormaux)';
      primarySeverity = 'moderate';
    }
  }

  steps.push({
    id: 'step-primary',
    title: '2. Trouble primaire',
    badge: primaryLabel,
    severity: primarySeverity,
    explanation:
      primary === 'metab-acidosis'
        ? 'Le pH est bas et les HCO₃⁻ sont diminués (< 22 mmol/L) : le trouble primaire est métabolique.'
        : primary === 'metab-alkalosis'
          ? 'Le pH est élevé et les HCO₃⁻ sont augmentés (> 26 mmol/L) : le trouble primaire est métabolique.'
          : primary === 'resp-acidosis'
            ? 'Le pH est bas et la pCO₂ est élevée (> 45 mmHg) : hypoventilation alvéolaire.'
            : primary === 'resp-alkalosis'
              ? 'Le pH est élevé et la pCO₂ est abaissée (< 35 mmHg) : hyperventilation alvéolaire.'
              : primarySeverity === 'low'
                ? 'pH, pCO₂ et HCO₃⁻ sont dans les limites physiologiques.'
                : 'Deux mécanismes opposés (ou additionnels) coexistent sur cette gazométrie.',
  });

  quizSteps.push({
    id: 'quiz-primary',
    prompt: 'Quel est le trouble acido-basique primaire ?',
    options: [
      { id: 'metab-acidosis', label: 'Acidose métabolique' },
      { id: 'metab-alkalosis', label: 'Alcalose métabolique' },
      { id: 'resp-acidosis', label: 'Acidose respiratoire' },
      { id: 'resp-alkalosis', label: 'Alcalose respiratoire' },
      { id: 'mixed-or-normal', label: 'Normal ou trouble mixte' },
    ],
    correctOptionId: primary,
    explanation: `Analyse : HCO₃⁻ = ${formatClinicalNumber(hco3, 1)} mmol/L et pCO₂ = ${formatClinicalNumber(pco2, 1)} mmHg → ${primaryLabel}.`,
  });

  // ÉTAPE 3 — Compensation attendue
  let compSummary = 'Aucune formule de compensation requise';
  let compCorrectId: 'adapted' | 'extra-acidosis' | 'extra-alkalosis' | 'chronic' | 'acute' | null = null;
  let extraHeadlineSuffix = '';

  if (primary === 'metab-acidosis') {
    const wLow = 1.5 * hco3 + 8 - 2;
    const wHigh = 1.5 * hco3 + 8 + 2;
    metrics.push({
      label: 'pCO₂ Winters attendue',
      value: `${formatClinicalNumber(wLow, 1)} – ${formatClinicalNumber(wHigh, 1)} mmHg`,
    });

    if (pco2 > wHigh) {
      compSummary = 'Compensation insuffisante → Acidose respiratoire surajoutée';
      compCorrectId = 'extra-acidosis';
      extraHeadlineSuffix = ' + acidose respiratoire associée';
      steps.push({
        id: 'step-comp',
        title: '3. Compensation respiratoire (Winters)',
        badge: 'Trouble mixte',
        valueSummary: `Attendu : ${formatClinicalNumber(wLow, 1)}–${formatClinicalNumber(wHigh, 1)} mmHg`,
        explanation: `La pCO₂ mesurée (${formatClinicalNumber(pco2, 1)} mmHg) est SUPÉRIEURE à la plage attendue : le patient n’hyperventile pas assez → acidose respiratoire surajoutée (épuisement, sédation, pathologie respiratoire).`,
        formula: 'Winters : pCO₂ attendue = (1,5 × HCO₃⁻) + 8 ± 2 mmHg.',
        severity: 'critical',
      });
    } else if (pco2 < wLow) {
      compSummary = 'Hyperventilation excessive → Alcalose respiratoire associée';
      compCorrectId = 'extra-alkalosis';
      extraHeadlineSuffix = ' + alcalose respiratoire associée';
      steps.push({
        id: 'step-comp',
        title: '3. Compensation respiratoire (Winters)',
        badge: 'Trouble mixte',
        valueSummary: `Attendu : ${formatClinicalNumber(wLow, 1)}–${formatClinicalNumber(wHigh, 1)} mmHg`,
        explanation: `La pCO₂ mesurée (${formatClinicalNumber(pco2, 1)} mmHg) est INFÉRIEURE à la plage attendue : alcalose respiratoire primaire associée (sepsis, salicylés, anxiété, grossesse).`,
        formula: 'Winters : pCO₂ attendue = (1,5 × HCO₃⁻) + 8 ± 2 mmHg.',
        severity: 'high',
      });
    } else {
      compSummary = 'Compensation respiratoire adaptée (dans Winters)';
      compCorrectId = 'adapted';
      steps.push({
        id: 'step-comp',
        title: '3. Compensation respiratoire (Winters)',
        badge: 'Adaptée',
        valueSummary: `Attendu : ${formatClinicalNumber(wLow, 1)}–${formatClinicalNumber(wHigh, 1)} mmHg`,
        explanation: `La pCO₂ mesurée (${formatClinicalNumber(pco2, 1)} mmHg) est exactement dans la plage de Winters : acidose métabolique pure correctement compensée.`,
        formula: 'Winters : pCO₂ attendue = (1,5 × HCO₃⁻) + 8 ± 2 mmHg.',
        severity: 'info',
      });
    }

    quizSteps.push({
      id: 'quiz-comp',
      prompt: `Selon la formule de Winters (pCO₂ attendue = ${formatClinicalNumber(wLow, 1)}–${formatClinicalNumber(wHigh, 1)} mmHg), quelle est la compensation ?`,
      options: [
        { id: 'adapted', label: 'Adaptée (acidose métabolique simple)' },
        { id: 'extra-acidosis', label: 'Acidose respiratoire surajoutée' },
        { id: 'extra-alkalosis', label: 'Alcalose respiratoire surajoutée' },
      ],
      correctOptionId: compCorrectId,
      explanation: compSummary,
      formula: 'Winters : (1,5 × HCO₃⁻) + 8 ± 2 mmHg.',
    });
  } else if (primary === 'metab-alkalosis') {
    const expLow = 0.7 * hco3 + 21 - 2;
    const expHigh = 0.7 * hco3 + 21 + 2;
    metrics.push({
      label: 'pCO₂ attendue',
      value: `${formatClinicalNumber(expLow, 1)} – ${formatClinicalNumber(expHigh, 1)} mmHg`,
    });
    const expText =
      pco2 > expHigh
        ? 'pCO₂ supérieure à l’attendu → acidose respiratoire associée.'
        : pco2 < expLow
          ? 'pCO₂ inférieure à l’attendu → alcalose respiratoire associée.'
          : 'Compensation respiratoire adaptée.';
    steps.push({
      id: 'step-comp',
      title: '3. Compensation respiratoire (Alcalose métabolique)',
      badge: pco2 >= expLow && pco2 <= expHigh ? 'Adaptée' : 'Trouble mixte',
      explanation: `pCO₂ attendue : ${formatClinicalNumber(expLow, 1)}–${formatClinicalNumber(expHigh, 1)} mmHg. ${expText}`,
      formula: 'pCO₂ attendue ≈ (0,7 × HCO₃⁻) + 21 ± 2 mmHg.',
      severity: pco2 >= expLow && pco2 <= expHigh ? 'info' : 'high',
    });
  } else if (primary === 'resp-acidosis') {
    const acuteHco3 = 24 + 0.1 * (pco2 - 40);
    const chronicHco3 = 24 + 0.35 * (pco2 - 40);
    const isAcuteLike = Math.abs(hco3 - acuteHco3) <= Math.abs(hco3 - chronicHco3);
    steps.push({
      id: 'step-comp',
      title: '3. Profil aigu vs chronique (Acidose respiratoire)',
      badge: isAcuteLike ? 'Plutôt aiguë' : 'Plutôt chronique / mixte',
      explanation: `HCO₃⁻ attendus — Aiguë : ≈ ${formatClinicalNumber(acuteHco3, 1)} mmol/L · Chronique : ≈ ${formatClinicalNumber(chronicHco3, 1)} mmol/L. Mesuré : ${formatClinicalNumber(hco3, 1)} mmol/L.${
        hco3 > chronicHco3 + 2 ? ' Au-dessus du chronique → alcalose métabolique surajoutée !' : ''
      }${hco3 < acuteHco3 - 2 ? ' En dessous de l’aigu → acidose métabolique surajoutée !' : ''}`,
      formula: 'Aiguë : +1 mmol/L HCO₃⁻ / +10 mmHg pCO₂ · Chronique : +3,5 mmol/L / +10 mmHg.',
      severity: isAcuteLike ? 'high' : 'moderate',
    });
  } else if (primary === 'resp-alkalosis') {
    const acuteHco3 = 24 - 0.2 * (40 - pco2);
    const chronicHco3 = 24 - 0.5 * (40 - pco2);
    const isAcuteLike = Math.abs(hco3 - acuteHco3) <= Math.abs(hco3 - chronicHco3);
    steps.push({
      id: 'step-comp',
      title: '3. Profil aigu vs chronique (Alcalose respiratoire)',
      badge: isAcuteLike ? 'Plutôt aiguë' : 'Plutôt chronique',
      explanation: `HCO₃⁻ attendus — Aiguë : ≈ ${formatClinicalNumber(acuteHco3, 1)} mmol/L · Chronique : ≈ ${formatClinicalNumber(chronicHco3, 1)} mmol/L. Mesuré : ${formatClinicalNumber(hco3, 1)} mmol/L.`,
      formula: 'Aiguë : −2 mmol/L HCO₃⁻ / −10 mmHg pCO₂ · Chronique : −5 mmol/L / −10 mmHg.',
      severity: 'info',
    });
  }

  // ÉTAPE 4 — Trou anionique, Figge & Delta ratio (si Na et Cl renseignés)
  if (naRes.value !== undefined && clRes.value !== undefined) {
    const rawAg = naRes.value - (clRes.value + hco3);
    const corrAg = albRes.value !== undefined ? rawAg + 0.25 * (40 - albRes.value) : undefined;
    const effAg = corrAg ?? rawAg;
    metrics.push({
      label: corrAg !== undefined ? 'TA corrigé (Figge)' : 'Trou anionique',
      value: `${formatClinicalNumber(effAg, 1)} mmol/L`,
    });

    let agDetail =
      effAg > 12
        ? 'TA élevé (> 12) → évoquer GOLDMARK (lactates, cétose, IRA, toxiques).'
        : 'TA normal (≤ 12) → acidose hyperchlorémique si bicarbonate bas.';

    if (effAg > 12 && hco3 < 24) {
      const dr = (effAg - 12) / (24 - hco3);
      metrics.push({ label: 'Delta ratio', value: formatClinicalNumber(dr, 2) });
      if (dr > 2) {
        agDetail += ` Delta ratio = ${formatClinicalNumber(dr, 2)} (> 2) → ALCALOSE métabolique cachée ou hypercapnie chronique associée !`;
        extraHeadlineSuffix += ' + probable alcalose métabolique cachée (Δ>2)';
      } else if (dr < 0.8) {
        agDetail += ` Delta ratio = ${formatClinicalNumber(dr, 2)} (< 0,8) → acidose hyperchlorémique associée probable.`;
      } else {
        agDetail += ` Delta ratio = ${formatClinicalNumber(dr, 2)} (0,8–2,0) → acidose à TA élevé pure.`;
      }
    }

    steps.push({
      id: 'step-ag',
      title: '4. Trou anionique & Delta ratio',
      badge: effAg > 12 ? 'TA élevé' : 'TA normal',
      valueSummary: `${formatClinicalNumber(effAg, 1)} mmol/L`,
      explanation: `${corrAg !== undefined ? `TA brut = ${formatClinicalNumber(rawAg, 1)}, corrigé Figge = ${formatClinicalNumber(corrAg, 1)} mmol/L. ` : ''}${agDetail}`,
      formula: 'TA = Na⁺ − (Cl⁻ + HCO₃⁻). Figge : +0,25 × (40 − Alb[g/L]). Δratio = (TA − 12) / (24 − HCO₃⁻).',
      severity: effAg > 20 ? 'critical' : effAg > 12 ? 'high' : 'low',
    });

    quizSteps.push({
      id: 'quiz-ag',
      prompt: `Avec Na⁺ = ${naRes.value}, Cl⁻ = ${clRes.value} et HCO₃⁻ = ${formatClinicalNumber(hco3, 1)}${albRes.value !== undefined ? `, Alb = ${albRes.value} g/L` : ''}, le trou anionique est :`,
      options: [
        { id: 'normal', label: 'Normal (≤ 12 mmol/L)' },
        { id: 'high', label: 'Élevé (> 12 mmol/L)' },
      ],
      correctOptionId: effAg > 12 ? 'high' : 'normal',
      explanation: agDetail,
      formula: 'TA = Na⁺ − (Cl⁻ + HCO₃⁻)' + (albRes.value !== undefined ? ' + 0,25 × (40 − Alb)' : ''),
    });
  }

  // ÉTAPE 5 — Oxygénation & Gradient A-a (STRICTEMENT ARTÉRIEL)
  if (isArterial && pao2 !== undefined && fio2 !== undefined) {
    const pf = Math.round(pao2 / fio2);
    const pao2Alv = fio2 * 713 - pco2 / 0.8;
    const aaGrad = Math.round(pao2Alv - pao2);
    const aaUpper = ageRes.value !== undefined ? Math.round(ageRes.value / 4 + 4) : 15;
    const aaElevated = aaGrad > aaUpper;

    metrics.push({ label: 'Rapport P/F', value: `${pf} mmHg` });
    metrics.push({ label: 'Gradient A-a', value: `${aaGrad} mmHg (norme ≤ ${aaUpper})` });

    steps.push({
      id: 'step-o2',
      title: '5. Oxygénation & Gradient alvéolo-artériel P(A-a)O₂',
      badge: pf <= 200 ? 'Hypoxémie sévère' : pf <= 300 ? 'Hypoxémie' : 'Correcte',
      valueSummary: `P/F = ${pf} · A-a = ${aaGrad} mmHg`,
      explanation: aaElevated
        ? `Gradient A-a augmenté (> ${aaUpper} mmHg) : anomalie intrinsèque d’échange gazeux (inadéquation V/Q, shunt, diffusion : pneumonie, EP, OAP, SDRA).`
        : `Gradient A-a normal (≤ ${aaUpper} mmHg) : si hypoxémie présente, elle s’explique par une hypoventilation alvéolaire pure (ou basse FiO₂/altitude).`,
      formula: 'P(A-a)O₂ = (FiO₂ × 713) − (PaCO₂ / 0,8) − PaO₂. Seuil âge : ≈ (âge / 4) + 4 mmHg.',
      severity: pf <= 100 ? 'critical' : pf <= 200 ? 'high' : pf <= 300 ? 'moderate' : 'low',
    });
  }

  // ÉTAPE 6 — Lactates (si saisis)
  if (lacRes.value !== undefined) {
    const lac = lacRes.value;
    metrics.push({ label: 'Lactates', value: `${formatClinicalNumber(lac, 1)} mmol/L` });
    steps.push({
      id: 'step-lac',
      title: '6. Lactatémie',
      badge: lac >= 4 ? 'Critique' : lac >= 2 ? 'Élevée' : 'Normale',
      explanation:
        lac >= 4
          ? 'Hyperlactatémie sévère (≥ 4 mmol/L) : marqueur majeur de gravité tissulaire (choc septique/cardiogénique, ischémie mésentérique, toxique, arrêt).'
          : lac >= 2
            ? 'Hyperlactatémie modérée (2–4 mmol/L) : évaluer la perfusion tissulaire (TRC, marbrures, diurèse) et recontrôler la clairance.'
            : 'Lactatémie normale (< 2 mmol/L).',
      severity: lac >= 4 ? 'critical' : lac >= 2 ? 'high' : 'low',
    });
  }

  const headline = `${primaryLabel}${extraHeadlineSuffix}`;
  const summary = isArterial
    ? 'Interprétation complète en cascade vérifiée selon Henderson-Hasselbalch et formules de compensation.'
    : 'Interprétation acido-basique sur sang veineux (oxygénation volontairement masquée, contrôle strict PvCO₂).';

  const suggestedToolIds = isArterial
    ? ['calc-anion-gap', 'calc-pf-ratio', 'calc-fio2-estimate']
    : ['calc-anion-gap', 'calc-osmolality'];

  return {
    status: 'ok',
    sampleType: input.sampleType,
    severity: primarySeverity,
    headline,
    summary,
    warnings,
    metrics,
    steps,
    quizSteps,
    suggestedToolIds,
  };
}

export const ABG_DEMO_PRESETS: Array<{ id: string; label: string; input: AbgRawInput }> = [
  {
    id: 'winters-dka',
    label: 'Acidose métabo compensée (ACD)',
    input: {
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
    },
  },
  {
    id: 'mixed-hidden',
    label: 'Trouble mixte (Δ > 2)',
    input: {
      sampleType: 'arterial',
      ph: '7,38',
      pco2: '38',
      pco2Unit: 'mmHg',
      hco3: '22',
      pao2: '82',
      pao2Unit: 'mmHg',
      fio2: '21',
      fio2Unit: 'percent',
      na: '140',
      cl: '94',
      albumin: '40',
      albuminUnit: 'g/L',
      lactate: '4,8',
      age: '62',
    },
  },
];
