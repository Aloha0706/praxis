import type {
  AnalyteConversionContext,
  BioParamBrick,
  BioProfileBrick,
  BioRatioBrick,
  CalculationOutcome,
  RawCalculatorValues,
  SelectedUnitsMap,
  UnitId,
} from '../../core/types/knowledge';
import { convertUnit, parseClinicalNumber } from '../../core/units/converter';

export type ParamDirection = 'low' | 'normal' | 'high' | 'unknown';

export interface EvaluatedParam {
  param: BioParamBrick;
  rawValue: string;
  unit: UnitId;
  canonicalValue?: number;
  direction: ParamDirection;
  error?: string;
}

export interface UnlockedRatio {
  ratio: BioRatioBrick;
  outcome: CalculationOutcome;
}

export interface ProfileMatch {
  profile: BioProfileBrick;
  matchedCount: number;
  totalCount: number;
  essentialMatched: number;
  essentialTotal: number;
  coverageRatio: number;
  /** Paramètres déjà cochés qui concordent (ou sont sélectionnés sans chiffre) */
  presentParamIds: string[];
  /** Paramètres manquants à demander pour compléter le profil */
  missingParamIds: string[];
  /** Indique si les valeurs saisies (quand présentes) vont dans le sens attendu */
  directionConcordance: 'concordant' | 'partial' | 'discordant' | 'unmeasured';
}

const ANALYTE_CONTEXT: Record<string, AnalyteConversionContext> = {
  'bio-urea': 'urea',
  'bio-u-urea': 'urea',
  'bio-creatinine': 'creatinine',
  'bio-bilirubin': 'bilirubin',
  'bio-ca': 'calcium',
};

export function evaluateSelectedParams(
  selectedParamIds: readonly string[],
  paramsById: ReadonlyMap<string, BioParamBrick>,
  rawValues: Readonly<Record<string, string>>,
  selectedUnits: Readonly<Record<string, UnitId>>,
): EvaluatedParam[] {
  const results: EvaluatedParam[] = [];

  for (const id of selectedParamIds) {
    const param = paramsById.get(id);
    if (!param) {
      continue;
    }

    const raw = rawValues[id] ?? '';
    const unit = selectedUnits[id] ?? param.canonicalUnit;
    const parsed = parseClinicalNumber(raw);

    if (parsed === null) {
      results.push({ param, rawValue: raw, unit, direction: 'unknown' });
      continue;
    }

    if (parsed === 'invalid') {
      results.push({
        param,
        rawValue: raw,
        unit,
        direction: 'unknown',
        error: `Saisie numérique invalide pour ${param.title}.`,
      });
      continue;
    }

    const conv = convertUnit(parsed, unit, param.canonicalUnit, ANALYTE_CONTEXT[id]);
    if (!conv.ok) {
      results.push({
        param,
        rawValue: raw,
        unit,
        direction: 'unknown',
        error: conv.reason,
      });
      continue;
    }

    const val = conv.value;
    if (val < param.physiologicalBounds.min || val > param.physiologicalBounds.max) {
      results.push({
        param,
        rawValue: raw,
        unit,
        direction: 'unknown',
        error: `Hors bornes physiologiques (${param.physiologicalBounds.min}–${param.physiologicalBounds.max} ${param.canonicalUnit}).`,
      });
      continue;
    }

    let direction: ParamDirection = 'normal';
    if (param.adultRefRange.min !== undefined && val < param.adultRefRange.min) {
      direction = 'low';
    } else if (param.adultRefRange.max !== undefined && val > param.adultRefRange.max) {
      direction = 'high';
    }

    results.push({
      param,
      rawValue: raw,
      unit,
      canonicalValue: val,
      direction,
    });
  }

  return results;
}

/**
 * Sens A -> B : débloque tous les ratios dont les paramètres requis sont cochés.
 */
export function findUnlockedRatios(
  selectedParamIds: readonly string[],
  evaluatedParams: readonly EvaluatedParam[],
  allRatios: readonly BioRatioBrick[],
): UnlockedRatio[] {
  const selectedSet = new Set(selectedParamIds);
  const canonicalMap: Record<string, number | undefined> = {};
  const errorMap: Record<string, string | undefined> = {};

  for (const ep of evaluatedParams) {
    canonicalMap[ep.param.id] = ep.canonicalValue;
    if (ep.error) {
      errorMap[ep.param.id] = ep.error;
    }
  }

  const unlocked: UnlockedRatio[] = [];

  for (const ratio of allRatios) {
    const hasAllRequired = ratio.requiredParamIds.every((id) => selectedSet.has(id));
    if (!hasAllRequired) {
      continue;
    }

    const blockingError = ratio.requiredParamIds
      .map((id) => errorMap[id])
      .find((e): e is string => Boolean(e));

    if (blockingError) {
      unlocked.push({
        ratio,
        outcome: { status: 'invalid', reason: blockingError },
      });
      continue;
    }

    const outcome = ratio.compute(canonicalMap);
    // Double verrou anti-NaN / Infinity
    if (
      outcome.status === 'ok' &&
      typeof outcome.value === 'number' &&
      !Number.isFinite(outcome.value)
    ) {
      unlocked.push({
        ratio,
        outcome: { status: 'invalid', reason: 'Résultat non fini détecté.' },
      });
      continue;
    }

    unlocked.push({ ratio, outcome });
  }

  return unlocked;
}

/**
 * Sens A -> B : classe les profils/stigmates compatibles avec les paramètres cochés.
 */
export function matchBioProfiles(
  selectedParamIds: readonly string[],
  evaluatedParams: readonly EvaluatedParam[],
  allProfiles: readonly BioProfileBrick[],
): ProfileMatch[] {
  const selectedSet = new Set(selectedParamIds);
  const evalById = new Map(evaluatedParams.map((e) => [e.param.id, e]));
  const matches: ProfileMatch[] = [];

  for (const profile of allProfiles) {
    const presentParamIds: string[] = [];
    const missingParamIds: string[] = [];
    let essentialTotal = 0;
    let essentialMatched = 0;
    let measuredCount = 0;
    let concordantMeasured = 0;

    for (const exp of profile.expectedParams) {
      if (exp.essential) {
        essentialTotal += 1;
      }

      if (selectedSet.has(exp.paramId)) {
        presentParamIds.push(exp.paramId);
        if (exp.essential) {
          essentialMatched += 1;
        }
        const ev = evalById.get(exp.paramId);
        if (ev && ev.direction !== 'unknown') {
          measuredCount += 1;
          const ok =
            exp.expectedDirection === 'any' ||
            (exp.expectedDirection === 'high' && ev.direction === 'high') ||
            (exp.expectedDirection === 'low' && ev.direction === 'low') ||
            (exp.expectedDirection === 'normal-or-high' &&
              (ev.direction === 'normal' || ev.direction === 'high'));
          if (ok) {
            concordantMeasured += 1;
          }
        }
      } else {
        missingParamIds.push(exp.paramId);
      }
    }

    // Il faut au moins 2 paramètres cochés (ou 100% si le profil n'en a que 2) pour proposer le profil
    if (presentParamIds.length < 2) {
      continue;
    }

    let directionConcordance: ProfileMatch['directionConcordance'] = 'unmeasured';
    if (measuredCount > 0) {
      if (concordantMeasured === measuredCount) {
        directionConcordance = 'concordant';
      } else if (concordantMeasured > 0) {
        directionConcordance = 'partial';
      } else {
        directionConcordance = 'discordant';
      }
    }

    matches.push({
      profile,
      matchedCount: presentParamIds.length,
      totalCount: profile.expectedParams.length,
      essentialMatched,
      essentialTotal,
      coverageRatio: presentParamIds.length / profile.expectedParams.length,
      presentParamIds,
      missingParamIds,
      directionConcordance,
    });
  }

  return matches.sort(
    (a, b) => b.coverageRatio - a.coverageRatio || b.matchedCount - a.matchedCount,
  );
}

export interface BioToolSuggestion {
  toolId: string;
  label: string;
  reason: string;
  prefillValues: RawCalculatorValues;
  prefillUnits: SelectedUnitsMap;
}

/**
 * Génère des raccourcis vers les calculateurs avec les valeurs biologiques valides déjà pré-remplies.
 * Zéro persistance : uniquement en mémoire vive pour éviter les ressaisies en garde.
 */
