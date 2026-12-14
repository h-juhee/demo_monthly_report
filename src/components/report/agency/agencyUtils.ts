import type { AgencyReport } from "@/types/agency";
export const fmtRange = (from: string, to: string) =>
  from === to
    ? from.replace("-", ".")
    : `${from.replace("-", ".")} ~ ${to.replace("-", ".")}`;
export const periodBadge = (from: string, to: string) =>
  from === to
    ? from.replace("-", ".")
    : `${from.replace("-", ".")} → ${to.replace("-", ".")}`;
export const shortMonth = (iso: string) => {
  const m = iso.match(/^\d{4}-(\d{2})$/);
  return m ? `${Number(m[1])}월` : iso;
};
export const deltaText = (curr: number | null, prev: number | null) => {
  if (curr === null || prev === null || prev === 0) return "";
  const d = Math.round(((curr - prev) / prev) * 100);
  if (d >= 100)
    return `전월 대비 ${(curr / prev).toFixed(1).replace(/\.0$/, "")}배`;
  return `전월 대비 ${d >= 0 ? "+" : ""}${d}%`;
};
export function activeAgencySections(report: AgencyReport): string[] {
  const hasBooking = !!report.booking?.metrics?.curr;
  const hasPlace = report.dataset.months.some((m) => m.place && m.place.length);
  const hasContract = report.metrics.monthly.some(
    (m) => m.contracts.length > 0,
  );
  const hasExec =
    (report.contractCheck?.comparable?.length ?? 0) > 0 ||
    !!report.executionItems?.length ||
    (report.blogStatus?.length ?? 0) > 0 ||
    (report.designWork?.totalTasks ?? 0) > 0 ||
    (report.blogPosts?.length ?? 0) > 0 ||
    (report.viralPosts?.length ?? 0) > 0 ||
    (report.commentPosts?.length ?? 0) > 0 ||
    (report.reviewPosts?.length ?? 0) > 0 ||
    hasPlace ||
    !!report.blogRank?.length ||
    (report.reviewImages?.length ?? 0) > 0 ||
    (report.receiptImages?.length ?? 0) > 0 ||
    (report.designImages?.length ?? 0) > 0;
  const out: string[] = [];
  if (hasBooking || !!report.revenue) out.push("performance");
  if (hasContract) out.push("contract");
  if (hasExec) out.push("execution");
  out.push("direction");
  return out;
}
export const agencySecNo = (report: AgencyReport, key: string): string => {
  const i = activeAgencySections(report).indexOf(key);
  return i >= 0 ? String(i + 1).padStart(2, "0") : "";
};
