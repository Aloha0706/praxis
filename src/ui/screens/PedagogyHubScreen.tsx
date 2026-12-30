import { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  ChevronDown,
  ChevronUp,
  ClipboardList,
  Search,
  Stethoscope,
} from 'lucide-react';
import type { PopulationMode } from '../../core/types/knowledge';
import { isRelevantForPopulation } from '../../core/registry/search';
import { ALL_SHEETS } from '../../content/registry';
import { SPECIALTY_LABELS } from '../labels';

interface PedagogyHubScreenProps {
  populationMode: PopulationMode;
  onOpenBrick: (id: string) => void;
}

type PedagogyTab = 'semio' | 'lr' | 'anamnesis';

interface LrSign {
  system: string;
  sign: string;
  diagnosis: string;
  lrPlus: string;
  lrMinus: string;
  pearl: string;
}

const SENIOR_LR_SIGNS: LrSign[] = [
  {
    system: 'Cardio',
    sign: 'Turgescence jugulaire / Reflux hépato-jugulaire (RHY)',
    diagnosis: 'Élévation de la PVC (> 8–10 cmH₂O) / IC droite',
    lrPlus: '5,1 – 6,4',
    lrMinus: '0,6 – 0,7',
    pearl: 'Mesurer la hauteur verticale au-dessus de l’angle sternal (inclinaison 30–45°).',
  },
  {
    system: 'Cardio',
    sign: 'Galop B3 (troisième bruit)',
    diagnosis: 'Insuffisance cardiaque / dysfonction VG',
    lrPlus: '11,0',
    lrMinus: '0,88',
    pearl: 'Peu sensible mais très spécifique (McGee, Evidence-Based Physical Diagnosis).',
  },
  {
    system: 'Cardio',
    sign: 'Souffle systolique éjectionnel irradiant aux carotides + baisse B2',
    diagnosis: 'Rétrécissement aortique serré (RAo)',
    lrPlus: '8,1 – 14,0',
    lrMinus: '0,3',
    pearl: 'Absence d’irradiation vers le cou réduit fortement la probabilité de RAo serré.',
  },
  {
    system: 'Pneumo',
    sign: 'Signe de Hoover (rétraction inspiratoire des bases costales)',
    diagnosis: 'BPCO / distension thoracique sévère',
    lrPlus: '4,2',
    lrMinus: '0,6',
    pearl: 'Excellent signe au lit du malade lors de l’inspection calme.',
  },
  {
    system: 'Pneumo',
    sign: 'Matité franche à la percussion + abolition du MV',
    diagnosis: 'Épanchement pleural significatif',
    lrPlus: '8,7',
    lrMinus: '0,31',
    pearl: 'Toujours confirmer et ponctionner sous échographie pleurale.',
  },
  {
    system: 'Neuro',
    sign: 'Protocole HINTS central (HI normal, Nystagmus changeant, Skew +)',
    diagnosis: 'AVC de fosse postérieure vs névrite vestibulaire (vertige aigu)',
    lrPlus: '≈ 10–15',
    lrMinus: '0,02',
    pearl: 'Dans un syndrome vestibulaire aigu continu, HINTS réalisé par clinicien entraîné est plus sensible que l’IRM précoce (< 24–48 h) !',
  },
  {
    system: 'Neuro',
    sign: 'Signe de Lasègue croisé (élévation jambe saine → douleur controlatérale)',
    diagnosis: 'Hernie discale compressive (sciatique)',
    lrPlus: '4,3',
    lrMinus: '0,8',
    pearl: 'Plus spécifique que le Lasègue homolatéral (sensible mais peu spécifique).',
  },
  {
    system: 'Neuro',
    sign: 'Signe de Babinski (extension lente du gros orteil)',
    diagnosis: 'Lésion pyramidale (SNC)',
    lrPlus: '≈ 8–10',
    lrMinus: '0,5',
    pearl: 'Toujours comparer les deux côtés ; rechercher un retrait volontaire vs vraie réponse.',
  },
  {
    system: 'Abdo',
    sign: 'Signe de Murphy (arrêt inspiratoire douloureux HCD)',
    diagnosis: 'Cholécystite aiguë',
    lrPlus: '2,8',
    lrMinus: '0,5',
    pearl: 'Sensibilité diminuée chez le sujet âgé ou sous antalgiques ; l’échographie tranche.',
  },
  {
    system: 'Abdo',
    sign: 'Signe du psoïtis / Rovsing / défense localisée FID',
    diagnosis: 'Appendicite aiguë',
    lrPlus: '2,4 – 3,5',
    lrMinus: '0,7',
    pearl: 'La migration épigastre → FID reste le signe anamnestique le plus robuste.',
  },
  {
    system: 'Abdo',
    sign: 'Matité déclive mobile des flancs + signe du flot',
    diagnosis: 'Ascite',
    lrPlus: '5,0 (flot)',
    lrMinus: '0,3 (matité)',
    pearl: 'L’absence de matité des flancs rend une ascite abondante peu probable.',
  },
  {
    system: 'Vasculaire',
    sign: 'Asymétrie de circonférence du mollet ≥ 3 cm (vs Homans)',
    diagnosis: 'TVP proximale des membres inférieurs',
    lrPlus: '2,0',
    lrMinus: '0,5',
    pearl: 'Abandonner définitivement le signe de Homans (LR+ ≈ 1,3 — quasi inutile !).',
  },
];