export function buildBioToolSuggestions(
  evaluatedParams: readonly EvaluatedParam[],
): BioToolSuggestion[] {
  const validById = new Map<string, EvaluatedParam>();
  for (const ev of evaluatedParams) {
    if (!ev.error && ev.canonicalValue !== undefined && ev.rawValue.trim().length > 0) {
      validById.set(ev.param.id, ev);
    }
  }

  const suggestions: BioToolSuggestion[] = [];
  const na = validById.get('bio-na');
  const urea = validById.get('bio-urea');
  const creat = validById.get('bio-creatinine');
  const uNa = validById.get('bio-u-na');
  const uUrea = validById.get('bio-u-urea');
  const uCreat = validById.get('bio-u-creat');
  const ddimer = validById.get('bio-ddimer');

  if (na) {
    suggestions.push({
      toolId: 'calc-na-corrected',
      label: 'Natrémie corrigée',
      reason: `Na⁺ ${na.rawValue} pré-rempli`,
      prefillValues: { na: na.rawValue },
      prefillUnits: { na: na.unit },
    });

    const osmVals: RawCalculatorValues = { na: na.rawValue };
    const osmUnits: SelectedUnitsMap = { na: na.unit };
    if (urea) {
      osmVals.urea = urea.rawValue;
      osmUnits.urea = urea.unit;
    }
    suggestions.push({
      toolId: 'calc-osmolality',
      label: 'Osmolalité / TO',
      reason: urea ? 'Na⁺ & Urée pré-remplis' : `Na⁺ ${na.rawValue} pré-rempli`,
      prefillValues: osmVals,
      prefillUnits: osmUnits,
    });
  }

  if (creat) {
    suggestions.push({
      toolId: 'calc-ckd-epi',
      label: 'CKD-EPI 2021',
      reason: `Créat ${creat.rawValue} ${creat.unit === 'umol/L' ? 'µmol/L' : creat.unit} pré-remplie`,
      prefillValues: { creat: creat.rawValue },
      prefillUnits: { creat: creat.unit },
    });
    suggestions.push({
      toolId: 'calc-cockcroft',
      label: 'Cockcroft-Gault (HBPM)',
      reason: `Créat ${creat.rawValue} ${creat.unit === 'umol/L' ? 'µmol/L' : creat.unit} pré-remplie`,
      prefillValues: { creat: creat.rawValue },
      prefillUnits: { creat: creat.unit },
    });
  }

  if (uNa || uCreat) {
    const fenaVals: RawCalculatorValues = {};
    const fenaUnits: SelectedUnitsMap = {};
    if (uNa) { fenaVals.uNa = uNa.rawValue; fenaUnits.uNa = uNa.unit; }
    if (na) { fenaVals.pNa = na.rawValue; fenaUnits.pNa = na.unit; }
    if (creat) { fenaVals.pCreat = creat.rawValue; fenaUnits.pCreat = creat.unit; }
    if (uCreat) { fenaVals.uCreat = uCreat.rawValue; fenaUnits.uCreat = uCreat.unit; }
    suggestions.push({
      toolId: 'calc-fena',
      label: 'FENa (filtre diurétiques)',
      reason: 'Valeurs saisies pré-remplies',
      prefillValues: fenaVals,
      prefillUnits: fenaUnits,
    });
  }

  if (uUrea) {
    const feuVals: RawCalculatorValues = { uUrea: uUrea.rawValue };
    const feuUnits: SelectedUnitsMap = { uUrea: uUrea.unit };
    if (urea) { feuVals.pUrea = urea.rawValue; feuUnits.pUrea = urea.unit; }
    if (creat) { feuVals.pCreat = creat.rawValue; feuUnits.pCreat = creat.unit; }
    if (uCreat) { feuVals.uCreat = uCreat.rawValue; feuUnits.uCreat = uCreat.unit; }
    suggestions.push({
      toolId: 'calc-feurea',
      label: 'FEurée (sous diurétiques)',
      reason: 'Valeurs saisies pré-remplies',
      prefillValues: feuVals,
      prefillUnits: feuUnits,
    });
  }

  if (ddimer) {
    suggestions.push({
      toolId: 'calc-years-pe',
      label: 'Algorithme YEARS (EP)',
      reason: `D-dimères ${ddimer.rawValue} pré-remplis`,
      prefillValues: { ddimer: ddimer.rawValue },
      prefillUnits: { ddimer: ddimer.unit },
    });
  }

  const ca = validById.get('bio-ca');
  if (ca) {
    suggestions.push({
      toolId: 'calc-ca-corrected',
      label: 'Calcémie corrigée',
      reason: `Ca²⁺ ${ca.rawValue} pré-remplie`,
      prefillValues: { ca: ca.rawValue },
      prefillUnits: { ca: ca.unit },
    });
  }

  const cl = validById.get('bio-cl');
  const hco3 = validById.get('bio-hco3');
  if (na && (cl || hco3)) {
    const agVals: RawCalculatorValues = { na: na.rawValue };
    const agUnits: SelectedUnitsMap = { na: na.unit };
    if (cl) { agVals.cl = cl.rawValue; agUnits.cl = cl.unit; }
    if (hco3) { agVals.hco3 = hco3.rawValue; agUnits.hco3 = hco3.unit; }
    suggestions.push({
      toolId: 'calc-anion-gap',
      label: 'Trou anionique & Figge',
      reason: 'Ions saisis pré-remplis',
      prefillValues: agVals,
      prefillUnits: agUnits,
    });
  }

  if (na && na.canonicalValue !== undefined && na.canonicalValue > 145) {
    suggestions.push({
      toolId: 'calc-free-water-deficit',
      label: 'Déficit en eau libre',
      reason: `HyperNa⁺ ${na.rawValue} pré-remplie`,
      prefillValues: { na: na.rawValue },
      prefillUnits: { na: na.unit },
    });
  }

  const tropo = validById.get('bio-troponin');
  if (tropo) {
    suggestions.push({
      toolId: 'calc-troponin-esc',
      label: 'Cinétique Troponine ESC 2023 (H0/H1/H2/H3)',
      reason: `H0 = ${tropo.rawValue} ${tropo.unit} pré-remplie (délai douleur & delta)`,
      prefillValues: { t0: tropo.rawValue },
      prefillUnits: { t0: tropo.unit },
    });
  }

  return suggestions;
}

export interface DysnatremiaAnalysis {
  kind: 'hyponatremia' | 'hypernatremia';
  severity: 'moderate' | 'high' | 'critical';
  headline: string;
  originBadge: string;
  originLabel: string;
  arguments: string[];
  alerts: string[];
  missingParamIds: string[];
  sheetId: 'sheet-hyponatremia' | 'sheet-hypernatremia';
  furstRatio?: number;
}

/**
 * Moteur d'aide au raisonnement sang + urines pour hyponatrémie (Spasovski 2014 / IBCC)
 * et hypernatrémie (Osm U, diurèse osmotique, AVP-D vs AVP-R).
 */
