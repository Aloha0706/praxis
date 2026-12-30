import { useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Baby,
  ClipboardCheck,
  ChevronDown,
  ChevronUp,
  Ear,
  Eye,
  Ruler,
  Syringe,
} from 'lucide-react';
import {
  PEDIATRIC_AGE_BANDS,
  getPediatricBand,
  type PediatricAgeBandId,
} from '../../core/pediatrics/vitalNorms';
import { computePediatricDoses } from '../../core/pediatrics/pediatricDoses';
import { VaccinesEngineView } from '../../engines/vaccines/VaccinesEngineView';

interface PediatricsHubScreenProps {
  pediatricBandId: PediatricAgeBandId;
  weightKgRaw: string;
  onChangeBand: (bandId: PediatricAgeBandId) => void;
  onChangeWeightRaw: (raw: string) => void;
  onOpenBrick: (id: string) => void;
}

type PedsTab = 'quicklook' | 'acquisitions' | 'sens' | 'mensurations' | 'vaccins' | 'urgences';
type MilestoneAgeKey = '2m' | '4m' | '6m' | '9m' | '12m' | '18m' | '24m' | '36m' | '4-5y' | '6-10y' | '11-18y';
type MandatoryCertKey = 'cs8' | 'cs9' | 'cs24';

const MANDATORY_CERTIFICATES: Record<
  MandatoryCertKey,
  {
    shortLabel: string;
    title: string;
    timing: string;
    sections: Array<{ heading: string; items: string[] }>;
  }
> = {
  cs8: {
    shortLabel: 'CS8 · 8e jour',
    title: 'Certificat du 8e jour (CS8)',
    timing: 'Avant le 8e jour de vie (maternité ou retour à domicile)',
    sections: [
      {
        heading: 'Mensurations & Somatique',
        items: [
          'Poids (perte physiologique < 10 % · amorce de reprise), taille couché, périmètre crânien (PC).',
          'Auscultation cardiaque + pouls fémoraux (coarctation !), SpO₂ pré/post-ductale si protocole.',
          'OGE / position des testicules, perméabilité anale, ictère néonatal, ombilic, tonus axial / réflexes archaïques.',
        ],
      },
      {
        heading: 'Dépistages obligatoires (Hanches, Sensoriel, Guthrie)',
        items: [
          'Hanches (luxation congénitale) : manœuvres de Barlow / Ortolani + recherche de FdR (siège, ATCD familiaux, malposition des pieds) → échographie des hanches à 1 mois si FdR ou anomalie !',
          'Vision : lueur pupillaire bilatérale symétrique (écarter leucocorie / cataracte / rétinoblastome).',
          'Audition : dépistage néonatal universel OEA / PEAA.',
          'Dépistage néonatal biologique (test de Guthrie — programme national HAS élargi : phénylcétonurie, hypothyroïdie, HSC, mucoviscidose, déficit MCAD, drépanocytose, homocystinurie, leucinose, tyrosinémie, aciduries, déficit carnitine, etc.).',
        ],
      },
      {
        heading: 'Prévention & Conseils parents',
        items: [
          'Vitamine K1 (maternité + J4 + 1 mois si allaitement exclusif) et vitamine D quotidienne.',
          'Prévention mort inattendue du nourrisson : couchage sur le DOS, turbulette adaptée, matelas ferme, pièce 18–20 °C, zéro tabac.',
          'Prévention du syndrome du bébé secoué, sécurité siège-auto dos à la route.',
        ],
      },
    ],
  },
  cs9: {
    shortLabel: 'CS9 · 9e mois',
    title: 'Certificat du 9e mois (CS9)',
    timing: 'Au cours du 9e mois (entre 8 et 10 mois)',
    sections: [
      {
        heading: 'Mensurations & Somatique',
        items: [
          'Poids, taille couché, PC (reporting obligatoire sur courbes AFPA-CRESS 2018 / OMS), fontanelle antérieure.',
          'Auscultation cardio-pulmonaire, hanches (symétrie des plis / abduction), testicules en place, cavité buccale / premières dents.',
        ],
      },
      {
        heading: 'Acquisitions & Repérage TND',
        items: [
          'Tient assis seul sans appui (drapeau rouge si absent à 10 mois !).',
          'Passe un objet d’une main à l’autre, pince pouce-index en formation, lâche volontairement.',
          'Syllabes doublées (« ba-ba », « ma-ma »), réagit à son prénom, joue à « coucou-caché », angoisse de l’étranger.',
        ],
      },
      {
        heading: 'Sensoriel, Vaccins & Prévention',
        items: [
          'Vision : test à l’écran, reflets cornéens (tout strabisme constant ou > 4 mois = avis ophtalmo rapide !).',
          'Audition : réaction à la voix hors champ visuel, dépistage otites séromuqueuses (OSM) récidivantes.',
          'Vaccins à jour : Hexavalent (2, 4 m), Pneumocoque (2, 4 m), Méningocoque B (3, 5 m), Méningocoque ACWY (6 m).',
          'Diversification alimentaire (introduction des allergènes majeurs !), sécurité domestique (chutes, brûlures, noyade, intoxications), zéro écran.',
        ],
      },
    ],
  },
  cs24: {
    shortLabel: 'CS24 · 24e mois',
    title: 'Certificat du 24e mois (CS24)',
    timing: 'Au cours du 24e mois (entre 23 et 25 mois)',
    sections: [
      {
        heading: 'Mensurations & Somatique',
        items: [
          'Poids, taille (debout ≥ 2 ans !), PC, report sur courbe d’IMC (dépister trajectoire à risque précoce).',
          'Fontanelle antérieure fermée (habituellement 12–18 m), examen cardio-pulmonaire, abdomen, OGE, rachis.',
          'Bucco-dentaire : nombre de dents, brossage biquotidien avec dentifrice fluoré adapté, absence de caries du biberon.',
        ],
      },
      {
        heading: 'Acquisitions & Repérage TND / TSA (HAS)',
        items: [
          'Marche autonome fluide, court, monte les escaliers avec appui, tape dans un ballon.',
          'Empile 4–6 cubes, tourne les pages une par une.',
          'Associe 2 mots (drapeau rouge si absent à 24 mois !), comprend des consignes simples sans geste.',
          'Pointage proto-déclaratif, attention conjointe, jeu symbolique, contact oculaire (alerte TSA si absents ou régression).',
        ],
      },
      {
        heading: 'Sensoriel, Vaccins & Prévention',
        items: [
          'Vision (reflets cornéens, strabisme, poursuite) & audition (retentissement OSM sur le langage ?).',
          'Vaccins obligatoires complets à vérifier : rappels 11 m (Hexa + Pneumo), 12 m (Méningo B + ACWY + ROR dose 1), 16–18 m (ROR dose 2).',
          'Prévention : zéro écran < 3 ans, sommeil régulier, prévention des accidents domestiques & noyades.',
        ],
      },
    ],
  },
};

