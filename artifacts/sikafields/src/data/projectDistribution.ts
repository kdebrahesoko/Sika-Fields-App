/**
 * Single source of truth for the SikaFields carbon project portfolio.
 * Source: "Distribution of SikaFields Carbon Projects and Implementation
 * Framework" (supplied document). Do not add figures that are not in that
 * document. `null` means "pending / not yet supplied" — never zero.
 */

export type ProgrammeId = "sams" | "gsram" | "mgssams";
export type StandardKey = "ofp" | "vm0042" | "vm0047";

export interface DistrictRow {
  region: string;
  district: string;
  farms: number | null;
  farmers: number | null;
  hectares: number | null;
}

export interface Programme {
  id: ProgrammeId;
  acronym: string;
  name: string;
  standard: StandardKey;
  standardName: string;
  methodology: string;
  methodologyFull: string;
  intervention: string;
  status: "Field mapping" | "PDD preparation";
  targetHa: number;
  /** Regional target allocations, where supplied. */
  regionalTargets?: { region: string; ha: number }[];
  targetNote?: string;
  regions: string[];
  districts: DistrictRow[];
  /** Reported programme totals (null = pending). */
  totals: { farms: number | null; farmers: number | null; hectares: number | null };
  summary: string;
  aims: string[];
  pendingNote: string;
  priorities?: string[];
}

const pending = (region: string, district: string): DistrictRow => ({
  region, district, farms: null, farmers: null, hectares: null,
});

