/**
 * Moteur électrophysiologique pur du simulateur ECG (27 rythmes).
 * Chaque générateur renvoie une amplitude en mV à l'instant tSec (déterministe, sans NaN).
 */

export type EcgRhythmCategory =
  | 'sinusal'
  | 'supraventriculaire'
  | 'bav'
  | 'ventriculaire'
  | 'special';

export type EcgPoolFilter = 'essentiel' | 'blocs' | 'all';

export const ECG_SIM_CATEGORY_LABELS: Record<EcgRhythmCategory, string> = {
  sinusal: 'Sinusaux',
  supraventriculaire: 'Supravent.',
  bav: 'Blocs AV',
  ventriculaire: 'Ventric. / ACR',
  special: 'PM & Spéciaux',
};

export interface EcgRhythmSpec {
  id: string;
  name: string;
  shortName: string;
  category: EcgRhythmCategory;
  pools: EcgPoolFilter[];
  displayHr: string;
  hrBpm: number | null;
  regularity: string;
  pWaves: string;
  prInterval: string;
  qrsWidth: string;
  howToSpot: string;
  confusers: string;
  management: string;
  relatedBrickId?: string;
  relatedBrickLabel?: string;
  sample: (tSec: number) => number;
}

/* ─────────────────────────── Primitives d'ondes ─────────────────────────── */

function gauss(dt: number, center: number, width: number, amp: number): number {
  const x = (dt - center) / width;
  if (Math.abs(x) > 5) return 0;
  return amp * Math.exp(-0.5 * x * x);
}

/** Onde P sinusale positive standard */
function pWave(dt: number, center = -0.16, amp = 0.14): number {
  return gauss(dt, center, 0.022, amp);
}

/** Complexe QRS fin normal (dt = 0 au pic R) */
function narrowQrs(dt: number, amp = 1.15): number {
  return (
    gauss(dt, -0.028, 0.008, -0.14 * amp) +
    gauss(dt, 0, 0.011, amp) +
    gauss(dt, 0.028, 0.009, -0.26 * amp)
  );
}

/** Complexe QRS large ectopique / ventriculaire */
function wideQrs(dt: number, amp = 1.1, inverted = false): number {
  const s = inverted ? -1 : 1;
  return (
    gauss(dt, -0.035, 0.024, s * 0.9 * amp) +
    gauss(dt, 0.025, 0.026, -s * 0.55 * amp) +
    gauss(dt, 0.16, 0.055, -s * 0.35 * amp)
  );
}

/** Onde T normale */
function tWave(dt: number, center = 0.24, amp = 0.28): number {
  return gauss(dt, center, 0.048, amp);
}

/** Battement sinusal complet (P + QRS + T) */
function sinusBeat(dt: number, prSec = 0.16, qrsAmp = 1.15): number {
  return pWave(dt, -prSec, 0.14) + narrowQrs(dt, qrsAmp) + tWave(dt, 0.24, 0.28);
}

/** Spike vertical de pacemaker (largeur calibrée pour zéro scintillement à l'écran) */
function pacerSpike(dt: number, center: number, amp = 0.95): number {
  return gauss(dt, center, 0.0065, amp);
}

/** Onde sinusale périodique avec décalage modulaire */
function cycleDt(tSec: number, period: number, phase = 0): number {
  const mod = (((tSec + phase) % period) + period) % period;
  return mod > period / 2 ? mod - period : mod;
}

/** Somme de battements centrés sur une liste de temps (déterministe, périodique sur loopSec) */
function renderScheduledBeats(
  tSec: number,
  loopSec: number,
  beatTimes: readonly number[],
  renderer: (dt: number, index: number) => number,
): number {
  const t = ((tSec % loopSec) + loopSec) % loopSec;
  let v = 0;
  for (let i = 0; i < beatTimes.length; i++) {
    const bt = beatTimes[i]!;
    let dt = t - bt;
    if (dt > loopSec / 2) dt -= loopSec;
    if (dt < -loopSec / 2) dt += loopSec;
    if (Math.abs(dt) < 0.65) {
      v += renderer(dt, i);
    }
  }
  return v;
}

/* ─────────────────────────── Les 27 rythmes ─────────────────────────────── */

const FA_BEATS = [0.15, 0.58, 1.12, 1.48, 2.22, 2.71, 3.12, 3.85, 4.3, 4.92, 5.45, 6.2, 6.72, 7.38];
const MAT_BEATS = [0.15, 0.66, 1.12, 1.72, 2.15, 2.68, 3.22, 3.74, 4.18, 4.82, 5.3, 5.82, 6.42, 6.92, 7.45];
const SINUS_ARR_BEATS = [0.2, 0.92, 1.56, 2.18, 2.86, 3.68, 4.58, 5.38, 6.06, 6.68, 7.36];
const PAUSE_BEATS = [0.3, 1.1, 1.9, 2.7, 4.7, 5.5, 6.3, 7.1];
const ESA_BEATS = [0.3, 1.1, 1.62, 2.42, 3.22, 4.02, 4.82, 5.35, 6.15, 6.95, 7.75];
const ESV_BEATS = [0.3, 1.1, 1.9, 2.42, 3.5, 4.3, 5.1, 5.9, 6.42, 7.5];

