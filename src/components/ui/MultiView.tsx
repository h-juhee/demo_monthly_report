import { useState, type ReactNode } from "react";
export interface ViewDef {
  key: string;
  label: string;
  node: ReactNode;
}
export function MultiViewPanel({
  title,
  caption,
  views,
  className = "",
}: {
  title: string;
  caption?: string;
  views: ViewDef[];
  className?: string;
}) {
  const [active, setActive] = useState(0);
  const v = views[active] ?? views[0];
  return (
    <div
      className={`avoid-break rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-[var(--shadow-sm)] ${className}`}
    >
      <div className="mb-2 flex items-start justify-between gap-2">
        <div>
          <h3 className="text-[14px] font-bold text-[var(--color-text)]">
            {title}
          </h3>
          {caption && (
            <p className="text-[11px] text-[var(--color-text-faint)]">
              {caption}
            </p>
          )}
        </div>
        {views.length > 1 && (
          <div className="no-print flex shrink-0 overflow-hidden rounded-[var(--radius-sm)] border border-[var(--color-border-strong)]">
            {views.map((vw, i) => (
              <button
                key={vw.key}
                onClick={() => setActive(i)}
                aria-pressed={i === active}
                className={`px-2.5 py-1 text-[11px] font-semibold transition ${i === active ? "bg-[var(--color-primary)] text-white" : "bg-white text-[var(--color-text-muted)]"}`}
              >
                {vw.label}
              </button>
            ))}
          </div>
        )}
      </div>
      <div>{v.node}</div>
    </div>
  );
}
export function MiniTable({
  head,
  rows,
  highlightFirstCol = false,
}: {
  head: string[];
  rows: (string | number | ReactNode)[][];
  highlightFirstCol?: boolean;
}) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-[12px]">
        <thead>
          <tr className="border-b border-[var(--color-border-strong)] text-[var(--color-text-muted)]">
            {head.map((h, i) => (
              <th
                key={i}
                className={`py-1.5 px-2 font-semibold ${i === 0 ? "text-left" : "text-right"}`}
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, ri) => (
            <tr
              key={ri}
              className="border-b border-[var(--color-divider,#EEE7DF)]"
            >
              {r.map((c, ci) => (
                <td
                  key={ci}
                  className={`py-1.5 px-2 ${ci === 0 ? `text-left ${highlightFirstCol ? "font-semibold" : ""} text-[var(--color-text)]` : "tnum text-right text-[var(--color-text)]"}`}
                >
                  {c}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
