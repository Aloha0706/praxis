/**
 * Moteur pur — Module Transfusion au lit du patient (contrôle ultime EFS / ANSM).
 * 1) Carte Beth-Vincent interactive (logique ABO exacte pour Concentré de Globules Rouges / CGR)
 * 2) Scénarios d'entraînement (« Pêcher » : transfuser vs stopper avec pièges d'identité/ABO)
 * 3) Complications transfusionnelles & CAT (incluant comparatif TACO vs TRALI)
 */

export type AboGroup = 'O' | 'A' | 'B' | 'AB';

export interface AgglutinationState {
  antiA: boolean;
  antiB: boolean;
}

export interface RbcCompatibilityResult {
  compatible: boolean;
  patientGroup: AboGroup;
  donorGroup: AboGroup;
  patientAntibodies: string;
  donorAntigens: string;
  explanation: string;
}

export function inferAboFromAgglutination(state: AgglutinationState): AboGroup {
  if (state.antiA && state.antiB) return 'AB';
  if (state.antiA && !state.antiB) return 'A';
  if (!state.antiA && state.antiB) return 'B';
  return 'O';
}

export function getAboDetails(group: AboGroup): {
  antigens: string;
  antibodies: string;
  reactionHint: string;
} {
  switch (group) {
    case 'O':
      return {
        antigens: 'Aucun (ni A ni B)',
        antibodies: 'Anti-A ET Anti-B naturels',
        reactionHint: 'Aucune agglutination (Anti-A − / Anti-B −)',
      };
    case 'A':
      return {
        antigens: 'Antigène A',
        antibodies: 'Anti-B naturels',
        reactionHint: 'Agglutine en Anti-A uniquement (Anti-A + / Anti-B −)',
      };
    case 'B':
      return {
        antigens: 'Antigène B',
        antibodies: 'Anti-A naturels',
        reactionHint: 'Agglutine en Anti-B uniquement (Anti-A − / Anti-B +)',
      };
    case 'AB':
      return {
        antigens: 'Antigènes A ET B',
        antibodies: 'Aucun (ni Anti-A ni Anti-B)',
        reactionHint: 'Agglutine partout (Anti-A + / Anti-B +)',
      };
  }
}

/**
 * Règle de compatibilité CGR (hématies) :
 * Le donneur ne doit PAS apporter d'antigène (A ou B) correspondant aux anticorps du receveur.
 */
export function checkRbcCompatibility(
  patientGroup: AboGroup,
  donorGroup: AboGroup,
): RbcCompatibilityResult {
  const compatibleMap: Record<AboGroup, AboGroup[]> = {
    O: ['O'],
    A: ['A', 'O'],
    B: ['B', 'O'],
    AB: ['O', 'A', 'B', 'AB'],
  };
  const compatible = compatibleMap[patientGroup].includes(donorGroup);
  const pInfo = getAboDetails(patientGroup);
  const dInfo = getAboDetails(donorGroup);

  return {
    compatible,
    patientGroup,
    donorGroup,
    patientAntibodies: pInfo.antibodies,
    donorAntigens: dInfo.antigens,
    explanation: compatible
      ? `Compatible ABO pour un CGR : les anticorps du patient ${patientGroup} (${pInfo.antibodies}) ne ciblent pas les hématies du donneur ${donorGroup} (${dInfo.antigens}).`
      : `INCOMPATIBILITÉ ABO MAJEURE ! Les anticorps du patient ${patientGroup} (${pInfo.antibodies}) vont détruire immédiatement les hématies du donneur ${donorGroup} (${dInfo.antigens}) → risque de choc hémolytique mortel et CIVD !`,
  };
}

export interface TransfusionTrainingCase {
  id: string;
  vignette: string;
  identityCheckOk: boolean;
  identityNote: string;
  patientAgg: AgglutinationState;
  donorAgg: AgglutinationState;
  shouldTransfuse: boolean;
  explanation: string;
}

