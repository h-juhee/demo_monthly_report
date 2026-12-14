import { Sensitive } from "@/components/ui/Mask";
export interface PlaceKw {
  keyword: string;
  ranks: (number | null)[];
  bestRank: number | null;
  lastRank: number | null;
}
export interface PlaceMonth {
  month: string;
  place: PlaceKw[];
}
const monthLabel = (iso: string) => {
  const m = iso.match(/^\d{4}-(\d{2})$/);
  return m ? `${Number(m[1])}월` : iso;
};
function tier(r: number | null | undefined) {
  if (r == null || r <= 0)
    return {
      bg: "var(--color-surface-alt)",
      fg: "var(--color-text-faint)",
      b: "var(--color-border)",
    };
  if (r <= 3)
    return { bg: "var(--signal-positive)", fg: "#fff", b: "transparent" };
  if (r <= 5)
    return { bg: "var(--signal-gold,#c79a3b)", fg: "#fff", b: "transparent" };
  if (r <= 10)
    return { bg: "var(--color-secondary)", fg: "#fff", b: "transparent" };
  return {
    bg: "var(--color-surface)",
    fg: "var(--color-text-muted)",
    b: "var(--color-border-strong)",
  };
}
const Legend = ({
  c,
  t,
  border,
}: {
  c: string;
  t: string;
  border?: boolean;
}) => (
  <span className="flex items-center gap-1">
    <span
      className="h-2.5 w-2.5 rounded-[2px]"
      style={{
        background: c,
        border: border ? "1px solid var(--color-border-strong)" : undefined,
      }}
    />
    {t}
  </span>
);
const Tiers = () => (
  <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] text-[var(--color-text-muted)]">
    <Legend c="var(--signal-positive)" t="1~3위" />
    <Legend c="var(--signal-gold,#c79a3b)" t="4~5위" />
    <Legend c="var(--color-secondary)" t="6~10위" />
    <Legend c="var(--color-surface)" t="11위~" border />
    <span className="text-[var(--color-text-faint)]">
      셀 숫자=그날 순위 · 빈칸=데이터 없음
    </span>
  </div>
);
const sortKw = (items: PlaceKw[]) =>
  [...items].sort(
    (a, b) =>
      (a.lastRank ?? 99) - (b.lastRank ?? 99) ||
      (a.bestRank ?? 99) - (b.bestRank ?? 99),
  );
