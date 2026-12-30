import type { CalculatorBrick } from '../../core/types/knowledge';
import { formatClinicalNumber } from '../../core/units/converter';

/**
 * Calculateurs pharmacologie rénale & cardiologie d'urgence :
 * - AOD (Apixaban, Rivaroxaban, Dabigatran, Édoxaban) selon Cockcroft-Gault & indication (EHRA 2021 / ESC 2024)
 * - Antidiabétiques selon DFG (CKD-EPI) & effets secondaires / contexte aigu (KDIGO 2022)
 * - Troponine hs-cTn (algorithme ESC 2023 : 0h/1h, 0h/2h, H3, délai de douleur, delta, conclusion STEMI/NSTEMI)
 *
 * Contenu marqué `isDemoPhase0: true` jusqu'à validation clinique humaine finale.
 */

export const CALC_AOD: CalculatorBrick = {
  id: 'calc-aod',
  type: 'calculator',
  module: 'scores',
  category: 'decision',
  toolKind: 'calcul',
  callableInline: true,
  title: 'Adaptation rénale des AOD (FA, MTEV & Préventif)',
  shortTitle: 'Aide prescription AOD',
  subtitle:
    'Aide à la prescription Apixaban, Rivaroxaban, Dabigatran, Édoxaban : préventif/curatif, Cockcroft-Gault direct ou calculé (EHRA 2021 / ESC 2024)',
  keywords: [
    'aod',
    'aco',
    'doac',
    'apixaban',
    'eliquis',
    'rivaroxaban',
    'xarelto',
    'dabigatran',
    'pradaxa',
    'edoxaban',
    'lixiana',
    'anticoagulant',
    'rein',
    'clairance',
    'cockcroft',
    'fa',
    'mtev',
    'ehra',
  ],
  specialties: ['hemato', 'cardio', 'nephro'],
  contexts: ['urgences', 'ambulatoire', 'rea-bloc'],
  population: 'adult',
  isDemoPhase0: true,
  sources: [
    {
      title: '2021 EHRA Practical Guide on the Use of Non-Vitamin K Antagonist Oral Anticoagulants in Patients with Atrial Fibrillation',
      organizationOrJournal: 'EP Europace (Steffel J et al. / EHRA)',
      publicationYear: 2021,
      evidenceType: 'recommandation',
    },
    {
      title: '2024 ESC Guidelines for the management of atrial fibrillation',
      organizationOrJournal: 'European Heart Journal (ESC)',
      publicationYear: 2024,
      evidenceType: 'recommandation',
    },
  ],
  lastVerifiedAt: '2026-12-29',
  fields: [
    {
      kind: 'select',
      id: 'drug',
      label: 'Molécule (AOD)',
      defaultValue: 'apixaban',
      options: [
        { value: 'apixaban', label: 'Apixaban (Eliquis)', helper: 'Élimination rénale ~27 %' },
        { value: 'rivaroxaban', label: 'Rivaroxaban (Xarelto)', helper: 'Élimination rénale ~33 %' },
        { value: 'dabigatran', label: 'Dabigatran (Pradaxa)', helper: 'Élimination rénale ~80 % — CI < 30 mL/min' },
        { value: 'edoxaban', label: 'Édoxaban (Lixiana)', helper: 'Élimination rénale ~50 %' },
      ],
    },
    {
      kind: 'select',
      id: 'indication',
      label: 'Indication',
      defaultValue: 'fa',
      options: [
        { value: 'fa', label: 'Curatif — Fibrillation atriale (FA non valvulaire)' },
        { value: 'mtev-aigu', label: 'Curatif — MTEV phase aiguë (≤ 6 mois)' },
        { value: 'mtev-entretien', label: 'Préventif secondaire — MTEV entretien (> 6 mois)' },
        { value: 'preventif-ortho', label: 'Préventif post-opératoire — PTH / PTG' },
      ],
    },
    {
      kind: 'number',
      id: 'crcl',
      label: 'Clairance créatinine (Cockcroft-Gault)',
      helper: 'Saisir directement la ClCr OU laisser vide et renseigner âge + poids + créatinine + sexe ci-dessous',
      canonicalUnit: 'mL/min',
      selectableUnits: ['mL/min'],
      min: 5,
      max: 200,
      step: 1,
      placeholder: 'ex. 48 (optionnel si âge/poids/créat)',
      required: false,
      helperToolId: 'calc-cockcroft',
      helperToolLabel: 'Calculer Cockcroft-Gault',
    },
    {
      kind: 'select',
      id: 'sex',
      label: 'Sexe (pour calcul Cockcroft-Gault automatique)',
      defaultValue: 'male',
      options: [
        { value: 'male', label: 'Homme' },
        { value: 'female', label: 'Femme' },
      ],
    },
    {
      kind: 'number',
      id: 'age',
      label: 'Âge (pour critères Apixaban / Dabigatran)',
      canonicalUnit: 'ans',
      selectableUnits: ['ans'],
      min: 18,
      max: 120,
      step: 1,
      placeholder: 'ex. 82',
      required: false,
    },
    {
      kind: 'number',
      id: 'weight',
      label: 'Poids (pour critères Apixaban / Édoxaban)',
      canonicalUnit: 'kg',
      selectableUnits: ['kg'],
      min: 25,
      max: 250,
      step: 0.5,
      placeholder: 'ex. 58',
      required: false,
    },
    {
      kind: 'number',
      id: 'creat',
      label: 'Créatininémie (critère Apixaban ≥ 133 µmol/L)',
      canonicalUnit: 'umol/L',
      selectableUnits: ['umol/L', 'mg/L', 'mg/dL'],
      analyteContext: 'creatinine',
      min: 20,
      max: 1500,
      step: 1,
      placeholder: 'ex. 140',
      required: false,
    },
    {
      kind: 'boolean',
      id: 'pgpInhibitor',
      label: 'Inhibiteur fort P-gp associé (vérapamil, dronédarone, ciclosporine, érythromycine, kétoconazole)',
      helper: 'Impact majeur sur Édoxaban et Dabigatran',
      defaultValue: false,
    },
  ],
  compute: (values) => {
    const drug = String(values.drug ?? 'apixaban');
    const indication = String(values.indication ?? 'fa');
    const crclRaw = typeof values.crcl === 'number' ? values.crcl : undefined;
    const sex = String(values.sex ?? 'male');
    const age = typeof values.age === 'number' ? values.age : undefined;
    const weight = typeof values.weight === 'number' ? values.weight : undefined;
    const creat = typeof values.creat === 'number' ? values.creat : undefined;
    const pgpInhibitor = Boolean(values.pgpInhibitor);

    let crcl = crclRaw;
    let crclSource = 'saisie directe';
    if (crcl === undefined) {
      if (age !== undefined && weight !== undefined && creat !== undefined && creat > 0) {
        const factor = sex === 'female' ? 1.04 : 1.23;
        crcl = Math.max(1, ((140 - age) * weight * factor) / creat);
        crclSource = 'calculée (Cockcroft-Gault)';
      } else {
        return {
          status: 'incomplete',
          missingLabels: ['Clairance créatinine (OU âge + poids + créatininémie)'],
        };
      }
    }

    const followUpMonths =
      crcl < 60 ? Math.max(1, Math.floor(crcl / 10)) : 12;
    const followUpLabel =
      crcl < 60 ? `Tous les ${followUpMonths} mois (ClCr / 10)` : 'Annuel (ou plus tôt si aigu)';

    const baseSecondary = [
      { label: `ClCr (${crclSource})`, value: `${formatClinicalNumber(crcl, 0)} mL/min` },
      { label: 'Suivi rénal EHRA', value: followUpLabel },
    ];

    // Contre-indications absolues par molécule
    if (drug === 'dabigatran' && crcl < 30) {
      return {
        status: 'ok',
        value: 'Contre-indiqué',
        severity: 'critical',
        headline: 'Dabigatran contre-indiqué (ClCr < 30 mL/min)',
        interpretation:
          'Élimination rénale à ~80 % : risque majeur d’accumulation et d’hémorragie grave en Europe dès ClCr < 30 mL/min.',
        secondaryValues: baseSecondary,
        limits: [
          'Envisager une alternative selon l’indication (Apixaban, Rivaroxaban, AVK ou HNF si aigu).',
          'Écarter toute valve mécanique, RM modéré-sévère ou SAPL triple positif (CI à tous les AOD).',
        ],
        formulaText: 'Dabigatran (RCP Europe / EHRA 2021) : CI si ClCr < 30 mL/min.',
        suggestedToolIds: ['calc-cockcroft', 'calc-cha2ds2-va'],
      };
    }

    if (drug !== 'dabigatran' && crcl < 15) {
      return {
        status: 'ok',
        value: 'Contre-indiqué',
        severity: 'critical',
        headline: 'AOD non recommandé / contre-indiqué (ClCr < 15 mL/min)',
        interpretation:
          'En dessous de 15 mL/min (ou dialyse), les AOD anti-Xa ne sont pas validés par le RCP européen. Privilégier AVK (ou HNF en aigu) après avis spécialisé.',
        secondaryValues: baseSecondary,
        limits: [
          'Rappel absolu : jamais d’AOD sur valve mécanique, RM modéré-sévère ou SAPL triple positif.',
        ],
        formulaText: 'Anti-Xa (Apixaban, Rivaroxaban, Édoxaban) : non recommandé / CI si ClCr < 15 mL/min (RCP Europe).',
        suggestedToolIds: ['calc-cockcroft', 'calc-cha2ds2-va'],
      };
    }

    if (indication === 'preventif-ortho') {
      if (drug === 'apixaban') {
        return {
          status: 'ok',
          value: '2,5 mg × 2/j',
          severity: crcl < 30 ? 'moderate' : 'low',
          headline: 'Apixaban préventif PTH/PTG : 2,5 mg × 2/j (1re prise 12–24 h post-op)',
          interpretation:
            crcl < 30
              ? 'Prudence si ClCr 15–29 mL/min (données limitées). Durée usuelle : PTG 10–14 j · PTH 32–38 j.'
              : 'Posologie standard de prophylaxie après prothèse totale de hanche (32–38 j) ou de genou (10–14 j).',
          secondaryValues: baseSecondary,
          limits: ['Débuter 12–24 h après l’intervention si hémostase chirurgicale satisfaisante.'],
          formulaText: 'Apixaban préventif ortho (PTH/PTG) : 2,5 mg matin et soir.',
          suggestedToolIds: ['calc-cockcroft'],
        };
      }
      if (drug === 'rivaroxaban') {
        return {
          status: 'ok',
          value: '10 mg × 1/j',
          severity: crcl < 30 ? 'moderate' : 'low',
          headline: 'Rivaroxaban préventif PTH/PTG : 10 mg × 1/j (1re prise 6–10 h post-op)',
          interpretation:
            crcl < 30
              ? 'Prudence si ClCr 15–29 mL/min. Durée usuelle : PTG 2 semaines · PTH 5 semaines.'
              : 'Dosage 10 mg non dépendant du repas. Durée usuelle : PTG 2 semaines · PTH 5 semaines.',
          secondaryValues: baseSecondary,
          limits: ['Vérifier l’hémostase chirurgicale et la fonction rénale avant initiation.'],
          formulaText: 'Rivaroxaban préventif ortho (PTH/PTG) : 10 mg/j.',
          suggestedToolIds: ['calc-cockcroft'],
        };
      }
      if (drug === 'dabigatran') {
        const use150 =
          crcl < 50 || (age !== undefined && age >= 75) || pgpInhibitor;
        return {
          status: 'ok',
          value: use150 ? '150 mg × 1/j' : '220 mg × 1/j',
          severity: use150 ? 'moderate' : 'low',
          headline: use150
            ? 'Dabigatran préventif PTH/PTG réduit : 150 mg × 1/j (75 mg à J0)'
            : 'Dabigatran préventif PTH/PTG : 220 mg × 1/j (110 mg à J0)',
          interpretation:
            'Demi-dose initiale 1–4 h après l’intervention, puis 1 prise quotidienne (PTG 10 j · PTH 28–35 j). Réduction à 150 mg/j si ClCr 30–49 mL/min, âge ≥ 75 ans ou inhibiteur P-gp.',
          secondaryValues: baseSecondary,
          limits: ['Contre-indiqué si ClCr < 30 mL/min. Ne jamais ouvrir les gélules.'],
          formulaText: 'Dabigatran préventif ortho : 220 mg/j (ou 150 mg/j si ClCr 30–49, ≥ 75 ans, P-gp).',
          suggestedToolIds: ['calc-cockcroft'],
        };
      }
      return {
        status: 'ok',
        value: 'Non indiqué',
        severity: 'high',
        headline: 'Édoxaban non indiqué en prophylaxie PTH / PTG en Europe',
        interpretation:
          'Choisir Apixaban (2,5 mg × 2/j), Rivaroxaban (10 mg/j), Dabigatran (selon ClCr/âge) ou une HBPM.',
        secondaryValues: baseSecondary,
        limits: ['L’édoxaban est indiqué uniquement en FA non valvulaire et MTEV curative/prolongée en Europe.'],
        formulaText: 'RCP Europe : pas d’AMM préventive orthopédique pour l’édoxaban.',
        suggestedToolIds: ['calc-cockcroft'],
      };
    }

    if (drug === 'apixaban') {
      if (indication === 'mtev-entretien') {
        return {
          status: 'ok',
          value: '2,5 mg × 2/j',
          severity: crcl < 30 ? 'moderate' : 'low',
          headline: 'Apixaban 2,5 mg × 2/j (entretien MTEV > 6 mois)',
          interpretation:
            crcl < 30
              ? 'Prudence entre 15 et 29 mL/min (données cliniques limitées, surveillance rapprochée du risque hémorragique).'
              : 'Dose standard de prolongation secondaire après au moins 6 mois de traitement curatif bien conduit.',
          secondaryValues: baseSecondary,
          limits: ['Réévaluer périodiquement la balance bénéfice/risque hémorragique.'],
          formulaText: 'Apixaban MTEV entretien (> 6 mois) : 2,5 mg matin et soir.',
          suggestedToolIds: ['calc-cockcroft'],
        };
      }

      if (indication === 'mtev-aigu') {
        return {
          status: 'ok',
          value: '10 mg × 2 (7 j) → 5 mg × 2',
          severity: crcl < 30 ? 'high' : 'low',
          headline: 'Apixaban : 10 mg × 2/j pendant 7 jours, puis 5 mg × 2/j',
          interpretation:
            crcl < 30
              ? 'Prudence marquée si ClCr 15–29 mL/min (accumulation possible, réévaluation précoce / avis spécialisé ; alternative HBPM adaptée ou HNF).'
              : 'Ne pas réduire à 2,5 mg × 2/j en phase aiguë de MTEV (les critères 2/3 de la FA ne s’appliquent pas ici).',
          secondaryValues: baseSecondary,
          limits: ['Contre-indiqué si ClCr < 15 mL/min ou insuffisance hépatique sévère avec coagulopathie.'],
          formulaText: 'Apixaban MTEV aigu : 10 mg × 2/j (J1–J7) puis 5 mg × 2/j.',
          suggestedToolIds: ['calc-cockcroft'],
        };
      }

      // FA non valvulaire
      if (crcl < 30) {
        return {
          status: 'ok',
          value: '2,5 mg × 2/j',
          severity: 'moderate',
          headline: 'Apixaban 2,5 mg × 2/j (FA avec ClCr 15–29 mL/min)',
          interpretation:
            'Réduction systématique à 2,5 mg matin et soir lorsque la clairance Cockcroft-Gault est comprise entre 15 et 29 mL/min (avec prudence).',
          secondaryValues: baseSecondary,
          limits: ['Surveiller la créatinine au moins tous les 1–2 mois et à chaque épisode aigu.'],
          formulaText: 'Apixaban FA : ClCr 15–29 mL/min → 2,5 mg × 2/j.',
          suggestedToolIds: ['calc-cockcroft', 'calc-cha2ds2-va'],
        };
      }

      const missingCriteria: string[] = [];
      let criteriaCount = 0;
      if (age === undefined) missingCriteria.push('âge');
      else if (age >= 80) criteriaCount += 1;

      if (weight === undefined) missingCriteria.push('poids');
      else if (weight <= 60) criteriaCount += 1;

      if (creat === undefined) missingCriteria.push('créatinine');
      else if (creat >= 133) criteriaCount += 1;

      const reduced = criteriaCount >= 2;
      const missingNote =
        missingCriteria.length > 0
          ? ` Attention : critère(s) non renseigné(s) (${missingCriteria.join(', ')}) — vérifier avant de valider 5 mg × 2/j.`
          : '';

      return {
        status: 'ok',
        value: reduced ? '2,5 mg × 2/j' : '5 mg × 2/j',
        severity: reduced ? 'moderate' : missingCriteria.length > 0 ? 'info' : 'low',
        headline: reduced
          ? `Apixaban réduit : 2,5 mg × 2/j (${criteriaCount}/3 critères)`
          : `Apixaban standard : 5 mg × 2/j (${criteriaCount}/3 critères renseignés)`,
        interpretation: reduced
          ? 'Au moins 2 critères parmi âge ≥ 80 ans, poids ≤ 60 kg, créatinine ≥ 133 µmol/L : réduction à 2,5 mg matin et soir.'
          : `Moins de 2 critères de réduction (âge ≥ 80 ans, poids ≤ 60 kg, créat ≥ 133 µmol/L) → ne PAS sous-doser à 2,5 mg !${missingNote}`,
        secondaryValues: [
          ...baseSecondary,
          { label: 'Critères réduction FA', value: `${criteriaCount} / 3` },
        ],
        limits: ['Un seul critère ne suffit pas à réduire la dose (sauf ClCr 15–29 mL/min).'],
        formulaText: 'Apixaban FA : 2,5 mg × 2/j si ClCr 15–29 OU ≥ 2 critères (âge ≥ 80, poids ≤ 60, créat ≥ 133 µmol/L).',
        suggestedToolIds: ['calc-cockcroft', 'calc-cha2ds2-va'],
      };
    }

    if (drug === 'rivaroxaban') {
      if (indication === 'mtev-entretien') {
        return {
          status: 'ok',
          value: '10 mg × 1/j',
          severity: 'low',
          headline: 'Rivaroxaban 10 mg × 1/j (entretien MTEV > 6 mois)',
          interpretation:
            'Posologie standard de prévention des récidives au long cours après ≥ 6 mois de traitement curatif (discuter 20 mg/j si très haut risque thrombotique).',
          secondaryValues: baseSecondary,
          limits: ['Prudence si ClCr 15–29 mL/min.'],
          formulaText: 'Rivaroxaban MTEV entretien : 10 mg/j (ou 20 mg/j si très haut risque).',
          suggestedToolIds: ['calc-cockcroft'],
        };
      }

      if (indication === 'mtev-aigu') {
        const moderateRenal = crcl < 50;
        return {
          status: 'ok',
          value: moderateRenal ? '15 mg × 2 → 15 ou 20 mg/j' : '15 mg × 2 (21 j) → 20 mg/j',
          severity: moderateRenal ? 'moderate' : 'low',
          headline: moderateRenal
            ? 'Rivaroxaban MTEV aigu (ClCr 15–49) : 15 mg × 2/j (21 j), puis 15 ou 20 mg/j'
            : 'Rivaroxaban MTEV aigu : 15 mg × 2/j (21 j), puis 20 mg × 1/j (au repas)',
          interpretation: moderateRenal
            ? 'Après les 21 jours d’attaque, réduire à 15 mg/j uniquement si le risque hémorragique dépasse le risque de récidive MTEV (recommandation RCP).'
            : 'À prendre impérativement AU COURS D’UN REPAS pour les dosages 15 mg et 20 mg (biodisponibilité).',
          secondaryValues: baseSecondary,
          limits: ['Prudence marquée si ClCr 15–29 mL/min.'],
          formulaText: 'Rivaroxaban MTEV aigu : 15 mg × 2/j (J1–J21) puis 20 mg/j (15 mg/j si ClCr 15–49 et haut risque hémorragique).',
          suggestedToolIds: ['calc-cockcroft'],
        };
      }

      // FA
      const reduced = crcl < 50;
      return {
        status: 'ok',
        value: reduced ? '15 mg × 1/j' : '20 mg × 1/j',
        severity: reduced ? (crcl < 30 ? 'high' : 'moderate') : 'low',
        headline: reduced
          ? `Rivaroxaban réduit : 15 mg × 1/j au repas (ClCr ${formatClinicalNumber(crcl, 0)} mL/min)`
          : 'Rivaroxaban standard : 20 mg × 1/j au repas',
        interpretation: reduced
          ? 'ClCr 15–49 mL/min : réduction obligatoire à 15 mg/j au cours d’un repas. Prudence renforcée si 15–29 mL/min.'
          : 'ClCr ≥ 50 mL/min : dose pleine 20 mg/j au cours d’un repas (meilleure absorption).',
        secondaryValues: baseSecondary,
        limits: ['À éviter si ClCr < 15 mL/min ou insuffisance hépatique Child-Pugh B/C avec coagulopathie.'],
        formulaText: 'Rivaroxaban FA : 20 mg/j si ClCr ≥ 50 ; 15 mg/j si ClCr 15–49 mL/min.',
        suggestedToolIds: ['calc-cockcroft', 'calc-cha2ds2-va'],
      };
    }

    if (drug === 'dabigatran') {
      const reducedReason: string[] = [];
      if (age !== undefined && age >= 80) reducedReason.push('âge ≥ 80 ans');
      if (pgpInhibitor) reducedReason.push('inhibiteur P-gp (vérapamil)');
      const borderRenal = crcl >= 30 && crcl < 50;
      if (borderRenal) reducedReason.push('ClCr 30–49 mL/min');

      const use110 = (age !== undefined && age >= 80) || pgpInhibitor || borderRenal;
      return {
        status: 'ok',
        value: use110 ? '110 mg × 2/j' : '150 mg × 2/j',
        severity: use110 ? 'moderate' : 'low',
        headline: use110
          ? `Dabigatran réduit : 110 mg × 2/j (${reducedReason.join(', ')})`
          : 'Dabigatran standard : 150 mg × 2/j',
        interpretation:
          indication === 'fa'
            ? use110
              ? '110 mg matin et soir recommandé si âge ≥ 80 ans ou vérapamil concomitant, et discuté/privilégié si ClCr 30–49 mL/min ou haut risque hémorragique (HAS-BLED).'
              : 'Dose standard 150 mg matin et soir (en l’absence d’âge ≥ 80 ans, vérapamil ou ClCr < 50 mL/min).'
            : 'MTEV : débuter uniquement APRÈS ≥ 5 jours d’anticoagulation parentérale (HBPM/HNF).',
        secondaryValues: baseSecondary,
        limits: [
          'Ne jamais ouvrir les gélules (risque de surdosage majeur).',
          'Dronédarone : contre-indiquée avec dabigatran. Réversion spécifique disponible : idarucizumab (Praxbind).',
        ],
        formulaText: 'Dabigatran : CI < 30 mL/min · 110 mg × 2/j si âge ≥ 80, vérapamil ou ClCr 30–49 + risque hémorragique.',
        suggestedToolIds: ['calc-cockcroft', 'calc-cha2ds2-va'],
      };
    }

    // Edoxaban
    const edoxReasons: string[] = [];
    if (crcl < 50) edoxReasons.push('ClCr 15–49 mL/min');
    if (weight !== undefined && weight <= 60) edoxReasons.push('poids ≤ 60 kg');
    if (pgpInhibitor) edoxReasons.push('inhibiteur fort P-gp');
    const use30 = edoxReasons.length > 0;
    const highCrclAlert = indication === 'fa' && crcl > 95;

    return {
      status: 'ok',
      value: use30 ? '30 mg × 1/j' : '60 mg × 1/j',
      severity: highCrclAlert ? 'high' : use30 ? 'moderate' : 'low',
      headline: highCrclAlert
        ? 'Alerte Édoxaban : ClCr > 95 mL/min (efficacité réduite en FA !)'
        : use30
          ? `Édoxaban réduit : 30 mg × 1/j (${edoxReasons.join(', ')})`
          : 'Édoxaban standard : 60 mg × 1/j',
      interpretation: highCrclAlert
        ? 'Dans la FA avec ClCr > 95 mL/min, l’édoxaban présente une tendance à une moindre efficacité anti-ischémique (élimination accélérée) : privilégier un autre AOD.'
        : indication === 'mtev-aigu'
          ? 'MTEV : initier uniquement APRÈS ≥ 5 jours d’anticoagulation parentérale (HBPM/HNF).'
          : use30
            ? 'Un seul critère parmi ClCr 15–49 mL/min, poids ≤ 60 kg ou inhibiteur fort P-gp suffit à réduire à 30 mg/j.'
            : 'Dose pleine 60 mg/j en une prise quotidienne.',
      secondaryValues: baseSecondary,
      limits: ['Vérifier le poids et les interactions P-gp (dronédarone, ciclosporine, érythromycine, kétoconazole).'],
      formulaText: 'Édoxaban : 30 mg/j si ClCr 15–49, poids ≤ 60 kg ou inhibiteur fort P-gp ; sinon 60 mg/j.',
      suggestedToolIds: ['calc-cockcroft', 'calc-cha2ds2-va'],
    };
  },
};

