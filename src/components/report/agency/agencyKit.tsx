import type { ReactNode } from "react";
export function AgencySectionHead({
  sublabel,
  title,
  subtitle,
  badge,
}: {
  sublabel: string;
  title: string;
  subtitle?: ReactNode;
  badge?: string;
}) {
  return (
    <div className="mb-7">
      <div className="flex items-end justify-between gap-3">
        <div className="min-w-0">
          <div className="mb-2 text-[11px] font-extrabold uppercase tracking-[0.18em] text-[var(--color-text-faint)]">
            {sublabel}
          </div>
          <h2 className="text-[clamp(24px,3.4vw,32px)] font-black leading-[1.08] tracking-[-0.03em] text-[var(--color-text)]">
            {title}
          </h2>
          {subtitle && (
            <p className="mt-1.5 text-[13px] text-[var(--color-text-muted)]">
              {subtitle}
            </p>
          )}
        </div>
        {badge && (
          <span className="shrink-0 self-end whitespace-nowrap rounded-full border border-[var(--color-border-strong)] bg-[var(--color-surface-alt)] px-3 py-1 text-[11px] font-bold tracking-wide text-[var(--color-text-muted)]">
            {badge}
          </span>
        )}
      </div>
      <div className="mt-4 h-px w-full bg-[var(--color-border)]" />
    </div>
  );
}
