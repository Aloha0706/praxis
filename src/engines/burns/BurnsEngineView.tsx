import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  Droplet,
  Flame,
  RotateCcw,
  ShieldAlert,
} from 'lucide-react';
import type { EvidenceSource, PopulationMode } from '../../core/types/knowledge';
import type { PediatricAgeBandId } from '../../core/pediatrics/vitalNorms';
import { formatClinicalNumber } from '../../core/units/converter';
import {
  BURN_DEPTH_GUIDE,
  BURN_ZONES,
  LUND_BROWDER_AGE_OPTIONS,
  cycleCoverage,
  evaluateBurns,
  getZonePercentage,
  mapPediatricBandToBurnAge,
  type BurnZoneCoverage,
  type BurnZoneId,
  type LundBrowderAgeGroup,
} from './burnsEngine';
import { SEVERITY_STYLES } from '../../ui/labels';
import { SourceFooter } from '../../ui/components/SourceFooter';

interface BurnsEngineViewProps {
  populationMode: PopulationMode;
  pediatricBandId: PediatricAgeBandId;
  pediatricWeightKgRaw?: string;
  onNavigateBrick?: (id: string) => void;
}

const BURNS_SOURCES: EvidenceSource[] = [
  {
    title: 'The estimation of areas of burns',
    organizationOrJournal: 'Surgery, Gynecology & Obstetrics (Lund CC, Browder NC)',
    publicationYear: 1944,
    evidenceType: 'article-princeps',
  },
  {
    title: 'SFAR / SFB guidelines: Management of severe thermal burns in the acute phase',
    organizationOrJournal: 'Anaesthesia Critical Care & Pain Medicine (SFAR / SFB)',
    publicationYear: 2020,
    evidenceType: 'recommandation',
  },
  {
    title: 'Simplified estimates of the probability of death after burn injuries: extending and updating the Baux score',
    organizationOrJournal: 'Journal of Trauma (Osler T, Glance LG, Hosmer DW)',
    publicationYear: 2010,
    evidenceType: 'cohorte',
    pmidOrDoi: '20038856',
  },
];

interface SvgZoneShape {
  id: BurnZoneId;
  kind: 'rect' | 'ellipse';
  x?: number;
  y?: number;
  w?: number;
  h?: number;
  rx?: number;
  cx?: number;
  cy?: number;
  rxE?: number;
  ryE?: number;
  labelX: number;
  labelY: number;
  fontSize?: number;
  showLabel?: boolean;
}

