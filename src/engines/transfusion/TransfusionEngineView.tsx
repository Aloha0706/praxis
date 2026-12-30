import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Droplets,
  GraduationCap,
  Shield,
  ShieldAlert,
  ShieldCheck,
  TestTubes,
  XCircle,
} from 'lucide-react';
import type { EvidenceSource } from '../../core/types/knowledge';
import {
  TRANSFUSION_COMPLICATIONS,
  TRANSFUSION_TRAINING_CASES,
  checkRbcCompatibility,
  inferAboFromAgglutination,
  type AgglutinationState,
} from './transfusionEngine';
import { SourceFooter } from '../../ui/components/SourceFooter';

type TransfusionTab = 'real' | 'psl' | 'rai' | 'complications' | 'training';

const TRANSFUSION_SOURCES: EvidenceSource[] = [
  {
    title: 'Instruction relative à l’acte transfusionnel et au contrôle ultime pré-transfusionnel (Beth-Vincent)',
    organizationOrJournal: 'EFS / ANSM / DGS-DGOS',
    publicationYear: 2021,
    evidenceType: 'recommandation',
  },
  {
    title: 'Transfusions de globules rouges homologues, plaquettes & PFC : produits, indications et alternatives',
    organizationOrJournal: 'HAS / ANSM',
    publicationYear: 2015,
    evidenceType: 'recommandation',
  },
  {
    title: 'Prévention de l’allo-immunisation anti-RH1 fœto-maternelle (anti-D / Rhophylac®)',
    organizationOrJournal: 'CNGOF',
    publicationYear: 2005,
    evidenceType: 'recommandation',
  },
];

const CHECKLIST_ITEMS = [
  { id: 'chk-id', label: 'Identité active : nom, prénom, nom de naissance et date de naissance confirmés par le patient (ou bracelet)' },
  { id: 'chk-doc', label: 'Concordance parfaite : fiche de délivrance + carte de groupe + RAI valides + étiquette poche' },
  { id: 'chk-exp', label: 'Intégrité visuelle de la poche, date/heure de péremption valides (< 6 h hors enceinte)' },
  { id: 'chk-vitals', label: 'Constantes de référence T0 notées (PA, FC, SpO₂, FR, Température)' },
];

function AgglutinationDot({ agglutinated, label }: { agglutinated: boolean; label: string }) {
  return (
    <div
      className={`flex flex-col items-center justify-center rounded-xl border p-2.5 transition-all ${
        agglutinated
          ? 'border-rose-400 bg-rose-950/50 text-rose-100'
          : 'border-slate-700 bg-slate-900/70 text-slate-300'
      }`}
    >
      <span className="text-[10px] font-bold uppercase tracking-wide">{label}</span>
      <div
        className={`relative mt-1.5 flex h-11 w-11 items-center justify-center rounded-full border-2 ${
          agglutinated ? 'border-rose-400 bg-rose-500/20' : 'border-slate-500 bg-rose-500/45'
        }`}
      >
        {agglutinated ? (
          <div className="grid grid-cols-3 gap-0.5">
            <span className="h-1.5 w-1.5 rounded-full bg-rose-400" />
            <span className="h-1 w-1 rounded-full bg-rose-300" />
            <span className="h-1.5 w-1.5 rounded-full bg-rose-500" />
            <span className="h-1 w-1 rounded-full bg-rose-300" />
            <span className="h-1.5 w-1.5 rounded-full bg-rose-400" />
            <span className="h-1 w-1 rounded-full bg-rose-500" />
          </div>
        ) : (
          <span className="text-[9px] font-bold text-rose-100">Homog.</span>
        )}
      </div>
      <span className="mt-1 text-[10px] font-extrabold">
        {agglutinated ? 'AGGL. (+)' : 'NON (−)'}
      </span>
    </div>
  );
}

