import { LAW_HARD, TONE, ADVISORY, type Term } from "./terms";
const norm = (s: string) => s.normalize("NFC").replace(/\\[ntr]/g, " ");
function bodyText(obj: { complianceNotes?: unknown }): string {
  return norm(JSON.stringify({ ...obj, complianceNotes: [] }));
}
function fullText(obj: unknown): string {
  return norm(JSON.stringify(obj));
}
function hits(haystack: string, terms: Term[]): Term[] {
  const seen = new Set<string>();
  const out: Term[] = [];
  for (const t of terms) {
    if (seen.has(t.term)) continue;
    if (t.re.test(haystack)) {
      seen.add(t.term);
      out.push(t);
    }
  }
  return out;
}
export function complianceViolations(obj: {
  complianceNotes?: unknown;
}): string[] {
  const out = new Set<string>();
  for (const t of hits(fullText(obj), LAW_HARD)) out.add(t.term);
  for (const t of hits(bodyText(obj), TONE)) out.add(t.term);
  return [...out];
}
export function lawHardViolations(obj: {
  complianceNotes?: unknown;
}): string[] {
  return hits(fullText(obj), LAW_HARD).map((t) => t.term);
}
export function complianceWarnings(obj: {
  complianceNotes?: unknown;
}): string[] {
  const out: string[] = [];
  for (const t of hits(fullText(obj), LAW_HARD))
    out.push(
      `의료광고법 주의: '${t.term}'${t.law ? ` (${t.law})` : ""} 표현이 포함되어 있습니다. 검토하세요.`,
    );
  for (const t of hits(bodyText(obj), TONE))
    out.push(
      `톤 주의: 부정·과장 표현 '${t.term}'이(가) 포함되어 있습니다. 긍정·사실 기반으로 다듬으세요.`,
    );
  for (const t of hits(bodyText(obj), ADVISORY))
    out.push(
      `검토 권장: '${t.term}'${t.law ? ` (${t.law})` : ""} 관련 표현 — 의료광고법 맥락을 확인하세요.`,
    );
  return out;
}
export function scanTextViolations(text: string): string[] {
  const h = norm(text);
  const out = new Set<string>();
  for (const t of hits(h, LAW_HARD)) out.add(t.term);
  for (const t of hits(h, TONE)) out.add(t.term);
  return [...out];
}
export function notesHaveLawTerms(notes: unknown): boolean {
  return hits(norm(JSON.stringify(notes ?? [])), LAW_HARD).length > 0;
}
const EXPORT_SKIP = new Set(["1위/No.1"]);
export function scanExportText(text: string): string[] {
  const h = norm(text);
  const out = new Set<string>();
  for (const t of LAW_HARD) {
    if (EXPORT_SKIP.has(t.term)) continue;
    if (t.re.test(h)) out.add(t.term);
  }
  return [...out];
}
export function scanUserContent(
  items: {
    text: string;
    source: string;
  }[],
): {
  term: string;
  source: string;
}[] {
  const out: {
    term: string;
    source: string;
  }[] = [];
  const seen = new Set<string>();
  for (const it of items) {
    if (!it.text) continue;
    const h = norm(it.text);
    for (const t of LAW_HARD) {
      if (!t.re.test(h)) continue;
      const k = `${t.term}|${it.source}`;
      if (seen.has(k)) continue;
      seen.add(k);
      out.push({ term: t.term, source: it.source });
    }
  }
  return out;
}