const MILESTONES: Record<
  MilestoneAgeKey,
  {
    label: string;
    motorGross: string;
    motorFine: string;
    language: string;
    social: string;
  }
> = {
  '2m': {
    label: '2 mois',
    motorGross: 'Soulève brièvement la tête en procubitus ; tonus axial en progression.',
    motorFine: 'Mains encore souvent fermées mais s’ouvrent progressivement ; suit un objet du regard.',
    language: 'Gazouillis / vocalises simples.',
    social: 'Sourire-réponse social présent (drapeau rouge si absent à 3 mois).',
  },
  '4m': {
    label: '4 mois',
    motorGross: 'Tient la tête droite fermement ; appui sur les avant-bras en procubitus.',
    motorFine: 'Ouvre les mains, porte les mains à la bouche, attrape un objet posé au contact.',
    language: 'Vocalise avec plaisir, rit aux éclats.',
    social: 'Reconnaît les parents, s’excite à la vue du biberon / sein.',
  },
  '6m': {
    label: '6 mois',
    motorGross: 'Se retourne ventre ↔ dos ; tient assis avec appui (trépied).',
    motorFine: 'Préhension volontaire palmaire globale, passe un objet d’une main à l’autre.',
    language: 'Babillage syllabique (ba, ma, da) ; réagit à son prénom.',
    social: 'Cherche le regard, imite des expressions simples.',
  },
  '9m': {
    label: '9 mois',
    motorGross: 'Tient assis seul sans appui ; rampe / se déplace à 4 pattes.',
    motorFine: 'Pince pouce-index en formation (inférieure) ; lâche volontairement.',
    language: 'Syllabes doublées (« ma-ma », « ba-ba ») ; comprend « non ».',
    social: 'Angoisse de l’étranger, joue à « coucou-caché », fait « au revoir » / « bravo ».',
  },
  '12m': {
    label: '12 mois',
    motorGross: 'Se met debout avec appui, marche le long des meubles (parfois 1ers pas).',
    motorFine: 'Pince pouce-index fine ; met des objets dans un récipient.',
    language: 'Pointe du doigt (proto-déclaratif !), 1–3 mots signifiants.',
    social: 'Attention conjointe (regarde ce que l’adulte pointe), imite les gestes du quotidien.',
  },
  '18m': {
    label: '18 mois',
    motorGross: 'Marche autonome acquise (drapeau rouge si absente à 18 mois !), commence à courir.',
    motorFine: 'Empile 3–4 cubes, gribouille spontanément, mange à la cuillère.',
    language: '≥ 5–10 mots compréhensibles, désigne 1–2 parties du corps, comprend des consignes simples.',
    social: 'Jeu symbolique naissant (donne à boire à la poupée), montre ce qu’il veut.',
  },
  '24m': {
    label: '24 mois',
    motorGross: 'Court bien, monte les escaliers marche par marche en tenant la rampe, tape dans un ballon.',
    motorFine: 'Tour de 6 cubes, tourne les pages d’un livre une par une.',
    language: 'Associe 2 mots (« maman partie », « veux eau »), vocabulaire ≥ 50 mots.',
    social: 'Joue à côté des autres enfants, imite l’adulte, début d’autonomie.',
  },
  '36m': {
    label: '36 mois',
    motorGross: 'Monte les escaliers en alternant les pieds, saute à pieds joints, pédale sur tricycle.',
    motorFine: 'Copie un cercle, enfile de grosses perles, déboutonne de gros boutons.',
    language: 'Phrases de 3 mots, utilise « je », compréhensible par un inconnu à ≥ 75 %.',
    social: 'Propreté diurne souvent acquise, joue AVEC d’autres enfants, pose « pourquoi ? ».',
  },
  '4-5y': {
    label: '4–5 ans',
    motorGross: 'Saute à cloche-pied (5 ans), équilibre unipodal, attrape un ballon.',
    motorFine: 'Dessine un bonhomme structuré (tête, tronc, membres), copie croix/carré, ciseaux.',
    language: 'Langage fluide sans trouble articulatoire majeur, raconte une histoire simple, prépare la conscience phonologique.',
    social: 'Jeux coopératifs à règles simples, latéralité établie, repérer précocement un trouble du langage / DYS.',
  },
  '6-10y': {
    label: '6–10 ans',
    motorGross: 'Coordination sportive, vélo sans roulettes ; dépister une scoliose (manœuvre d’Adams).',
    motorFine: 'Écriture cursive fluide, autonomie pour s’habiller / se laver.',
    language: 'Apprentissage lecture, écriture et calcul ; repérer dyslexie / dysorthographie / dyscalculie.',
    social: 'Intégration scolaire, attention (repérage TDAH), sommeil, écrans & surveillance rebond d’adiposité / IMC.',
  },
  '11-18y': {
    label: '11–18 ans',
    motorGross: 'Pic de croissance pubertaire · dépistage systématique scoliose (manœuvre d’Adams, gibbosité).',
    motorFine: 'Dextérité adulte ; vigilance douleurs musculosquelettiques de croissance / apophysites.',
    language: 'Raisonnement abstrait, autonomisation progressive du parcours de santé.',
    social: 'Puberté (Tanner : S2 8–13 ans fille, G2 ≥ 4 mL 9–14 ans garçon ; alerte si précoce ou tardive) + entretien HEADSSS seul avec l’ado (habitat, école, alimentation, drogues, sexualité, suicide/santé mentale).',
  },
};