function buildBodyShapes(view: 'anterior' | 'posterior', isChild: boolean): SvgZoneShape[] {
  const headRy = isChild ? 26 : 21;
  const headCy = isChild ? 30 : 27;
  const neckY = isChild ? 57 : 50;
  const trunkY = isChild ? 69 : 62;
  const trunkH = isChild ? 74 : 82;
  const legStartY = trunkY + trunkH + (view === 'anterior' ? 16 : 20);
  const thighH = isChild ? 52 : 56;
  const legY = legStartY + thighH + 3;
  const legH = isChild ? 50 : 54;
  const footY = legY + legH + 3;

  if (view === 'anterior') {
    return [
      { id: 'head_ant', kind: 'ellipse', cx: 80, cy: headCy, rxE: isChild ? 22 : 18, ryE: headRy, labelX: 80, labelY: headCy + 2, fontSize: 10 },
      { id: 'neck_ant', kind: 'rect', x: 67, y: neckY, w: 26, h: 10, rx: 4, labelX: 80, labelY: neckY + 7, fontSize: 7.5 },
      { id: 'trunk_ant', kind: 'rect', x: 52, y: trunkY, w: 56, h: trunkH, rx: 9, labelX: 80, labelY: trunkY + trunkH / 2 + 2, fontSize: 12 },
      { id: 'genitalia', kind: 'ellipse', cx: 80, cy: trunkY + trunkH + 8, rxE: 11, ryE: 7, labelX: 80, labelY: trunkY + trunkH + 10.5, fontSize: 7.5 },
      // Bras droit du patient = gauche du schéma
      { id: 'arm_r_ant', kind: 'rect', x: 28, y: trunkY + 2, w: 20, h: 36, rx: 7, labelX: 38, labelY: trunkY + 23, fontSize: 8.5 },
      { id: 'forearm_r_ant', kind: 'rect', x: 22, y: trunkY + 41, w: 18, h: 34, rx: 6, labelX: 31, labelY: trunkY + 61, fontSize: 8 },
      { id: 'hand_r_ant', kind: 'ellipse', cx: 28, cy: trunkY + 87, rxE: 10, ryE: 11, labelX: 28, labelY: trunkY + 90, fontSize: 7 },
      // Bras gauche du patient = droite du schéma
      { id: 'arm_l_ant', kind: 'rect', x: 112, y: trunkY + 2, w: 20, h: 36, rx: 7, labelX: 122, labelY: trunkY + 23, fontSize: 8.5 },
      { id: 'forearm_l_ant', kind: 'rect', x: 120, y: trunkY + 41, w: 18, h: 34, rx: 6, labelX: 129, labelY: trunkY + 61, fontSize: 8 },
      { id: 'hand_l_ant', kind: 'ellipse', cx: 132, cy: trunkY + 87, rxE: 10, ryE: 11, labelX: 132, labelY: trunkY + 90, fontSize: 7 },
      // Membres inférieurs
      { id: 'thigh_r_ant', kind: 'rect', x: 52, y: legStartY, w: 25, h: thighH, rx: 8, labelX: 64.5, labelY: legStartY + thighH / 2 + 2, fontSize: 8.5 },
      { id: 'thigh_l_ant', kind: 'rect', x: 83, y: legStartY, w: 25, h: thighH, rx: 8, labelX: 95.5, labelY: legStartY + thighH / 2 + 2, fontSize: 8.5 },
      { id: 'leg_r_ant', kind: 'rect', x: 54, y: legY, w: 22, h: legH, rx: 7, labelX: 65, labelY: legY + legH / 2 + 2, fontSize: 8.5 },
      { id: 'leg_l_ant', kind: 'rect', x: 84, y: legY, w: 22, h: legH, rx: 7, labelX: 95, labelY: legY + legH / 2 + 2, fontSize: 8.5 },
      { id: 'foot_r_ant', kind: 'ellipse', cx: 63, cy: footY + 9, rxE: 13, ryE: 8, labelX: 63, labelY: footY + 11.5, fontSize: 7 },
      { id: 'foot_l_ant', kind: 'ellipse', cx: 97, cy: footY + 9, rxE: 13, ryE: 8, labelX: 97, labelY: footY + 11.5, fontSize: 7 },
    ];
  }

  return [
    { id: 'head_post', kind: 'ellipse', cx: 80, cy: headCy, rxE: isChild ? 22 : 18, ryE: headRy, labelX: 80, labelY: headCy + 2, fontSize: 10 },
    { id: 'neck_post', kind: 'rect', x: 67, y: neckY, w: 26, h: 10, rx: 4, labelX: 80, labelY: neckY + 7, fontSize: 7.5 },
    { id: 'trunk_post', kind: 'rect', x: 52, y: trunkY, w: 56, h: trunkH, rx: 9, labelX: 80, labelY: trunkY + trunkH / 2 + 2, fontSize: 12 },
    // Fesses (post.)
    { id: 'buttock_l', kind: 'rect', x: 52, y: trunkY + trunkH + 2, w: 26, h: 16, rx: 6, labelX: 65, labelY: trunkY + trunkH + 12.5, fontSize: 7.5 },
    { id: 'buttock_r', kind: 'rect', x: 82, y: trunkY + trunkH + 2, w: 26, h: 16, rx: 6, labelX: 95, labelY: trunkY + trunkH + 12.5, fontSize: 7.5 },
    // Vue postérieure : gauche du patient à gauche du schéma
    { id: 'arm_l_post', kind: 'rect', x: 28, y: trunkY + 2, w: 20, h: 36, rx: 7, labelX: 38, labelY: trunkY + 23, fontSize: 8.5 },
    { id: 'forearm_l_post', kind: 'rect', x: 22, y: trunkY + 41, w: 18, h: 34, rx: 6, labelX: 31, labelY: trunkY + 61, fontSize: 8 },
    { id: 'hand_l_post', kind: 'ellipse', cx: 28, cy: trunkY + 87, rxE: 10, ryE: 11, labelX: 28, labelY: trunkY + 90, fontSize: 7 },
    { id: 'arm_r_post', kind: 'rect', x: 112, y: trunkY + 2, w: 20, h: 36, rx: 7, labelX: 122, labelY: trunkY + 23, fontSize: 8.5 },
    { id: 'forearm_r_post', kind: 'rect', x: 120, y: trunkY + 41, w: 18, h: 34, rx: 6, labelX: 129, labelY: trunkY + 61, fontSize: 8 },
    { id: 'hand_r_post', kind: 'ellipse', cx: 132, cy: trunkY + 87, rxE: 10, ryE: 11, labelX: 132, labelY: trunkY + 90, fontSize: 7 },
    // Membres inférieurs
    { id: 'thigh_l_post', kind: 'rect', x: 52, y: legStartY, w: 25, h: thighH, rx: 8, labelX: 64.5, labelY: legStartY + thighH / 2 + 2, fontSize: 8.5 },
    { id: 'thigh_r_post', kind: 'rect', x: 83, y: legStartY, w: 25, h: thighH, rx: 8, labelX: 95.5, labelY: legStartY + thighH / 2 + 2, fontSize: 8.5 },
    { id: 'leg_l_post', kind: 'rect', x: 54, y: legY, w: 22, h: legH, rx: 7, labelX: 65, labelY: legY + legH / 2 + 2, fontSize: 8.5 },
    { id: 'leg_r_post', kind: 'rect', x: 84, y: legY, w: 22, h: legH, rx: 7, labelX: 95, labelY: legY + legH / 2 + 2, fontSize: 8.5 },
    { id: 'foot_l_post', kind: 'ellipse', cx: 63, cy: footY + 9, rxE: 13, ryE: 8, labelX: 63, labelY: footY + 11.5, fontSize: 7 },
    { id: 'foot_r_post', kind: 'ellipse', cx: 97, cy: footY + 9, rxE: 13, ryE: 8, labelX: 97, labelY: footY + 11.5, fontSize: 7 },
  ];
}