export function analyzeDysnatremia(
  evaluated: readonly EvaluatedParam[],
): DysnatremiaAnalysis | null {
  const byId = new Map<string, EvaluatedParam>();
  for (const ev of evaluated) {
    if (!ev.error && ev.canonicalValue !== undefined) {
      byId.set(ev.param.id, ev);
    }
  }

  const na = byId.get('bio-na')?.canonicalValue;
  if (na === undefined || (na >= 135 && na <= 145)) {
    return null;
  }

  const uOsm = byId.get('bio-u-osm')?.canonicalValue;
  const uNa = byId.get('bio-u-na')?.canonicalValue;
  const uK = byId.get('bio-u-k')?.canonicalValue;
  const pK = byId.get('bio-k')?.canonicalValue;
  const urea = byId.get('bio-urea')?.canonicalValue;
  const uricAcid = byId.get('bio-uric-acid')?.canonicalValue;
  const ca = byId.get('bio-ca')?.canonicalValue;

  if (na < 135) {
    const sev: 'moderate' | 'high' | 'critical' =
      na < 125 ? 'critical' : na < 130 ? 'high' : 'moderate';
    const sevLabel =
      na < 125 ? 'sévère (< 125)' : na < 130 ? 'significative (125–129)' : 'modérée (130–134)';
    const args: string[] = [];
    const alerts: string[] = [];
    const missingParamIds: string[] = [];

    let originBadge = 'À explorer (urines)';
    let originLabel = 'Osmolalité urinaire nécessaire pour trancher ADH freinée vs active.';
    let furstRatio: number | undefined;

    if (uOsm === undefined) {
      missingParamIds.push('bio-u-osm');
    } else if (uOsm <= 100) {
      originBadge = 'ADH freinée (excès d’eau / défaut d’osmoles)';
      originLabel = 'Potomanie, « beer potomania » ou régime pauvre en osmoles (« tea & toast »).';
      args.push(`Osm U = ${Math.round(uOsm)} mOsm/kg (≤ 100) : le rein dilue normalement au maximum.`);
      alerts.push('Risque ÉLEVÉ d’autocorrection brutale et de SDO dès reprise des apports osmolaires !');
    } else {
      args.push(`Osm U = ${Math.round(uOsm)} mOsm/kg (> 100) : ADH active (défaut d’excrétion d’eau libre).`);
      if (uNa === undefined) {
        originBadge = 'ADH active (Na U requis)';
        originLabel = 'Ajouter Na U pour distinguer origine extrarénale / hypovolémie efficace vs rénale / SIADH.';
        missingParamIds.push('bio-u-na');
      } else if (uNa <= 30) {
        originBadge = 'Extrarénale / hypovolémie efficace';
        originLabel = 'Pertes digestives, 3e secteur, insuffisance cardiaque, cirrhose ou syndrome néphrotique.';
        args.push(`Na U = ${Math.round(uNa)} mmol/L (≤ 30) : le rein retient activement le sodium.`);
      } else {
        originBadge = 'Rénale / ADH inappropriée';
        originLabel = 'SIADH, diurétiques thiazidiques, insuffisance surrénale, hypothyroïdie sévère ou perte rénale de sel.';
        args.push(`Na U = ${Math.round(uNa)} mmol/L (> 30) : natriurèse conservée malgré l’hyponatrémie.`);
        if (uricAcid !== undefined && uricAcid < 240) {
          args.push(`Acide urique bas (${Math.round(uricAcid)} µmol/L) : argument fort en faveur d’un SIADH.`);
        }
        if (urea !== undefined && urea < 3.5) {
          args.push(`Urée basse (${urea.toFixed(1)} mmol/L) : argument en faveur d’un SIADH.`);
        }
      }
    }

    if (uNa !== undefined && uK !== undefined && na > 0) {
      furstRatio = (uNa + uK) / na;
      const ratioStr = furstRatio.toFixed(2).replace('.', ',');
      if (furstRatio > 1) {
        alerts.push(
          `Rapport de Fürst (Na U + K U) / Na P = ${ratioStr} (> 1) : restriction hydrique seule insuffisante et le NaCl 0,9 % risque d’AGGRAVER l’hyponatrémie !`,
        );
      } else if (furstRatio < 0.5) {
        args.push(`Rapport de Fürst = ${ratioStr} (< 0,5) : restriction hydrique seule généralement efficace.`);
      } else {
        args.push(`Rapport de Fürst = ${ratioStr} (0,5–1) : réponse intermédiaire à la restriction hydrique.`);
      }
    } else if (uOsm !== undefined && uOsm > 100 && uK === undefined) {
      missingParamIds.push('bio-u-k');
    }

    if (pK !== undefined && pK < 3.5) {
      alerts.push(
        `Hypokaliémie associée (${pK.toFixed(1)} mmol/L) : corriger par KCl fait MONTER la natrémie (risque de surcorrection / SDO).`,
      );
    }

    alerts.push('Plafond strict (chronique) : ≤ 8 mmol/L / 24 h (≤ 4–6 si alcoolisme, dénutrition, cirrhose ou Na⁺ ≤ 105).');

    return {
      kind: 'hyponatremia',
      severity: sev,
      headline: `Hyponatrémie ${sevLabel} — Na⁺ ${na.toFixed(0)} mmol/L`,
      originBadge,
      originLabel,
      arguments: args,
      alerts,
      missingParamIds,
      sheetId: 'sheet-hyponatremia',
      furstRatio,
    };
  }

  // Hypernatrémie (na > 145)
  const sev: 'moderate' | 'high' | 'critical' =
    na >= 160 ? 'critical' : na > 150 ? 'high' : 'moderate';
  const sevLabel =
    na >= 160 ? 'sévère (≥ 160)' : na > 150 ? 'marquée (151–159)' : 'modérée (146–150)';
  const args: string[] = [];
  const alerts: string[] = [];
  const missingParamIds: string[] = [];

  let originBadge = 'À explorer (Osm U)';
  let originLabel = 'Ajouter l’osmolalité urinaire pour distinguer perte extrarénale, diurèse osmotique et diabète insipide.';

  if (uOsm === undefined) {
    missingParamIds.push('bio-u-osm');
  } else if (uOsm > 600) {
    originBadge = 'Extrarénale / défaut d’apport';
    originLabel = 'Défaut d’accès à l’eau, fièvre/sueurs, diarrhées, brûlures : le rein concentre normalement.';
    args.push(`Osm U = ${Math.round(uOsm)} mOsm/kg (> 600) : réponse rénale adaptée au déficit hydrique.`);
  } else if (uOsm >= 300) {
    originBadge = 'Rénale : diurèse osmotique (ou DI partiel)';
    originLabel = 'Glycosurie, urée élevée (hypercatabolisme / nutrition hyperprotidique), mannitol ou furosémide.';
    args.push(`Osm U = ${Math.round(uOsm)} mOsm/kg (300–600) : concentration suboptimale malgré l’hypernatrémie.`);
    if (urea !== undefined && urea > 10) {
      args.push(`Urée élevée (${urea.toFixed(1)} mmol/L) : argument en faveur d’une diurèse osmotique à l’urée.`);
    }
  } else {
    originBadge = 'Rénale : Diabète insipide (AVP-D / AVP-R)';
    originLabel = 'Urines inappropriément diluées : AVP-D central (neurochir, TC, anoxie) vs AVP-R néphrogénique (lithium, Ca²⁺, K⁺).';
    args.push(`Osm U = ${Math.round(uOsm)} mOsm/kg (< 300) : déficit d’action de l’ADH → test au DDAVP.`);
    if (ca !== undefined && ca > 2.6) {
      alerts.push(`Hypercalcémie associée (${ca.toFixed(2)} mmol/L) : cause classique d’AVP-R néphrogénique !`);
    }
    if (pK !== undefined && pK < 3.5) {
      alerts.push(`Hypokaliémie associée (${pK.toFixed(1)} mmol/L) : peut contribuer à un AVP-R néphrogénique.`);
    }
  }

  if (uNa === undefined) missingParamIds.push('bio-u-na');
  if (ca === undefined && uOsm !== undefined && uOsm < 300) missingParamIds.push('bio-ca');

  alerts.push('Si choc initial : cristalloïde équilibré d’abord ! Sinon eau libre entérale (ou G5 % IV), cible −8 à −10 mmol/L / 24 h en chronique.');

  return {
    kind: 'hypernatremia',
    severity: sev,
    headline: `Hypernatrémie ${sevLabel} — Na⁺ ${na.toFixed(0)} mmol/L`,
    originBadge,
    originLabel,
    arguments: args,
    alerts,
    missingParamIds,
    sheetId: 'sheet-hypernatremia',
  };
}

export interface PotassiumAnalysis {
  kind: 'hyperkalemia' | 'hypokalemia';
  severity: 'moderate' | 'high' | 'critical';
  headline: string;
  originBadge: string;
  originLabel: string;
  arguments: string[];
  alerts: string[];
  missingParamIds: string[];
  sheetIds: Array<{ id: 'sheet-hyperkalemia' | 'sheet-hypokalemia' | 'sheet-brash'; label: string }>;
}

/**
 * Moteur d'aide au raisonnement sang + urines pour dyskaliémies & détection BRASH.
 */