const PERIOD_DETAILS: Record<
  '0-2' | '3-6' | '8-16',
  {
    title: string;
    tone: string;
    headingTone: string;
    exams: Array<{ age: string; content: string }>;
  }
> = {
  '0-2': {
    title: '0 – 2 ans (13 examens · dont CS8, CS9, CS24)',
    tone: 'border-sky-500/35 bg-sky-950/20',
    headingTone: 'text-sky-200',
    exams: [
      { age: 'Maternité / CS8 (J8)', content: 'Poids/taille/PC, pouls fémoraux, hanches (Barlow/Ortolani), OEA/PEAA, Guthrie élargi, lueur pupillaire, Vit K1 & D, prévention MIN.' },
      { age: 'J15', content: 'Reprise du poids de naissance, ictère persistant (écarter atrésie biliaire : selles décolorées !), allaitement/alimentation, ombilic.' },
      { age: '1 mois', content: 'Sourire-réponse en éveil, suivi oculaire, hanches (écho si FdR), Vit K1 si allaitement exclusif.' },
      { age: '2 mois', content: 'Vaccins obligatoires (Hexavalent + Pneumocoque dose 1, ± Rotavirus oral), tenue tête débutante, vocalises.' },
      { age: '3 mois', content: 'Vaccin Méningocoque B dose 1 (Bexsero), sourire-réponse net, hanches, suivi PC/croissance.' },
      { age: '4 mois', content: 'Hexavalent + Pneumocoque dose 2, tenue tête ferme, strabisme persistant → ophtalmo, début diversification (4–6 m).' },
      { age: '5 mois', content: 'Méningocoque B dose 2, retournement dos/ventre, préhension volontaire.' },
      { age: '6 mois', content: 'Méningocoque ACWY dose 1 (Nimenrix), station assise avec appui, diversification/allergènes.' },
      { age: '9e mois (CS9)', content: 'Assis sans appui, syllabes doublées, réaction prénom, strabisme/OSM, sécurité domestique.' },
      { age: '11 mois', content: 'Rappels obligatoires Hexavalent + Pneumocoque (schéma 2+1).' },
      { age: '12 mois', content: 'Rappels Méningo B + Méningo ACWY + ROR dose 1, pointage, attention conjointe, debout avec appui.' },
      { age: '16–18 mois', content: 'ROR dose 2, marche autonome (drapeau rouge si absente à 18 m !), 1ers mots, jeu symbolique.' },
      { age: '24e mois (CS24)', content: 'Taille debout, IMC, fermeture fontanelle, 2 mots associés, repérage TSA/TND, brossage fluoré, 0 écran.' },
    ],
  },
  '3-6': {
    title: '3 – 6 ans (4 examens : 3, 4, 5 et 6 ans)',
    tone: 'border-emerald-500/35 bg-emerald-950/20',
    headingTone: 'text-emerald-200',
    exams: [
      { age: '3 ans', content: 'Dépistage systématique amblyopie / acuité visuelle œil par œil, langage (phrases 3 mots), propreté diurne, courbe IMC.' },
      { age: '4 ans', content: 'Motricité fine (bonhomme, croix/carré), audition, repérage précoce troubles du langage oral, vie en collectivité.' },
      { age: '5 ans', content: 'Dépistage pré-CP (conscience phonologique, graphisme, latéralité), acuité visuelle / test de Lang, audiométrie.' },
      { age: '6 ans', content: 'Rappel vaccinal dTcaP/DTPC (Boostrixtetra/Repevax), IMC / rebond d’adiposité précoce, examen bucco-dentaire M’T dents, audition/vision.' },
    ],
  },
  '8-16': {
    title: '8 – 16 ans (3 examens : 8–9, 11–13, 15–16 ans)',
    tone: 'border-amber-500/35 bg-amber-950/20',
    headingTone: 'text-amber-200',
    exams: [
      { age: '8–9 ans', content: 'Dépistage troubles des apprentissages (DYS) / TDAH, IMC, vision (myopie), hygiène dentaire, début de surveillance rachis.' },
      { age: '11–13 ans', content: 'Puberté (stades de Tanner), scoliose (manœuvre d’Adams), vaccins (rappel dTcaP, HPV 11–14 ans, Méningo ACWY), écrans & sommeil.' },
      { age: '15–16 ans', content: 'Entretien HEADSSS confidentiel seul avec l’ado (santé mentale, risque suicidaire, addictions, sexualité/contraception), scoliose fin croissance, prévention traumatisme sonore.' },
    ],
  },
};

