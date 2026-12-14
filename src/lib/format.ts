export function wonShort(v: number): string {
  if (!Number.isFinite(v)) return "-";
  const abs = Math.abs(v);
  if (abs >= 100000000) {
    const eok = v / 100000000;
    return `${eok.toFixed(eok >= 10 ? 0 : 1)}억원`;
  }
  if (abs >= 10000)
    return `${Math.round(v / 10000).toLocaleString("ko-KR")}만원`;
  return `${Math.round(v).toLocaleString("ko-KR")}원`;
}
export function wonFull(v: number): string {
  if (!Number.isFinite(v)) return "-";
  return `${Math.round(v).toLocaleString("ko-KR")}원`;
}
export function pct(v: number, digits = 0): string {
  if (!Number.isFinite(v)) return "-";
  return `${(v * 100).toFixed(digits)}%`;
}
export function num(v: number): string {
  if (!Number.isFinite(v)) return "-";
  return v.toLocaleString("ko-KR");
}
