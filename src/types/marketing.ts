export interface MarketingChannel {
  name: string;
  pct: number;
}
export interface MarketingKeyword {
  name: string;
  pct: number;
}
export interface SearchKeyword {
  keyword: string;
  total: number;
  pc: number;
  mobile: number;
}
export interface AgeBand {
  age: string;
  male: number;
  female: number;
}
export interface MonthMarketing {
  month: string;
  placeVisits: number | null;
  bookingInflow: number | null;
  bookingRequest: number | null;
  bookingCompleted: number | null;
  bookingConfirmed: number | null;
  bookingCancelled: number | null;
  channels: MarketingChannel[];
  keywords: MarketingKeyword[];
  searchKeywords: SearchKeyword[];
  searchTotal: number | null;
  demographics?: {
    male: number;
    female: number;
    byAge: AgeBand[];
  };
  hasPlace: boolean;
  hasSearch: boolean;
}
export interface MarketingDataset {
  clinicName: string;
  months: MonthMarketing[];
  range: {
    from: string;
    to: string;
  };
}
export interface KpiCompare {
  key: string;
  label: string;
  unit: string;
  curr: number | null;
  prev: number | null;
  deltaPct: number | null;
}
export interface MarketingFinding {
  id: string;
  label: string;
  evidence: string;
  severity: "positive" | "neutral";
}
export interface MarketingMetrics {
  currentMonth: string;
  previousMonth: string | null;
  kpis: KpiCompare[];
  channelCompare: {
    name: string;
    prev: number;
    curr: number;
  }[];
  keywordCurr: MarketingKeyword[];
  keywordPrev: MarketingKeyword[];
  searchCompare: {
    keyword: string;
    prev: number | null;
    curr: number | null;
  }[];
  searchTotalPrev: number | null;
  searchTotalCurr: number | null;
  monthly: MonthMarketing[];
  findings: MarketingFinding[];
}
export interface MarketingNarrative {
  headline: string;
  summary: string;
  highlights: {
    title: string;
    body: string;
  }[];
  channelInsight: string;
  keywordInsight: string;
  nextMonthActions: string[];
  complianceNotes: string[];
}
export interface MarketingReport {
  dataset: MarketingDataset;
  metrics: MarketingMetrics;
  narrative: MarketingNarrative;
  narrativeSource: "ai" | "fallback";
  complianceWarnings: string[];
  warnings: string[];
  generatedAt: string;
}