const ANAMNESIS_TEMPLATES: Array<{
  id: string;
  title: string;
  goal: string;
  questions: string[];
}> = [
  {
    id: 'anam-cardio',
    title: 'Cardio-pulmonaire (Douleur thoracique / Dyspnée)',
    goal: 'Séparer les 6 urgences vitales dès les 2 premières minutes',
    questions: [
      'Début exact (en secondes = dissection/EP/pneumothorax vs progressif = angor/pneumonie/IC) et irradiation (dos, mâchoire, bras G).',
      'Caractère reproductible à la palpation ou modifié par l’inspiration/antéflexion (péricardite vs pariétal — piège : ne jamais exclure un SCA sur une douleur atypique !).',
      'Facteurs MTEV / immobilisation / chirurgie / cancer / œstrogènes (Wells / Genève / YEARS).',
      'Orthopnée, prise de poids rapide, œdèmes déclives, toux nocturne (IC).',
    ],
  },
  {
    id: 'anam-neuro',
    title: 'Neurologie (Céphalée, Vertige, Déficit)',
    goal: 'Traquer l’heure précise et la cinétique d’installation',
    questions: [
      'Heure de dernière vue normale (HDVN) à la minute près (fenêtre thrombolyse / thrombectomie AVC).',
      'Céphalée : maximale en < 1 min (« coup de tonnerre » = HSA) vs progressive ; fièvre/raideur (méningite) ; claudication mâchoire (Horton > 50 ans).',
      'Vertige : continu aigu (syndrome vestibulaire aigu → HINTS) vs bref positionnel (< 1 min → VPPB / Dix-Hallpike).',
      'Anticoagulants, traumatisme même minime, grossesse / post-partum (TVC !).',
    ],
  },
  {
    id: 'anam-abdo',
    title: 'Abdo-digestif (Douleur aiguë / Saignement)',
    goal: 'Repérer la péritonite, l’ischémie, l’obstacle et la grossesse',
    questions: [
      'Douleur disproportionnée à l’examen clinique (ischémie mésentérique !), migration épigastre → FID (appendicite), caractère transfixiant (pancréatite / dissection).',
      'Arrêt des matières et des gaz, vomissements (bilieux / fécaloïdes), méléna / rectorragies / hématémèse.',
      'Date des dernières règles / contraception / possibilité de grossesse (GEU !).',
      'ATCD chirurgicaux (brides), lithiase, alcool, AINS/anticoagulants, fièvre/frissons (angiocholite / PNA obstructive).',
    ],
  },
  {
    id: 'anam-fever',
    title: 'Fièvre / Syndrome inflammatoire / Voyage',
    goal: 'Débusquer les 7 foyers infectieux et les terrains à risque',
    questions: [
      'Matériel étranger (PAC, valve prothétique, pacemaker, prothèse articulaire, KT) → endocardite / infection sur matériel.',
      'Voyages / séjours tropicaux même anciens (paludisme < 3 mois, anguillulose même > 20 ans avant corticoïdes !).',
      'Immunodépression (chimiothérapie/PNN, corticoïdes, biothérapie, VIH, splénectomie).',
      'Nouveaux médicaments dans les 6 dernières semaines (fièvre médicamenteuse / DRESS).',
    ],
  },
  {
    id: 'anam-rheum',
    title: 'Douleur articulaire / Polyarthralgie',
    goal: 'Distinguer horaire inflammatoire vs mécanique et mono-arthrite septique',
    questions: [
      'Horaire inflammatoire (réveils nocturnes, dérouillage matinal > 30–60 min, amélioré par le mouvement) vs mécanique.',
      'Mono-arthrite aiguë fébrile = ARTHRITE SEPTIQUE jusqu’à preuve du contraire (ponction avant ATB !).',
      'Signes extra-articulaires : psoriasis, uvéite, diarrhée/MICI, urétrite, syndrome sec, Raynaud, photosensibilité.',
      'Goutte / CCA : accès brutal maximal en < 24 h (1re MTP), diurétiques, IRC.',
    ],
  },
];

