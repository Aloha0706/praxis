import type { CalculatorBrick } from '../../core/types/knowledge';

/**
 * Pack Urgences, Cardiologie & Réanimation (5 scores purs).
 * Contenus marqués `isDemoPhase0: true` jusqu'à validation clinique humaine finale.
 */

export const CALC_GENEVA_SIMPLIFIED: CalculatorBrick = {
  id: 'calc-geneva-simplified',
  type: 'calculator',
  module: 'scores',
  category: 'probabilite',
  callableInline: true,
  title: 'Score de Genève révisé simplifié (EP)',
  shortTitle: 'Genève simplifié',
  subtitle: 'Probabilité clinique pré-test 100 % objective d’embolie pulmonaire (Klok 2008 / ESC 2019)',
  keywords: ['geneve', 'geneva', 'ep', 'embolie pulmonaire', 'tvp', 'probabilite', 'klok', 'd-dimeres'],
  specialties: ['cardio', 'pneumo'],
  contexts: ['urgences', 'ambulatoire'],
  population: 'adult',
  isDemoPhase0: true,
  sources: [
    {
      title: 'Simplification of the revised Geneva score for assessing clinical probability of pulmonary embolism',
      organizationOrJournal: 'Archives of Internal Medicine (Klok FA et al.)',
      publicationYear: 2008,
      evidenceType: 'cohorte',
      pmidOrDoi: '18955643 / 10.1001/archinte.168.19.2131',
    },
    {
      title: '2019 ESC Guidelines for the diagnosis and management of acute pulmonary embolism',
      organizationOrJournal: 'European Heart Journal (ESC / ERS)',
      publicationYear: 2019,
      evidenceType: 'recommandation',
      pmidOrDoi: '10.1093/eurheartj/ehz405',
    },
  ],
  lastVerifiedAt: '2026-12-28',
  fields: [
    { kind: 'boolean', id: 'ageOver65', label: 'Âge > 65 ans', pointsBadge: '+1' },
    { kind: 'boolean', id: 'prevDvtPe', label: 'Antécédent objectif de TVP ou d’EP', pointsBadge: '+1' },
    { kind: 'boolean', id: 'surgeryOrFracture', label: 'Chirurgie (AG) ou fracture membre inf < 1 mois', pointsBadge: '+1' },
    { kind: 'boolean', id: 'malignancy', label: 'Cancer actif (ou guéri < 1 an)', pointsBadge: '+1' },
    { kind: 'boolean', id: 'unilateralPain', label: 'Douleur unilatérale d’un membre inférieur', pointsBadge: '+1' },
    { kind: 'boolean', id: 'hemoptysis', label: 'Hémoptysie', pointsBadge: '+1' },
    { kind: 'boolean', id: 'palpationPainEdema', label: 'Douleur à la palpation veineuse profonde ET œdème unilatéral', pointsBadge: '+1' },
    {
      kind: 'select',
      id: 'hr',
      label: 'Fréquence cardiaque',
      defaultValue: '<75',
      options: [
        { value: '<75', label: '< 75 /min', badge: '0' },
        { value: '75-94', label: '75 à 94 /min', badge: '+1' },
        { value: '>=95', label: '≥ 95 /min', badge: '+2' },
      ],
    },
  ],
  compute: (values) => {
    let score = 0;
    if (values.ageOver65) score += 1;
    if (values.prevDvtPe) score += 1;
    if (values.surgeryOrFracture) score += 1;
    if (values.malignancy) score += 1;
    if (values.unilateralPain) score += 1;
    if (values.hemoptysis) score += 1;
    if (values.palpationPainEdema) score += 1;
    if (values.hr === '75-94') score += 1;
    if (values.hr === '>=95') score += 2;

    const twoTier = score <= 2 ? 'EP peu probable (≤ 2)' : 'EP probable (≥ 3)';
    const threeTier =
      score <= 1 ? 'Faible (0–1)' : score <= 4 ? 'Intermédiaire (2–4)' : 'Élevée (≥ 5)';

    if (score <= 1) {
      return {
        status: 'ok',
        value: score,
        unit: 'pts',
        secondaryValues: [
          { label: 'Modèle 2 niveaux', value: twoTier },
          { label: 'Modèle 3 niveaux', value: threeTier },
        ],
        severity: 'low',
        headline: 'Probabilité faible (0–1 pt — EP peu probable)',
        interpretation:
          'Vérifier la règle PERC si patient à faible suspicion clinique ; sinon D-dimères haute sensibilité (seuil ajusté à l’âge après 50 ans).',
        limits: [
          '100 % objectif (pas d’item subjectif comme dans Wells), mais non validé en cas de choc ni pendant la grossesse.',
        ],
        formulaText:
          'Somme 0–9 pts. 2 niveaux : ≤ 2 peu probable, ≥ 3 probable. 3 niveaux : 0–1 faible, 2–4 intermédiaire, ≥ 5 élevée.',
        suggestedToolIds: ['calc-perc', 'calc-years-pe'],
      };
    }

    if (score <= 2) {
      return {
        status: 'ok',
        value: score,
        unit: 'pts',
        secondaryValues: [
          { label: 'Modèle 2 niveaux', value: twoTier },
          { label: 'Modèle 3 niveaux', value: threeTier },
        ],
        severity: 'moderate',
        headline: 'EP peu probable (2 niveaux) / Intermédiaire (3 niveaux)',
        interpretation:
          'Dosage des D-dimères haute sensibilité indiqué (seuil ajusté âge × 10 ng/mL après 50 ans). Si positifs → angioscanner thoracique.',
        limits: ['Ne pas attendre les D-dimères en cas d’instabilité hémodynamique.'],
        formulaText:
          'Somme 0–9 pts. 2 niveaux : ≤ 2 peu probable, ≥ 3 probable. 3 niveaux : 0–1 faible, 2–4 intermédiaire, ≥ 5 élevée.',
      };
    }

    return {
      status: 'ok',
      value: score,
      unit: 'pts',
      secondaryValues: [
        { label: 'Modèle 2 niveaux', value: twoTier },
        { label: 'Modèle 3 niveaux', value: threeTier },
      ],
      severity: score >= 5 ? 'critical' : 'high',
      headline:
        score >= 5
          ? 'Probabilité clinique élevée (≥ 5) — Imagerie directe'
          : 'EP probable (≥ 3) — Imagerie diagnostique directe',
      interpretation:
        'Les D-dimères ne permettent pas d’exclure l’EP : angioscanner thoracique direct (ou scintigraphie V/Q) et discussion d’anticoagulation probabiliste selon risque hémorragique.',
      limits: [
        'Si état de choc : ETT au lit du malade si angioscanner non réalisable immédiatement (ESC 2019).',
      ],
      formulaText:
        'Somme 0–9 pts. 2 niveaux : ≤ 2 peu probable, ≥ 3 probable. 3 niveaux : 0–1 faible, 2–4 intermédiaire, ≥ 5 élevée.',
    };
  },
};

export const CALC_PERC: CalculatorBrick = {
  id: 'calc-perc',
  type: 'calculator',
  module: 'scores',
  category: 'decision',
  callableInline: true,
  title: 'Règle PERC (Exclusion EP sans D-dimères)',
  shortTitle: 'PERC',
  subtitle: 'Exclut l’EP sans prise de sang SI probabilité pré-test faible (< 15 %) et 0/8 critère',
  keywords: ['perc', 'ep', 'embolie pulmonaire', 'exclusion', 'd-dimeres', 'proper', 'kline'],
  specialties: ['cardio', 'pneumo'],
  contexts: ['urgences', 'ambulatoire'],
  population: 'adult',
  isDemoPhase0: true,
  sources: [
    {
      title: 'Effect of the Pulmonary Embolism Rule-Out Criteria on Subsequent Thromboembolic Events (PROPER)',
      organizationOrJournal: 'JAMA (Freund Y et al.)',
      publicationYear: 2018,
      evidenceType: 'essai-randomise',
    },
  ],
  lastVerifiedAt: '2026-12-28',
  fields: [
    { kind: 'boolean', id: 'age50', label: 'Âge ≥ 50 ans', pointsBadge: '+1' },
    { kind: 'boolean', id: 'hr100', label: 'Fréquence cardiaque ≥ 100 /min', pointsBadge: '+1' },
    { kind: 'boolean', id: 'spo2', label: 'SpO₂ en air ambiant < 95 %', pointsBadge: '+1' },
    { kind: 'boolean', id: 'swelling', label: 'Œdème unilatéral d’un membre inférieur', pointsBadge: '+1' },
    { kind: 'boolean', id: 'hemoptysis', label: 'Hémoptysie', pointsBadge: '+1' },
    { kind: 'boolean', id: 'surgery', label: 'Chirurgie ou traumatisme récent (< 4 semaines)', pointsBadge: '+1' },
    { kind: 'boolean', id: 'prevVte', label: 'Antécédent de TVP ou d’EP', pointsBadge: '+1' },
    { kind: 'boolean', id: 'estrogen', label: 'Prise d’œstrogènes (contraception / THM)', pointsBadge: '+1' },
  ],
  compute: (values) => {
    const count = [
      values.age50,
      values.hr100,
      values.spo2,
      values.swelling,
      values.hemoptysis,
      values.surgery,
      values.prevVte,
      values.estrogen,
    ].filter(Boolean).length;

    if (count === 0) {
      return {
        status: 'ok',
        value: '0 / 8',
        severity: 'low',
        headline: 'PERC négatif — EP exclue sans D-dimères (si pré-test faible < 15 %)',
        interpretation:
          'Chez un patient jugé à probabilité clinique faible, aucun bilan complémentaire d’EP n’est nécessaire (essai PROPER, JAMA 2018).',
        limits: [
          'INTERDIT d’utiliser PERC si la probabilité clinique initiale est intermédiaire ou élevée (> 15 %) !',
          'Non validé chez la femme enceinte ni en cas de cancer actif évolutif.',
        ],
        formulaText: '8 critères binaires : PERC négatif uniquement si score = 0/8.',
      };
    }

    return {
      status: 'ok',
      value: `${count} / 8`,
      severity: 'high',
      headline: `PERC positif (${count} critère${count > 1 ? 's' : ''}) — NE PAS exclure sans bilan`,
      interpretation:
        'Appliquer un score de probabilité (Wells ou Genève simplifié) : si non élevé → D-dimères ; si élevé → angioscanner direct.',
      limits: [
        'Un PERC positif ne signifie pas une EP, seulement que la règle d’exclusion clinique ne s’applique plus.',
      ],
      formulaText: '≥ 1 critère présent = PERC positif → poursuite de la démarche diagnostique.',
      suggestedToolIds: ['calc-years-pe', 'calc-wells-pe', 'calc-geneva-simplified'],
    };
  },
};

export const CALC_CHA2DS2_VA: CalculatorBrick = {
  id: 'calc-cha2ds2-va',
  type: 'calculator',
  module: 'scores',
  category: 'decision',
  callableInline: true,
  title: 'Score CHA₂DS₂-VA (Fibrillation atriale — ESC 2024)',
  shortTitle: 'CHA₂DS₂-VA',
  subtitle: 'Stratification thrombo-embolique actualisée (catégorie sexe retirée selon ESC 2024)',
  keywords: ['cha2ds2', 'cha2ds2-va', 'chadsvasc', 'fa', 'fibrillation atriale', 'anticoagulation', 'esc 2024', 'avc'],
  specialties: ['cardio', 'neuro', 'general'],
  contexts: ['urgences', 'ambulatoire'],
  population: 'adult',
  isDemoPhase0: true,
  sources: [
    {
      title: '2024 ESC Guidelines for the management of atrial fibrillation',
      organizationOrJournal: 'European Heart Journal (ESC / EACTS)',
      publicationYear: 2024,
      evidenceType: 'recommandation',
      pmidOrDoi: '10.1093/eurheartj/ehae176',
    },
  ],
  lastVerifiedAt: '2026-12-28',
  fields: [
    {
      kind: 'select',
      id: 'ageBand',
      label: 'Âge du patient',
      defaultValue: '<65',
      options: [
        { value: '<65', label: '< 65 ans', badge: '0' },
        { value: '65-74', label: '65 à 74 ans', badge: '+1' },
        { value: '>=75', label: '≥ 75 ans', badge: '+2' },
      ],
    },
    { kind: 'boolean', id: 'chf', label: 'Insuffisance cardiaque / dysfonction VG (FEVG ≤ 40 %)', pointsBadge: '+1' },
    { kind: 'boolean', id: 'htn', label: 'Hypertension artérielle (ou traitée)', pointsBadge: '+1' },
    { kind: 'boolean', id: 'diabetes', label: 'Diabète', pointsBadge: '+1' },
    { kind: 'boolean', id: 'stroke', label: 'Antécédent d’AVC, AIT ou thrombo-embolie artérielle', pointsBadge: '+2' },
    { kind: 'boolean', id: 'vascular', label: 'Maladie vasculaire (IDM, AOMI, plaque aortique)', pointsBadge: '+1' },
  ],
  compute: (values) => {
    let score = 0;
    if (values.ageBand === '65-74') score += 1;
    if (values.ageBand === '>=75') score += 2;
    if (values.chf) score += 1;
    if (values.htn) score += 1;
    if (values.diabetes) score += 1;
    if (values.stroke) score += 2;
    if (values.vascular) score += 1;

    if (score === 0) {
      return {
        status: 'ok',
        value: score,
        unit: '/ 8 pts',
        severity: 'low',
        headline: 'Risque faible (0 pt) — Pas d’anticoagulation orale',
        interpretation:
          'ESC 2024 : pas d’indication d’anticoagulation au long cours en l’absence d’autre motif (réévaluer régulièrement les facteurs de risque).',
        limits: [
          'Ne s’applique pas aux situations particulières (RM modéré à sévère, prothèse mécanique, CMH : anticoagulation indépendante du score).',
        ],
        formulaText: 'ESC 2024 : C(1) + H(1) + A≥75(2) + D(1) + S2(2) + V(1) + A65–74(1). Max 8 pts.',
      };
    }

    if (score === 1) {
      return {
        status: 'ok',
        value: score,
        unit: '/ 8 pts',
        severity: 'moderate',
        headline: 'Risque intermédiaire (1 pt) — Anticoagulation à considérer (IIa)',
        interpretation:
          'ESC 2024 : discuter une anticoagulation orale (AOD en 1re intention hors contre-indication) en tenant compte du risque hémorragique et des préférences du patient.',
        limits: [
          'Évaluer systématiquement et corriger les facteurs de risque hémorragiques modifiables (HTA non contrôlée, AINS, alcool, anémie).',
        ],
        formulaText: 'ESC 2024 : C(1) + H(1) + A≥75(2) + D(1) + S2(2) + V(1) + A65–74(1). Max 8 pts.',
      };
    }

    return {
      status: 'ok',
      value: score,
      unit: '/ 8 pts',
      severity: 'high',
      headline: `Risque élevé (≥ 2 pts) — Anticoagulation orale recommandée (Classe I)`,
      interpretation:
        'ESC 2024 : indication formelle d’anticoagulation orale au long cours (AOD privilégiés sauf prothèse mécanique ou RM modéré-sévère).',
      limits: [
        'Le sexe féminin n’est plus comptabilisé dans CHA₂DS₂-VA (considéré comme modificateur de risque hors score depuis 2024).',
      ],
      formulaText: 'ESC 2024 : C(1) + H(1) + A≥75(2) + D(1) + S2(2) + V(1) + A65–74(1). Max 8 pts.',
    };
  },
};

