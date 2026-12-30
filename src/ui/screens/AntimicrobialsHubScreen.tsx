import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Bug,
  Clock,
  FlaskConical,
  Search,
  ShieldCheck,
  Sparkles,
  Stethoscope,
} from 'lucide-react';
import {
  ANTIBIOTIC_LIST,
  ANTIFUNGAL_CARDS,
  ANTIMICROBIAL_SOURCES,
  ANTIVIRAL_CARDS,
  OTHER_BACTERIA_CARDS,
  type SpectrumTag,
} from '../../engines/antimicrobials/antimicrobialsData';
import { SourceFooter } from '../components/SourceFooter';

type AbxTab = 'infections' | 'spectres' | 'autres' | 'antifongiques' | 'antiviraux' | 'ams';

const INFECTION_SHEET_CARDS: Array<{
  id: string;
  title: string;
  badge: string;
  badgeClass: string;
  summary: string;
}> = [
  {
    id: 'sheet-meningitis-encephalitis',
    title: 'Méningite bactérienne & Encéphalite aiguë',
    badge: 'Urgence H1',
    badgeClass: 'border-rose-500/45 bg-rose-500/20 text-rose-200',
    summary: 'C3G + dexaméthasone avant TDM, Listeria (amoxicilline), aciclovir IV, lecture du LCR, purpura fulminans & pédiatrie.',
  },
  {
    id: 'sheet-pneumonia-cap-hap',
    title: 'Pneumonies (PAC, inhalation & PAVM)',
    badge: 'CAPE COD · PTC',
    badgeClass: 'border-sky-500/45 bg-sky-500/20 text-sky-200',
    summary: 'CRB-65, amoxicilline 1re ligne, PAC sévère + hydrocortisone, inhalation sans anti-anaérobie systématique & durées courtes 3–5 j.',
  },
  {
    id: 'sheet-necrotizing-ssti',
    title: 'DHBN / Fasciite nécrosante & Érysipèle (DHB)',
    badge: 'Chir. urgente',
    badgeClass: 'border-amber-500/45 bg-amber-500/20 text-amber-200',
    summary: 'Red flags (douleur disproportionnée, LRINEC non excluant), débridement sans délai, anti-toxinique, zéro AINS & varicelle pédiatrique.',
  },
  {
    id: 'sheet-endocarditis',
    title: 'Endocardite infectieuse (EI)',
    badge: 'ESC 2023 · POET',
    badgeClass: 'border-fuchsia-500/45 bg-fuchsia-500/20 text-fuchsia-200',
    summary: '3 paires d’hémocultures, ECG PR/BAV, Duke-ISCVID 2023, ETT/ETO/TEP-FDG, relais PO sélectif, chirurgie urgente & AVC.',
  },
  {
    id: 'sheet-pyelonephritis-urosepsis',
    title: 'Pyélonéphrite aiguë (PNA), Urosepsis & Prostatite',
    badge: 'Obstacle = urgence',
    badgeClass: 'border-emerald-500/45 bg-emerald-500/20 text-emerald-200',
    summary: 'Décompression JJ/néphrostomie, bactériurie asymptomatique, BLSE/amikacine dose pleine, 7 j, prostatite & Candida urinaire.',
  },
  {
    id: 'sheet-intra-abdominal-cdiff',
    title: 'Infections intra-abdominales, ISLA & C. difficile',
    badge: 'STOP-IT · 4 j',
    badgeClass: 'border-orange-500/45 bg-orange-500/20 text-orange-200',
    summary: 'Source control + 4 j d’ATB, angiocholite/diverticulite, ISLA + albumine IV, fidaxomicine/vanco PO & ICD fulminante.',
  },
  {
    id: 'sheet-orl-common-infections',
    title: 'Infections ORL courantes (Otites, Sinusites & Angine)',
    badge: 'ORL · HAS',
    badgeClass: 'border-cyan-500/45 bg-cyan-500/20 text-cyan-200',
    summary: 'OMA purulente vs congestive, otite externe, sinusites, angine (McIsaac + TDR), drapeaux rouges & zéro AINS.',
  },
  {
    id: 'sheet-cystitis-sti-ambulatory',
    title: 'Cystites & IST courantes (ambulatoire)',
    badge: 'Cystite · IST',
    badgeClass: 'border-pink-500/45 bg-pink-500/20 text-pink-200',
    summary: 'Fosfomycine 1 dose / pivmécillinam, gravidique, gonocoque + Chlamydia, syphilis, herpès, IGH & mycoses/vaginose.',
  },
  {
    id: 'sheet-bronchitis-gastro-amb',
    title: 'Bronchite aiguë, EABPCO, Coqueluche & GEA',
    badge: 'MG · Zéro ATB inutile',
    badgeClass: 'border-lime-500/45 bg-lime-500/20 text-lime-200',
    summary: 'Bronchite virale, EABPCO (Anthonisen), coqueluche (PCR < 21 j), GEA (SRO, piège STEC/SHU) & pédiatrie.',
  },
  {
    id: 'sheet-infectious-diarrhea',
    title: 'Diarrhées infectieuses (Selles, TIAC & ATB)',
    badge: 'Incubation · Copro',
    badgeClass: 'border-yellow-500/45 bg-yellow-500/20 text-yellow-200',
    summary: 'Horloge TIAC (< 6 h à > 14 j), coproculture/PCR/EPS/C. diff, ATB ciblés (azithromycine), piège STEC/SHU & lopéramide.',
  },
  {
    id: 'sheet-inflammatory-syndrome',
    title: 'Syndrome inflammatoire biologique & fièvre nue',
    badge: '7 foyers',
    badgeClass: 'border-teal-500/45 bg-teal-500/20 text-teal-200',
    summary: 'Raisonnement CRP / PCT / PNN et exploration méthodique des 7 foyers infectieux.',
  },
  {
    id: 'sheet-shock',
    title: 'États de choc (dont choc septique)',
    badge: 'Réanimation',
    badgeClass: 'border-indigo-500/45 bg-indigo-500/20 text-indigo-200',
    summary: 'Stabilisation hémodynamique, vasopresseurs précoces et contrôle du foyer.',
  },
];

