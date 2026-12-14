const KEY = "folio:report";
export function saveReportData(data: unknown) {
  sessionStorage.setItem(KEY, JSON.stringify(data));
}
export function loadReportRaw() {
  return sessionStorage.getItem(KEY);
}