export const TRANSFUSION_TRAINING_CASES: ReadonlyArray<TransfusionTrainingCase> = [
  {
    id: 'tr-case-1',
    vignette: 'M. Martin, 68 ans, hémorragie digestive (Hb 6,4 g/dL). Concordance documentaire complète et CGR non périmé.',
    identityCheckOk: true,
    identityNote: 'Identité active confirmée, RAI valides, fiche et poche concordantes.',
    patientAgg: { antiA: false, antiB: false }, // O
    donorAgg: { antiA: true, antiB: false }, // A
    shouldTransfuse: false,
    explanation: 'STOPPER ! Le patient est O (anti-A + anti-B) et la poche est A : incompatibilité ABO majeure (hémolyse intravasculaire mortelle).',
  },
  {
    id: 'tr-case-2',
    vignette: 'Mme Lefèvre, 52 ans, post-opératoire chir. orthopédique (Hb 7,2 g/dL). Contrôle documentaire conforme.',
    identityCheckOk: true,
    identityNote: 'Identité active vérifiée, poche intacte et dans le délai.',
    patientAgg: { antiA: true, antiB: false }, // A
    donorAgg: { antiA: false, antiB: false }, // O
    shouldTransfuse: true,
    explanation: 'TRANSFUSION AUTORISÉE : patient A (anti-B) recevant un CGR O (aucun antigène A/B). Compatibilité ABO respectée (transfusion iso-groupe privilégiée hors urgence, mais O compatible pour A).',
  },
  {
    id: 'tr-case-3',
    vignette: 'M. Bernard, 74 ans, myélodysplasie. Deux patients homonymes (« Bernard ») sont présents dans le service !',
    identityCheckOk: false,
    identityNote: 'PIÈGE : la date de naissance sur la fiche de délivrance ne correspond pas au bracelet du patient.',
    patientAgg: { antiA: false, antiB: true }, // B
    donorAgg: { antiA: false, antiB: true }, // B
    shouldTransfuse: false,
    explanation: 'STOPPER ABSOLUMENT ! Même si la carte Beth-Vincent est B/B compatible, la discordance d’identité (date de naissance) impose l’arrêt immédiat et l’appel à l’EFS (risque d’erreur ABO/RAI/phénotype chez un autre patient).',
  },
  {
    id: 'tr-case-4',
    vignette: 'M. Rossi, 45 ans, polytraumatisé stabilisé (Hb 6,9 g/dL). Contrôle documentaire conforme.',
    identityCheckOk: true,
    identityNote: 'Concordance identité, carte de groupe, RAI et numéro de poche OK.',
    patientAgg: { antiA: true, antiB: true }, // AB
    donorAgg: { antiA: false, antiB: true }, // B
    shouldTransfuse: true,
    explanation: 'TRANSFUSION AUTORISÉE : patient AB (aucun anticorps anti-A/anti-B) peut recevoir un CGR B (receveur universel pour les CGR).',
  },
  {
    id: 'tr-case-5',
    vignette: 'Mme Diallo, 34 ans, hémorragie de la délivrance. Contrôle documentaire conforme.',
    identityCheckOk: true,
    identityNote: 'Identité, RAI et poche vérifiées.',
    patientAgg: { antiA: false, antiB: true }, // B
    donorAgg: { antiA: true, antiB: false }, // A
    shouldTransfuse: false,
    explanation: 'STOPPER ! Patient B (anti-A) recevant une poche A : incompatibilité ABO majeure !',
  },
  {
    id: 'tr-case-6',
    vignette: 'M. Dubois, 81 ans, anémie chronique mal tolérée. Contrôle documentaire conforme.',
    identityCheckOk: true,
    identityNote: 'Concordance documentaire complète.',
    patientAgg: { antiA: true, antiB: false }, // A
    donorAgg: { antiA: true, antiB: true }, // AB
    shouldTransfuse: false,
    explanation: 'STOPPER ! Patient A possède des anticorps anti-B qui détruiront les hématies AB de la poche (portant l’antigène B) !',
  },
  {
    id: 'tr-case-7',
    vignette: 'Mme Nguyen, 60 ans, choc hémorragique contrôlé. Contrôle documentaire conforme.',
    identityCheckOk: true,
    identityNote: 'Identité active confirmée et poche vérifiée.',
    patientAgg: { antiA: false, antiB: false }, // O
    donorAgg: { antiA: false, antiB: false }, // O
    shouldTransfuse: true,
    explanation: 'TRANSFUSION AUTORISÉE : compatibilité iso-groupe O → O parfaite.',
  },
  {
    id: 'tr-case-8',
    vignette: 'M. Moreau, 58 ans, cirrhose décompensée. La carte Beth-Vincent est compatible, mais la poche présente un doute sur l’étiquette de péremption (dépassée de 24 h).',
    identityCheckOk: false,
    identityNote: 'PIÈGE : date de péremption dépassée sur le CGR.',
    patientAgg: { antiA: true, antiB: false }, // A
    donorAgg: { antiA: true, antiB: false }, // A
    shouldTransfuse: false,
    explanation: 'STOPPER ! Une poche périmée ne doit jamais être transfusée (risque bactérien, hyperkaliémie, hémolyse ex vivo) : isoler la poche et appeler l’EFS.',
  },
];

export interface TransfusionComplication {
  id: string;
  name: string;
  badge: string;
  severity: 'moderate' | 'high' | 'critical';
  timing: string;
  keySigns: string;
  differential?: string;
  specificManagement: string[];
}