export const CALC_GCS: CalculatorBrick = {
  id: 'calc-gcs',
  type: 'calculator',
  module: 'scores',
  category: 'gravite',
  callableInline: true,
  title: 'Score de Glasgow & Glasgow-Liège (GCS / GLS)',
  shortTitle: 'Glasgow / Liège',
  subtitle: 'Évaluation standardisée de la vigilance (/15) avec réflexes du tronc cérébral facultatifs (/20)',
  keywords: [
    'glasgow', 'gcs', 'liege', 'gls', 'coma', 'vigilance', 'trauma cranien',
    'intubation', 'neuro', 'rea', 'tronc cerebral', 'reflexes', 'photomoteur', 'oculo-cephalique',
  ],
  specialties: ['neuro', 'trauma', 'rea-anesth'],
  contexts: ['urgences', 'rea-bloc'],
  population: 'adult',
  isDemoPhase0: true,
  sources: [
    {
      title: 'Assessment of coma and impaired consciousness. A practical scale',
      organizationOrJournal: 'The Lancet (Teasdale G, Jennett B)',
      publicationYear: 1974,
      evidenceType: 'article-princeps',
    },
    {
      title: 'Practical assessment of brain dysfunction in severe head trauma',
      organizationOrJournal: 'Neurochirurgie (Born JD et al.)',
      publicationYear: 1982,
      evidenceType: 'article-princeps',
    },
  ],
  lastVerifiedAt: '2026-12-28',
  fields: [
    {
      kind: 'select',
      id: 'eye',
      label: 'Ouverture des yeux (Y)',
      defaultValue: '4',
      options: [
        { value: '4', label: 'Spontanée', badge: 'Y4' },
        { value: '3', label: 'À la demande / bruit', badge: 'Y3' },
        { value: '2', label: 'À la stimulation nociceptive', badge: 'Y2' },
        { value: '1', label: 'Absente', badge: 'Y1' },
      ],
    },
    {
      kind: 'select',
      id: 'verbal',
      label: 'Réponse verbale (V)',
      defaultValue: '5',
      options: [
        { value: '5', label: 'Orientée', badge: 'V5' },
        { value: '4', label: 'Confuse', badge: 'V4' },
        { value: '3', label: 'Inappropriée (mots intelligibles)', badge: 'V3' },
        { value: '2', label: 'Incompréhensible (sons)', badge: 'V2' },
        { value: '1', label: 'Absente', badge: 'V1' },
      ],
    },
    {
      kind: 'select',
      id: 'motor',
      label: 'Meilleure réponse motrice (M)',
      defaultValue: '6',
      options: [
        { value: '6', label: 'Obéit aux ordres simples', badge: 'M6' },
        { value: '5', label: 'Orientée (localise la douleur)', badge: 'M5' },
        { value: '4', label: 'Évitement (retrait non orienté)', badge: 'M4' },
        { value: '3', label: 'Flexion stéréotypée (décortication)', badge: 'M3' },
        { value: '2', label: 'Extension stéréotypée (décérébration)', badge: 'M2' },
        { value: '1', label: 'Absente', badge: 'M1' },
      ],
    },
    {
      kind: 'select',
      id: 'brainstem',
      label: 'Extension Glasgow-Liège : réflexes du tronc cérébral (R — facultatif)',
      helper: 'Laisser sur « Non évalué » pour le GCS classique (/15), ou sélectionner le meilleur réflexe présent pour le score de Glasgow-Liège (/20).',
      defaultValue: 'none',
      options: [
        { value: 'none', label: 'Non évalué (GCS classique /15)', badge: 'GCS' },
        { value: '5', label: 'Fronto-orbiculaire (percussion glabellaire)', helper: 'Niveau diencéphalique / protubérantiel haut', badge: 'R5' },
        { value: '4', label: 'Oculo-céphalique / oculo-vestibulaire vertical', helper: 'Niveau mésencéphalique', badge: 'R4' },
        { value: '3', label: 'Photomoteur (réflexe pupillaire à la lumière)', helper: 'Niveau mésencéphalique', badge: 'R3' },
        { value: '2', label: 'Oculo-céphalique / oculo-vestibulaire horizontal', helper: 'Niveau protubérantiel', badge: 'R2' },
        { value: '1', label: 'Oculo-cardiaque (ralentissement FC à la pression)', helper: 'Niveau bulbaire', badge: 'R1' },
        { value: '0', label: 'Aucun réflexe du tronc cérébral', helper: 'Atteinte bulbaire / encéphalique majeure', badge: 'R0' },
      ],
    },
  ],
  compute: (values) => {
    const y = Number(values.eye ?? 4);
    const v = Number(values.verbal ?? 5);
    const m = Number(values.motor ?? 6);
    const total = y + v + m;
    const detail = `Y${y} V${v} M${m}`;
    const brainstemRaw = values.brainstem;
    const hasBrainstem =
      typeof brainstemRaw === 'string' && brainstemRaw !== 'none' && brainstemRaw.length > 0;

    if (hasBrainstem) {
      const r = Number(brainstemRaw);
      const gls = total + r;
      const glsDetail = `${detail} R${r}`;
      const levelLabels: Record<number, string> = {
        5: 'Fronto-orbiculaire conservé (niveau diencéphalique / protubérantiel haut)',
        4: 'Oculo-céphalique/vestibulaire vertical conservé (niveau mésencéphalique)',
        3: 'Photomoteur conservé (niveau mésencéphalique)',
        2: 'Oculo-céphalique/vestibulaire horizontal seul (atteinte protubérantielle)',
        1: 'Oculo-cardiaque seul (atteinte bulbaire sévère)',
        0: 'Abolition de tous les réflexes du tronc cérébral (gravité extrême)',
      };
      const levelText = levelLabels[r] ?? 'Niveau tronc cérébral à réévaluer';

      let severity: 'low' | 'moderate' | 'high' | 'critical' = 'low';
      let headline = `Glasgow-Liège ${gls}/20 (${glsDetail})`;
      let interpretation = `${levelText}. Toujours consigner séparément Y, V, M et le meilleur réflexe R présent.`;

      if (r <= 2 || total <= 8) {
        severity = 'critical';
        headline =
          r <= 2
            ? `Atteinte grave du tronc cérébral — Glasgow-Liège ${gls}/20 (${glsDetail})`
            : `Coma sévère — Glasgow-Liège ${gls}/20 (${glsDetail}) — Protection des VA !`;
        interpretation = `${levelText}. Sécurisation urgente des voies aériennes, imagerie cérébrale sans délai, glycémie capillaire et recherche de cause réversible / engagement.`;
      } else if (total <= 12) {
        severity = 'high';
        headline = `Altération modérée — Glasgow-Liège ${gls}/20 (${glsDetail})`;
        interpretation = `${levelText}. Surveillance rapprochée, éliminer hypoglycémie / toxique / hypoxie et discuter imagerie cérébrale / avis réa.`;
      } else if (total <= 14) {
        severity = 'moderate';
        headline = `Altération légère — Glasgow-Liège ${gls}/20 (${glsDetail})`;
        interpretation = `${levelText}. Réévaluation rapprochée et documentation séparée des 4 composantes.`;
      }

      return {
        status: 'ok',
        value: `${gls} / 20`,
        secondaryValues: [
          { label: 'Détail Glasgow-Liège', value: glsDetail },
          { label: 'Sous-score GCS classique', value: `${total} / 15` },
        ],
        severity,
        headline,
        interpretation,
        limits: [
          'Ne pas tester les manœuvres oculo-céphaliques tant qu’une lésion du rachis cervical n’est pas écartée.',
          'Toujours vérifier une glycémie capillaire et éliminer sédation / curarisation / hypothermie profonde avant d’interpréter R.',
        ],
        formulaText: 'Glasgow-Liège (3–20) = GCS (Y + V + M) + meilleur réflexe du tronc cérébral R (0–5, Born 1982).',
        suggestedToolIds: total >= 13 ? ['calc-cchr'] : undefined,
      };
    }

    let severity: 'low' | 'moderate' | 'high' | 'critical' = 'low';
    let headline = `Vigilance normale (${total}/15 — ${detail})`;
    let interpretation = 'Aucune altération de vigilance mesurable ; réévaluer si traumatisme crânien ou évolution clinique.';

    if (total <= 8) {
      severity = 'critical';
      headline = `Coma sévère (${total}/15 — ${detail}) — Protection des voies aériennes !`;
      interpretation =
        'En traumatisme crânien / coma non rapidement réversible : indication de sécurisation des voies aériennes (intubation), contrôle glycémique capillaire et pupilles systématiques.';
    } else if (total <= 12) {
      severity = 'high';
      headline = `Altération modérée de la vigilance (${total}/15 — ${detail})`;
      interpretation =
        'Surveillance rapprochée, éliminer cause réversible (hypoglycémie, toxique, hypoxie/hypercapnie) et discuter imagerie cérébrale / avis réa.';
    } else if (total <= 14) {
      severity = 'moderate';
      headline = `Altération légère (${total}/15 — ${detail})`;
      interpretation = 'Surveillance évolutive répétée ; toujours consigner Y, V et M séparément.';
    }

    return {
      status: 'ok',
      value: `${total} / 15`,
      secondaryValues: [
        { label: 'Détail obligatoire', value: detail },
      ],
      severity,
      headline,
      interpretation,
      limits: [
        'Toujours tester une glycémie capillaire et les pupilles devant un GCS < 15.',
        'Non fiable isolément si sédation, curarisation, aphasie ou intoxication alcoolique profonde (noter NT si non testable).',
        'Chez le jeune enfant, utiliser le score de Glasgow pédiatrique adapté.',
      ],
      formulaText: 'GCS = Y (1–4) + V (1–5) + M (1–6). Toujours retenir la MEILLEURE réponse motrice.',
      suggestedToolIds: total >= 13 ? ['calc-cchr'] : undefined,
    };
  },
};

export const CALC_QSOFA: CalculatorBrick = {
  id: 'calc-qsofa',
  type: 'calculator',
  module: 'scores',
  category: 'gravite',
  callableInline: true,
  title: 'Score qSOFA (Sepsis — Alerte rapide)',
  shortTitle: 'qSOFA',
  subtitle: 'Score de risque de mortalité au lit du malade — ne JAMAIS l’utiliser seul pour exclure un sepsis',
  keywords: ['qsofa', 'sofa', 'sepsis', 'choc septique', 'infection', 'ssc 2021', 'rea'],
  specialties: ['infectio', 'rea-anesth'],
  contexts: ['urgences', 'ambulatoire', 'rea-bloc'],
  population: 'adult',
  isDemoPhase0: true,
  sources: [
    {
      title: 'Surviving Sepsis Campaign: international guidelines for management of sepsis and septic shock 2021',
      organizationOrJournal: 'Intensive Care Medicine (Evans L et al.)',
      publicationYear: 2021,
      evidenceType: 'recommandation',
      pmidOrDoi: '34553316 / 10.1007/s00134-021-06506-y',
    },
  ],
  lastVerifiedAt: '2026-12-28',
  fields: [
    { kind: 'boolean', id: 'rr22', label: 'Fréquence respiratoire ≥ 22 /min', pointsBadge: '+1' },
    { kind: 'boolean', id: 'ams', label: 'Altération de la vigilance (GCS < 15)', pointsBadge: '+1' },
    { kind: 'boolean', id: 'sbp100', label: 'Pression artérielle systolique ≤ 100 mmHg', pointsBadge: '+1' },
  ],
  compute: (values) => {
    const score = [values.rr22, values.ams, values.sbp100].filter(Boolean).length;

    if (score >= 2) {
      return {
        status: 'ok',
        value: `${score} / 3`,
        severity: score === 3 ? 'critical' : 'high',
        headline: `qSOFA positif (${score}/3) — Risque élevé de mortalité / défaillance`,
        interpretation:
          'Dépister immédiatement un sepsis sévère / choc septique : lactates, hémocultures, bilan complet (score SOFA), remplissage, antibiothérapie probabiliste rapide et monitorage continu (TRC, marbrures, diurèse).',
        limits: [
          'Spécificité pronostique élevée mais sensibilité insuffisante pour le dépistage précoce (Surviving Sepsis Campaign 2021).',
        ],
        formulaText: 'qSOFA (0–3 pts) = FR ≥ 22 (+1) + GCS < 15 (+1) + PAS ≤ 100 mmHg (+1). Positif si ≥ 2.',
      };
    }

    return {
      status: 'ok',
      value: `${score} / 3`,
      severity: score === 1 ? 'moderate' : 'info',
      headline: `qSOFA non positif (${score}/3) — N’EXCLUT JAMAIS un sepsis !`,
      interpretation:
        'Alerte Surviving Sepsis Campaign 2021 : la sensibilité du qSOFA est médiocre. Vérifier activement la tachycardie, le TRC (> 3 s), les marbrures, la diurèse, l’hypoxie et les lactates si infection suspectée.',
      limits: [
        'Le qSOFA est un outil pronostique hors réanimation, pas un test de dépistage exclusif du sepsis.',
      ],
      formulaText: 'qSOFA (0–3 pts) = FR ≥ 22 (+1) + GCS < 15 (+1) + PAS ≤ 100 mmHg (+1).',
    };
  },
};

export const CALC_YEARS_PE: CalculatorBrick = {
  id: 'calc-years-pe',
  type: 'calculator',
  module: 'scores',
  category: 'decision',
  callableInline: true,
  title: 'Algorithme YEARS (EP — Seuil D-dimères 1000 vs 500)',
  shortTitle: 'YEARS (EP)',
  subtitle: 'Adapte le seuil D-dimères à 1 000 ng/mL si 0 item YEARS (van der Hulle, Lancet 2017)',
  keywords: [
    'years', 'ep', 'embolie pulmonaire', 'd-dimeres', 'ddimeres', '1000', '500', 'angioscanner', 'tvp', 'lancet',
  ],
  specialties: ['cardio', 'pneumo'],
  contexts: ['urgences', 'ambulatoire'],
  population: 'adult',
  isDemoPhase0: true,
  sources: [
    {
      title: 'Simplified diagnostic management of suspected pulmonary embolism (the YEARS study): a prospective, multicentre, cohort study',
      organizationOrJournal: 'The Lancet (van der Hulle T et al.)',
      publicationYear: 2017,
      evidenceType: 'cohorte',
      pmidOrDoi: '28549662 / 10.1016/S0140-6736(17)30885-1',
    },
    {
      title: '2019 ESC Guidelines for the diagnosis and management of acute pulmonary embolism',
      organizationOrJournal: 'European Heart Journal (ESC / ERS)',
      publicationYear: 2019,
      evidenceType: 'recommandation',
      pmidOrDoi: '10.1093/eurheartj/ehz405',
    },
  ],
  lastVerifiedAt: '2026-12-28',
  fields: [
    { kind: 'boolean', id: 'dvtSigns', label: 'Signes cliniques de thrombose veineuse profonde (TVP)', pointsBadge: '+1' },
    { kind: 'boolean', id: 'hemoptysis', label: 'Hémoptysie', pointsBadge: '+1' },
    { kind: 'boolean', id: 'peMostLikely', label: 'L’embolie pulmonaire est le diagnostic le plus probable', pointsBadge: '+1' },
    {
      kind: 'number',
      id: 'ddimer',
      label: 'D-dimères (FEU, facultatif pour verdict direct)',
      helper: 'Laisser vide pour afficher simplement le seuil applicable (1 000 vs 500 ng/mL).',
      canonicalUnit: 'ng/mL',
      selectableUnits: ['ng/mL', 'ug/L'],
      min: 0,
      max: 100000,
      step: 10,
      placeholder: 'facultatif — ex. 720',
      required: false,
    },
  ],
  compute: (values) => {
    const items = [values.dvtSigns, values.hemoptysis, values.peMostLikely].filter(Boolean).length;
    const cutoff = items === 0 ? 1000 : 500;
    const ddimer = typeof values.ddimer === 'number' ? values.ddimer : undefined;

    const secondaryValues: Array<{ label: string; value: string }> = [
      { label: 'Items YEARS', value: `${items} / 3` },
      { label: 'Seuil appliqué (FEU)', value: `< ${cutoff} ng/mL` },
    ];
    if (ddimer !== undefined) {
      secondaryValues.push({ label: 'D-dimères saisis', value: `${Math.round(ddimer)} ng/mL` });
    }

    const limits = [
      'Non applicable en cas d’état de choc / instabilité hémodynamique (angioscanner / ETT immédiats).',
      'Ne jamais doser les D-dimères « à la volée » sans suspicion clinique structurée d’EP.',
      'Vérifier l’unité du laboratoire : seuils exprimés en FEU (si DDU, diviser les seuils par 2 : 500 / 250 ng/mL).',
    ];

    if (ddimer !== undefined) {
      if (ddimer < cutoff) {
        return {
          status: 'ok',
          value: 'EP exclue',
          secondaryValues,
          severity: 'low',
          headline: `EP exclue par l’algorithme YEARS (D-dimères < ${cutoff} ng/mL)`,
          interpretation:
            items === 0
              ? '0 item YEARS et D-dimères < 1 000 ng/mL : aucun angioscanner indiqué ; poursuivre la recherche d’un diagnostic différentiel.'
              : `${items} item(s) YEARS mais D-dimères < 500 ng/mL : EP exclue ; rechercher une autre cause.`,
          limits,
          formulaText: '0 item YEARS → seuil 1 000 ng/mL. ≥ 1 item YEARS → seuil 500 ng/mL (van der Hulle, Lancet 2017).',
        };
      }

      return {
        status: 'ok',
        value: 'Angioscanner',
        secondaryValues,
        severity: 'high',
        headline: `D-dimères ≥ ${cutoff} ng/mL — Angioscanner thoracique indiqué`,
        interpretation:
          'Le seuil YEARS est atteint ou dépassé : réaliser un angioscanner thoracique (ou scintigraphie V/Q si contre-indication) et discuter une anticoagulation probabiliste selon probabilité/risque hémorragique.',
        limits,
        formulaText: '0 item YEARS → seuil 1 000 ng/mL. ≥ 1 item YEARS → seuil 500 ng/mL (van der Hulle, Lancet 2017).',
      };
    }

    return {
      status: 'ok',
      value: `< ${cutoff} ng/mL`,
      secondaryValues,
      severity: items === 0 ? 'info' : 'moderate',
      headline:
        items === 0
          ? '0 item YEARS → seuil D-dimères relevé à 1 000 ng/mL'
          : `${items} item(s) YEARS → seuil D-dimères maintenu à 500 ng/mL`,
      interpretation:
        items === 0
          ? 'Saisir les D-dimères pour le verdict : si < 1 000 ng/mL, EP exclue sans angioscanner.'
          : 'Saisir les D-dimères pour le verdict : si ≥ 500 ng/mL, angioscanner thoracique indiqué.',
      limits,
      formulaText: '0 item YEARS → seuil 1 000 ng/mL. ≥ 1 item YEARS → seuil 500 ng/mL (van der Hulle, Lancet 2017).',
    };
  },
};