export function TransfusionEngineView() {
  const [tab, setTab] = useState<TransfusionTab>('real');
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const [patientAgg, setPatientAgg] = useState<AgglutinationState>({ antiA: false, antiB: false });
  const [donorAgg, setDonorAgg] = useState<AgglutinationState>({ antiA: false, antiB: false });

  // Mode entraînement
  const [caseIndex, setCaseIndex] = useState(0);
  const [decision, setDecision] = useState<'transfuse' | 'stop' | null>(null);
  const [streak, setStreak] = useState(0);

  // Complications accordéon
  const [openCompId, setOpenCompId] = useState<string>('comp-abo');

  const allChecklistDone = CHECKLIST_ITEMS.every((item) => Boolean(checked[item.id]));
  const patientGroup = inferAboFromAgglutination(patientAgg);
  const donorGroup = inferAboFromAgglutination(donorAgg);
  const compat = useMemo(
    () => checkRbcCompatibility(patientGroup, donorGroup),
    [patientGroup, donorGroup],
  );

  const currentCase = TRANSFUSION_TRAINING_CASES[caseIndex % TRANSFUSION_TRAINING_CASES.length]!;
  const casePatientGroup = inferAboFromAgglutination(currentCase.patientAgg);
  const caseDonorGroup = inferAboFromAgglutination(currentCase.donorAgg);
  const caseCorrect =
    decision !== null &&
    ((decision === 'transfuse' && currentCase.shouldTransfuse) ||
      (decision === 'stop' && !currentCase.shouldTransfuse));

  const answerTraining = (choice: 'transfuse' | 'stop') => {
    if (decision !== null) return;
    setDecision(choice);
    const ok =
      (choice === 'transfuse' && currentCase.shouldTransfuse) ||
      (choice === 'stop' && !currentCase.shouldTransfuse);
    setStreak((s) => (ok ? s + 1 : 0));
  };

  const nextTrainingCase = () => {
    setCaseIndex((i) => (i + 1) % TRANSFUSION_TRAINING_CASES.length);
    setDecision(null);
  };

  return (
    <div className="space-y-4">
      {/* 5 Onglets horizontaux */}
      <div className="flex gap-1.5 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => setTab('real')}
          className={`inline-flex min-h-[40px] shrink-0 items-center gap-1 rounded-xl border px-3 py-1.5 text-[11px] font-bold transition-colors ${
            tab === 'real'
              ? 'border-rose-400/70 bg-rose-500/20 text-rose-100'
              : 'border-slate-800 bg-slate-900/75 text-slate-400'
          }`}
        >
          <Droplets className="h-3.5 w-3.5" />
          Beth-Vincent
        </button>
        <button
          type="button"
          onClick={() => setTab('psl')}
          className={`inline-flex min-h-[40px] shrink-0 items-center gap-1 rounded-xl border px-3 py-1.5 text-[11px] font-bold transition-colors ${
            tab === 'psl'
              ? 'border-emerald-400/70 bg-emerald-500/20 text-emerald-100'
              : 'border-slate-800 bg-slate-900/75 text-slate-400'
          }`}
        >
          <TestTubes className="h-3.5 w-3.5" />
          PSL & Seuils
        </button>
        <button
          type="button"
          onClick={() => setTab('rai')}
          className={`inline-flex min-h-[40px] shrink-0 items-center gap-1 rounded-xl border px-3 py-1.5 text-[11px] font-bold transition-colors ${
            tab === 'rai'
              ? 'border-indigo-400/70 bg-indigo-500/20 text-indigo-100'
              : 'border-slate-800 bg-slate-900/75 text-slate-400'
          }`}
        >
          <Shield className="h-3.5 w-3.5" />
          RAI & Rhophylac
        </button>
        <button
          type="button"
          onClick={() => setTab('complications')}
          className={`inline-flex min-h-[40px] shrink-0 items-center gap-1 rounded-xl border px-3 py-1.5 text-[11px] font-bold transition-colors ${
            tab === 'complications'
              ? 'border-sky-400/70 bg-sky-500/20 text-sky-100'
              : 'border-slate-800 bg-slate-900/75 text-slate-400'
          }`}
        >
          <AlertTriangle className="h-3.5 w-3.5" />
          Accidents
        </button>
        <button
          type="button"
          onClick={() => setTab('training')}
          className={`inline-flex min-h-[40px] shrink-0 items-center gap-1 rounded-xl border px-3 py-1.5 text-[11px] font-bold transition-colors ${
            tab === 'training'
              ? 'border-amber-400/70 bg-amber-500/20 text-amber-100'
              : 'border-slate-800 bg-slate-900/75 text-slate-400'
          }`}
        >
          <GraduationCap className="h-3.5 w-3.5" />
          Entraînement
        </button>
      </div>

      {tab === 'psl' && (
        <div className="space-y-3 text-xs">
          <section className="rounded-2xl border border-rose-500/40 bg-rose-950/20 p-4 space-y-2">
            <h3 className="text-sm font-bold text-rose-100">CGR (Concentrés de Globules Rouges)</h3>
            <ul className="list-disc space-y-1 pl-4 text-slate-200">
              <li><span className="font-semibold">&lt; 7 g/dL :</span> seuil standard (réanimation, patient sans cardiopathie ischémique — essais <em>TRICC</em> / <em>TRISS</em>).</li>
              <li><span className="font-semibold">&lt; 8 g/dL :</span> coronarien chronique, chirurgie orthopédique / cardiaque.</li>
              <li><span className="font-semibold">&lt; 8–10 g/dL :</span> SCA actif, choc hémorragique ou anémie mal tolérée cliniquement (toujours réévaluer 1 CGR à la fois : +1 g/dL d’Hb environ).</li>
              <li><span className="font-semibold text-amber-200">Ne PAS transfuser</span> une carence martiale ou B12 chronique bien tolérée (traiter la cause !).</li>
              <li><span className="font-semibold">Qualifications utiles :</span> phénotypé Rh-Kell (femme en âge de procréer, polytransfusé), compatibilisé (RAI+), irradié (immunodéprimé sévère), déplasmatisé (ATCD anaphylaxie), CMV−.</li>
            </ul>
          </section>

          <section className="rounded-2xl border border-amber-500/40 bg-amber-950/20 p-4 space-y-2">
            <h3 className="text-sm font-bold text-amber-100">Plaquettes (CPA / MCP)</h3>
            <ul className="list-disc space-y-1 pl-4 text-slate-200">
              <li><span className="font-semibold">&lt; 10 G/L :</span> thrombopénie centrale stable sans fièvre ni saignement.</li>
              <li><span className="font-semibold">&lt; 20 G/L :</span> si fièvre, infection, mucite, anticoagulants ou baisse rapide.</li>
              <li><span className="font-semibold">≥ 50 G/L :</span> saignement actif, chirurgie standard, PL, VVC.</li>
              <li><span className="font-semibold">≥ 100 G/L :</span> neurochirurgie, hémorragie intracrânienne, chirurgie ophtalmologique.</li>
              <li><span className="font-semibold text-rose-300">CI FORMELLES / inutile :</span> PTT / MAT, TIH (risque thrombotique majeur !) et PTI sans hémorragie vitale. Pas de test de Beth-Vincent mais concordance documentaire obligatoire.</li>
            </ul>
          </section>

          <section className="rounded-2xl border border-sky-500/40 bg-sky-950/20 p-4 space-y-2">
            <h3 className="text-sm font-bold text-sky-100">PFC (Plasma Frais Congelé)</h3>
            <ul className="list-disc space-y-1 pl-4 text-slate-200">
              <li><span className="font-semibold">Indications :</span> hémorragie massive (ratio 1:1:1), CIVD hémorragique, échanges plasmatiques (PTT), déficit complexe en facteurs avec saignement.</li>
              <li><span className="font-semibold text-rose-300">NON-indications :</span> jamais pour remplissage volémique, ni pour corriger un INR isolé sans saignement !</li>
              <li><span className="font-semibold">Compatibilité ABO inversée :</span> plasma <span className="font-bold">AB = donneur universel</span> (ne contient ni anti-A ni anti-B).</li>
            </ul>
          </section>

          <section className="rounded-2xl border border-emerald-500/40 bg-emerald-950/20 p-4 space-y-1.5">
            <h3 className="text-sm font-bold text-emerald-100">Fibrinogène & CCP (PPSB)</h3>
            <p className="text-slate-200 leading-relaxed">
              <span className="font-semibold">Fibrinogène :</span> cible ≥ 1,5 g/L (≥ 2 g/L en hémorragie du post-partum !).{' '}
              <span className="font-semibold">CCP (ex. Kanokad® / Octaplex®) :</span> antagonisation urgente des AVK en hémorragie grave (avec vitamine K 10 mg IVL).
            </p>
          </section>
          <SourceFooter sources={TRANSFUSION_SOURCES} lastVerifiedAt="2026-12-29" isDemoPhase0 />
        </div>
      )}

      {tab === 'rai' && (
        <div className="space-y-3 text-xs">
          <section className="rounded-2xl border border-indigo-500/40 bg-indigo-950/20 p-4 space-y-2">
            <h3 className="text-sm font-bold text-indigo-100">RAI (Recherche d’Agglutinines Irrégulières)</h3>
            <ul className="list-disc space-y-1.5 pl-4 text-slate-200">
              <li><span className="font-semibold">Quand la faire ?</span> Obligatoire avant toute transfusion de CGR (sauf UVI) et durant le suivi de grossesse.</li>
              <li><span className="font-semibold">Durée de validité standard : 72 heures</span> (extension possible à <span className="font-semibold">21 jours</span> UNIQUEMENT sur prescription explicite attestant l’absence d’ATCD de transfusion, grossesse ou greffe dans les 6 derniers mois).</li>
              <li><span className="font-semibold">Contrôle post-transfusionnel :</span> RAI recommandées à 1 à 3 mois pour dépister une allo-immunisation retardée.</li>
              <li><span className="font-semibold text-amber-200">Urgence Vitale Immédiate (UVI) :</span> ne JAMAIS retarder la transfusion pour attendre la RAI → CGR O négatif (ou O positif chez l’homme / femme ménopausée sans RAI+ connue selon protocole local) avec prélèvements pré-transfusionnels effectués juste avant.</li>
            </ul>
          </section>

          <section className="rounded-2xl border border-pink-500/40 bg-pink-950/20 p-4 space-y-2">
            <h3 className="text-sm font-bold text-pink-100">Rhophylac® (Immunoglobulines anti-D)</h3>
            <ul className="list-disc space-y-1.5 pl-4 text-slate-200">
              <li><span className="font-semibold">Qui ?</span> Femme <span className="font-bold">RhD négatif</span> non immunisée avec fœtus RhD positif (génotypage RHD fœtal sur sang maternel dès 11–12 SA) ou père inconnu/RhD+.</li>
              <li><span className="font-semibold">Prophylaxie systématique :</span> 1 dose de <span className="font-bold">300 µg à 28 SA</span>.</li>
              <li><span className="font-semibold">Prophylaxie ciblée (≤ 72 h impératif !) :</span> après tout événement à risque (métrorragies, FCS, IVG, GEU, traumatisme abdominal, amniocentèse, VME, accouchement d’un nouveau-né RhD+).</li>
              <li><span className="font-semibold">Test de Kleihauer :</span> à réaliser au T2/T3 et en post-partum pour quantifier l’hémorragie fœto-maternelle et adapter la dose d’anti-D si massive.</li>
              <li><span className="font-semibold text-amber-200">Piège classique :</span> l’injection de Rhophylac® <span className="font-bold">positive passivement les RAI</span> (anti-D résiduel) pendant environ 2 à 3 mois !</li>
            </ul>
          </section>
          <SourceFooter sources={TRANSFUSION_SOURCES} lastVerifiedAt="2026-12-29" isDemoPhase0 />
        </div>
      )}

      {tab === 'real' && (
        <div className="space-y-4">
          {/* Verdict géant toujours clair */}
          <div
            className={`rounded-2xl border p-4 ${
              !compat.compatible
                ? 'border-rose-500 bg-rose-950/60 text-rose-100'
                : allChecklistDone
                  ? 'border-emerald-500/80 bg-emerald-950/45 text-emerald-100'
                  : 'border-amber-500/50 bg-amber-950/30 text-amber-100'
            }`}
          >
            <div className="flex items-start gap-2.5">
              {!compat.compatible ? (
                <XCircle className="mt-0.5 h-6 w-6 shrink-0 text-rose-400" />
              ) : allChecklistDone ? (
                <ShieldCheck className="mt-0.5 h-6 w-6 shrink-0 text-emerald-400" />
              ) : (
                <ShieldAlert className="mt-0.5 h-6 w-6 shrink-0 text-amber-400" />
              )}
              <div>
                <h3 className="text-sm font-extrabold">
                  {!compat.compatible
                    ? `INCOMPATIBILITÉ ABO — NE JAMAIS TRANSFUSER (${donorGroup} → ${patientGroup})`
                    : allChecklistDone
                      ? `Contrôle ultime conforme — Compatible ABO (${donorGroup} → ${patientGroup})`
                      : `ABO compatible (${donorGroup} → ${patientGroup}) — Compléter l’étape 1 ci-dessous`}
                </h3>
                <p className="mt-1 text-xs leading-relaxed opacity-90">{compat.explanation}</p>
              </div>
            </div>
          </div>

          {/* Étape 1 : Concordance documentaire */}
          <section className="space-y-2 rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
            <h3 className="text-xs font-bold uppercase tracking-wide text-slate-300">
              1 · Contrôle ultime documentaire (obligatoire avant Beth-Vincent)
            </h3>
            <div className="space-y-1.5">
              {CHECKLIST_ITEMS.map((item) => {
                const ok = Boolean(checked[item.id]);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setChecked((prev) => ({ ...prev, [item.id]: !ok }))}
                    className={`flex min-h-[44px] w-full items-start gap-2.5 rounded-xl border p-2.5 text-left text-xs transition-colors ${
                      ok
                        ? 'border-emerald-500/50 bg-emerald-950/25 text-emerald-100'
                        : 'border-slate-800 bg-slate-950/60 text-slate-300'
                    }`}
                  >
                    <CheckCircle2
                      className={`mt-0.5 h-4 w-4 shrink-0 ${ok ? 'text-emerald-400' : 'text-slate-600'}`}
                    />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Étape 2 : Carte Beth-Vincent interactive */}
          <section className="space-y-3 rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
            <h3 className="text-xs font-bold uppercase tracking-wide text-slate-300">
              2 · Carte Beth-Vincent interactive (CGR)
            </h3>
            <p className="text-[11px] text-slate-400">
              Coche les réactions observées sur la carte au lit du malade (tap = basculer agglutination).
            </p>

            <div className="grid grid-cols-2 gap-3">
              {/* Patient */}
              <div className="space-y-2 rounded-2xl border border-sky-500/35 bg-slate-950/60 p-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-sky-200">Patient</span>
                  <span className="rounded-lg bg-sky-500/20 px-2 py-0.5 text-sm font-extrabold text-sky-100">
                    {patientGroup}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => setPatientAgg((p) => ({ ...p, antiA: !p.antiA }))}
                    className="active:scale-95"
                  >
                    <AgglutinationDot agglutinated={patientAgg.antiA} label="Anti-A" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setPatientAgg((p) => ({ ...p, antiB: !p.antiB }))}
                    className="active:scale-95"
                  >
                    <AgglutinationDot agglutinated={patientAgg.antiB} label="Anti-B" />
                  </button>
                </div>
              </div>

              {/* Poche CGR */}
              <div className="space-y-2 rounded-2xl border border-rose-500/35 bg-slate-950/60 p-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-rose-200">CGR (Poche)</span>
                  <span className="rounded-lg bg-rose-500/20 px-2 py-0.5 text-sm font-extrabold text-rose-100">
                    {donorGroup}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => setDonorAgg((d) => ({ ...d, antiA: !d.antiA }))}
                    className="active:scale-95"
                  >
                    <AgglutinationDot agglutinated={donorAgg.antiA} label="Anti-A" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDonorAgg((d) => ({ ...d, antiB: !d.antiB }))}
                    className="active:scale-95"
                  >
                    <AgglutinationDot agglutinated={donorAgg.antiB} label="Anti-B" />
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* Étape 3 : Surveillance */}
          <section className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4 text-xs text-slate-300 space-y-1.5">
            <h3 className="font-bold uppercase tracking-wide text-slate-200">
              3 · Surveillance & traçabilité
            </h3>
            <ul className="list-disc space-y-1 pl-4">
              <li>Rester au lit du patient pendant les <strong>15 premières minutes</strong> à débit lent (~2–3 mL/min).</li>
              <li>Contrôler les constantes à T0, T+15 min, puis régulièrement et à la fin de la poche.</li>
              <li>Conserver la poche et la carte Beth-Vincent 2 h après la fin selon protocole local.</li>
            </ul>
          </section>
        </div>
      )}

      {tab === 'training' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between rounded-2xl border border-amber-500/35 bg-amber-950/20 px-4 py-2.5 text-xs">
            <span className="font-bold text-amber-200">
              Cas {caseIndex + 1} / {TRANSFUSION_TRAINING_CASES.length}
            </span>
            <span className="font-extrabold text-amber-300 tabular-nums">
              Série réussie : {streak}
            </span>
          </div>

          <section className="space-y-3 rounded-2xl border border-slate-800 bg-slate-900/75 p-4">
            <p className="text-sm font-semibold leading-relaxed text-slate-100">
              {currentCase.vignette}
            </p>
            <div
              className={`rounded-xl border px-3 py-2 text-xs font-medium ${
                currentCase.identityCheckOk
                  ? 'border-emerald-500/40 bg-emerald-950/25 text-emerald-200'
                  : 'border-rose-500/50 bg-rose-950/35 text-rose-100'
              }`}
            >
              <strong>Contrôle documentaire :</strong> {currentCase.identityNote}
            </div>

            <div className="grid grid-cols-2 gap-3 pt-1">
              <div className="space-y-1.5 rounded-xl border border-sky-500/30 bg-slate-950/60 p-2.5">
                <p className="text-center text-xs font-bold text-sky-200">
                  Patient {decision ? `(${casePatientGroup})` : '(?)'}
                </p>
                <div className="grid grid-cols-2 gap-1.5">
                  <AgglutinationDot agglutinated={currentCase.patientAgg.antiA} label="Anti-A" />
                  <AgglutinationDot agglutinated={currentCase.patientAgg.antiB} label="Anti-B" />
                </div>
              </div>
              <div className="space-y-1.5 rounded-xl border border-rose-500/30 bg-slate-950/60 p-2.5">
                <p className="text-center text-xs font-bold text-rose-200">
                  CGR {decision ? `(${caseDonorGroup})` : '(?)'}
                </p>
                <div className="grid grid-cols-2 gap-1.5">
                  <AgglutinationDot agglutinated={currentCase.donorAgg.antiA} label="Anti-A" />
                  <AgglutinationDot agglutinated={currentCase.donorAgg.antiB} label="Anti-B" />
                </div>
              </div>
            </div>

            {decision === null ? (
              <div className="grid grid-cols-2 gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => answerTraining('transfuse')}
                  className="min-h-[48px] rounded-2xl border border-emerald-500/60 bg-emerald-500/20 text-sm font-extrabold text-emerald-100 active:scale-95"
                >
                  TRANSFUSER
                </button>
                <button
                  type="button"
                  onClick={() => answerTraining('stop')}
                  className="min-h-[48px] rounded-2xl border border-rose-500/60 bg-rose-500/20 text-sm font-extrabold text-rose-100 active:scale-95"
                >
                  STOPPER !
                </button>
              </div>
            ) : (
              <div
                className={`space-y-2.5 rounded-2xl border p-3.5 text-xs ${
                  caseCorrect
                    ? 'border-emerald-500/60 bg-emerald-950/35 text-emerald-100'
                    : 'border-rose-500/70 bg-rose-950/45 text-rose-100'
                }`}
              >
                <p className="text-sm font-extrabold">
                  {caseCorrect ? 'Bonne décision !' : 'Erreur critique — Attention !'}
                </p>
                <p className="leading-relaxed">{currentCase.explanation}</p>
                <button
                  type="button"
                  onClick={nextTrainingCase}
                  className="min-h-[40px] w-full rounded-xl bg-slate-100 text-xs font-extrabold text-slate-950 active:scale-95"
                >
                  Cas suivant →
                </button>
              </div>
            )}
          </section>
        </div>
      )}

      {tab === 'complications' && (
        <div className="space-y-3">
          {/* Réflexe universel */}
          <div className="rounded-2xl border border-rose-500/70 bg-rose-950/50 p-4 text-xs text-rose-100 space-y-1.5">
            <p className="flex items-center gap-1.5 text-sm font-extrabold text-rose-200">
              <ShieldAlert className="h-4 w-4 shrink-0" />
              RÉFLEXE UNIVERSEL (dès le moindre doute !)
            </p>
            <ol className="list-decimal space-y-0.5 pl-4 font-medium">
              <li><strong>STOPPER immédiatement</strong> la transfusion.</li>
              <li><strong>Garder la VVP ouverte</strong> au NaCl 0,9 % (nouvelle tubulure).</li>
              <li>Constantes + examen clinique + <strong>appel médecin / EFS</strong>.</li>
              <li><strong>Conserver</strong> la poche, la tubulure et la carte Beth-Vincent.</li>
            </ol>
          </div>

          {/* Tableau flash TACO vs TRALI */}
          <div className="grid grid-cols-2 gap-2 rounded-2xl border border-slate-800 bg-slate-900/75 p-3 text-[11px]">
            <div className="rounded-xl border border-sky-500/35 bg-sky-950/25 p-2.5">
              <p className="font-extrabold text-sky-200">TACO (Surcharge)</p>
              <p className="mt-1 text-slate-300">HTA · Turgescence jug. · NT-proBNP ↑</p>
              <p className="mt-1 font-bold text-sky-300">→ Furosémide IV + O₂/VNI</p>
            </div>
            <div className="rounded-xl border border-amber-500/35 bg-amber-950/25 p-2.5">
              <p className="font-extrabold text-amber-200">TRALI (Lésionnel)</p>
              <p className="mt-1 text-slate-300">PA normale/BASSE · Pas de surcharge</p>
              <p className="mt-1 font-bold text-amber-300">→ Support O₂/VNI (pas diurétiques !)</p>
            </div>
          </div>

          {TRANSFUSION_COMPLICATIONS.map((c) => {
            const isOpen = openCompId === c.id;
            return (
              <article
                key={c.id}
                className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/70"
              >
                <button
                  type="button"
                  onClick={() => setOpenCompId(isOpen ? '' : c.id)}
                  className="flex w-full items-start justify-between gap-2 p-3.5 text-left"
                >
                  <div className="space-y-0.5">
                    <span className="rounded-full bg-rose-500/20 px-2 py-0.5 text-[10px] font-bold text-rose-200">
                      {c.badge}
                    </span>
                    <h4 className="mt-1 text-sm font-bold text-slate-100">{c.name}</h4>
                    <p className="text-[11px] text-slate-400">{c.timing}</p>
                  </div>
                  {isOpen ? (
                    <ChevronUp className="mt-1 h-4 w-4 shrink-0 text-slate-400" />
                  ) : (
                    <ChevronDown className="mt-1 h-4 w-4 shrink-0 text-slate-400" />
                  )}
                </button>
                {isOpen && (
                  <div className="space-y-2 border-t border-slate-800 p-3.5 text-xs text-slate-200">
                    <p>
                      <strong>Signes clés :</strong> {c.keySigns}
                    </p>
                    {c.differential && (
                      <p className="rounded-lg bg-slate-950/70 p-2 text-amber-200">
                        {c.differential}
                      </p>
                    )}
                    <ul className="list-disc space-y-1 pl-4 text-slate-300">
                      {c.specificManagement.map((m, i) => (
                        <li key={i}>{m}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      <SourceFooter
        sources={TRANSFUSION_SOURCES}
        lastVerifiedAt="2026-12-28"
        isDemoPhase0
      />
    </div>
  );
}
