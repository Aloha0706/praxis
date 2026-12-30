import { describe, expect, it } from 'vitest';
import {
  TOX_PRESETS_BY_ID,
  evaluateSubstancePk,
  evaluateToxCohort,
  formatClockOffset,
  formatDurationH,
} from '../engines/tox/toxPkEngine';
import {
  computeGramsOfEthanol,
  evaluateAlcoholPk,
} from '../engines/tox/alcoholPkEngine';

describe('Moteur toxicocinétique — Pic plasmatique & Épuration (t½)', () => {
  const fixedNow = new Date(2026, 11, 29, 12, 0, 0);

  it('évalue le scénario Séresta (3 h) + Lorazépam (2 h) + Alcool', () => {
    const cohort = evaluateToxCohort(
      [
        {
          id: '1',
          presetId: 'oxazepam',
          hoursSinceIngestion: 3,
          isExtendedRelease: false,
        },
        {
          id: '2',
          presetId: 'lorazepam',
          hoursSinceIngestion: 2,
          isExtendedRelease: false,
        },
      ],
      {
        coIngestedAlcohol: true,
        massiveOverdoseDelay: true,
        nowDate: fixedNow,
      },
    );

    expect(cohort.validCount).toBe(2);
    expect(cohort.overallPhase).toBe('aggravation-possible');
    // Oxazepam overdoseTmaxMaxH = 6 -> 3h restantes ; Lorazepam overdoseTmaxMaxH = 5 -> 3h restantes
    expect(cohort.maxRemainingToPeakH).toBe(3);
    expect(cohort.peakHorizonClockLabel).toBe('15h00');
    expect(cohort.alerts.some((a) => a.includes('ORDRE 0'))).toBe(true);
    expect(cohort.suggestedToolIds).toContain('calc-gcs');
    expect(Number.isFinite(cohort.maxRemainingTo5HalfLivesH)).toBe(true);
  });

  it('passe en phase de décroissance après le pic et calcule 3×t½ / 5×t½ sans NaN', () => {
    const res = evaluateSubstancePk(
      {
        id: 'ox',
        presetId: 'oxazepam',
        hoursSinceIngestion: 12,
        isExtendedRelease: false,
      },
      { massiveOverdoseDelay: true, nowDate: fixedNow },
    );

    expect(res.error).toBeUndefined();
    expect(res.phase).toBe('decay');
    // activePeakEndH = 6, t = 12 -> elapsedPostPeak = 6h, halfLifeMaxH = 15h
    expect(res.remainingTo3HalfLivesMaxH).toBe(6 + 3 * 15 - 12);
    expect(res.remainingTo5HalfLivesMaxH).toBe(6 + 5 * 15 - 12);
    expect(res.theoreticalPercentRemainingMax).toBeGreaterThan(0);
    expect(res.theoreticalPercentRemainingMax).toBeLessThan(100);
  });

  it('allonge la fenêtre de pic pour une forme LP (libération prolongée)', () => {
    const ir = evaluateSubstancePk(
      {
        id: 'alp-ir',
        presetId: 'alprazolam',
        hoursSinceIngestion: 5,
        isExtendedRelease: false,
      },
      { massiveOverdoseDelay: true, nowDate: fixedNow },
    );
    const xr = evaluateSubstancePk(
      {
        id: 'alp-xr',
        presetId: 'alprazolam',
        hoursSinceIngestion: 5,
        isExtendedRelease: true,
      },
      { massiveOverdoseDelay: true, nowDate: fixedNow },
    );

    expect(ir.phase).toBe('decay');
    expect(xr.phase).toBe('peak-window');
    expect(xr.activePeakEndH).toBeGreaterThan(ir.activePeakEndH);
  });

  it('gère le mode personnalisé et rejette proprement les valeurs hors bornes', () => {
    const validCustom = evaluateSubstancePk(
      {
        id: 'c1',
        presetId: 'custom',
        customName: 'Molécule X',
        customTmaxH: 3,
        customHalfLifeH: 10,
        hoursSinceIngestion: 1,
        isExtendedRelease: false,
      },
      { massiveOverdoseDelay: false, nowDate: fixedNow },
    );
    expect(validCustom.error).toBeUndefined();
    expect(validCustom.phase).toBe('rising');

    const badHours = evaluateSubstancePk(
      {
        id: 'c2',
        presetId: 'oxazepam',
        hoursSinceIngestion: 300,
        isExtendedRelease: false,
      },
      { massiveOverdoseDelay: true, nowDate: fixedNow },
    );
    expect(badHours.error).toBeDefined();
  });

  it('lève les alertes métabolite actif, QTc/QRS et toxicité retardée', () => {
    const cohort = evaluateToxCohort(
      [
        { id: '1', presetId: 'diazepam', hoursSinceIngestion: 2, isExtendedRelease: false },
        { id: '2', presetId: 'amitriptyline', hoursSinceIngestion: 2, isExtendedRelease: false },
        { id: '3', presetId: 'paracetamol', hoursSinceIngestion: 2, isExtendedRelease: false },
      ],
      { coIngestedAlcohol: false, massiveOverdoseDelay: true, nowDate: fixedNow },
    );

    expect(cohort.alerts.some((a) => a.includes('MÉTABOLITE(S) ACTIF(S)'))).toBe(true);
    expect(cohort.alerts.some((a) => a.includes('QTc / QRS'))).toBe(true);
    expect(cohort.alerts.some((a) => a.includes('TOXICITÉ RETARDÉE'))).toBe(true);
    expect(cohort.suggestedToolIds).toContain('calc-qtc');
    expect(formatClockOffset(fixedNow, 26)).toBe('J+1 14h00');
    expect(formatDurationH(2.5)).toBe('2 h 30');
  });

  it('inclut les nouveaux ISRS (Paroxétine, Escitalopram, Fluoxétine) et bêta-bloquants (Propranolol, Sotalol)', () => {
    expect(TOX_PRESETS_BY_ID.get('paroxetine')?.group).toBe('antidepressant');
    expect(TOX_PRESETS_BY_ID.get('escitalopram')?.isQtOrQrsRisk).toBe(true);
    expect(TOX_PRESETS_BY_ID.get('fluoxetine')?.activeMetaboliteNote).toContain('norfluoxétine');
    expect(TOX_PRESETS_BY_ID.get('propranolol')?.group).toBe('betablocker');
    expect(TOX_PRESETS_BY_ID.get('propranolol')?.isQtOrQrsRisk).toBe(true);
    expect(TOX_PRESETS_BY_ID.get('sotalol')?.isQtOrQrsRisk).toBe(true);
  });

  it('renseigne les effets indésirables en surdosage et antidotes pour les 34 molécules (dont 8 drogues)', () => {
    expect(TOX_PRESETS_BY_ID.size).toBe(34);
    for (const preset of TOX_PRESETS_BY_ID.values()) {
      expect(preset.overdoseSigns.length, `overdoseSigns manquant sur ${preset.id}`).toBeGreaterThanOrEqual(2);
      expect(preset.antidoteOrAction.trim().length, `antidoteOrAction manquant sur ${preset.id}`).toBeGreaterThan(10);
    }

    const venla = evaluateSubstancePk(
      { id: 'v', presetId: 'venlafaxine', hoursSinceIngestion: 2, isExtendedRelease: false },
      { massiveOverdoseDelay: true, nowDate: fixedNow },
    );
    expect(venla.overdoseSigns.some((s) => s.toLowerCase().includes('tachycardie'))).toBe(true);
    expect(venla.antidoteOrAction.length).toBeGreaterThan(10);

    // Drogues récréatives / stupéfiants
    expect(TOX_PRESETS_BY_ID.get('cocaine')?.group).toBe('illicit');
    expect(TOX_PRESETS_BY_ID.get('cocaine')?.isQtOrQrsRisk).toBe(true);
    expect(TOX_PRESETS_BY_ID.get('mdma')?.overdoseSigns.some((s) => s.toLowerCase().includes('hyponatrémie'))).toBe(true);
    expect(TOX_PRESETS_BY_ID.get('ghb')?.isCnsDepressant).toBe(true);
    expect(TOX_PRESETS_BY_ID.get('opioids-illicit')?.antidoteOrAction.toLowerCase()).toContain('naloxone');
  });
});