export const CALC_CCHR: CalculatorBrick = {
  id: 'calc-cchr',
  type: 'calculator',
  module: 'scores',
  category: 'decision',
  callableInline: true,
  title: 'Canadian CT Head Rule (TDM cérébral post-TC léger)',
  shortTitle: 'Canadian CT Head',
  subtitle: 'Indique le scanner cérébral chez l’adulte après TC léger (GCS 13–15, Stiell, Lancet 2001)',
  keywords: [
    'canadian', 'cchr', 'tdm', 'scanner', 'tc', 'traumatisme cranien', 'trauma',
    'neuro', 'anticoagulants', 'pecarn', 'base du crane', 'amnesie',
  ],
  specialties: ['neuro', 'trauma'],
  contexts: ['urgences', 'rea-bloc'],
  population: 'adult',
  isDemoPhase0: true,
  sources: [
    {
      title: 'The Canadian CT Head Rule for patients with minor head injury',
      organizationOrJournal: 'The Lancet (Stiell IG et al.)',
      publicationYear: 2001,
      evidenceType: 'cohorte',
      pmidOrDoi: '11356436 / 10.1016/s0140-6736(00)04561-x',
    },
  ],
  lastVerifiedAt: '2026-12-28',
  fields: [
    {
      kind: 'boolean',
      id: 'exclAgeUnder16',
      label: 'Âge < 16 ans (règle non applicable → utiliser PECARN pédiatrique)',
      pointsBadge: 'Excl.',
    },
    {
      kind: 'boolean',
      id: 'exclAnticoag',
      label: 'Anticoagulants ou trouble de l’hémostase connu (AVK, AOD, héparine, coagulopathie)',
      pointsBadge: 'Excl.',
    },
    {
      kind: 'boolean',
      id: 'exclFocalOrSeizure',
      label: 'GCS < 13, crise convulsive post-traumatique ou déficit neurologique focal',
      pointsBadge: 'Excl.',
    },
    {
      kind: 'boolean',
      id: 'hrGcs15At2h',
      label: 'GCS < 15 à 2 heures du traumatisme',
      pointsBadge: 'Haut risque',
    },
    {
      kind: 'boolean',
      id: 'hrOpenSkull',
      label: 'Suspicion de fracture ouverte ou embarrure du crâne',
      pointsBadge: 'Haut risque',
    },
    {
      kind: 'boolean',
      id: 'hrBasalSkull',
      label: 'Signe de fracture de la base du crâne (hémotympan, yeux en raton laveur, Battle, oto/rhinorrhée LCR)',
      pointsBadge: 'Haut risque',
    },
    {
      kind: 'boolean',
      id: 'hrVomiting2',
      label: '≥ 2 épisodes de vomissements',
      pointsBadge: 'Haut risque',
    },
    {
      kind: 'boolean',
      id: 'hrAge65',
      label: 'Âge ≥ 65 ans',
      pointsBadge: 'Haut risque',
    },
    {
      kind: 'boolean',
      id: 'mrAmnesia30',
      label: 'Amnésie rétrograde ≥ 30 minutes avant l’impact',
      pointsBadge: 'Risque mod.',
    },
    {
      kind: 'boolean',
      id: 'mrMechanism',
      label: 'Mécanisme dangereux (piéton renversé, éjection de véhicule, chute > 1 m / > 5 marches)',
      pointsBadge: 'Risque mod.',
    },
  ],
  compute: (values) => {
    const exclusions: string[] = [];
    if (values.exclAgeUnder16) exclusions.push('Âge < 16 ans (utiliser PECARN)');
    if (values.exclAnticoag) exclusions.push('Anticoagulants / trouble de l’hémostase');
    if (values.exclFocalOrSeizure) exclusions.push('GCS < 13 / convulsion / déficit focal');

    if (exclusions.length > 0) {
      const onlyAge = exclusions.length === 1 && Boolean(values.exclAgeUnder16);
      return {
        status: 'ok',
        value: 'Hors règle',
        secondaryValues: [{ label: 'Exclusions cochées', value: `${exclusions.length}` }],
        severity: 'critical',
        headline: onlyAge
          ? 'Âge < 16 ans — Canadian CT Head NON APPLICABLE (utiliser PECARN)'
          : 'Critère d’exclusion présent — Règle non applicable (TDM cérébral direct selon protocole !)',
        interpretation: `Motif(s) : ${exclusions.join(' · ')}. ${
          values.exclAnticoag
            ? 'Sous anticoagulants : scanner cérébral quasi systématique et anticipation d’une réversion si hémorragie intracrânienne.'
            : onlyAge
              ? 'Chez l’enfant/adolescent < 16 ans, appliquer l’algorithme pédiatrique PECARN.'
              : 'Imagerie cérébrale directe et évaluation spécialisée sans attendre la règle canadienne.'
        }`,
        limits: [
          'Filtre de sécurité : la Canadian CT Head Rule n’a jamais été validée chez les patients exclus (risque d’hémorragie retardée ou grave).',
        ],
        formulaText: 'Vérifier systématiquement les critères d’exclusion avant les 5 critères de haut risque et 2 de risque intermédiaire.',
      };
    }

    const highRiskCount = [
      values.hrGcs15At2h,
      values.hrOpenSkull,
      values.hrBasalSkull,
      values.hrVomiting2,
      values.hrAge65,
    ].filter(Boolean).length;

    const medRiskCount = [values.mrAmnesia30, values.mrMechanism].filter(Boolean).length;

    const secondaryValues = [
      { label: 'Haut risque (neurochir.)', value: `${highRiskCount} / 5` },
      { label: 'Risque intermédiaire (TDM)', value: `${medRiskCount} / 2` },
    ];

    const limits = [
      'Valide chez l’adulte ≥ 16 ans avec TC léger : GCS 13–15 + perte de connaissance, amnésie ou désorientation.',
      'Ne remplace pas l’examen clinique complet (rachis cervical, pupilles, glycémie, recherche d’autres lésions).',
    ];

    if (highRiskCount > 0) {
      return {
        status: 'ok',
        value: 'TDM urgent',
        secondaryValues,
        severity: 'critical',
        headline: `TDM cérébral SANS DÉLAI (${highRiskCount} critère(s) de haut risque neurochirurgical)`,
        interpretation:
          'Sensibilité ~100 % pour les lésions nécessitant une intervention neurochirurgicale. Réaliser un scanner cérébral non injecté immédiatement et surveiller l’évolution du GCS.',
        limits,
        formulaText: '≥ 1 critère de haut risque → TDM cérébral urgent (Stiell, Lancet 2001).',
      };
    }

    if (medRiskCount > 0) {
      return {
        status: 'ok',
        value: 'TDM indiqué',
        secondaryValues,
        severity: 'high',
        headline: `TDM cérébral indiqué (${medRiskCount} critère(s) de risque intermédiaire)`,
        interpretation:
          'Risque significatif de lésion intracrânienne cliniquement importante au scanner : réaliser un TDM cérébral non injecté.',
        limits,
        formulaText: '≥ 1 critère de risque intermédiaire → TDM cérébral recommandé (Stiell, Lancet 2001).',
      };
    }

    return {
      status: 'ok',
      value: 'Pas de TDM',
      secondaryValues,
      severity: 'low',
      headline: '0 critère — TDM cérébral non indiqué par la règle canadienne',
      interpretation:
        'Risque très faible de lésion neurochirurgicale. La sortie n’est possible qu’avec des consignes de surveillance écrites (entourage fiable) et un retour immédiat si aggravation (céphalées croissantes, vomissements, confusion, déficit, somnolence).',
      limits,
      formulaText: '0/5 haut risque et 0/2 risque intermédiaire → pas de TDM systématique (consignes écrites obligatoires).',
    };
  },
};

export const CALC_WFNS: CalculatorBrick = {
  id: 'calc-wfns',
  type: 'calculator',
  module: 'scores',
  category: 'gravite',
  callableInline: true,
  title: 'Score WFNS (Hémorragie Sous-Arachnoïdienne — HSA)',
  shortTitle: 'WFNS (HSA)',
  subtitle: 'Grade clinique pronostique de l’HSA anévrismale (GCS + déficit moteur focal — 1988)',
  keywords: ['wfns', 'hsa', 'hemorragie meningee', 'sous-arachnoidienne', 'anevrisme', 'neuro', 'neurochir', 'gcs'],
  specialties: ['neuro', 'rea-anesth'],
  contexts: ['urgences', 'rea-bloc'],
  population: 'adult',
  isDemoPhase0: true,
  sources: [
    {
      title: 'Report of World Federation of Neurosurgical Societies Committee on a Universal Subarachnoid Hemorrhage Grading Scale',
      organizationOrJournal: 'Journal of Neurosurgery (WFNS / Teasdale GM et al.)',
      publicationYear: 1988,
      evidenceType: 'recommandation',
      pmidOrDoi: '3236024',
    },
  ],
  lastVerifiedAt: '2026-12-28',
  fields: [
    {
      kind: 'select',
      id: 'gcsBand',
      label: 'Score de Glasgow (GCS)',
      defaultValue: '15',
      options: [
        { value: '15', label: 'GCS 15', badge: '15' },
        { value: '13-14', label: 'GCS 13 ou 14', badge: '13–14' },
        { value: '7-12', label: 'GCS 7 à 12', badge: '7–12' },
        { value: '3-6', label: 'GCS 3 à 6', badge: '3–6' },
      ],
    },
    {
      kind: 'boolean',
      id: 'motorDeficit',
      label: 'Déficit moteur focal présent (hémiparésie, aphasie) ?',
      pointsBadge: 'Déficit',
    },
  ],
  compute: (values) => {
    const band = String(values.gcsBand ?? '15');
    const deficit = Boolean(values.motorDeficit);

    let grade = 'Grade I';
    let severity: 'info' | 'moderate' | 'high' | 'critical' = 'info';
    let headline = 'WFNS Grade I (GCS 15, sans déficit moteur)';
    let interpretation =
      'Meilleur pronostic relatif, MAIS toute HSA confirmée reste une urgence neurovasculaire vitale (avis neurochirurgical / neuroradiologie interventionnelle immédiat, nimodipine, contrôle tensionnel).';

    if (band === '15' && deficit) {
      grade = 'Grade II–III (atypique)';
      severity = 'high';
      headline = 'GCS 15 avec déficit moteur focal (présentation atypique)';
      interpretation =
        'L’échelle WFNS classique place tout déficit moteur avec GCS ≥ 13 en grade III (voire II selon les équipes) : considérer comme à haut risque d’ischémie / hématome associé et transférer en neurochirurgie sans délai.';
    } else if (band === '13-14' && !deficit) {
      grade = 'Grade II';
      severity = 'moderate';
      headline = 'WFNS Grade II (GCS 13–14, sans déficit moteur)';
      interpretation = 'HSA symptomatique modérée : surveillance neurologique horaire, transfert rapide en centre de neurochirurgie / NRI.';
    } else if (band === '13-14' && deficit) {
      grade = 'Grade III';
      severity = 'high';
      headline = 'WFNS Grade III (GCS 13–14 avec déficit moteur)';
      interpretation = 'HSA grave avec déficit focal (vasospasme, hématome ou hydrocéphalie ?) : avis neurochirurgical et réanimation urgents.';
    } else if (band === '7-12') {
      grade = 'Grade IV';
      severity = 'critical';
      headline = 'WFNS Grade IV (GCS 7–12) — Urgence réanimation / neurochirurgie';
      interpretation = 'Altération majeure de la vigilance : sécurisation des voies aériennes selon évolution, recherche d’hydrocéphalie aiguë (DVE) et transfert réa neurochir.';
    } else if (band === '3-6') {
      grade = 'Grade V';
      severity = 'critical';
      headline = 'WFNS Grade V (GCS 3–6) — Pronostic gravissime';
      interpretation = 'Coma profond : intubation/ventilation immédiate, correction des agressions cérébrales secondaires (ACSOS) et discussion neurochirurgicale / réanimation en urgence.';
    }

    return {
      status: 'ok',
      value: grade,
      severity,
      headline,
      interpretation,
      limits: [
        'Le score WFNS s’applique à l’hémorragie sous-arachnoïdienne ANÉVRISMALE (et non au traumatisme crânien !).',
        'Pour un traumatisme crânien léger : utiliser Canadian CT Head Rule (adulte) ou PECARN (enfant).',
      ],
      formulaText: 'I : GCS 15 sans déficit · II : 13–14 sans déficit · III : 13–14 avec déficit · IV : 7–12 · V : 3–6 (WFNS 1988).',
      suggestedToolIds: ['calc-gcs', 'calc-cchr'],
    };
  },
};