export const ECG_SIM_RHYTHMS: EcgRhythmSpec[] = [
  /* ── 1. Sinusaux (5) ── */
  {
    id: 'sim-nsr',
    name: 'Rythme sinusal normal',
    shortName: 'Sinusal normal',
    category: 'sinusal',
    pools: ['essentiel', 'all'],
    displayHr: '75',
    hrBpm: 75,
    regularity: 'Régulier',
    pWaves: 'Présentes, identiques, 1 onde P devant chaque QRS',
    prInterval: '160 ms (normal : 120–200 ms)',
    qrsWidth: 'Fin (< 120 ms)',
    howToSpot: 'Ondes P régulières toutes suivies d’un QRS fin avec un PR constant entre 3 et 5 petits carreaux.',
    confusers: 'Arythmie sinusale (RR variables), BAV 1 (PR > 200 ms).',
    management: 'Normal — vérifier le contexte clinique et les 12 dérivations.',
    sample: (t) => sinusBeat(cycleDt(t, 0.8), 0.16),
  },
  {
    id: 'sim-sinus-brady',
    name: 'Bradycardie sinusale',
    shortName: 'Bradycardie sin.',
    category: 'sinusal',
    pools: ['essentiel', 'all'],
    displayHr: '46',
    hrBpm: 46,
    regularity: 'Régulier',
    pWaves: 'Présentes, 1 onde P devant chaque QRS',
    prInterval: '160 ms (constant)',
    qrsWidth: 'Fin (< 120 ms)',
    howToSpot: 'Même morphologie que le sinusal normal, mais FC < 60/min (RR > 1 seconde / > 5 grands carreaux).',
    confusers: 'BAV 2 ou BAV 3 (chercher les ondes P non suivies de QRS !), rythme jonctionnel (pas de P devant QRS).',
    management: 'Physiologique chez le sportif/sommeil. Si mal tolérée : atropine 0,5–1 mg IV, adrénaline/pacing si échec.',
    relatedBrickId: 'sheet-antiarrhythmics',
    relatedBrickLabel: 'Antiarythmiques',
    sample: (t) => sinusBeat(cycleDt(t, 1.3), 0.16),
  },
  {
    id: 'sim-sinus-tachy',
    name: 'Tachycardie sinusale',
    shortName: 'Tachycardie sin.',
    category: 'sinusal',
    pools: ['essentiel', 'all'],
    displayHr: '125',
    hrBpm: 125,
    regularity: 'Régulier',
    pWaves: 'Présentes (parfois proches de l’onde T précédente)',
    prInterval: '140–160 ms (constant)',
    qrsWidth: 'Fin (< 120 ms)',
    howToSpot: 'FC > 100/min mais chaque QRS fin reste précédé d’une onde P sinusale régulière. Début/fin progressifs.',
    confusers: 'TSV/TRIN (début brutal, FC souvent > 150, P cachée), Flutter 2:1 (FC très proche de 150/min !).',
    management: 'Toujours traiter la CAUSE (douleur, fièvre, sepsis, hypovolémie, EP, anémie, thyrotoxicose, toxique) — jamais de β-bloquant réflexe en choc !',
    relatedBrickId: 'sheet-shock',
    relatedBrickLabel: 'État de choc',
    sample: (t) => sinusBeat(cycleDt(t, 0.48), 0.14),
  },
  {
    id: 'sim-sinus-arr',
    name: 'Arythmie sinusale respiratoire',
    shortName: 'Arythmie sinusale',
    category: 'sinusal',
    pools: ['all'],
    displayHr: '72',
    hrBpm: 72,
    regularity: 'Irrégulier (cyclique avec la respiration)',
    pWaves: 'Présentes, morphologie identique, 1 P par QRS',
    prInterval: '160 ms (constant)',
    qrsWidth: 'Fin (< 120 ms)',
    howToSpot: 'Variation progressive des intervalles RR (> 120 ms) alors que l’onde P et le PR restent parfaitement constants.',
    confusers: 'FA (absence d’onde P, chaos total), ESA (onde P prématurée de morphologie différente).',
    management: 'Variante physiologique bénigne fréquente chez l’enfant et le jeune adulte.',
    sample: (t) => renderScheduledBeats(t, 8, SINUS_ARR_BEATS, (dt) => sinusBeat(dt, 0.16)),
  },
  {
    id: 'sim-sinus-pause',
    name: 'Pause sinusale / Bloc sino-atrial',
    shortName: 'Pause sinusale',
    category: 'sinusal',
    pools: ['blocs', 'all'],
    displayHr: '58',
    hrBpm: 58,
    regularity: 'Régulier interrompu par une pause',
    pWaves: 'Présentes hors pause ; ABSENCE de P pendant la pause !',
    prInterval: '160 ms (constant hors pause)',
    qrsWidth: 'Fin (< 120 ms)',
    howToSpot: 'Trou plat sans aucune onde P ni QRS sur 1,5 à 3 secondes.',
    confusers: 'BAV 2 (une onde P EST visible pendant la pause !), ESA bloquée (chercher une P prématurée déformant l’onde T).',
    management: 'Si syncope/lipothymie ou pause > 3 s symptomatique : arrêt des bradycardisants, bilan étiologique, discussion pacemaker.',
    relatedBrickId: 'sheet-syncope',
    relatedBrickLabel: 'Syncope',
    sample: (t) => renderScheduledBeats(t, 8, PAUSE_BEATS, (dt) => sinusBeat(dt, 0.16)),
  },

  /* ── 2. Supraventriculaires (7) ── */
  {
    id: 'sim-pac',
    name: 'Extrasystoles atriales (ESA)',
    shortName: 'ESA',
    category: 'supraventriculaire',
    pools: ['all'],
    displayHr: '82',
    hrBpm: 82,
    regularity: 'Régulier avec battements prématurés',
    pWaves: 'Onde P’ prématurée, morphologie différente',
    prInterval: 'Variable sur l’ESA',
    qrsWidth: 'Fin (< 120 ms)',
    howToSpot: 'QRS fin qui tombe trop tôt précédé d’une onde P’ légèrement différente + pause généralement non compensatrice.',
    confusers: 'ESV (QRS large sans onde P’ précédente), FA (chaotique en permanence).',
    management: 'Souvent bénin : rechercher caféine, stress, hypokaliémie, hypomagnésémie, hyperthyroïdie.',
    sample: (t) =>
      renderScheduledBeats(t, 8, ESA_BEATS, (dt, i) => {
        if (i === 2 || i === 7) {
          return pWave(dt, -0.14, 0.11) + narrowQrs(dt, 1.08) + tWave(dt, 0.23, 0.24);
        }
        return sinusBeat(dt, 0.16);
      }),
  },
  {
    id: 'sim-afib',
    name: 'Fibrillation atriale (FA)',
    shortName: 'Fibrillation atriale',
    category: 'supraventriculaire',
    pools: ['essentiel', 'blocs', 'all'],
    displayHr: '112',
    hrBpm: 112,
    regularity: 'Irrégulièrement irrégulier (chaotique)',
    pWaves: 'ABSENTES (trémulation de la ligne de base : ondes f)',
    prInterval: 'Non mesurable',
    qrsWidth: 'Fin (< 120 ms) sauf bloc de branche',
    howToSpot: 'Double critère roi : RR totalement imprévisibles + disparition complète des ondes P remplacées par de fines ondulations.',
    confusers: 'Flutter à conduction variable (dents de scie régulières), TAM (≥ 3 morphologies d’ondes P distinctes).',
    management: 'Instable → cardioversion électrique synchronisée ! Stable → contrôle FC (βB / ICa non-DHP), rechercher cause aiguë et évaluer CHA₂DS₂-VA.',
    relatedBrickId: 'sheet-antiarrhythmics',
    relatedBrickLabel: 'Antiarythmiques',
    sample: (t) =>
      0.035 * Math.sin(2 * Math.PI * 5.8 * t) +
      0.028 * Math.sin(2 * Math.PI * 8.3 * t + 1.2) +
      0.022 * Math.sin(2 * Math.PI * 11.1 * t + 0.5) +
      renderScheduledBeats(t, 8, FA_BEATS, (dt) => narrowQrs(dt, 1.1) + tWave(dt, 0.22, 0.22)),
  },
  {
    id: 'sim-aflutter',
    name: 'Flutter atrial (dents de scie 3:1)',
    shortName: 'Flutter atrial',
    category: 'supraventriculaire',
    pools: ['essentiel', 'blocs', 'all'],
    displayHr: '100',
    hrBpm: 100,
    regularity: 'Régulier (ou sous-multiples de 300/min)',
    pWaves: 'Ondes F en « toit d’usine » à ~300/min (5 Hz)',
    prInterval: 'Non applicable (conduction 3:1)',
    qrsWidth: 'Fin (< 120 ms)',
    howToSpot: 'Ligne de base continue en dents de scie à 1 grand carreau d’intervalle (~300/min), QRS réguliers à 150, 100 ou 75/min.',
    confusers: 'Tachycardie sinusale (surtout si flutter 2:1 à 150/min !), FA (chaotique sans vraies dents de scie).',
    management: 'Instable → cardioversion électrique. Anticoagulation selon CHA₂DS₂-VA (même risque embolique que la FA !).',
    relatedBrickId: 'sheet-antiarrhythmics',
    relatedBrickLabel: 'Antiarythmiques',
    sample: (t) => {
      const sawPeriod = 0.2; // 300/min
      const p = ((t % sawPeriod) + sawPeriod) % sawPeriod;
      const saw = -0.18 * (1 - p / sawPeriod) + 0.08 * Math.sin((2 * Math.PI * p) / sawPeriod);
      const qrs = narrowQrs(cycleDt(t, 0.6), 1.15);
      return saw + qrs;
    },
  },
  {
    id: 'sim-mat',
    name: 'Tachycardie atriale multifocale (TAM)',
    shortName: 'TAM (≥ 3 ondes P)',
    category: 'supraventriculaire',
    pools: ['all'],
    displayHr: '118',
    hrBpm: 118,
    regularity: 'Irrégulièrement irrégulier',
    pWaves: '≥ 3 morphologies d’ondes P différentes + PR variables',
    prInterval: 'Variable',
    qrsWidth: 'Fin (< 120 ms)',
    howToSpot: 'Rythme rapide (> 100/min) et irrégulier comme une FA, MAIS avec de vraies ondes P bien visibles d’au moins 3 formes différentes.',
    confusers: 'FA (aucune onde P distincte), rythme sinusal avec ESA fréquentes.',
    management: 'Classique dans la BPCO décompensée / hypoxie / hypomagnésémie : traiter la cause respiratoire & corriger Mg²⁺/K⁺ (PAS de choc électrique !).',
    sample: (t) =>
      renderScheduledBeats(t, 8, MAT_BEATS, (dt, i) => {
        const variant = i % 3;
        const pAmp = variant === 0 ? 0.16 : variant === 1 ? 0.11 : -0.09;
        const pr = variant === 0 ? 0.15 : variant === 1 ? 0.19 : 0.12;
        return pWave(dt, -pr, pAmp) + narrowQrs(dt, 1.08) + tWave(dt, 0.22, 0.22);
      }),
  },
  {
    id: 'sim-svt',
    name: 'TSV / Tachycardie jonctionnelle (TRIN)',
    shortName: 'TSV / TRIN',
    category: 'supraventriculaire',
    pools: ['essentiel', 'all'],
    displayHr: '182',
    hrBpm: 182,
    regularity: 'Parfaitement régulier',
    pWaves: 'Absentes ou cachées / rétrogrades dans QRS-T',
    prInterval: 'Non mesurable',
    qrsWidth: 'Fin (< 120 ms)',
    howToSpot: 'QRS fins parfaitement réguliers très rapides (> 150/min, typiquement 170–220/min) sans onde P visible devant.',
    confusers: 'Tachycardie sinusale (P visible, rarement > 150 au repos), Flutter 2:1 (~150/min, ondes F).',
    management: 'Instable → cardioversion électrique synchronisée. Stable → manœuvres vagales (Valsalva modifié) puis Adénosine IV (6 mg → 12 mg).',
    relatedBrickId: 'sheet-antiarrhythmics',
    relatedBrickLabel: 'Antiarythmiques',
    sample: (t) => {
      const dt = cycleDt(t, 0.33); // ~182/min
      return narrowQrs(dt, 1.15) + tWave(dt, 0.15, 0.24) + gauss(dt, 0.06, 0.015, -0.07);
    },
  },
  {
    id: 'sim-junctional',
    name: 'Rythme jonctionnel (sans onde P visible)',
    shortName: 'Jonctionnel (sans P)',
    category: 'supraventriculaire',
    pools: ['blocs', 'all'],
    displayHr: '48',
    hrBpm: 48,
    regularity: 'Régulier',
    pWaves: 'ABSENTES (cachées dans le QRS)',
    prInterval: 'Absent / non mesurable',
    qrsWidth: 'Fin (< 120 ms)',
    howToSpot: 'QRS fins réguliers lents (40–60/min) sans aucune onde P visible devant ni derrière chaque complexe.',
    confusers: 'Bradycardie sinusale (onde P positive devant chaque QRS), tachycardie jonctionnelle avec P rétrograde.',
    management: 'Rechercher hyperkaliémie, intoxication digitalique/βB/ICa, ischémie inférieure ou dysfonction sinusale.',
    sample: (t) => {
      const dt = cycleDt(t, 1.25);
      return narrowQrs(dt, 1.1) + tWave(dt, 0.25, 0.26);
    },
  },
  {
    id: 'sim-acc-junctional',
    name: 'Rythme jonctionnel accéléré (sans onde P)',
    shortName: 'Jonctionnel acc.',
    category: 'supraventriculaire',
    pools: ['all'],
    displayHr: '82',
    hrBpm: 82,
    regularity: 'Régulier',
    pWaves: 'Absentes (cachées dans le QRS)',
    prInterval: 'Absent',
    qrsWidth: 'Fin (< 120 ms)',
    howToSpot: 'QRS fins réguliers sans onde P visible, mais FC entre 60 et 100/min.',
    confusers: 'Sinusal normal (P positive bien nette devant chaque QRS), TSV (FC > 100–150/min).',
    management: 'Rechercher digitaliques, ischémie, post-chirurgie cardiaque ou hypokaliémie.',
    sample: (t) => {
      const dt = cycleDt(t, 0.73);
      return narrowQrs(dt, 1.1) + tWave(dt, 0.24, 0.25);
    },
  },
  {
    id: 'sim-junctional-retro',
    name: 'Tachycardie jonctionnelle (onde P rétrograde)',
    shortName: 'Tachy. jonct. (P rétro)',
    category: 'supraventriculaire',
    pools: ['essentiel', 'blocs', 'all'],
    displayHr: '118',
    hrBpm: 118,
    regularity: 'Régulier',
    pWaves: 'NÉGATIVES (rétrogrades) juste APRÈS chaque QRS',
    prInterval: 'Absent (rapport R-P court)',
    qrsWidth: 'Fin (< 120 ms)',
    howToSpot: 'QRS fins réguliers rapides avec une petite onde P négative bien nette nichée juste après le QRS (dépolarisation atriale de bas en haut) avant l’onde T.',
    confusers: 'Tachycardie sinusale (onde P positive DEVANT le QRS), jonctionnel sans onde P visible.',
    management: 'Étiologie (digitaliques, ischémie, post-op cardiaque, catécholamines) ; si rapide et mal tolérée → cardioversion / avis cardio.',
    relatedBrickId: 'sheet-antiarrhythmics',
    relatedBrickLabel: 'Antiarythmiques',
    sample: (t) => {
      const dt = cycleDt(t, 0.508); // ~118/min
      return (
        narrowQrs(dt, 1.12) +
        gauss(dt, 0.105, 0.022, -0.24) + // onde P rétrograde négative bien visible après le QRS
        tWave(dt, 0.24, 0.24)
      );
    },
  },

  /* ── 3. Blocs AV (4) ── */
  {
    id: 'sim-av1',
    name: 'BAV 1er degré',
    shortName: 'BAV 1er degré',
    category: 'bav',
    pools: ['blocs', 'all'],
    displayHr: '70',
    hrBpm: 70,
    regularity: 'Régulier',
    pWaves: 'Présentes, 1 onde P suivie d’1 QRS',
    prInterval: 'ALLONGÉ constant (280 ms > 200 ms !)',
    qrsWidth: 'Fin (< 120 ms)',
    howToSpot: 'Chaque onde P conduit toujours à un QRS, mais l’espace PR dépasse constamment 1 grand carreau (200 ms).',
    confusers: 'Sinusal normal (mesurer PR !), BAV 2 (certaines ondes P ne sont pas suivies de QRS).',
    management: 'Souvent bénin : surveiller les médicaments bradycardisants, rechercher lyme / ischémie inférieure / endocardite (abcès septal !).',
    relatedBrickId: 'sheet-endocarditis',
    relatedBrickLabel: 'Endocardite',
    sample: (t) => sinusBeat(cycleDt(t, 0.86), 0.28),
  },
  {
    id: 'sim-av2-m1',
    name: 'BAV 2 Mobitz I (Wenckebach)',
    shortName: 'BAV 2 Mobitz I',
    category: 'bav',
    pools: ['blocs', 'all'],
    displayHr: '52',
    hrBpm: 52,
    regularity: 'Irrégulier (groupes de battements)',
    pWaves: 'Régulières ; 1 onde P bloquée (non suivie de QRS)',
    prInterval: 'S’ALLONGE progressivement avant la P bloquée',
    qrsWidth: 'Fin (< 120 ms)',
    howToSpot: 'Allongement progressif du PR (ex. 160 → 240 → 320 ms) puis une onde P isolée sans QRS, puis le cycle repart avec un PR court.',
    confusers: 'BAV 2 Mobitz II (PR strictement FIXE avant la P bloquée !), ESA bloquée.',
    management: 'Bloc nodal (souvent bénin/inférieur). Surveiller et traiter uniquement si mal toléré (atropine).',
    sample: (t) => {
      const m = ((t % 3.2) + 3.2) % 3.2; // 4 ondes P à 0.8s ; la 4e est bloquée
      let v = 0;
      const pTimes = [0.2, 1.0, 1.8, 2.6];
      const qrsTimes = [0.36, 1.24, 2.13]; // PR: 0.16, 0.24, 0.33, bloqué
      for (const pt of pTimes) v += pWave(m - pt, 0, 0.14);
      for (const qt of qrsTimes) v += narrowQrs(m - qt, 1.15) + tWave(m - qt, 0.24, 0.26);
      return v;
    },
  },
  {
    id: 'sim-av2-m2',
    name: 'BAV 2 Mobitz II',
    shortName: 'BAV 2 Mobitz II',
    category: 'bav',
    pools: ['essentiel', 'blocs', 'all'],
    displayHr: '48',
    hrBpm: 48,
    regularity: 'Régulier avec pauses brusques',
    pWaves: 'Régulières ; ondes P bloquées inopinées',
    prInterval: 'STRICTEMENT FIXE (160 ms) avant chaque QRS',
    qrsWidth: 'Souvent large ou limite',
    howToSpot: 'Un QRS disparaît brutalement derrière une onde P normale alors que tous les intervalles PR précédents étaient identiques.',
    confusers: 'Mobitz I (PR s’allonge avant la pause), Pause sinusale (aucune onde P dans la pause).',
    management: 'URGENCE — bloc infra-hissien à haut risque d’évolution brutale vers le BAV 3 / asystolie ! Monitorage + pacing transcutané prêt + cardiologue.',
    sample: (t) => {
      const m = ((t % 3.2) + 3.2) % 3.2; // 4 ondes P à 0.8s ; la 3e est bloquée
      let v = 0;
      const pTimes = [0.2, 1.0, 1.8, 2.6];
      const qrsTimes = [0.36, 1.16, 2.76]; // PR constant = 0.16
      for (const pt of pTimes) v += pWave(m - pt, 0, 0.14);
      for (const qt of qrsTimes) v += wideQrs(m - qt, 0.95) * 0.85 + narrowQrs(m - qt, 0.35);
      return v;
    },
  },
  {
    id: 'sim-av3',
    name: 'BAV 3e degré (complet)',
    shortName: 'BAV 3 (complet)',
    category: 'bav',
    pools: ['essentiel', 'blocs', 'all'],
    displayHr: '36',
    hrBpm: 36,
    regularity: 'P régulières et QRS réguliers, SANS lien',
    pWaves: 'Régulières (~75/min), « marchent » à travers les QRS',
    prInterval: 'COMPLÈTEMENT VARIABLE (dissociation AV)',
    qrsWidth: 'Souvent large (échappement ventriculaire lent)',
    howToSpot: 'Les ondes P battent à leur propre rythme (~75/min) et les QRS lents (30–40/min) battent indépendamment : PR change à chaque battement !',
    confusers: 'BAV 2 de haut degré (les QRS restent liés aux P), Bradycardie sinusale.',
    management: 'URGENCE VITALE — préparer pacing transcutané / adrénaline ou isoprénaline en attente de stimulation + corriger hyperK⁺ / IDM inférieur.',
    sample: (t) => {
      const p = pWave(cycleDt(t, 0.8), 0, 0.15); // P ~75/min
      const q = wideQrs(cycleDt(t, 1.66, 0.4), 1.05); // QRS ~36/min dissociés
      return p + q;
    },
  },

  /* ── 4. Ventriculaires & ACR (7) ── */
  {
    id: 'sim-pvc',
    name: 'Extrasystoles ventriculaires (ESV) isolées',
    shortName: 'ESV isolées',
    category: 'ventriculaire',
    pools: ['all'],
    displayHr: '74',
    hrBpm: 74,
    regularity: 'Sinusal interrompu par QRS larges précoces',
    pWaves: 'Absente devant l’ESV',
    prInterval: 'Normal sur sinusaux ; absent sur ESV',
    qrsWidth: 'Large et bizarre (≥ 120 ms) sur l’ESV',
    howToSpot: 'Battement prématuré large, ample, sans onde P précédente, avec onde T opposée et pause compensatrice complète.',
    confusers: 'ESA (QRS fin précédé d’une onde P’), artefact de mouvement.',
    management: 'Vérifier K⁺, Mg²⁺, ischémie, QTc, hypoxie. Traiter si ESV polymorphes/en salves/phénomène R/T.',
    sample: (t) =>
      renderScheduledBeats(t, 8, ESV_BEATS, (dt, i) =>
        i === 3 || i === 8 ? wideQrs(dt, 1.2, true) : sinusBeat(dt, 0.16),
      ),
  },
  {
    id: 'sim-bigeminy',
    name: 'Bigéminisme ventriculaire',
    shortName: 'Bigéminisme V',
    category: 'ventriculaire',
    pools: ['blocs', 'all'],
    displayHr: '76',
    hrBpm: 76,
    regularity: 'Doublets réguliers (1 normal / 1 ESV)',
    pWaves: '1 battement sur 2 (avant QRS fin)',
    prInterval: 'Normal sur sinusaux',
    qrsWidth: 'Alternance fin / large',
    howToSpot: 'Motif hypnotique en duo : 1 battement sinusal fin suivi immédiatement d’1 ESV large, répété à chaque cycle.',
    confusers: 'TV (QRS larges continus), bloc de branche (tous les QRS sont larges).',
    management: 'Rechercher ischémie myocardique aiguë, hypokaliémie, hypomagnésémie, surdosage digitalique.',
    sample: (t) => {
      const m = ((t % 1.6) + 1.6) % 1.6;
      return sinusBeat(m - 0.35, 0.16) + wideQrs(m - 0.85, 1.2, true);
    },
  },
  {
    id: 'sim-ivr',
    name: 'Rythme idioventriculaire (RIV)',
    shortName: 'RIV (lent)',
    category: 'ventriculaire',
    pools: ['all'],
    displayHr: '34',
    hrBpm: 34,
    regularity: 'Régulier lent',
    pWaves: 'Absentes',
    prInterval: 'Absent',
    qrsWidth: 'Très large (> 140 ms)',
    howToSpot: 'QRS très larges réguliers et très lents (20–40/min) sans aucune onde P.',
    confusers: 'BAV 3 (présence d’ondes P dissociées !), Hyperkaliémie majeure (onde sinusoïdale).',
    management: 'Échappement ultime : ne PAS bloquer par amiodarone/lidocaïne (tuerait l’échappement !) — pacing / adrénaline / hyperK⁺ ?',
    sample: (t) => wideQrs(cycleDt(t, 1.76), 1.15),
  },
  {
    id: 'sim-aivr',
    name: 'RIVA (Rythme idioventriculaire accéléré)',
    shortName: 'RIVA',
    category: 'ventriculaire',
    pools: ['all'],
    displayHr: '78',
    hrBpm: 78,
    regularity: 'Régulier',
    pWaves: 'Absentes ou dissociées',
    prInterval: 'Absent',
    qrsWidth: 'Large (> 120 ms)',
    howToSpot: 'Ressemble à une TV lente mais sa fréquence est comprise entre 50 et 100–110/min (souvent après reperfusion coronaire !).',
    confusers: 'TV monomorphe (FC > 120–150/min), rythme sinusal avec bloc de branche (ondes P devant chaque QRS).',
    management: 'Rythme classiquement transitoire de reperfusion post-STEMI : surveiller sans antiarythmique agressif si bien toléré.',
    sample: (t) => wideQrs(cycleDt(t, 0.77), 1.15),
  },
  {
    id: 'sim-vt',
    name: 'Tachycardie ventriculaire (TV monomorphe)',
    shortName: 'TV monomorphe',
    category: 'ventriculaire',
    pools: ['essentiel', 'blocs', 'all'],
    displayHr: '170',
    hrBpm: 170,
    regularity: 'Régulier rapide',
    pWaves: 'Absentes ou dissociation AV',
    prInterval: 'Absent',
    qrsWidth: 'LARGE (> 140 ms)',
    howToSpot: 'Tachycardie régulière rapide (150–250/min) à QRS larges identiques. Toute tachycardie à QRS larges = TV jusqu’à preuve du contraire !',
    confusers: 'TSV avec aberration / bloc de branche, FA pré-excitée (irrégulière !).',
    management: 'Sans pouls → protocole ACR FV/TVsp (choc immédiat !). Instable → cardioversion synchronisée. Stable → amiodarone IV / avis cardio.',
    relatedBrickId: 'sheet-antiarrhythmics',
    relatedBrickLabel: 'Antiarythmiques',
    sample: (t) => {
      const dt = cycleDt(t, 0.353); // ~170/min
      return 1.05 * Math.sin((2 * Math.PI * dt) / 0.353) + gauss(dt, -0.02, 0.032, 0.45);
    },
  },
  {
    id: 'sim-torsades',
    name: 'Torsades de pointes (TdP)',
    shortName: 'Torsades de pointes',
    category: 'ventriculaire',
    pools: ['essentiel', 'all'],
    displayHr: '210',
    hrBpm: 210,
    regularity: 'Irrégulier, amplitude modulée en fuseaux',
    pWaves: 'Absentes',
    prInterval: 'Absent',
    qrsWidth: 'Large polymorphe torsadé',
    howToSpot: 'TV polymorphe dont l’axe et l’amplitude semblent tourner autour de la ligne isoélectrique (alternance gros/petits fuseaux).',
    confusers: 'FV (totalement anarchique sans fuseaux organisés), TV monomorphe (amplitude fixe).',
    management: 'Instable / sans pouls → défibrillation immédiate. Traitement spécifique : MAGNÉSIUM 2 g IV + K⁺ > 4,5 + accélérer la FC si QT long (stop amiodarone !).',
    relatedBrickId: 'sheet-magnesium',
    relatedBrickLabel: 'Magnésium',
    sample: (t) => {
      const env = 0.25 + 0.95 * Math.abs(Math.sin(Math.PI * t * 0.45));
      return env * Math.sin(2 * Math.PI * 3.55 * t + 0.4 * Math.sin(2 * Math.PI * 0.45 * t));
    },
  },
  {
    id: 'sim-vf-asystole',
    name: 'Fibrillation ventriculaire (FV)',
    shortName: 'Fibrillation vent.',
    category: 'ventriculaire',
    pools: ['essentiel', 'all'],
    displayHr: '---',
    hrBpm: null,
    regularity: 'Totalement chaotique / anarchique',
    pWaves: 'Absentes',
    prInterval: 'Absent',
    qrsWidth: 'Aucun QRS identifiable',
    howToSpot: 'Ondulations anarchiques d’amplitude et de fréquence variables sans aucun complexe QRS organisé. Toujours vérifier le patient !',
    confusers: 'Artefact de câble / tremblements (patient conscient !), Torsades de pointes (en fuseaux).',
    management: 'ARRÊT CARDIAQUE CHOQUABLE : RCP immédiate + DÉFIBRILLATION biphasique sans délai + protocole ERC/ACLS.',
    relatedBrickId: 'sheet-post-arrest',
    relatedBrickLabel: 'Post-ACR',
    sample: (t) =>
      0.42 * Math.sin(2 * Math.PI * 4.7 * t) +
      0.28 * Math.sin(2 * Math.PI * 6.9 * t + 1.1) +
      0.19 * Math.sin(2 * Math.PI * 9.3 * t + 2.4) +
      0.12 * Math.cos(2 * Math.PI * 3.2 * t + 0.7),
  },

  /* ── 5. Pacemaker & Spéciaux (4) ── */
  {
    id: 'sim-paced',
    name: 'Rythme électro-entraîné (Pacemaker)',
    shortName: 'Pacemaker (OK)',
    category: 'special',
    pools: ['blocs', 'all'],
    displayHr: '70',
    hrBpm: 70,
    regularity: 'Régulier',
    pWaves: 'Absentes ou stimulées',
    prInterval: 'Non applicable',
    qrsWidth: 'Large (stimulation ventriculaire) précédé d’un spike',
    howToSpot: 'Fin trait vertical très bref (« spike ») immédiatement devant CHAQUE QRS large régulier.',
    confusers: 'Défaut de capture (spike suivi de RIEN), bloc de branche (pas de spike).',
    management: 'Capture normale. Si douleur thoracique sur PM/BBG : utiliser les critères de Smith modifiés (onglet Territoires).',
    sample: (t) => {
      const dt = cycleDt(t, 0.857);
      return pacerSpike(dt, -0.095, 1.05) + wideQrs(dt, 1.05, true);
    },
  },
  {
    id: 'sim-pacer-fail',
    name: 'Défaut de capture du pacemaker',
    shortName: 'Défaut capture PM',
    category: 'special',
    pools: ['blocs', 'all'],
    displayHr: '40',
    hrBpm: 40,
    regularity: 'Pauses / bradycardie malgré les spikes',
    pWaves: 'Absentes ou propres',
    prInterval: 'Non applicable',
    qrsWidth: 'Large uniquement quand capturé',
    howToSpot: 'Spikes verticaux réguliers de pacemaker qui ne sont PAS toujours suivis d’un complexe QRS !',
    confusers: 'Rythme électro-entraîné normal (chaque spike déclenche un QRS), asystolie (aucun spike).',
    management: 'URGENCE — augmenter l’énergie (output) si sonde externe, vérifier K⁺/acidose/déplacement sonde, pacing externe si choc.',
    sample: (t) => {
      // Période 2,5 s = sous-multiple exact de la fenêtre scope 5,0 s (zéro glissement entre balayages)
      const m = ((t % 2.5) + 2.5) % 2.5;
      const spikes = [0.25, 1.08, 1.91];
      let v = 0;
      spikes.forEach((sp, i) => {
        v += pacerSpike(m - sp, 0, 1.05);
        if (i !== 1) {
          v += wideQrs(m - (sp + 0.09), 1.0, true);
        }
      });
      return v;
    },
  },
  {
    id: 'sim-wpw',
    name: 'Syndrome de Wolff-Parkinson-White (WPW)',
    shortName: 'WPW (onde delta)',
    category: 'special',
    pools: ['blocs', 'all'],
    displayHr: '82',
    hrBpm: 82,
    regularity: 'Régulier',
    pWaves: 'Présentes devant chaque QRS',
    prInterval: 'COURT (< 120 ms)',
    qrsWidth: 'Élargi au pied par l’onde delta',
    howToSpot: 'Triade classique : PR court (< 3 petits carreaux) + empâtement oblique initial du QRS (« onde delta »).',
    confusers: 'Bloc de branche (PR normal), TV/FA pré-excitée.',
    management: 'Attention ! En cas de FA pré-excitée (rapide, large, irrégulière) : PROSCRIRE adénosine, amiodarone, βB, ICa, digoxine → choc électrique !',
    relatedBrickId: 'sheet-antiarrhythmics',
    relatedBrickLabel: 'Antiarythmiques',
    sample: (t) => {
      const dt = cycleDt(t, 0.73);
      return (
        pWave(dt, -0.105, 0.13) +
        gauss(dt, -0.042, 0.022, 0.34) + // onde delta
        narrowQrs(dt, 1.1) +
        tWave(dt, 0.23, -0.12)
      );
    },
  },
  {
    id: 'sim-stemi',
    name: 'STEMI (Sus-décalage ST / Onde de Pardee)',
    shortName: 'STEMI (Pardee)',
    category: 'special',
    pools: ['essentiel', 'all'],
    displayHr: '88',
    hrBpm: 88,
    regularity: 'Régulier',
    pWaves: 'Présentes, 1 P par QRS',
    prInterval: '160 ms',
    qrsWidth: 'Fin (< 120 ms)',
    howToSpot: 'Élévation convexe du point J et du segment ST (« pierre tombale » / onde de Pardee) englobant l’onde T.',
    confusers: 'Péricardite (sus-ST concave diffus + sous-PQ), repolarisation précoce.',
    management: 'URGENCE ABSOLUE : appel cardiologie interventionnelle / coronarographie immédiate (revascularisation sans attendre la troponine !).',
    relatedBrickId: 'sheet-chest-pain',
    relatedBrickLabel: 'Douleur thoracique',
    sample: (t) => {
      const dt = cycleDt(t, 0.68);
      return (
        pWave(dt, -0.16, 0.13) +
        narrowQrs(dt, 1.05) +
        gauss(dt, 0.14, 0.085, 0.42) // sus-décalage ST convexe
      );
    },
  },
];

