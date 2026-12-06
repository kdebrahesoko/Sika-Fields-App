import type { LucideIcon } from "lucide-react";
import {
  UserPlus, Map, ScanSearch, ClipboardCheck, Calculator, ShieldCheck, Award, Banknote,
} from "lucide-react";

import { PORTFOLIO, PROGRAMMES, summariseRegion, type RegionSummary } from "@/data/projectDistribution";

export type StandardKey = "ofp" | "vm0042" | "vm0047" | "mixed" | "future";

/**
 * Colors match the legend in the reference source map exactly (OFP = orange,
 * Verra VM0047 = green, Verra VM0042 = magenta) — see data provenance note below.
 */
export const STANDARD_META: Record<StandardKey, { label: string; shortLabel: string; color: string; glow: string }> = {
  ofp: { label: "Open Forest Protocol (OFP)", shortLabel: "OFP", color: "#e69800", glow: "rgba(230,152,0,0.5)" },
  vm0047: { label: "Verra VM0047", shortLabel: "VM0047", color: "#63b43b", glow: "rgba(99,180,59,0.5)" },
  vm0042: { label: "Verra VM0042", shortLabel: "VM0042", color: "#cd6699", glow: "rgba(205,102,153,0.5)" },
  mixed: { label: "Shared (OFP + VM0047)", shortLabel: "Mixed", color: "#8b5cf6", glow: "rgba(139,92,246,0.5)" },
  future: { label: "No programme in current portfolio", shortLabel: "None", color: "#94a3b8", glow: "rgba(148,163,184,0.45)" },
};

export type RegionStatus = "Field mapping" | "Pipeline" | "Not in portfolio";

export interface GhanaRegion {
  id: string;
  name: string;
  standard: StandardKey;
  status: RegionStatus;
  col: number;
  row: number;
  /** District names exactly as written in the supplied portfolio document. */
  districts?: string[];
  /** Exact sums of populated district rows, from the shared portfolio source. */
  summary?: RegionSummary;
  programmes?: string[];
  activities: string[];
  monitoring: string[];
}

const districtsFor = (region: string) =>
  PROGRAMMES.flatMap((p) =>
    p.districts.filter((d) => d.region === region).map((d) => `${d.district} (${p.acronym})`),
  );
const programmesFor = (region: string) =>
  PROGRAMMES.filter((p) => p.regions.includes(region)).map((p) => `${p.acronym} (${p.standardName} ${p.methodology})`);

function portfolioRegion(
  id: string, name: string, standard: StandardKey, status: RegionStatus, col: number, row: number,
  activities: string[], monitoring: string[],
): GhanaRegion {
  return {
    id, name, standard, status, col, row,
    districts: districtsFor(name),
    programmes: programmesFor(name),
    summary: summariseRegion(name),
    activities, monitoring,
  };
}

function outsideRegion(id: string, name: string, col: number, row: number): GhanaRegion {
  return { id, name, standard: "future", status: "Not in portfolio", col, row, activities: [], monitoring: [] };
}

/**
 * Data provenance: programme, district and mapping figures come from
 * `@/data/projectDistribution` (the supplied portfolio document). Regions with
 * no programme in that portfolio carry no figures at all.
 */
export const GHANA_REGIONS: GhanaRegion[] = [
  outsideRegion("upper-west", "Upper West", 0, 0),
  outsideRegion("upper-east", "Upper East", 2, 0),
  outsideRegion("north-east", "North East", 2, 1),
  outsideRegion("savannah", "Savannah", 0, 1),
  outsideRegion("northern", "Northern", 1, 2),
  portfolioRegion("bono", "Bono", "mixed", "Field mapping", 0, 2,
    ["Agroforestry", "Tree establishment", "ARR"], ["GPS farm boundary mapping", "Field data collection"]),
  portfolioRegion("bono-east", "Bono East", "vm0047", "Field mapping", 1, 3,
    ["Smallholder agroforestry", "ARR"], ["GPS farm boundary mapping", "Field data collection"]),
  portfolioRegion("ahafo", "Ahafo", "vm0047", "Field mapping", 0, 3,
    ["Smallholder agroforestry", "ARR"], ["GPS farm boundary mapping", "Field data collection"]),
  portfolioRegion("ashanti", "Ashanti", "vm0047", "Field mapping", 1, 4,
    ["Smallholder agroforestry", "ARR"], ["GPS farm boundary mapping", "Field data collection"]),
  outsideRegion("western-north", "Western North", 0, 4),
  portfolioRegion("eastern", "Eastern", "vm0042", "Pipeline", 2, 4,
    ["Improved agricultural land management"], ["Baseline soil assessment (planned)"]),
  portfolioRegion("oti", "Oti", "ofp", "Field mapping", 3, 1,
    ["Agroforestry", "Tree establishment"], ["GPS farm boundary mapping", "Field data collection"]),
  portfolioRegion("volta", "Volta", "vm0042", "Pipeline", 3, 3,
    ["Improved agricultural land management"], ["Baseline soil assessment (planned)"]),
  outsideRegion("western", "Western", 0, 5),
  outsideRegion("central", "Central", 1, 5),
  outsideRegion("greater-accra", "Greater Accra", 2, 5),
];

export interface TimelineStep {
  title: string;
  icon: LucideIcon;
}

export const MRV_TIMELINE: TimelineStep[] = [
  { title: "Farmer Registration", icon: UserPlus },
  { title: "Farm Mapping", icon: Map },
  { title: "AI Boundary Detection", icon: ScanSearch },
  { title: "Field Verification", icon: ClipboardCheck },
  { title: "Carbon Assessment", icon: Calculator },
  { title: "Verification", icon: ShieldCheck },
  { title: "Carbon Credit Issuance", icon: Award },
  { title: "Payments to Farmers", icon: Banknote },
];

export interface LiveStat {
  label: string;
  value: number;
  suffix?: string;
  decimals?: number;
}

/** Combined portfolio indicators exactly as supplied (GSRAM mapping pending, excluded). */
export const LIVE_STATS: LiveStat[] = [
  { label: "Combined development target (ha)", value: PORTFOLIO.targetHa },
  { label: "Farms mapped", value: PORTFOLIO.farms },
  { label: "Farmers registered", value: PORTFOLIO.farmers },
  { label: "Hectares mapped", value: PORTFOLIO.mappedHa, decimals: 2 },
  { label: "Regions in portfolio", value: PORTFOLIO.regions },
  { label: "Districts in scope", value: PORTFOLIO.districtsInScope },
];
