import type { Cell } from "./number";
import {
  parseNum,
  parsePercent,
  parseMonthLabel,
  isAggregateLabel,
} from "./number";
import type { MappingPlan } from "@/types/mapping";
import type {
  GenericSeries,
  GenericTable,
  GenericGroup,
} from "@/types/generic";
const norm = (s: Cell) => String(s ?? "").trim();
function serialToMonth(n: number): string | null {
  if (!Number.isFinite(n) || n < 40000 || n > 50000) return null;
  const d = new Date(Date.UTC(1899, 11, 30) + n * 86400000);
  const y = d.getUTCFullYear();
  if (y < 2010 || y > 2035) return null;
  return `${y}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
}
export function cellToMonth(cell: Cell, fallbackYear?: string): string | null {
  if (cell === null || cell === undefined) return null;
  if (typeof cell === "number") {
    if (cell >= 40000) return serialToMonth(cell);
    const s = String(cell);
    const m = s.match(/^(20\d{2})(0[1-9]|1[0-2])$/);
    if (m) return `${m[1]}-${m[2]}`;
    if (cell >= 1 && cell <= 12 && fallbackYear)
      return `${fallbackYear}-${String(cell).padStart(2, "0")}`;
    return null;
  }
  const s = String(cell).trim();
  const viaLabel = parseMonthLabel(s);
  if (viaLabel) return viaLabel;
  const m = s.match(/(20\d{2})[.\-/](0?[1-9]|1[0-2])(?:[.\-/]\d{1,2})?/);
  if (m) return `${m[1]}-${m[2].padStart(2, "0")}`;
  const mo = s.match(/^(0?[1-9]|1[0-2])\s*월$/);
  if (mo && fallbackYear) return `${fallbackYear}-${mo[1].padStart(2, "0")}`;
  return null;
}
function inferSeries(name: string, role: string): GenericSeries {
  const n = name || "값";
  const isPct = role === "percent" || /%|％|비율|율\b|점유|share/i.test(n);
  let unit = "";
  if (isPct) unit = "%";
  else if (/매출|금액|진료비|비용|원\b|단가|수익/.test(n)) unit = "원";
  else if (/건수|건\b|횟수|회\b/.test(n)) unit = "건";
  else if (/명\b|환자|인원|신환|구환|내원|예약|접수|상담/.test(n)) unit = "명";
  return { name: n, unit, isPercent: isPct };
}
const NUMERIC_GENERIC_ROLES = new Set([
  "metric",
  "percent",
  "patients",
  "newPatients",
  "returning",
  "visits",
  "avgFee",
  "revenue",
  "count",
  "amount",
  "countRatio",
  "amountRatio",
]);
export interface GenericValidation {
  ok: boolean;
  reason: string;
}
export function validateGenericPlan(
  matrix: Cell[][],
  plan: MappingPlan,
): GenericValidation {
  if (plan.fileType !== "generic") return { ok: false, reason: "generic 아님" };
  const h = plan.headerRowIndex;
  if (!Number.isInteger(h) || h < 0 || h >= matrix.length)
    return { ok: false, reason: "headerRowIndex 범위 밖" };
  const hasLabel = plan.columns.some(
    (c) =>
      c.role === "category" ||
      c.role === "month" ||
      c.role === "label" ||
      c.role === "date",
  );
  const seriesCols = plan.columns.filter((c) =>
    NUMERIC_GENERIC_ROLES.has(c.role),
  );
  if (!hasLabel) return { ok: false, reason: "라벨(category/month) 열 없음" };
  if (seriesCols.length === 0)
    return { ok: false, reason: "수치 시리즈 열 없음" };
  const start = plan.dataStartRow > h ? plan.dataStartRow : h + 1;
  const dataRows = matrix.slice(start, Math.min(matrix.length, start + 10));
  let anyNumeric = false;
  for (const col of seriesCols) {
    let numeric = 0,
      total = 0;
    for (const row of dataRows) {
      const v = row?.[col.index];
      if (v === undefined || v === null || String(v).trim() === "") continue;
      total++;
      if (parseNum(v) !== null) numeric++;
    }
    if (total >= 2 && numeric / total >= 0.5) {
      anyNumeric = true;
      break;
    }
  }
  if (!anyNumeric) return { ok: false, reason: "시리즈가 숫자형이 아님" };
  return { ok: true, reason: "" };
}
export function extractGenericTable(
  matrix: Cell[][],
  plan: MappingPlan,
  sourceFile: string,
): GenericTable | null {
  if (plan.fileType !== "generic") return null;
  const h = plan.headerRowIndex;
  if (h < 0 || h >= matrix.length) return null;
  const header = matrix[h] ?? [];
  const piiSet = new Set(plan.piiColumns ?? []);
  const monthCol = plan.columns.find(
    (c) => (c.role === "month" || c.role === "date") && !piiSet.has(c.index),
  );
  const catCol = plan.columns.find(
    (c) =>
      (c.role === "category" || c.role === "label") && !piiSet.has(c.index),
  );
  const isTimeSeries = !!monthCol && !catCol;
  const labelCol = (isTimeSeries ? monthCol : catCol) ?? catCol ?? monthCol;
  if (!labelCol) return null;
  const seriesCols = plan.columns.filter(
    (c) => NUMERIC_GENERIC_ROLES.has(c.role) && !piiSet.has(c.index),
  );
  if (seriesCols.length === 0) return null;
  const series: GenericSeries[] = seriesCols.map((c) =>
    inferSeries(
      c.sourceLabel || norm(header[c.index]) || `값${c.index}`,
      c.role,
    ),
  );
  const fallbackYear =
    (plan.monthGuess && /^(20\d{2})-/.exec(plan.monthGuess)?.[1]) ||
    /20\d{2}/.exec(sourceFile)?.[0] ||
    undefined;
  const start = plan.dataStartRow > h ? plan.dataStartRow : h + 1;
  const aggHints = new Set(plan.aggregateRowHints ?? []);
  const rows: GenericTable["rows"] = [];
  const detectedMonths: string[] = [];
  for (let r = start; r < matrix.length; r++) {
    if (aggHints.has(r)) continue;
    const row = matrix[r] ?? [];
    const rawLabel = norm(row[labelCol.index]);
    if (!rawLabel) continue;
    if (isAggregateLabel(rawLabel)) continue;
    const values = seriesCols.map((c, k) => {
      const cell = row[c.index];
      if (cell === undefined || cell === null || String(cell).trim() === "")
        return null;
      return series[k].isPercent ? parsePercent(cell) : parseNum(cell);
    });
    if (values.every((v) => v === null)) continue;
    if (isTimeSeries) {
      const mo = cellToMonth(row[labelCol.index], fallbackYear);
      if (mo) detectedMonths.push(mo);
      rows.push({ label: mo ?? rawLabel, values });
    } else {
      rows.push({ label: rawLabel, values });
    }
  }
  if (rows.length === 0) return null;
  if (isTimeSeries) rows.sort((a, b) => a.label.localeCompare(b.label));
  const month = isTimeSeries
    ? null
    : plan.monthGuess && /^\d{4}-\d{2}$/.test(plan.monthGuess)
      ? plan.monthGuess
      : null;
  const uniqMonths = [...new Set(detectedMonths)].sort();
  let chartHint = plan.chartHint ?? (isTimeSeries ? "line" : "bar");
  if (
    !plan.chartHint &&
    !isTimeSeries &&
    series.length === 1 &&
    rows.length >= 2 &&
    rows.length <= 8
  )
    chartHint = "donut";
  return {
    title:
      plan.genericTitle?.trim() || norm(header[labelCol.index]) || "추가 자료",
    labelName: norm(header[labelCol.index]) || (isTimeSeries ? "월" : "구분"),
    chartHint,
    series,
    rows,
    isTimeSeries,
    detectedMonths: uniqMonths,
    month,
    sourceFile,
    confidence: plan.confidence,
    notes: plan.notes ?? "",
  };
}
const titleKey = (t: string) => t.replace(/\s+/g, "").toLowerCase();
export function groupGenericByTitle(tables: GenericTable[]): GenericGroup[] {
  const byTitle = new Map<string, GenericTable[]>();
  for (const t of tables) {
    if (t.isTimeSeries || !t.month) continue;
    const k = titleKey(t.title);
    const arr = byTitle.get(k) ?? [];
    arr.push(t);
    byTitle.set(k, arr);
  }
  const groups: GenericGroup[] = [];
  for (const arr of byTitle.values()) {
    const months = [
      ...new Set(arr.map((t) => t.month!).filter(Boolean)),
    ].sort();
    if (months.length < 2) continue;
    const base = arr[0];
    const rowMap = new Map<string, Record<string, number | null>>();
    for (const t of arr) {
      if (!t.month) continue;
      for (const row of t.rows) {
        const rec = rowMap.get(row.label) ?? {};
        rec[t.month] = row.values[0] ?? null;
        rowMap.set(row.label, rec);
      }
    }
    groups.push({
      title: base.title,
      labelName: base.labelName,
      series: base.series,
      months,
      rows: [...rowMap.entries()].map(([label, byMonth]) => ({
        label,
        byMonth,
      })),
    });
  }
  return groups;
}
export function genericMonthSignals(tables: GenericTable[]): string[] {
  const months: string[] = [];
  for (const t of tables) {
    if (t.isTimeSeries) months.push(...t.detectedMonths);
    else if (t.month) months.push(t.month);
  }
  return [...new Set(months)].sort();
}