export function analyzePotassium(
  evaluated: readonly EvaluatedParam[],
): PotassiumAnalysis | null {
  const byId = new Map<string, EvaluatedParam>();
  for (const ev of evaluated) {
    if (!ev.error && ev.canonicalValue !== undefined) {
      byId.set(ev.param.id, ev);
    }
  }

  const k = byId.get('bio-k')?.canonicalValue;
  if (k === undefined || (k >= 3.5 && k <= 5.0)) {
    return null;
  }

  const uK = byId.get('bio-u-k')?.canonicalValue;
  const hco3 = byId.get('bio-hco3')?.canonicalValue;
  const creatEval = byId.get('bio-creatinine');
  const isHighCreat = creatEval?.direction === 'high';

  if (k > 5.0) {
    const sev: 'moderate' | 'high' | 'critical' =
      k >= 6.5 ? 'critical' : k >= 6.0 ? 'high' : 'moderate';
    const sevLabel =
      k >= 6.5 ? 'critique (≥ 6,5)' : k >= 6.0 ? 'sévère (6,0–6,4)' : 'modérée (5,1–5,9)';
    const args: string[] = [];
    const alerts: string[] = [];
    const missingParamIds: string[] = [];

    if (k >= 6.0) {
      alerts.push('ECG 12 dérivations + scope IMMÉDIAT ! Si anomalies ECG (ou K⁺ ≥ 6,5) : Gluconate de calcium 10 % 1–2 g IVL tout de suite.');
    }
    if (isHighCreat) {
      alerts.push('Alerte BRASH : hyperK⁺ + créatinine élevée → vérifier la FC et la prise de β-bloquant / diltiazem / vérapamil !');
    }
    if (hco3 !== undefined && hco3 < 20) {
      args.push(`HCO₃⁻ bas (${hco3.toFixed(0)} mmol/L) : acidose métabolique favorisant le transfert extracellulaire de K⁺.`);
    } else if (hco3 === undefined) {
      missingParamIds.push('bio-hco3');
    }
    if (creatEval === undefined) {
      missingParamIds.push('bio-creatinine');
    }

    return {
      kind: 'hyperkalemia',
      severity: sev,
      headline: `Hyperkaliémie ${sevLabel} — K⁺ ${k.toFixed(1)} mmol/L`,
      originBadge: isHighCreat ? 'IRA / Alerte BRASH' : 'ECG immédiat requis',
      originLabel: 'Écarter pseudo-hyperkaliémie (gazométrie héparinée) sans retarder le calcium IV si anomalies ECG.',
      arguments: args,
      alerts,
      missingParamIds,
      sheetIds: isHighCreat
        ? [
            { id: 'sheet-hyperkalemia', label: 'Fiche Hyperkaliémie' },
            { id: 'sheet-brash', label: 'Alerte Syndrome BRASH' },
          ]
        : [
            { id: 'sheet-hyperkalemia', label: 'Fiche Hyperkaliémie' },
            { id: 'sheet-brash', label: 'Penser BRASH si bradycardie' },
          ],
    };
  }

  // Hypokaliémie (k < 3.5)
  const mg = byId.get('bio-mg')?.canonicalValue;
  const sev: 'moderate' | 'high' | 'critical' =
    k < 2.5 ? 'critical' : k < 3.0 ? 'high' : 'moderate';
  const sevLabel =
    k < 2.5 ? 'critique (< 2,5)' : k < 3.0 ? 'sévère (2,5–2,9)' : 'modérée (3,0–3,4)';
  const args: string[] = [];
  const alerts: string[] = [];
  const missingParamIds: string[] = [];

  if (mg === undefined) {
    missingParamIds.push('bio-mg');
    alerts.push('Doser et corriger le Mg²⁺ en parallèle (sans Mg²⁺ l’hypokaliémie reste réfractaire via ROMK).');
  } else if (mg < 0.75) {
    alerts.push(`Hypomagnésémie associée (${mg.toFixed(2)} mmol/L) : explique la fuite rénale de K⁺ (canaux ROMK) → supplémenter par MgSO₄ en priorité !`);
  } else {
    args.push(`Mg²⁺ dosé normal (${mg.toFixed(2)} mmol/L) : pas de verrou ROMK évident.`);
  }

  if (k < 3.0) {
    alerts.push('ECG + QTc + scope immédiat ! Jamais de bolus KCl IVD ni de dilution dans du G5 %.');
  }

  let originBadge = 'À explorer (K U)';
  let originLabel = 'Ajouter la kaliurèse (K U) pour distinguer perte extrarénale/transfert vs fuite rénale.';

  if (uK === undefined) {
    missingParamIds.push('bio-u-k');
  } else if (uK < 20) {
    originBadge = 'Extrarénale / transfert';
    originLabel = 'Pertes digestives (diarrhée) ou transfert intracellulaire (insuline, β2-mimétiques, alcalose, paralysie périodique).';
    args.push(`K U = ${Math.round(uK)} mmol/L (< 20) : épargne rénale appropriée.`);
  } else {
    originBadge = 'Fuite rénale inappropriée';
    originLabel = 'Diurétiques, hyperaldostéronisme, hypomagnésémie, acidose tubulaire rénale, Bartter/Gitelman.';
    args.push(`K U = ${Math.round(uK)} mmol/L (≥ 20) : perte rénale active malgré l’hypokaliémie.`);
  }

  if (hco3 !== undefined) {
    if (hco3 > 28) {
      args.push(`HCO₃⁻ élevé (${hco3.toFixed(0)} mmol/L) : alcalose métabolique (diurétiques, vomissements, hyperaldostéronisme).`);
    } else if (hco3 < 20) {
      args.push(`HCO₃⁻ bas (${hco3.toFixed(0)} mmol/L) : acidose métabolique (diarrhée ou acidose tubulaire rénale type 1/2).`);
    }
  } else {
    missingParamIds.push('bio-hco3');
  }

  return {
    kind: 'hypokalemia',
    severity: sev,
    headline: `Hypokaliémie ${sevLabel} — K⁺ ${k.toFixed(1)} mmol/L`,
    originBadge,
    originLabel,
    arguments: args,
    alerts,
    missingParamIds,
    sheetIds: [{ id: 'sheet-hypokalemia', label: 'Fiche Hypokaliémie' }],
  };
}

export interface PhosphocalcicAnalysis {
  kind: 'hypercalcemia' | 'hypocalcemia' | 'pth-abnormal';
  severity: 'moderate' | 'high' | 'critical';
  headline: string;
  originBadge: string;
  originLabel: string;
  arguments: string[];
  alerts: string[];
  missingParamIds: string[];
  sheetId: 'sheet-hypercalcemia' | 'sheet-hypocalcemia';
}

/**
 * Moteur d'aide au raisonnement phosphocalcique & typage des hyperparathyroïdies (Ca²⁺ + PTH + PO₄³⁻ + Créat).
 */
export function analyzePhosphocalcic(
  evaluated: readonly EvaluatedParam[],
): PhosphocalcicAnalysis | null {
  const byId = new Map<string, EvaluatedParam>();
  for (const ev of evaluated) {
    if (!ev.error && ev.canonicalValue !== undefined) {
      byId.set(ev.param.id, ev);
    }
  }

  const ca = byId.get('bio-ca')?.canonicalValue;
  const pth = byId.get('bio-pth')?.canonicalValue;
  const phos = byId.get('bio-phosphate')?.canonicalValue;
  const mg = byId.get('bio-mg')?.canonicalValue;
  const creatEval = byId.get('bio-creatinine');
  const isHighCreat = creatEval?.direction === 'high';

  const caHigh = ca !== undefined && ca > 2.55;
  const caLow = ca !== undefined && ca < 2.15;
  const pthAbnormal = pth !== undefined && (pth < 15 || pth > 65);

  if (!caHigh && !caLow && !pthAbnormal) {
    return null;
  }

  const args: string[] = [];
  const alerts: string[] = [];
  const missingParamIds: string[] = [];

  if (ca === undefined) missingParamIds.push('bio-ca');
  if (pth === undefined) missingParamIds.push('bio-pth');
  if (phos === undefined) missingParamIds.push('bio-phosphate');
  if (creatEval === undefined) missingParamIds.push('bio-creatinine');

  if (caHigh) {
    const sev: 'moderate' | 'high' | 'critical' =
      ca >= 3.5 ? 'critical' : ca >= 3.0 ? 'high' : 'moderate';
    let originBadge = 'À explorer (PTH)';
    let originLabel = 'Prélever la PTH intacte AVANT tout traitement hypocalcémiant pour trancher PTH-dépendante vs néoplasique.';

    if (pth !== undefined) {
      if (pth >= 20) {
        if (isHighCreat) {
          originBadge = 'HPT tertiaire vs primaire + IRA';
          originLabel = 'IRC ancienne avec autonomisation parathyroïdienne (HPT tertiaire) OU hyperparathyroïdie primaire compliquée d’IRA.';
          args.push(`Ca²⁺ ↑ (${ca.toFixed(2)}) + PTH non freinée (${Math.round(pth)} pg/mL) + Créat ↑.`);
        } else {
          originBadge = 'Hyperparathyroïdie primaire (HPT I)';
          originLabel = 'Adénome/hyperplasie parathyroïdienne (cause n°1 en ambulatoire), lithium ou FHH.';
          args.push(`Ca²⁺ ↑ (${ca.toFixed(2)}) + PTH élevée ou inappropriément normale (${Math.round(pth)} pg/mL).`);
        }
        if (phos !== undefined && phos < 0.8) {
          args.push(`Phosphate bas (${phos.toFixed(2)} mmol/L) : argument supplémentaire fort pour une HPT primaire !`);
        }
      } else {
        originBadge = 'Hypercalcémie PTH-indépendante';
        originLabel = 'Néoplasie en priorité (PTHrP, myélome, métastases ostéolytiques), granulomatose (sarcoïdose, lymphome / 1,25-OH-D) ou intoxication vitamine D.';
        args.push(`Ca²⁺ ↑ (${ca.toFixed(2)}) + PTH freinée (${Math.round(pth)} pg/mL < 20).`);
        alerts.push('Bilan étiologique rapide : EPP, 25-OH-D, ± 1,25-OH-D / PTHrP et imagerie.');
      }
    }

    alerts.push('ECG (QT court) + réhydratation IV isotonique en 1re intention. Pas de furosémide systématique hors surcharge !');

    return {
      kind: 'hypercalcemia',
      severity: sev,
      headline: `Hypercalcémie — Ca²⁺ ${ca.toFixed(2)} mmol/L`,
      originBadge,
      originLabel,
      arguments: args,
      alerts,
      missingParamIds,
      sheetId: 'sheet-hypercalcemia',
    };
  }

  if (caLow) {
    const sev: 'moderate' | 'high' | 'critical' = ca < 1.9 ? 'critical' : 'high';
    let originBadge = 'À explorer (PTH & Mg²⁺)';
    let originLabel = 'Confirmer par Ca²⁺ ionisé en réa/hypoalbuminémie et doser PTH + Mg²⁺.';

    if (pth !== undefined) {
      if (pth < 20) {
        originBadge = 'Hypoparathyroïdie / HypoMg²⁺';
        originLabel = 'Post-thyroïdectomie/parathyroïdectomie, auto-immune ou hypomagnésémie sévère (bloque la sécrétion de PTH !).';
        args.push(`Ca²⁺ ↓ (${ca.toFixed(2)}) + PTH basse/inappropriée (${Math.round(pth)} pg/mL).`);
      } else {
        originBadge = 'PTH réactionnelle (HPT secondaire)';
        originLabel = 'Carence sévère en vitamine D, IRC, pancréatite aiguë, lyse tumorale/rhabdomyolyse ou transfusion massive (citrate).';
        args.push(`Ca²⁺ ↓ (${ca.toFixed(2)}) + PTH élevée réactionnelle (${Math.round(pth)} pg/mL).`);
      }
    }

    if (mg === undefined) {
      missingParamIds.push('bio-mg');
      alerts.push('Vérifier le Mg²⁺ : une hypomagnésémie bloque la PTH et rend l’hypocalcémie réfractaire.');
    } else if (mg < 0.75) {
      alerts.push(`Hypomagnésémie associée (${mg.toFixed(2)} mmol/L) : corriger par MgSO₄ en parallèle du calcium !`);
    }

    alerts.push('ECG (QTc long) · Gluconate de calcium IV si symptômes sévères (jamais sur la même ligne que HCO₃⁻ ou PO₄³⁻).');

    return {
      kind: 'hypocalcemia',
      severity: sev,
      headline: `Hypocalcémie — Ca²⁺ ${ca.toFixed(2)} mmol/L`,
      originBadge,
      originLabel,
      arguments: args,
      alerts,
      missingParamIds,
      sheetId: 'sheet-hypocalcemia',
    };
  }

  // PTH seule anormale avec Ca²⁺ normal ou non saisi
  const pthHigh = pth !== undefined && pth > 65;
  let originBadge = pthHigh ? 'Hyperparathyroïdie secondaire probable' : 'PTH basse';
  let originLabel = pthHigh
    ? 'Ca²⁺ normal/non saisi + PTH élevée : évoquer une carence en vitamine D, une IRC débutante ou une malabsorption (ajouter Ca²⁺, créat et phosphate).'
    : 'PTH basse isolée : vérifier la calcémie (corrigée / ionisée) et le magnésium.';

  if (pthHigh) {
    if (isHighCreat || (phos !== undefined && phos > 1.45)) {
      originBadge = 'HPT secondaire — profil IRC';
      originLabel = 'Élévation de la PTH entretenue par la rétention phosphatée et le défaut d’activation de la vitamine D dans l’insuffisance rénale.';
    } else if (phos !== undefined && phos < 0.8) {
      originBadge = 'HPT secondaire — carence vit D / malabsorption';
      originLabel = 'PTH élevée avec phosphate bas : évoquer une carence en vitamine D ou une malabsorption intestinale (contrôler Ca²⁺ et 25-OH-D).';
    }
  }

  return {
    kind: 'pth-abnormal',
    severity: 'moderate',
    headline: `PTH ${pthHigh ? 'élevée' : 'basse'} — ${Math.round(pth ?? 0)} pg/mL`,
    originBadge,
    originLabel,
    arguments: args,
    alerts,
    missingParamIds,
    sheetId: pthHigh ? 'sheet-hypercalcemia' : 'sheet-hypocalcemia',
  };
}