export const CALC_PECARN_HEAD: CalculatorBrick = {
  id: 'calc-pecarn-head',
  type: 'calculator',
  module: 'scores',
  category: 'decision',
  callableInline: true,
  title: 'Règle PECARN (TDM cérébral — TC léger pédiatrique)',
  shortTitle: 'PECARN (TC enfant)',
  subtitle: 'Identifie les enfants à très faible risque de lésion intracrânienne après TC léger (Lancet 2009)',
  keywords: ['pecarn', 'pediatrie', 'enfant', 'tc', 'traumatisme cranien', 'tdm', 'scanner', 'kuppermann', 'lancet'],
  specialties: ['pediatrie', 'neuro', 'trauma'],
  contexts: ['urgences', 'pediatrie'],
  population: 'both',
  isDemoPhase0: true,
  sources: [
    {
      title: 'Identification of children at very low risk of clinically-important brain injuries after head trauma: a prospective cohort study',
      organizationOrJournal: 'The Lancet (Kuppermann N et al. / PECARN)',
      publicationYear: 2009,
      evidenceType: 'cohorte',
      pmidOrDoi: '19758692',
    },
  ],
  lastVerifiedAt: '2026-12-28',
  fields: [
    {
      kind: 'select',
      id: 'ageBand',
      label: 'Âge de l’enfant',
      defaultValue: '<2',
      options: [
        { value: '<2', label: 'Nourrisson / enfant < 2 ans', badge: '< 2 ans' },
        { value: '>=2', label: 'Enfant / adolescent ≥ 2 ans', badge: '≥ 2 ans' },
      ],
    },
    {
      kind: 'boolean',
      id: 'gcsBelow15OrAms',
      label: 'GCS < 15 ou trouble de vigilance (agitation, somnolence, réponses répétitives)',
      pointsBadge: 'Haut risque',
    },
    {
      kind: 'boolean',
      id: 'skullFracture',
      label: 'Fracture du crâne palpable (< 2 ans) OU signe de fracture de la base du crâne (≥ 2 ans)',
      pointsBadge: 'Haut risque',
    },
    {
      kind: 'boolean',
      id: 'loc',
      label: 'Perte de connaissance ≥ 5 s (< 2 ans) OU toute perte de connaissance (≥ 2 ans)',
      pointsBadge: 'Interm.',
    },
    {
      kind: 'boolean',
      id: 'mechanism',
      label: 'Mécanisme sévère (AVP éjection/piéton, chute > 0,9 m si < 2 ans ou > 1,5 m si ≥ 2 ans)',
      pointsBadge: 'Interm.',
    },
    {
      kind: 'boolean',
      id: 'scalpOrVomiting',
      label: 'Hématome du cuir chevelu non frontal (< 2 ans) OU vomissements / céphalée sévère (≥ 2 ans)',
      pointsBadge: 'Interm.',
    },
    {
      kind: 'boolean',
      id: 'behavior',
      label: 'Comportement jugé inhabituel par les parents (< 2 ans)',
      pointsBadge: 'Interm.',
    },
  ],
  compute: (values) => {
    const isUnder2 = values.ageBand !== '>=2';
    const highRisk = [values.gcsBelow15OrAms, values.skullFracture].filter(Boolean).length;
    const medRisk = [
      values.loc,
      values.mechanism,
      values.scalpOrVomiting,
      isUnder2 ? values.behavior : false,
    ].filter(Boolean).length;

    const limits = [
      'Ne s’applique pas aux TC sévères (GCS < 14), troubles de la coagulation/anticoagulants ou suspicion de maltraitance (bilan complet obligatoire !).',
      'Chez l’adulte / ≥ 16–18 ans, utiliser la Canadian CT Head Rule.',
    ];

    if (highRisk > 0) {
      return {
        status: 'ok',
        value: 'TDM recommandé',
        secondaryValues: [
          { label: 'Tranche PECARN', value: isUnder2 ? '< 2 ans' : '≥ 2 ans' },
          { label: 'Risque lésion grave', value: isUnder2 ? '≈ 4,4 %' : '≈ 4,3 %' },
        ],
        severity: 'critical',
        headline: `Haut risque (${highRisk} critère(s)) — Scanner cérébral recommandé`,
        interpretation:
          'Réaliser un TDM cérébral non injecté et surveiller étroitement les constantes et l’évolution neurologique (avis pédiatrique / neurochirurgical si anomalie).',
        limits,
        formulaText: 'PECARN (Kuppermann, Lancet 2009) : ≥ 1 critère de haut risque → TDM recommandé.',
      };
    }

    if (medRisk > 0) {
      return {
        status: 'ok',
        value: 'Obs. vs TDM',
        secondaryValues: [
          { label: 'Tranche PECARN', value: isUnder2 ? '< 2 ans' : '≥ 2 ans' },
          { label: 'Risque lésion grave', value: isUnder2 ? '≈ 0,9 %' : '≈ 0,8 %' },
        ],
        severity: 'moderate',
        headline: `Risque intermédiaire (${medRisk} critère(s)) — Observation vs TDM`,
        interpretation:
          'Décision partagée : observation active aux urgences (4–6 h) ou TDM selon âge (prudence < 3 mois), cumul de critères, aggravation des symptômes ou expérience du praticien.',
        limits,
        formulaText: 'PECARN (Kuppermann, Lancet 2009) : risque intermédiaire → observation ou TDM au cas par cas.',
      };
    }

    return {
      status: 'ok',
      value: 'Pas de TDM',
      secondaryValues: [
        { label: 'Tranche PECARN', value: isUnder2 ? '< 2 ans' : '≥ 2 ans' },
        { label: 'Risque lésion grave', value: isUnder2 ? '< 0,02 %' : '< 0,05 %' },
      ],
      severity: 'low',
      headline: 'Très faible risque (0 critère) — TDM non recommandé',
      interpretation:
        'Exposer l’enfant aux radiations n’est pas justifié. Sortie possible avec consignes écrites aux parents (retour immédiat si vomissements répétés, somnolence inhabituelle, convulsions, déficit, aggravation).',
      limits,
      formulaText: 'PECARN (Kuppermann, Lancet 2009) : 0 critère → pas de TDM.',
    };
  },
};

export const CALC_HBPM: CalculatorBrick = {
  id: 'calc-hbpm',
  type: 'calculator',
  module: 'scores',
  category: 'formule',
  toolKind: 'calcul',
  callableInline: true,
  title: 'Posologie HBPM (Énoxaparine / Tinzaparine) & Surveillance',
  shortTitle: 'HBPM (doses)',
  subtitle: 'Calcul préventif vs curatif, verrou TIH, alerte ClCr < 30 mL/min, anti-Xa et surveillance plaquettes',
  keywords: [
    'hbpm', 'lovenox', 'enoxaparine', 'innohep', 'tinzaparine', 'anticoagulation',
    'preventif', 'curatif', 'anti-xa', 'tih', 'plaquettes', 'cockcroft', 'clcr', 'ep', 'tvp',
  ],
  specialties: ['hemato', 'cardio', 'nephro', 'rea-anesth', 'general'],
  contexts: ['urgences', 'ambulatoire', 'rea-bloc'],
  population: 'adult',
  isDemoPhase0: true,
  sources: [
    {
      title: 'Recommandations sur la surveillance des héparines et le diagnostic de TIH',
      organizationOrJournal: 'GFHT / ANSM',
      publicationYear: 2019,
      evidenceType: 'recommandation',
    },
    {
      title: '2019 ESC Guidelines for the diagnosis and management of acute pulmonary embolism',
      organizationOrJournal: 'European Heart Journal (ESC / ERS)',
      publicationYear: 2019,
      evidenceType: 'recommandation',
      pmidOrDoi: '10.1093/eurheartj/ehz405',
    },
  ],
  lastVerifiedAt: '2026-12-28',
  fields: [
    {
      kind: 'select',
      id: 'molecule',
      label: 'Molécule',
      defaultValue: 'enoxaparin',
      options: [
        { value: 'enoxaparin', label: 'Énoxaparine (Lovenox)', helper: 'Curatif standard 100 UI/kg (= 1 mg/kg) × 2/j' },
        { value: 'tinzaparin', label: 'Tinzaparine (Innohep)', helper: 'Curatif standard 175 UI/kg × 1/j' },
      ],
    },
    {
      kind: 'select',
      id: 'indication',
      label: 'Indication',
      defaultValue: 'curative',
      options: [
        { value: 'prophylaxis-mod', label: 'Préventif — risque modéré' },
        { value: 'prophylaxis-high', label: 'Préventif — risque élevé (chir. ortho, médecine/réa)' },
        { value: 'curative', label: 'Curatif (EP / TVP / SCA)' },
      ],
    },
    {
      kind: 'number',
      id: 'weight',
      label: 'Poids réel du patient',
      canonicalUnit: 'kg',
      selectableUnits: ['kg'],
      min: 30,
      max: 200,
      step: 1,
      placeholder: 'ex. 70',
      required: true,
    },
    {
      kind: 'number',
      id: 'clcr',
      label: 'Clairance rénale (ClCr Cockcroft-Gault)',
      helper: 'En hémostase / RCP, utiliser impérativement Cockcroft-Gault plutôt que CKD-EPI pour les ajustements.',
      canonicalUnit: 'mL/min',
      selectableUnits: ['mL/min'],
      min: 5,
      max: 180,
      step: 1,
      placeholder: 'ex. 75',
      required: true,
      helperToolId: 'calc-cockcroft',
      helperToolLabel: 'Calculer Cockcroft-Gault',
    },
    {
      kind: 'boolean',
      id: 'historyHit',
      label: 'Antécédent de TIH (Thrombopénie Induite par l’Héparine) ?',
      pointsBadge: 'CI',
    },
  ],
  compute: (values) => {
    const molecule = String(values.molecule ?? 'enoxaparin');
    const indication = String(values.indication ?? 'curative');
    const weight = values.weight;
    const clcr = values.clcr;
    const historyHit = Boolean(values.historyHit);

    if (historyHit) {
      return {
        status: 'ok',
        value: 'CONTRE-INDIQUÉ',
        severity: 'critical',
        headline: 'CONTRE-INDICATION ABSOLUE — Antécédent de TIH !',
        interpretation:
          'Ne prescrire NI HBPM NI héparine non fractionnée (HNF). Recours à un anticoagulant non héparinique (danaparoïde, argatroban, fondaparinux ou AOD selon indication et avis hémato/hémostase).',
        limits: ['Vérifier également les allergies et tout saignement actif majeur avant toute anticoagulation.'],
        formulaText: 'Antécédent documenté de TIH type II = contre-indication absolue à toutes les héparines.',
      };
    }

    if (typeof weight !== 'number' || typeof clcr !== 'number') {
      return { status: 'incomplete', missingLabels: ['Poids (kg)', 'ClCr (mL/min)'] };
    }

    const isEnox = molecule === 'enoxaparin';
    const antiXaInfo = isEnox
      ? 'Pic 3–4 h après la 3e inj. (si ClCr 30–60, âge > 75 ans, poids < 50 / > 100 kg ou saignement)'
      : 'Pic 4–6 h après la 3e inj. (si ClCr 30–60, poids extrême ou saignement)';
    const plateletsInfo = 'Avant J0 puis 2×/semaine pendant 1 mois (contexte chirurgical / risque élevé ou prolongé, GFHT/ANSM)';
    const extremeWeight = weight < 50 || weight > 100;

    if (clcr < 30) {
      if (indication === 'curative') {
        const reducedEnoxUi = Math.round((weight * 100) / 1000) * 1000;
        return {
          status: 'ok',
          value: 'HNF préférée',
          secondaryValues: [
            { label: 'Rythme si exception', value: isEnox ? `~${reducedEnoxUi.toLocaleString('fr-FR')} UI (100 UI/kg) × 1/j` : 'Avis néphro / hémato' },
            { label: 'Dosage anti-Xa', value: 'OBLIGATOIRE si HBPM maintenue' },
            { label: 'Plaquettes (TIH)', value: plateletsInfo },
          ],
          severity: 'critical',
          headline: 'ClCr < 30 mL/min — HBPM curative NON recommandée (privilégier HNF !)',
          interpretation:
            'Risque majeur d’accumulation et d’hémorragie grave : privilégier l’Héparine Non Fractionnée (HNF IVSE ou SC) adaptée au TCA / anti-Xa. Toute utilisation exceptionnelle d’HBPM curative (ex. énoxaparine 1×/j) exige un avis spécialisé et un dosage anti-Xa rapproché.',
          limits: [
            'Vérifier la clairance calculée par Cockcroft-Gault (ne pas se fier à une créatinine isolée chez le sujet âgé dénutri !).',
          ],
          formulaText: 'ClCr < 30 mL/min en curatif → HNF IVSE/SC recommandée (ESC / GFHT / RCP).',
        };
      }

      return {
        status: 'ok',
        value: isEnox ? '2 000 UI × 1/j' : 'Prudence / HNF',
        secondaryValues: [
          { label: 'Rythme', value: '1 injection SC / 24 h' },
          { label: 'Dosage anti-Xa', value: 'Fortement recommandé si prolongé' },
          { label: 'Plaquettes (TIH)', value: plateletsInfo },
        ],
        severity: 'high',
        headline: isEnox
          ? 'Préventif sous ClCr < 30 mL/min : énoxaparine réduite à 2 000 UI (20 mg) × 1/j'
          : 'Préventif sous ClCr < 30 mL/min : discuter HNF ou avis spécialisé',
        interpretation: isEnox
          ? 'Adaptation rénale indispensable : diviser par deux la dose préventive haut risque (20 mg au lieu de 40 mg) et surveiller la fonction rénale et l’anti-Xa en cas de traitement prolongé.'
          : 'Bien que de poids moléculaire plus élevé, la tinzaparine impose prudence, surveillance rapprochée et avis spécialisé / alternative HNF dès ClCr < 30 mL/min.',
        limits: ['Vérifier systématiquement le risque hémorragique et l’absence de ponction neuraxiale imminente (délais SFAR !).'],
        formulaText: 'ClCr < 30 mL/min préventif → énoxaparine 2 000 UI (20 mg) SC × 1/j.',
      };
    }

    if (indication === 'prophylaxis-mod') {
      return {
        status: 'ok',
        value: isEnox ? '2 000 UI × 1/j' : '2 500–3 500 UI',
        unit: 'SC / 24 h',
        secondaryValues: [
          { label: 'Dose équivalente', value: isEnox ? '20 mg SC × 1/j' : '1 injection SC / j' },
          { label: 'Dosage anti-Xa', value: antiXaInfo },
          { label: 'Plaquettes (TIH)', value: plateletsInfo },
        ],
        severity: extremeWeight ? 'moderate' : 'low',
        headline: `Préventif risque modéré (${isEnox ? 'Énoxaparine' : 'Tinzaparine'})`,
        interpretation: extremeWeight
          ? 'Poids extrême (< 50 ou > 100 kg) détecté : vérifier l’indication d’adaptation de dose ou le dosage anti-Xa.'
          : 'Schéma prophylactique standard en 1 injection sous-cutanée par jour.',
        limits: ['Ne pas oublier le délai de sécurité avant/après rachianesthésie ou péridurale (recommandations SFAR).'],
        formulaText: isEnox ? 'Énoxaparine préventif modéré : 2 000 UI (20 mg) SC × 1/j.' : 'Tinzaparine préventif modéré : 2 500–3 500 UI SC × 1/j.',
      };
    }

    if (indication === 'prophylaxis-high') {
      return {
        status: 'ok',
        value: isEnox ? '4 000 UI × 1/j' : '4 500 UI × 1/j',
        unit: 'SC / 24 h',
        secondaryValues: [
          { label: 'Dose équivalente', value: isEnox ? '40 mg SC × 1/j' : '1 injection SC / j' },
          { label: 'Dosage anti-Xa', value: antiXaInfo },
          { label: 'Plaquettes (TIH)', value: plateletsInfo },
        ],
        severity: extremeWeight || clcr < 60 ? 'moderate' : 'low',
        headline: `Préventif risque élevé (${isEnox ? 'Énoxaparine' : 'Tinzaparine'})`,
        interpretation:
          extremeWeight || clcr < 60
            ? 'Terrain à risque (poids extrême ou ClCr 30–60 mL/min) : réévaluer régulièrement la fonction rénale et discuter un contrôle anti-Xa.'
            : 'Schéma standard (chirurgie majeure, orthopédie, alitement aigu médecine/réa).',
        limits: ['Obésité sévère (> 120 kg) : majoration parfois proposée selon protocole local.'],
        formulaText: isEnox ? 'Énoxaparine préventif élevé : 4 000 UI (40 mg) SC × 1/j.' : 'Tinzaparine préventif élevé : 4 500 UI SC × 1/j.',
      };
    }

    // Curatif avec ClCr >= 30
    if (isEnox) {
      const uiPerInj = Math.round((weight * 100) / 1000) * 1000;
      const mgPerInj = uiPerInj / 100;
      return {
        status: 'ok',
        value: `${uiPerInj.toLocaleString('fr-FR')} UI × 2/j`,
        unit: `(${mgPerInj} mg / 12 h)`,
        secondaryValues: [
          { label: 'Alternative 1×/j', value: `~${Math.round((weight * 150) / 1000) * 1000} UI (150 UI/kg) si hors obésité/cancer/EP grave` },
          { label: 'Dosage anti-Xa', value: antiXaInfo },
          { label: 'Plaquettes (TIH)', value: plateletsInfo },
        ],
        severity: clcr < 60 || extremeWeight ? 'moderate' : 'info',
        headline: `Énoxaparine curative : 100 UI/kg (= 1 mg/kg) SC × 2/j`,
        interpretation:
          clcr < 60 || extremeWeight
            ? 'Terrain à risque d’accumulation ou de sous-dosage (ClCr 30–60 ou poids < 50 / > 100 kg) : anti-Xa au pic 3–4 h après la 3e injection recommandé !'
            : 'Arrondir à la graduation de seringue la plus proche selon la présentation (ex. 4 000 / 6 000 / 8 000 / 10 000 UI).',
        limits: [
          'En cas d’insuffisance rénale chronique fluctuante ou d’état de choc, réévaluer quotidiennement la ClCr (ou passer en HNF).',
          'En MTEV non compliquée, penser également à l’alternative AOD selon RCP/contre-indications.',
        ],
        formulaText: 'Énoxaparine curative : 100 UI/kg (1 mg/kg) SC toutes les 12 h.',
      };
    }

    const tinzaUi = Math.round((weight * 175) / 500) * 500;
    return {
      status: 'ok',
      value: `${tinzaUi.toLocaleString('fr-FR')} UI × 1/j`,
      unit: 'SC / 24 h',
      secondaryValues: [
        { label: 'Rythme', value: '1 seule injection SC / jour (175 UI/kg)' },
        { label: 'Dosage anti-Xa', value: antiXaInfo },
        { label: 'Plaquettes (TIH)', value: plateletsInfo },
      ],
      severity: clcr < 60 || extremeWeight ? 'moderate' : 'info',
      headline: `Tinzaparine curative : 175 UI/kg SC × 1/j`,
      interpretation:
        clcr < 60 || extremeWeight
          ? 'ClCr 30–60 ou poids extrême : contrôler l’anti-Xa au pic 4–6 h après la 3e injection.'
          : 'Arrondir à la présentation seringue disponible la plus proche (ex. 10 000 / 14 000 / 18 000 UI).',
      limits: ['Ne pas dépasser les plafonds RCP sans avis d’hémostase ; surveiller l’apparition d’un saignement ou d’une chute des plaquettes.'],
      formulaText: 'Tinzaparine curative : 175 UI/kg SC × 1/j.',
    };
  },
};