export const CALC_ANTIDIABETICS_RENAL: CalculatorBrick = {
  id: 'calc-antidiabetics-renal',
  type: 'calculator',
  module: 'scores',
  category: 'decision',
  toolKind: 'calcul',
  callableInline: true,
  title: 'Vérificateur d’antidiabétiques & fonction rénale',
  shortTitle: 'Vérifier antidiabétiques',
  subtitle:
    'Cochez les traitements du patient (Metformine, Dapagliflozine, Insuline…) + DFG ou créatininémie : que maintenir, réduire ou suspendre ? (KDIGO 2022)',
  keywords: [
    'antidiabetique',
    'antidiabetiques',
    'diabete',
    'metformine',
    'isglt2',
    'gliflozine',
    'empagliflozine',
    'dapagliflozine',
    'glp1',
    'semaglutide',
    'liraglutide',
    'idpp4',
    'sitagliptine',
    'linagliptine',
    'sulfamide',
    'gliclazide',
    'glinide',
    'repaglinide',
    'insuline',
    'dfg',
    'rein',
    'acidocetose euglycemique',
    'kdigo',
  ],
  specialties: ['endocrino', 'nephro'],
  contexts: ['urgences', 'ambulatoire', 'rea-bloc'],
  population: 'adult',
  isDemoPhase0: true,
  sources: [
    {
      title: 'KDIGO 2022 Clinical Practice Guideline for Diabetes Management in Chronic Kidney Disease',
      organizationOrJournal: 'Kidney International (KDIGO)',
      publicationYear: 2022,
      evidenceType: 'recommandation',
    },
    {
      title: 'Standards of Care in Diabetes — 2024',
      organizationOrJournal: 'Diabetes Care (ADA)',
      publicationYear: 2024,
      evidenceType: 'recommandation',
    },
  ],
  lastVerifiedAt: '2026-12-29',
  fields: [
    {
      kind: 'number',
      id: 'egfr',
      label: 'DFG estimé (CKD-EPI)',
      helper: 'Saisir directement le DFG OU laisser vide et renseigner créatininémie + âge + sexe ci-dessous (hors IRA évolutive !)',
      canonicalUnit: 'mL/min',
      selectableUnits: ['mL/min'],
      min: 5,
      max: 180,
      step: 1,
      placeholder: 'ex. 38 (ou laisser vide)',
      required: false,
      helperToolId: 'calc-ckd-epi',
      helperToolLabel: 'Calculer CKD-EPI',
    },
    {
      kind: 'number',
      id: 'creat',
      label: 'Créatininémie (si DFG non saisi)',
      canonicalUnit: 'umol/L',
      selectableUnits: ['umol/L', 'mg/L', 'mg/dL'],
      analyteContext: 'creatinine',
      min: 20,
      max: 1500,
      step: 1,
      placeholder: 'ex. 145',
      required: false,
    },
    {
      kind: 'number',
      id: 'age',
      label: 'Âge (si calcul DFG par créatinine)',
      canonicalUnit: 'ans',
      selectableUnits: ['ans'],
      min: 18,
      max: 120,
      step: 1,
      placeholder: 'ex. 68',
      required: false,
    },
    {
      kind: 'select',
      id: 'sex',
      label: 'Sexe (si calcul DFG par créatinine)',
      defaultValue: 'male',
      options: [
        { value: 'male', label: 'Homme' },
        { value: 'female', label: 'Femme' },
      ],
    },
    {
      kind: 'boolean',
      id: 'acuteContext',
      label: 'Contexte aigu à risque (« Sick-Day Rules »)',
      helper: 'Sepsis, choc, hypoxie, vomissements/déshydratation, IRA évolutive, jeûne/chirurgie ou injection iodée',
      defaultValue: false,
    },
    { kind: 'boolean', id: 'hasMetformine', label: 'Metformine (biguanide)', defaultValue: false },
    { kind: 'boolean', id: 'hasSglt2', label: 'iSGLT2 — Dapagliflozine / Empagliflozine', defaultValue: false },
    { kind: 'boolean', id: 'hasGlp1', label: 'Analogue GLP-1 — Sémaglutide / Liraglutide / Dulaglutide', defaultValue: false },
    { kind: 'boolean', id: 'hasSitagliptine', label: 'iDPP-4 — Sitagliptine / Vildagliptine', defaultValue: false },
    { kind: 'boolean', id: 'hasLinagliptine', label: 'iDPP-4 — Linagliptine', defaultValue: false },
    { kind: 'boolean', id: 'hasSulfamides', label: 'Sulfamides — Gliclazide / Glimépiride / Glibenclamide', defaultValue: false },
    { kind: 'boolean', id: 'hasRepaglinide', label: 'Glinide — Répaglinide', defaultValue: false },
    { kind: 'boolean', id: 'hasInsulin', label: 'Insuline (basale et/ou rapide / corrections)', defaultValue: false },
  ],
  compute: (values) => {
    const egfrRaw = typeof values.egfr === 'number' ? values.egfr : undefined;
    const creat = typeof values.creat === 'number' ? values.creat : undefined;
    const age = typeof values.age === 'number' ? values.age : undefined;
    const sex = String(values.sex ?? 'male');
    const acute = Boolean(values.acuteContext);

    let egfr = egfrRaw;
    let egfrSource = 'saisi';
    if (egfr === undefined) {
      if (creat !== undefined && age !== undefined && creat > 0) {
        const scrMgDl = creat / 88.4;
        const isFemale = sex === 'female';
        const kappa = isFemale ? 0.7 : 0.9;
        const alpha = isFemale ? -0.241 : -0.302;
        const ratio = scrMgDl / kappa;
        egfr =
          142 *
          Math.pow(Math.min(ratio, 1), alpha) *
          Math.pow(Math.max(ratio, 1), -1.2) *
          Math.pow(0.9938, age) *
          (isFemale ? 1.012 : 1);
        egfrSource = 'CKD-EPI 2021';
      } else {
        return {
          status: 'incomplete',
          missingLabels: ['DFG estimé (OU créatininémie + âge)'],
        };
      }
    }

    const verdicts: Array<{ label: string; status: string; sev: 'low' | 'moderate' | 'critical'; note: string }> = [];

    if (values.hasMetformine) {
      if (acute || egfr < 30) {
        verdicts.push({
          label: 'Metformine',
          status: acute ? 'SUSPENDRE (aigu)' : 'ARRÊTER (CI < 30)',
          sev: 'critical',
          note: 'Risque d’acidose lactique · EI : digestifs, carence B12.',
        });
      } else if (egfr < 45) {
        verdicts.push({
          label: 'Metformine',
          status: 'RÉDUIRE (max 1 000 mg/j)',
          sev: 'moderate',
          note: 'Ne pas initier entre 30–44 · EI : digestifs, carence B12.',
        });
      } else {
        verdicts.push({
          label: 'Metformine',
          status: egfr < 60 ? 'MAINTENIR (max 2 000 mg/j)' : 'MAINTENIR (dose pleine)',
          sev: 'low',
          note: 'EI : digestifs, carence B12 (surveiller annuellement).',
        });
      }
    }

    if (values.hasSglt2) {
      if (acute) {
        verdicts.push({
          label: 'iSGLT2 (Dapa/Empa)',
          status: 'SUSPENDRE (ACD euglycémique)',
          sev: 'critical',
          note: 'Arrêt J−3 avant chirurgie · doser cétonémie si malaise même glycémie normale !',
        });
      } else if (egfr < 20) {
        verdicts.push({
          label: 'iSGLT2 (Dapa/Empa)',
          status: 'NE PAS INITIER (< 20)',
          sev: 'moderate',
          note: 'Poursuite possible jusqu’à dialyse si déjà toléré · EI : mycoses, hypovolémie.',
        });
      } else {
        verdicts.push({
          label: 'iSGLT2 (Dapa/Empa)',
          status: 'MAINTENIR (néphroprotecteur)',
          sev: 'low',
          note: 'Baisse initiale −10–20 % DFG attendue · EI : mycoses, hypovolémie, rare Fournier.',
        });
      }
    }

    if (values.hasGlp1) {
      if (acute) {
        verdicts.push({
          label: 'GLP-1 (Séma/Lira/Dula)',
          status: 'PRUDENCE / SUSPENDRE',
          sev: 'moderate',
          note: 'Vidange gastrique ralentie (risque inhalation anesthésie) + déshydratation si vomissements.',
        });
      } else if (egfr < 15) {
        verdicts.push({
          label: 'GLP-1 (Séma/Lira/Dula)',
          status: 'AVIS SPÉCIALISÉ (< 15)',
          sev: 'moderate',
          note: 'Données limitées · EI : digestifs, lithiase biliaire.',
        });
      } else {
        verdicts.push({
          label: 'GLP-1 (Séma/Lira/Dula)',
          status: 'MAINTENIR',
          sev: 'low',
          note: 'Éviter exénatide/lixisénatide si < 30 · EI : digestifs, lithiase biliaire.',
        });
      }
    }

    if (values.hasSitagliptine) {
      const dose = egfr >= 45 ? '100 mg/j' : egfr >= 30 ? '50 mg/j' : '25 mg/j';
      const vilda = egfr >= 50 ? '50×2/j' : '50×1/j';
      verdicts.push({
        label: 'Sitagliptine / Vilda',
        status: egfr >= 45 ? `MAINTENIR (${dose})` : `ADAPTER (${dose})`,
        sev: egfr >= 45 ? 'low' : 'moderate',
        note: `Vildagliptine : ${vilda} · EI : bonne tolérance, rares pancréatites/pemphigoïde.`,
      });
    }

    if (values.hasLinagliptine) {
      verdicts.push({
        label: 'Linagliptine',
        status: 'MAINTENIR (5 mg/j)',
        sev: 'low',
        note: 'Aucune adaptation rénale quel que soit le DFG (élimination biliaire).',
      });
    }

    if (values.hasSulfamides) {
      if (acute || egfr < 30) {
        verdicts.push({
          label: 'Sulfamides',
          status: acute ? 'SUSPENDRE (jeûne/aigu)' : 'ARRÊTER (CI < 30)',
          sev: 'critical',
          note: 'Risque majeur d’hypoglycémies sévères et prolongées !',
        });
      } else if (egfr < 60) {
        verdicts.push({
          label: 'Sulfamides',
          status: 'RÉDUIRE / ÉVITER glibenclamide',
          sev: 'moderate',
          note: 'Préférer alternative sans risque d’hypoglycémie.',
        });
      } else {
        verdicts.push({
          label: 'Sulfamides',
          status: 'MAINTENIR (prudence hypo)',
          sev: 'low',
          note: 'EI : hypoglycémies, prise de poids.',
        });
      }
    }

    if (values.hasRepaglinide) {
      verdicts.push({
        label: 'Répaglinide',
        status: acute ? 'SUSPENDRE si jeûne' : 'MAINTENIR (faible dose)',
        sev: acute ? 'moderate' : 'low',
        note: 'Élimination hépatique (utilisable < 30) · EI : hypoglycémies.',
      });
    }

    if (values.hasInsulin) {
      verdicts.push({
        label: 'Insuline',
        status: egfr < 45 ? 'MAINTENIR (−25 à −50 %)' : 'MAINTENIR (titrer)',
        sev: egfr < 45 ? 'moderate' : 'low',
        note:
          egfr < 45
            ? 'Baisse de clairance rénale de l’insuline → risque accru d’hypoglycémie ! Surveiller K⁺ si IV.'
            : 'Utilisable à tout DFG · surveiller glycémies et K⁺ si IV.',
      });
    }

    if (verdicts.length === 0) {
      return {
        status: 'incomplete',
        missingLabels: ['Cochez au moins un médicament du patient'],
      };
    }

    const stopCount = verdicts.filter((v) => v.sev === 'critical').length;
    const adaptCount = verdicts.filter((v) => v.sev === 'moderate').length;
    const overallSev =
      stopCount > 0 ? 'critical' : adaptCount > 0 ? 'moderate' : 'low';
    const headlineValue =
      stopCount > 0
        ? `${stopCount} à suspendre / ${verdicts.length}`
        : adaptCount > 0
          ? `${adaptCount} à adapter / ${verdicts.length}`
          : `Maintenir (${verdicts.length}/${verdicts.length})`;

    return {
      status: 'ok',
      value: headlineValue,
      severity: overallSev,
      headline:
        stopCount > 0
          ? `Action immédiate : ${stopCount} médicament(s) à suspendre ou arrêter`
          : adaptCount > 0
            ? `${adaptCount} médicament(s) à adapter selon DFG (${formatClinicalNumber(egfr, 0)} mL/min)`
            : `Tous les traitements cochés peuvent être maintenus (DFG ${formatClinicalNumber(egfr, 0)} mL/min)`,
      interpretation: verdicts
        .map((v) => `${v.label} → ${v.status}`)
        .join(' · '),
      secondaryValues: [
        { label: `DFG utilisé (${egfrSource})`, value: `${formatClinicalNumber(egfr, 0)} mL/min` },
        ...verdicts.map((v) => ({ label: v.label, value: v.status })),
      ],
      limits: [
        'Valable hors insuffisance rénale aiguë (IRA) évolutive où la créatinine sous-estime la chute réelle du DFG.',
        ...verdicts.map((v) => `${v.label} : ${v.note}`),
      ],
      formulaText:
        egfrSource === 'CKD-EPI 2021'
          ? 'DFG estimé automatiquement via CKD-EPI 2021 (sans facteur ethnique) + règles KDIGO 2022.'
          : 'Règles d’adaptation KDIGO 2022 / ADA 2024 à partir du DFG saisi.',
      suggestedToolIds: ['calc-ckd-epi'],
    };
  },
};

