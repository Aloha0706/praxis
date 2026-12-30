import type { EvidenceSource } from '../../core/types/knowledge';

export type SpectrumTag =
  | 'CG+'
  | 'SARM'
  | 'BGN'
  | 'Pseudo'
  | 'BLSE'
  | 'Anaéro'
  | 'Atyp.';

export interface AntibioticEntry {
  id: string;
  name: string;
  drugClass: string;
  spectrum: SpectrumTag[];
  bestFor: string;
  pitfalls: string;
}

export const ANTIMICROBIAL_SOURCES: EvidenceSource[] = [
  {
    title: 'Internet Book of Critical Care — Antibiotics, Antifungals & AMS',
    organizationOrJournal: 'EMCrit / IBCC (Farkas J)',
    publicationYear: 2024,
    evidenceType: 'revue',
  },
  {
    title: 'Recommandations antibiothérapie & durées courtes (SPILF / SRLF / SFAR)',
    organizationOrJournal: 'SPILF / SRLF / SFAR',
    publicationYear: 2023,
    evidenceType: 'recommandation',
  },
  {
    title: 'Trial of Short-Course Antimicrobial Therapy for Intraabdominal Infection (STOP-IT)',
    organizationOrJournal: 'New England Journal of Medicine (Sawyer RG et al.)',
    publicationYear: 2015,
    evidenceType: 'essai-randomise',
  },
  {
    title: 'Discontinuing β-lactam treatment after 3 days for CAP (PTC)',
    organizationOrJournal: 'The Lancet (Dinh A et al.)',
    publicationYear: 2021,
    evidenceType: 'essai-randomise',
  },
  {
    title: 'Continuous vs Intermittent β-Lactam Antibiotic Infusions in Sepsis (BLING III)',
    organizationOrJournal: 'JAMA (Dulhunty JM et al.)',
    publicationYear: 2024,
    evidenceType: 'essai-randomise',
  },
  {
    title: 'Antibiotic Treatment for 7 versus 14 Days in Patients with Bloodstream Infections (BALANCE)',
    organizationOrJournal: 'New England Journal of Medicine (Daneman N et al.)',
    publicationYear: 2024,
    evidenceType: 'essai-randomise',
  },
];