export const CALC_4T_HIT: CalculatorBrick = {
  id: 'calc-4t-hit',
  type: 'calculator',
  module: 'scores',
  category: 'probabilite',
  callableInline: true,
  title: 'Score 4T (Thrombopénie Induite par l’Héparine — TIH)',
  shortTitle: 'Score 4T (TIH)',
  subtitle: 'Probabilité pré-test de TIH (Lo et al., J Thromb Haemost 2006) avant anti-PF4',
  keywords: ['4t', '4ts', 'tih', 'hit', 'heparine', 'hbpm', 'thrombopenie', 'plaquettes', 'anti-pf4', 'hemato'],
  specialties: ['hemato', 'rea-anesth', 'cardio'],
  contexts: ['urgences', 'rea-bloc'],
  population: 'adult',
  isDemoPhase0: true,
  sources: [
    {
      title: 'Evaluation of pretest clinical score (4 T’s) for the diagnosis of heparin-induced thrombocytopenia in two clinical settings',
      organizationOrJournal: 'Journal of Thrombosis and Haemostasis (Lo GK et al.)',
      publicationYear: 2006,
      evidenceType: 'cohorte',
      pmidOrDoi: '16634744',
    },
  ],
  lastVerifiedAt: '2026-12-28',
  fields: [
    {
      kind: 'select',
      id: 'thrombocytopenia',
      label: '1 · Thrombopénie (chute des plaquettes)',
      defaultValue: '0',
      options: [
        { value: '2', label: 'Chute > 50 % ET nadir ≥ 20 G/L', badge: '+2' },
        { value: '1', label: 'Chute 30–50 % OU nadir 10–19 G/L', badge: '+1' },
        { value: '0', label: 'Chute < 30 % OU nadir < 10 G/L', badge: '0' },
      ],
    },
    {
      kind: 'select',
      id: 'timing',
      label: '2 · Timing (délai depuis le début de l’héparine)',
      defaultValue: '0',
      options: [
        { value: '2', label: 'J5–J10 précis, OU ≤ J1 si héparine < 30 jours', badge: '+2' },
        { value: '1', label: 'Compatible J5–J10 (flou), > J10, OU ≤ J1 si exp. 30–100 j', badge: '+1' },
        { value: '0', label: 'Chute ≤ J4 sans exposition récente', badge: '0' },
      ],
    },
    {
      kind: 'select',
      id: 'thrombosis',
      label: '3 · Thrombose ou autres séquelles',
      defaultValue: '0',
      options: [
        { value: '2', label: 'Nouvelle thrombose confirmée, nécrose cutanée ou réaction aiguë post-bolus', badge: '+2' },
        { value: '1', label: 'Thrombose progressive/récidivante, érythème non nécrotique ou suspectée', badge: '+1' },
        { value: '0', label: 'Aucune', badge: '0' },
      ],
    },
    {
      kind: 'select',
      id: 'otherCauses',
      label: '4 · auTre cause de thrombopénie',
      defaultValue: '0',
      options: [
        { value: '2', label: 'Aucune autre cause apparente', badge: '+2' },
        { value: '1', label: 'Autre cause possible (sepsis, post-op, médicament…)', badge: '+1' },
        { value: '0', label: 'Autre cause certaine (CIVD, chimio, sepsis grave…)', badge: '0' },
      ],
    },
  ],
  compute: (values) => {
    const score =
      Number(values.thrombocytopenia ?? 0) +
      Number(values.timing ?? 0) +
      Number(values.thrombosis ?? 0) +
      Number(values.otherCauses ?? 0);

    if (score <= 3) {
      return {
        status: 'ok',
        value: `${score} / 8`,
        severity: 'low',
        headline: 'Probabilité FAIBLE de TIH (0–3 pts · VPN ≈ 99,8 %)',
        interpretation:
          'TIH quasiment exclue (risque ≈ 3–5 %). Pas de dosage anti-PF4 systématique ; rechercher une autre cause (pseudo-thrombopénie EDTA sur tube citrate, médicament, sepsis).',
        limits: ['Réévaluer le score si l’évolution plaquettaire se dégrade ou en cas de nouvelle thrombose.'],
        formulaText: '4T (0–8 pts) : 0–3 faible · 4–5 intermédiaire · 6–8 élevée (Lo, JTH 2006).',
        suggestedToolIds: ['calc-hbpm'],
      };
    }

    if (score <= 5) {
      return {
        status: 'ok',
        value: `${score} / 8`,
        severity: 'high',
        headline: 'Probabilité INTERMÉDIAIRE de TIH (4–5 pts · risque ≈ 12–25 %)',
        interpretation:
          'Arrêter TOUTE héparine (y compris rinçures / cathéters héparinés), démarrer une anticoagulation alternative non héparinique (avis hémostase), et prescrire les anticorps anti-PF4.',
        limits: ['Ne pas attendre le résultat biologique pour stopper l’héparine.'],
        formulaText: '4T (0–8 pts) : 0–3 faible · 4–5 intermédiaire · 6–8 élevée (Lo, JTH 2006).',
        suggestedToolIds: ['calc-hbpm'],
      };
    }

    return {
      status: 'ok',
      value: `${score} / 8`,
      severity: 'critical',
      headline: 'Probabilité ÉLEVÉE de TIH (6–8 pts · risque ≈ 50–80 %)',
      interpretation:
        'URGENCE HÉMATO : arrêt immédiat de toute héparine, relais curatif non héparinique (danaparoïde / argatroban), recherche d’extension thrombotique et confirmation biologique (anti-PF4 + test fonctionnel).',
      limits: ['Ne JAMAIS introduire d’AVK avant remontée des plaquettes > 150 G/L (risque de nécrose cutanée / gangrène veineuse).'],
      formulaText: '4T (0–8 pts) : 0–3 faible · 4–5 intermédiaire · 6–8 élevée (Lo, JTH 2006).',
      suggestedToolIds: ['calc-hbpm'],
    };
  },
};

export const CALC_CUSHMAN: CalculatorBrick = {
  id: 'calc-cushman',
  type: 'calculator',
  module: 'scores',
  category: 'gravite',
  callableInline: true,
  title: 'Score de Cushman (Sevrage alcoolique)',
  shortTitle: 'Cushman',
  subtitle: 'Quantifie le syndrome de sevrage alcoolique aigu (7 items · 0 à 21 pts)',
  keywords: ['cushman', 'sevrage', 'alcool', 'delirium tremens', 'dt', 'bzd', 'benzodiazepines', 'agitation', 'b1'],
  specialties: ['psychiatrie', 'rea-anesth', 'general'],
  contexts: ['urgences', 'rea-bloc'],
  population: 'adult',
  isDemoPhase0: true,
  sources: [
    {
      title: 'Alcohol withdrawal syndromes: clinical management with lofexidine',
      organizationOrJournal: 'Alcoholism: Clinical and Experimental Research (Cushman P et al.)',
      publicationYear: 1985,
      evidenceType: 'cohorte',
    },
  ],
  lastVerifiedAt: '2026-12-28',
  fields: [
    {
      kind: 'select',
      id: 'fc',
      label: '1 · Fréquence cardiaque (FC)',
      defaultValue: '0',
      options: [
        { value: '0', label: '≤ 80 /min', badge: '0' },
        { value: '1', label: '81 – 100 /min', badge: '+1' },
        { value: '2', label: '101 – 120 /min', badge: '+2' },
        { value: '3', label: '> 120 /min', badge: '+3' },
      ],
    },
    {
      kind: 'select',
      id: 'pas',
      label: '2 · PAS (18–30 a / 31–50 a / > 50 a)',
      defaultValue: '0',
      options: [
        { value: '0', label: '≤ 125 / ≤ 135 / ≤ 145 mmHg', badge: '0' },
        { value: '1', label: '126–135 / 136–145 / 146–155', badge: '+1' },
        { value: '2', label: '136–145 / 146–155 / 156–165', badge: '+2' },
        { value: '3', label: '> 145 / > 155 / > 165 mmHg', badge: '+3' },
      ],
    },
    {
      kind: 'select',
      id: 'fr',
      label: '3 · Fréquence respiratoire (FR)',
      defaultValue: '0',
      options: [
        { value: '0', label: '< 16 /min', badge: '0' },
        { value: '1', label: '16 – 25 /min', badge: '+1' },
        { value: '2', label: '26 – 35 /min', badge: '+2' },
        { value: '3', label: '> 35 /min', badge: '+3' },
      ],
    },
    {
      kind: 'select',
      id: 'tremor',
      label: '4 · Tremblements',
      defaultValue: '0',
      options: [
        { value: '0', label: 'Absents', badge: '0' },
        { value: '1', label: 'Mains (doigts écartés)', badge: '+1' },
        { value: '2', label: 'Membres supérieurs', badge: '+2' },
        { value: '3', label: 'Généralisés', badge: '+3' },
      ],
    },
    {
      kind: 'select',
      id: 'sweating',
      label: '5 · Sueurs',
      defaultValue: '0',
      options: [
        { value: '0', label: 'Absentes', badge: '0' },
        { value: '1', label: 'Paumes humides', badge: '+1' },
        { value: '2', label: 'Paumes et front', badge: '+2' },
        { value: '3', label: 'Généralisées / profuses', badge: '+3' },
      ],
    },
    {
      kind: 'select',
      id: 'agitation',
      label: '6 · Agitation',
      defaultValue: '0',
      options: [
        { value: '0', label: 'Absente', badge: '0' },
        { value: '1', label: 'Discrète', badge: '+1' },
        { value: '2', label: 'Généralisée mais contrôlable', badge: '+2' },
        { value: '3', label: 'Généralisée et incontrôlable', badge: '+3' },
      ],
    },
    {
      kind: 'select',
      id: 'sensory',
      label: '7 · Troubles sensoriels',
      defaultValue: '0',
      options: [
        { value: '0', label: 'Absents', badge: '0' },
        { value: '1', label: 'Phonophobie, photophobie ou prurit', badge: '+1' },
        { value: '2', label: 'Hallucinations critiquées', badge: '+2' },
        { value: '3', label: 'Hallucinations non critiquées', badge: '+3' },
      ],
    },
  ],
  compute: (values) => {
    const score =
      Number(values.fc ?? 0) +
      Number(values.pas ?? 0) +
      Number(values.fr ?? 0) +
      Number(values.tremor ?? 0) +
      Number(values.sweating ?? 0) +
      Number(values.agitation ?? 0) +
      Number(values.sensory ?? 0);

    const limits = [
      'TOUJOURS administrer vitamine B1 (thiamine) AVANT tout apport glucosé (prévention Gayet-Wernicke) !',
      'Éliminer d’abord une autre cause de tachycardie / agitation (hypoglycémie, sepsis, hématome sous-dural, toxiques).',
    ];

    if (score < 7) {
      return {
        status: 'ok',
        value: `${score} / 21`,
        severity: 'low',
        headline: 'Sevrage mineur / contrôlé (< 7)',
        interpretation:
          'Hydratation adaptée, vitamine B1/B6/PP et réévaluation clinique régulière selon les protocoles locaux (si antécédent de DT ou convulsion : prévention systématique par benzodiazépines).',
        limits,
        formulaText: 'Somme 0–21 pts (7 items × 0–3). < 7 contrôlé · 7–14 modéré · > 14 sévère.',
      };
    }

    if (score <= 14) {
      return {
        status: 'ok',
        value: `${score} / 21`,
        severity: 'high',
        headline: 'Sevrage modéré (7 – 14) — Traitement benzodiazépines & surveillance',
        interpretation:
          'Titration rapprochée par benzodiazépines (ex. diazépam PO/IV, ou oxazépam/lorazépam si insuffisance hépatique sévère), hydratation, correction K⁺/Mg²⁺/B1 et réévaluation horaire du Cushman.',
        limits,
        formulaText: 'Somme 0–21 pts (7 items × 0–3). < 7 contrôlé · 7–14 modéré · > 14 sévère.',
      };
    }

    return {
      status: 'ok',
      value: `${score} / 21`,
      severity: 'critical',
      headline: 'Sevrage SÉVÈRE (> 14) — Haut risque de Delirium Tremens / convulsions !',
      interpretation:
        'Urgence médicale : benzodiazépines IV titrées à forte dose sur scope (oxymétrie, vigilance), bilan complet (glycémie, iono, Mg²⁺, TDM cérébral si doute trauma/confusion inhabituelle) et avis réanimation si agitation réfractaire.',
      limits,
      formulaText: 'Somme 0–21 pts (7 items × 0–3). < 7 contrôlé · 7–14 modéré · > 14 sévère.',
    };
  },
};

