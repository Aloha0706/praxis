import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Baby,
  Calendar,
  Droplets,
  Heart,
  Pill,
  Scale,
  Syringe,
} from 'lucide-react';

interface PregnancyHubScreenProps {
  onOpenBrick: (id: string) => void;
  onOpenBioBhcg: () => void;
}

type HubTab = 'suivi' | 'datation' | 'urgences' | 'meds' | 'allaitement';
type TrimesterKey = 'preconception' | 't1' | 't2' | 't3';
type BmiKey = 'under' | 'normal' | 'over' | 'obese';

const TRIMESTER_CARDS: Record<
  TrimesterKey,
  {
    badge: string;
    title: string;
    subtitle: string;
    items: string[];
  }
> = {
  preconception: {
    badge: 'Avant conception',
    title: 'Préconception & Préparation',
    subtitle: 'Agir avant l’organogenèse (dès 4 SA)',
    items: [
      'Acide folique 0,4 mg/j dès le projet jusqu’à 12 SA (5 mg/j si haut risque : ATCD NTD, antiépileptiques, diabète préexistant).',
      'Relayer les tératogènes AVANT l’arrêt de contraception : valproate, isotrétinoïne, IEC/ARA2 (→ labétalol/nifédipine/méthyldopa), AVK (→ HBPM), méthotrexate, statines.',
      'Rattraper les vaccins vivants atténués (ROR, varicelle) avec ≥ 1 mois de contraception ensuite.',
      'Sérologies de base (rubéole, toxoplasmose, VIH, VHB, syphilis ± varicelle), zéro alcool, sevrage tabac.',
    ],
  },
  t1: {
    badge: '0 – 14 SA',
    title: '1er Trimestre : Datation & Dépistage',
    subtitle: 'Embryogenèse, déclaration (< 14 SA) & écho T1',
    items: [
      'Échographie T1 (11 – 13 SA + 6) : datation OFFICIELLE par LCC, nombre d’embryons / chorionicité, clarté nucale.',
      'Bilan biologique T1 : ABO-RhD (2 dét.) + RAI, toxoplasmose (mensuelle si nég.), rubéole, syphilis, VIH, Ag HBs, BU/ECBU.',
      'Glycémie à jeun si FdR de DG (≥ 0,92 g/L = DG précoce).',
      'Dépistage combiné T21 (DPNI si 1/1000–1/51 ; invasif proposé si ≥ 1/50) · Aspirine 100–150 mg/j < 16 SA si haut risque prééclampsie (ASPRE).',
    ],
  },
  t2: {
    badge: '15 – 28 SA',
    title: '2e Trimestre : Morphologie & DG',
    subtitle: 'MAF ~18–20 SA, écho morpho & HGPO 75 g',
    items: [
      'Échographie T2 morphologique (20 – 25 SA, idéalement ~22 SA) : organes, placenta, liquide, biométrie.',
      'Diabète gestationnel — HGPO 75 g (24 – 28 SA, HAPO / CNGOF) : H0 ≥ 0,92 · H1 ≥ 1,80 · H2 ≥ 1,53 g/L (1 valeur suffit).',
      'Bilan du 6e mois : NFS, Ag HBs (si non fait), RAI · Prévention anti-D (300 µg) à 28 SA si mère RhD- et fœtus RhD+.',
      'Consultations mensuelles (TA, poids, HU, BDC, BU) · CI FORMELLE des AINS dès 24 SA.',
    ],
  },
  t3: {
    badge: '29 – 41 SA',
    title: '3e Trimestre : Croissance & Accouchement',
    subtitle: 'Préparation, SGB & consultation d’anesthésie',
    items: [
      'Échographie T3 (30 – 35 SA, idéalement ~32 SA) : croissance (RCIU vs macrosomie), présentation (siège/VME), placenta.',
      'Dépistage vaginal Streptocoque B (34 – 38 SA) → antibioprophylaxie per-partum si positif.',
      'Consultation d’anesthésie OBLIGATOIRE (32 – 36 SA) · Vitamine D au 7e mois.',
      'Alerte : diminution des mouvements actifs fœtaux (MAF), perte de liquide, saignements, contractions avant 37 SA → consulter en urgence.',
    ],
  },
};

