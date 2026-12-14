import type { ClinicDataset, ISOMonth } from "./dataset";
import type { GenericTable } from "./generic";
export interface Finding {
  id: string;
  value: number;
  label: string;
  evidence: string;
  severity: "positive" | "risk" | "neutral";
}
export interface ChannelMixPoint {
  bucket: string;
  newPatients: number;
  share: number;
}
export interface MonthlyPoint {
  month: ISOMonth;
  label: string;
  revenue: number;
  newPatients: number;
  returning: number;
  naverNew: number;
  digitalNew: number;
}
export interface TreatmentMixPoint {
  key: string;
  label: string;
  amount: number;
  amountRatio: number;
  patientRatio: number;
}
export interface TreatmentSeriesPoint {
  month: ISOMonth;
  label: string;
  patients: number;
  amount: number;
}
export interface TreatmentSeries {
  key: string;
  label: string;
  totalPatients: number;
  totalAmount: number;
  points: TreatmentSeriesPoint[];
}
export interface RoiScenario {
  label: string;
  assumptionNewPatients: number;
  unitPrice: number;
  conversionRate: number;
  monthlyAddedRevenue: number;
  note: string;
}
export interface DataAvailability {
  revenue: boolean;
  channels: boolean;
  newReturning: boolean;
  returning: boolean;
  treatments: boolean;
  treatmentRevenue: boolean;
  daily: boolean;
}
export interface ComputedMetrics {
  availability: DataAvailability;
  totalRevenue: number;
  avgMonthlyRevenue: number;
  momRevenueGrowth: number;
  totalNew: number;
  totalReturning: number;
  newShare: number;
  referralPartnerShare: number;
  digitalShare: number;
  naverTrend: number[];
  naverGrowthSlope: number;
  implantAmountRatio: number;
  implantPatientRatio: number;
  implantUnitPrice: number;
  emptyCategories: string[];
  monthly: MonthlyPoint[];
  channelMix: ChannelMixPoint[];
  treatmentMix: TreatmentMixPoint[];
  treatmentSeries: TreatmentSeries[];
  findings: Finding[];
  roi: RoiScenario[];
  partialLastMonth?: boolean;
  ageDist?: import("./dataset").AgeDist[];
  regionDist?: import("./dataset").RegionDist[];
  consultStats?: import("./dataset").ConsultStats | null;
  monthlyAccess?: import("./dataset").MonthlyAccessRow[];
}
export interface NarrativeFinding {
  title: string;
  body: string;
}
export interface ChannelStrategyItem {
  channel: string;
  rationale: string;
}
export interface RoadmapPhase {
  phase: string;
  period: string;
  actions: string[];
  goal: string;
}
export interface NarrativeDirection {
  concept: string;
  keywords: string[];
  slogan: string;
  toneAndManner: string;
  targetDefinition: string;
  palette: string[];
  channelStrategy: ChannelStrategyItem[];
}
export interface MonthlyActionPlan {
  targetMonth: string;
  seasonalContext: string;
  toneForMonth: string;
  yoyInsight: string;
  blogTopics: string[];
  reelsIdeas: string[];
  eventIdeas: string[];
}
export interface Narrative {
  headline: string;
  executiveSummary: string;
  findings: NarrativeFinding[];
  direction: NarrativeDirection;
  roadmap: RoadmapPhase[];
  monthlyActionPlan: MonthlyActionPlan;
  proposedPackage: {
    name: string;
    items: string[];
    rationale: string;
  };
  complianceNotes: string[];
}
export interface ClinicReport {
  dataset: ClinicDataset;
  metrics: ComputedMetrics;
  narrative: Narrative;
  narrativeSource: "ai" | "fallback";
  complianceWarnings: string[];
  warnings: string[];
  extraTables?: GenericTable[];
  manualEdits?: Record<string, string>;
  generatedAt: string;
}