export const TRANSFUSION_COMPLICATIONS: ReadonlyArray<TransfusionComplication> = [
  {
    id: 'comp-abo',
    name: 'Réaction hémolytique aiguë (incompatibilité ABO)',
    badge: 'Urgence vitale',
    severity: 'critical',
    timing: 'Précoce (dès les 15 premières minutes !)',
    keySigns: 'Fièvre, frissons, angoisse, douleurs lombaires/thoraciques, hypotension/choc, saignements (CIVD), urines couleur « porto ».',
    specificManagement: [
      'Arrêt immédiat + garder la VVP au NaCl 0,9 % + appel réanimation / médecin / EFS.',
      'Re-vérifier IMMÉDIATEMENT l’identité et la carte Beth-Vincent (risque pour un autre patient homonyme !).',
      'Bilan : hémolyse (LDH, haptoglobine, bili libre), NFS, hémostase (CIVD), groupe/RAI/Coombs direct, urée/créat.',
      'Remplissage cristalloïde pour maintenir une diurèse horaire élevée (prévenir la NTA par hémoglobinurie).',
    ],
  },
  {
    id: 'comp-taco',
    name: 'TACO (OAP de surcharge volémique)',
    badge: 'Surcharge',
    severity: 'critical',
    timing: 'Pendant ou dans les 6–12 h après transfusion',
    keySigns: 'Dyspnée aiguë, orthopnée, toux mousseuse, crépitants bilatéraux, HTA (souvent !), turgescence jugulaire, NT-proBNP élevé.',
    differential: 'À distinguer du TRALI : ici le patient est hypertendu / surchargé (insuffisant cardiaque, âgé, IRC, transfusion rapide).',
    specificManagement: [
      'Position demi-assise jambes pendantes + O₂ titré / VNI (CPAP) si détresse respiratoire.',
      'Diurétiques de l’anse IV (furosémide) — TRAITEMENT CLÉ du TACO.',
      'Prévention ultérieure : débit lent (1 CGR sur 2–3 h), fractionnement, furosémide encadrant.',
    ],
  },
  {
    id: 'comp-trali',
    name: 'TRALI (SDRA aigu post-transfusionnel)',
    badge: 'Non-cardiogénique',
    severity: 'critical',
    timing: '≤ 6 heures après la transfusion',
    keySigns: 'Hypoxémie aiguë sévère, infiltrats alvéolaires bilatéraux diffus, fièvre possible, SANS surcharge (PA normale ou BASSE, pas de turgescence jugulaire).',
    differential: 'Opposé au TACO : les DIURÉTIQUES sont INUTILES voire DÉLÉTÈRES (risque d’aggraver le choc) !',
    specificManagement: [
      'Arrêt de la transfusion, support ventilatoire (O₂ haut débit / VNI / intubation protectrice si SDRA sévère).',
      'Remplissage prudent si hypotension (pas de furosémide systématique !).',
      'Déclaration hémovigilance obligatoire (exclusion du donneur porteur d’anticorps anti-HLA/anti-HNA).',
    ],
  },
  {
    id: 'comp-sepsis',
    name: 'Infection bactérienne transmise (choc septique)',
    badge: 'PLAQUETTES ++',
    severity: 'critical',
    timing: 'Pendant ou juste après (souvent fulminant)',
    keySigns: 'Fièvre brutale ≥ 39 °C (+2 °C), frissons intenses, marbrures, tachycardie, hypotension/choc. Risque maximal sur concentrés plaquettaires (conservés à 20–24 °C).',
    specificManagement: [
      'Hémocultures périphériques immédiates chez le patient + mise en culture de la POCHE (conservée stérilement !).',
      'Antibiothérapie probabiliste IV large spectre SANS DÉLAI + remplissage / vasopresseurs selon choc.',
      'Alerter immédiatement l’EFS (blocage éventuel des autres produits issus du même don !).',
    ],
  },
  {
    id: 'comp-allergy',
    name: 'Réaction allergique / Anaphylaxie',
    badge: 'Allergie',
    severity: 'high',
    timing: 'Pendant ou ≤ 4 h',
    keySigns: 'Forme mineure : urticaire, prurit isolé. Forme grave (anaphylaxie) : angiœdème, bronchospasme, stridor, hypotension/choc.',
    specificManagement: [
      'Urticaire isolée sans gravité : pause, antihistaminique H1, surveillance (reprise exceptionnelle uniquement après avis médical strict).',
      'Anaphylaxie (signes respi/hémodynamiques) : STOP définitif + ADRÉNALINE IM 0,5 mg (cuisse) immédiate + O₂ + remplissage !',
    ],
  },
  {
    id: 'comp-rfnh',
    name: 'RFNH (Réaction fébrile non hémolytique)',
    badge: 'Diagnostic d’élimination',
    severity: 'moderate',
    timing: 'Pendant ou ≤ 4 h',
    keySigns: 'Élévation thermique ≥ 1 °C (souvent modérée) sans hémolyse, sans choc et sans signes respiratoires.',
    differential: 'Ne poser ce diagnostic qu’APRÈS avoir écarté incompatibilité ABO et contamination bactérienne !',
    specificManagement: [
      'Arrêt transfusion, bilan d’exclusion selon protocole local, antipyrétique (paracétamol) et surveillance.',
    ],
  },
];