describe('Moteur Alcoolémie & Élimination (Widmark / Watson)', () => {
  const fixedNow = new Date(2026, 11, 29, 22, 0, 0);

  it('calcule les grammes d’éthanol et applique Widmark standard H vs F', () => {
    expect(computeGramsOfEthanol(50, 5, 2)).toBeCloseTo(40, 2);

    const male = evaluateAlcoholPk({
      sex: 'male',
      weightKg: 75,
      fasting: false,
      chronicHeavyDrinker: false,
      hoursSinceFirstDrink: 1,
      hoursSinceLastDrink: 0.5,
      drinks: [{ id: 'b', label: 'Pinte', volumeCl: 50, abvPercent: 5, count: 2 }],
      nowDate: fixedNow,
    });
    const female = evaluateAlcoholPk({
      sex: 'female',
      weightKg: 75,
      fasting: false,
      chronicHeavyDrinker: false,
      hoursSinceFirstDrink: 1,
      hoursSinceLastDrink: 0.5,
      drinks: [{ id: 'b', label: 'Pinte', volumeCl: 50, abvPercent: 5, count: 2 }],
      nowDate: fixedNow,
    });

    expect(male.formulaUsed).toBe('Widmark standard');
    expect(male.absorptionStillOngoing).toBe(true);
    expect(female.peakTheoreticalGPerL).toBeGreaterThan(male.peakTheoreticalGPerL);
    expect(male.hoursTo050Standard).toBeGreaterThan(0);
    expect(male.hoursTo000Conservative).toBeGreaterThan(male.hoursTo000Standard);
    expect(male.timeline.length).toBeGreaterThan(1);
  });

  it('bascule sur Watson quand âge et taille sont renseignés et rejette les valeurs invalides', () => {
    const watson = evaluateAlcoholPk({
      sex: 'male',
      weightKg: 80,
      ageYears: 30,
      heightCm: 180,
      fasting: true,
      chronicHeavyDrinker: false,
      hoursSinceFirstDrink: 2,
      hoursSinceLastDrink: 1,
      drinks: [{ id: 'w', label: 'Vin', volumeCl: 12, abvPercent: 12, count: 4 }],
      nowDate: fixedNow,
    });

    expect(watson.error).toBeUndefined();
    expect(watson.formulaUsed).toContain('Watson');
    expect(watson.absorptionStillOngoing).toBe(false);
    expect(Number.isFinite(watson.diffusionCoeffR)).toBe(true);

    const badWeight = evaluateAlcoholPk({
      sex: 'male',
      weightKg: 5,
      fasting: false,
      chronicHeavyDrinker: false,
      hoursSinceFirstDrink: 1,
      hoursSinceLastDrink: 1,
      drinks: [{ id: 'w', label: 'Vin', volumeCl: 12, abvPercent: 12, count: 2 }],
      nowDate: fixedNow,
    });
    expect(badWeight.error).toBeDefined();
  });
});