export const CALC_NIHSS: CalculatorBrick = {
  id: 'calc-nihss',
  type: 'calculator',
  module: 'scores',
  category: 'gravite',
  callableInline: true,
  title: 'Score NIHSS (AVC aigu — 15 items)',
  shortTitle: 'NIHSS (AVC)',
  subtitle: 'Quantifie le déficit neurologique d’un AVC ischémique aigu (0 à 42 pts · Brott 1989)',
  keywords: ['nihss', 'avc', 'stroke', 'thrombolyse', 'thrombectomie', 'deficit', 'neuro', 'brott'],
  specialties: ['neuro', 'rea-anesth'],
  contexts: ['urgences', 'rea-bloc'],
  population: 'adult',
  isDemoPhase0: true,
  sources: [
    {
      title: 'Measurements of acute cerebral infarction: a clinical examination scale',
      organizationOrJournal: 'Stroke (Brott T et al.)',
      publicationYear: 1989,
      evidenceType: 'article-princeps',
      pmidOrDoi: '2749846',
    },
  ],
  lastVerifiedAt: '2026-12-28',
  fields: [
    { kind: 'select', id: 'i1a', label: '1a · Vigilance', defaultValue: '0', options: [{ value: '0', label: 'Vigilant', badge: '0' }, { value: '1', label: 'Somnolent (réveillable)', badge: '+1' }, { value: '2', label: 'Stuporeux (stimulation répétée)', badge: '+2' }, { value: '3', label: 'Coma', badge: '+3' }] },
    { kind: 'select', id: 'i1b', label: '1b · Questions (mois & âge)', defaultValue: '0', options: [{ value: '0', label: '2 bonnes réponses', badge: '0' }, { value: '1', label: '1 bonne réponse', badge: '+1' }, { value: '2', label: '0 bonne réponse', badge: '+2' }] },
    { kind: 'select', id: 'i1c', label: '1c · Ordres simples (yeux & main)', defaultValue: '0', options: [{ value: '0', label: '2 ordres exécutés', badge: '0' }, { value: '1', label: '1 ordre exécuté', badge: '+1' }, { value: '2', label: '0 ordre exécuté', badge: '+2' }] },
    { kind: 'select', id: 'i2', label: '2 · Oculomotricité', defaultValue: '0', options: [{ value: '0', label: 'Normale', badge: '0' }, { value: '1', label: 'Parésie partielle du regard', badge: '+1' }, { value: '2', label: 'Déviation forcée du regard', badge: '+2' }] },
    { kind: 'select', id: 'i3', label: '3 · Champ visuel', defaultValue: '0', options: [{ value: '0', label: 'Normal', badge: '0' }, { value: '1', label: 'Quadranopsie', badge: '+1' }, { value: '2', label: 'Hémianopsie latérale homonyme', badge: '+2' }, { value: '3', label: 'Cécité bilatérale', badge: '+3' }] },
    { kind: 'select', id: 'i4', label: '4 · Paralysie faciale', defaultValue: '0', options: [{ value: '0', label: 'Symétrique', badge: '0' }, { value: '1', label: 'Parésie mineure (sillon effacé)', badge: '+1' }, { value: '2', label: 'Parésie partielle inférieure', badge: '+2' }, { value: '3', label: 'Paralysie complète (hémi-face)', badge: '+3' }] },
    { kind: 'select', id: 'i5a', label: '5a · MS gauche (tenue 10 s)', defaultValue: '0', options: [{ value: '0', label: 'Normal (pas de chute)', badge: '0' }, { value: '1', label: 'Chute lente sans toucher le lit', badge: '+1' }, { value: '2', label: 'Effort contre pesanteur (touche lit)', badge: '+2' }, { value: '3', label: 'Pas d’effort contre pesanteur', badge: '+3' }, { value: '4', label: 'Aucun mouvement', badge: '+4' }] },
    { kind: 'select', id: 'i5b', label: '5b · MS droit (tenue 10 s)', defaultValue: '0', options: [{ value: '0', label: 'Normal (pas de chute)', badge: '0' }, { value: '1', label: 'Chute lente sans toucher le lit', badge: '+1' }, { value: '2', label: 'Effort contre pesanteur (touche lit)', badge: '+2' }, { value: '3', label: 'Pas d’effort contre pesanteur', badge: '+3' }, { value: '4', label: 'Aucun mouvement', badge: '+4' }] },
    { kind: 'select', id: 'i6a', label: '6a · MI gauche (tenue 5 s)', defaultValue: '0', options: [{ value: '0', label: 'Normal (pas de chute)', badge: '0' }, { value: '1', label: 'Chute lente sans toucher le lit', badge: '+1' }, { value: '2', label: 'Effort contre pesanteur (touche lit)', badge: '+2' }, { value: '3', label: 'Pas d’effort contre pesanteur', badge: '+3' }, { value: '4', label: 'Aucun mouvement', badge: '+4' }] },
    { kind: 'select', id: 'i6b', label: '6b · MI droit (tenue 5 s)', defaultValue: '0', options: [{ value: '0', label: 'Normal (pas de chute)', badge: '0' }, { value: '1', label: 'Chute lente sans toucher le lit', badge: '+1' }, { value: '2', label: 'Effort contre pesanteur (touche lit)', badge: '+2' }, { value: '3', label: 'Pas d’effort contre pesanteur', badge: '+3' }, { value: '4', label: 'Aucun mouvement', badge: '+4' }] },
    { kind: 'select', id: 'i7', label: '7 · Ataxie des membres', defaultValue: '0', options: [{ value: '0', label: 'Absente', badge: '0' }, { value: '1', label: '1 membre atteint', badge: '+1' }, { value: '2', label: '≥ 2 membres atteints', badge: '+2' }] },
    { kind: 'select', id: 'i8', label: '8 · Sensibilité', defaultValue: '0', options: [{ value: '0', label: 'Normale', badge: '0' }, { value: '1', label: 'Hypoesthésie légère/modérée', badge: '+1' }, { value: '2', label: 'Anesthésie sévère / totale', badge: '+2' }] },
    { kind: 'select', id: 'i9', label: '9 · Langage (aphasie)', defaultValue: '0', options: [{ value: '0', label: 'Normal', badge: '0' }, { value: '1', label: 'Aphasie légère à modérée', badge: '+1' }, { value: '2', label: 'Aphasie sévère', badge: '+2' }, { value: '3', label: 'Mutisme / aphasie globale', badge: '+3' }] },
    { kind: 'select', id: 'i10', label: '10 · Dysarthrie', defaultValue: '0', options: [{ value: '0', label: 'Normale', badge: '0' }, { value: '1', label: 'Légère à modérée', badge: '+1' }, { value: '2', label: 'Sévère / anarthrie', badge: '+2' }] },
    { kind: 'select', id: 'i11', label: '11 · Négligence / extinction', defaultValue: '0', options: [{ value: '0', label: 'Absente', badge: '0' }, { value: '1', label: 'Une modalité (visuelle/tactile/etc.)', badge: '+1' }, { value: '2', label: 'Héminegligence sévère / ≥ 2 modalités', badge: '+2' }] },
  ],
  compute: (values) => {
    const keys = ['i1a', 'i1b', 'i1c', 'i2', 'i3', 'i4', 'i5a', 'i5b', 'i6a', 'i6b', 'i7', 'i8', 'i9', 'i10', 'i11'];
    const total = keys.reduce((sum, k) => sum + Number(values[k] ?? 0), 0);

    let severity: 'low' | 'info' | 'moderate' | 'high' | 'critical' = 'low';
    let headline = 'Aucun déficit mesuré au NIHSS (0 pt)';
    let interpretation = 'Attention : un AVC de la fosse postérieure (vertige, ataxie du tronc, diplopie) peut avoir un NIHSS bas !';

    if (total >= 21) {
      severity = 'critical';
      headline = `AVC sévère (NIHSS ${total} / 42)`;
      interpretation = 'Alerte UNV maximale : suspicion d’occlusion proximale (angio-TDM/IRM immédiat, thrombectomie mécanique ± thrombolyse IV selon délais et CI ESO 2021).';
    } else if (total >= 16) {
      severity = 'high';
      headline = `AVC modéré à sévère (NIHSS ${total} / 42)`;
      interpretation = 'Vérifier l’éligibilité immédiate à la thrombolyse IV et à la thrombectomie mécanique (filière UNV).';
    } else if (total >= 5) {
      severity = 'moderate';
      headline = `AVC modéré (NIHSS ${total} / 42)`;
      interpretation = 'Évaluation neurovasculaire immédiate (thrombolyse IV ± thrombectomie si occlusion proximale).';
    } else if (total >= 1) {
      severity = 'info';
      headline = `AVC mineur (NIHSS ${total} / 42) — évaluer le caractère INVALIDANT`;
      interpretation = 'Selon ESO 2021, même un NIHSS bas peut justifier une thrombolyse si le déficit est fonctionnellement invalidant (ex. aphasie isolée, main dominante, hémianopsie).';
    }

    return {
      status: 'ok',
      value: `${total} / 42`,
      severity,
      headline,
      interpretation,
      limits: [
        'Sous-estime les AVC du territoire vertébro-basilaire (tronc cérébral / cervelet).',
        'Toujours consigner l’heure exacte de dernière vue normale et vérifier une glycémie capillaire.',
      ],
      formulaText: 'Somme des 15 sous-items NIHSS (0 à 42 pts · Brott, Stroke 1989).',
    };
  },
};

export const CALC_MODIFIED_FISHER: CalculatorBrick = {
  id: 'calc-modified-fisher',
  type: 'calculator',
  module: 'scores',
  category: 'gravite',
  callableInline: true,
  title: 'Score de Fisher modifié (HSA — Risque de vasospasme)',
  shortTitle: 'Fisher modifié',
  subtitle: 'Échelle scannographique prédisant le vasospasme symptomatique après HSA (Frontera 2006)',
  keywords: ['fisher', 'fisher modifie', 'hsa', 'vasospasme', 'hemorragie meningee', 'tdm', 'hiv', 'neurochir'],
  specialties: ['neuro', 'rea-anesth'],
  contexts: ['urgences', 'rea-bloc'],
  population: 'adult',
  isDemoPhase0: true,
  sources: [
    {
      title: 'Prediction of symptomatic vasospasm after subarachnoid hemorrhage: the modified Fisher scale',
      organizationOrJournal: 'Neurosurgery (Frontera JA et al.)',
      publicationYear: 2006,
      evidenceType: 'cohorte',
      pmidOrDoi: '16823296',
    },
  ],
  lastVerifiedAt: '2026-12-28',
  fields: [
    {
      kind: 'select',
      id: 'grade',
      label: 'Aspect au scanner cérébral (TDM non injecté)',
      defaultValue: '0',
      options: [
        { value: '0', label: 'Grade 0 · Aucune HSA et aucune hémorragie intraventriculaire (HIV)', badge: '0' },
        { value: '1', label: 'Grade 1 · HSA fine (< 1 mm), SANS HIV', badge: '1' },
        { value: '2', label: 'Grade 2 · HSA fine (< 1 mm), AVEC HIV', badge: '2' },
        { value: '3', label: 'Grade 3 · HSA épaisse (≥ 1 mm), SANS HIV', badge: '3' },
        { value: '4', label: 'Grade 4 · HSA épaisse (≥ 1 mm), AVEC HIV', badge: '4' },
      ],
    },
  ],
  compute: (values) => {
    const grade = Number(values.grade ?? 0);
    const details: Record<
      number,
      { severity: 'low' | 'info' | 'moderate' | 'high' | 'critical'; headline: string; risk: string; advice: string }
    > = {
      0: { severity: 'low', headline: 'Fisher modifié 0 — Risque minimal', risk: '≈ 0 – 3 %', advice: 'Aucun saignement visible au TDM (penser à la ponction lombaire si suspicion clinique forte et TDM > 6 h !).' },
      1: { severity: 'info', headline: 'Fisher modifié 1 — Risque faible', risk: '≈ 6 – 24 % (référence avec Grade 0)', advice: 'Surveillance clinique standard en filière neurovasculaire / neurochirurgie et nimodipine.' },
      2: { severity: 'moderate', headline: 'Fisher modifié 2 — Risque intermédiaire (OR 1,6)', risk: '≈ 15 – 33 %', advice: 'Hémorragie intraventriculaire associée : surveiller une hydrocéphalie aiguë et le risque de vasospasme.' },
      3: { severity: 'high', headline: 'Fisher modifié 3 — Risque élevé (OR 1,6)', risk: '≈ 33 – 35 %', advice: 'HSA épaisse ≥ 1 mm : surveillance rapprochée en réanimation / NRI (Doppler transcrânien, nimodipine).' },
      4: { severity: 'critical', headline: 'Fisher modifié 4 — Risque MAXIMAL de vasospasme (OR 2,2)', risk: '≈ 34 – 40 %+', advice: 'HSA épaisse + HIV : haut risque de vasospasme symptomatique et d’hydrocéphalie aiguë (surveillance continue, nimodipine, avis DVE).' },
    };

    const info = details[grade] ?? details[0]!;
    return {
      status: 'ok',
      value: `Grade ${grade}`,
      secondaryValues: [{ label: 'Risque vasospasme (cohorte)', value: info.risk }],
      severity: info.severity,
      headline: info.headline,
      interpretation: info.advice,
      limits: [
        'Complémentaire du score clinique WFNS : Fisher modifié évalue le TDM (vasospasme), WFNS évalue la clinique (pronostic).',
      ],
      formulaText: 'Grade 0–4 selon épaisseur HSA (< 1 vs ≥ 1 mm) et présence d’HIV (Frontera, Neurosurgery 2006).',
      suggestedToolIds: ['calc-wfns'],
    };
  },
};

export const CALC_SOFA: CalculatorBrick = {
  id: 'calc-sofa',
  type: 'calculator',
  module: 'scores',
  category: 'gravite',
  callableInline: true,
  title: 'Score SOFA (Sepsis-3 — 6 organes)',
  shortTitle: 'SOFA (Sepsis-3)',
  subtitle: 'Quantifie la défaillance multiviscérale (ΔSOFA ≥ 2 définit le sepsis · Singer, JAMA 2016)',
  keywords: ['sofa', 'sepsis', 'sepsis-3', 'choc septique', 'rea', 'organes', 'vincent', 'singer'],
  specialties: ['rea-anesth', 'infectio'],
  contexts: ['rea-bloc', 'urgences'],
  population: 'adult',
  isDemoPhase0: true,
  sources: [
    {
      title: 'The SOFA (Sepsis-related Organ Failure Assessment) score to describe organ dysfunction/failure',
      organizationOrJournal: 'Intensive Care Medicine (Vincent JL et al.)',
      publicationYear: 1996,
      evidenceType: 'article-princeps',
      pmidOrDoi: '8844239',
    },
    {
      title: 'The Third International Consensus Definitions for Sepsis and Septic Shock (Sepsis-3)',
      organizationOrJournal: 'JAMA (Singer M et al.)',
      publicationYear: 2016,
      evidenceType: 'recommandation',
      pmidOrDoi: '26903338',
    },
  ],
  lastVerifiedAt: '2026-12-28',
  fields: [
    {
      kind: 'select',
      id: 'resp',
      label: '1 · Respiratoire (PaO₂ / FiO₂ en mmHg)',
      defaultValue: '0',
      options: [
        { value: '0', label: '≥ 400 mmHg', badge: '0' },
        { value: '1', label: '300 – 399 mmHg', badge: '+1' },
        { value: '2', label: '200 – 299 mmHg', badge: '+2' },
        { value: '3', label: '100 – 199 mmHg AVEC support ventilatoire', badge: '+3' },
        { value: '4', label: '< 100 mmHg AVEC support ventilatoire', badge: '+4' },
      ],
    },
    {
      kind: 'select',
      id: 'coag',
      label: '2 · Coagulation (Plaquettes)',
      defaultValue: '0',
      options: [
        { value: '0', label: '≥ 150 G/L', badge: '0' },
        { value: '1', label: '100 – 149 G/L', badge: '+1' },
        { value: '2', label: '50 – 99 G/L', badge: '+2' },
        { value: '3', label: '20 – 49 G/L', badge: '+3' },
        { value: '4', label: '< 20 G/L', badge: '+4' },
      ],
    },
    {
      kind: 'select',
      id: 'liver',
      label: '3 · Foie (Bilirubine totale)',
      defaultValue: '0',
      options: [
        { value: '0', label: '< 20 µmol/L (< 1,2 mg/dL)', badge: '0' },
        { value: '1', label: '20 – 32 µmol/L (1,2 – 1,9 mg/dL)', badge: '+1' },
        { value: '2', label: '33 – 101 µmol/L (2,0 – 5,9 mg/dL)', badge: '+2' },
        { value: '3', label: '102 – 204 µmol/L (6,0 – 11,9 mg/dL)', badge: '+3' },
        { value: '4', label: '> 204 µmol/L (≥ 12 mg/dL)', badge: '+4' },
      ],
    },
    {
      kind: 'select',
      id: 'cv',
      label: '4 · Cardiovasculaire (PAM / catécholamines µg/kg/min)',
      defaultValue: '0',
      options: [
        { value: '0', label: 'PAM ≥ 70 mmHg sans vasopresseur', badge: '0' },
        { value: '1', label: 'PAM < 70 mmHg sans vasopresseur', badge: '+1' },
        { value: '2', label: 'Dopamine ≤ 5 ou dobutamine (toute dose)', badge: '+2' },
        { value: '3', label: 'Noradrénaline ≤ 0,1 ou dopamine 5,1–15', badge: '+3' },
        { value: '4', label: 'Noradrénaline > 0,1 ou dopamine > 15', badge: '+4' },
      ],
    },
    {
      kind: 'select',
      id: 'cns',
      label: '5 · Neurologique (Score de Glasgow — GCS)',
      defaultValue: '0',
      options: [
        { value: '0', label: 'GCS 15', badge: '0' },
        { value: '1', label: 'GCS 13 – 14', badge: '+1' },
        { value: '2', label: 'GCS 10 – 12', badge: '+2' },
        { value: '3', label: 'GCS 6 – 9', badge: '+3' },
        { value: '4', label: 'GCS < 6', badge: '+4' },
      ],
    },
    {
      kind: 'select',
      id: 'renal',
      label: '6 · Rénal (Créatinine ou diurèse)',
      defaultValue: '0',
      options: [
        { value: '0', label: '< 110 µmol/L (< 1,2 mg/dL)', badge: '0' },
        { value: '1', label: '110 – 170 µmol/L (1,2 – 1,9 mg/dL)', badge: '+1' },
        { value: '2', label: '171 – 299 µmol/L (2,0 – 3,4 mg/dL)', badge: '+2' },
        { value: '3', label: '300 – 440 µmol/L OU diurèse < 500 mL/24 h', badge: '+3' },
        { value: '4', label: '> 440 µmol/L OU diurèse < 200 mL/24 h', badge: '+4' },
      ],
    },
  ],
  compute: (values) => {
    const score =
      Number(values.resp ?? 0) +
      Number(values.coag ?? 0) +
      Number(values.liver ?? 0) +
      Number(values.cv ?? 0) +
      Number(values.cns ?? 0) +
      Number(values.renal ?? 0);

    let severity: 'low' | 'moderate' | 'high' | 'critical' = 'low';
    let headline = `SOFA ${score} / 24 — Pas de défaillance majeure`;
    let interpretation = 'Rappel Sepsis-3 : si infection suspectée et augmentation aiguë ≥ 2 pts par rapport au SOFA de base → diagnostic de SEPSIS !';

    if (score >= 15) {
      severity = 'critical';
      headline = `SOFA ${score} / 24 — Défaillance multiviscérale gravissime`;
      interpretation = 'Mortalité hospitalière estimée très élevée (> 80 %) ; réanimation maximale / réévaluation continue des objectifs thérapeutiques.';
    } else if (score >= 10) {
      severity = 'critical';
      headline = `SOFA ${score} / 24 — Défaillance sévère`;
      interpretation = 'Risque vital majeur (~40–50 %+) : prise en charge urgente en réanimation, suivi de l’évolution quotidienne du score.';
    } else if (score >= 6) {
      severity = 'high';
      headline = `SOFA ${score} / 24 — Dysfonction d’organes marquée`;
      interpretation = 'Critère de gravité nette : surveillance continue, lactates, contrôle source infectieuse, optimisation hémodynamique et avis réa.';
    } else if (score >= 2) {
      severity = 'moderate';
      headline = `SOFA ${score} / 24 — Seuil Sepsis-3 atteint (si variation aiguë ΔSOFA ≥ 2)`;
      interpretation = 'Une augmentation aiguë ≥ 2 pts secondaire à une infection correspond à une mortalité hospitalière > 10 % (Sepsis-3, JAMA 2016).';
    }

    return {
      status: 'ok',
      value: `${score} / 24`,
      severity,
      headline,
      interpretation,
      limits: [
        'Toujours comparer au SOFA basal présumé (0 en l’absence de défaillance chronique connue).',
        'Rappel : les points 3 et 4 respiratoires exigent un support ventilatoire (VNI ou intubation).',
      ],
      formulaText: 'Somme des 6 sous-scores organiques (0 à 4 chacun · total 0 à 24). Sepsis-3 : ΔSOFA ≥ 2.',
      suggestedToolIds: ['calc-pf-ratio', 'calc-gcs', 'calc-qsofa'],
    };
  },
};