export const ANTIBIOTIC_LIST: AntibioticEntry[] = [
  {
    id: 'atb-amox',
    name: 'Amoxicilline',
    drugClass: 'Pénicilline A',
    spectrum: ['CG+'],
    bestFor: 'Pneumocoque sensible, streptocoques, angine, OMA, Listeria (méningite IV !), maladie de Lyme.',
    pitfalls: 'Inactif sur S. aureus producteur de pénicillinase, atypiques et majorité des BGN hospitaliers.',
  },
  {
    id: 'atb-amox-clav',
    name: 'Amoxicilline / Acide clavulanique',
    drugClass: 'Pénicilline + inhibiteur',
    spectrum: ['CG+', 'BGN', 'Anaéro'],
    bestFor: 'SAMS, morsures, infections dentaires / ORL compliquées, cholécystite/diverticulite communautaires (selon écologie).',
    pitfalls: 'Forte pression écologique & diarrhée / C. difficile. Ne couvre PAS Pseudomonas ni les atypiques.',
  },
  {
    id: 'atb-cefazolin',
    name: 'Cloxacilline / Céfazoline',
    drugClass: 'Pénicilline M / C1G',
    spectrum: ['CG+'],
    bestFor: '1re intention ABSOLUE des bactériémies / endocardites à SAMS (supérieures à la vancomycine !).',
    pitfalls: 'Céfazoline : excellente tolérance rénale/hépatique vs cloxacilline. Inactifs sur SARM et entérocoques.',
  },
  {
    id: 'atb-ceftriaxone',
    name: 'Ceftriaxone (C3G)',
    drugClass: 'Céphalosporine 3G',
    spectrum: ['CG+', 'BGN'],
    bestFor: 'Méningite (pneumocoque/méningocoque), PNA, PAC hospitalisée (+ macrolide si grave), angiocholite (+ métronidazole).',
    pitfalls: '0 activité sur Listeria, Enterococcus, SARM, Pseudomonas, atypiques et anaérobies !',
  },
  {
    id: 'atb-piptazo',
    name: 'Pipéracilline / Tazobactam',
    drugClass: 'Urédopénicilline + inhibiteur',
    spectrum: ['CG+', 'BGN', 'Pseudo', 'Anaéro'],
    bestFor: 'Sepsis nosocomial, neutropénie fébrile, infections intra-abdominales sévères (incl. Enterococcus faecalis).',
    pitfalls: 'Mauvaise diffusion LCR (ne JAMAIS utiliser en méningite !). Néphrotoxicité accrue si associé à la vancomycine.',
  },
  {
    id: 'atb-cefepime',
    name: 'Céfépime',
    drugClass: 'Céphalosporine 4G',
    spectrum: ['CG+', 'BGN', 'Pseudo'],
    bestFor: 'PNA/PAC nosocomiales, neutropénie fébrile, entérobactéries AmpC (groupe 3), bonne diffusion LCR.',
    pitfalls: 'ZÉRO activité anaérobie (ajouter métronidazole si abdo/abcès). Risque d’encéphalopathie / myoclonies si IRC mal adaptée !',
  },
  {
    id: 'atb-meropenem',
    name: 'Méropénème',
    drugClass: 'Carbapénème',
    spectrum: ['CG+', 'BGN', 'Pseudo', 'BLSE', 'Anaéro'],
    bestFor: 'Choc septique avec colonisation / haut risque BLSE, méningite nosocomiale sévère.',
    pitfalls: 'Molécule de dernier recours (épargne carbapénèmes !). Ne couvre PAS SARM, E. faecium ni Stenotrophomonas.',
  },
  {
    id: 'atb-vanco',
    name: 'Vancomycine',
    drugClass: 'Glycopeptide',
    spectrum: ['CG+', 'SARM'],
    bestFor: 'SARM, S. epidermidis (matériel/KT), entérocoques, méningite nosocomiale.',
    pitfalls: 'Dose de charge indispensable IV + dosage résiduel (ou AUC/CMI). Néphrotoxicité (surtout + Pip-Tazo). INFERIEURE à la céfazoline/cloxa sur SAMS !',
  },
  {
    id: 'atb-linezolid',
    name: 'Linézolide',
    drugClass: 'Oxazolidinone',
    spectrum: ['CG+', 'SARM'],
    bestFor: 'Pneumonie à SARM, infections SNC / peau / os (biodisponibilité PO 100 %), épargne rénale.',
    pitfalls: 'Syndrome sérotoninergique (ISRS/IRSN !), thrombopénie si > 10–14 j, acidose lactique, neuropathie optique.',
  },
  {
    id: 'atb-daptomycin',
    name: 'Daptomycine',
    drugClass: 'Lipopeptide',
    spectrum: ['CG+', 'SARM'],
    bestFor: 'Bactériémies / endocardites droites / infections cutanées compliquées à SARM ou ERV.',
    pitfalls: 'PIÈGE MAJEUR : INACTIVÉE par le surfactant pulmonaire → CONTRE-INDIQUÉE dans les pneumonies ! Surveiller CPK.',
  },
  {
    id: 'atb-metro',
    name: 'Métronidazole',
    drugClass: 'Nitro-imidazolé',
    spectrum: ['Anaéro'],
    bestFor: 'Infections intra-abdominales, abcès cérébraux/pulmonaires, vaginoses, amibiase (PO 1:1).',
    pitfalls: '0 activité aérobie. Effet antabuse (alcool), neuropathie périphérique si prolongé.',
  },
  {
    id: 'atb-clinda',
    name: 'Clindamycine',
    drugClass: 'Lincosamide',
    spectrum: ['CG+', 'Anaéro'],
    bestFor: 'Effet ANTI-TOXINE indispensable en fasciite nécrosante / choc toxique streptococcique ou staphylococcique (en bithérapie !).',
    pitfalls: 'Fort risque de colite à C. difficile.',
  },
  {
    id: 'atb-azithro',
    name: 'Azithromycine',
    drugClass: 'Macrolide',
    spectrum: ['Atyp.'],
    bestFor: 'Légionellose, Mycoplasma, Chlamydia, PAC sévère (bithérapie avec C3G/amox), IST.',
    pitfalls: 'Allongement du QTc (surveiller si K⁺/Mg²⁺ bas ou co-médications).',
  },
  {
    id: 'atb-doxy',
    name: 'Doxycycline',
    drugClass: 'Tétracycline',
    spectrum: ['CG+', 'SARM', 'Atyp.'],
    bestFor: 'Atypiques, Lyme, Rickettsies, IST, SARM cutané communautaire, prophylaxie paludisme.',
    pitfalls: 'Photosensibilisation, œsophagite (prendre avec grand verre d’eau debout), éviter grossesse T2–T3 / enfant < 8 ans.',
  },
  {
    id: 'atb-levo',
    name: 'Lévofloxacine',
    drugClass: 'Fluoroquinolone antipneumococcique',
    spectrum: ['CG+', 'BGN', 'Pseudo', 'Atyp.'],
    bestFor: 'Alternative PAC sévère (allergie β-lactamines), légionellose grave, prostatite / PNA.',
    pitfalls: 'Épargne FQ (C. difficile, tendinopathie, dissection aortique, QTc, confusion sujet âgé). Ne jamais prescrire en simple bronchite !',
  },
  {
    id: 'atb-amino',
    name: 'Gentamicine / Amikacine',
    drugClass: 'Aminosides',
    spectrum: ['BGN', 'Pseudo'],
    bestFor: 'Effet bactéricide rapide (Synergie + β-lactamine en choc septique grave / neutropénie / endocardite).',
    pitfalls: 'Dose unique journalière forte (Cmax/CMI) ; durée courte (1–3 j max en probabiliste !). Néphro/ototoxicité.',
  },
];