export interface AdrenalAnalysis {
  kind: 'primary' | 'secondary' | 'suspected';
  severity: 'moderate' | 'high' | 'critical';
  headline: string;
  originBadge: string;
  originLabel: string;
  arguments: string[];
  alerts: string[];
  missingParamIds: string[];
  sheetId: 'sheet-adrenal-crisis';
}

/**
 * Moteur d'aide au raisonnement surrénalien (Primaire / Addison vs Secondaire / Tertiaire)
 * et alerte automatique devant la dyade Na+ bas + K+ haut.
 */
export function analyzeAdrenal(
  evaluated: readonly EvaluatedParam[],
): AdrenalAnalysis | null {
  const byId = new Map<string, EvaluatedParam>();
  for (const ev of evaluated) {
    if (!ev.error && ev.canonicalValue !== undefined) {
      byId.set(ev.param.id, ev);
    }
  }

  const cortisol = byId.get('bio-cortisol')?.canonicalValue;
  const acth = byId.get('bio-acth')?.canonicalValue;
  const na = byId.get('bio-na')?.canonicalValue;
  const k = byId.get('bio-k')?.canonicalValue;

  const naLowKHigh = na !== undefined && na < 135 && k !== undefined && k > 5.0;
  const lowCort = cortisol !== undefined && cortisol < 150;
  const greyCortWithHypoNa =
    cortisol !== undefined && cortisol < 250 && na !== undefined && na < 135;
  const acthAbnormal = acth !== undefined && (acth < 10 || acth > 60);

  if (!naLowKHigh && !lowCort && !greyCortWithHypoNa && !acthAbnormal) {
    return null;
  }

  const args: string[] = [];
  const alerts: string[] = [
    'En cas de crise suspectée (choc, vomissements, confusion) : injecter hydrocortisone 100 mg IVD SANS attendre le résultat du cortisol !',
  ];
  const missingParamIds: string[] = [];

  if (cortisol === undefined) missingParamIds.push('bio-cortisol');
  if (acth === undefined) missingParamIds.push('bio-acth');
  if (na === undefined) missingParamIds.push('bio-na');
  if (k === undefined) missingParamIds.push('bio-k');

  if (na !== undefined && na < 135) {
    args.push(`Hyponatrémie (${na.toFixed(0)} mmol/L) : fréquente dans les 2 formes (levée du frein ADH).`);
  }
  if (k !== undefined && k > 5.0) {
    args.push(`Hyperkaliémie (${k.toFixed(1)} mmol/L) : forte orientation vers un déficit en aldostérone (ISA primaire).`);
  }

  if (
    (cortisol !== undefined && cortisol < 250 && acth !== undefined && acth > 60) ||
    (naLowKHigh && (acth === undefined || acth > 60))
  ) {
    return {
      kind: 'primary',
      severity: 'critical',
      headline: 'Suspicion d’insuffisance surrénalienne PRIMAIRE (Addison)',
      originBadge: 'ISA Primaire (périphérique)',
      originLabel: 'Déficit combiné cortisol + aldostérone (auto-immune, hémorragie bilatérale, tuberculose, anti-PD1/CTLA-4).',
      arguments:
        acth !== undefined
          ? [`Cortisol ${cortisol !== undefined ? Math.round(cortisol) + ' nmol/L' : 'à doser'} + ACTH élevée (${Math.round(acth)} pg/mL).`, ...args]
          : args,
      alerts,
      missingParamIds,
      sheetId: 'sheet-adrenal-crisis',
    };
  }

  if (
    (cortisol !== undefined && cortisol < 250 && acth !== undefined && acth <= 60) ||
    (acth !== undefined && acth < 10)
  ) {
    return {
      kind: 'secondary',
      severity: 'high',
      headline: 'Suspicion d’insuffisance surrénalienne SECONDAIRE / TERTIAIRE',
      originBadge: 'ISA Centrale / Corticoïdes',
      originLabel: 'Cause n°1 : sevrage ou stress aigu sous corticothérapie prolongée ! Hypophyse (adénome, Sheehan, TC, opioïdes, immunothérapie). Aldostérone préservée → K⁺ habituellement normal.',
      arguments: [
        `Cortisol ${cortisol !== undefined ? Math.round(cortisol) + ' nmol/L' : 'à doser'} + ACTH basse/inappropriée (${Math.round(acth ?? 0)} pg/mL).`,
        ...args,
      ],
      alerts: [
        ...alerts,
        'Une kaliémie normale n’exclut JAMAIS une ISA secondaire ou tertiaire !',
      ],
      missingParamIds,
      sheetId: 'sheet-adrenal-crisis',
    };
  }

  return {
    kind: 'suspected',
    severity: 'high',
    headline: 'Profil évoquant une insuffisance surrénalienne à typer',
    originBadge: 'Cortisol ↓ (ACTH requise)',
    originLabel: 'Ajouter l’ACTH plasmatique pour distinguer atteinte primaire (ACTH ↑↑) vs secondaire/tertiaire (ACTH basse/normale).',
    arguments: [
      `Cortisol bas/limite (${Math.round(cortisol ?? 0)} nmol/L) — potentiellement inapproprié en contexte de stress.`,
      ...args,
    ],
    alerts,
    missingParamIds,
    sheetId: 'sheet-adrenal-crisis',
  };
}