export const CALC_HNF: CalculatorBrick = {
  id: 'calc-hnf',
  type: 'calculator',
  module: 'scores',
  category: 'formule',
  toolKind: 'calcul',
  callableInline: true,
  title: 'Posologie HNF (IVSE / Calciparine) & Protamine',
  shortTitle: 'HNF (doses)',
  subtitle: 'Calcul bolus IV, entretien UI/h et vitesse seringue mL/h, Calciparine SC, verrou TIH et surveillance',
  keywords: [
    'hnf', 'heparine', 'non fractionnee', 'ivse', 'seringue electrique', 'calciparine',
    'bolus', 'debit', 'ml/h', 'tca', 'anti-xa', 'protamine', 'tih', 'plaquettes', 'anticoagulation',
  ],
  specialties: ['hemato', 'cardio', 'nephro', 'rea-anesth'],
  contexts: ['urgences', 'rea-bloc'],
  population: 'adult',
  isDemoPhase0: true,
  sources: [
    {
      title: 'Recommandations sur la surveillance des héparines et le diagnostic de TIH',
      organizationOrJournal: 'GFHT / ANSM',
      publicationYear: 2019,
      evidenceType: 'recommandation',
    },
    {
      title: '2019 ESC Guidelines for the diagnosis and management of acute pulmonary embolism',
      organizationOrJournal: 'European Heart Journal (ESC / ERS)',
      publicationYear: 2019,
      evidenceType: 'recommandation',
      pmidOrDoi: '10.1093/eurheartj/ehz405',
    },
    {
      title: '2023 ESC Guidelines for the management of acute coronary syndromes',
      organizationOrJournal: 'European Heart Journal (ESC)',
      publicationYear: 2023,
      evidenceType: 'recommandation',
      pmidOrDoi: '10.1093/eurheartj/ehad191',
    },
  ],
  lastVerifiedAt: '2026-12-28',
  fields: [
    {
      kind: 'select',
      id: 'molecule',
      label: 'Molécule / Voie d’administration',
      defaultValue: 'ivse',
      options: [
        { value: 'ivse', label: 'Héparine sodique IVSE', helper: 'Seringue électrique — choix de référence en urgence / réa / instable' },
        { value: 'calciparine', label: 'Héparine calcique SC (Calciparine)', helper: 'Flacon/seringue 25 000 UI/mL (= 5 000 UI / 0,2 mL)' },
      ],
    },
    {
      kind: 'select',
      id: 'indication',
      label: 'Indication clinique',
      defaultValue: 'mtev',
      options: [
        { value: 'mtev', label: 'Curatif MTEV (EP / TVP)', helper: 'IVSE : bolus 80 UI/kg puis 18 UI/kg/h' },
        { value: 'sca', label: 'Curatif SCA / Cardiologie', helper: 'IVSE : bolus 60 UI/kg (max 4 000 UI) puis 12 UI/kg/h (max 1 000 UI/h)' },
        { value: 'curatif-sans-bolus', label: 'Curatif IVSE sans bolus', helper: 'Risque hémorragique / relais : 18 UI/kg/h (15–18 UI/kg/h selon contexte)' },
        { value: 'preventif-sc', label: 'Préventif SC (ClCr < 30 mL/min)', helper: 'Calciparine 5 000 UI (0,2 mL) × 2 à 3/j' },
      ],
    },
    {
      kind: 'number',
      id: 'weight',
      label: 'Poids réel du patient',
      helper: 'Requis pour tout schéma curatif (non requis en préventif SC fixe)',
      canonicalUnit: 'kg',
      selectableUnits: ['kg'],
      min: 30,
      max: 200,
      step: 1,
      placeholder: 'ex. 70',
      required: false,
    },
    {
      kind: 'select',
      id: 'syringeConc',
      label: 'Concentration de la seringue IVSE',
      helper: 'Sert uniquement à convertir UI/h en vitesse mL/h',
      defaultValue: '500',
      options: [
        { value: '500', label: '500 UI/mL (standard)', helper: '25 000 UI (5 mL) + 45 mL NaCl 0,9 % = 50 mL' },
        { value: '400', label: '400 UI/mL', helper: '20 000 UI (4 mL) + 46 mL NaCl 0,9 % = 50 mL' },
        { value: '200', label: '200 UI/mL (petite dose)', helper: '10 000 UI (2 mL) + 48 mL NaCl 0,9 % = 50 mL' },
      ],
    },
    {
      kind: 'boolean',
      id: 'historyHit',
      label: 'Antécédent de TIH (Thrombopénie Induite par l’Héparine) ?',
      pointsBadge: 'CI',
    },
  ],
  compute: (values) => {
    const molecule = String(values.molecule ?? 'ivse');
    const indication = String(values.indication ?? 'mtev');
    const weight = values.weight;
    const conc = Number(values.syringeConc ?? 500);
    const historyHit = Boolean(values.historyHit);

    if (historyHit) {
      return {
        status: 'ok',
        value: 'CONTRE-INDIQUÉ',
        severity: 'critical',
        headline: 'CONTRE-INDICATION ABSOLUE — Antécédent de TIH !',
        interpretation:
          'Ne prescrire NI HNF NI HBPM. Recourir à un anticoagulant non héparinique (argatroban, danaparoïde, bivalirudine ou fondaparinux selon indication et avis hémostase).',
        limits: ['Vérifier également tout saignement actif grave avant anticoagulation.'],
        formulaText: 'Antécédent documenté de TIH = contre-indication absolue à toutes les héparines.',
      };
    }

    const plateletsInfo = 'NFS avant J0 puis 2×/semaine pendant 1 mois (risque TIH PLUS élevé sous HNF que HBPM)';
    const protamineInfo = '1 mg neutralise ~100 UI d’HNF récente (2–3 dernières h) · IV lente ≥ 10 min (max 50 mg)';

    if (indication === 'preventif-sc') {
      return {
        status: 'ok',
        value: '5 000 UI × 2 à 3/j',
        unit: 'SC',
        secondaryValues: [
          { label: 'Volume Calciparine (25 000 UI/mL)', value: '0,2 mL SC toutes les 8 à 12 h' },
          { label: 'Surveillance TCA / anti-Xa', value: 'Pas de contrôle systématique en préventif' },
          { label: 'Plaquettes (TIH)', value: plateletsInfo },
          { label: 'Antidote (Protamine)', value: protamineInfo },
        ],
        severity: 'info',
        headline: 'Prophylaxie par Calciparine SC (adaptée si ClCr < 30 mL/min)',
        interpretation:
          'Schéma fixe usuel : 5 000 UI (0,2 mL) SC × 2/j (risque modéré) ou × 3/j (risque élevé / chirurgie / réanimation).',
        limits: [
          'En cas de poids extrême (< 45 kg ou > 100 kg), adapter avec avis spécialisé.',
          'Penser à la surveillance plaquettaire bihebdomadaire (risque TIH).',
        ],
        formulaText: 'Préventif SC : Héparine calcique 5 000 UI (= 0,2 mL à 25 000 UI/mL) × 2–3/j.',
        suggestedToolIds: ['calc-4t-hit'],
      };
    }

    if (typeof weight !== 'number') {
      return { status: 'incomplete', missingLabels: ['Poids réel (kg)'] };
    }

    if (molecule === 'ivse') {
      let bolusUi = 0;
      let rateUiH = 0;
      let label = '';
      let cappedNote = '';

      if (indication === 'mtev') {
        bolusUi = Math.round((weight * 80) / 100) * 100;
        rateUiH = Math.round((weight * 18) / 50) * 50;
        label = 'MTEV (EP / TVP)';
      } else if (indication === 'sca') {
        const rawBolus = Math.round((weight * 60) / 100) * 100;
        const rawRate = Math.round((weight * 12) / 50) * 50;
        bolusUi = Math.min(4000, rawBolus);
        rateUiH = Math.min(1000, rawRate);
        label = 'SCA / Cardiologie';
        if (rawBolus > 4000 || rawRate > 1000) {
          cappedNote = ' (doses plafonnées selon ESC 2023)';
        }
      } else {
        bolusUi = 0;
        rateUiH = Math.round((weight * 18) / 50) * 50;
        label = 'Curatif sans bolus';
      }

      const flowMlH = rateUiH / conc;
      const bolusMlStd = bolusUi / 5000;
      const prepText =
        conc === 500
          ? '5 mL HNF (5 000 UI/mL) + 45 mL NaCl 0,9 % = 50 mL'
          : conc === 400
            ? '4 mL HNF (5 000 UI/mL) + 46 mL NaCl 0,9 % = 50 mL'
            : '2 mL HNF (5 000 UI/mL) + 48 mL NaCl 0,9 % = 50 mL';

      return {
        status: 'ok',
        value: `${rateUiH.toLocaleString('fr-FR')} UI/h`,
        unit: `${flowMlH.toFixed(1).replace('.', ',')} mL/h`,
        secondaryValues: [
          {
            label: 'Bolus IV direct',
            value:
              bolusUi > 0
                ? `${bolusUi.toLocaleString('fr-FR')} UI (≈ ${bolusMlStd.toFixed(2).replace('.', ',')} mL de flacon 5 000 UI/mL)`
                : 'Aucun bolus (débuter directement à l’IVSE)',
          },
          {
            label: `Vitesse IVSE (à ${conc} UI/mL)`,
            value: `${flowMlH.toFixed(1).replace('.', ',')} mL/h`,
          },
          { label: 'Préparation seringue 50 mL', value: prepText },
          { label: '1er contrôle H4–H6', value: 'Anti-Xa 0,3–0,7 UI/mL (ou TCA 1,5–2,5 × témoin)' },
          { label: 'Plaquettes (TIH)', value: plateletsInfo },
          { label: 'Antidote (Protamine)', value: protamineInfo },
        ],
        severity: indication === 'sca' && cappedNote ? 'moderate' : 'low',
        headline: `HNF IVSE ${label}${cappedNote} : ${bolusUi > 0 ? `bolus ${bolusUi.toLocaleString('fr-FR')} UI puis ` : ''}${rateUiH.toLocaleString('fr-FR')} UI/h`,
        interpretation:
          'Régler la seringue électrique à la vitesse indiquée après purge de la tubulure. Contrôle biologique impératif à H4–H6 (et après chaque modification de débit), puis quotidien dès 2 contrôles dans la cible.',
        limits: [
          'Toujours vérifier la concentration exacte des flacons disponibles dans le service (risque d’erreur ×5 entre 5 000 UI/mL et 25 000 UI/mL !).',
          'Adapter l’anti-Xa/TCA selon le protocole local de l’établissement.',
        ],
        formulaText:
          indication === 'mtev'
            ? 'MTEV : bolus 80 UI/kg puis 18 UI/kg/h · vitesse (mL/h) = débit (UI/h) / concentration (UI/mL).'
            : indication === 'sca'
              ? 'SCA : bolus 60 UI/kg (max 4 000 UI) puis 12 UI/kg/h (max 1 000 UI/h) · ESC 2023.'
              : 'Sans bolus : 18 UI/kg/h (adapter 15–18 UI/kg/h selon risque hémorragique).',
        suggestedToolIds: ['calc-4t-hit'],
      };
    }

    // Héparine calcique SC curative (Calciparine)
    const dosePerInj = Math.round((weight * 250) / 500) * 500;
    const volMl = dosePerInj / 25000;
    return {
      status: 'ok',
      value: `${dosePerInj.toLocaleString('fr-FR')} UI × 2/j`,
      unit: 'SC',
      secondaryValues: [
        { label: 'Volume par injection (25 000 UI/mL)', value: `${volMl.toFixed(2).replace('.', ',')} mL SC toutes les 12 h` },
        { label: 'Dose totale / 24 h', value: `${(dosePerInj * 2).toLocaleString('fr-FR')} UI/j (500 UI/kg/j)` },
        { label: 'Contrôle biologique', value: 'Anti-Xa 0,3–0,7 UI/mL (ou TCA) à H6 après la 2e inj. (mi-intervalle)' },
        { label: 'Plaquettes (TIH)', value: plateletsInfo },
        { label: 'Antidote (Protamine)', value: protamineInfo },
      ],
      severity: indication === 'sca' ? 'high' : 'low',
      headline:
        indication === 'sca'
          ? `Calciparine SC : ${dosePerInj.toLocaleString('fr-FR')} UI × 2/j (IVSE préférée en phase aiguë de SCA)`
          : `Calciparine SC curative : ${dosePerInj.toLocaleString('fr-FR')} UI (${volMl.toFixed(2).replace('.', ',')} mL) × 2/j`,
      interpretation:
        indication === 'sca'
          ? 'En phase aiguë de SCA, la voie IVSE est nettement préférée (meilleure maniabilité et biodisponibilité). La dose ci-dessus est le schéma SC de relais/alternative.'
          : 'Alternative sous-cutanée à l’IVSE en l’absence de voie veineuse ou hors instabilité hémodynamique. Réaliser un contrôle anti-Xa/TCA à mi-intervalle (H6 après la 2e injection).',
      limits: [
        'Biodisponibilité SC variable en cas d’œdèmes, de choc ou d’obésité morbide : préférer l’IVSE.',
        'Vérifier la présentation Calciparine (25 000 UI/mL = 5 000 UI pour 0,2 mL).',
      ],
      formulaText: 'Calciparine curative : 250 UI/kg SC × 2/j (soit 500 UI/kg/j), arrondi à 500 UI.',
      suggestedToolIds: ['calc-4t-hit'],
    };
  },
};

