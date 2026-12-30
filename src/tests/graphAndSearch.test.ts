import { describe, expect, it } from 'vitest';
import {
  ALL_BRICKS,
  ALL_SHEETS,
  BIO_PARAMS_BY_ID,
  BIO_PROFILES,
  BIO_RATIOS,
  BRICKS_BY_ID,
  CALCULATORS_BY_ID,
  KNOWLEDGE_LINKS,
  getRelatedForBrick,
} from '../content/registry';
import { isRelevantForPopulation, searchBricks } from '../core/registry/search';
import { ECG_PATTERNS } from '../content/ecg/ecgContent';
import { IMAGING_GUIDES, SHEET_TO_IMAGING_IDS } from '../engines/imaging/imagingData';
import type { ZoomNode } from '../core/types/knowledge';

describe('Registre unifié, graphe multidirectionnel & recherche', () => {
  it('vérifie l’intégrité complète du graphe (zéro lien cassé)', () => {
    for (const link of KNOWLEDGE_LINKS) {
      expect(BRICKS_BY_ID.has(link.fromId), `fromId manquant: ${link.fromId}`).toBe(true);
      expect(BRICKS_BY_ID.has(link.toId), `toId manquant: ${link.toId}`).toBe(true);
      expect(link.why.trim().length).toBeGreaterThan(5);
    }

    for (const ratio of BIO_RATIOS) {
      for (const pid of ratio.requiredParamIds) {
        expect(BIO_PARAMS_BY_ID.has(pid), `param ratio manquant: ${pid}`).toBe(true);
      }
    }

    for (const profile of BIO_PROFILES) {
      for (const exp of profile.expectedParams) {
        expect(BIO_PARAMS_BY_ID.has(exp.paramId), `param profil manquant: ${exp.paramId}`).toBe(true);
      }
    }

    const checkNodes = (nodes: ZoomNode[]) => {
      for (const n of nodes) {
        if (n.linkToId) {
          expect(BRICKS_BY_ID.has(n.linkToId), `linkToId cassé: ${n.linkToId}`).toBe(true);
        }
        if (n.invokeToolIds) {
          for (const tid of n.invokeToolIds) {
            expect(CALCULATORS_BY_ID.has(tid), `invokeToolId cassé: ${tid}`).toBe(true);
          }
        }
        if (n.children) {
          checkNodes(n.children);
        }
      }
    };

    for (const sheet of ALL_SHEETS) {
      for (const tid of sheet.quickToolIds ?? []) {
        expect(CALCULATORS_BY_ID.has(tid), `quickToolId cassé: ${tid}`).toBe(true);
      }
      for (const block of sheet.blocks) {
        if (block.nodes) {
          checkNodes(block.nodes);
        }
      }
    }
  });

  it('résout chaque lien dans les deux sens à partir d’une déclaration unique', () => {
    const fromEp = getRelatedForBrick('sheet-ep');
    const fromWells = getRelatedForBrick('calc-wells-pe');

    expect(fromEp.some((r) => r.brick.id === 'calc-wells-pe')).toBe(true);
    expect(fromWells.some((r) => r.brick.id === 'sheet-ep')).toBe(true);
  });

  it('trouve par abréviation ("ep", "p/f") et sans accent ("abces", "hemolyse")', () => {
    const epHits = searchBricks(ALL_BRICKS, 'ep', 'adult').map((h) => h.brick.id);
    expect(epHits).toContain('calc-wells-pe');
    expect(epHits).toContain('sheet-ep');
    expect(epHits).toContain('bio-ddimer');

    const abcesHits = searchBricks(ALL_BRICKS, 'abces', 'adult').map((h) => h.brick.id);
    expect(abcesHits).toContain('sheet-geste-abces');

    const pfHits = searchBricks(ALL_BRICKS, 'p/f', 'adult').map((h) => h.brick.id);
    expect(pfHits).toContain('calc-pf-ratio');
  });

  it('filtre proprement selon le mode Adulte vs Pédiatrie', () => {
    const adultHits = searchBricks(ALL_BRICKS, 'ep', 'adult').map((h) => h.brick.id);
    const pedHits = searchBricks(ALL_BRICKS, 'ep', 'pediatric').map((h) => h.brick.id);

    expect(adultHits).toContain('calc-wells-pe');
    expect(pedHits).not.toContain('calc-wells-pe');
  });

  it('garantit que chaque brique porte au moins une source datée et une date de vérification', () => {
    for (const brick of ALL_BRICKS) {
      expect(brick.sources.length, `Source manquante sur ${brick.id}`).toBeGreaterThan(0);
      for (const s of brick.sources) {
        expect(s.publicationYear).toBeGreaterThan(1930);
        expect(s.publicationYear).toBeLessThanOrEqual(2030);
      }
      expect(brick.lastVerifiedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });

  it('intègre les 16 fiches de sémiologie fractales et respecte le filtre Pédiatrie / recherche', () => {
    const semioSheets = ALL_SHEETS.filter((s) => s.type === 'semiologie');
    expect(semioSheets).toHaveLength(16);

    const marbruresHits = searchBricks(ALL_BRICKS, 'marbrures', 'adult').map((h) => h.brick.id);
    expect(marbruresHits).toContain('semio-cardio');
    expect(marbruresHits).toContain('semio-infectio');

    const hooverHits = searchBricks(ALL_BRICKS, 'hoover', 'adult').map((h) => h.brick.id);
    expect(hooverHits).toContain('semio-respiratoire');

    const axeHits = searchBricks(ALL_BRICKS, 'avf', 'adult').map((h) => h.brick.id);
    expect(axeHits).toContain('calc-ecg-axis');

    const pedAdultHits = searchBricks(ALL_BRICKS, 'invagination', 'adult').map((h) => h.brick.id);
    const pedModeHits = searchBricks(ALL_BRICKS, 'invagination', 'pediatric').map((h) => h.brick.id);
    expect(pedAdultHits).not.toContain('semio-pediatrie');
    expect(pedModeHits).toContain('semio-pediatrie');

    // Nouveaux outils & interpréteurs ABG/VBG, Brûlures, YEARS, CCHR, Glasgow-Liège, Ionogramme urinaire
    expect(searchBricks(ALL_BRICKS, 'gds', 'adult').map((h) => h.brick.id)).toContain('interp-abg');
    expect(searchBricks(ALL_BRICKS, 'abg', 'adult').map((h) => h.brick.id)).toContain('interp-abg');
    expect(searchBricks(ALL_BRICKS, 'vbg', 'adult').map((h) => h.brick.id)).toContain('interp-abg');
    expect(searchBricks(ALL_BRICKS, 'winters', 'adult').map((h) => h.brick.id)).toContain('interp-abg');
    expect(searchBricks(ALL_BRICKS, 'gold', 'adult').map((h) => h.brick.id)).toContain('calc-spirometry-gold');
    expect(searchBricks(ALL_BRICKS, 'mcisaac', 'adult').map((h) => h.brick.id)).toContain('calc-mcisaac');
    expect(searchBricks(ALL_BRICKS, 'geneve', 'adult').map((h) => h.brick.id)).toContain('calc-geneva-simplified');
    expect(searchBricks(ALL_BRICKS, 'years', 'adult').map((h) => h.brick.id)).toContain('calc-years-pe');
    expect(searchBricks(ALL_BRICKS, 'canadian', 'adult').map((h) => h.brick.id)).toContain('calc-cchr');
    expect(searchBricks(ALL_BRICKS, 'brulure', 'adult').map((h) => h.brick.id)).toContain('interp-burns');
    expect(searchBricks(ALL_BRICKS, 'liege', 'adult').map((h) => h.brick.id)).toContain('calc-gcs');
    expect(searchBricks(ALL_BRICKS, 'ionogramme urinaire', 'adult').map((h) => h.brick.id)).toContain('profile-ira-urinaire');
    expect(searchBricks(ALL_BRICKS, 'tvc', 'adult').map((h) => h.brick.id)).toContain('bio-ddimer');

    // Nouveaux scores, protocoles, pense-bêtes & inflammation
    expect(searchBricks(ALL_BRICKS, 'wfns', 'adult').map((h) => h.brick.id)).toContain('calc-wfns');
    expect(searchBricks(ALL_BRICKS, 'pecarn', 'pediatric').map((h) => h.brick.id)).toContain('calc-pecarn-head');
    expect(searchBricks(ALL_BRICKS, 'basdai', 'adult').map((h) => h.brick.id)).toContain('calc-basdai');
    expect(searchBricks(ALL_BRICKS, 'hbpm', 'adult').map((h) => h.brick.id)).toContain('calc-hbpm');
    expect(searchBricks(ALL_BRICKS, 'hbpm', 'adult').map((h) => h.brick.id)).toContain('proto-hbpm');
    expect(searchBricks(ALL_BRICKS, 'ubs', 'adult').map((h) => h.brick.id)).toContain('interp-burns');
    expect(searchBricks(ALL_BRICKS, 'baux', 'adult').map((h) => h.brick.id)).toContain('interp-burns');
    expect(searchBricks(ALL_BRICKS, 'cmi', 'adult').map((h) => h.brick.id)).toContain('proto-cmi');
    expect(searchBricks(ALL_BRICKS, 'caustique', 'adult').map((h) => h.brick.id)).toContain('proto-caustiques');
    expect(searchBricks(ALL_BRICKS, 'contention', 'adult').map((h) => h.brick.id)).toContain('proto-contention');
    expect(searchBricks(ALL_BRICKS, 'thrombolyse', 'adult').map((h) => h.brick.id)).toContain('proto-ci-thrombolyse-avc');
    expect(searchBricks(ALL_BRICKS, 'insuline', 'adult').map((h) => h.brick.id)).toContain('proto-insuline');
    expect(searchBricks(ALL_BRICKS, 'suture', 'adult').map((h) => h.brick.id)).toContain('sheet-geste-suture');
    expect(searchBricks(ALL_BRICKS, 'vs', 'adult').map((h) => h.brick.id)).toContain('bio-vs');
    expect(searchBricks(ALL_BRICKS, 'pct', 'adult').map((h) => h.brick.id)).toContain('bio-pct');
    expect(searchBricks(ALL_BRICKS, 'crp', 'adult').map((h) => h.brick.id)).toContain('bio-crp');

    // Compléments charbon, Cockcroft, 4T, Cushman, NIHSS, Fisher modifié
    expect(searchBricks(ALL_BRICKS, 'charbon', 'adult').map((h) => h.brick.id)).toContain('proto-caustiques');
    expect(searchBricks(ALL_BRICKS, 'cockcroft', 'adult').map((h) => h.brick.id)).toContain('calc-cockcroft');
    expect(searchBricks(ALL_BRICKS, '4t', 'adult').map((h) => h.brick.id)).toContain('calc-4t-hit');
    expect(searchBricks(ALL_BRICKS, 'tih', 'adult').map((h) => h.brick.id)).toContain('calc-4t-hit');
    expect(searchBricks(ALL_BRICKS, 'cushman', 'adult').map((h) => h.brick.id)).toContain('calc-cushman');
    expect(searchBricks(ALL_BRICKS, 'nihss', 'adult').map((h) => h.brick.id)).toContain('calc-nihss');
    expect(searchBricks(ALL_BRICKS, 'fisher', 'adult').map((h) => h.brick.id)).toContain('calc-modified-fisher');

    // Lot 1 (Bio élargie, HNF, Déficit en eau, SOFA) & Lot 2 (Transfusion)
    expect(searchBricks(ALL_BRICKS, 'transfusion', 'adult').map((h) => h.brick.id)).toContain('interp-transfusion');
    expect(searchBricks(ALL_BRICKS, 'beth-vincent', 'adult').map((h) => h.brick.id)).toContain('interp-transfusion');
    expect(searchBricks(ALL_BRICKS, 'trali', 'adult').map((h) => h.brick.id)).toContain('interp-transfusion');
    expect(searchBricks(ALL_BRICKS, 'sofa', 'adult').map((h) => h.brick.id)).toContain('calc-sofa');
    expect(searchBricks(ALL_BRICKS, 'hnf', 'adult').map((h) => h.brick.id)).toContain('proto-hnf');
    expect(searchBricks(ALL_BRICKS, 'protamine', 'adult').map((h) => h.brick.id)).toContain('proto-hnf');
    expect(searchBricks(ALL_BRICKS, 'deficit en eau', 'adult').map((h) => h.brick.id)).toContain('calc-free-water-deficit');
    expect(searchBricks(ALL_BRICKS, 'tsh', 'adult').map((h) => h.brick.id)).toContain('bio-tsh');
    expect(searchBricks(ALL_BRICKS, 'troponine', 'adult').map((h) => h.brick.id)).toContain('bio-troponin');
    expect(searchBricks(ALL_BRICKS, 'ntprobnp', 'adult').map((h) => h.brick.id)).toContain('bio-ntprobnp');
    expect(searchBricks(ALL_BRICKS, 'acide urique', 'adult').map((h) => h.brick.id)).toContain('bio-uric-acid');
    expect(searchBricks(ALL_BRICKS, 'pal', 'adult').map((h) => h.brick.id)).toContain('bio-pal');
    expect(searchBricks(ALL_BRICKS, 'phosphate', 'adult').map((h) => h.brick.id)).toContain('bio-phosphate');

    // Calculateur HNF, PLASMIC, Vaccins 2025/26 & 1re fiche profonde esprit IBCC (Post-ACR)
    expect(searchBricks(ALL_BRICKS, 'hnf', 'adult').map((h) => h.brick.id)).toContain('calc-hnf');
    expect(searchBricks(ALL_BRICKS, 'plasmic', 'adult').map((h) => h.brick.id)).toContain('calc-plasmic');
    expect(searchBricks(ALL_BRICKS, 'vaccin', 'adult').map((h) => h.brick.id)).toContain('interp-vaccines');
    expect(searchBricks(ALL_BRICKS, 'bexsero', 'pediatric').map((h) => h.brick.id)).toContain('interp-vaccines');
    expect(searchBricks(ALL_BRICKS, 'rosc', 'adult').map((h) => h.brick.id)).toContain('sheet-post-arrest');
    expect(searchBricks(ALL_BRICKS, 'arret cardiaque', 'adult').map((h) => h.brick.id)).toContain('sheet-post-arrest');
    expect(searchBricks(ALL_BRICKS, 'ttm2', 'adult').map((h) => h.brick.id)).toContain('sheet-post-arrest');
    expect(searchBricks(ALL_BRICKS, 'ibcc', 'adult').map((h) => h.brick.id)).toContain('sheet-post-arrest');

    // 3 nouvelles fiches profondes esprit IBCC (Cardio-obstétrique, Douleur thoracique, Urgence hypertensive)
    expect(searchBricks(ALL_BRICKS, 'grossesse', 'adult').map((h) => h.brick.id)).toContain('sheet-cardio-obstetrics');
    expect(searchBricks(ALL_BRICKS, 'preeclampsie', 'adult').map((h) => h.brick.id)).toContain('sheet-cardio-obstetrics');
    expect(searchBricks(ALL_BRICKS, 'perimortem', 'adult').map((h) => h.brick.id)).toContain('sheet-cardio-obstetrics');
    expect(searchBricks(ALL_BRICKS, 'douleur thoracique', 'adult').map((h) => h.brick.id)).toContain('sheet-chest-pain');
    expect(searchBricks(ALL_BRICKS, 'omi', 'adult').map((h) => h.brick.id)).toContain('sheet-chest-pain');
    expect(searchBricks(ALL_BRICKS, 'dissection', 'adult').map((h) => h.brick.id)).toContain('sheet-chest-pain');
    expect(searchBricks(ALL_BRICKS, 'urgence hypertensive', 'adult').map((h) => h.brick.id)).toContain('sheet-hypertensive-emergency');
    expect(searchBricks(ALL_BRICKS, 'scape', 'adult').map((h) => h.brick.id)).toContain('sheet-hypertensive-emergency');
    expect(searchBricks(ALL_BRICKS, 'nicardipine', 'adult').map((h) => h.brick.id)).toContain('sheet-hypertensive-emergency');

    // 3 nouvelles fiches IBCC (Pré-op cardiaque, Post-op chir cardiaque / CALS, Syncope)
    expect(searchBricks(ALL_BRICKS, 'preop', 'adult').map((h) => h.brick.id)).toContain('sheet-preop-risk');
    expect(searchBricks(ALL_BRICKS, 'rcri', 'adult').map((h) => h.brick.id)).toContain('sheet-preop-risk');
    expect(searchBricks(ALL_BRICKS, 'isglt2', 'adult').map((h) => h.brick.id)).toContain('sheet-preop-risk');
    expect(searchBricks(ALL_BRICKS, 'cals', 'adult').map((h) => h.brick.id)).toContain('sheet-postop-cardiac');
    expect(searchBricks(ALL_BRICKS, 'resternotomie', 'adult').map((h) => h.brick.id)).toContain('sheet-postop-cardiac');
    expect(searchBricks(ALL_BRICKS, 'vasoplegie', 'adult').map((h) => h.brick.id)).toContain('sheet-postop-cardiac');
    expect(searchBricks(ALL_BRICKS, 'syncope', 'adult').map((h) => h.brick.id)).toContain('sheet-syncope');
    expect(searchBricks(ALL_BRICKS, 'brugada', 'adult').map((h) => h.brick.id)).toContain('sheet-syncope');
    expect(searchBricks(ALL_BRICKS, 'orthostatique', 'adult').map((h) => h.brick.id)).toContain('sheet-syncope');

    // 3 nouvelles fiches IBCC (Antiarythmiques, Diurèse & Déresuscitation, État de choc)
    expect(searchBricks(ALL_BRICKS, 'amiodarone', 'adult').map((h) => h.brick.id)).toContain('sheet-antiarrhythmics');
    expect(searchBricks(ALL_BRICKS, 'lidocaine', 'adult').map((h) => h.brick.id)).toContain('sheet-antiarrhythmics');
    expect(searchBricks(ALL_BRICKS, 'orage rythmique', 'adult').map((h) => h.brick.id)).toContain('sheet-antiarrhythmics');
    expect(searchBricks(ALL_BRICKS, 'furosemide', 'adult').map((h) => h.brick.id)).toContain('sheet-diuresis');
    expect(searchBricks(ALL_BRICKS, 'advor', 'adult').map((h) => h.brick.id)).toContain('sheet-diuresis');
    expect(searchBricks(ALL_BRICKS, 'deresuscitation', 'adult').map((h) => h.brick.id)).toContain('sheet-diuresis');
    expect(searchBricks(ALL_BRICKS, 'etat de choc', 'adult').map((h) => h.brick.id)).toContain('sheet-shock');
    expect(searchBricks(ALL_BRICKS, 'vasoplegie', 'adult').map((h) => h.brick.id)).toContain('sheet-shock');
    expect(searchBricks(ALL_BRICKS, 'andromeda', 'adult').map((h) => h.brick.id)).toContain('sheet-shock');

    // AOD, Antidiabétiques rénaux & Troponine ESC 2023
    expect(searchBricks(ALL_BRICKS, 'aod', 'adult').map((h) => h.brick.id)).toContain('calc-aod');
    expect(searchBricks(ALL_BRICKS, 'aod', 'adult').map((h) => h.brick.id)).toContain('proto-aod');
    expect(searchBricks(ALL_BRICKS, 'apixaban', 'adult').map((h) => h.brick.id)).toContain('calc-aod');
    expect(searchBricks(ALL_BRICKS, 'metformine', 'adult').map((h) => h.brick.id)).toContain('calc-antidiabetics-renal');
    expect(searchBricks(ALL_BRICKS, 'isglt2', 'adult').map((h) => h.brick.id)).toContain('proto-antidiabetics-renal');
    expect(searchBricks(ALL_BRICKS, 'troponine', 'adult').map((h) => h.brick.id)).toContain('calc-troponin-esc');

    // Syndrome inflammatoire sans porte d'entrée (7 foyers)
    expect(searchBricks(ALL_BRICKS, 'syndrome inflammatoire', 'adult').map((h) => h.brick.id)).toContain('sheet-inflammatory-syndrome');
    expect(searchBricks(ALL_BRICKS, 'endocardite', 'adult').map((h) => h.brick.id)).toContain('sheet-inflammatory-syndrome');
    expect(searchBricks(ALL_BRICKS, '7 foyers', 'adult').map((h) => h.brick.id)).toContain('sheet-inflammatory-syndrome');

    // Hyponatrémie & Hypernatrémie (IBCC + Bio)
    expect(searchBricks(ALL_BRICKS, 'hyponatremie', 'adult').map((h) => h.brick.id)).toContain('sheet-hyponatremia');
    expect(searchBricks(ALL_BRICKS, 'ddavp', 'adult').map((h) => h.brick.id)).toContain('sheet-hyponatremia');
    expect(searchBricks(ALL_BRICKS, 'hypernatremie', 'adult').map((h) => h.brick.id)).toContain('sheet-hypernatremia');
    expect(searchBricks(ALL_BRICKS, 'avp-d', 'adult').map((h) => h.brick.id)).toContain('sheet-hypernatremia');
    expect(searchBricks(ALL_BRICKS, 'hypernatremie', 'adult').map((h) => h.brick.id)).toContain('profile-hypernatremia');

    // Hyperkaliémie, Hypokaliémie & BRASH
    expect(searchBricks(ALL_BRICKS, 'hyperkaliemie', 'adult').map((h) => h.brick.id)).toContain('sheet-hyperkalemia');
    expect(searchBricks(ALL_BRICKS, 'hypokaliemie', 'adult').map((h) => h.brick.id)).toContain('sheet-hypokalemia');
    expect(searchBricks(ALL_BRICKS, 'brash', 'adult').map((h) => h.brick.id)).toContain('sheet-brash');

    // Lot 2 Électrolytes : bio-mg, Hypocalcémie, Hypercalcémie & Magnésium
    expect(searchBricks(ALL_BRICKS, 'magnesium', 'adult').map((h) => h.brick.id)).toContain('bio-mg');
    expect(searchBricks(ALL_BRICKS, 'magnesium', 'adult').map((h) => h.brick.id)).toContain('sheet-magnesium');
    expect(searchBricks(ALL_BRICKS, 'hypocalcemie', 'adult').map((h) => h.brick.id)).toContain('sheet-hypocalcemia');
    expect(searchBricks(ALL_BRICKS, 'hypercalcemie', 'adult').map((h) => h.brick.id)).toContain('sheet-hypercalcemia');

    // Lot 3 Électrolytes & Rein : bio-pth, HPT, Phosphate & Physiologie rénale
    expect(searchBricks(ALL_BRICKS, 'pth', 'adult').map((h) => h.brick.id)).toContain('bio-pth');
    expect(searchBricks(ALL_BRICKS, 'hyperparathyroidie', 'adult').map((h) => h.brick.id)).toContain('profile-hyperparathyroidism');
    expect(searchBricks(ALL_BRICKS, 'phosphate', 'adult').map((h) => h.brick.id)).toContain('sheet-phosphate');
    expect(searchBricks(ALL_BRICKS, 'physiologie renale', 'adult').map((h) => h.brick.id)).toContain('sheet-renal-physiology');

    // Lot 1 Endocrinologie : Surrénales, Hypoglycémie & ACD/EHH
    expect(searchBricks(ALL_BRICKS, 'cortisol', 'adult').map((h) => h.brick.id)).toContain('bio-cortisol');
    expect(searchBricks(ALL_BRICKS, 'acth', 'adult').map((h) => h.brick.id)).toContain('bio-acth');
    expect(searchBricks(ALL_BRICKS, 'addison', 'adult').map((h) => h.brick.id)).toContain('profile-adrenal-insufficiency');
    expect(searchBricks(ALL_BRICKS, 'crise surrenalienne', 'adult').map((h) => h.brick.id)).toContain('sheet-adrenal-crisis');
    expect(searchBricks(ALL_BRICKS, 'hypoglycemie', 'adult').map((h) => h.brick.id)).toContain('sheet-hypoglycemia');
    expect(searchBricks(ALL_BRICKS, 'octreotide', 'adult').map((h) => h.brick.id)).toContain('sheet-hypoglycemia');
    expect(searchBricks(ALL_BRICKS, 'acidocetose', 'adult').map((h) => h.brick.id)).toContain('sheet-dka-hhs');
    expect(searchBricks(ALL_BRICKS, 'ehh', 'adult').map((h) => h.brick.id)).toContain('sheet-dka-hhs');

    // Lot 2 Endocrinologie : Thyroïde
    expect(searchBricks(ALL_BRICKS, 'crise thyreotoxique', 'adult').map((h) => h.brick.id)).toContain('sheet-thyroid-storm');
    expect(searchBricks(ALL_BRICKS, 'burch', 'adult').map((h) => h.brick.id)).toContain('sheet-thyroid-storm');
    expect(searchBricks(ALL_BRICKS, 'myxoedeme', 'adult').map((h) => h.brick.id)).toContain('sheet-myxedema-coma');

    // Leucocytes (GB) & Syndrome inflammatoire biologique
    expect(searchBricks(ALL_BRICKS, 'leucocytes', 'adult').map((h) => h.brick.id)).toContain('bio-wbc');
    expect(searchBricks(ALL_BRICKS, 'hyperleucocytose', 'adult').map((h) => h.brick.id)).toContain('bio-wbc');

    // PNN & Hyperéosinophilie
    expect(searchBricks(ALL_BRICKS, 'pnn', 'adult').map((h) => h.brick.id)).toContain('bio-pnn');
    expect(searchBricks(ALL_BRICKS, 'neutropenie', 'adult').map((h) => h.brick.id)).toContain('bio-pnn');
    expect(searchBricks(ALL_BRICKS, 'eosinophiles', 'adult').map((h) => h.brick.id)).toContain('bio-eos');
    expect(searchBricks(ALL_BRICKS, 'hypereosinophilie', 'adult').map((h) => h.brick.id)).toContain('sheet-hypereosinophilia');
    expect(searchBricks(ALL_BRICKS, 'hypereosinophilie', 'adult').map((h) => h.brick.id)).toContain('profile-hypereosinophilia');
    expect(searchBricks(ALL_BRICKS, 'loffler', 'adult').map((h) => h.brick.id)).toContain('sheet-hypereosinophilia');
    expect(searchBricks(ALL_BRICKS, 'dress', 'adult').map((h) => h.brick.id)).toContain('sheet-hypereosinophilia');
    expect(searchBricks(ALL_BRICKS, 'anguillulose', 'adult').map((h) => h.brick.id)).toContain('sheet-hypereosinophilia');

    // Toxicocinétique : Pic plasmatique & Demi-vie
    expect(searchBricks(ALL_BRICKS, 'seresta', 'adult').map((h) => h.brick.id)).toContain('interp-tox-pk');
    expect(searchBricks(ALL_BRICKS, 'lorazepam', 'adult').map((h) => h.brick.id)).toContain('interp-tox-pk');
    expect(searchBricks(ALL_BRICKS, 'pic plasmatique', 'adult').map((h) => h.brick.id)).toContain('interp-tox-pk');
    expect(searchBricks(ALL_BRICKS, 'demi-vie', 'adult').map((h) => h.brick.id)).toContain('interp-tox-pk');
    expect(searchBricks(ALL_BRICKS, 'paroxetine', 'adult').map((h) => h.brick.id)).toContain('interp-tox-pk');
    expect(searchBricks(ALL_BRICKS, 'propranolol', 'adult').map((h) => h.brick.id)).toContain('interp-tox-pk');
    expect(searchBricks(ALL_BRICKS, 'sotalol', 'adult').map((h) => h.brick.id)).toContain('interp-tox-pk');

    // Alcoolémie & Élimination (Widmark / Watson)
    expect(searchBricks(ALL_BRICKS, 'alcoolemie', 'adult').map((h) => h.brick.id)).toContain('interp-alcohol-pk');
    expect(searchBricks(ALL_BRICKS, 'widmark', 'adult').map((h) => h.brick.id)).toContain('interp-alcohol-pk');

    // Pack Scores MG & Cardio
    expect(searchBricks(ALL_BRICKS, 'heart', 'adult').map((h) => h.brick.id)).toContain('calc-heart');
    expect(searchBricks(ALL_BRICKS, 'score2', 'adult').map((h) => h.brick.id)).toContain('calc-score2');
    expect(searchBricks(ALL_BRICKS, 'heartscore', 'adult').map((h) => h.brick.id)).toContain('calc-score2');
    expect(searchBricks(ALL_BRICKS, 'crb65', 'adult').map((h) => h.brick.id)).toContain('calc-crb65');
    expect(searchBricks(ALL_BRICKS, 'curb65', 'adult').map((h) => h.brick.id)).toContain('calc-crb65');
    expect(searchBricks(ALL_BRICKS, 'phq9', 'adult').map((h) => h.brick.id)).toContain('calc-phq9');
    expect(searchBricks(ALL_BRICKS, 'depression', 'adult').map((h) => h.brick.id)).toContain('calc-phq9');

    // Polyglobulie (Érythrocytose)
    expect(searchBricks(ALL_BRICKS, 'polyglobulie', 'adult').map((h) => h.brick.id)).toContain('sheet-polycythemia');
    expect(searchBricks(ALL_BRICKS, 'vaquez', 'adult').map((h) => h.brick.id)).toContain('sheet-polycythemia');
    expect(searchBricks(ALL_BRICKS, 'jak2', 'adult').map((h) => h.brick.id)).toContain('sheet-polycythemia');
    expect(searchBricks(ALL_BRICKS, 'sahos', 'adult').map((h) => h.brick.id)).toContain('sheet-polycythemia');

    // Drogues récréatives & Toxiques environnementaux / Antidotes
    expect(searchBricks(ALL_BRICKS, 'cocaine', 'adult').map((h) => h.brick.id)).toContain('interp-tox-pk');
    expect(searchBricks(ALL_BRICKS, 'mdma', 'adult').map((h) => h.brick.id)).toContain('interp-tox-pk');
    expect(searchBricks(ALL_BRICKS, 'ghb', 'adult').map((h) => h.brick.id)).toContain('interp-tox-pk');
    expect(searchBricks(ALL_BRICKS, 'antigel', 'adult').map((h) => h.brick.id)).toContain('sheet-toxicology-antidotes');
    expect(searchBricks(ALL_BRICKS, 'methanol', 'adult').map((h) => h.brick.id)).toContain('sheet-toxicology-antidotes');
    expect(searchBricks(ALL_BRICKS, 'cyanure', 'adult').map((h) => h.brick.id)).toContain('sheet-toxicology-antidotes');
    expect(searchBricks(ALL_BRICKS, 'methemoglobinemie', 'adult').map((h) => h.brick.id)).toContain('sheet-toxicology-antidotes');
    expect(searchBricks(ALL_BRICKS, 'fomepizole', 'adult').map((h) => h.brick.id)).toContain('sheet-toxicology-antidotes');
    expect(searchBricks(ALL_BRICKS, 'monoxyde de carbone', 'adult').map((h) => h.brick.id)).toContain('sheet-toxicology-antidotes');

    // Paracétamol : Nomogramme de Rumack-Matthew & NAC
    expect(searchBricks(ALL_BRICKS, 'paracetamol', 'adult').map((h) => h.brick.id)).toContain('interp-paracetamol');
    expect(searchBricks(ALL_BRICKS, 'rumack', 'adult').map((h) => h.brick.id)).toContain('interp-paracetamol');
    expect(searchBricks(ALL_BRICKS, 'nac', 'adult').map((h) => h.brick.id)).toContain('interp-paracetamol');
    expect(searchBricks(ALL_BRICKS, 'doliprane', 'adult').map((h) => h.brick.id)).toContain('interp-paracetamol');

    // Douleur aiguë & Antalgiques (Somatique, Neuropathique, Acupan oral empirique)
    expect(searchBricks(ALL_BRICKS, 'douleur', 'adult').map((h) => h.brick.id)).toContain('sheet-pain-analgesics');
    expect(searchBricks(ALL_BRICKS, 'neuropathique', 'adult').map((h) => h.brick.id)).toContain('sheet-pain-analgesics');
    expect(searchBricks(ALL_BRICKS, 'acupan', 'adult').map((h) => h.brick.id)).toContain('sheet-pain-analgesics');
    expect(searchBricks(ALL_BRICKS, 'morphine', 'adult').map((h) => h.brick.id)).toContain('sheet-pain-analgesics');

    // β-hCG plasmatique (grossesse / GEU / tumeur testiculaire)
    expect(searchBricks(ALL_BRICKS, 'bhcg', 'adult').map((h) => h.brick.id)).toContain('bio-bhcg');
    expect(searchBricks(ALL_BRICKS, 'grossesse', 'adult').map((h) => h.brick.id)).toContain('bio-bhcg');
    expect(searchBricks(ALL_BRICKS, 'testicule', 'adult').map((h) => h.brick.id)).toContain('bio-bhcg');

    // Suivi de grossesse (T1–T3), Préconception & Allaitement
    expect(searchBricks(ALL_BRICKS, 'grossesse', 'adult').map((h) => h.brick.id)).toContain('sheet-pregnancy-follow-up');
    expect(searchBricks(ALL_BRICKS, 'allaitement', 'adult').map((h) => h.brick.id)).toContain('sheet-pregnancy-follow-up');
    expect(searchBricks(ALL_BRICKS, 'preeclampsie', 'adult').map((h) => h.brick.id)).toContain('sheet-pregnancy-follow-up');
    expect(searchBricks(ALL_BRICKS, 'diabete gestationnel', 'adult').map((h) => h.brick.id)).toContain('sheet-pregnancy-follow-up');
    expect(searchBricks(ALL_BRICKS, 'acide folique', 'adult').map((h) => h.brick.id)).toContain('sheet-pregnancy-follow-up');
    expect(searchBricks(ALL_BRICKS, 'mastite', 'adult').map((h) => h.brick.id)).toContain('sheet-pregnancy-follow-up');

    // Thrombopénies sans point d'appel & Purpuras
    expect(searchBricks(ALL_BRICKS, 'thrombopenie', 'adult').map((h) => h.brick.id)).toContain('sheet-thrombocytopenia-purpura');
    expect(searchBricks(ALL_BRICKS, 'purpura', 'adult').map((h) => h.brick.id)).toContain('sheet-thrombocytopenia-purpura');
    expect(searchBricks(ALL_BRICKS, 'pti', 'adult').map((h) => h.brick.id)).toContain('sheet-thrombocytopenia-purpura');
    expect(searchBricks(ALL_BRICKS, 'tih', 'adult').map((h) => h.brick.id)).toContain('sheet-thrombocytopenia-purpura');
    expect(searchBricks(ALL_BRICKS, 'civd', 'adult').map((h) => h.brick.id)).toContain('sheet-thrombocytopenia-purpura');
    expect(searchBricks(ALL_BRICKS, 'purpura fulminans', 'adult').map((h) => h.brick.id)).toContain('sheet-thrombocytopenia-purpura');
    expect(searchBricks(ALL_BRICKS, 'mat', 'adult').map((h) => h.brick.id)).toContain('sheet-thrombocytopenia-purpura');

    // Filtrage pédiatrique strict
    expect(isRelevantForPopulation(BRICKS_BY_ID.get('proto-aod')!, 'pediatric')).toBe(false);
    expect(isRelevantForPopulation(BRICKS_BY_ID.get('calc-wells-pe')!, 'pediatric')).toBe(false);
    expect(isRelevantForPopulation(BRICKS_BY_ID.get('calc-score2')!, 'pediatric')).toBe(false);
    expect(isRelevantForPopulation(BRICKS_BY_ID.get('semio-pediatrie')!, 'pediatric')).toBe(true);
    expect(isRelevantForPopulation(BRICKS_BY_ID.get('sheet-pain-analgesics')!, 'pediatric')).toBe(true);
    expect(isRelevantForPopulation(BRICKS_BY_ID.get('sheet-thrombocytopenia-purpura')!, 'pediatric')).toBe(true);
    expect(isRelevantForPopulation(BRICKS_BY_ID.get('interp-vaccines')!, 'pediatric')).toBe(true);
    expect(isRelevantForPopulation(BRICKS_BY_ID.get('calc-pecarn-head')!, 'pediatric')).toBe(true);

    // Transfusion / PSL / RAI / Rhophylac (déplacés dans Bio combinatoire)
    expect(BRICKS_BY_ID.get('interp-transfusion')?.module).toBe('bio');
    expect(searchBricks(ALL_BRICKS, 'rhophylac', 'adult').map((h) => h.brick.id)).toContain('interp-transfusion');
    expect(searchBricks(ALL_BRICKS, 'rai', 'adult').map((h) => h.brick.id)).toContain('interp-transfusion');
    expect(searchBricks(ALL_BRICKS, 'pfc', 'adult').map((h) => h.brick.id)).toContain('interp-transfusion');
    expect(searchBricks(ALL_BRICKS, 'beth-vincent', 'adult').map((h) => h.brick.id)).toContain('interp-transfusion');

    // Rhumatologie & regroupement AOD/HBPM/HNF en Hématologie
    expect(searchBricks(ALL_BRICKS, 'das28', 'adult').map((h) => h.brick.id)).toContain('calc-das28');
    expect(searchBricks(ALL_BRICKS, 'asdas', 'adult').map((h) => h.brick.id)).toContain('calc-asdas-crp');
    expect(searchBricks(ALL_BRICKS, 'acr', 'adult').map((h) => h.brick.id)).toContain('calc-acr-eular-ra');
    expect(BRICKS_BY_ID.get('calc-aod')?.specialties[0]).toBe('hemato');
    expect(BRICKS_BY_ID.get('proto-aod')?.specialties[0]).toBe('hemato');

    // Traumatisme crânien aigu (Adulte, S100B, CRASH-3, Pédiatrie / SBS)
    expect(searchBricks(ALL_BRICKS, 'traumatisme cranien', 'adult').map((h) => h.brick.id)).toContain('sheet-head-trauma');
    expect(searchBricks(ALL_BRICKS, 's100b', 'adult').map((h) => h.brick.id)).toContain('sheet-head-trauma');
    expect(searchBricks(ALL_BRICKS, 'bebe secoue', 'pediatric').map((h) => h.brick.id)).toContain('sheet-head-trauma');
    expect(searchBricks(ALL_BRICKS, 'crash-3', 'adult').map((h) => h.brick.id)).toContain('sheet-head-trauma');
    expect(isRelevantForPopulation(BRICKS_BY_ID.get('sheet-head-trauma')!, 'pediatric')).toBe(true);

    // Maltraitance infantile / CRIP, Canadian C-Spine Rule & pont Imagerie
    expect(searchBricks(ALL_BRICKS, 'maltraitance', 'pediatric').map((h) => h.brick.id)).toContain('sheet-child-maltreatment');
    expect(searchBricks(ALL_BRICKS, 'crip', 'pediatric').map((h) => h.brick.id)).toContain('sheet-child-maltreatment');
    expect(searchBricks(ALL_BRICKS, 'ten-4', 'pediatric').map((h) => h.brick.id)).toContain('sheet-child-maltreatment');
    expect(searchBricks(ALL_BRICKS, 'c-spine', 'adult').map((h) => h.brick.id)).toContain('calc-canadian-cspine');
    expect(searchBricks(ALL_BRICKS, 'imagerie', 'adult').map((h) => h.brick.id)).toContain('interp-imaging');

    // Lot 1 infections spécifiques IBCC (Méningite/Encéphalite, PAC/PAVM, DHBN/Érysipèle)
    expect(searchBricks(ALL_BRICKS, 'meningite', 'adult').map((h) => h.brick.id)).toContain('sheet-meningitis-encephalitis');
    expect(searchBricks(ALL_BRICKS, 'encephalite', 'adult').map((h) => h.brick.id)).toContain('sheet-meningitis-encephalitis');
    expect(searchBricks(ALL_BRICKS, 'pneumonie', 'adult').map((h) => h.brick.id)).toContain('sheet-pneumonia-cap-hap');
    expect(searchBricks(ALL_BRICKS, 'cape cod', 'adult').map((h) => h.brick.id)).toContain('sheet-pneumonia-cap-hap');
    expect(searchBricks(ALL_BRICKS, 'fasciite', 'adult').map((h) => h.brick.id)).toContain('sheet-necrotizing-ssti');
    expect(searchBricks(ALL_BRICKS, 'erysipele', 'adult').map((h) => h.brick.id)).toContain('sheet-necrotizing-ssti');
    expect(searchBricks(ALL_BRICKS, 'dhbn', 'adult').map((h) => h.brick.id)).toContain('sheet-necrotizing-ssti');

    // Lot 2 infections spécifiques IBCC (Endocardite, PNA/Urosepsis, Intra-abdo & C. difficile)
    expect(searchBricks(ALL_BRICKS, 'endocardite', 'adult').map((h) => h.brick.id)).toContain('sheet-endocarditis');
    expect(searchBricks(ALL_BRICKS, 'duke', 'adult').map((h) => h.brick.id)).toContain('sheet-endocarditis');
    expect(searchBricks(ALL_BRICKS, 'pyelonephrite', 'adult').map((h) => h.brick.id)).toContain('sheet-pyelonephritis-urosepsis');
    expect(searchBricks(ALL_BRICKS, 'urosepsis', 'adult').map((h) => h.brick.id)).toContain('sheet-pyelonephritis-urosepsis');
    expect(searchBricks(ALL_BRICKS, 'difficile', 'adult').map((h) => h.brick.id)).toContain('sheet-intra-abdominal-cdiff');
    expect(searchBricks(ALL_BRICKS, 'stop-it', 'adult').map((h) => h.brick.id)).toContain('sheet-intra-abdominal-cdiff');
    expect(searchBricks(ALL_BRICKS, 'angiocholite', 'adult').map((h) => h.brick.id)).toContain('sheet-intra-abdominal-cdiff');

    // Lot 3 infections courantes ambulatoires (ORL, Cystites/IST, Bronchite/EABPCO/GEA)
    expect(searchBricks(ALL_BRICKS, 'otite', 'adult').map((h) => h.brick.id)).toContain('sheet-orl-common-infections');
    expect(searchBricks(ALL_BRICKS, 'sinusite', 'adult').map((h) => h.brick.id)).toContain('sheet-orl-common-infections');
    expect(searchBricks(ALL_BRICKS, 'angine', 'adult').map((h) => h.brick.id)).toContain('sheet-orl-common-infections');
    expect(searchBricks(ALL_BRICKS, 'cystite', 'adult').map((h) => h.brick.id)).toContain('sheet-cystitis-sti-ambulatory');
    expect(searchBricks(ALL_BRICKS, 'chlamydia', 'adult').map((h) => h.brick.id)).toContain('sheet-cystitis-sti-ambulatory');
    expect(searchBricks(ALL_BRICKS, 'syphilis', 'adult').map((h) => h.brick.id)).toContain('sheet-cystitis-sti-ambulatory');
    expect(searchBricks(ALL_BRICKS, 'bronchite', 'adult').map((h) => h.brick.id)).toContain('sheet-bronchitis-gastro-amb');
    expect(searchBricks(ALL_BRICKS, 'coqueluche', 'adult').map((h) => h.brick.id)).toContain('sheet-bronchitis-gastro-amb');
    expect(searchBricks(ALL_BRICKS, 'gastro', 'adult').map((h) => h.brick.id)).toContain('sheet-bronchitis-gastro-amb');

    // Diarrhées infectieuses (TIAC, examens des selles, STEC/SHU, ATB ciblés)
    expect(searchBricks(ALL_BRICKS, 'diarrhee infectieuse', 'adult').map((h) => h.brick.id)).toContain('sheet-infectious-diarrhea');
    expect(searchBricks(ALL_BRICKS, 'coproculture', 'adult').map((h) => h.brick.id)).toContain('sheet-infectious-diarrhea');
    expect(searchBricks(ALL_BRICKS, 'tiac', 'adult').map((h) => h.brick.id)).toContain('sheet-infectious-diarrhea');
    expect(searchBricks(ALL_BRICKS, 'stec', 'adult').map((h) => h.brick.id)).toContain('sheet-infectious-diarrhea');

    // Migraines ICHD-3, SVCR / RCVS + RCVS2, Myélome CRAB & Sclérodermie CREST
    expect(searchBricks(ALL_BRICKS, 'migraine', 'adult').map((h) => h.brick.id)).toContain('sheet-migraine-ichd3');
    expect(searchBricks(ALL_BRICKS, 'ichd', 'adult').map((h) => h.brick.id)).toContain('sheet-migraine-ichd3');
    expect(searchBricks(ALL_BRICKS, 'rcvs', 'adult').map((h) => h.brick.id)).toContain('sheet-rcvs-svcr');
    expect(searchBricks(ALL_BRICKS, 'rcvs', 'adult').map((h) => h.brick.id)).toContain('calc-rcvs2');
    expect(searchBricks(ALL_BRICKS, 'svcr', 'adult').map((h) => h.brick.id)).toContain('sheet-rcvs-svcr');
    expect(searchBricks(ALL_BRICKS, 'myelome', 'adult').map((h) => h.brick.id)).toContain('sheet-myeloma-crab');
    expect(searchBricks(ALL_BRICKS, 'crab', 'adult').map((h) => h.brick.id)).toContain('sheet-myeloma-crab');
    expect(searchBricks(ALL_BRICKS, 'sclerodermie', 'adult').map((h) => h.brick.id)).toContain('sheet-scleroderma-crest');
    expect(searchBricks(ALL_BRICKS, 'crest', 'adult').map((h) => h.brick.id)).toContain('sheet-scleroderma-crest');
  });

  it('garantit l’intégrité des 12 signes ECG (S1Q3T3, Péricardite, WPW, Osborn vs Pardee, Brugada, Digitaliques)', () => {
    const ids = ECG_PATTERNS.map((p) => p.id);
    expect(ids).toContain('ecg-pat-pe');
    expect(ids).toContain('ecg-pat-pericarditis');
    expect(ids).toContain('ecg-pat-wpw');
    expect(ids).toContain('ecg-pat-hypothermia');
    expect(ids).toContain('ecg-pat-brugada');
    expect(ids).toContain('ecg-pat-tamponade');
    expect(ids).toContain('ecg-pat-digoxin');

    for (const pat of ECG_PATTERNS) {
      for (const tid of pat.invokeToolIds ?? []) {
        expect(CALCULATORS_BY_ID.has(tid), `invokeToolId ECG cassé: ${tid}`).toBe(true);
      }
      for (const lid of pat.linkToIds ?? []) {
        expect(BRICKS_BY_ID.has(lid), `linkToId ECG cassé: ${lid}`).toBe(true);
      }
    }
  });

  it('garantit 0 ID dupliqué dans ALL_BRICKS et la validité complète de SHEET_TO_IMAGING_IDS', () => {
    expect(ALL_BRICKS.length).toBe(BRICKS_BY_ID.size);

    const imagingIds = new Set(IMAGING_GUIDES.map((g) => g.id));
    for (const [sheetId, guideIds] of Object.entries(SHEET_TO_IMAGING_IDS)) {
      expect(BRICKS_BY_ID.has(sheetId), `SHEET_TO_IMAGING_IDS clé invalide: ${sheetId}`).toBe(true);
      expect(guideIds.length).toBeGreaterThan(0);
      for (const gid of guideIds) {
        expect(imagingIds.has(gid), `SHEET_TO_IMAGING_IDS guide invalide: ${gid}`).toBe(true);
      }
    }
  });
});
