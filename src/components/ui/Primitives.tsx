import type { ReactNode } from "react";
export function SectionTitle({
  index,
  title,
  subtitle,
  sublabel,
  badge,
}: {
  index: string;
  title: string;
  subtitle?: string;
  sublabel?: string;
  badge?: string;
  emoji?: string;
}) {
  return (
    <div className="mb-6 border-t-2 border-[var(--color-primary)] pt-4">
      <div className="flex items-end justify-between gap-3">
        <div>
          <p className="mb-1.5 text-[11px] font-semibold tracking-[0.06em] text-[var(--color-text-faint)]">
            {String(index).padStart(2, "0")}
            {sublabel ? ` · ${sublabel}` : ""}
          </p>
          <h2 className="text-[28px] font-black leading-tight tracking-[-0.04em] text-[var(--color-text)]">
            {title}
          </h2>
          {subtitle && (
            <p className="mt-1 text-[13px] text-[var(--color-text-muted)]">
              {subtitle}
            </p>
          )}
        </div>
        {badge && (
          <span className="shrink-0 self-end rounded-[9999px] border border-[var(--color-border)] bg-[var(--color-surface-alt)] px-3 py-1 text-[11px] font-bold tracking-wide text-[var(--color-text-muted)]">
            {badge}
          </span>
        )}
      </div>
    </div>
  );
}
const TONE_COLOR: Record<string, string> = {
  neutral: "var(--color-primary)",
  positive: "var(--signal-positive)",
  risk: "var(--signal-risk)",
  gold: "var(--signal-gold)",
};
export function StatCard({
  label,
  value,
  sub,
  tone = "neutral",
  icon,
  delta,
}: {
  label: string;
  value: ReactNode;
  sub?: string;
  tone?: "neutral" | "positive" | "risk" | "gold";
  icon?: ReactNode;
  delta?: {
    up: boolean;
    flat?: boolean;
    text: string;
  };
}) {
  return (
    <div
      className="avoid-break border-l-[3px] bg-[var(--color-surface)] px-5 py-4"
      style={{ borderLeftColor: TONE_COLOR[tone] }}
    >
      <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--color-text-faint)]">
        {icon && <span className="mr-1">{icon}</span>}
        {label}
      </div>
      <div
        className="tnum mt-2 whitespace-nowrap text-[32px] font-black leading-none tracking-tight"
        style={{ color: TONE_COLOR[tone] }}
      >
        {value}
      </div>
      <div className="mt-1.5 flex items-center gap-1.5">
        {delta && (
          <span
            className="tnum text-[11px] font-bold"
            style={{
              color: delta.flat
                ? "var(--color-text-faint)"
                : delta.up
                  ? "var(--signal-positive)"
                  : "var(--signal-risk)",
            }}
          >
            {delta.flat ? "–" : delta.up ? "▲" : "▼"} {delta.text}
          </span>
        )}
        {sub && (
          <span className="text-[11px] text-[var(--color-text-faint)]">
            {sub}
          </span>
        )}
      </div>
    </div>
  );
}
const SEV: Record<
  string,
  {
    color: string;
    bg: string;
    label: string;
  }
