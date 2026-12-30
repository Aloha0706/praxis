# Praxis — Compagnon de raisonnement clinique (PWA hors-ligne)

> **Statut actuel :** Phase 0 — Squelette fonctionnel avec mini-réseau témoin (à valider cliniquement).

## Ce que contient la version actuelle

- **PWA 100 % hors-ligne** : tout est bundlé en local (zéro CDN, zéro compte, zéro donnée patient stockée).
- **Mode sombre mobile-first** optimisé pour usage au pouce sur Google Pixel 8 Pro (clavier numérique décimal natif).
- **Navigation historique native & fil d'Ariane** : Précédent / Suivant PC, geste Retour Android (ferme d'abord les tiroirs d'outils), bouton Accueil et fil d'Ariane cliquable.
- **Mode Adulte / Pédiatrie dynamique par âge** (7 tranches `< 1 mois` à `12–18 ans`, poids facultatif éphémère, constantes/normes adaptées dans Fiches, Bio et ECG).
- **4 moteurs génériques** :
  1. **Calculateurs & fonctions appelables inline** (`src/engines/calculator/`) : **21 outils** (Ions/Rein, Pneumo/MG, Urgences/Réa, ECG).
  2. **Bio combinatoire A ↔ B + Interpréteur GDS/GSV** (`src/engines/bio/`, `src/engines/abg/`) : cocher des paramètres pour débloquer ratios/profils, mode inverse B → A, et gazométrie artérielle/veineuse avec double mode Clinique / Entraînement (« Pêcher »).
  3. **Fiches fractales & gestes** (`src/engines/sheet/`) : points d'appel, situations, gestes cochables et **16 fiches de sémiologie** distillées depuis `clinique/`.
  4. **ECG** (`src/engines/ecg/`) : mesures objectives, lecture **FRACHI**, calculateurs **QTc** et **Axe électrique (DI/aVF ± DII)**.
- **Sécurité clinique verrouillée** : conversions d'unités SI canoniques, contrôle Henderson-Hasselbalch, verrou veineux Byrne 2014, bornes physiologiques strictes, zéro `NaN`/`Infinity`, **49 tests unitaires Vitest**.

## Commandes utiles

```powershell
# Lancer en local (accessible aussi depuis le Pixel 8 Pro sur le même Wi-Fi)
npm run dev

# Vérifier le typage TypeScript strict
npm run typecheck

# Lancer la suite de tests de sécurité clinique
npm test

# Construire la version production PWA hors-ligne
npm run build
```

## Activer l'avertissement public (si partage ultérieur)

Dans `src/core/config.ts`, passer `SHOW_PUBLIC_DISCLAIMER` de `false` à `true`.