interface TroponinCutoffs {
  name: string;
  veryLow: number;
  high: number;
  low1h: number;
  deltaOut1h: number;
  deltaIn1h: number;
  low2h: number;
  deltaOut2h: number;
  deltaIn2h: number;
}

const DEFAULT_TROPONIN_ASSAY: TroponinCutoffs = {
  name: 'Roche Elecsys (hs-cTnT)',
  veryLow: 5,
  high: 52,
  low1h: 12,
  deltaOut1h: 3,
  deltaIn1h: 5,
  low2h: 14,
  deltaOut2h: 4,
  deltaIn2h: 10,
};

const TROPONIN_ASSAYS: Record<string, TroponinCutoffs> = {
  'roche-t': DEFAULT_TROPONIN_ASSAY,
  'abbott-i': {
    name: 'Abbott Architect (hs-cTnI)',
    veryLow: 4,
    high: 64,
    low1h: 5,
    deltaOut1h: 2,
    deltaIn1h: 6,
    low2h: 6,
    deltaOut2h: 2,
    deltaIn2h: 15,
  },
  'siemens-i': {
    name: 'Siemens Atellica / Centaur (hs-cTnI)',
    veryLow: 3,
    high: 120,
    low1h: 6,
    deltaOut1h: 3,
    deltaIn1h: 12,
    low2h: 8,
    deltaOut2h: 7,
    deltaIn2h: 20,
  },
};

