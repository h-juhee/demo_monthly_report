export interface FilePreviewResult {
  name: string;
  type: string;
  typeLabel: string;
  month: string | null;
  summary: string;
  warnings: string[];
}
const isOptionalHint = (hint: string) => hint.includes("선택");
export function previewNeedsConfirmation(
  results: FilePreviewResult[] | null,
  hints: string[],
): boolean {
  if (!results) return false;
  return (
    results.some((r) => r.type === "unknown" || r.warnings.length > 0) ||
    hints.some((h) => !isOptionalHint(h))
  );
}
export function previewConfirmationSummary(
  results: FilePreviewResult[] | null,
  hints: string[],
): string[] {
  if (!results) return [];
  const items = results
    .filter((r) => r.type === "unknown" || r.warnings.length > 0)
    .map((r) => {
      if (r.type === "unknown") return `${r.name}: 인식 불가`;
      return `${r.name}: ${r.warnings.join(" · ")}`;
    });
  for (const hint of hints) {
    if (!isOptionalHint(hint)) items.push(hint);
  }
  return items;
}
