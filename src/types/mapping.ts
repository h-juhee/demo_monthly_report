export type MappingFileType =
  | "referral"
  | "treatment"
  | "daily"
  | "generic"
  | "unknown";
export type ColumnRole =
  | "label"
  | "patients"
  | "newPatients"
  | "returning"
  | "visits"
  | "avgFee"
  | "revenue"
  | "count"
  | "amount"
  | "countRatio"
  | "amountRatio"
  | "date"
  | "category"
  | "month"
  | "metric"
  | "percent"
  | "ignore"
  | "pii";
export interface MappedColumn {
  index: number;
  role: ColumnRole;
  sourceLabel: string;
}
export interface MappingPlan {
  fileType: MappingFileType;
  sheetName: string;
  headerRowIndex: number;
  dataStartRow: number;
  columns: MappedColumn[];
  aggregateRowHints: number[];
  monthGuess: string | null;
  piiColumns: number[];
  confidence: number;
  notes: string;
  genericTitle?: string;
  chartHint?: "bar" | "line" | "donut" | "table";
}