export const CALC_TROPONIN_ESC: CalculatorBrick = {
  id: 'calc-troponin-esc',
  type: 'calculator',
  module: 'scores',
  category: 'decision',
  toolKind: 'calcul',
  callableInline: true,
  title: 'Troponine hs — Algorithme ESC 2023 (H0/H1/H2/H3)',
  shortTitle: 'Troponine ESC 2023',
  subtitle:
    'Délai de douleur (< 3 h vs ≥ 3 h), delta H0/H1/H2/H3 par automate (Roche, Abbott, Siemens) et conclusion STEMI / NSTEMI',
  keywords: [
    'troponine',
    'tropo',
    'hs-ctn',
    'esc 2023',
    'delta',
    'h0',
    'h1',
    'h2',
    'h3',
    'stemi',
    'nstemi',
    'omi',
    'sca',
    'douleur thoracique',
    'elecsys',
    'architect',
    'atellica',
  ],
  specialties: ['cardio', 'rea-anesth'],
  contexts: ['urgences', 'rea-bloc'],
  population: 'adult',
  isDemoPhase0: true,
  sources: [
    {
      title: '2023 ESC Guidelines for the management of acute coronary syndromes (Supplementary Table S4)',
      organizationOrJournal: 'European Heart Journal (ESC)',
      publicationYear: 2023,
      evidenceType: 'recommandation',
    },
  ],
  lastVerifiedAt: '2026-12-29',
  fields: [
    {
      kind: 'boolean',
      id: 'ecgStemi',
      label: 'Sus-décalage ST (STEMI) ou équivalent OMI évident à l’ECG ?',
      helper: 'Wellens, de Winter, Sgarbossa modifié… Priorité ABSOLUE sur la troponine !',
      defaultValue: false,
    },
    {
      kind: 'select',
      id: 'assay',
      label: 'Automate / Dosage (hs-cTn)',
      defaultValue: 'roche-t',
      options: [
        { value: 'roche-t', label: 'Roche Elecsys — hs-cTnT', helper: 'Rule-out < 5 · Rule-in ≥ 52 ng/L' },
        { value: 'abbott-i', label: 'Abbott Architect — hs-cTnI', helper: 'Rule-out < 4 · Rule-in ≥ 64 ng/L' },
        { value: 'siemens-i', label: 'Siemens Atellica / Centaur — hs-cTnI', helper: 'Rule-out < 3 · Rule-in ≥ 120 ng/L' },
      ],
    },
    {
      kind: 'select',
      id: 'onsetHours',
      label: 'Délai depuis le début de la douleur',
      defaultValue: 'ge3',
      options: [
        { value: 'lt3', label: 'Douleur récente (< 3 h)', helper: 'Un dosage unique H0 très bas NE permet PAS le rule-out' },
        { value: 'ge3', label: 'Douleur ≥ 3 h', helper: 'Permet le rule-out direct à H0 si < seuil très bas' },
      ],
    },
    {
      kind: 'select',
      id: 'protocol',
      label: 'Protocole de contrôle',
      defaultValue: '0h1h',
      options: [
        { value: '0h1h', label: 'ESC 0h / 1h (recommandé)' },
        { value: '0h2h', label: 'ESC 0h / 2h (alternative)' },
        { value: '0h3h', label: 'Contrôle tardif H3 (zone d’observation)' },
      ],
    },
    {
      kind: 'number',
      id: 't0',
      label: 'Troponine hs à H0',
      canonicalUnit: 'ng/L',
      selectableUnits: ['ng/L', 'pg/mL'],
      min: 0,
      max: 100000,
      step: 0.5,
      placeholder: 'ex. 11',
      required: true,
    },
    {
      kind: 'number',
      id: 'tFollow',
      label: 'Troponine hs de contrôle (H1, H2 ou H3)',
      helper: 'Laisser vide si seul H0 est disponible',
      canonicalUnit: 'ng/L',
      selectableUnits: ['ng/L', 'pg/mL'],
      min: 0,
      max: 100000,
      step: 0.5,
      placeholder: 'ex. 18',
      required: false,
    },
  ],
  compute: (values) => {
    const ecgStemi = Boolean(values.ecgStemi);
    const assayKey = String(values.assay ?? 'roche-t');
    const assay: TroponinCutoffs = TROPONIN_ASSAYS[assayKey] ?? DEFAULT_TROPONIN_ASSAY;
    const onsetHours = String(values.onsetHours ?? 'ge3');
    const protocol = String(values.protocol ?? '0h1h');
    const t0 = typeof values.t0 === 'number' ? values.t0 : undefined;
    const tFollow = typeof values.tFollow === 'number' ? values.tFollow : undefined;

    if (ecgStemi) {
      return {
        status: 'ok',
        value: 'STEMI / OMI (ECG)',
        severity: 'critical',
        headline: 'STEMI ou équivalent OMI à l’ECG — Coronarographie immédiate !',
        interpretation:
          'NE JAMAIS attendre la troponine ni son delta pour déclencher la revascularisation en urgence devant un sus-décalage ST ou un équivalent OMI.',
        secondaryValues: [{ label: 'Automate', value: assay.name }],
        limits: ['Toujours écarter une dissection aortique avant double antiagrégation.'],
        formulaText: 'ESC ACS 2023 : diagnostic STEMI/OMI purement clinique + ECG (priorité absolue).',
        suggestedToolIds: ['calc-hnf', 'calc-hbpm'],
      };
    }

    if (t0 === undefined) {
      return {
        status: 'incomplete',
        missingLabels: ['Troponine hs à H0 (ng/L)'],
      };
    }

    const baseSec = [
      { label: 'Automate', value: assay.name },
      { label: 'H0', value: `${formatClinicalNumber(t0, 1)} ng/L` },
      { label: 'Début douleur', value: onsetHours === 'lt3' ? '< 3 h' : '≥ 3 h' },
    ];

    if (t0 >= assay.high && tFollow === undefined) {
      return {
        status: 'ok',
        value: 'Rule-in (H0)',
        severity: 'critical',
        headline: `Rule-in dès H0 (≥ ${assay.high} ng/L) — NSTEMI / lésion myocardique aiguë probable`,
        interpretation:
          'Probabilité élevée de lésion myocardique aiguë (NSTEMI Type 1 vs Type 2, myocardite, EP, choc, sepsis). Confronter immédiatement à la clinique, à l’ECG répété et à l’ETT.',
        secondaryValues: baseSec,
        limits: ['En cas de doute (ex. IRC chronique élevée en plateau), documenter la cinétique.'],
        formulaText: `${assay.name} : H0 ≥ ${assay.high} ng/L → Rule-in.`,
        suggestedToolIds: ['calc-hnf', 'calc-hbpm'],
      };
    }

    if (tFollow === undefined) {
      if (t0 < assay.veryLow && onsetHours === 'ge3') {
        return {
          status: 'ok',
          value: 'Rule-out (H0)',
          severity: 'low',
          headline: `Rule-out direct dès H0 (< ${assay.veryLow} ng/L et douleur ≥ 3 h)`,
          interpretation:
            'NSTEMI très peu probable (VPN > 99 %) si ECG non ischémique et clinique compatible. Rechercher les diagnostics différentiels graves (EP, dissection, péricardite…).',
          secondaryValues: baseSec,
          limits: ['Ne dispense pas d’éliminer un angor instable clinique ou une cause non coronarienne.'],
          formulaText: `${assay.name} : H0 < ${assay.veryLow} ng/L ET douleur ≥ 3 h → Rule-out direct.`,
        };
      }
      if (t0 < assay.veryLow && onsetHours === 'lt3') {
        return {
          status: 'ok',
          value: 'Contrôle H1/H2',
          severity: 'moderate',
          headline: `Douleur < 3 h : dosage H0 bas non conclusif — refaire ${protocol === '0h2h' ? 'H2' : 'H1'}`,
          interpretation:
            'Une troponine hs très basse prélevée trop tôt (< 3 h après le début de la douleur) n’exclut PAS un NSTEMI en cours de constitution.',
          secondaryValues: baseSec,
          limits: ['Répéter l’ECG en cas de douleur persistante ou récidivante.'],
          formulaText: 'ESC 2023 : le rule-out direct à H0 exige une douleur évoluant depuis ≥ 3 h.',
        };
      }
      return {
        status: 'ok',
        value: 'Contrôle H1/H2',
        severity: 'moderate',
        headline: `Saisir le contrôle ${protocol === '0h2h' ? 'H2' : protocol === '0h3h' ? 'H3' : 'H1'} pour conclure`,
        interpretation: `H0 intermédiaire (${formatClinicalNumber(t0, 1)} ng/L) : impossible de trancher sans le delta cinétique.`,
        secondaryValues: baseSec,
        limits: ['Un seul dosage intermédiaire ne distingue pas un plateau chronique d’une cinétique ascendante.'],
        formulaText: `${assay.name} : H0 entre ${assay.veryLow} et ${assay.high} ng/L → contrôle sériel indispensable.`,
      };
    }

    const deltaAbs = Math.abs(tFollow - t0);
    const pctChange = t0 > 0 ? (deltaAbs / t0) * 100 : tFollow > 0 ? 100 : 0;
    const is1h = protocol === '0h1h';
    const is2h = protocol === '0h2h';
    const lowCut = is1h ? assay.low1h : assay.low2h;
    const deltaOut = is1h ? assay.deltaOut1h : assay.deltaOut2h;
    const deltaIn = is1h ? assay.deltaIn1h : assay.deltaIn2h;
    const labelFollow = protocol === '0h1h' ? 'H1' : protocol === '0h2h' ? 'H2' : 'H3';

    const fullSec = [
      ...baseSec,
      { label: labelFollow, value: `${formatClinicalNumber(tFollow, 1)} ng/L` },
      { label: 'Delta absolu (Δ)', value: `${formatClinicalNumber(deltaAbs, 1)} ng/L` },
      { label: 'Delta relatif', value: `${formatClinicalNumber(pctChange, 0)} %` },
    ];

    if (protocol === '0h3h') {
      const dynamicH3 =
        tFollow >= assay.high ||
        deltaAbs >= assay.deltaIn2h ||
        (pctChange >= 20 && Math.max(t0, tFollow) > 14);
      return {
        status: 'ok',
        value: dynamicH3 ? 'NSTEMI / Lésion aiguë' : 'Plateau / Moins probable',
        severity: dynamicH3 ? 'critical' : 'info',
        headline: dynamicH3
          ? 'Cinétique dynamique à H3 — NSTEMI / lésion myocardique aiguë probable'
          : 'Cinétique stable à H3 — plateau chronique probable (NSTEMI moins probable)',
        interpretation: dynamicH3
          ? 'Variation significative à H3 : intégrer au contexte clinique, à l’ECG et à l’ETT pour trancher entre SCA Type 1 (filière invasive), Type 2 ou cause non coronarienne (EP, myocardite, sepsis).'
          : 'Absence de cinétique franche à H3 : évoquer une élévation chronique (IRC, IC, HTA) ou une cause non ischémique. Avis cardiologique si forte probabilité clinique.',
        secondaryValues: fullSec,
        limits: ['Un plateau tardif (> 12–24 h après le début de la douleur) peut masquer un infarctus déjà constitué.'],
        formulaText: `${assay.name} (H3) : dynamique si H3 ≥ ${assay.high}, Δ ≥ ${assay.deltaIn2h} ng/L ou Δ% ≥ 20 %.`,
        suggestedToolIds: ['calc-hnf', 'calc-hbpm'],
      };
    }

    if (tFollow >= assay.high || deltaAbs >= deltaIn) {
      return {
        status: 'ok',
        value: 'Rule-in (NSTEMI ?)',
        severity: 'critical',
        headline: `Rule-in (${labelFollow}) — NSTEMI / lésion myocardique aiguë probable`,
        interpretation:
          'Critère de Rule-in atteint : ne pas conclure automatiquement à un SCA Type 1 sans croiser clinique, ECG répété et ETT (différencier Type 1 vs Type 2, myocardite, EP, dissection, choc).',
        secondaryValues: fullSec,
        limits: ['Si diagnostic de NSTEMI Type 1 confirmé : stratification invasive ESC 2023.'],
        formulaText: `${assay.name} (${protocol}) : ${labelFollow} ≥ ${assay.high} ng/L OU Δ ≥ ${deltaIn} ng/L → Rule-in.`,
        suggestedToolIds: ['calc-hnf', 'calc-hbpm'],
      };
    }

    if (t0 < lowCut && deltaAbs < deltaOut) {
      return {
        status: 'ok',
        value: 'Rule-out (exclu)',
        severity: 'low',
        headline: `Rule-out (${labelFollow}) — NSTEMI exclu (VPN > 99 %)`,
        interpretation:
          'Baseline basse et delta minime : lésion myocardique aiguë exclue avec très forte fiabilité. Explorer les autres causes de douleur thoracique avant sortie.',
        secondaryValues: fullSec,
        limits: [
          is2h ? 'Algorithme validé ESC 2023 0h/2h.' : 'Algorithme validé ESC 2023 0h/1h.',
          'Toujours vérifier la cohérence clinique (angor instable / douleur persistante).',
        ],
        formulaText: `${assay.name} (${protocol}) : H0 < ${lowCut} ng/L ET Δ < ${deltaOut} ng/L → Rule-out.`,
      };
    }

    return {
      status: 'ok',
      value: 'Zone Observe → H3',
      severity: 'high',
      headline: `Zone d’observation (${labelFollow}) — Contrôle H3 + ETT requis`,
      interpretation:
        'Ni Rule-out ni Rule-in : garder le patient monitoré, répéter l’ECG, prélever une troponine hs à H3 et réaliser une échocardiographie cardiaque (avis cardio selon probabilité clinique).',
      secondaryValues: fullSec,
      limits: ['Une part importante des patients en zone Observe relève d’une lésion myocardique non-Type 1 ou chronique.'],
      formulaText: `${assay.name} (${protocol}) : entre seuils Rule-out (< ${lowCut} et Δ < ${deltaOut}) et Rule-in (≥ ${assay.high} ou Δ ≥ ${deltaIn}).`,
    };
  },
};

export const PHARMA_CARDIO_CALCULATORS: CalculatorBrick[] = [
  CALC_AOD,
  CALC_ANTIDIABETICS_RENAL,
  CALC_TROPONIN_ESC,
];