export const OTHER_BACTERIA_CARDS = [
  {
    title: 'Atypiques (Legionella · Mycoplasma · Chlamydia · Rickettsia)',
    summary: 'Sans paroi classique → 100 % résistants aux β-lactamines ! Traiter par macrolide (azithromycine), doxycycline ou lévofloxacine.',
    pearl: 'Antigénurie Legionella ne détecte que L. pneumophila sérogroupe 1 : une antigénurie négative n’exclut pas une autre légionelle.',
  },
  {
    title: 'Anaérobies (et mythe de la pneumopathie d’inhalation)',
    summary: 'Couverture indispensable en péritonite, abcès cérébral/hépatique/pulmonaire, infection dentaire ou pelvienne.',
    pearl: 'En réa/urgences, une simple pneumopathie d’inhalation aiguë sans abcès ni nécrose ne nécessite PAS systématiquement d’anti-anaérobie (métronidazole/clindamycine).',
  },
  {
    title: 'Listeria monocytogenes',
    summary: 'Résistance NATURELLE à toutes les céphalosporines (ceftriaxone, céfépime) !',
    pearl: 'Ajouter AMOXICILLINE IV dans toute méningite chez > 50 ans, immunodéprimé, grossesse, alcoolique ou tableau rhombencéphalite.',
  },
  {
    title: 'Entérobactéries AmpC (groupe 3 : Enterobacter, Serratia, Citrobacter, Morganella)',
    summary: 'Risque de dérépression de céphalosporinase sous C3G (ceftriaxone) même si initialement sensibles !',
    pearl: 'Privilégier le céfépime (ou carbapénème si choc / souche BLSE associée).',
  },
  {
    title: 'BLSE (Bêta-lactamases à spectre étendu)',
    summary: 'Inactivent pénicillines et C1G–C3G. Carbapénème (méropénème) de référence en choc septique / infection sévère.',
    pearl: 'Évaluer les facteurs de risque (antibiothérapie/hospitalisation < 3 mois, voyage zone endémique, colonisation connue).',
  },
];