> = {
  positive: {
    color: "var(--signal-positive)",
    bg: "var(--signal-positive-bg)",
    label: "강점·기회",
  },
  risk: {
    color: "var(--signal-risk)",
    bg: "var(--signal-risk-bg)",
    label: "참고",
  },
  neutral: {
    color: "var(--color-primary)",
    bg: "var(--v5-accent-bg)",
    label: "현황",
  },
};
export function Callout({
  severity,
  title,
  children,
  icon,
}: {
  severity: "positive" | "risk" | "neutral";
  title: ReactNode;
  children: ReactNode;
  icon?: ReactNode;
}) {
  const s = SEV[severity];
  return (
    <div
      className="v5-card avoid-break overflow-hidden rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-xs)]"
      style={{ borderLeft: `4px solid ${s.color}` }}
    >
      <div className="mb-2 flex items-center gap-2">
        <span
          className="flex h-6 w-6 shrink-0 items-center justify-center rounded-[var(--radius-sm)] text-[12px]"
          style={{ background: s.bg, color: s.color }}
        >
          {icon ?? "●"}
        </span>
        <h3 className="text-[15.5px] font-bold leading-tight text-[var(--color-text)]">
          {title}
        </h3>
      </div>
      <div className="prose-body text-[14px] leading-relaxed text-[var(--color-text)]">
        {children}
      </div>
    </div>
  );
}
export function Chip({ children }: { children: ReactNode }) {
  return (
    <span className="inline-block rounded-[var(--radius-full,9999px)] border border-[var(--color-border-strong)] bg-[var(--color-surface)] px-3 py-1 text-[12px] font-semibold text-[var(--color-primary)]">
      {children}
    </span>
  );
}
export function Panel({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`avoid-break rounded-[4px] border border-[var(--color-border)] bg-[var(--color-surface)] p-6 ${className}`}
    >
      {children}
    </div>
  );
}
export function V5BarRow({
  label,
  value,
  max,
  unit = "",
  color = "var(--color-primary)",
  valueText,
  delay = 0,
}: {
  label: string;
  value: number;
  max: number;
  unit?: string;
  color?: string;
  valueText?: string;
  delay?: number;
}) {
  const pct = max > 0 ? Math.max(2, Math.round((value / max) * 100)) : 0;
  return (
    <div className="flex items-center gap-3 py-1">
      <span className="w-24 shrink-0 truncate text-[12.5px] font-semibold text-[var(--color-text-muted)]">
        {label}
      </span>
      <div className="v5-bar-track h-[22px] flex-1">
        <div
          className="v5-bar-fill h-full"
          style={{
            width: `${pct}%`,
            background: color,
            animationDelay: `${delay}s`,
          }}
        />
      </div>
      <span
        className="tnum w-20 shrink-0 text-right text-[12px] font-bold"
        style={{ color }}
      >
        {valueText ?? `${value.toLocaleString("ko-KR")}${unit}`}
      </span>
    </div>
  );
}
export function ActionCard({
  accent = "var(--color-primary)",
  dept,
  deptBg,
  type,
  typeBg,
  title,
  body,
  index,
}: {
  accent?: string;
  dept?: string;
  deptBg?: string;
  type?: string;
  typeBg?: string;
  title: ReactNode;
  body?: ReactNode;
  index?: number;
}) {
  return (
    <div
      className="v5-card avoid-break rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-xs)]"
      style={{ borderLeft: `4px solid ${accent}` }}
    >
      {(dept || type) && (
        <div className="mb-2 flex flex-wrap items-center gap-1.5">
          {dept && (
            <span
              className="rounded-[var(--radius-full,9999px)] px-2.5 py-0.5 text-[11px] font-bold"
              style={{
                background: deptBg ?? "var(--v5-accent-bg)",
                color: accent,
              }}
            >
              {dept}
            </span>
          )}
          {type && (
            <span
              className="rounded-[var(--radius-full,9999px)] px-2 py-0.5 text-[10px] font-bold"
              style={{
                background: typeBg ?? "var(--color-surface-alt)",
                color: "var(--color-text-muted)",
              }}
            >
              {type}
            </span>
          )}
        </div>
      )}
      <h4 className="flex gap-2 text-[15px] font-bold leading-snug text-[var(--color-text)]">
        {index != null && (
          <span
            className="tnum mt-px flex h-[19px] w-[19px] shrink-0 items-center justify-center rounded-[var(--radius-full,9999px)] text-[11px] font-extrabold"
            style={{ background: "var(--v5-accent-bg)", color: accent }}
          >
            {index}
          </span>
        )}
        <span>{title}</span>
      </h4>
      {body && (
        <p className="mt-1.5 text-[13px] leading-relaxed text-[var(--color-text-muted)]">
          {body}
        </p>
      )}
    </div>
  );
}