export function PedagogyHubScreen({
  populationMode,
  onOpenBrick,
}: PedagogyHubScreenProps) {
  const [tab, setTab] = useState<PedagogyTab>('semio');
  const [query, setQuery] = useState('');
  const [openAnamId, setOpenAnamId] = useState<string>(ANAMNESIS_TEMPLATES[0]!.id);

  const semioSheets = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ALL_SHEETS.filter((s) => {
      if (s.type !== 'semiologie') return false;
      if (!isRelevantForPopulation(s, populationMode)) return false;
      if (!q) return true;
      return `${s.title} ${s.subtitle} ${s.keywords.join(' ')}`.toLowerCase().includes(q);
    }).sort((a, b) => a.title.localeCompare(b.title, 'fr'));
  }, [populationMode, query]);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-1 rounded-2xl border border-slate-800 bg-slate-900/90 p-1">
        <button
          type="button"
          onClick={() => setTab('semio')}
          className={`inline-flex min-h-[40px] items-center justify-center gap-1 rounded-xl px-1.5 text-[11px] font-bold transition-colors ${
            tab === 'semio'
              ? 'bg-amber-500/20 text-amber-100 ring-1 ring-amber-400/50'
              : 'text-slate-400'
          }`}
        >
          <BookOpen className="h-3.5 w-3.5" />
          Sémiologie
        </button>
        <button
          type="button"
          onClick={() => setTab('lr')}
          className={`inline-flex min-h-[40px] items-center justify-center gap-1 rounded-xl px-1.5 text-[11px] font-bold transition-colors ${
            tab === 'lr'
              ? 'bg-emerald-500/20 text-emerald-100 ring-1 ring-emerald-400/50'
              : 'text-slate-400'
          }`}
        >
          <Stethoscope className="h-3.5 w-3.5" />
          Examens (LR)
        </button>
        <button
          type="button"
          onClick={() => setTab('anamnesis')}
          className={`inline-flex min-h-[40px] items-center justify-center gap-1 rounded-xl px-1.5 text-[11px] font-bold transition-colors ${
            tab === 'anamnesis'
              ? 'bg-sky-500/20 text-sky-100 ring-1 ring-sky-400/50'
              : 'text-slate-400'
          }`}
        >
          <ClipboardList className="h-3.5 w-3.5" />
          Anamnèse
        </button>
      </div>

      {tab === 'semio' && (
        <div className="space-y-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filtrer la sémiologie (cardio, neuro, dermato…)"
              className="min-h-[42px] w-full rounded-xl border border-slate-800 bg-slate-950 pl-9 pr-3 text-xs text-slate-100 placeholder:text-slate-500 focus:border-amber-400 focus:outline-none"
            />
          </div>

          <div className="space-y-2">
            {semioSheets.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => onOpenBrick(s.id)}
                className="flex w-full items-start justify-between gap-3 rounded-2xl border border-slate-800 bg-slate-900/75 p-3.5 text-left transition-colors hover:border-amber-500/40 active:scale-[0.99]"
              >
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap gap-1">
                    {s.specialties.slice(0, 2).map((sp) => (
                      <span
                        key={sp}
                        className="rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-semibold text-amber-200"
                      >
                        {SPECIALTY_LABELS[sp]}
                      </span>
                    ))}
                  </div>
                  <h3 className="text-sm font-bold text-slate-100">{s.title}</h3>
                  <p className="text-xs text-slate-400">{s.subtitle}</p>
                </div>
                <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-slate-500" />
              </button>
            ))}
          </div>
        </div>
      )}

      {tab === 'lr' && (
        <div className="space-y-2.5 text-xs">
          <p className="rounded-xl border border-emerald-500/35 bg-emerald-950/20 p-3 text-[11px] leading-relaxed text-emerald-100">
            <span className="font-bold">Repère EBM (McGee, 5e éd. / JAMA RCE) :</span> un{' '}
            <span className="font-semibold">LR+ &gt; 5–10</span> augmente fortement la probabilité
            diagnostique ; un <span className="font-semibold">LR− &lt; 0,1–0,2</span> la fait
            chuter nettement.
          </p>
          {SENIOR_LR_SIGNS.map((item) => (
            <article
              key={`${item.system}-${item.sign}`}
              className="rounded-2xl border border-slate-800 bg-slate-900/75 p-3.5 space-y-1.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="rounded-full bg-slate-800 px-2 py-0.5 text-[10px] font-bold uppercase text-emerald-300">
                  {item.system}
                </span>
                <div className="flex gap-1.5 text-[10px] font-bold tabular-nums">
                  <span className="rounded-md bg-emerald-500/20 px-2 py-0.5 text-emerald-200">
                    LR+ {item.lrPlus}
                  </span>
                  <span className="rounded-md bg-sky-500/20 px-2 py-0.5 text-sky-200">
                    LR− {item.lrMinus}
                  </span>
                </div>
              </div>
              <h3 className="text-sm font-bold text-slate-100">{item.sign}</h3>
              <p className="text-slate-300">
                <span className="font-semibold text-slate-100">Cible :</span> {item.diagnosis}
              </p>
              <p className="text-[11px] text-slate-400">{item.pearl}</p>
            </article>
          ))}
        </div>
      )}

      {tab === 'anamnesis' && (
        <div className="space-y-2.5 text-xs">
          {ANAMNESIS_TEMPLATES.map((tpl) => {
            const isOpen = openAnamId === tpl.id;
            return (
              <div
                key={tpl.id}
                className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/75"
              >
                <button
                  type="button"
                  onClick={() => setOpenAnamId(isOpen ? '' : tpl.id)}
                  className="flex w-full items-center justify-between gap-2 p-3.5 text-left"
                >
                  <div>
                    <h3 className="text-sm font-bold text-slate-100">{tpl.title}</h3>
                    <p className="text-[11px] text-sky-300/90">{tpl.goal}</p>
                  </div>
                  {isOpen ? (
                    <ChevronUp className="h-4 w-4 shrink-0 text-slate-400" />
                  ) : (
                    <ChevronDown className="h-4 w-4 shrink-0 text-slate-400" />
                  )}
                </button>
                {isOpen && (
                  <ul className="list-disc space-y-1.5 border-t border-slate-800 p-3.5 pl-7 text-slate-200 leading-relaxed">
                    {tpl.questions.map((q, i) => (
                      <li key={i}>{q}</li>
                    ))}
                  </ul>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