export interface ThyroidAnalysis {
  kind:
    | 'hyper-overt'
    | 'hyper-sub'
    | 'hypo-overt'
    | 'hypo-sub'
    | 'central-hypo'
    | 'central-hyper'
    | 'nti';
  severity: 'info' | 'moderate' | 'high' | 'critical';
  headline: string;
  originBadge: string;
  originLabel: string;
  arguments: string[];
  alerts: string[];
  missingParamIds: string[];
  sheetId?: 'sheet-thyroid-storm' | 'sheet-myxedema-coma' | 'sheet-adrenal-crisis';
}

export interface ThyroidAnalysisOptions {
  neckPainPostViral?: boolean;
  onThyroidMeds?: boolean;
}

/**
 * Moteur d'aide au raisonnement thyroïdien (TSH + T4L + T3L + CRP + contexte).
 */
export function analyzeThyroid(
  evaluated: readonly EvaluatedParam[],
  options: ThyroidAnalysisOptions = {},
): ThyroidAnalysis | null {
  const byId = new Map<string, EvaluatedParam>();
  for (const ev of evaluated) {
    if (!ev.error && ev.canonicalValue !== undefined) {
      byId.set(ev.param.id, ev);
    }
  }

  const tshEv = byId.get('bio-tsh');
  const t4Ev = byId.get('bio-t4l');
  const t3Ev = byId.get('bio-t3l');
  const tsh = tshEv?.canonicalValue;
  const t4 = t4Ev?.canonicalValue;
  const t3 = t3Ev?.canonicalValue;
  const crp = byId.get('bio-crp')?.canonicalValue;

  if (tsh === undefined && t4 === undefined && t3 === undefined) {
    return null;
  }

  const tshLow = tshEv?.direction === 'low';
  const tshHigh = tshEv?.direction === 'high';
  const t4Low = t4Ev?.direction === 'low';
  const t4High = t4Ev?.direction === 'high';
  const t3Low = t3Ev?.direction === 'low';
  const t3High = t3Ev?.direction === 'high';

  if (!tshLow && !tshHigh && !t4Low && !t4High && !t3Low && !t3High) {
    return null;
  }

  const missingParamIds: string[] = [];
  if (tsh === undefined) missingParamIds.push('bio-tsh');
  if (t4 === undefined) missingParamIds.push('bio-t4l');
  if (t3 === undefined && (tshLow || t4Low)) missingParamIds.push('bio-t3l');

  // Cas 1 : TSH élevée + T4L/T3L élevée -> Hyperthyroïdie centrale / Résistance / Piège L-T4 ou biotine
  if (tshHigh && (t4High || t3High)) {
    const alerts: string[] = options.onThyroidMeds
      ? [
          'Piège n°1 sous L-T4 : prise irrégulière / reprise massive juste avant la prise de sang (TSH encore haute + T4L montée) → vérifier l’observance avant toute IRM !',
          'Écarter aussi une interférence analytique (biotine, anticorps hétérophiles) sur un autre automate.',
        ]
      : [
          'Avant de lancer une IRM hypophysaire : écarter d’abord une prise irrégulière de L-T4 ou une interférence analytique (biotine 48–72 h, anticorps hétérophiles).',
        ];
    return {
      kind: 'central-hyper',
      severity: 'high',
      headline: 'Hyperthyroïdie centrale vs Résistance vs Piège L-T4 / Biotine',
      originBadge: 'TSH ↑ + T4L/T3L ↑',
      originLabel:
        'Trois grands cadres par ordre de fréquence : (1) Piège n°1 : prise irrégulière de L-thyroxine (reprise récente avant bilan) ou interférence biotine/anticorps hétérophiles ; (2) Adénome hypophysaire thyréotrope (TSHoma) ; (3) Résistance aux hormones thyroïdiennes (TRβ).',
      arguments: [
        'Étape 1 : recontrôler TSH + T4L sur un autre automate (sans biotine depuis 48–72 h) et vérifier l’observance L-T4.',
        'Étape 2 : si vrai syndrome de sécrétion inappropriée de TSH → IRM hypophysaire + dosage sous-unité α / SHBG.',
        'Ne pas confondre avec une thyroïdite de De Quervain (qui donne TSH ↓ + T4L ↑ en phase initiale, puis TSH ↑ + T4L ↓ en phase 2).',
      ],
      alerts,
      missingParamIds,
      sheetId: 'sheet-thyroid-storm',
    };
  }

  // Cas 2 : TSH basse + T4L/T3L élevée -> Hyperthyroïdie périphérique (croiser CRP / douleur cervicale pour De Quervain)
  if (tshLow && (t4High || t3High)) {
    const isDeQuervainContext =
      (crp !== undefined && crp > 10) || Boolean(options.neckPainPostViral);
    const args: string[] = [
      'Maladie de Basedow → doser TRAK (Ac anti-R-TSH) + rechercher goitre vasculaire / orbitopathie.',
      'Nodule toxique / GMN toxique → échographie cervicale + scintigraphie thyroïdienne.',
      'Thyroïdite subaiguë de De Quervain → CRP ↑ + douleur cervicale post-virale + scintigraphie blanche (évolution biphasique, PAS d’ATS).',
      'Causes iatrogènes → Amiodarone (type 1 hyperfonctionnel vs type 2 destructif), surcharge iodée, surdosage L-T4.',
      'Score de Burch-Wartofsky pour évaluer une crise aiguë thyréotoxique (le chiffre de T4L seul ne la définit pas).',
    ];
    const alerts: string[] = [];
    if (isDeQuervainContext) {
      alerts.push(
        'Thyroïdite subaiguë de De Quervain (biphasique, cou douloureux, post-viral, scintigraphie blanche) : NE PAS prescrire d’antithyroïdiens de synthèse (lyse folliculaire sans néosynthèse !) → β-bloquant + AINS (ou corticoïdes courts si forme sévère).',
      );
    }
    if (options.onThyroidMeds) {
      alerts.push(
        'Sous traitement : vérifier un surdosage en L-T4 ou une hyperthyroïdie à l’amiodarone (type 1 hyperfonctionnel → ATS vs type 2 destructif → corticoïdes).',
      );
    }
    alerts.push(
      'Si crise aiguë thyréotoxique : β-bloquant titrable → PTU → Lugol ≥ 1 h APRÈS ATS → hydrocortisone · JAMAIS d’aspirine !',
    );
    if (crp === undefined && !missingParamIds.includes('bio-crp')) {
      missingParamIds.push('bio-crp');
    }
    return {
      kind: 'hyper-overt',
      severity: 'high',
      headline: isDeQuervainContext
        ? 'Hyperthyroïdie périphérique — Forte orientation Thyroïdite subaiguë de De Quervain'
        : 'Hyperthyroïdie périphérique franche',
      originBadge: isDeQuervainContext
        ? 'De Quervain probable (TSH ↓ + T4L ↑ + contexte inflammatoire)'
        : 'TSH ↓ + T4L/T3L ↑',
      originLabel: isDeQuervainContext
        ? 'Contexte inflammatoire (CRP ↑) et/ou douleur cervicale post-virale : évoquer en priorité une thyroïdite subaiguë de De Quervain (lyse folliculaire, sans néosynthèse), tout en écartant Basedow, nodule toxique ou amiodarone.'
        : 'Évoquer Basedow, nodule/GMN toxique, thyroïdite subaiguë de De Quervain (cou douloureux, CRP ↑), thyroïdite post-partum, surcharge iodée / amiodarone.',
      arguments: args,
      alerts,
      missingParamIds,
      sheetId: 'sheet-thyroid-storm',
    };
  }

  // Cas 3 : TSH élevée + T4L basse -> Hypothyroïdie périphérique franche
  if (tshHigh && t4Low) {
    const args: string[] = [
      'Thyroïdite d’Hashimoto (cause n°1) → doser les Ac anti-TPO.',
      'Phase 2 (hypothyroïdienne transitoire) d’une thyroïdite de De Quervain ou post-partum.',
      'Causes iatrogènes → amiodarone, lithium, immunothérapie (anti-PD1/CTLA-4), post-thyroïdectomie ou arrêt L-T4.',
      'Si confusion/léthargie + hypothermie + hypercapnie/hyponatrémie → urgence coma myxœdémateux.',
    ];
    if (options.neckPainPostViral) {
      args.unshift(
        'Contexte de douleur cervicale / post-viral : penser à la phase 2 hypothyroïdienne (souvent transitoire) d’une thyroïdite de De Quervain.',
      );
    }
    if (options.onThyroidMeds) {
      args.unshift(
        'Sous traitement : vérifier une hypothyroïdie induite par amiodarone / lithium ou une inobservance / sous-dosage en L-T4.',
      );
    }
    return {
      kind: 'hypo-overt',
      severity: 'high',
      headline: 'Hypothyroïdie périphérique franche',
      originBadge: 'TSH ↑ + T4L ↓',
      originLabel:
        'Thyroïdite d’Hashimoto, phase 2 de De Quervain / post-partum, post-thyroïdectomie/iode radioactif, amiodarone, lithium, arrêt de L-T4.',
      arguments: args,
      alerts: [
        'En coma myxœdémateux : hydrocortisone 100 mg IVD AVANT/AVEC L-T4 IVL, réchauffement PASSIF uniquement !',
      ],
      missingParamIds,
      sheetId: 'sheet-myxedema-coma',
    };
  }

  // Cas 4 : T4L basse + TSH normale/basse -> Hypothyroïdie centrale
  if (t4Low && !tshHigh) {
    return {
      kind: 'central-hypo',
      severity: 'high',
      headline: 'Suspicion d’insuffisance thyréotrope centrale',
      originBadge: 'T4L ↓ + TSH normale/basse',
      originLabel:
        'Pathologie hypothalamo-hypophysaire (adénome, Sheehan, TC, immunothérapie anti-CTLA-4/PD1) — ou syndrome de basse T3/T4 en réanimation sévère.',
      arguments: [
        'La TSH est inappropriément non élevée malgré une T4L basse.',
        'Bilan confirmatoire : IRM hypophysaire + bilan antéhypophysaire complet (cortisol, ACTH, prolactine, IGF-1, LH/FSH).',
      ],
      alerts: [
        'TOUJOURS vérifier l’axe corticotrope (cortisol/ACTH) et substituer l’hydrocortisone AVANT la L-T4 pour éviter une crise surrénalienne !',
      ],
      missingParamIds,
      sheetId: 'sheet-adrenal-crisis',
    };
  }

  if (tshLow && !t4High && !t3High) {
    return {
      kind: 'hyper-sub',
      severity: 'moderate',
      headline: 'TSH basse isolée (hyperthyroïdie subclinique / à compléter)',
      originBadge: 'TSH ↓',
      originLabel:
        'Ajouter T4L et T3L (hyperthyroïdie à T3 possible !) ou rechercher une freination par corticoïdes / dopamine / pathologie aiguë sévère.',
      arguments: [],
      alerts: [],
      missingParamIds,
      sheetId: 'sheet-thyroid-storm',
    };
  }

  if (tshHigh && !t4Low) {
    return {
      kind: 'hypo-sub',
      severity: 'info',
      headline: 'TSH élevée isolée (hypothyroïdie subclinique / à compléter)',
      originBadge: 'TSH ↑',
      originLabel:
        'Dans > 95 % des cas : hypothyroïdie périphérique fruste (ou avérée tant que T4L non dosée — penser Hashimoto → anti-TPO, ou récupération post-maladie aiguë). Sans T4L, impossible d’exclure formellement une rare hyperthyroïdie centrale (TSHoma) ou un piège L-T4 → doser la T4L.',
      arguments: [],
      alerts: options.onThyroidMeds
        ? [
            'Sous L-T4 / amiodarone / lithium : vérifier l’observance et doser la T4L pour ne pas rater une discordance TSH ↑ + T4L ↑.',
          ]
        : [],
      missingParamIds,
      sheetId: 'sheet-myxedema-coma',
    };
  }

  return {
    kind: 'nti',
    severity: 'info',
    headline: 'Syndrome de basse T3 / perturbation non thyroïdienne (NTI)',
    originBadge: 'T3L ↓ isolée',
    originLabel:
      'Fréquent dans le sepsis, la réanimation, le jeûne ou la dénutrition : baisse adaptative de conversion T4 → T3 sans hypothyroïdie vraie.',
    arguments: ['Ne pas introduire de L-T4/L-T3 en urgence sur une simple T3L basse isolée de réanimation !'],
    alerts: [],
    missingParamIds,
  };
}