const IOM_WEIGHT_GAIN: Record<
  BmiKey,
  { label: string; total: string; rateT2T3: string; note: string }
> = {
  under: {
    label: 'IMC < 18,5',
    total: '12,5 – 18 kg',
    rateT2T3: '~0,51 kg/sem (0,44 – 0,58)',
    note: 'Maigreur : surveiller la croissance fœtale et les carences.',
  },
  normal: {
    label: 'IMC 18,5 – 24,9',
    total: '11,5 – 16 kg',
    rateT2T3: '~0,42 kg/sem (0,35 – 0,50)',
    note: 'Repère standard IOM/NAM 2009 pour une grossesse unique.',
  },
  over: {
    label: 'IMC 25 – 29,9',
    total: '7 – 11,5 kg',
    rateT2T3: '~0,28 kg/sem (0,23 – 0,33)',
    note: 'Surpoids : attention au risque accru de DG et HTA gravidique.',
  },
  obese: {
    label: 'IMC ≥ 30',
    total: '5 – 9 kg',
    rateT2T3: '~0,22 kg/sem (0,17 – 0,27)',
    note: 'Obésité : pas de régime restrictif sévère, suivi nutritionnel adapté.',
  },
};

function addDays(date: Date, days: number): Date {
  const next = new Date(date.getTime());
  next.setDate(next.getDate() + days);
  return next;
}

