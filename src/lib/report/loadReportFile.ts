export interface LoadedReport {
  kind: string;
  report: Record<string, unknown>;
}
export const EMBED_ID = "__folio_data__";
function tryParse(s: string): LoadedReport | null {
  try {
    const o = JSON.parse(s) as Record<string, unknown>;
    if (
      o?.report &&
      (o.report as any).edition === "folio-v1" &&
      !/(?:https?:|javascript:|file:|\/\/[^\s]+\.)/i.test(JSON.stringify(o)) &&
      typeof o === "object" &&
      typeof o.kind === "string" &&
      o.report &&
      typeof o.report === "object"
    ) {
      return { kind: o.kind, report: o.report as Record<string, unknown> };
    }

    return null;
  } catch {
    return null;
  }
}
export function extractReportData(
  text: string,
  filename: string,
): LoadedReport | null {
  const looksJson =
    filename.toLowerCase().endsWith(".json") ||
    text.trimStart().startsWith("{");
  if (looksJson) {
    const r = tryParse(text);
    if (r) return r;
  }
  const m = text.match(
    new RegExp(`<script id="${EMBED_ID}"[^>]*>([\\s\\S]*?)<\\/script>`),
  );
  if (m) {
    const r = tryParse(m[1]);
    if (r) return r;
  }
  return null;
}