function getZoneFillClasses(coverage: BurnZoneCoverage | undefined): string {
  if (coverage === 1) return 'fill-rose-500/80 stroke-rose-200';
  if (coverage === 0.5) return 'fill-amber-500/55 stroke-amber-300';
  return 'fill-slate-800/90 stroke-slate-600 hover:fill-slate-700';
}

export function BurnsEngineView({
  populationMode,
  pediatricBandId,
  pediatricWeightKgRaw = '',
}: BurnsEngineViewProps) {
  const syncedAge = mapPediatricBandToBurnAge(populationMode, pediatricBandId);
  const [ageGroup, setAgeGroup] = useState<LundBrowderAgeGroup>(syncedAge);
  const [coverages, setCoverages] = useState<Partial<Record<BurnZoneId, BurnZoneCoverage>>>({});
  const [weightKgRaw, setWeightKgRaw] = useState<string>(
    populationMode === 'pediatric' ? pediatricWeightKgRaw : '',
  );
  const [hoursSinceBurnRaw, setHoursSinceBurnRaw] = useState<string>('0');
  const [thirdDegreePctRaw, setThirdDegreePctRaw] = useState<string>('');
  const [patientAgeRaw, setPatientAgeRaw] = useState<string>('');
  const [inhalationInjury, setInhalationInjury] = useState<boolean>(false);
  const [showZoneList, setShowZoneList] = useState(false);
  const [showDepthGuide, setShowDepthGuide] = useState(true);

  useEffect(() => {
    setAgeGroup(mapPediatricBandToBurnAge(populationMode, pediatricBandId));
  }, [populationMode, pediatricBandId]);

  useEffect(() => {
    if (populationMode === 'pediatric' && pediatricWeightKgRaw.trim().length > 0) {
      setWeightKgRaw(pediatricWeightKgRaw);
    }
  }, [populationMode, pediatricWeightKgRaw]);

  const toggleZone = (id: BurnZoneId) => {
    setCoverages((prev) => ({
      ...prev,
      [id]: cycleCoverage(prev[id]),
    }));
  };

  const resetAll = () => {
    setCoverages({});
    setHoursSinceBurnRaw('0');
    setThirdDegreePctRaw('');
    setPatientAgeRaw('');
    setInhalationInjury(false);
  };

  const evaluation = useMemo(
    () =>
      evaluateBurns({
        ageGroup,
        coverages,
        weightKgRaw,
        hoursSinceBurnRaw,
        thirdDegreePctRaw,
        patientAgeRaw,
        inhalationInjury,
      }),
    [ageGroup, coverages, weightKgRaw, hoursSinceBurnRaw, thirdDegreePctRaw, patientAgeRaw, inhalationInjury],
  );

  const isChild = ageGroup === '0' || ageGroup === '1-4';
  const anteriorShapes = useMemo(() => buildBodyShapes('anterior', isChild), [isChild]);
  const posteriorShapes = useMemo(() => buildBodyShapes('posterior', isChild), [isChild]);

  const severityStyle = SEVERITY_STYLES[evaluation.severity];

  const renderSvgSilhouette = (view: 'anterior' | 'posterior', shapes: SvgZoneShape[]) => (
    <div className="flex flex-col items-center rounded-2xl border border-slate-800 bg-slate-950/70 p-2">
      <div className="mb-1 flex w-full items-center justify-between px-1">
        <span className="text-[11px] font-bold uppercase tracking-wide text-slate-300">
          {view === 'anterior' ? 'Face antérieure' : 'Face postérieure'}
        </span>
        <span className="text-[11px] font-bold text-rose-300 tabular-nums">
          {formatClinicalNumber(
            view === 'anterior' ? evaluation.anteriorPercent : evaluation.posteriorPercent,
            2,
          )}{' '}
          %
        </span>
      </div>

      <svg
        viewBox="0 0 160 305"
        className="w-full max-w-[180px] select-none touch-manipulation"
        role="img"
        aria-label={view === 'anterior' ? 'Silhouette antérieure brûlures' : 'Silhouette postérieure brûlures'}
      >
        {shapes.map((s) => {
          const cov = coverages[s.id] ?? 0;
          const pct = getZonePercentage(ageGroup, s.id);
          const displayLabel =
            cov === 0.5 ? '½' : cov === 1 ? `${formatClinicalNumber(pct, 2)}` : `${formatClinicalNumber(pct, 2)}`;
          const fillClasses = getZoneFillClasses(cov);

          return (
            <g
              key={s.id}
              onClick={() => toggleZone(s.id)}
              className="cursor-pointer transition-colors"
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  toggleZone(s.id);
                }
              }}
              aria-label={`${BURN_ZONES.find((z) => z.id === s.id)?.label ?? s.id} (${pct} %) : ${
                cov === 0 ? 'non brûlé' : cov === 0.5 ? 'moitié brûlée' : 'entièrement brûlé'
              }`}
            >
              {s.kind === 'ellipse' ? (
                <ellipse
                  cx={s.cx}
                  cy={s.cy}
                  rx={s.rxE}
                  ry={s.ryE}
                  strokeWidth={1.6}
                  className={fillClasses}
                />
              ) : (
                <rect
                  x={s.x}
                  y={s.y}
                  width={s.w}
                  height={s.h}
                  rx={s.rx ?? 6}
                  strokeWidth={1.6}
                  className={fillClasses}
                />
              )}
              {s.showLabel !== false && (
                <text
                  x={s.labelX}
                  y={s.labelY}
                  textAnchor="middle"
                  fontSize={s.fontSize ?? 8}
                  fontWeight={cov > 0 ? 800 : 600}
                  className="pointer-events-none fill-slate-100"
                >
                  {displayLabel}
                </text>
              )}
            </g>
          );
        })}
      </svg>
      <p className="mt-1 text-[10px] text-slate-500">
        {view === 'anterior' ? 'D (gauche) · G (droite)' : 'G (gauche) · D (droite)'}
      </p>
    </div>
  );

  return (
    <div className="space-y-4">
      {/* Bandeau de sécurité permanent */}
      <div className="flex items-start gap-2.5 rounded-2xl border border-amber-500/50 bg-amber-950/35 p-3 text-xs leading-relaxed text-amber-100">
        <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
        <div>
          <span className="font-bold">1er degré (érythème simple) : NE JAMAIS le compter dans la SCB !</span>{' '}
          Compter uniquement les 2e et 3e degrés. Repère rapide : la paume + doigts du patient ≈ 1 %.
        </div>
      </div>

      {/* Bandeau résultat sticky */}
      <div className="sticky top-0 z-10 -mx-1 rounded-2xl bg-[#090d16]/95 p-1 backdrop-blur">
        <div className={`rounded-2xl border p-4 ${severityStyle.border} ${severityStyle.bg}`}>
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="flex items-baseline gap-2">
                <span className={`text-3xl font-extrabold tabular-nums ${severityStyle.value}`}>
                  {formatClinicalNumber(evaluation.tbsaPercent, 2)} %
                </span>
                <span className="text-xs font-semibold text-slate-300">
                  SCB (Lund & Browder)
                </span>
              </div>
              <p className="mt-1 text-xs font-semibold text-slate-100">
                {evaluation.headline}
              </p>
              <p className="mt-0.5 text-[11px] text-slate-300 tabular-nums">
                Ant. {formatClinicalNumber(evaluation.anteriorPercent, 2)} % · Post.{' '}
                {formatClinicalNumber(evaluation.posteriorPercent, 2)} % ·{' '}
                {evaluation.affectedZones.length} zone(s)
              </p>
            </div>
            <button
              type="button"
              onClick={resetAll}
              className="inline-flex min-h-[36px] shrink-0 items-center gap-1 rounded-xl border border-slate-700/70 bg-slate-900/70 px-2.5 py-1.5 text-xs font-medium text-slate-300 active:scale-95"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              RAZ
            </button>
          </div>

          {evaluation.ctbFlags.length > 0 && (
            <ul className="mt-2.5 space-y-1 border-t border-slate-700/40 pt-2 text-[11px] font-medium text-rose-100">
              {evaluation.ctbFlags.map((flag, idx) => (
                <li key={idx} className="flex items-start gap-1.5">
                  <Flame className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-400" />
                  <span>{flag}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Sélecteur de tranche d'âge Lund & Browder */}
      <section className="space-y-1.5">
        <div className="flex items-center justify-between text-[11px]">
          <span className="font-semibold uppercase tracking-wide text-slate-400">
            Tranche d’âge (Lund & Browder)
          </span>
          <span
            className={`rounded-full px-2 py-0.5 font-bold ${
              ageGroup === 'adult'
                ? 'bg-sky-500/15 text-sky-300'
                : 'bg-fuchsia-500/20 text-fuchsia-200'
            }`}
          >
            {ageGroup === 'adult' ? 'Adulte' : 'Pédiatrie'}
          </span>
        </div>
        <div className="grid grid-cols-6 gap-1 rounded-2xl border border-slate-800 bg-slate-900/90 p-1">
          {LUND_BROWDER_AGE_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setAgeGroup(opt.id)}
              className={`min-h-[38px] rounded-xl px-1 py-1 text-[11px] font-bold transition-colors ${
                ageGroup === opt.id
                  ? ageGroup === 'adult'
                    ? 'bg-sky-500/25 text-sky-100 ring-1 ring-sky-400/60'
                    : 'bg-fuchsia-500/25 text-fuchsia-100 ring-1 ring-fuchsia-400/60'
                  : 'text-slate-400'
              }`}
            >
              {opt.shortLabel}
            </button>
          ))}
        </div>
      </section>

      {/* Légende tactile */}
      <div className="flex flex-wrap items-center justify-center gap-3 text-[11px] text-slate-300">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3 w-3 rounded border border-slate-500 bg-slate-800" />0 %
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3 w-3 rounded border border-amber-300 bg-amber-500/60" />1 tap = ½ zone
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3 w-3 rounded border border-rose-200 bg-rose-500/80" />2 taps = zone entière
        </span>
        <span className="text-slate-500">3 taps = effacer</span>
      </div>

      {/* Silhouettes SVG côte à côte */}
      <div className="grid grid-cols-2 gap-2.5">
        {renderSvgSilhouette('anterior', anteriorShapes)}
        {renderSvgSilhouette('posterior', posteriorShapes)}
      </div>

      {/* Liste précise des zones (optionnelle / repliable pour ajuster mains/pieds/périnée) */}
      <section className="rounded-2xl border border-slate-800 bg-slate-900/60 p-3.5">
        <button
          type="button"
          onClick={() => setShowZoneList((v) => !v)}
          className="flex w-full items-center justify-between text-xs font-bold uppercase tracking-wide text-slate-300"
        >
          <span>Ajustement précis par liste ({BURN_ZONES.length} zones)</span>
          {showZoneList ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
        </button>

        {showZoneList && (
          <div className="mt-3 grid grid-cols-2 gap-1.5 border-t border-slate-800 pt-3">
            {BURN_ZONES.map((z) => {
              const cov = coverages[z.id] ?? 0;
              const pct = getZonePercentage(ageGroup, z.id);
              return (
                <button
                  key={z.id}
                  type="button"
                  onClick={() => toggleZone(z.id)}
                  className={`flex min-h-[38px] items-center justify-between rounded-xl border px-2.5 py-1.5 text-left text-[11px] font-medium transition-colors ${
                    cov === 1
                      ? 'border-rose-400/70 bg-rose-500/20 text-rose-100'
                      : cov === 0.5
                        ? 'border-amber-400/70 bg-amber-500/15 text-amber-100'
                        : 'border-slate-800 bg-slate-950/60 text-slate-300'
                  }`}
                >
                  <span className="truncate pr-1">
                    {z.shortLabel}
                    {z.criticalLocation ? ' *' : ''}
                  </span>
                  <span className="shrink-0 font-bold tabular-nums">
                    {cov === 0.5 ? '½×' : cov === 1 ? '1×' : ''}
                    {formatClinicalNumber(pct, 2)}%
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* Remplissage cristalloïde (Parkland / SFAR-ABA) */}
      <section className="space-y-3 rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
        <div className="flex items-center gap-2">
          <Droplet className="h-4 w-4 text-sky-400" />
          <h3 className="text-sm font-bold text-slate-100">
            Remplissage cristalloïde — Formule de Parkland (Ringer Lactate)
          </h3>
        </div>
        <p className="text-[11px] leading-relaxed text-slate-400">
          Les 8 premières heures se comptent à partir de <strong>l’heure de la brûlure</strong>{' '}
          (pas de l’arrivée aux urgences !). Saisie éphémère, jamais enregistrée.
        </p>

        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label className="text-[11px] font-semibold text-slate-400">Poids estimé (kg)</label>
            <input
              type="text"
              inputMode="decimal"
              placeholder={ageGroup === 'adult' ? 'ex. 70' : 'ex. 15'}
              value={weightKgRaw}
              onChange={(e) => setWeightKgRaw(e.target.value)}
              className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-700 bg-slate-950 px-3 text-sm font-bold text-slate-100 tabular-nums focus:border-sky-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="text-[11px] font-semibold text-slate-400">Délai depuis brûlure (h)</label>
            <input
              type="text"
              inputMode="decimal"
              placeholder="0"
              value={hoursSinceBurnRaw}
              onChange={(e) => setHoursSinceBurnRaw(e.target.value)}
              className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-700 bg-slate-950 px-3 text-sm font-bold text-slate-100 tabular-nums focus:border-sky-500 focus:outline-none"
            />
          </div>
        </div>

        {evaluation.parkland?.status === 'invalid' && (
          <div className="flex items-center gap-2 rounded-xl border border-rose-500/50 bg-rose-950/35 p-2.5 text-xs text-rose-100">
            <AlertTriangle className="h-4 w-4 shrink-0 text-rose-400" />
            <span>{evaluation.parkland.reason}</span>
          </div>
        )}

        {evaluation.parkland?.status === 'ok' && (
          <div className="space-y-2 rounded-xl border border-sky-500/35 bg-sky-950/20 p-3">
            {!evaluation.parkland.indicationMet && (
              <p className="text-[11px] font-semibold text-amber-300">
                SCB inférieure au seuil usuel de remplissage formel ({ageGroup === 'adult' ? '≥ 15–20 %' : '≥ 10 %'}) — estimation fournie à titre indicatif.
              </p>
            )}
            <div className="grid grid-cols-2 gap-2">
              <div className="rounded-xl bg-slate-950/70 p-2.5">
                <p className="text-[10px] text-slate-400">Total 24 h (4 mL/kg/%SCB)</p>
                <p className="text-base font-extrabold text-sky-300 tabular-nums">
                  {evaluation.parkland.total24hMl?.toLocaleString('fr-FR')} mL
                </p>
                <p className="text-[10px] text-slate-500 tabular-nums">
                  Fourchette basse (2 mL) : {evaluation.parkland.abaLow24hMl?.toLocaleString('fr-FR')} mL
                </p>
              </div>
              <div className="rounded-xl bg-slate-950/70 p-2.5">
                <p className="text-[10px] text-slate-400">
                  1re moitié ({formatClinicalNumber(evaluation.parkland.remainingFirst8hHours ?? 8, 1)} h rest.)
                </p>
                <p className="text-base font-extrabold text-rose-300 tabular-nums">
                  {evaluation.parkland.first8hRateMlH?.toLocaleString('fr-FR')} mL/h
                </p>
                <p className="text-[10px] text-slate-500 tabular-nums">
                  Volume : {evaluation.parkland.first8hMl?.toLocaleString('fr-FR')} mL
                </p>
              </div>
            </div>
            <div className="flex items-center justify-between rounded-xl bg-slate-950/60 px-3 py-2 text-xs text-slate-200 tabular-nums">
              <span>16 h suivantes ({evaluation.parkland.next16hMl?.toLocaleString('fr-FR')} mL)</span>
              <span className="font-bold text-slate-100">
                {evaluation.parkland.next16hRateMlH?.toLocaleString('fr-FR')} mL/h
              </span>
            </div>
            <p className="text-[11px] leading-relaxed text-slate-300">
              Cible de titration : diurèse horaire <strong>0,5 mL/kg/h chez l’adulte</strong>{' '}
              (<strong>1 mL/kg/h chez l’enfant</strong>). Ne pas sur-remplir (risque d’œdème /
              syndrome du compartiment). Chez le petit enfant, ajouter apports glucosés de base.
            </p>
          </div>
        )}
      </section>

      {/* Guide de profondeur */}
      <section className="space-y-3 rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
        <div className="flex items-center gap-2">
          <Flame className="h-4 w-4 text-rose-400" />
          <h3 className="text-sm font-bold text-slate-100">
            Scores de gravité : UBS (2e + 3e degré) & Baux révisé
          </h3>
        </div>
        <p className="text-[11px] text-slate-400">
          <strong>UBS</strong> = %SCB totale + 3 × %3e degré (grave si ≥ 60).{' '}
          <strong>rBaux</strong> (Osler 2010) = Âge + %SCB + 17 si inhalation de fumées.
        </p>

        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label className="text-[11px] font-semibold text-slate-400">Part en 3e degré (%)</label>
            <input
              type="text"
              inputMode="decimal"
              placeholder="0 (optionnel)"
              value={thirdDegreePctRaw}
              onChange={(e) => setThirdDegreePctRaw(e.target.value)}
              className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-700 bg-slate-950 px-3 text-sm font-bold text-slate-100 tabular-nums focus:border-rose-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="text-[11px] font-semibold text-slate-400">Âge du patient (ans)</label>
            <input
              type="text"
              inputMode="decimal"
              placeholder="ex. 45"
              value={patientAgeRaw}
              onChange={(e) => setPatientAgeRaw(e.target.value)}
              className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-700 bg-slate-950 px-3 text-sm font-bold text-slate-100 tabular-nums focus:border-rose-500 focus:outline-none"
            />
          </div>
        </div>

        <button
          type="button"
          onClick={() => setInhalationInjury((v) => !v)}
          className={`flex min-h-[42px] w-full items-center justify-between rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
            inhalationInjury
              ? 'border-rose-400 bg-rose-500/20 text-rose-100'
              : 'border-slate-700 bg-slate-950/60 text-slate-300'
          }`}
        >
          <span>Lésion d’inhalation de fumées (+17 rBaux)</span>
          <span
            className={`flex h-5 w-9 items-center rounded-full p-0.5 transition-colors ${
              inhalationInjury ? 'bg-rose-500' : 'bg-slate-700'
            }`}
          >
            <span
              className={`h-4 w-4 rounded-full bg-white shadow transition-transform ${
                inhalationInjury ? 'translate-x-4' : 'translate-x-0'
              }`}
            />
          </span>
        </button>

        {evaluation.ubs?.status === 'invalid' && (
          <p className="rounded-xl border border-rose-500/50 bg-rose-950/35 p-2.5 text-xs text-rose-100">
            {evaluation.ubs.reason}
          </p>
        )}
        {evaluation.revisedBaux?.status === 'invalid' && (
          <p className="rounded-xl border border-rose-500/50 bg-rose-950/35 p-2.5 text-xs text-rose-100">
            {evaluation.revisedBaux.reason}
          </p>
        )}

        {(evaluation.ubs?.status === 'ok' || evaluation.revisedBaux?.status === 'ok') && (
          <div className="grid grid-cols-2 gap-2">
            {evaluation.ubs?.status === 'ok' && (
              <div
                className={`rounded-xl border p-2.5 ${SEVERITY_STYLES[evaluation.ubs.severity ?? 'info'].border} ${SEVERITY_STYLES[evaluation.ubs.severity ?? 'info'].bg}`}
              >
                <p className="text-[10px] font-semibold uppercase text-slate-300">Score UBS</p>
                <p className={`text-xl font-extrabold tabular-nums ${SEVERITY_STYLES[evaluation.ubs.severity ?? 'info'].value}`}>
                  {formatClinicalNumber(evaluation.ubs.ubs ?? 0, 1)}
                </p>
                <p className="mt-0.5 text-[10px] leading-snug text-slate-200">
                  {evaluation.ubs.label}
                </p>
              </div>
            )}
            {evaluation.revisedBaux?.status === 'ok' && (
              <div
                className={`rounded-xl border p-2.5 ${SEVERITY_STYLES[evaluation.revisedBaux.severity ?? 'info'].border} ${SEVERITY_STYLES[evaluation.revisedBaux.severity ?? 'info'].bg}`}
              >
                <p className="text-[10px] font-semibold uppercase text-slate-300">Baux révisé (rBaux)</p>
                <p className={`text-xl font-extrabold tabular-nums ${SEVERITY_STYLES[evaluation.revisedBaux.severity ?? 'info'].value}`}>
                  {formatClinicalNumber(evaluation.revisedBaux.score ?? 0, 1)}
                </p>
                <p className="mt-0.5 text-[10px] leading-snug text-slate-200">
                  {evaluation.revisedBaux.label}
                </p>
              </div>
            )}
          </div>
        )}
      </section>

      {/* Guide de profondeur */}
      <section className="rounded-2xl border border-slate-800 bg-slate-900/60 p-3.5">
        <button
          type="button"
          onClick={() => setShowDepthGuide((v) => !v)}
          className="flex w-full items-center justify-between text-xs font-bold uppercase tracking-wide text-slate-300"
        >
          <span>Caractériser la profondeur (1er → 3e degré)</span>
          {showDepthGuide ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
        </button>

        {showDepthGuide && (
          <div className="mt-3 space-y-2 border-t border-slate-800 pt-3">
            {BURN_DEPTH_GUIDE.map((d) => (
              <div
                key={d.id}
                className={`rounded-xl border p-3 text-xs ${
                  d.countInTbsa
                    ? 'border-slate-800 bg-slate-950/60'
                    : 'border-amber-500/40 bg-amber-950/20'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-bold text-slate-100">{d.title}</span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      d.countInTbsa
                        ? 'bg-rose-500/20 text-rose-200'
                        : 'bg-amber-500/25 text-amber-200'
                    }`}
                  >
                    {d.countInTbsa ? 'Compté dans la SCB' : 'NON compté dans la SCB'}
                  </span>
                </div>
                <p className="mt-1 text-slate-300">
                  <strong>Aspect :</strong> {d.aspect}
                </p>
                <p className="text-slate-300">
                  <strong>Douleur :</strong> {d.pain} · <strong>Phlyctènes :</strong> {d.blisters}
                </p>
                <p className="text-slate-400">
                  <strong>Vitropression :</strong> {d.blanching} · <strong>Évolution :</strong> {d.healing}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>

      <SourceFooter
        sources={BURNS_SOURCES}
        lastVerifiedAt="2026-12-28"
        isDemoPhase0
      />
    </div>
  );
}