export const CALC_PLASMIC: CalculatorBrick = {
  id: 'calc-plasmic',
  type: 'calculator',
  module: 'scores',
  category: 'probabilite',
  toolKind: 'score',
  callableInline: true,
  title: 'Score PLASMIC (Suspicion de PTT / ADAMTS13 < 10 %)',
  shortTitle: 'PLASMIC (PTT)',
  subtitle: 'Probabilité de déficit sévère en ADAMTS13 devant une microangiopathie thrombotique (MAT)',
  keywords: [
    'plasmic', 'ptt', 'ttp', 'mat', 'microangiopathie', 'adamts13', 'schizocytes',
    'hemolyse', 'thrombopenie', 'echanges plasmatiques', 'plaquettes', 'shu',
  ],
  specialties: ['hemato', 'rea-anesth', 'nephro'],
  contexts: ['urgences', 'rea-bloc'],
  population: 'adult',
  isDemoPhase0: true,
  sources: [
    {
      title: 'Derivation and external validation of the PLASMIC score for rapid assessment of adults with thrombotic microangiopathies: a cohort study',
      organizationOrJournal: 'The Lancet Haematology (Bendapudi PK et al.)',
      publicationYear: 2017,
      evidenceType: 'cohorte',
      pmidOrDoi: '28259520',
    },
  ],
  lastVerifiedAt: '2026-12-28',
  fields: [
    { kind: 'boolean', id: 'platelets', label: 'Plaquettes < 30 G/L', pointsBadge: '+1' },
    {
      kind: 'boolean',
      id: 'hemolysis',
      label: 'Hémolyse biologique',
      helper: 'Réticulocytes > 2,5 %, haptoglobine indosable ou bilirubine indirecte > 34 µmol/L (> 2 mg/dL)',
      pointsBadge: '+1',
    },
    { kind: 'boolean', id: 'noCancer', label: 'Absence de cancer actif (hors traitement curatif > 1 an)', pointsBadge: '+1' },
    { kind: 'boolean', id: 'noTransplant', label: 'Absence de greffe d’organe solide ou de cellules souches', pointsBadge: '+1' },
    { kind: 'boolean', id: 'mcv', label: 'VGM < 90 fL', pointsBadge: '+1' },
    { kind: 'boolean', id: 'inr', label: 'INR < 1,5', pointsBadge: '+1' },
    { kind: 'boolean', id: 'creat', label: 'Créatinine < 177 µmol/L (< 20 mg/L / < 2,0 mg/dL)', pointsBadge: '+1' },
  ],
  compute: (values) => {
    const score =
      (values.platelets ? 1 : 0) +
      (values.hemolysis ? 1 : 0) +
      (values.noCancer ? 1 : 0) +
      (values.noTransplant ? 1 : 0) +
      (values.mcv ? 1 : 0) +
      (values.inr ? 1 : 0) +
      (values.creat ? 1 : 0);

    if (score >= 6) {
      return {
        status: 'ok',
        value: `${score} / 7`,
        severity: 'critical',
        headline: `PLASMIC ${score}/7 — Risque ÉLEVÉ de PTT (~72 % ADAMTS13 < 10 %)`,
        interpretation:
          'URGENCE VITALE : prélever immédiatement l’activité ADAMTS13 (AVANT toute transfusion de plasma !), puis démarrer sans attendre échanges plasmatiques + corticoïdes + avis réa / hémato / CNR-MAT. NE PAS transfuser de plaquettes (risque de thrombose microvasculaire fatale).',
        limits: [
          'Validé chez l’adulte présentant une thrombopénie + anémie hémolytique microangiopathique (schizocytes).',
          'Ne doit jamais retarder le traitement probabiliste si la clinique est typique.',
        ],
        formulaText: 'Somme de 7 critères objectifs (1 pt chacun). Faible 0–4 · Intermédiaire 5 · Élevé 6–7.',
      };
    }

    if (score === 5) {
      return {
        status: 'ok',
        value: '5 / 7',
        severity: 'high',
        headline: 'PLASMIC 5/7 — Risque INTERMÉDIAIRE de PTT (~6–24 % ADAMTS13 < 10 %)',
        interpretation:
          'Prélever ADAMTS13 avant tout plasma, rechercher activement une autre cause de MAT (SHU, grossesse/HELLP, sepsis/CIVD, médicaments, cancer, HTA maligne) et demander un avis hématologique / réa urgent.',
        limits: ['Un score intermédiaire n’exclut pas un PTT aigu : réévaluer rapidement la cinétique clinique et biologique.'],
        formulaText: 'Somme de 7 critères objectifs (1 pt chacun). Faible 0–4 · Intermédiaire 5 · Élevé 6–7.',
      };
    }

    return {
      status: 'ok',
      value: `${score} / 7`,
      severity: 'info',
      headline: `PLASMIC ${score}/7 — Risque FAIBLE de PTT (< 4 %)`,
      interpretation:
        'Un déficit sévère en ADAMTS13 est peu probable : orienter en priorité vers un diagnostic différentiel de MAT (SHU, CIVD/sepsis, HTA maligne, HELLP, cancer métastatique, toxique).',
      limits: ['Prudence si tableau atypique ou absence d’autre étiologie claire : avis spécialisé recommandé.'],
      formulaText: 'Somme de 7 critères objectifs (1 pt chacun). Faible 0–4 · Intermédiaire 5 · Élevé 6–7.',
    };
  },
};

export const CALC_CANADIAN_CSPINE: CalculatorBrick = {
  id: 'calc-canadian-cspine',
  type: 'calculator',
  module: 'scores',
  category: 'decision',
  toolKind: 'score',
  callableInline: true,
  title: 'Canadian C-Spine Rule (Rachis cervical traumatique)',
  shortTitle: 'C-Spine Rule',
  subtitle: 'Évalue l’indication d’imagerie cervicale chez l’adulte alerte (GCS 15) et stable (Stiell JAMA 2001 / NEJM 2003)',
  keywords: ['c-spine', 'cspine', 'canadian', 'rachis cervical', 'cervical', 'trauma', 'collier', 'tdm', 'nexus'],
  specialties: ['trauma', 'neuro'],
  contexts: ['urgences', 'rea-bloc'],
  population: 'adult',
  isDemoPhase0: true,
  sources: [
    {
      title: 'The Canadian C-Spine Rule for radiography in alert and stable trauma patients',
      organizationOrJournal: 'JAMA (Stiell IG et al.)',
      publicationYear: 2001,
      evidenceType: 'cohorte',
    },
    {
      title: 'The Canadian C-Spine Rule versus the NEXUS Low-Risk Criteria in patients with trauma',
      organizationOrJournal: 'New England Journal of Medicine (Stiell IG et al.)',
      publicationYear: 2003,
      evidenceType: 'cohorte',
    },
  ],
  lastVerifiedAt: '2026-12-29',
  fields: [
    {
      kind: 'boolean',
      id: 'highRisk',
      label: '1. Facteur HAUT RISQUE présent (âge ≥ 65 ans, mécanisme dangereux*, OU paresthésies des extrémités) ?',
      helper: '*Chute ≥ 1 m / 5 marches, charge axiale, AVP ≥ 100 km/h / tonneau / éjection, vélo/moto.',
      pointsBadge: 'Haut risque',
    },
    {
      kind: 'boolean',
      id: 'lowRiskPresent',
      label: '2. Facteur BAS RISQUE autorisant la mobilisation (choc arrière simple, position assise aux urgences, marche possible, douleur retardée, OU absence de douleur médiane) ?',
      pointsBadge: 'Bas risque',
    },
    {
      kind: 'boolean',
      id: 'canRotate45',
      label: '3. Patient capable de tourner activement la tête de 45° à droite ET à gauche ?',
      pointsBadge: 'Rotation 45°',
    },
  ],
  compute: (v) => {
    const highRisk = Boolean(v.highRisk);
    const lowRiskPresent = Boolean(v.lowRiskPresent);
    const canRotate45 = Boolean(v.canRotate45);

    if (highRisk) {
      return {
        status: 'ok',
        value: 'IMAGERIE',
        severity: 'high',
        headline: 'Imagerie du rachis cervical INDIQUÉE (facteur haut risque présent)',
        interpretation:
          'Maintenir la protection cervicale et réaliser un TDM du rachis cervical (meilleure sensibilité que la radiographie standard chez l’adulte à haut risque).',
        limits: ['Applicable uniquement aux patients alertes (GCS 15) et stables, sans ATCD de pathologie rachidienne grave.'],
        formulaText: 'Étape 1 positive (≥ 65 ans, mécanisme dangereux ou paresthésies) → Imagerie obligatoire.',
      };
    }

    if (!lowRiskPresent) {
      return {
        status: 'ok',
        value: 'IMAGERIE',
        severity: 'moderate',
        headline: 'Imagerie du rachis cervical INDIQUÉE (aucun critère bas risque permettant le test de rotation)',
        interpretation:
          'Ne pas mobiliser activement le rachis : réaliser une imagerie cervicale (TDM ou radiographies selon protocole local).',
        limits: ['Vérifier l’absence d’intoxication aiguë ou de lésion distractive majeure.'],
        formulaText: 'Étape 2 négative (pas de facteur de bas risque) → Imagerie.',
      };
    }

    if (!canRotate45) {
      return {
        status: 'ok',
        value: 'IMAGERIE',
        severity: 'moderate',
        headline: 'Imagerie du rachis cervical INDIQUÉE (rotation active < 45°)',
        interpretation:
          'Incapacité de rotation active indolore ≥ 45° des deux côtés → imagerie cervicale indiquée.',
        limits: ['Ne jamais forcer la mobilisation passive !'],
        formulaText: 'Étape 3 négative (rotation < 45°) → Imagerie.',
      };
    }

    return {
      status: 'ok',
      value: 'AUCUNE',
      severity: 'low',
      headline: 'AUCUNE imagerie cervicale indiquée (sensibilité ≈ 99–100 %)',
      interpretation:
        'Retrait du collier cervical possible en sécurité chez un patient alerte (GCS 15), stable, sans intoxication ni déficit.',
      limits: ['Ne s’applique pas aux < 16 ans, GCS < 15, grossesse ou trauma > 48 h.'],
      formulaText: 'Pas de haut risque + critère bas risque + rotation active ≥ 45° D/G → Pas d’imagerie.',
    };
  },
};

export const CALC_RCVS2: CalculatorBrick = {
  id: 'calc-rcvs2',
  type: 'calculator',
  module: 'scores',
  category: 'probabilite',
  toolKind: 'score',
  callableInline: true,
  title: 'Score RCVS₂ (Syndrome de vasoconstriction cérébrale réversible)',
  shortTitle: 'Score RCVS₂',
  subtitle: 'Probabilité de SVCR (RCVS) devant une artériopathie intracrânienne / céphalée en coup de tonnerre (Rocha, Neurology 2019)',
  keywords: [
    'rcvs',
    'rcvs2',
    'svcr',
    'vasoconstriction',
    'tonnerre',
    'thunderclap',
    'cephalee',
    'hsa',
    'vascularite',
    'pacns',
    'rocha',
    'neuro',
  ],
  specialties: ['neuro', 'rea-anesth'],
  contexts: ['urgences', 'rea-bloc'],
  population: 'adult',
  isDemoPhase0: true,
  sources: [
    {
      title: 'RCVS₂ score and diagnostic approach for reversible cerebral vasoconstriction syndrome',
      organizationOrJournal: 'Neurology (Rocha EA et al.)',
      publicationYear: 2019,
      evidenceType: 'cohorte',
    },
  ],
  lastVerifiedAt: '2026-12-30',
  fields: [
    {
      kind: 'boolean',
      id: 'thunderclap',
      label: 'Céphalée en coup de tonnerre (unique ou récurrente, pic < 1 min)',
      pointsBadge: '+5',
    },
    {
      kind: 'boolean',
      id: 'carotid',
      label: 'Atteinte de la carotide interne intracrânienne à l’imagerie',
      pointsBadge: '−2',
    },
    {
      kind: 'boolean',
      id: 'trigger',
      label: 'Facteur déclenchant vasoconstricteur (ISRS/IRSNA, triptan, sympathomimétique, cannabis/cocaïne, post-partum, effort/orgasme)',
      pointsBadge: '+3',
    },
    {
      kind: 'boolean',
      id: 'female',
      label: 'Sexe féminin',
      pointsBadge: '+1',
    },
    {
      kind: 'boolean',
      id: 'sah',
      label: 'Hémorragie sous-arachnoïdienne corticale / convexitale à l’imagerie',
      pointsBadge: '+1',
    },
  ],
  compute: (values) => {
    let score = 0;
    if (values.thunderclap) score += 5;
    if (values.carotid) score -= 2;
    if (values.trigger) score += 3;
    if (values.female) score += 1;
    if (values.sah) score += 1;

    if (score >= 5) {
      return {
        status: 'ok',
        value: score,
        unit: 'pts (−2 à +10)',
        severity: 'high',
        headline: 'Haute probabilité de SVCR / RCVS (score ≥ 5)',
        interpretation:
          'Spécificité ≈ 99 % et sensibilité ≈ 90 % pour distinguer le SVCR des autres artériopathies intracrâniennes (dont la vascularite primitive du SNC). Arrêt immédiat de tout vasoconstricteur, pas de corticoïdes, imagerie vasculaire de contrôle à 12 semaines (réversibilité).',
        limits: [
          'Ne dispense JAMAIS d’exclure d’abord une HSA anévrismale (TDM sans IV < 6 h ± PL), une TVC ou une dissection cervicale.',
        ],
        formulaText: 'RCVS₂ = +5 (tonnerre) −2 (carotide interne) +3 (déclencheur) +1 (femme) +1 (HSA corticale).',
      };
    }

    if (score >= 3) {
      return {
        status: 'ok',
        value: score,
        unit: 'pts (−2 à +10)',
        severity: 'moderate',
        headline: 'Probabilité intermédiaire (score 3–4) : SVCR possible',
        interpretation:
          'Zone grise diagnostique. Écarter une vascularite primitive du SNC (PACNS — IRM paroi vasculaire, PL) et une autre artériopathie ; répéter l’imagerie vasculaire à J7–J14 puis à M3 (la vasoconstriction est souvent retardée).',
        limits: [
          'En cas de doute persistant entre SVCR et vascularite, avis neurologique spécialisé indispensable avant toute corticothérapie.',
        ],
        formulaText: 'RCVS₂ = +5 (tonnerre) −2 (carotide interne) +3 (déclencheur) +1 (femme) +1 (HSA corticale).',
      };
    }

    return {
      status: 'ok',
      value: score,
      unit: 'pts (−2 à +10)',
      severity: 'low',
      headline: 'Faible probabilité de SVCR (score ≤ 2)',
      interpretation:
        'Un score ≤ 2 exclut très fortement un SVCR (spécificité proche de 100 % dans la cohorte de validation). Rechercher activement une vascularite primitive du SNC, une dissection, de l’athérome intracrânien ou une HSA anévrismale.',
      limits: [
        'Outil conçu chez des patients présentant une artériopathie intracrânienne suspecte : interpréter toujours avec le tableau clinique et l’imagerie.',
      ],
      formulaText: 'RCVS₂ = +5 (tonnerre) −2 (carotide interne) +3 (déclencheur) +1 (femme) +1 (HSA corticale).',
    };
  },
};

export const URGENCES_REA_CALCULATORS: CalculatorBrick[] = [
  CALC_GENEVA_SIMPLIFIED,
  CALC_PERC,
  CALC_YEARS_PE,
  CALC_CCHR,
  CALC_CANADIAN_CSPINE,
  CALC_WFNS,
  CALC_MODIFIED_FISHER,
  CALC_PECARN_HEAD,
  CALC_NIHSS,
  CALC_CUSHMAN,
  CALC_HBPM,
  CALC_HNF,
  CALC_PLASMIC,
  CALC_4T_HIT,
  CALC_CHA2DS2_VA,
  CALC_GCS,
  CALC_QSOFA,
  CALC_SOFA,
  CALC_RCVS2,
];