export interface EosinophiliaAnalysis {
  kind: 'mild' | 'hypereosinophilia' | 'severe';
  severity: 'info' | 'high' | 'critical';
  headline: string;
  originBadge: string;
  originLabel: string;
  arguments: string[];
  alerts: string[];
  missingParamIds: string[];
  sheetId: 'sheet-hypereosinophilia';
}

export interface EosinophiliaOptions {
  tropicalTravelHistory?: boolean;
}

/**
 * Moteur d'aide au raisonnement devant une éosinophilie / hyperéosinophilie (ICOG-EO 2023 / CEREO).
 */
export function analyzeEosinophilia(
  evaluated: readonly EvaluatedParam[],
  options: EosinophiliaOptions = {},
): EosinophiliaAnalysis | null {
  const byId = new Map<string, EvaluatedParam>();
  for (const ev of evaluated) {
    if (!ev.error && ev.canonicalValue !== undefined) {
      byId.set(ev.param.id, ev);
    }
  }

  const eos = byId.get('bio-eos')?.canonicalValue;
  if (eos === undefined || eos < 0.5) {
    return null;
  }

  const tropoEv = byId.get('bio-troponin');
  const bnpEv = byId.get('bio-ntprobnp');
  const alatEv = byId.get('bio-alat');
  const creatEv = byId.get('bio-creatinine');

  const isCardiacFlag = tropoEv?.direction === 'high' || bnpEv?.direction === 'high';
  const isOrganDressFlag = alatEv?.direction === 'high' || creatEv?.direction === 'high';

  const args: string[] = [];
  const alerts: string[] = [];
  const missingParamIds: string[] = [];

  if (eos >= 1.5) {
    for (const pid of ['bio-troponin', 'bio-ntprobnp', 'bio-crp', 'bio-alat', 'bio-creatinine']) {
      if (!byId.has(pid)) missingParamIds.push(pid);
    }
  }

  if (isCardiacFlag) {
    alerts.push(
      'SUSPICION D’ATTEINTE CARDIAQUE À ÉOSINOPHILES (myocardite / fibrose endomyocardique de Löffler) : Troponine hs et/ou NT-proBNP élevés → ECG + ETT + IRM cardiaque au gadolinium et avis cardio/médecine interne EN URGENCE !',
    );
  }

  if (isOrganDressFlag) {
    args.push(
      'Cytolyse hépatique (ALAT ↑) et/ou élévation de créatinine associée : évoquer en priorité un DRESS syndrome (vérifier tout médicament introduit dans les 2–6 semaines) ou une vascularite (GEPA).',
    );
  }

  if (options.tropicalTravelHistory) {
    alerts.push(
      'PIÈGE VITAL — Séjour tropical / Outre-mer (même ancien) : risque d’anguillulose maligne (Strongyloides stercoralis) → IVERMECTINE 200 µg/kg PO impérative AVANT toute corticothérapie !',
    );
  } else if (eos >= 1.5) {
    alerts.push(
      'Avant TOUTE corticothérapie : vérifier l’existence d’un séjour tropical/Outre-mer même très ancien (> 20 ans) → couverture ivermectine 200 µg/kg contre l’anguillulose maligne.',
    );
  }

  if (eos >= 5.0) {
    return {
      kind: 'severe',
      severity: 'critical',
      headline: `Hyperéosinophilie SÉVÈRE — ${eos.toFixed(2)} G/L (≥ 5,0)`,
      originBadge: 'HE sévère (urgence viscérale)',
      originLabel:
        'Bilan IMMÉDIAT sans attendre 1 mois : risque majeur de myocardite/fibrose de Löffler, thrombose artérioveineuse, pneumopathie ou neuropathie. Vérifier les 5 tiroirs : médicament/DRESS, parasitose (helminthes), vascularite (GEPA), néoplasie, clone myéloïde (FIP1L1-PDGFRA).',
      arguments: [
        'Dépistage cardiaque immédiat : ECG + Troponine hs + NT-proBNP + ETT (± IRM cardiaque).',
        'Recontrôler NFS + frottis sanguin et demander B12 + tryptase (orientation clonale).',
        ...args,
      ],
      alerts,
      missingParamIds,
      sheetId: 'sheet-hypereosinophilia',
    };
  }

  if (eos >= 1.5) {
    return {
      kind: 'hypereosinophilia',
      severity: isCardiacFlag ? 'critical' : 'high',
      headline: `Hyperéosinophilie (HE) — ${eos.toFixed(2)} G/L (≥ 1,5)`,
      originBadge: isCardiacFlag ? 'Alerte CŒUR / Löffler' : 'HE ≥ 1,5 G/L',
      originLabel:
        'Ne JAMAIS s’arrêter au diagnostic d’allergie banale au-delà de 1,5 G/L ! Recontrôler la NFS, rechercher médicaments/DRESS (6 mois), parasitoses/voyages, vascularite (GEPA) et hématologie clonale (FIP1L1-PDGFRA).',
      arguments: [
        'Dépistage cardiaque SYSTÉMATIQUE même asymptomatique : ECG + Troponine hs + NT-proBNP.',
        '2e intention si persistante : vitamine B12, tryptase, ETT ± IRM cardiaque, ANCA, FIP1L1-PDGFRA.',
        ...args,
      ],
      alerts,
      missingParamIds,
      sheetId: 'sheet-hypereosinophilia',
    };
  }

  return {
    kind: 'mild',
    severity: isCardiacFlag ? 'high' : 'info',
    headline: `Éosinophilie modérée — ${eos.toFixed(2)} G/L (0,5 – 1,49)`,
    originBadge: 'Modérée (à recontrôler)',
    originLabel:
      'Souvent réactionnelle (médicament introduit dans les derniers mois, atopie/asthme, parasitose/toxocarose, insuffisance surrénalienne). Recontrôler la NFS avant de lancer un bilan lourd si totalement asymptomatique.',
    arguments: args,
    alerts,
    missingParamIds,
    sheetId: 'sheet-hypereosinophilia',
  };
}