export const PROGRAMMES: Programme[] = [
  {
    id: "sams",
    acronym: "SAMS",
    name: "SikaFields Agroforestry Mosaic System",
    standard: "ofp",
    standardName: "Open Forest Protocol",
    methodology: "ARR v1",
    methodologyFull: "Afforestation, Reforestation and Revegetation (ARR) v1",
    intervention: "Smallholder agroforestry and tree establishment",
    status: "Field mapping",
    targetHa: 50000,
    regionalTargets: [
      { region: "Bono", ha: 20000 },
      { region: "Oti", ha: 30000 },
    ],
    targetNote: "Regional targets are indicative allocations. District-level targets are still to be confirmed.",
    regions: ["Bono", "Oti"],
    districts: [
      { region: "Bono", district: "Jaman North", farms: 879, farmers: 848, hectares: 1259.97 },
      { region: "Bono", district: "Jaman South", farms: 1593, farmers: 1528, hectares: 1759.96 },
      pending("Oti", "Biakoye"),
      pending("Oti", "Jasikan"),
      pending("Oti", "Kadjebi"),
      pending("Oti", "Nkwanta South"),
      pending("Oti", "Nkwanta North"),
      pending("Oti", "Krachi East"),
    ],
    totals: { farms: 2472, farmers: 2376, hectares: 3019.93 },
    summary:
      "Integrates trees into existing farms across Bono and Oti to restore degraded land, improve landscape productivity and build long-term carbon sequestration.",
    aims: [
      "Increase carbon sequestration through tree establishment and restoration",
      "Promote sustainable agroforestry among smallholder farmers",
      "Restore degraded agricultural landscapes and improve biodiversity",
      "Strengthen ecosystem resilience and soil health",
      "Improve farmer livelihoods through carbon market participation",
    ],
    pendingNote: "The six Oti district entries are awaiting updated field-mapping figures.",
  },
  {
    id: "gsram",
    acronym: "GSRAM",
    name: "Ghana SikaFields Regenerative Agriculture Model",
    standard: "vm0042",
    standardName: "Verra VCS",
    methodology: "VM0042",
    methodologyFull: "VM0042 Improved Agricultural Land Management",
    intervention: "Improved agricultural land management",
    status: "PDD preparation",
    targetHa: 50000,
    regions: ["Eastern", "Volta"],
    districts: [
      pending("Eastern", "Asuogyaman"),
      pending("Eastern", "Upper Manya Krobo"),
      pending("Eastern", "Lower Manya Krobo"),
      pending("Eastern", "Yilo Krobo Municipal"),
      pending("Volta", "South Tongu"),
      pending("Volta", "North Tongu"),
      pending("Volta", "South Dayi"),
      pending("Volta", "North Dayi"),
      pending("Volta", "Kpando"),
    ],
    totals: { farms: null, farmers: null, hectares: null },
    summary:
      "Regenerative, climate-smart farming across Eastern and Volta, aimed at soil organic carbon, lower farm emissions and more resilient yields. Currently in the pipeline stage, with the Project Design Document in preparation.",
    aims: [
      "Promote regenerative and climate-smart agricultural practices",
      "Improve soil organic carbon and overall soil health",
      "Reduce greenhouse gas emissions from agricultural production",
      "Improve agricultural productivity and climate resilience",
      "Open high-integrity carbon markets to smallholder farmers",
      "Establish a measurable, verifiable framework for land management",
    ],
    priorities: [
      "Define project boundaries and eligible agricultural land",
      "Conduct baseline agricultural and soil assessments",
      "Establish farmer registration and land-use records",
      "Collect baseline soil and agricultural management data",
      "Develop the Project Design Document",
      "Prepare the monitoring and verification framework",
    ],
    pendingNote:
      "No mapped farms, farmers or hectares have been reported yet. These are pending, not zero. The 50,000 ha figure is a development target, not verified or registered project area.",
  },
  {
    id: "mgssams",
    acronym: "MGSSAMS",
    name: "Mid-Ghana SikaFields Smallholder Agroforestry Mosaic System",
    standard: "vm0047",
    standardName: "Verra VCS",
    methodology: "VM0047",
    methodologyFull: "VM0047 Afforestation, Reforestation and Revegetation (ARR)",
    intervention: "Smallholder agroforestry and ARR activities",
    status: "Field mapping",
    targetHa: 60000,
    regions: ["Bono", "Ahafo", "Bono East", "Ashanti"],
    districts: [
      { region: "Bono", district: "Dormaa East", farms: 1624, farmers: 1469, hectares: 2686.47 },
      { region: "Bono", district: "Dormaa Central", farms: 1185, farmers: 1094, hectares: 1594.92 },
      { region: "Ahafo", district: "Asutifi North", farms: 336, farmers: 324, hectares: 460.0 },
      { region: "Ahafo", district: "Tano South", farms: 243, farmers: 236, hectares: 412.71 },
      { region: "Bono East", district: "Pru West", farms: 1024, farmers: 943, hectares: 2326.0 },
      { region: "Bono East", district: "Sene East", farms: 294, farmers: 289, hectares: 400.39 },
      { region: "Ashanti", district: "Mampong", farms: 198, farmers: 192, hectares: 384.71 },
      pending("Ashanti", "Sekyere Afram Plains"),
      pending("Ashanti", "Sekyere Kumawu"),
      pending("Ashanti", "Sekyere Central"),
      pending("Ashanti", "Bekwai"),
      pending("Ashanti", "Atwima Mponua"),
      pending("Ashanti", "Ejisu Municipal"),
      pending("Ashanti", "Juaben Municipal"),
    ],
    totals: { farms: 4904, farmers: 4547, hectares: 8265.2 },
    summary:
      "A mosaic of productive farmland and woody vegetation across Bono, Ahafo, Bono East and Ashanti, built around tree establishment and restoration on smallholder farms.",
    aims: [
      "Promote smallholder agroforestry and sustainable land use",
      "Increase carbon removals through tree establishment and restoration",
      "Support climate mitigation and ecosystem restoration",
      "Improve biodiversity, soil protection and landscape resilience",
      "Create additional income opportunities for participating farmers",
      "Develop a scalable model for high-integrity carbon credits",
    ],
    pendingNote:
      "Seven Ashanti district entries require updated mapping figures. The reported totals are retained as supplied.",
  },
];

/** Combined portfolio indicators, exactly as supplied. GSRAM excluded from mapping sums (pending). */
export const PORTFOLIO = {
  targetHa: 160000,
  farms: 7376,
  farmers: 6923,
  mappedHa: 11285.13,
  programmes: 3,
  standards: 2,
  regions: 7,
  districtsInScope: 31,
};

export const STANDARD_COLORS: Record<StandardKey, string> = {
  ofp: "#e69800",
  vm0047: "#63b43b",
  vm0042: "#cd6699",
};

export type RegionDataStatus = "complete" | "partial" | "awaiting" | "pipeline";

export interface RegionSummary {
  region: string;
  programmes: ProgrammeId[];
  districtsInScope: number;
  districtsReported: number;
  farms: number | null;
  farmers: number | null;
  hectares: number | null;
  dataStatus: RegionDataStatus;
  note: string;
}

