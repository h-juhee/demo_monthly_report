import { useState, memo } from "react";
import type {
  ValidationResult,
  ValidationCheck,
  CheckStatus,
} from "@/lib/analytics/validate";
const STATUS_ICON: Record<CheckStatus, string> = {
  pass: "✓",
  warn: "△",
  fail: "✗",
  skip: "–",
};
const STATUS_COLOR: Record<CheckStatus, string> = {
  pass: "var(--signal-positive, #16a34a)",
  warn: "var(--signal-warning, #d97706)",
  fail: "var(--signal-risk, #dc2626)",
  skip: "var(--color-text-faint, #aaa)",
};
const OVERALL_LABEL: Record<"pass" | "warn" | "fail", string> = {
  pass: "검증 통과",
  warn: "확인 필요",
  fail: "문제 발견",
};
const OVERALL_BG: Record<"pass" | "warn" | "fail", string> = {
  pass: "bg-green-50 border-green-200",
  warn: "bg-amber-50 border-amber-200",
  fail: "bg-red-50 border-red-200",
};
const OVERALL_TEXT: Record<"pass" | "warn" | "fail", string> = {
  pass: "text-green-700",
  warn: "text-amber-700",
  fail: "text-red-700",
};
function CheckRow({ check }: { check: ValidationCheck }) {
  const [open, setOpen] = useState(false);
  const color = STATUS_COLOR[check.status];
  return (
    <div className="border-b border-[var(--color-border-subtle)] last:border-0">
      <button
        className="flex w-full items-center gap-2 px-3 py-2 text-left hover:bg-[var(--color-surface-alt)] transition"
        onClick={() => check.evidence && setOpen((v) => !v)}
        disabled={!check.evidence}
      >
        <span
          className="shrink-0 w-4 text-center text-[13px] font-black"
          style={{ color }}
        >
          {STATUS_ICON[check.status]}
        </span>
        <span className="flex-1 text-[12px] font-semibold text-[var(--color-text-body)]">
          {check.label}
        </span>
        <span className="text-[11px] text-[var(--color-text-muted)]">
          {check.detail}
        </span>
        {check.evidence && (
          <span className="ml-1 text-[10px] text-[var(--color-text-faint)]">
            {open ? "▲" : "▼"}
          </span>
        )}
      </button>
      {open && check.evidence && (
        <div className="px-9 pb-2 text-[11px] text-[var(--color-text-muted)] bg-[var(--color-surface-alt)] font-mono break-all">
          {check.evidence}
        </div>
      )}
    </div>
  );
}
export const ValidationBadge = memo(function ValidationBadge({
  result,
}: {
  result: ValidationResult;
}) {
  const [expanded, setExpanded] = useState(false);
  const overall = result.overall as "pass" | "warn" | "fail";
  return (
    <div className="mx-auto max-w-[900px] px-4 pb-2">
      <button
        onClick={() => setExpanded((v) => !v)}
        aria-expanded={expanded}
        className={`flex w-full items-center gap-2 rounded-[var(--radius-sm)] border px-3 py-1.5 text-left transition hover:opacity-90 ${OVERALL_BG[overall]}`}
      >
        <span className={`text-[13px] font-black ${OVERALL_TEXT[overall]}`}>
          {STATUS_ICON[overall]} {OVERALL_LABEL[overall] ?? "검증 완료"}
        </span>
        <span className="text-[11px] text-[var(--color-text-muted)]">
          통과 {result.passCount} / 경고 {result.warnCount} / 오류{" "}
          {result.failCount}
        </span>
        <span
          className={`ml-auto text-[11px] font-semibold ${OVERALL_TEXT[overall]}`}
        >
          {expanded ? "접기 ▲" : "상세 ▼"}
        </span>
      </button>

      {expanded && (
        <div className="mt-1 rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-[var(--color-surface)] shadow-sm overflow-hidden">
          {result.checks.map((c) => (
            <CheckRow key={c.id} check={c} />
          ))}
        </div>
      )}
    </div>
  );
});
