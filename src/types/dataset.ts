export type ISOMonth = string;
export type ISODate = string;
export type ReportKind = "operational" | "marketing" | "agency" | "booking";
export const CHANNEL_BUCKETS = [
  "디지털",
  "제휴처(B2B)",
  "추천·지인",
  "입지(거주·근무)",
  "오프라인 노출",
  "기타",
] as const;
export type ChannelBucket = (typeof CHANNEL_BUCKETS)[number];
export interface FindingItem {
  id: string;
  title: string;
  evidence: string;
  severity: "positive" | "neutral";
}
export interface MonthlyMetrics {
  month: ISOMonth;
  revenue: number | null;
  newPatients: number | null;
  returningPatients: number | null;
  visits: number | null;
  channelBuckets: Record<ChannelBucket, number>;
}
export interface AgeDist {
  ageGroup: string;
  patients: number;
  returning: number;
  newPatients: number;
  avgFee: number | null;
}
export interface Dataset {
  kind: ReportKind;
  clinicCanonical: string;
  range: {
    from: ISOMonth;
    to: ISOMonth;
  };
  months: MonthlyMetrics[];
  findings: FindingItem[];
}
export type TreatmentKey =
  | "보험"
  | "임플란트"
  | "보철"
  | "틀니"
  | "보존"
  | "소아"
  | "교정"
  | "기타"
  | "미용"
  | "진료외수납";
export type FileType =
  | "referral"
  | "treatment"
  | "daily"
  | "age_dist"
  | "region_dist"
  | "consult"
  | "period_revenue"
  | "annual_ledger"
  | "monthly_access"
  | "unknown";
export interface ChannelStat {
  rawLabel: string;
  bucket: ChannelBucket;
  patients: number;
  returning: number;
  newPatients: number;
  visits: number;
  avgFee: number | null;
  revenue: number | null;
}
export interface TreatmentStat {
  rawLabel: string;
  key: TreatmentKey;
  patients: number;
  count: number;
  amount: number;
  countRatio: number;
  amountRatio: number;
}
export interface DailyStat {
  dateLabel: string;
  workDays: number | null;
  newPatients: number | null;
  receptions: number | null;
  totalReceptions: number | null;
}
export interface RegionDist {
  region: string;
  patients: number;
  returning: number;
  newPatients: number;
  visits: number;
  avgFee: number | null;
}
export interface ConsultStats {
  totalPlanned: number;
  totalConfirmed: number;
  confirmRate: number;
  confirmedAmount: number;
  rows: ConsultRow[];
}
export interface ConsultRow {
  counselor: string;
  planned: number;
  confirmed: number;
  confirmRate: number;
  confirmedAmount: number;
}
export interface PeriodRevenueRow {
  month: ISOMonth;
  totalRevenue: number;
  claimAmount: number;
  copay: number;
  nonInsured: number;
}
export interface LedgerRow {
  month: ISOMonth;
  cashIncome: number;
  cardIncome: number;
  otherIncome: number;
  totalIncome: number;
  publicBurden: number;
}
export interface MonthlyAccessRow {
  month: ISOMonth;
  workDays: number;
  newPatients: number;
  receptions: number;
  totalReceptions: number;
  avgDailyNew: number | null;
}
export interface MonthData {
  month: ISOMonth;
  channels: ChannelStat[];
  treatments: TreatmentStat[];
  daily: DailyStat[];
  totalRevenue: number;
  revenueOverride?: number;
  totalNew: number;
  totalReturning: number;
  regNew?: number;
  regReturning?: number;
  registered?: number;
  hasReferral: boolean;
  hasTreatment: boolean;
  hasDaily: boolean;
  unknownChannelLabels: string[];
  ageDist?: AgeDist[];
  regionDist?: RegionDist[];
  consultStats?: ConsultStats;
  periodRevRows?: PeriodRevenueRow[];
  ledgerRows?: LedgerRow[];
  monthlyAccessRows?: MonthlyAccessRow[];
}
export interface ClinicDataset {
  clinicName: string;
  months: MonthData[];
  range: {
    from: ISOMonth;
    to: ISOMonth;
  };
  periodReturning?: number;
  periodRevenue?: number;
  partialLastMonth?: boolean;
}