const round2 = (n: number) => Math.round(n * 100) / 100;

/** Regional sums derived from the populated district rows above. */
export function summariseRegion(region: string): RegionSummary {
  const rows = PROGRAMMES.flatMap((p) => p.districts.filter((d) => d.region === region).map((d) => ({ ...d, pid: p.id })));
  const programmes = Array.from(new Set(rows.map((r) => r.pid)));
  const reported = rows.filter((r) => r.farms !== null);
  const sum = (k: "farms" | "farmers" | "hectares") =>
    reported.length ? round2(reported.reduce((a, r) => a + (r[k] ?? 0), 0)) : null;
  let dataStatus: RegionDataStatus = "complete";
  let note = "All districts in scope have reported mapping figures.";
  if (reported.length === 0) {
    if (programmes.every((p) => p === "gsram")) {
      dataStatus = "pipeline";
      note = "Pipeline. GSRAM mapping figures are pending while the PDD is prepared.";
    } else {
      dataStatus = "awaiting";
      note = "Awaiting updated field-mapping figures for every district in scope.";
    }
  } else if (reported.length < rows.length) {
    dataStatus = "partial";
    note = `Partial. ${reported.length} of ${rows.length} districts have reported mapping figures.`;
  }
  return {
    region, programmes, districtsInScope: rows.length, districtsReported: reported.length,
    farms: sum("farms"), farmers: sum("farmers"), hectares: sum("hectares"), dataStatus, note,
  };
}

export const PORTFOLIO_REGIONS = ["Bono", "Ahafo", "Bono East", "Ashanti", "Oti", "Eastern", "Volta"];
export const REGION_SUMMARIES: RegionSummary[] = PORTFOLIO_REGIONS.map(summariseRegion);

export const fmtInt = (n: number) => n.toLocaleString("en-GB");
export const fmtHa = (n: number) => n.toLocaleString("en-GB", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export const MRV_FRAMEWORK = [
  { area: "Project development", focus: "Maintain separate project documentation, boundaries and methodology requirements." },
  { area: "Farmer registration", focus: "Establish a unified farmer identification and registration system across projects." },
  { area: "Land mapping", focus: "Capture GPS coordinates, farm boundaries, land-use history and eligibility information." },
  { area: "Digital MRV", focus: "Implement digital monitoring, reporting and verification systems for field data and project performance." },
  { area: "Carbon measurement", focus: "Maintain methodology-specific carbon accounting and monitoring processes." },
  { area: "Data integrity", focus: "Introduce data validation, audit trails, evidence management and quality assurance." },
  { area: "Farmer engagement", focus: "Maintain transparent farmer agreements, consent, benefit-sharing and grievance mechanisms." },
  { area: "Carbon certification", focus: "Track project documentation, validation, verification and issuance milestones." },
];

export const TECH_PLATFORM = [
  { title: "Farmer and farm management", body: "Unique farmer IDs, farm profiles, household information and digital land records." },
  { title: "Geospatial mapping", body: "GPS-based farm boundary mapping, polygon validation, satellite imagery and land-use monitoring." },
  { title: "Field data collection", body: "Offline-first mobile data collection, timestamped photographs, audio records and GPS evidence." },
  { title: "Agronomic monitoring", body: "Tree planting records, crop management practices, soil management activities and farm performance." },
  { title: "Carbon data management", body: "Soil carbon, biomass, emission factors, activity data and methodology-specific calculations." },
  { title: "Digital MRV", body: "Automated monitoring workflows, evidence management, reporting and audit trails." },
  { title: "Project dashboards", body: "Reporting on farmer registration, farm mapping, hectares covered, field activities and project progress." },
  { title: "Carbon project reporting", body: "Separate reporting structures for OFP ARR v1, Verra VM0042 and Verra VM0047." },
];

export const AREA_LADDER = [
  { term: "Mapped area", body: "Farm boundaries captured in the field with GPS. This is what the figures on this page report." },
  { term: "Eligible area", body: "Mapped land that meets the methodology's eligibility rules. Not yet assessed or reported here." },
  { term: "Registered project area", body: "Area formally included in a project registered with the standard. Not yet reported here." },
  { term: "Verified removals", body: "Carbon removals confirmed by an independent verifier before any credit issuance. None are claimed here." },
];