export interface BhcgAnalysis {
  kind: 'male-or-non-pregnant' | 'geu-risk' | 'molar-risk' | 'pregnancy';
  severity: 'info' | 'high' | 'critical';
  headline: string;
  originBadge: string;
  originLabel: string;
  estimatedGestation?: {
    saRange: string;
    sgRange: string;
    milestoneNote: string;
  };
  arguments: string[];
  alerts: string[];
  missingParamIds: string[];
  sheetId?: string;
}

export interface BhcgOptions {
  isMaleOrNonPregnant?: boolean;
  pelvicPainOrBleeding?: boolean;
}

/**
 * Estimation indicative de l'âge gestationnel selon la concentration plasmatique de β-hCG.
 * Forte variabilité inter-individuelle : ne remplace jamais la LCC à l'écho T1 (11–13+6 SA).
 */
function estimateGestationFromBhcg(bhcg: number): {
  saRange: string;
  sgRange: string;
  milestoneNote: string;
} {
  if (bhcg < 50) {
    return {
      saRange: '~3 – 4 SA',
      sgRange: '~1 – 2 SG',
      milestoneNote: 'Implantation très précoce — répéter les β-hCG à 48 h si doute sur l’évolutivité.',
    };
  }
  if (bhcg < 500) {
    return {
      saRange: '~4 – 5 SA',
      sgRange: '~2 – 3 SG',
      milestoneNote: 'Début de grossesse : sac gestationnel habituellement non encore visible en échographie.',
    };
  }
  if (bhcg < 2000) {
    return {
      saRange: '~5 SA',
      sgRange: '~3 SG',
      milestoneNote:
        'Approche de la zone discriminante (1 500–2 000 UI/L) où le sac gestationnel intra-utérin devient visible en échographie endovaginale.',
    };
  }
  if (bhcg < 10000) {
    return {
      saRange: '~5 – 6 SA',
      sgRange: '~3 – 4 SG',
      milestoneNote: 'Sac gestationnel + vésicule vitelline généralement visibles en échographie endovaginale.',
    };
  }
  if (bhcg < 50000) {
    return {
      saRange: '~6 – 7 SA',
      sgRange: '~4 – 5 SG',
      milestoneNote: 'Embryon et activité cardiaque habituellement visibles en échographie endovaginale.',
    };
  }
  if (bhcg < 100000) {
    return {
      saRange: '~7 – 10 SA',
      sgRange: '~5 – 8 SG',
      milestoneNote:
        'Zone du pic physiologique du 1er trimestre (plateau puis décroissance vers 10–12 SA) : dispersion majeure, ne permet plus de dater finement.',
    };
  }
  return {
    saRange: '~8 – 10 SA (pic T1, grossesse multiple ou môle)',
    sgRange: '~6 – 8 SG',
    milestoneNote:
      'Échographie pelvienne indispensable pour distinguer grossesse unique/multiple et maladie trophoblastique (môle hydatiforme).',
  };
}

/**
 * Moteur d'aide au raisonnement devant une élévation des β-hCG plasmatiques (≥ 5 UI/L) :
 * grossesse évolutive (+ datation indicative hors GEU), GEU, môle hydatiforme (≥ 100 000 UI/L),
 * et tumeurs germinales testiculaires/extragonadiques.
 */
export function analyzeBhcg(
  evaluated: readonly EvaluatedParam[],
  options: BhcgOptions = {},
): BhcgAnalysis | null {
  const byId = new Map<string, EvaluatedParam>();
  for (const ev of evaluated) {
    if (!ev.error && ev.canonicalValue !== undefined) {
      byId.set(ev.param.id, ev);
    }
  }

  const bhcg = byId.get('bio-bhcg')?.canonicalValue;
  if (bhcg === undefined || bhcg < 5) {
    return null;
  }

  const formatted = Math.round(bhcg).toLocaleString('fr-FR');
  const missingParamIds: string[] = [];

  if (options.isMaleOrNonPregnant) {
    if (!byId.has('bio-ldh')) missingParamIds.push('bio-ldh');
    return {
      kind: 'male-or-non-pregnant',
      severity: 'critical',
      headline: `β-hCG élevée hors grossesse / chez l’homme — ${formatted} UI/L`,
      originBadge: 'Bilan onco germinal urgent',
      originLabel:
        'Chez l’homme (ou femme hors grossesse confirmée), toute élévation des β-hCG évoque en priorité une tumeur germinale testiculaire ou extragonadique (rétropéritonéale / médiastinale).',
      arguments: [
        'Échographie scrotale bilatérale + TDM thoraco-abdomino-pelvienne en bilan d’extension.',
        'Compléter impérativement le trio tumoral : β-hCG + AFP + LDH avant tout geste.',
        'Écarter les faux positifs faibles (anticorps hétérophiles si discordance clinique, sécrétion hypophysaire post-ménopausique 5–14 UI/L).',
      ],
      alerts: [
        'Avis urologique / oncologique rapide : ne JAMAIS retarder le bilan devant une gynécomastie, une masse testiculaire, une dyspnée ou une hémoptysie.',
      ],
      missingParamIds,
    };
  }

  if (options.pelvicPainOrBleeding) {
    return {
      kind: 'geu-risk',
      severity: 'critical',
      headline: `Suspicion de GEU jusqu’à preuve du contraire — β-hCG ${formatted} UI/L`,
      originBadge: 'Urgence GEU',
      originLabel:
        'Douleur pelvienne et/ou métrorragies avec β-hCG ≥ 5 UI/L : éliminer une grossesse extra-utérine (GEU) avant toute autre hypothèse.',
      arguments: [
        'Échographie pelvienne endovaginale EN URGENCE (zone discriminante ≈ 1 500–2 000 UI/L : absence de sac intra-utérin au-delà = GEU très probable !).',
        'Vérifier hémodynamique, hémoglobine et groupe sanguin / Rhésus (prévention allo-immunisation anti-D si Rh-).',
        'Si stabilité et échographie non concluante (grossesse de localisation indéterminée) : cinétique β-hCG à 48 h.',
      ],
      alerts: [
        'Malaise, lipothymie, douleur scapulaire (hémopéritoine) ou tachycardie/hypotension = GEU rompue → urgence chirurgicale / bloc immédiat !',
      ],
      missingParamIds,
      sheetId: 'sheet-cardio-obstetrics',
    };
  }

  const estimatedGestation = estimateGestationFromBhcg(bhcg);

  if (bhcg >= 100000) {
    if (!byId.has('bio-tsh')) missingParamIds.push('bio-tsh');
    return {
      kind: 'molar-risk',
      severity: 'high',
      headline: `β-hCG très élevée (≥ 100 000 UI/L) — ${formatted} UI/L`,
      originBadge: 'Évoquer môle hydatiforme',
      originLabel:
        'Taux massif imposant d’écarter une maladie trophoblastique gestationnelle (môle hydatiforme) ou une grossesse multiple.',
      estimatedGestation,
      arguments: [
        'Échographie pelvienne rapide (image classique en « flocons de neige » / vésicules).',
        'Doser la TSH (effet TSH-like de l’hCG à très haut titre → hyperthyroïdie gestationnelle / thyréotoxicose possible).',
        'Rechercher vomissements incoercibles, HTA précoce ou métrorragies.',
      ],
      alerts: [
        'En cas de môle confirmée : avis gynéco-obstétrique / centre de référence des maladies trophoblastiques.',
      ],
      missingParamIds,
      sheetId: 'sheet-cardio-obstetrics',
    };
  }

  return {
    kind: 'pregnancy',
    severity: 'info',
    headline: `β-hCG positive (grossesse confirmée) — ${formatted} UI/L`,
    originBadge: 'Grossesse probable',
    originLabel:
      'Taux compatible avec une grossesse évolutive (en l’absence de douleur pelvienne ou de métrorragies).',
    estimatedGestation,
    arguments: [
      'Cinétique à 48 h si doute sur l’évolutivité ou grossesse très précoce (en GIU normale, hausse d’au moins ~35–50 % en 48 h).',
      'Adapter systématiquement les prescriptions médicamenteuses (éviter AINS, tératogènes) et vérifier la couverture anti-D si saignement/trauma et Rh-.',
    ],
    alerts: [],
    missingParamIds,
    sheetId: 'sheet-pregnancy-follow-up',
  };
}
