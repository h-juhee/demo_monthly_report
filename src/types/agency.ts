import type { ComputedMetrics } from "./report";
import type { BookingDataset, BookingMetrics } from "./booking";
import type { ContractCheck } from "./billing";
type AgencyValidationLog = {
  overall: string;
  warnCount: number;
  failCount: number;
};
export interface ContractItem {
  category: string;
  detail: string;
  period: string;
  unitPrice: number | null;
  amount: number | null;
}
export interface BlogProgress {
  contractCount: number | null;
  contentType: string;
  worker: string;
  assignee: string;
  note: string;
}
export interface PlaceRankSeries {
  keyword: string;
  ranks: (number | null)[];
  bestRank: number | null;
  lastRank: number | null;
}
export interface ExecutionItem {
  label: string;
  count: number;
  vendor: string;
}
export interface DesignWork {
  totalTasks: number;
  totalDeliverables: number;
  totalRevisions: number;
  byType: {
    label: string;
    count: number;
  }[];
  byMonth: {
    month: string;
    items: {
      label: string;
      count: number;
      revisions: number;
      deliverables: number;
    }[];
  }[];
  typeCompare: {
    label: string;
    avgRev: number;
    prev: number;
    curr: number;
  }[];
  periodLabel: string;
  undatedNote?: string;
  outOfPeriod?: number;
}
export interface EmbeddedImage {
  filename: string;
  dataUri: string;
  width: number;
  height: number;
  month: string;
  alt?: string;
}
export type LedgerMetric =
  | "place_rank"
  | "cafe_billing"
  | "receipt_review"
  | "experience_review"
  | "autocomplete"
  | "blog_post"
  | "blog_pending"
  | "contract";
export interface LedgerRow {
  clinicCanonical: string;
  clinicRaw: string;
  month: string;
  vendor: string;
  metric: LedgerMetric;
  label: string;
  count: number | null;
  keyword: string | null;
  rankBest: number | null;
  rankLast: number | null;
  ranks?: (number | null)[];
  sourceFile: string;
  confidence: "exact" | "alias" | "unmatched";
  contractMonth?: string;
  pubMonth?: string | null;
  reason?: string;
}
export interface BlogPost {
  date: string;
  month: string;
  category: string;
  title: string;
  url: string;
  likes: number | null;
  comments: number | null;
  views: number | null;
  reason?: string | null;
  published?: boolean;
  keyword?: string | null;
  searchVolume?: number | null;
  rank?: string | null;
  blogIndex?: string | null;
}
export interface ViralPost {
  channel: "카페" | "당근" | "당근후기";
  date: string;
  month: string;
  source: string;
  title: string;
  url: string;
  views: number | null;
  comments: number | null;
}
export interface CommentPost {
  date: string;
  month: string;
  cafe: string;
  title: string;
  comment: string;
  url: string;
}
export interface ReviewPost {
  date: string;
  month: string;
  url: string;
  keywords: string;
}
export interface BlogMonthly {
  label: string;
  monthNum: number;
  byType: {
    type: string;
    count: number;
  }[];
  total: number;
}
export interface AgencyMonth {
  month: string;
  contracts: ContractItem[];
  contractTotal: number | null;
  blog: BlogProgress[];
  place: PlaceRankSeries[];
  cafeCount: number | null;
  executionItems?: ExecutionItem[];
  hasContract: boolean;
  hasBlog: boolean;
  hasPlace: boolean;
  hasCafe: boolean;
}
export interface AgencyDataset {
  clinicName: string;
  months: AgencyMonth[];
  range: {
    from: string;
    to: string;
  };
  blogMonthly?: BlogMonthly[];
}
export interface AgencyKpi {
  key: string;
  label: string;
  unit: string;
  curr: number | null;
  prev: number | null;
  deltaPct: number | null;
}
export interface AgencyMetrics {
  currentMonth: string;
  previousMonth: string | null;
  periodLabel?: string;
  isRange?: boolean;
  contractCount: number | null;
  contractTotal: number | null;
  contractTotalPrev: number | null;
  blogCount: number | null;
  cafeCount: number | null;
  placeKeywordCount: number | null;
  placeTop: PlaceRankSeries[];
  monthlyContract: {
    month: string;
    total: number | null;
    count: number;
  }[];
  monthlyExecution?: {
    month: string;
    count: number;
  }[];
  kpis: AgencyKpi[];
  monthly: AgencyMonth[];
}
export interface BlogStatusCategory {
  category: "정보성" | "임상";
  contracted: number;
  completed: number;
  pending: {
    reason: string;
    count: number;
  }[];
  carriedIn: {
    from: string;
    count: number;
  }[];
}
export interface BlogStatusMonth {
  month: string;
  categories: BlogStatusCategory[];
}
export type BlogStatus = BlogStatusMonth[];
export interface AgencyReport {
  dataset: AgencyDataset;

  profile?: { aliases: string[]; placeTargetRank: number };
  validationLog?: AgencyValidationLog;
  metrics: AgencyMetrics;
  revenue: ComputedMetrics | null;
  booking?: {
    dataset: BookingDataset;
    metrics: BookingMetrics;
  } | null;
  executionItems?: ExecutionItem[];
  contractCheck?: ContractCheck | null;
  blogStatus?: BlogStatus | null;
  blogPosts?: BlogPost[] | null;
  viralPosts?: ViralPost[] | null;
  commentPosts?: CommentPost[] | null;
  reviewPosts?: ReviewPost[] | null;
  autocompleteKeywords?:
    | {
        keyword: string;
        days: number | null;
      }[]
    | null;
  blogRank?:
    | {
        month: string;
        place: PlaceRankSeries[];
      }[]
    | null;
  hasDentweb?: boolean;
  designWork?: DesignWork | null;
  manualEdits?: Record<string, string>;
  reviewImages?: EmbeddedImage[] | null;
  receiptImages?: EmbeddedImage[] | null;
  designImages?: EmbeddedImage[] | null;
  warnings: string[];
  generatedAt: string;
}
