export interface GenericSeries {
  name: string;
  unit: string;
  isPercent: boolean;
}
export interface GenericRow {
  label: string;
  values: (number | null)[];
}
export interface GenericTable {
  title: string;
  labelName: string;
  chartHint: "bar" | "line" | "donut" | "table";
  series: GenericSeries[];
  rows: GenericRow[];
  isTimeSeries: boolean;
  detectedMonths: string[];
  month: string | null;
  sourceFile: string;
  confidence: number;
  notes: string;
}
export interface GenericGroup {
  title: string;
  labelName: string;
  series: GenericSeries[];
  months: string[];
  rows: {
    label: string;
    byMonth: Record<string, number | null>;
  }[];
}