function daysHeld(
  ranks: (number | null)[] | undefined,
  target: number,
): number {
  return (ranks ?? []).filter(
    (r): r is number => r != null && r > 0 && r <= target,
  ).length;
}
function daysAtBest(
  ranks: (number | null)[] | undefined,
  best: number | null,
): number {
  if (best == null) return 0;
  return (ranks ?? []).filter((r) => r === best).length;
}
function lastDayWithData(ranks: (number | null)[] | undefined): number {
  const arr = ranks ?? [];
  for (let i = arr.length - 1; i >= 0; i--) {
    const v = arr[i];
    if (v != null && v > 0) return i + 1;
  }
  return 0;
}
function MonthHeatmap({
  label,
  items,
  target,
}: {
  label: string;
  items: PlaceKw[];
  target: number;
}) {
  const sorted = sortKw(items);
  const maxDays = Math.max(0, ...sorted.map((p) => lastDayWithData(p.ranks)));
  const days = Array.from({ length: maxDays }, (_, d) => d + 1);
  return (
    <div>
      <div className="mb-1.5 flex items-center gap-2">
        <span className="rounded-full bg-[var(--color-primary)] px-2 py-0.5 text-[11px] font-bold text-white">
          {label}
        </span>
        <span className="text-[10px] text-[var(--color-text-faint)]">
          일자별 순위
        </span>
      </div>
      <div
        className="mb-1 hidden items-center gap-px sm:flex"
        style={{ paddingLeft: 140 }}
      >
        {days.map((d) => (
          <span
            key={d}
            className="min-w-0 flex-1 text-center text-[8px] leading-none text-[var(--color-text-faint)]"
          >
            {d === 1 || d % 5 === 0 || d === maxDays ? d : ""}
          </span>
        ))}
      </div>
      <div className="flex flex-col gap-1.5">
        {sorted.map((p, i) => {
          const held = daysHeld(p.ranks, target);
          const atBest = daysAtBest(p.ranks, p.bestRank);
          return (
            <div key={i} className="flex items-center gap-px">
              <div className="w-[110px] shrink-0 pr-2 sm:w-[140px]">
                <div className="line-clamp-2 text-[11px] font-bold leading-tight text-[var(--color-text)] sm:truncate">
                  <Sensitive>{p.keyword}</Sensitive>
                </div>
                <div className="text-[9px] leading-tight text-[var(--color-text-muted)]">
                  {p.bestRank != null
                    ? `${p.bestRank}위 도달(총 ${atBest}일)`
                    : "-"}{" "}
                  · 말일 {p.lastRank != null ? `${p.lastRank}위` : "-"}
                </div>
                {held > 0 && (
                  <div className="mt-0.5 inline-block rounded-[3px] bg-[var(--signal-positive)] px-1 py-[1px] text-[9px] font-extrabold leading-tight text-white">
                    {target}위 이상 {held}일 유지
                  </div>
                )}
              </div>
              <div className="flex min-w-0 flex-1 items-center gap-px">
                {days.map((d) => {
                  const r = p.ranks?.[d - 1] ?? null;
                  const t = tier(r);
                  return (
                    <span
                      key={d}
                      className="flex h-5 min-w-0 flex-1 items-center justify-center rounded-[2px] text-[8px] font-bold leading-none tabular-nums"
                      style={{
                        background: t.bg,
                        color: t.fg,
                        border: `1px solid ${t.b}`,
                      }}
                    >
                      {r != null && r > 0 ? r : ""}
                    </span>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
function CompactMonths({ months }: { months: PlaceMonth[] }) {
  const kws = [
    ...new Set(months.flatMap((m) => m.place.map((p) => p.keyword))),
  ];
  const latest = months[months.length - 1];
  const rankOf = (kw: string, m: PlaceMonth) =>
    m.place.find((p) => p.keyword === kw);
  kws.sort(
    (a, b) =>
      (rankOf(a, latest)?.lastRank ?? 99) - (rankOf(b, latest)?.lastRank ?? 99),
  );
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-2" style={{ paddingLeft: 120 }}>
        {months.map((m) => (
          <div
            key={m.month}
            className="flex-1 text-center text-[11px] font-bold text-[var(--color-primary)]"
          >
            {monthLabel(m.month)}
          </div>
        ))}
      </div>
      {kws.map((kw, i) => (
        <div key={i} className="flex items-center gap-2">
          <div className="line-clamp-2 w-[120px] shrink-0 text-[12px] font-semibold text-[var(--color-text)] sm:truncate">
            <Sensitive>{kw}</Sensitive>
          </div>
          {months.map((m) => {
            const p = rankOf(kw, m);
            const t = tier(p?.lastRank ?? null);
            return (
              <div key={m.month} className="flex-1 text-center">
                {p?.lastRank != null ? (
                  <span
                    className="inline-block rounded-[var(--radius-sm)] px-2 py-0.5 text-[12px] font-bold tabular-nums"
                    style={{
                      background: t.bg,
                      color: t.fg,
                      border: `1px solid ${t.b}`,
                    }}
                  >
                    {p.lastRank}위
                  </span>
                ) : (
                  <span className="text-[11px] text-[var(--color-text-faint)]">
                    -
                  </span>
                )}
                {p?.bestRank != null && (
                  <div className="mt-0.5 text-[9px] text-[var(--color-text-faint)]">
                    {p.bestRank}위 도달
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}
export function PlaceCalendar({
  months,
  target = 5,
}: {
  months: PlaceMonth[];
  target?: number;
}) {
  const withPlace = months.filter((m) => m.place && m.place.length);
  if (!withPlace.length) return null;
  const anyDaily = withPlace.some((m) =>
    m.place.some((p) => (p.ranks?.length ?? 0) > 2),
  );
  if (!anyDaily) {
    return (
      <>
        <CompactMonths months={withPlace} />
        <Tiers />
      </>
    );
  }
  return (
    <div className="flex flex-col gap-4">
      {withPlace.map((m) => (
        <MonthHeatmap
          key={m.month}
          label={monthLabel(m.month)}
          items={m.place}
          target={target}
        />
      ))}
      <Tiers />
    </div>
  );
}