// Petite fonction asystolie dédiée accessible en bonus si besoin (total catalogue strict = 27)
export function asystoleSample(tSec: number): number {
  return 0.014 * Math.sin(2 * Math.PI * 0.6 * tSec) + 0.008 * Math.sin(2 * Math.PI * 1.9 * tSec);
}

export function getRhythmsByFilter(filter: EcgPoolFilter): EcgRhythmSpec[] {
  if (filter === 'all') return ECG_SIM_RHYTHMS;
  return ECG_SIM_RHYTHMS.filter((r) => r.pools.includes(filter));
}

export interface EcgQuizQuestion {
  target: EcgRhythmSpec;
  options: EcgRhythmSpec[];
}

export function generateQuizQuestion(
  pool: readonly EcgRhythmSpec[],
  excludeId?: string,
): EcgQuizQuestion {
  const candidates = pool.length > 1 && excludeId
    ? pool.filter((r) => r.id !== excludeId)
    : pool;
  const target = candidates[Math.floor(Math.random() * candidates.length)] ?? ECG_SIM_RHYTHMS[0]!;

  // Privilégier 1–2 distracteurs de la même catégorie pour rendre le jeu formateur
  const sameCat = pool.filter((r) => r.id !== target.id && r.category === target.category);
  const otherCat = pool.filter((r) => r.id !== target.id && r.category !== target.category);
  const shuffledSame = [...sameCat].sort(() => Math.random() - 0.5);
  const shuffledOther = [...otherCat].sort(() => Math.random() - 0.5);

  const distractors: EcgRhythmSpec[] = [];
  for (const r of [...shuffledSame.slice(0, 2), ...shuffledOther, ...shuffledSame.slice(2)]) {
    if (distractors.length >= 3) break;
    if (!distractors.some((d) => d.id === r.id) && r.id !== target.id) {
      distractors.push(r);
    }
  }

  const options = [target, ...distractors].sort(() => Math.random() - 0.5);
  return { target, options };
}
