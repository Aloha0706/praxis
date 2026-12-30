export type VaccineAudienceId =
  | 'nourrisson'
  | 'enfant-ado'
  | 'adulte'
  | 'grossesse'
  | 'senior'
  | 'rattrapage';

export type VaccineStatus = 'obligatoire' | 'recommande' | 'anticorps';

export interface VaccineEntry {
  id: string;
  audience: VaccineAudienceId;
  ageLabel: string;
  diseases: string;
  status: VaccineStatus;
  commercialNames: string[];
  schedule: string;
  keyNotes: string[];
  keywords: string[];
}

export const VACCINE_CALENDAR_VINTAGE =
  'Calendrier vaccinal 2025/2026 (Ministère de la Santé / HAS) — à réviser chaque avril';

export const VACCINE_AUDIENCE_TABS: Array<{
  id: VaccineAudienceId;
  label: string;
}> = [
  { id: 'nourrisson', label: 'Nourrisson (0–2 ans)' },
  { id: 'enfant-ado', label: 'Enfant & Ado' },
  { id: 'adulte', label: 'Adulte' },
  { id: 'grossesse', label: 'Grossesse' },
  { id: 'senior', label: 'Senior (≥ 65 ans)' },
  { id: 'rattrapage', label: 'Rattrapages / Clés' },
];

