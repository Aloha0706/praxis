/**
 * Configuration globale de Praxis.
 *
 * Politique de confidentialité :
 * - Zéro backend, zéro compte, zéro donnée patient stockée.
 * - localStorage est réservé uniquement aux préférences (favoris, mode Adulte/Pédiatrie).
 */

export const APP_NAME = 'Praxis';
export const APP_TAGLINE = 'Compagnon de raisonnement clinique';
export const APP_VERSION = '0.1.0 — Phase 0 (Squelette)';

/**
 * Avertissement clinique public.
 *
 * L'application étant destinée en priorité à ton usage personnel, cet avertissement
 * reste masqué par défaut (`false`).
 *
 * /* POUR UN PARTAGE PUBLIC : passer à `true` pour afficher l'avertissement en gras
 *    et bien visible sur l'écran d'accueil et le pied de page. *\/
 */
export const SHOW_PUBLIC_DISCLAIMER = false;

export const PUBLIC_DISCLAIMER_TITLE = 'Aide au raisonnement clinique — Usage informatif';
export const PUBLIC_DISCLAIMER_TEXT =
  "Praxis est conçu pour structurer et faire aboutir le raisonnement clinique, jamais pour remplacer le jugement médical, l'examen clinique ni les protocoles locaux. Vérifiez systématiquement les calculs et posologies avant toute décision thérapeutique.";

export const PHASE0_DEMO_BANNER =
  'DÉMO PHASE 0 — Contenu témoin destiné à tester la tuyauterie. À valider cliniquement avant usage réel.';