function fmtDateFr(date: Date): string {
  return date.toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function PregnancyHubScreen({
  onOpenBrick,
  onOpenBioBhcg,
}: PregnancyHubScreenProps) {
  const [tab, setTab] = useState<HubTab>('suivi');
  const [trimester, setTrimester] = useState<TrimesterKey>('t1');
  const [bmiKey, setBmiKey] = useState<BmiKey>('normal');
  const [ddrInput, setDdrInput] = useState('');

  const ddrCalc = useMemo(() => {
    if (!ddrInput) return null;
    const parts = ddrInput.split('-').map(Number);
    if (parts.length !== 3 || parts.some((n) => Number.isNaN(n))) return null;
    const ddr = new Date(parts[0]!, parts[1]! - 1, parts[2]!);
    if (Number.isNaN(ddr.getTime())) return null;

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const diffDays = Math.floor((today.getTime() - ddr.getTime()) / (1000 * 60 * 60 * 24));
    if (diffDays < 0 || diffDays > 320) {
      return { error: 'Vérifie la date des dernières règles (DDR) : écart hors plage habituelle.' };
    }
    const saWeeks = Math.floor(diffDays / 7);
    const saDays = diffDays % 7;
    const sgDays = diffDays - 14;
    const sgLabel =
      sgDays >= 0
        ? `${Math.floor(sgDays / 7)} SG + ${sgDays % 7} j`
        : 'Avant fécondation estimée';

    return {
      saLabel: `${saWeeks} SA + ${saDays} j`,
      sgLabel,
      dpa: fmtDateFr(addDays(ddr, 287)), // 41 SA en France
      echoT1: `${fmtDateFr(addDays(ddr, 77))} – ${fmtDateFr(addDays(ddr, 97))}`, // 11–13+6 SA
      echoT2: `${fmtDateFr(addDays(ddr, 140))} – ${fmtDateFr(addDays(ddr, 175))}`, // 20–25 SA
      hgpo: `${fmtDateFr(addDays(ddr, 168))} – ${fmtDateFr(addDays(ddr, 196))}`, // 24–28 SA
      echoT3: `${fmtDateFr(addDays(ddr, 210))} – ${fmtDateFr(addDays(ddr, 245))}`, // 30–35 SA
      sgb: `${fmtDateFr(addDays(ddr, 238))} – ${fmtDateFr(addDays(ddr, 266))}`, // 34–38 SA
    };
  }, [ddrInput]);

  const tabs: Array<{ id: HubTab; label: string }> = [
    { id: 'suivi', label: 'Suivi T1–T3' },
    { id: 'datation', label: 'Datation & Poids' },
    { id: 'urgences', label: 'Urgences' },
    { id: 'meds', label: 'Meds & Vaccins' },
    { id: 'allaitement', label: 'Allaitement' },
  ];

  const activeTri = TRIMESTER_CARDS[trimester];
  const activeBmi = IOM_WEIGHT_GAIN[bmiKey];

  return (
    <div className="space-y-4">
      {/* Barre d'onglets horizontale */}
      <div className="flex gap-1.5 overflow-x-auto pb-1">
        {tabs.map((t) => {
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`min-h-[40px] shrink-0 rounded-xl border px-3 py-1.5 text-xs font-bold transition-colors ${
                active
                  ? 'border-pink-400/70 bg-pink-500/20 text-pink-100'
                  : 'border-slate-800 bg-slate-900/75 text-slate-400'
              }`}
            >
              {t.label}
            </button>
          );
        })}
      </div>

      {/* Onglet 1 : Suivi T1–T3 */}
      {tab === 'suivi' && (
        <div className="space-y-4">
          <div className="grid grid-cols-4 gap-1.5 rounded-2xl border border-slate-800 bg-slate-900/80 p-1">
            {(
              [
                { id: 'preconception', label: 'Avant' },
                { id: 't1', label: 'T1' },
                { id: 't2', label: 'T2' },
                { id: 't3', label: 'T3' },
              ] as const
            ).map((btn) => (
              <button
                key={btn.id}
                type="button"
                onClick={() => setTrimester(btn.id)}
                className={`min-h-[38px] rounded-xl text-xs font-bold transition-colors ${
                  trimester === btn.id
                    ? 'bg-pink-500/25 text-pink-100 ring-1 ring-pink-400/60'
                    : 'text-slate-400'
                }`}
              >
                {btn.label}
              </button>
            ))}
          </div>

          <section className="space-y-3 rounded-2xl border border-pink-500/35 bg-pink-950/15 p-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-slate-100">{activeTri.title}</h2>
                <p className="text-xs text-pink-200/90">{activeTri.subtitle}</p>
              </div>
              <span className="shrink-0 rounded-full bg-pink-500/20 px-2.5 py-0.5 text-[10px] font-bold uppercase text-pink-100">
                {activeTri.badge}
              </span>
            </div>
            <ul className="list-disc space-y-2 pl-4 text-xs leading-relaxed text-slate-200">
              {activeTri.items.map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
            </ul>
          </section>

          <button
            type="button"
            onClick={() => onOpenBrick('sheet-pregnancy-follow-up')}
            className="flex min-h-[48px] w-full items-center justify-between gap-2 rounded-2xl border border-pink-400/50 bg-pink-500/15 px-4 py-3 text-left text-xs font-bold text-pink-100 active:scale-[0.99]"
          >
            <span className="flex items-center gap-2">
              <Heart className="h-4 w-4 text-pink-300" />
              Ouvrir la fiche complète Suivi de grossesse & Allaitement
            </span>
            <ArrowRight className="h-4 w-4 shrink-0 text-pink-300" />
          </button>
        </div>
      )}

      {/* Onglet 2 : Datation & Prise de poids */}
      {tab === 'datation' && (
        <div className="space-y-4">
          <section className="space-y-3 rounded-2xl border border-indigo-500/40 bg-indigo-950/20 p-4">
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-indigo-300" />
              <h2 className="text-sm font-bold text-slate-100">
                Datation indicative par DDR (jamais enregistrée)
              </h2>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="ddr-date" className="block text-[11px] font-semibold text-slate-300">
                Date des dernières règles (cycles réguliers 28 j)
              </label>
              <input
                id="ddr-date"
                type="date"
                value={ddrInput}
                onChange={(e) => setDdrInput(e.target.value)}
                className="min-h-[44px] w-full rounded-xl border border-slate-700 bg-slate-950 px-3 text-sm font-semibold text-slate-100 focus:border-indigo-400 focus:outline-none"
              />
            </div>

            {ddrCalc && 'error' in ddrCalc && (
              <p className="rounded-xl border border-amber-500/40 bg-amber-950/30 p-2.5 text-xs text-amber-200">
                {ddrCalc.error}
              </p>
            )}

            {ddrCalc && !('error' in ddrCalc) && (
              <div className="space-y-2.5 rounded-xl border border-indigo-400/35 bg-slate-950/60 p-3 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-bold text-indigo-200">Terme estimé</span>
                  <span className="rounded-full bg-indigo-500/25 px-2.5 py-0.5 font-bold text-indigo-100 tabular-nums">
                    {ddrCalc.saLabel} · {ddrCalc.sgLabel}
                  </span>
                </div>
                <div className="grid grid-cols-1 gap-1.5 text-[11px] text-slate-200 sm:grid-cols-2">
                  <p>
                    <span className="text-slate-400">DPA (41 SA) :</span>{' '}
                    <span className="font-semibold text-slate-100">{ddrCalc.dpa}</span>
                  </p>
                  <p>
                    <span className="text-slate-400">Écho T1 (11–13+6) :</span> {ddrCalc.echoT1}
                  </p>
                  <p>
                    <span className="text-slate-400">Écho T2 (20–25) :</span> {ddrCalc.echoT2}
                  </p>
                  <p>
                    <span className="text-slate-400">HGPO 75 g (24–28) :</span> {ddrCalc.hgpo}
                  </p>
                  <p>
                    <span className="text-slate-400">Écho T3 (30–35) :</span> {ddrCalc.echoT3}
                  </p>
                  <p>
                    <span className="text-slate-400">Strep B (34–38) :</span> {ddrCalc.sgb}
                  </p>
                </div>
                <p className="text-[10px] text-slate-400">
                  Estimation indicative : seule la longueur cranio-caudale (LCC) à l’écho T1
                  (11–13+6 SA) date officiellement la grossesse.
                </p>
              </div>
            )}

            <button
              type="button"
              onClick={onOpenBioBhcg}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-rose-400/50 bg-rose-500/15 px-3.5 py-2 text-xs font-bold text-rose-100 active:scale-95"
            >
              <Droplets className="h-4 w-4 text-rose-300" />
              Estimer par β-hCG (Bio combinatoire)
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </section>

          <section className="space-y-3 rounded-2xl border border-emerald-500/35 bg-emerald-950/15 p-4">
            <div className="flex items-center gap-2">
              <Scale className="h-4 w-4 text-emerald-300" />
              <h2 className="text-sm font-bold text-slate-100">
                Prise de poids recommandée (IOM / NAM 2009)
              </h2>
            </div>

            <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
              {(Object.keys(IOM_WEIGHT_GAIN) as BmiKey[]).map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setBmiKey(k)}
                  className={`min-h-[38px] rounded-xl border px-2 py-1 text-[11px] font-bold transition-colors ${
                    bmiKey === k
                      ? 'border-emerald-400 bg-emerald-500/20 text-emerald-100'
                      : 'border-slate-800 bg-slate-950/60 text-slate-400'
                  }`}
                >
                  {IOM_WEIGHT_GAIN[k].label}
                </button>
              ))}
            </div>

            <div className="rounded-xl border border-emerald-400/30 bg-slate-950/60 p-3 text-xs space-y-1">
              <p className="font-bold text-emerald-200">
                Gain total cible : <span className="text-sm text-slate-100">{activeBmi.total}</span>
              </p>
              <p className="text-slate-300">
                Rythme T2–T3 : <span className="font-semibold">{activeBmi.rateT2T3}</span>
              </p>
              <p className="text-[11px] text-slate-400">{activeBmi.note}</p>
            </div>

            <p className="flex items-start gap-1.5 rounded-xl border border-amber-500/40 bg-amber-950/25 p-2.5 text-[11px] text-amber-100">
              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-300" />
              <span>
                Prise de poids brutale (+1 à +2 kg en quelques jours) avec œdèmes = rechercher
                immédiatement HTA + protéinurie (prééclampsie !).
              </span>
            </p>
          </section>
        </div>
      )}

      {/* Onglet 3 : Urgences */}
      {tab === 'urgences' && (
        <div className="space-y-3">
          {[
            {
              title: 'GEU rompue / suspectée (T1)',
              text: 'β-hCG ≥ 5 UI/L + douleur pelvienne ou métrorragies = urgence échographie endovaginale (zone discriminante 1 500–2 000 UI/L). Lipothymie / douleur scapulaire / choc = bloc immédiat.',
            },
            {
              title: 'HTA gravidique & Prééclampsie (≥ 20 SA)',
              text: 'HTA ≥ 140/90 (CHAP : traiter dès ce seuil) + protéinurie OU atteinte d’organe cible (plaquettes < 100 G/L, créat > 90 µmol/L, ASAT/ALAT > 2N, OAP, signes neuro).',
            },
            {
              title: 'Éclampsie & HELLP',
              text: 'Convulsions / hémolyse-cytolyse-thrombopénie : Sulfate de magnésium (MgSO₄ — Magpie 2002) + antihypertenseur IV (labétalol / nicardipine) + extraction obstétricale.',
            },
            {
              title: 'HRP, Cholestase gravidique, Fièvre & MAF',
              text: 'HRP (utérus de bois + choc/CIVD) · Cholestase (prurit palmo-plantaire → acides biliaires) · Fièvre ≥ 38 °C (hémocultures + amoxicilline / listériose) · Baisse MAF (RCF urgent).',
            },
          ].map((card) => (
            <article
              key={card.title}
              className="rounded-2xl border border-rose-500/40 bg-rose-950/20 p-3.5 text-xs space-y-1"
            >
              <h3 className="flex items-center gap-1.5 font-bold text-rose-200">
                <AlertTriangle className="h-4 w-4 shrink-0 text-rose-300" />
                {card.title}
              </h3>
              <p className="leading-relaxed text-slate-200">{card.text}</p>
            </article>
          ))}

          <button
            type="button"
            onClick={() => onOpenBrick('sheet-cardio-obstetrics')}
            className="flex min-h-[48px] w-full items-center justify-between gap-2 rounded-2xl border border-rose-400/50 bg-rose-500/15 px-4 py-3 text-left text-xs font-bold text-rose-100 active:scale-[0.99]"
          >
            <span>Ouvrir la fiche Cardio-obstétrique & Grossesse critique</span>
            <ArrowRight className="h-4 w-4 shrink-0 text-rose-300" />
          </button>
        </div>
      )}

      {/* Onglet 4 : Médicaments & Vaccins */}
      {tab === 'meds' && (
        <div className="space-y-4">
          <section className="space-y-2.5 rounded-2xl border border-sky-500/40 bg-sky-950/20 p-4 text-xs">
            <h2 className="flex items-center gap-1.5 text-sm font-bold text-slate-100">
              <Syringe className="h-4 w-4 text-sky-300" />
              Vaccins pendant la grossesse (2025/2026)
            </h2>
            <ul className="list-disc space-y-1.5 pl-4 text-slate-200">
              <li>
                <span className="font-semibold">Coqueluche (dTcaP) :</span> 20 – 36 SA,{' '}
                <span className="font-semibold text-sky-200">à chaque grossesse</span>.
              </li>
              <li>
                <span className="font-semibold">VRS (Abrysvo®) :</span> 32 – 36 SA en saison
                épidémique (alternative : Beyfortus® chez le nourrisson).
              </li>
              <li>
                <span className="font-semibold">Grippe & COVID-19 :</span> quel que soit le
                trimestre.
              </li>
              <li>
                <span className="font-semibold text-rose-300">CI formelle :</span> vaccins vivants
                atténués (ROR, varicelle, BCG, fièvre jaune).
              </li>
            </ul>
            <button
              type="button"
              onClick={() => onOpenBrick('interp-vaccines')}
              className="mt-1 inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-sky-400/50 bg-sky-500/15 px-3 py-1.5 text-xs font-bold text-sky-100 active:scale-95"
            >
              Ouvrir le Calendrier vaccinal complet
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </section>

          <section className="space-y-2.5 rounded-2xl border border-slate-800 bg-slate-900/70 p-4 text-xs">
            <h2 className="flex items-center gap-1.5 text-sm font-bold text-slate-100">
              <Pill className="h-4 w-4 text-emerald-300" />
              Repères médicaments & Grossesse (CRAT)
            </h2>
            <div className="space-y-2">
              <div className="rounded-xl border border-emerald-500/35 bg-emerald-950/20 p-2.5">
                <p className="font-bold text-emerald-200">1res intentions sûres</p>
                <p className="mt-0.5 text-slate-200">
                  Paracétamol · Amoxicilline, céphalosporines, azithromycine · Oméprazole,
                  doxylamine-pyridoxine · Labétalol, nifédipine, méthyldopa · HBPM · Insuline ·
                  Lévothyroxine (+25–30 % dès test positif).
                </p>
              </div>
              <div className="rounded-xl border border-rose-500/40 bg-rose-950/25 p-2.5">
                <p className="font-bold text-rose-200">À éviter / Contre-indiqués</p>
                <p className="mt-0.5 text-slate-200">
                  AINS (CI formelle dès 24 SA, à éviter T1) · IEC / ARA2 · AVK · Valproate ·
                  Isotrétinoïne · Méthotrexate · Tétracyclines (T2/T3) · Fluoroquinolones.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onOpenBrick('sheet-pain-analgesics')}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800/80 px-3 py-1.5 text-xs font-semibold text-slate-200 active:scale-95"
            >
              Ouvrir fiche Douleur & Antalgiques
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </section>
        </div>
      )}

      {/* Onglet 5 : Allaitement */}
      {tab === 'allaitement' && (
        <div className="space-y-3 text-xs">
          <section className="rounded-2xl border border-pink-500/35 bg-pink-950/15 p-4 space-y-2">
            <h2 className="flex items-center gap-1.5 text-sm font-bold text-slate-100">
              <Baby className="h-4 w-4 text-pink-300" />
              Efficacité & Supplémentation (OMS / HAS)
            </h2>
            <ul className="list-disc space-y-1 pl-4 text-slate-200">
              <li>Exclusif recommandé pendant les 6 premiers mois puis avec diversification.</li>
              <li>
                Critères d’efficacité (après J4–J5) : ≥ 6 couches bien mouillées / 24 h, selles jaune
                d’or, reprise du poids de naissance vers J10–J14.
              </li>
              <li>Nourrisson allaité : vitamine K1 (maternité, J4, 1 mois) + vitamine D quotidienne.</li>
            </ul>
          </section>

          <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4 space-y-2">
            <h3 className="font-bold text-slate-100">
              Crevasses, engorgement & Mastite : NE PAS arrêter !
            </h3>
            <p className="leading-relaxed text-slate-300">
              <span className="font-semibold text-pink-200">Mastite :</span> poursuivre le drainage
              (tétées fréquentes / tire-lait) + paracétamol ou ibuprofène (compatibles !). ATB
              anti-staphylococcique (cloxacilline / amox-clav) si absence d’amélioration à 24–48 h,
              signes généraux marqués ou suspicion d’abcès.
            </p>
          </section>

          <section className="grid gap-2 sm:grid-cols-2">
            <div className="rounded-2xl border border-emerald-500/35 bg-emerald-950/20 p-3">
              <p className="font-bold text-emerald-200">Compatibles (CRAT)</p>
              <p className="mt-1 text-slate-200">
                Paracétamol · <span className="font-semibold">Ibuprofène</span> · Amoxicilline /
                céphalosporines · Oméprazole · HBPM · Insuline · Lévothyroxine · Sertraline.
              </p>
            </div>
            <div className="rounded-2xl border border-rose-500/40 bg-rose-950/25 p-3">
              <p className="font-bold text-rose-200">À éviter / Contre-indiqués</p>
              <p className="mt-1 text-slate-200">
                Codéine & tramadol · Amiodarone · Lithium (CI ou suivi strict) · Iode radioactif ·
                Chimiothérapies.
              </p>
            </div>
          </section>
        </div>
      )}

      <p className="rounded-xl border border-slate-800 bg-slate-950/60 p-3 text-[11px] leading-relaxed text-slate-400">
        Praxis est une aide au raisonnement clinique (sources HAS, CNGOF, IOM 2009, CRAT, OMS). La
        décision clinique, la vérification des contre-indications et la prescription appartiennent
        exclusivement au médecin.
      </p>
    </div>
  );
}