export const VACCINE_ENTRIES: VaccineEntry[] = [
  // NOURRISSON (0–2 ans)
  {
    id: 'vac-hexavalent',
    audience: 'nourrisson',
    ageLabel: '2 mois · 4 mois · 11 mois',
    diseases: 'Diphtérie · Tétanos · Coqueluche · Polio · Hib · Hépatite B',
    status: 'obligatoire',
    commercialNames: ['Infanrix hexa', 'Hexyon', 'Vaxelis'],
    schedule: 'Primovaccination à 2 et 4 mois, rappel impératif à 11 mois (schéma 2+1).',
    keyNotes: [
      'Obligatoire pour tous les nourrissons nés depuis le 1er janvier 2018.',
      'Privilégier la même spécialité pour le schéma complet si possible.',
    ],
    keywords: ['dtcp', 'hib', 'hepb', 'hexavalent', '2 mois', '4 mois', '11 mois'],
  },
  {
    id: 'vac-pneumo-ped',
    audience: 'nourrisson',
    ageLabel: '2 mois · 4 mois · 11 mois',
    diseases: 'Pneumocoque (infections invasives & méningites)',
    status: 'obligatoire',
    commercialNames: ['Prevenar 13', 'Vaxneuvance', 'Prevenar 20'],
    schedule: '2 et 4 mois + rappel à 11 mois (prématuré : 2, 3, 4 et 11 mois).',
    keyNotes: [
      'Si Prevenar 20 (VPC20) utilisé chez le nourrisson : vérifier le schéma en vigueur (3+1 : 2, 3, 4 et 11 mois selon AMM/HAS).',
      'Co-administration possible avec l’hexavalent sur un site d’injection distinct.',
    ],
    keywords: ['pneumocoque', 'prevenar', 'vaxneuvance', 'vpc13', 'vpc15', 'vpc20'],
  },
  {
    id: 'vac-menb',
    audience: 'nourrisson',
    ageLabel: '3 mois · 5 mois · 12 mois',
    diseases: 'Méningocoque B',
    status: 'obligatoire',
    commercialNames: ['Bexsero'],
    schedule: '1re dose à 3 mois, 2e dose à 5 mois, rappel à 12 mois.',
    keyNotes: [
      'Obligatoire chez le nourrisson depuis le 1er janvier 2025 !',
      'Fièvre fréquente dans les 24–48 h : paracétamol prophylactique/systématique recommandé à discuter avec les parents.',
    ],
    keywords: ['meningocoque b', 'bexsero', 'menb', '2025', '3 mois', '5 mois', '12 mois'],
  },
  {
    id: 'vac-menacwy-ped',
    audience: 'nourrisson',
    ageLabel: '6 mois · 12 mois',
    diseases: 'Méningocoques A, C, W, Y',
    status: 'obligatoire',
    commercialNames: ['Nimenrix', 'MenQuadfi'],
    schedule: '1re dose à 6 mois (Nimenrix selon AMM) puis rappel à 12 mois (Nimenrix ou MenQuadfi).',
    keyNotes: [
      'Remplace la vaccination méningocoque C seule et devient OBLIGATOIRE depuis le 1er janvier 2025 !',
      'Protège aussi contre les souches W et Y en forte recrudescence.',
    ],
    keywords: ['meningocoque', 'acwy', 'nimenrix', 'menquadfi', 'men c', '2025'],
  },
  {
    id: 'vac-ror',
    audience: 'nourrisson',
    ageLabel: '12 mois · 16–18 mois',
    diseases: 'Rougeole · Oreillons · Rubéole (ROR)',
    status: 'obligatoire',
    commercialNames: ['Priorix', 'M-M-RvaxPro'],
    schedule: '1re dose à 12 mois, 2e dose entre 16 et 18 mois.',
    keyNotes: [
      'Vaccin vivant atténué : contre-indiqué en cas d’immunodépression sévère.',
      'Intervalle minimal de 1 mois entre les 2 doses si rattrapage.',
    ],
    keywords: ['ror', 'rougeole', 'oreillons', 'rubeole', 'priorix', 'mmrvaxpro'],
  },
  {
    id: 'vac-rotavirus',
    audience: 'nourrisson',
    ageLabel: '2 mois · 3 mois (± 4 mois)',
    diseases: 'Rotavirus (gastro-entérites aiguës sévères)',
    status: 'recommande',
    commercialNames: ['Rotarix', 'RotaTeq'],
    schedule: 'Voie orale : Rotarix 2 doses (2 et 3 mois) · RotaTeq 3 doses (2, 3 et 4 mois).',
    keyNotes: [
      'À terminer avant 6 mois (Rotarix) ou 8 mois (RotaTeq).',
      'Informer les parents des signes d’invagination intestinale aiguë (pleurs paroxystiques, pâleur, vomissements, sang dans les selles).',
    ],
    keywords: ['rotavirus', 'rotarix', 'rotateq', 'gastro', 'oral'],
  },
  {
    id: 'vac-vrs-nrs',
    audience: 'nourrisson',
    ageLabel: 'Saison épidémique VRS',
    diseases: 'Virus Respiratoire Syncytial (bronchiolite)',
    status: 'anticorps',
    commercialNames: ['Beyfortus'],
    schedule: '1 injection IM unique (50 mg si < 5 kg ; 100 mg si ≥ 5 kg) — anticorps monoclonal (nirsévimab).',
    keyNotes: [
      'Alternative à la vaccination maternelle par Abrysvo pendant la grossesse (choisir l’une des deux stratégies).',
    ],
    keywords: ['vrs', 'bronchiolite', 'beyfortus', 'nirsevimab', 'anticorps'],
  },

  // ENFANT & ADO
  {
    id: 'vac-6ans',
    audience: 'enfant-ado',
    ageLabel: '6 ans',
    diseases: 'Diphtérie · Tétanos · Coqueluche · Polio (DTCaP)',
    status: 'recommande',
    commercialNames: ['Tetravac', 'InfanrixTetra'],
    schedule: '1 dose de rappel pleine dose (DTCaP) à 6 ans.',
    keyNotes: ['Vérifier systématiquement que les 2 doses de ROR ont bien été reçues.'],
    keywords: ['6 ans', 'tetravac', 'infanrixtetra', 'dtcap', 'coqueluche'],
  },
  {
    id: 'vac-11-13ans',
    audience: 'enfant-ado',
    ageLabel: '11–13 ans',
    diseases: 'Diphtérie · Tétanos · Coqueluche · Polio (dTcaP)',
    status: 'recommande',
    commercialNames: ['Boostrixtetra', 'Repevax'],
    schedule: '1 dose à valence réduite (dTcaP) entre 11 et 13 ans.',
    keyNotes: ['Rendez-vous clé pour vérifier le statut Hépatite B et proposer HPV + Méningo ACWY.'],
    keywords: ['11 ans', '13 ans', 'boostrixtetra', 'repevax', 'dtcap'],
  },
  {
    id: 'vac-hpv',
    audience: 'enfant-ado',
    ageLabel: '11–14 ans (rattrapage 15–19 ans)',
    diseases: 'Papillomavirus humains (HPV)',
    status: 'recommande',
    commercialNames: ['Gardasil 9'],
    schedule: 'Filles & garçons : 11–14 ans = 2 doses (M0, M6–M13) · Rattrapage 15–19 ans = 3 doses (M0, M2, M6).',
    keyNotes: ['Également recommandé jusqu’à 26 ans chez les HSH (hommes ayant des relations sexuelles avec des hommes).'],
    keywords: ['hpv', 'papillomavirus', 'gardasil', 'ado', 'col'],
  },
  {
    id: 'vac-menacwy-ado',
    audience: 'enfant-ado',
    ageLabel: '11–14 ans (rattrapage 15–24 ans)',
    diseases: 'Méningocoques A, C, W, Y',
    status: 'recommande',
    commercialNames: ['Nimenrix', 'MenQuadfi', 'Menveo'],
    schedule: '1 dose unique entre 11 et 14 ans (indépendamment des injections antérieures de la petite enfance).',
    keyNotes: ['Rattrapage recommandé de 15 à 24 ans inclus (forte incidence chez l’ado/jeune adulte).'],
    keywords: ['meningocoque', 'acwy', 'ado', 'nimenrix', 'menquadfi', 'menveo'],
  },

  // ADULTE
  {
    id: 'vac-adulte-dtp',
    audience: 'adulte',
    ageLabel: '25 ans · 45 ans · 65 ans',
    diseases: 'Diphtérie · Tétanos · Polio (± Coqueluche à 25 ans)',
    status: 'recommande',
    commercialNames: ['Boostrixtetra', 'Repevax', 'Revaxis'],
    schedule: 'À 25 ans : dTcaP (Boostrixtetra / Repevax) · À 45 ans : dTP (Revaxis) · À 65 ans puis tous les 10 ans : dTP (Revaxis).',
    keyNotes: [
      'Rattrapage coqueluche à 25 ans (et jusqu’à 39 ans si non fait à 25 ans) et stratégie cocooning autour des nourrissons.',
    ],
    keywords: ['25 ans', '45 ans', '65 ans', 'revaxis', 'boostrixtetra', 'repevax', 'dtp'],
  },
  {
    id: 'vac-adulte-grippe-covid',
    audience: 'adulte',
    ageLabel: 'Annuel (terrains à risque)',
    diseases: 'Grippe saisonnière & COVID-19',
    status: 'recommande',
    commercialNames: ['Vaxigrip Tetra', 'Influvac Tetra', 'Flucelvax Tetra', 'Comirnaty'],
    schedule: '1 dose annuelle à l’automne chez les personnes à risque (maladies chroniques, obésité IMC ≥ 40, grossesse, professionnels de santé).',
    keyNotes: ['Co-administration grippe + COVID-19 possible le même jour sur deux sites différents.'],
    keywords: ['grippe', 'covid', 'vaxigrip', 'influvac', 'comirnaty'],
  },

  // GROSSESSE
  {
    id: 'vac-grossesse-coqueluche',
    audience: 'grossesse',
    ageLabel: 'À chaque grossesse (20–36 SA)',
    diseases: 'Coqueluche (protection du nouveau-né)',
    status: 'recommande',
    commercialNames: ['Boostrixtetra', 'Repevax'],
    schedule: '1 dose de dTcaP à chaque grossesse, idéalement entre 20 et 36 SA (si non fait ≥ 1 mois avant l’accouchement).',
    keyNotes: ['Transfert transplacentaire des anticorps protégeant le nourrisson avant sa propre vaccination à 2 mois.'],
    keywords: ['grossesse', 'coqueluche', '20 sa', '36 sa', 'boostrixtetra', 'repevax'],
  },
  {
    id: 'vac-grossesse-vrs',
    audience: 'grossesse',
    ageLabel: '32–36 SA (saison VRS)',
    diseases: 'VRS / Bronchiolite (protection passive du nourrisson)',
    status: 'recommande',
    commercialNames: ['Abrysvo'],
    schedule: '1 dose unique entre 32 et 36 SA (à distance de 2 semaines du vaccin coqueluche dTcaP).',
    keyNotes: ['Alternative à Beyfortus chez le nouveau-né : ne pas cumuler inutilement sauf indication particulière.'],
    keywords: ['grossesse', 'vrs', 'abrysvo', '32 sa', 'bronchiolite'],
  },
  {
    id: 'vac-grossesse-grippe-covid',
    audience: 'grossesse',
    ageLabel: 'Tout trimestre',
    diseases: 'Grippe saisonnière & COVID-19',
    status: 'recommande',
    commercialNames: ['Vaxigrip Tetra', 'Influvac Tetra', 'Comirnaty'],
    schedule: 'Recommandés quel que soit le trimestre de la grossesse.',
    keyNotes: ['Vaccins inactivés / ARNm sûrs pendant la grossesse ; protègent la mère et le nourrisson.'],
    keywords: ['grossesse', 'grippe', 'covid', 'trimestre'],
  },

  // SENIOR (≥ 65 ans)
  {
    id: 'vac-senior-zona',
    audience: 'senior',
    ageLabel: '≥ 65 ans (et immunodéprimés ≥ 18 ans)',
    diseases: 'Zona',
    status: 'recommande',
    commercialNames: ['Shingrix'],
    schedule: '2 doses IM espacées de 2 mois (intervalle possible jusqu’à 6 mois).',
    keyNotes: ['Remplace définitivement Zostavax (vaccin recombinant non vivant, utilisable chez l’immunodéprimé !).'],
    keywords: ['zona', 'shingrix', '65 ans', 'senior'],
  },
  {
    id: 'vac-senior-pneumo',
    audience: 'senior',
    ageLabel: '≥ 65 ans (élargissement 2025) & terrains à risque',
    diseases: 'Pneumocoque',
    status: 'recommande',
    commercialNames: ['Prevenar 20'],
    schedule: '1 dose unique de VPC20 (Prevenar 20) — remplace l’ancien schéma séquentiel VPC13 + VPP23 !',
    keyNotes: ['En 2025, la recommandation Prevenar 20 est étendue à tous les adultes ≥ 65 ans sans comorbidité requise.'],
    keywords: ['pneumocoque', 'prevenar 20', 'vpc20', '65 ans', 'senior'],
  },
  {
    id: 'vac-senior-vrs',
    audience: 'senior',
    ageLabel: '≥ 75 ans (ou ≥ 65 ans avec patho. cardio-respiratoire)',
    diseases: 'VRS (Virus Respiratoire Syncytial)',
    status: 'recommande',
    commercialNames: ['Abrysvo', 'Arexvy'],
    schedule: '1 dose unique (recommandation HAS 2024/2025 — à suivre selon modalités de prise en charge).',
    keyNotes: ['Vise à prévenir les hospitalisations cardio-respiratoires sévères du sujet âgé.'],
    keywords: ['vrs', 'arexvy', 'abrysvo', '75 ans', 'senior'],
  },
  {
    id: 'vac-senior-dtp-grippe',
    audience: 'senior',
    ageLabel: '≥ 65 ans (tous les 10 ans / annuel)',
    diseases: 'dTP · Grippe · COVID-19',
    status: 'recommande',
    commercialNames: ['Revaxis', 'Vaxigrip Tetra', 'Influvac Tetra', 'Efluelda', 'Comirnaty'],
    schedule: 'dTP tous les 10 ans (65, 75, 85 ans…) · Grippe & COVID-19 chaque automne.',
    keyNotes: ['Vaccin grippe haute dose (Efluelda) disponible selon disponibilité/recommandations annuelles pour les ≥ 65 ans.'],
    keywords: ['dtp', 'revaxis', 'grippe', 'efluelda', 'senior', '75 ans'],
  },

  // RATTRAPAGES / CLÉS
  {
    id: 'vac-rattr-ror',
    audience: 'rattrapage',
    ageLabel: 'Nés depuis 1980',
    diseases: 'ROR (Rougeole · Oreillons · Rubéole)',
    status: 'recommande',
    commercialNames: ['Priorix', 'M-M-RvaxPro'],
    schedule: 'Toute personne née depuis 1980 doit avoir reçu 2 doses au total (intervalle minimal 1 mois).',
    keyNotes: ['Vérifier l’absence de grossesse et éviter une grossesse dans le mois qui suit l’injection.'],
    keywords: ['rattrapage', 'ror', '1980', 'priorix'],
  },
  {
    id: 'vac-rattr-hepb',
    audience: 'rattrapage',
    ageLabel: 'Tout âge (si non vacciné)',
    diseases: 'Hépatite B',
    status: 'recommande',
    commercialNames: ['Engerix B', 'HBVaxPro'],
    schedule: 'Schéma standard adulte : 3 doses (M0, M1, M6) · Schéma accéléré possible si urgence.',
    keyNotes: ['Chez les soignants : vérification obligatoire des anticorps anti-HBs (≥ 10 ou ≥ 100 UI/L selon profil).'],
    keywords: ['hepatite b', 'engerix', 'hbvaxpro', 'rattrapage', 'soignant'],
  },
  {
    id: 'vac-rattr-tetanos',
    audience: 'rattrapage',
    ageLabel: 'Plaie / Urgences',
    diseases: 'Tétanos (prophylaxie post-exposition)',
    status: 'recommande',
    commercialNames: ['Revaxis', 'Boostrixtetra', 'Gammatetanos'],
    schedule: 'Vérifier la date du dernier rappel : si délai dépassé → vaccin dTP (± immunoglobulines si plaie à risque majeur et schéma incomplet).',
    keyNotes: ['Plaie mineure propre : rappel si > 20 ans (adulte < 65 ans) ou > 10 ans (≥ 65 ans). Plaie majeure/souillée : rappel si > 10 ans (ou > 5 ans si risque fort).'],
    keywords: ['tetanos', 'plaie', 'suture', 'revaxis', 'immunoglobuline'],
  },
];
