export type Cell = string | number | null | undefined;
export function parseNum(cell: Cell): number | null {
  if (cell === null || cell === undefined) return null;
  if (typeof cell === "number") return Number.isFinite(cell) ? cell : null;
  const s = String(cell).trim();
  if (s === "" || s === "-" || s === "–" || s === "—") return null;
  const cleaned = s.replace(/,/g, "").replace(/\s/g, "");
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : null;
}
export function num0(cell: Cell): number {
  return parseNum(cell) ?? 0;
}
export function parsePercent(cell: Cell): number {
  if (cell === null || cell === undefined) return 0;
  if (typeof cell === "number") {
    return cell > 1 ? cell / 100 : cell;
  }
  const s = String(cell).trim();
  if (s === "" || s === "-") return 0;
  const hasPercent = s.includes("%");
  const n = Number(s.replace(/%/g, "").replace(/,/g, "").trim());
  if (!Number.isFinite(n)) return 0;
  return hasPercent || n > 1 ? n / 100 : n;
}
export function parseMonthLabel(text: string): string | null {
  const m = text.match(/(\d{4})\s*년\s*(\d{1,2})\s*월/);
  if (m) {
    const y = m[1];
    const mm = m[2].padStart(2, "0");
    return `${y}-${mm}`;
  }
  const m2 = text.match(/(20\d{2})[._-]?(0[1-9]|1[0-2])(?!\d)/);
  if (m2) return `${m2[1]}-${m2[2]}`;
  return null;
}
export function shortMonthLabel(iso: string): string {
  const m = iso.match(/^\d{4}-(\d{2})$/);
  if (!m) return iso;
  return `${Number(m[1])}월`;
}
export function nextMonth(iso: string): string {
  const m = iso.match(/^(\d{4})-(\d{2})$/);
  if (!m) return iso;
  let y = Number(m[1]);
  let mo = Number(m[2]) + 1;
  if (mo > 12) {
    mo = 1;
    y += 1;
  }
  return `${y}-${String(mo).padStart(2, "0")}`;
}
export function yearAgo(iso: string): string {
  const m = iso.match(/^(\d{4})-(\d{2})$/);
  if (!m) return iso;
  return `${Number(m[1]) - 1}-${m[2]}`;
}
export function isAggregateLabel(label: Cell): boolean {
  if (label === null || label === undefined) return false;
  const s = String(label).trim();
  return /합계|평균|총계|소계|총합|전체\s*합/.test(s);
}
