import type { PediatricAgeBandId } from './vitalNorms';
import { formatClinicalNumber } from '../units/converter';

/**
 * Calculateur posologique pédiatrique d'urgence au poids (fonctions pures, zéro UI, zéro persistance).
 * Toujours plafonné aux doses maximales adultes.
 *
 * Sources de référence : ERC Paediatric Life Support 2021 / SFAR / SFP / BNFc.
 */

export interface PediatricDoseRow {
  id: string;
  drug: string;
  indication: string;
  doseText: string;
  detail: string;
  contraindicated?: boolean;
  tone: 'default' | 'emergency' | 'warning';
}

export type PediatricDosesResult =
  | { status: 'invalid'; reason: string }
  | { status: 'ok'; weightKg: number; rows: PediatricDoseRow[] };

export function computePediatricDoses(
  weightKg: number,
  bandId: PediatricAgeBandId,
): PediatricDosesResult {
  if (!Number.isFinite(weightKg) || weightKg < 2 || weightKg > 100) {
    return {
      status: 'invalid',
      reason: 'Poids hors plage pédiatrique sécurisée (2 à 100 kg). Vérifiez la saisie.',
    };
  }

  const isUnder3Months = bandId === 'neonate' || bandId === 'infant_1_3m';

  const paracetamolDose = Math.min(1000, Math.round(weightKg * 15));
  const paracetamolDaily = Math.min(4000, Math.round(weightKg * 60));

  const ibuprofenDose = Math.min(400, Math.round(weightKg * 10));
  const ibuprofenDaily = Math.min(1200, Math.round(weightKg * 30));

  const amoxOmaDaily = Math.min(3000, Math.round(weightKg * 80));
  const amoxAngineDaily = Math.min(2000, Math.round(weightKg * 50));

  const ondansetronDose = Math.min(4, Math.round(weightKg * 0.15 * 10) / 10);

  const bolus10 = Math.min(500, Math.round(weightKg * 10));
  const bolus20 = Math.min(1000, Math.round(weightKg * 20));

  const epiAcrMcg = Math.min(1000, Math.round(weightKg * 10));
  const epiAcrMl = Math.round((epiAcrMcg / 100) * 10) / 10; // solution 0,1 mg/mL = 100 µg/mL

  const epiAnaphMcg = Math.min(500, Math.round(weightKg * 10));
  const epiAnaphMl = Math.round((epiAnaphMcg / 1000) * 100) / 100; // solution pure 1 mg/mL = 1 000 µg/mL

  const g10Ml = Math.min(100, Math.round(weightKg * 2));

  const rows: PediatricDoseRow[] = [
    {
      id: 'paracetamol',
      drug: 'Paracétamol',
      indication: 'Fièvre / douleur (PO ou IV)',
      doseText: `${paracetamolDose} mg / prise`,
      detail: `Toutes les 6 h (max ${paracetamolDaily} mg/j · plafond 1 g/prise et 4 g/j).`,
      tone: 'default',
    },
    isUnder3Months
      ? {
          id: 'ibuprofene',
          drug: 'Ibuprofène',
          indication: 'CONTRE-INDIQUÉ < 3 mois',
          doseText: 'NE PAS ADMINISTRER',
          detail: 'Âge < 3 mois : contre-indication formelle (risque rénal / infection invasive).',
          contraindicated: true,
          tone: 'warning',
        }
      : {
          id: 'ibuprofene',
          drug: 'Ibuprofène',
          indication: 'Fièvre / douleur (PO)',
          doseText: `${ibuprofenDose} mg / prise`,
          detail: `Max ${ibuprofenDaily} mg/j (plafond 400 mg/prise). CI : varicelle, déshydratation, infection sévère !`,
          tone: 'default',
        },
    {
      id: 'amox',
      drug: 'Amoxicilline',
      indication: 'OMA / pneumonie · angine',
      doseText: `${amoxOmaDaily} mg/j (OMA/Pnp)`,
      detail: `En 2–3 prises (plafond 3 g/j). Angine SGA : ${amoxAngineDaily} mg/j (plafond 2 g/j).`,
      tone: 'default',
    },
    {
      id: 'ondansetron',
      drug: 'Ondansétron',
      indication: 'Vomissements / GEA (PO ou IV)',
      doseText: `${formatClinicalNumber(ondansetronDose, 1)} mg / prise`,
      detail: '0,15 mg/kg (plafond 4 mg) ; surveiller QTc si facteurs de risque.',
      tone: 'default',
    },
    {
      id: 'nacl',
      drug: 'Cristalloïde (NaCl 0,9 % / équilibré)',
      indication: 'Remplissage vasculaire (choc)',
      doseText: `${bolus10} – ${bolus20} mL / bolus`,
      detail: '10 à 20 mL/kg (max 500–1 000 mL), réévaluer foie / crépitants / TRC après chaque bolus (ERC 2021).',
      tone: 'emergency',
    },
    {
      id: 'epi-acr',
      drug: 'Adrénaline — ACR (IV / IO)',
      indication: 'Arrêt cardiaque (dilution 0,1 mg/mL)',
      doseText: `${epiAcrMcg} µg (${formatClinicalNumber(epiAcrMl, 1)} mL)`,
      detail: '10 µg/kg (plafond 1 mg = 10 mL de 1 mg dans 10 mL). Toutes les 3–5 min.',
      tone: 'emergency',
    },
    {
      id: 'epi-anaph',
      drug: 'Adrénaline — Anaphylaxie (IM)',
      indication: 'Face antéro-latérale cuisse (pure 1 mg/mL)',
      doseText: `${epiAnaphMcg} µg (${formatClinicalNumber(epiAnaphMl, 2)} mL)`,
      detail: '10 µg/kg (plafond 0,5 mg = 0,5 mL de solution pure 1 mg/mL).',
      tone: 'emergency',
    },
    {
      id: 'g10',
      drug: 'Glucose 10 % (IV)',
      indication: 'Hypoglycémie sévère',
      doseText: `${g10Ml} mL IV`,
      detail: '2 mL/kg (= 0,2 g/kg, plafond 100 mL) puis contrôle glycémie capillaire.',
      tone: 'emergency',
    },
  ];

  return { status: 'ok', weightKg, rows };
}