export function PediatricsHubScreen({
  pediatricBandId,
  weightKgRaw,
  onChangeBand,
  onChangeWeightRaw,
  onOpenBrick,
}: PediatricsHubScreenProps) {
  const [tab, setTab] = useState<PedsTab>('quicklook');
  const [selectedCert, setSelectedCert] = useState<MandatoryCertKey>('cs8');
  const [openPeriod, setOpenPeriod] = useState<'0-2' | '3-6' | '8-16' | null>(null);
  const [milestoneAge, setMilestoneAge] = useState<MilestoneAgeKey>('12m');
  const [patAppearanceAbn, setPatAppearanceAbn] = useState(false);
  const [patWorkAbn, setPatWorkAbn] = useState(false);
  const [patCircAbn, setPatCircAbn] = useState(false);

  const patVerdict = useMemo(() => {
    const a = patAppearanceAbn;
    const w = patWorkAbn;
    const c = patCircAbn;
    if (!a && !w && !c) {
      return {
        label: 'Stable',
        tone: 'border-emerald-500/50 bg-emerald-950/30 text-emerald-100',
        action: 'Évaluation clinique standard selon le motif de consultation et constantes de la tranche d’âge.',
      };
    }
    if (a && w && c) {
      return {
        label: 'Insuffisance cardio-pulmonaire (ACR imminent)',
        tone: 'border-rose-500 bg-rose-950/60 text-rose-100',
        action: 'URGENCE ABSOLUE : appel réa/déchocage immédiat, O₂ haut débit / ventilation assistée, accès vasculaire / IO, monitorage continu.',
      };
    }
    if (!a && w && !c) {
      return {
        label: 'Détresse respiratoire',
        tone: 'border-amber-500/55 bg-amber-950/35 text-amber-100',
        action: 'Position de confort, O₂ titré si SpO₂ basse, libération VAS, bronchodilatateur / adrénaline nébulisée selon cause.',
      };
    }
    if (a && w && !c) {
      return {
        label: 'Insuffisance respiratoire',
        tone: 'border-rose-500/70 bg-rose-950/45 text-rose-100',
        action: 'Hypoxie / hypercapnie probable ! O₂ haut débit immédiat, préparer support ventilatoire (VNI / HFNC / intubation).',
      };
    }
    if (!a && !w && c) {
      return {
        label: 'Choc compensé',
        tone: 'border-orange-500/55 bg-orange-950/35 text-orange-100',
        action: 'Perf. périphérique altérée malgré conscience préservée (tachycardie / TRC ≥ 3 s) : VVP/IO, bolus cristalloïde 10–20 mL/kg réévalué.',
      };
    }
    if (a && !w && c) {
      return {
        label: 'Choc décompensé',
        tone: 'border-rose-500 bg-rose-950/55 text-rose-100',
        action: 'URGENCE VITALE : hypotension / hypoperfusion cérébrale → O₂, VVP/IO immédiate, remplissage titré ± vasopresseur précoce.',
      };
    }
    if (a && !w && !c) {
      return {
        label: 'Dysfonction SNC / Métabolique',
        tone: 'border-amber-500/55 bg-amber-950/35 text-amber-100',
        action: 'Glycémie capillaire IMMÉDIATE (hypoglycémie ?), température, toxiques, trauma crânien / maltraitance, sepsis/méningite.',
      };
    }
    return {
      label: 'Détresse cardio-respiratoire mixte',
      tone: 'border-rose-500/70 bg-rose-950/45 text-rose-100',
      action: 'O₂, monitorage continu, VVP et recherche immédiate de la cause (sepsis, cardiopathie, anaphylaxie, détresse mixte).',
    };
  }, [patAppearanceAbn, patWorkAbn, patCircAbn]);

  const band = getPediatricBand(pediatricBandId);
  const parsedWeight = Number(weightKgRaw.replace(',', '.'));
  const doseResult = useMemo(() => {
    if (!weightKgRaw.trim()) return null;
    if (!Number.isFinite(parsedWeight)) return null;
    return computePediatricDoses(parsedWeight, pediatricBandId);
  }, [weightKgRaw, parsedWeight, pediatricBandId]);

  const tabs: Array<{ id: PedsTab; label: string; icon: typeof Baby }> = [
    { id: 'quicklook', label: 'Quick Look & Visites', icon: ClipboardCheck },
    { id: 'acquisitions', label: 'Acquisitions', icon: Baby },
    { id: 'sens', label: 'Audition & Vision', icon: Eye },
    { id: 'mensurations', label: 'Mensurations & PC', icon: Ruler },
    { id: 'vaccins', label: 'Vaccins', icon: Syringe },
    { id: 'urgences', label: 'Urgences & Normes', icon: Activity },
  ];

  const activeMilestone = MILESTONES[milestoneAge];

  return (
    <div className="space-y-4">
      {/* Onglets horizontaux */}
      <div className="flex gap-1.5 overflow-x-auto pb-1">
        {tabs.map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition-colors ${
                active
                  ? 'border-fuchsia-400/70 bg-fuchsia-500/20 text-fuchsia-100'
                  : 'border-slate-800 bg-slate-900/75 text-slate-400'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* Onglet 0 : Quick Look (PAT interactif) & 20 Examens obligatoires */}
      {tab === 'quicklook' && (
        <div className="space-y-4 text-xs">
          <section className="rounded-2xl border border-fuchsia-500/40 bg-fuchsia-950/20 p-4 space-y-3">
            <div>
              <h2 className="text-sm font-bold text-slate-100">
                Quick Look — Triangle d’Évaluation Pédiatrique (PAT, 30 s)
              </h2>
              <p className="text-[11px] text-fuchsia-200/90">
                Observer sans toucher l’enfant : coche les côtés anormaux pour orienter immédiatement.
              </p>
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              {[
                {
                  label: 'Apparence (TICLS)',
                  hint: 'Tonus, Interaction, Consolabilité, Regard, Cri/Parole',
                  active: patAppearanceAbn,
                  toggle: () => setPatAppearanceAbn((v) => !v),
                },
                {
                  label: 'Travail respiratoire',
                  hint: 'Tirage, geignement, battement des ailes, stridor/wheezing',
                  active: patWorkAbn,
                  toggle: () => setPatWorkAbn((v) => !v),
                },
                {
                  label: 'Circulation cutanée',
                  hint: 'Pâleur, marbrures, cyanose, TRC allongé',
                  active: patCircAbn,
                  toggle: () => setPatCircAbn((v) => !v),
                },
              ].map((side) => (
                <button
                  key={side.label}
                  type="button"
                  onClick={side.toggle}
                  className={`rounded-xl border p-3 text-left transition-colors active:scale-[0.98] ${
                    side.active
                      ? 'border-rose-400 bg-rose-500/25 text-rose-100'
                      : 'border-slate-700 bg-slate-950/60 text-slate-200'
                  }`}
                >
                  <p className="font-bold">
                    {side.active ? '⚠ Anormal · ' : '✓ Normal · '}
                    {side.label}
                  </p>
                  <p className="mt-1 text-[10px] opacity-85">{side.hint}</p>
                </button>
              ))}
            </div>
            <div className={`rounded-xl border p-3 ${patVerdict.tone}`}>
              <p className="text-sm font-extrabold">{patVerdict.label}</p>
              <p className="mt-1 leading-relaxed">{patVerdict.action}</p>
            </div>
          </section>

          <section className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 space-y-3">
            <h2 className="text-sm font-bold text-slate-100">
              Les 20 examens obligatoires (0 – 16 ans · Carnet de santé 2025)
            </h2>

            {/* 3 Certificats obligatoires cliquables : CS8, CS9, CS24 */}
            <div className="space-y-2.5">
              <p className="text-[11px] font-semibold text-sky-200">
                Clique sur un certificat obligatoire pour afficher son contenu détaillé :
              </p>
              <div className="grid grid-cols-3 gap-1.5">
                {(['cs8', 'cs9', 'cs24'] as const).map((key) => {
                  const active = selectedCert === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setSelectedCert(key)}
                      className={`min-h-[40px] rounded-xl border px-2 py-1.5 text-[11px] font-bold transition-colors active:scale-95 ${
                        active
                          ? 'border-sky-400 bg-sky-500/25 text-sky-100 ring-1 ring-sky-400/50'
                          : 'border-slate-700 bg-slate-950/60 text-slate-300'
                      }`}
                    >
                      {MANDATORY_CERTIFICATES[key].shortLabel}
                    </button>
                  );
                })}
              </div>

              {(() => {
                const cert = MANDATORY_CERTIFICATES[selectedCert];
                return (
                  <div className="space-y-2.5 rounded-xl border border-sky-500/40 bg-sky-950/20 p-3.5">
                    <div>
                      <h3 className="text-sm font-bold text-sky-100">{cert.title}</h3>
                      <p className="text-[11px] text-sky-200/85">{cert.timing}</p>
                    </div>
                    <div className="space-y-2">
                      {cert.sections.map((sec) => (
                        <div key={sec.heading} className="rounded-lg border border-slate-800/80 bg-slate-950/60 p-2.5">
                          <p className="font-bold text-slate-100">{sec.heading}</p>
                          <ul className="mt-1 list-disc space-y-1 pl-4 text-slate-200 leading-relaxed">
                            {sec.items.map((item, i) => (
                              <li key={i}>{item}</li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })()}
            </div>

            <div className="space-y-2">
              {(['0-2', '3-6', '8-16'] as const).map((pKey) => {
                const p = PERIOD_DETAILS[pKey];
                const isOpen = openPeriod === pKey;
                return (
                  <div key={pKey} className={`overflow-hidden rounded-xl border ${p.tone}`}>
                    <button
                      type="button"
                      onClick={() => setOpenPeriod(isOpen ? null : pKey)}
                      className="flex w-full items-center justify-between gap-2 p-3 text-left"
                    >
                      <p className={`font-bold ${p.headingTone}`}>{p.title}</p>
                      {isOpen ? (
                        <ChevronUp className="h-4 w-4 shrink-0 text-slate-300" />
                      ) : (
                        <ChevronDown className="h-4 w-4 shrink-0 text-slate-300" />
                      )}
                    </button>
                    {isOpen && (
                      <div className="space-y-1.5 border-t border-slate-800/70 bg-slate-950/50 p-3">
                        {p.exams.map((ex) => (
                          <p key={ex.age} className="leading-relaxed text-slate-200">
                            <span className="font-bold text-slate-100">{ex.age} :</span>{' '}
                            {ex.content}
                          </p>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      )}

      {/* Onglet 1 : Acquisitions & Neurodéveloppement (HAS TND / SFP) */}
      {tab === 'acquisitions' && (
        <div className="space-y-4">
          <div className="grid grid-cols-4 gap-1.5 rounded-2xl border border-slate-800 bg-slate-900/80 p-1">
            {(Object.keys(MILESTONES) as MilestoneAgeKey[]).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => setMilestoneAge(key)}
                className={`min-h-[36px] rounded-xl text-xs font-bold transition-colors ${
                  milestoneAge === key
                    ? 'bg-fuchsia-500/25 text-fuchsia-100 ring-1 ring-fuchsia-400/60'
                    : 'text-slate-400'
                }`}
              >
                {MILESTONES[key].label}
              </button>
            ))}
          </div>

          <section className="space-y-2.5 rounded-2xl border border-fuchsia-500/35 bg-fuchsia-950/15 p-4 text-xs">
            <h2 className="text-base font-bold text-slate-100">
              Repères à {activeMilestone.label}
            </h2>
            <div className="grid gap-2 sm:grid-cols-2">
              <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3">
                <p className="font-bold text-fuchsia-200">Motricité globale</p>
                <p className="mt-1 leading-relaxed text-slate-200">{activeMilestone.motorGross}</p>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3">
                <p className="font-bold text-sky-200">Motricité fine / Préhension</p>
                <p className="mt-1 leading-relaxed text-slate-200">{activeMilestone.motorFine}</p>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3">
                <p className="font-bold text-emerald-200">Langage & Communication</p>
                <p className="mt-1 leading-relaxed text-slate-200">{activeMilestone.language}</p>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3">
                <p className="font-bold text-amber-200">Sociabilité & Jeu</p>
                <p className="mt-1 leading-relaxed text-slate-200">{activeMilestone.social}</p>
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-rose-500/45 bg-rose-950/25 p-4 text-xs space-y-1.5">
            <h3 className="flex items-center gap-1.5 font-bold text-rose-200">
              <AlertTriangle className="h-4 w-4 shrink-0 text-rose-300" />
              Drapeaux rouges TND (HAS — à adresser précocement !)
            </h3>
            <ul className="list-disc space-y-1 pl-4 text-rose-100/95">
              <li><span className="font-semibold">À tout âge :</span> perte / régression d’une acquisition déjà présente.</li>
              <li><span className="font-semibold">3 mois :</span> absence de sourire-réponse / de fixation oculaire.</li>
              <li><span className="font-semibold">4–5 mois :</span> absence de tenue de tête.</li>
              <li><span className="font-semibold">10 mois :</span> absence de station assise sans appui.</li>
              <li><span className="font-semibold">12–15 mois :</span> absence de pointage du doigt, d’attention conjointe ou de réaction au prénom.</li>
              <li><span className="font-semibold">18 mois :</span> absence de marche autonome ou d’aucun mot signifiant.</li>
              <li><span className="font-semibold">24 mois :</span> absence d’association de 2 mots.</li>
            </ul>
          </section>
        </div>
      )}

      {/* Onglet 2 : Audition & Vision */}
      {tab === 'sens' && (
        <div className="space-y-4 text-xs">
          <section className="rounded-2xl border border-sky-500/40 bg-sky-950/20 p-4 space-y-2.5">
            <h2 className="flex items-center gap-1.5 text-sm font-bold text-slate-100">
              <Ear className="h-4 w-4 text-sky-300" />
              Développement auditif & Dépistage
            </h2>
            <ul className="list-disc space-y-1.5 pl-4 text-slate-200">
              <li><span className="font-semibold">Maternité :</span> dépistage néonatal universel par OEA (otoémissions acoustiques) ou PEAA (potentiels évoqués auditifs automatisés).</li>
              <li><span className="font-semibold">0–2 mois :</span> sursaut au bruit fort, réflexe cochléo-palpébral, s’apaise à la voix.</li>
              <li><span className="font-semibold">4–6 mois :</span> tourne la tête vers la source sonore / la voix.</li>
              <li><span className="font-semibold">9–12 mois :</span> réagit de façon constante à son prénom, comprend des mots simples.</li>
              <li>
                <span className="font-semibold text-rose-300">Drapeaux rouges :</span> otite séromuqueuse (OSM) bilatérale récidivante, retard de langage, ATCD méningite bactérienne, infection congénitale à CMV, traitement par aminosides ou prématurité sévère → bilan ORL + audiométrie !
              </li>
            </ul>
          </section>

          <section className="rounded-2xl border border-emerald-500/40 bg-emerald-950/20 p-4 space-y-2.5">
            <h2 className="flex items-center gap-1.5 text-sm font-bold text-slate-100">
              <Eye className="h-4 w-4 text-emerald-300" />
              Développement visuel & Dépistage
            </h2>
            <ul className="list-disc space-y-1.5 pl-4 text-slate-200">
              <li><span className="font-semibold">1–2 mois :</span> fixation du visage et poursuite oculaire horizontale.</li>
              <li><span className="font-semibold">Strabisme :</span> intermittent possible jusqu’à 3–4 mois ; <span className="font-semibold text-amber-200">TOUJOURS pathologique s’il est constant ou persistant après 4 mois</span> → avis ophtalmo rapide (risque d’amblyopie).</li>
              <li>
                <span className="font-semibold text-rose-300">URGENCE ABSOLUE — Leucocorie</span> (reflet pupillaire blanc / asymétrique au flash ou à l’ophtalmoscope) = <span className="font-semibold">rétinoblastome ou cataracte congénitale</span> jusqu’à preuve du contraire → fond d’œil en urgence !
              </li>
              <li><span className="font-semibold">Glaucome congénital :</span> triade larmoiement clair + photophobie + blépharospasme / mégalocornée → urgence ophtalmo.</li>
              <li><span className="font-semibold">3 ans :</span> dépistage systématique de l’amblyopie (acuité visuelle œil par œil, test stéréoscopique).</li>
              <li><span className="font-semibold">3–6 ans (école maternelle) :</span> acuité visuelle + test de Lang + audiométrie avant le CP.</li>
              <li><span className="font-semibold">6–18 ans :</span> dépistage de la <span className="font-semibold">myopie</span> (écrans proches prolongés → règle 20-20-20, temps extérieur ≥ 2 h/j) et prévention du traumatisme sonore (casques, concerts, acouphènes).</li>
            </ul>
          </section>
        </div>
      )}

      {/* Onglet 3 : Mensurations & Périmètre crânien */}
      {tab === 'mensurations' && (
        <div className="space-y-4 text-xs">
          <div className="grid gap-3 sm:grid-cols-2">
            <section className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 space-y-1.5">
              <h2 className="font-bold text-fuchsia-200">Poids (repères mnémotechniques)</h2>
              <ul className="list-disc space-y-1 pl-4 text-slate-200">
                <li>Perte physiologique initiale ≤ 10 % · reprise du poids de naissance ≤ J10–J14.</li>
                <li><span className="font-semibold">× 2</span> le poids de naissance vers 4–5 mois.</li>
                <li><span className="font-semibold">× 3</span> vers 12 mois (~9,5–10 kg).</li>
                <li><span className="font-semibold">× 4</span> vers 24 mois (~12 kg).</li>
                <li>1re année : ~+25–30 g/j (T1), +15–20 g/j (T2), +10–15 g/j (T3–T4).</li>
              </ul>
            </section>

            <section className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 space-y-1.5">
              <h2 className="font-bold text-sky-200">Taille (couché &lt; 2 ans, debout ≥ 2 ans)</h2>
              <ul className="list-disc space-y-1 pl-4 text-slate-200">
                <li>Naissance : ~50 cm.</li>
                <li>1 an : ~75 cm (+25 cm en 1 an).</li>
                <li>2 ans : ~87 cm (+12 cm).</li>
                <li>4 ans : ~100 cm (1 mètre !).</li>
                <li>Puis ~5–6 cm/an jusqu’à la puberté.</li>
              </ul>
            </section>
          </div>

          <section className="rounded-2xl border border-indigo-500/40 bg-indigo-950/20 p-4 space-y-1.5">
            <h2 className="font-bold text-indigo-200">Périmètre crânien (PC) & Fontanelles</h2>
            <ul className="list-disc space-y-1 pl-4 text-slate-200">
              <li><span className="font-semibold">Naissance :</span> ~35 cm (32–37 cm).</li>
              <li><span className="font-semibold">6 mois :</span> ~44 cm · <span className="font-semibold">12 mois :</span> ~47 cm · <span className="font-semibold">24 mois :</span> ~49 cm.</li>
              <li><span className="font-semibold">Fontanelle postérieure :</span> fermée vers 2–3 mois.</li>
              <li><span className="font-semibold">Fontanelle antérieure :</span> fermée habituellement entre 12 et 18 mois (extrêmes 9–24 mois).</li>
            </ul>
          </section>

          <section className="rounded-2xl border border-rose-500/45 bg-rose-950/25 p-4 space-y-1.5">
            <h3 className="flex items-center gap-1.5 font-bold text-rose-200">
              <AlertTriangle className="h-4 w-4 shrink-0 text-rose-300" />
              Drapeaux rouges sur les courbes (AFPA-CRESS 2018 / OMS)
            </h3>
            <ul className="list-disc space-y-1 pl-4 text-rose-100/95">
              <li><span className="font-semibold">Accélération du PC</span> (+2 couloirs / bombement fontanelle / yeux en coucher de soleil) → HTIC, hydrocéphalie, hématome sous-dural (écarter syndrome du bébé secoué !).</li>
              <li><span className="font-semibold">Cassure staturo-pondérale</span> ≥ 2 couloirs → malabsorption (cœliaque), cardiopathie, rénal, endocrinien, carence/négligence.</li>
              <li><span className="font-semibold">Microcéphalie</span> (&lt; -2 DS) ou fermeture trop précoce des sutures → craniosténose / TND.</li>
              <li><span className="font-semibold">Rebond d’adiposité précoce</span> (&lt; 6 ans sur courbe IMC) → risque élevé d’obésité ultérieure.</li>
            </ul>
          </section>
        </div>
      )}

      {/* Onglet 4 : Vaccins (déplacé ici depuis Points d'appel) */}
      {tab === 'vaccins' && <VaccinesEngineView populationMode="pediatric" />}

      {/* Onglet 5 : Urgences, Normes & Doses au poids */}
      {tab === 'urgences' && (
        <div className="space-y-4 text-xs">
          <div className="flex flex-wrap gap-1.5">
            {PEDIATRIC_AGE_BANDS.map((b) => (
              <button
                key={b.id}
                type="button"
                onClick={() => onChangeBand(b.id)}
                className={`min-h-[34px] rounded-xl border px-2.5 py-1 text-[11px] font-bold transition-colors ${
                  b.id === pediatricBandId
                    ? 'border-fuchsia-400 bg-fuchsia-500/20 text-fuchsia-100'
                    : 'border-slate-800 bg-slate-900/75 text-slate-400'
                }`}
              >
                {b.shortLabel}
              </button>
            ))}
          </div>

          <section className="rounded-2xl border border-fuchsia-500/35 bg-fuchsia-950/15 p-4 space-y-2">
            <h2 className="text-sm font-bold text-slate-100">{band.label}</h2>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              <div className="rounded-xl bg-slate-950/60 p-2.5">
                <p className="text-[10px] uppercase text-slate-400">FC normale</p>
                <p className="font-bold text-slate-100">{band.hr.normalRange}</p>
              </div>
              <div className="rounded-xl bg-slate-950/60 p-2.5">
                <p className="text-[10px] uppercase text-slate-400">FR normale</p>
                <p className="font-bold text-slate-100">{band.rr.normalRange}</p>
              </div>
              <div className="rounded-xl bg-slate-950/60 p-2.5">
                <p className="text-[10px] uppercase text-slate-400">PAS min</p>
                <p className="font-bold text-slate-100">{band.sbp.hypotensionThreshold} mmHg</p>
              </div>
            </div>
            <ul className="list-disc space-y-1 pl-4 text-slate-200">
              {band.clinicalAlerts.map((a, i) => (
                <li key={i}>{a}</li>
              ))}
            </ul>
          </section>

          <section className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 space-y-2.5">
            <h3 className="font-bold text-slate-100">Doses d’urgence au poids (jamais enregistrées)</h3>
            <div className="flex items-center gap-2">
              <input
                type="text"
                inputMode="decimal"
                placeholder={`Poids en kg (typ. ~${band.estimatedWeightKg.typical} kg)`}
                value={weightKgRaw}
                onChange={(e) => onChangeWeightRaw(e.target.value)}
                className="min-h-[42px] flex-1 rounded-xl border border-slate-700 bg-slate-950 px-3 text-sm font-semibold text-slate-100 focus:border-fuchsia-400 focus:outline-none"
              />
              <span className="rounded-xl bg-slate-800 px-3 py-2.5 font-semibold text-slate-300">
                kg
              </span>
            </div>
            {doseResult && doseResult.status === 'invalid' && (
              <p className="text-rose-300">{doseResult.reason}</p>
            )}
            {doseResult && doseResult.status === 'ok' && (
              <div className="space-y-1.5">
                {doseResult.rows.map((r) => (
                  <div
                    key={r.id}
                    className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2 ${
                      r.contraindicated
                        ? 'border-rose-500/40 bg-rose-950/30 text-rose-200'
                        : 'border-slate-800 bg-slate-950/60 text-slate-200'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="font-semibold">{r.drug}</p>
                      <p className="text-[10px] opacity-80">{r.indication}</p>
                    </div>
                    <span className="shrink-0 text-right font-bold tabular-nums">{r.doseText}</span>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="space-y-2">
            <h3 className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
              Accès rapides pédiatriques
            </h3>
            <div className="grid gap-2 sm:grid-cols-2">
              {[
                { id: 'semio-pediatrie', label: 'Sémiologie pédiatrique (PAT)' },
                { id: 'calc-pecarn-head', label: 'PECARN (TC pédiatrique)' },
                { id: 'interp-burns', label: 'Brûlures (Lund & Browder)' },
                { id: 'interp-paracetamol', label: 'Paracétamol (Rumack-Matthew)' },
                { id: 'sheet-pain-analgesics', label: 'Douleur & Antalgiques' },
                { id: 'sheet-thrombocytopenia-purpura', label: 'Thrombopénies & Purpuras' },
              ].map((link) => (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => onOpenBrick(link.id)}
                  className="flex min-h-[42px] items-center justify-between rounded-xl border border-slate-800 bg-slate-900/75 px-3 py-2 text-left font-semibold text-slate-200 active:scale-[0.99]"
                >
                  <span>{link.label}</span>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0 text-fuchsia-300" />
                </button>
              ))}
            </div>
          </section>
        </div>
      )}

      <p className="rounded-xl border border-slate-800 bg-slate-950/60 p-3 text-[11px] leading-relaxed text-slate-400">
        Praxis est une aide au raisonnement clinique (sources HAS TND, SFP, AFPA-CRESS 2018 / OMS,
        Fleming Lancet 2011, ERC 2021). La décision clinique et la prescription appartiennent
        exclusivement au médecin.
      </p>
    </div>
  );
}