export const ANTIFUNGAL_CARDS = [
  {
    title: 'Échinocandines (Caspofungine · Micafungine · Anidulafungine)',
    role: '1re intention — Candidémie / candidose invasive en réanimation / choc',
    pros: 'Fongicide, couvre C. glabrata, tolérance rénale excellente, peu d’interactions.',
    pitfalls: 'FAIBLE diffusion dans l’ŒIL, les URINES et le LCR ! (Fond d’œil systématique dans toute candidémie.)',
  },
  {
    title: 'Fluconazole (Azolé)',
    role: 'Relais PO (1:1) sur C. albicans sensible & patient stabilisé · Candidose urinaire / LCR',
    pros: 'Excellente diffusion urinaire, méningée et oculaire ; peu coûteux.',
    pitfalls: 'Fongistatique ; résistance intrinsèque de C. krusei et variable de C. glabrata. 0 activité sur Aspergillus.',
  },
  {
    title: 'Voriconazole / Isavuconazole (Azolés anti-molds)',
    role: '1re intention — Aspergillose invasive (poumon, SNC)',
    pros: 'Très bonne diffusion pulmonaire et cérébrale.',
    pitfalls: 'Voriconazole : cinétique non linéaire → dosage plasmatique (TDM), interactions CYP450, photopsies/hallucinations, QTc, hépatotoxicité.',
  },
  {
    title: 'Amphotéricine B liposomale',
    role: 'Spectre maximal — Formes réfractaires, Mucormycose, Cryptocoque méningé',
    pros: 'Fongicide ultra-large (levures + moisissures + mucorales).',
    pitfalls: 'Néphrotoxicité et fuite massive de K⁺ et Mg²⁺ (surveillance quotidienne !).',
  },
];

export const ANTIVIRAL_CARDS = [
  {
    title: 'Aciclovir IV',
    indication: 'Méningo-encéphalite herpétique (HSV/VZV) · Zona grave / ophtalmique immunodéprimé',
    keyPoint: '10 mg/kg/8 h IVL dès la suspicion AVANT la PCR LCR ! Hydratation systématique (risque de néphropathie tubulaire par précipitation cristalline).',
  },
  {
    title: 'Valaciclovir PO',
    indication: 'Zona (< 72 h, > 50 ans / ophtalmique), herpès génital / labial sévère',
    keyPoint: 'Adapter impérativement au DFG (risque d’encéphalopathie neurotoxique chez le sujet âgé en IRC !).',
  },
  {
    title: 'Oseltamivir (Tamiflu®)',
    indication: 'Grippe grave / hospitalisée / terrain à risque',
    keyPoint: 'Idéalement < 48 h, mais bénéfice conservé en réanimation / forme grave même après 48 h.',
  },
  {
    title: 'Ganciclovir / Valganciclovir',
    indication: 'Infections graves à CMV (immunodéprimé, greffe, colite/rétinite)',
    keyPoint: 'Toxicité hématologique majeure (neutropénie/thrombopénie) — surveillance NFS.',
  },
  {
    title: 'Nirmatrelvir / Ritonavir (Paxlovid®)',
    indication: 'COVID-19 léger/modéré chez patient à haut risque de forme grave (< 5 jours)',
    keyPoint: 'PIÈGE INTERACTIONS MAJEUR : inhibiteur puissant CYP3A4 (statines, AOD, amiodarone, immunosuppresseurs → vérifier avant toute prescription !).',
  },
];