const TAG_STYLES: Record<SpectrumTag, string> = {
  'CG+': 'bg-sky-500/20 text-sky-200 border-sky-500/40',
  SARM: 'bg-rose-500/20 text-rose-200 border-rose-500/40',
  BGN: 'bg-emerald-500/20 text-emerald-200 border-emerald-500/40',
  Pseudo: 'bg-teal-500/20 text-teal-200 border-teal-500/40',
  BLSE: 'bg-fuchsia-500/20 text-fuchsia-200 border-fuchsia-500/40',
  Anaéro: 'bg-amber-500/20 text-amber-200 border-amber-500/40',
  'Atyp.': 'bg-indigo-500/20 text-indigo-200 border-indigo-500/40',
};

const ALL_TAGS: SpectrumTag[] = ['CG+', 'SARM', 'BGN', 'Pseudo', 'BLSE', 'Anaéro', 'Atyp.'];

export function AntimicrobialsHubScreen({
  onOpenBrick,
}: {
  onOpenBrick: (id: string) => void;
}) {
  const [tab, setTab] = useState<AbxTab>('infections');
  const [query, setQuery] = useState('');
  const [selectedTag, setSelectedTag] = useState<SpectrumTag | 'all'>('all');

  const filteredAbx = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ANTIBIOTIC_LIST.filter((a) => {
      if (selectedTag !== 'all' && !a.spectrum.includes(selectedTag)) return false;
      if (!q) return true;
      return `${a.name} ${a.drugClass} ${a.bestFor} ${a.pitfalls}`.toLowerCase().includes(q);
    });
  }, [query, selectedTag]);

  const tabs: Array<{ id: AbxTab; label: string; icon: typeof Bug }> = [
    { id: 'infections', label: 'Infections', icon: Stethoscope },
    { id: 'spectres', label: 'Spectres', icon: Bug },
    { id: 'autres', label: 'Autres bact.', icon: FlaskConical },
    { id: 'antifongiques', label: 'Antifong.', icon: Sparkles },
    { id: 'antiviraux', label: 'Antiviraux', icon: ShieldCheck },
    { id: 'ams', label: 'AMS & Durées', icon: Clock },
  ];

  return (
    <div className="space-y-4">
      <div className="flex gap-1.5 overflow-x-auto pb-1">
        {tabs.map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-xl border px-3 py-1.5 text-[11px] font-bold transition-colors ${
                active
                  ? 'border-teal-400/70 bg-teal-500/20 text-teal-100'
                  : 'border-slate-800 bg-slate-900/75 text-slate-400'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {t.label}
            </button>
          );
        })}
      </div>

      {tab === 'infections' && (
        <div className="space-y-2.5 text-xs">
          <p className="rounded-2xl border border-teal-500/35 bg-teal-950/20 p-3 text-[11px] text-teal-100">
            10 fiches infections approfondies (réa/urgences &amp; ambulatoire/ORL) + SIB / 7 foyers &amp; États de choc.
          </p>
          {INFECTION_SHEET_CARDS.map((card) => (
            <button
              key={card.id}
              type="button"
              onClick={() => onOpenBrick(card.id)}
              className="flex w-full items-start justify-between gap-3 rounded-2xl border border-slate-800 bg-slate-900/75 p-4 text-left transition-colors hover:border-teal-500/50 hover:bg-slate-900"
            >
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-sm font-bold text-slate-100">{card.title}</h3>
                  <span className={`rounded-md border px-1.5 py-0.5 text-[10px] font-bold ${card.badgeClass}`}>
                    {card.badge}
                  </span>
                </div>
                <p className="text-slate-300 leading-relaxed">{card.summary}</p>
              </div>
              <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-teal-300" />
            </button>
          ))}
        </div>
      )}

      {tab === 'spectres' && (
        <div className="space-y-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Rechercher molécule ou germe (Pip-Tazo, SARM, céfépime…)"
              className="min-h-[42px] w-full rounded-xl border border-slate-800 bg-slate-950 pl-9 pr-3 text-xs text-slate-100 placeholder:text-slate-500 focus:border-teal-400 focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setSelectedTag('all')}
              className={`min-h-[30px] rounded-xl border px-2.5 text-[10px] font-bold ${
                selectedTag === 'all'
                  ? 'border-teal-400 bg-teal-500/20 text-teal-100'
                  : 'border-slate-800 bg-slate-900 text-slate-400'
              }`}
            >
              Tous
            </button>
            {ALL_TAGS.map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => setSelectedTag(selectedTag === tag ? 'all' : tag)}
                className={`min-h-[30px] rounded-xl border px-2.5 text-[10px] font-bold ${
                  selectedTag === tag
                    ? TAG_STYLES[tag]
                    : 'border-slate-800 bg-slate-900 text-slate-400'
                }`}
              >
                {tag}
              </button>
            ))}
          </div>

          <div className="space-y-2.5 text-xs">
            {filteredAbx.map((abx) => (
              <article
                key={abx.id}
                className="rounded-2xl border border-slate-800 bg-slate-900/75 p-3.5 space-y-2"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-bold text-slate-100">{abx.name}</h3>
                    <p className="text-[11px] text-teal-300/90">{abx.drugClass}</p>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {abx.spectrum.map((tag) => (
                      <span
                        key={tag}
                        className={`rounded-md border px-1.5 py-0.5 text-[10px] font-bold ${TAG_STYLES[tag]}`}
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
                <p className="text-slate-200 leading-relaxed">
                  <span className="font-semibold text-slate-100">Points forts :</span> {abx.bestFor}
                </p>
                <p className="flex items-start gap-1.5 rounded-xl border border-amber-500/35 bg-amber-950/20 p-2 text-[11px] text-amber-100">
                  <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-300" />
                  <span>{abx.pitfalls}</span>
                </p>
              </article>
            ))}
          </div>
        </div>
      )}

      {tab === 'autres' && (
        <div className="space-y-2.5 text-xs">
          {OTHER_BACTERIA_CARDS.map((c) => (
            <article key={c.title} className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 space-y-1.5">
              <h3 className="text-sm font-bold text-teal-200">{c.title}</h3>
              <p className="text-slate-200 leading-relaxed">{c.summary}</p>
              <p className="rounded-xl border border-amber-500/35 bg-amber-950/20 p-2 text-[11px] text-amber-100">
                {c.pearl}
              </p>
            </article>
          ))}
        </div>
      )}

      {tab === 'antifongiques' && (
        <div className="space-y-2.5 text-xs">
          <div className="rounded-2xl border border-amber-500/45 bg-amber-950/25 p-3 text-[11px] text-amber-100">
            <span className="font-bold">Règle d’or clinique :</span> isoler du <em>Candida</em> dans les urines ou les sécrétions bronchiques = <span className="font-bold">colonisation</span> dans &gt; 90 % des cas (ne pas traiter sans preuve d’infection invasive ou terrain à haut risque !).
          </div>
          {ANTIFUNGAL_CARDS.map((c) => (
            <article key={c.title} className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 space-y-1.5">
              <h3 className="text-sm font-bold text-fuchsia-200">{c.title}</h3>
              <p className="text-[11px] font-semibold text-sky-300">{c.role}</p>
              <p className="text-slate-200 leading-relaxed">{c.pros}</p>
              <p className="rounded-xl border border-rose-500/35 bg-rose-950/20 p-2 text-[11px] text-rose-100">
                {c.pitfalls}
              </p>
            </article>
          ))}
        </div>
      )}

      {tab === 'antiviraux' && (
        <div className="space-y-2.5 text-xs">
          {ANTIVIRAL_CARDS.map((c) => (
            <article key={c.title} className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 space-y-1.5">
              <h3 className="text-sm font-bold text-sky-200">{c.title}</h3>
              <p className="text-[11px] font-semibold text-slate-300">{c.indication}</p>
              <p className="text-slate-200 leading-relaxed">{c.keyPoint}</p>
            </article>
          ))}
        </div>
      )}

      {tab === 'ams' && (
        <div className="space-y-3 text-xs">
          <section className="rounded-2xl border border-teal-500/40 bg-teal-950/20 p-4 space-y-1.5">
            <h3 className="text-sm font-bold text-teal-100">Durées courtes EBM (« Shorter is Better »)</h3>
            <ul className="list-disc space-y-1 pl-4 text-slate-200 leading-relaxed">
              <li><span className="font-semibold">Pneumonie communautaire (PAC) :</span> 3 jours si stabilité clinique (essai <em>PTC</em>, Lancet 2021) à 5 jours max.</li>
              <li><span className="font-semibold">Infection intra-abdominale avec contrôle du foyer :</span> 4 jours (essai <em>STOP-IT</em>, NEJM 2015).</li>
              <li><span className="font-semibold">Bactériémie à BGN :</span> 7 jours non inférieur à 14 jours (essai <em>BALANCE</em>, NEJM 2024).</li>
              <li><span className="font-semibold">Pyélonéphrite aiguë (non compliquée) :</span> 7 jours (C3G/FQ).</li>
              <li><span className="font-semibold">Réévaluation obligatoire à 48–72 h :</span> désescalade selon antibiogramme, relais PO, ou arrêt si diagnostic non confirmé.</li>
            </ul>
          </section>

          <section className="rounded-2xl border border-sky-500/40 bg-sky-950/20 p-4 space-y-1.5">
            <h3 className="text-sm font-bold text-sky-100">PK/PD en urgence & réanimation (BLING III)</h3>
            <ul className="list-disc space-y-1 pl-4 text-slate-200 leading-relaxed">
              <li><span className="font-semibold">Dose de charge PLEINE à H0</span> même en insuffisance rénale aiguë (le volume de distribution est augmenté dans le sepsis !).</li>
              <li><span className="font-semibold">Perfusions prolongées / continues de β-lactamines</span> (pip-tazo, méropénème, céfépime) en choc septique (essai <em>BLING III</em>, JAMA 2024).</li>
              <li><span className="font-semibold">Allergie pénicilline :</span> &gt; 90 % des « allergies » déclarées ne sont pas des allergies vraies → toujours documenter la réaction exacte (urticaire/anaphylaxie vs simple diarrhée).</li>
            </ul>
          </section>

          <section className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 space-y-1.5">
            <h3 className="text-sm font-bold text-slate-100">Place de la Procalcitonine (PCT)</h3>
            <p className="text-slate-200 leading-relaxed">
              Ne JAMAIS retenir une antibiothérapie chez un patient septique instable sur une PCT basse. Son meilleur rôle : aider à la <span className="font-semibold">désescalade / arrêt</span> lorsqu’elle chute (≥ 50–80 % du pic ou &lt; 0,25–0,5 ng/mL) en contexte clinique favorable.
            </p>
          </section>
        </div>
      )}

      <SourceFooter sources={ANTIMICROBIAL_SOURCES} lastVerifiedAt="2026-12-29" isDemoPhase0 />
    </div>
  );
}
