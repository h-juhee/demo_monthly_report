import { memo } from "react";
import type {
  BookingReport,
  BookingMetrics,
  BookingMonth,
} from "@/types/booking";
import { SectionTitle, StatCard, Panel } from "@/components/ui/Primitives";
import { EditableText } from "@/components/ui/Editable";
import { num } from "@/lib/format";
const fmtRange = (from: string, to: string) =>
  from === to
    ? from.replace("-", ".")
    : `${from.replace("-", ".")} ~ ${to.replace("-", ".")}`;
const shortMonth = (iso: string) => {
  const m = iso.match(/^\d{4}-(\d{2})$/);
  return m ? `${Number(m[1])}월` : iso;
};
const pct = (v: number) => (v >= 1 ? "전건" : `${Math.round(v * 100)}%`);
const dPct = (c: number, p: number) => {
  if (p <= 0) return "";
  const r = Math.round(((c - p) / p) * 100);
  if (r >= 100) return `${(c / p).toFixed(1).replace(/\.0$/, "")}배`;
  return `${r >= 0 ? "+" : ""}${r}%`;
};
function MultiMonthTable({
  allMonths,
  rows,
}: {
  allMonths: BookingMonth[];
  rows: {
    label: string;
    getValue: (m: BookingMonth) => number;
    positiveUp?: boolean;
  }[];
}) {
  const last = allMonths.length - 1;
  const accent = "#3182f6";
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-[12.5px]">
        <thead>
          <tr>
            <th className="w-[100px] pb-2 pr-4 text-left text-[11px] font-semibold text-[var(--color-text-muted)]">
              지표
            </th>
            {allMonths.map((m, i) => (
              <th
                key={m.month}
                className="pb-2 px-3 text-right text-[11px] font-bold"
                style={{
                  color: i === last ? accent : "var(--color-text-muted)",
                }}
              >
                {shortMonth(m.month)}
                {i === last && (
                  <span
                    className="ml-1 rounded-full px-1 py-px text-[9px] font-bold text-white"
                    style={{ background: accent }}
                  >
                    당월
                  </span>
                )}
              </th>
            ))}
            <th className="pb-2 pl-3 text-right text-[11px] font-semibold text-[var(--color-text-muted)]">
              전월대비
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => {
            const currVal = row.getValue(allMonths[last]);
            const prevVal =
              last >= 1 ? row.getValue(allMonths[last - 1]) : null;
            const delta = prevVal !== null ? dPct(currVal, prevVal) : "";
            const isPositive =
              prevVal !== null
                ? row.positiveUp !== false
                  ? currVal >= prevVal
                  : currVal <= prevVal
                : false;
            return (
              <tr
                key={row.label}
                className="border-t border-[var(--color-border)]"
              >
                <td className="py-2 pr-4 text-[11.5px] text-[var(--color-text-muted)]">
                  {row.label}
                </td>
                {allMonths.map((m, i) => (
                  <td
                    key={m.month}
                    className="py-2 px-3 text-right tabular-nums"
                    style={{
                      fontWeight: i === last ? 800 : 400,
                      color:
                        i === last
                          ? "var(--color-text)"
                          : "var(--color-text-muted)",
                    }}
                  >
                    {num(row.getValue(m))}
                  </td>
                ))}
                <td className="py-2 pl-3 text-right text-[11px]">
                  {delta ? (
                    <span
                      className={`font-bold ${isPositive ? "text-[var(--signal-positive)]" : "text-[var(--color-text-faint)]"}`}
                    >
                      {delta}
                    </span>
                  ) : (
                    <span className="text-[var(--color-text-faint)]">—</span>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
export interface BarRow {
  label: string;
  prev: number;
  curr: number;
  delta: string;
  up?: boolean;
}
export const MonthSplitBars = memo(function MonthSplitBars({
  rows,
  prevLabel,
  currLabel,
  hasPrev,
  ranked,
  unit = "건",
  accent = "#3182f6",
}: {
  rows: BarRow[];
  prevLabel: string;
  currLabel: string;
  hasPrev: boolean;
  ranked?: boolean;
  unit?: string;
  accent?: string;
}) {
  const order = (isCurr: boolean) => {
    const items = rows.map((r) => ({ ...r, value: isCurr ? r.curr : r.prev }));
    return ranked ? [...items].sort((a, b) => b.value - a.value) : items;
  };
  const card = (isCurr: boolean) => {
    const items = order(isCurr);
    const max = Math.max(...items.map((i) => i.value), 1);
    const barColor = isCurr ? accent : "var(--color-border-strong)";
    return (
      <div
        className={`flex-1 rounded-[var(--radius-md)] border p-4 ${isCurr ? "bg-[var(--color-surface)]" : "border-[var(--color-border)] bg-[var(--color-surface-alt)]"}`}
        style={isCurr ? { borderColor: accent, borderWidth: 2 } : undefined}
      >
        <div
          className="mb-3 flex items-center gap-1.5 text-[13px] font-bold"
          style={{ color: isCurr ? accent : "var(--color-text-muted)" }}
        >
          {isCurr ? currLabel : prevLabel}
          {isCurr && hasPrev && (
            <span
              className="rounded-full px-1.5 py-[1px] text-[10px] font-bold text-white"
              style={{ background: accent }}
            >
              당월
            </span>
          )}
        </div>
        <div className="flex flex-col gap-2.5">
          {items.map((it, i) => (
            <div key={i} className="flex items-center gap-2">
              {ranked && (
                <span
                  className="w-4 shrink-0 text-center text-[11px] font-bold"
                  style={{ color: isCurr ? accent : "var(--color-text-faint)" }}
                >
                  {i + 1}
                </span>
              )}
              <span
                className="w-[78px] shrink-0 truncate text-[11.5px] text-[var(--color-text-muted)]"
                title={it.label}
              >
                {it.label}
              </span>
              <div className="h-2 flex-1 overflow-hidden rounded-full bg-[var(--color-surface-alt)]">
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${Math.max(4, Math.round((it.value / max) * 100))}%`,
                    background: barColor,
                  }}
                />
              </div>
              <span className="flex w-[58px] shrink-0 items-baseline justify-end gap-0.5">
                <span
                  className="tabular-nums text-[13px] font-extrabold"
                  style={{
                    color: isCurr
                      ? "var(--color-text)"
                      : "var(--color-text-muted)",
                  }}
                >
                  {num(it.value)}
                </span>
                <span className="text-[10px] text-[var(--color-text-faint)]">
                  {unit}
                </span>
              </span>
              {isCurr && hasPrev && it.delta && (
                <span
                  className={`w-7 shrink-0 text-right text-[10px] font-bold ${it.up ? "text-[var(--signal-positive)]" : "text-[var(--color-text-faint)]"}`}
                >
                  {it.delta}
                </span>
              )}
            </div>
          ))}
        </div>
      </div>
    );
  };
  return (
    <div className="flex flex-col sm:flex-row gap-3">
      {hasPrev && card(false)}
      {card(true)}
    </div>
  );
});
export const BookingHeadline = memo(function BookingHeadline({
  metrics,
}: {
  metrics: BookingMetrics;
}) {
  const { curr: c } = metrics;
  if (!c) return null;
  const allMonths: BookingMonth[] = metrics.allMonths?.length
    ? metrics.allMonths
    : [metrics.prev, c].filter((m): m is BookingMonth => !!m);
  const last = allMonths.length - 1;
  const inlineRate = (v: number, t: number) =>
    t > 0 ? (v >= t ? "전건" : `${Math.round((v / t) * 100)}%`) : "—";
  const MC: {
    key: "requests" | "visited" | "cancelled";
    label: string;
    icon: string;
    color: string;
  }[] = [
    {
      key: "requests",
      label: "총 신청",
      icon: "🗓️",
      color: "var(--color-primary)",
    },
    {
      key: "visited",
      label: "내원 확정",
      icon: "✅",
      color: "var(--signal-positive)",
    },
    { key: "cancelled", label: "취소 · 노쇼", icon: "✖️", color: "#dc2626" },
  ];
  const rangeLabel =
    allMonths.length > 1
      ? `${shortMonth(allMonths[0].month)} → ${shortMonth(allMonths[last].month)}`
      : shortMonth(allMonths[0].month);
  return (
    <div className="mb-4 rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-[var(--shadow-sm)]">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="flex items-center gap-2 text-[14px] font-bold text-[var(--color-text)]">
          🗓️ 예약 퍼널 — 신청 · 내원 · 취소
        </h3>
        {allMonths.length > 1 && (
          <span className="rounded-full border border-[var(--color-border-strong)] bg-[var(--color-surface-alt)] px-3 py-1 text-[11px] font-bold text-[var(--color-primary)]">
            {rangeLabel}
          </span>
        )}
      </div>
      <div className="flex flex-col sm:flex-row gap-3">
        {allMonths.map((m, i) => {
          const isCurr = i === last;
          return (
            <div
              key={m.month}
              className={`flex-1 rounded-[var(--radius-md)] border p-4 ${isCurr ? "bg-[var(--color-surface)]" : "border-[var(--color-border)] bg-[var(--color-surface-alt)]"}`}
              style={
                isCurr
                  ? { borderColor: "var(--color-primary)", borderWidth: 2 }
                  : undefined
              }
            >
              <div
                className={`mb-3 flex items-center gap-1.5 text-[13px] font-bold ${isCurr ? "text-[var(--color-primary)]" : "text-[var(--color-text-muted)]"}`}
              >
                {shortMonth(m.month)}
                {isCurr && allMonths.length > 1 && (
                  <span className="rounded-full bg-[var(--color-primary)] px-1.5 py-[1px] text-[10px] font-bold text-white">
                    당월
                  </span>
                )}
              </div>
              <div className="grid grid-cols-3 gap-2">
                {MC.map((mt) => (
                  <div
                    key={mt.key}
                    className="rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5 py-3"
                  >
                    <div className="flex items-center gap-1 text-[10.5px] font-semibold text-[var(--color-text-muted)]">
                      <span className="text-[11px]">{mt.icon}</span>
                      {mt.label}
                    </div>
                    <div className="mt-2 flex items-baseline gap-0.5">
                      <span
                        className="tabular-nums text-[21px] font-black leading-none"
                        style={{ color: mt.color }}
                      >
                        {num(m[mt.key])}
                      </span>
                      <span className="text-[10px] text-[var(--color-text-muted)]">
                        건
                      </span>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-3 flex gap-4 border-t border-[var(--color-border)] pt-2.5 text-[11px] text-[var(--color-text-muted)]">
                <span>
                  완료율{" "}
                  <b
                    className={
                      isCurr
                        ? "text-[var(--color-primary)]"
                        : "text-[var(--color-text)]"
                    }
                  >
                    {inlineRate(m.visited, m.requests)}
                  </b>
                </span>
                <span>
                  취소율{" "}
                  <b
                    className={
                      isCurr
                        ? "text-[var(--color-primary)]"
                        : "text-[var(--color-text)]"
                    }
                  >
                    {inlineRate(m.cancelled, m.requests)}
                  </b>
                </span>
              </div>
            </div>
          );
        })}
      </div>
      {c.requests < 30 && (
        <p className="mt-3 text-[11px] text-[var(--color-text-faint)]">
          ※ 당월 예약 {num(c.requests)}건으로 표본이 적어, 비율보다 건수
          흐름으로 보시길 권합니다.
        </p>
      )}
    </div>
  );
});
export const BookingPerformance = memo(function BookingPerformance({
  metrics,
  hideFunnel,
  hideInflow,
  edits,
}: {
  metrics: BookingMetrics;
  hideFunnel?: boolean;
  hideInflow?: boolean;
  edits?: Record<string, string> | null;
}) {
  const { curr, prev } = metrics;
  if (!curr) return null;
  const cur = shortMonth(metrics.currentMonth);
  const pmo = metrics.previousMonth
    ? shortMonth(metrics.previousMonth)
    : "전월";
  const allMonths: BookingMonth[] = metrics.allMonths?.length
    ? metrics.allMonths
    : [prev, curr].filter((m): m is BookingMonth => !!m);
  const isMulti = allMonths.length >= 3;
  const countRows: BarRow[] = prev
    ? [
        {
          label: "예약 신청",
          prev: prev.requests,
          curr: curr.requests,
          delta: dPct(curr.requests, prev.requests),
          up: curr.requests > prev.requests,
        },
        {
          label: "내원(이용완료)",
          prev: prev.visited,
          curr: curr.visited,
          delta: dPct(curr.visited, prev.visited),
          up: curr.visited > prev.visited,
        },
        {
          label: "취소/노쇼",
          prev: prev.cancelled,
          curr: curr.cancelled,
          delta: dPct(curr.cancelled, prev.cancelled),
          up: curr.cancelled < prev.cancelled,
        },
      ]
    : [];
  const curReasons = curr.cancelReasons ?? [];
  const prevReasons = prev?.cancelReasons ?? [];
  const reasonNames = [
    ...new Set([
      ...prevReasons.map((r) => r.name),
      ...curReasons.map((r) => r.name),
    ]),
  ];
  const showReasons = reasonNames.length >= 1 && curr.cancelled > 0;
  const reasonRows: BarRow[] = showReasons
    ? reasonNames.map((n) => {
        const c = curReasons.find((r) => r.name === n)?.count ?? 0;
        const p = prevReasons.find((r) => r.name === n)?.count ?? 0;
        return {
          label: n,
          prev: p,
          curr: c,
          delta: prev ? `${c - p >= 0 ? "+" : ""}${c - p}` : `${c}`,
          up: c < p,
        };
      })
    : [];
  const buckets = [
    ...new Set([
      ...(prev?.inflow ?? []).map((x) => x.bucket),
      ...curr.inflow.map((x) => x.bucket),
    ]),
  ];
  const inflowRows: BarRow[] = buckets.map((b) => {
    const c = curr.inflow.find((x) => x.bucket === b)?.count ?? 0;
    const p = prev?.inflow.find((x) => x.bucket === b)?.count ?? 0;
    return {
      label: b,
      prev: p,
      curr: c,
      delta: prev ? `${c - p >= 0 ? "+" : ""}${c - p}` : `${c}`,
      up: c > p,
    };
  });
  const curProducts = curr.products ?? [];
  const prevProducts = prev?.products ?? [];
  const productNames = [
    ...new Set([
      ...prevProducts.map((p) => p.name),
      ...curProducts.map((p) => p.name),
    ]),
  ];
  const showProducts = productNames.length >= 1;
  const productRowsAll: BarRow[] = showProducts
    ? productNames.map((n) => {
        const c = curProducts.find((p) => p.name === n)?.count ?? 0;
        const p = prevProducts.find((x) => x.name === n)?.count ?? 0;
        return {
          label: n,
          prev: p,
          curr: c,
          delta: prev ? `${c - p >= 0 ? "+" : ""}${c - p}` : `${c}`,
          up: c > p,
        };
      })
    : [];
  const productRows = [...productRowsAll]
    .sort((a, b) => b.curr - a.curr)
    .slice(0, 5);
  const allProductNames = isMulti
    ? [
        ...new Set(
          allMonths.flatMap((m) => (m.products ?? []).map((p) => p.name)),
        ),
      ]
        .sort(
          (a, b) =>
            (curr.products?.find((p) => p.name === b)?.count ?? 0) -
            (curr.products?.find((p) => p.name === a)?.count ?? 0),
        )
        .slice(0, 5)
    : [];
  const allBuckets = isMulti
    ? [
        ...new Set(allMonths.flatMap((m) => m.inflow.map((x) => x.bucket))),
      ].sort(
        (a, b) =>
          (curr.inflow.find((x) => x.bucket === b)?.count ?? 0) -
          (curr.inflow.find((x) => x.bucket === a)?.count ?? 0),
      )
    : [];
  return (
    <>
      {!hideFunnel && (
        <Panel>
          <h3 className="mb-1 text-[14px] font-bold text-[var(--color-text)]">
            예약 퍼널 — 신청 → 내원 → 취소
            {!isMulti && (prev ? ` (${pmo} → ${cur})` : ` (${cur})`)}
          </h3>
          <p className="mb-3 text-[11px] text-[var(--color-text-faint)]">
            <EditableText
              k="cap.bookingFunnel"
              edits={edits}
              def="예약 신청일 기준. 내원=이용완료, 완료율=내원÷신청, 취소율=취소÷신청."
            />
          </p>
          {isMulti ? (
            <>
              <MultiMonthTable
                allMonths={allMonths}
                rows={[
                  { label: "예약 신청", getValue: (m) => m.requests },
                  { label: "내원(이용완료)", getValue: (m) => m.visited },
                  {
                    label: "취소/노쇼",
                    getValue: (m) => m.cancelled,
                    positiveUp: false,
                  },
                ]}
              />
              <div className="mt-3 flex flex-wrap gap-3 border-t border-[var(--color-border)] pt-2.5 text-[11.5px] text-[var(--color-text-muted)]">
                <span>
                  당월 완료율{" "}
                  <b className="text-[var(--color-primary)]">
                    {pct(metrics.completionRateCurr)}
                  </b>
                </span>
                <span>
                  당월 취소율{" "}
                  <b className="text-[var(--color-text)]">
                    {pct(metrics.cancelRateCurr)}
                  </b>
                </span>
              </div>
            </>
          ) : prev ? (
            <>
              <MonthSplitBars
                rows={countRows}
                prevLabel={pmo}
                currLabel={cur}
                hasPrev
              />
              <div className="mt-4 flex flex-wrap gap-2.5 border-t border-[var(--color-border)] pt-3">
                <div className="min-w-[130px] flex-1 rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-[var(--color-surface-alt)] px-3 py-2">
                  <span className="block text-[11px] text-[var(--color-text-faint)]">
                    완료율
                  </span>
                  <span className="text-[14px] font-extrabold text-[var(--color-text)]">
                    {pct(metrics.completionRatePrev)} →{" "}
                    {pct(metrics.completionRateCurr)}
                  </span>
                </div>
                <div className="min-w-[130px] flex-1 rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-[var(--color-surface-alt)] px-3 py-2">
                  <span className="block text-[11px] text-[var(--color-text-faint)]">
                    취소율
                  </span>
                  <span className="text-[14px] font-extrabold text-[var(--color-text)]">
                    {pct(metrics.cancelRatePrev)} →{" "}
                    {pct(metrics.cancelRateCurr)}
                  </span>
                </div>
              </div>
            </>
          ) : (
            <div className="flex flex-wrap gap-3 text-[13px]">
              <span>
                예약 신청{" "}
                <b className="text-[var(--color-primary)]">
                  {num(curr.requests)}건
                </b>
              </span>
              <span>
                내원{" "}
                <b className="text-[var(--color-primary)]">
                  {num(curr.visited)}건
                </b>
              </span>
              <span>
                완료율 <b>{pct(metrics.completionRateCurr)}</b>
              </span>
              <span>
                취소율 <b>{pct(metrics.cancelRateCurr)}</b>
              </span>
            </div>
          )}
          {curr.requests < 30 && (
            <p className="mt-3 text-[11px] leading-relaxed text-[var(--color-text-muted)]">
              ※ 당월 예약 {num(curr.requests)}건으로 표본이 적어,
              완료율·취소율보다 <b>건수 흐름</b>으로 보시길 권합니다.
            </p>
          )}
        </Panel>
      )}

      {showProducts && (
        <Panel className={hideFunnel ? "" : "mt-3"}>
          <h3 className="mb-1 text-[14px] font-bold text-[var(--color-text)]">
            🦷 주요 희망 진료 TOP5
            {!isMulti && (prev ? ` (${pmo} → ${cur})` : ` (${cur})`)}
          </h3>
          {!isMulti && prev && (
            <p className="mb-3 text-[11px] text-[var(--color-text-faint)]">
              <EditableText
                k="cap.bookingProducts"
                edits={edits}
                def="각 달의 예약 건수 순위 · 당월 옆 ▲▼=전월 대비 증감"
              />
            </p>
          )}
          {isMulti ? (
            <MultiMonthTable
              allMonths={allMonths}
              rows={allProductNames.map((n) => ({
                label: n,
                getValue: (m: BookingMonth) =>
                  m.products?.find((p) => p.name === n)?.count ?? 0,
              }))}
            />
          ) : (
            <MonthSplitBars
              rows={productRows}
              prevLabel={pmo}
              currLabel={cur}
              hasPrev={!!prev}
              ranked
            />
          )}
        </Panel>
      )}

      {!hideInflow && (
        <Panel className={hideFunnel && !showProducts ? "" : "mt-3"}>
          <h3 className="mb-1 text-[14px] font-bold text-[var(--color-text)]">
            🔍 어떻게 치과를 알게 되었나요? — 유입경로 TOP5
            {!isMulti && (prev ? ` (${pmo} → ${cur})` : ` (${cur})`)}
          </h3>
          {!isMulti && prev && (
            <p className="mb-3 text-[11px] text-[var(--color-text-faint)]">
              <EditableText
                k="cap.bookingInflow"
                edits={edits}
                def="각 달의 유입 채널 순위 · 당월 옆 ▲▼=전월 대비 증감"
              />
            </p>
          )}
          {isMulti ? (
            <MultiMonthTable
              allMonths={allMonths}
              rows={allBuckets.map((b) => ({
                label: b,
                getValue: (m: BookingMonth) =>
                  m.inflow.find((x) => x.bucket === b)?.count ?? 0,
              }))}
            />
          ) : (
            <MonthSplitBars
              rows={inflowRows}
              prevLabel={pmo}
              currLabel={cur}
              hasPrev={!!prev}
              ranked
            />
          )}
        </Panel>
      )}

      {showReasons && (
        <Panel className="mt-3">
          <h3 className="mb-1 text-[14px] font-bold text-[#c0392b]">
            ❌ 주요 예약 취소 사유 TOP5
            {prev ? ` (${pmo} → ${cur})` : ` (${cur})`}
          </h3>
          <p className="mb-3 text-[11px] text-[var(--color-text-faint)]">
            <EditableText
              k="cap.bookingReasons"
              edits={edits}
              def="취소 건의 사유 분포(각 달 순위). 환자 자유기재 사유는 개인정보 보호를 위해 '기타 개인 사유'로 묶었습니다."
              rich={
                <>
                  취소 건의 사유 분포(각 달 순위). 환자 자유기재 사유는 개인정보
                  보호를 위해 &lsquo;기타 개인 사유&rsquo;로 묶었습니다.
                </>
              }
            />
          </p>
          <MonthSplitBars
            rows={reasonRows}
            prevLabel={pmo}
            currLabel={cur}
            hasPrev={!!prev}
            ranked
            accent="#dc2626"
          />
        </Panel>
      )}
    </>
  );
});
export const BookingSections = memo(function BookingSections({
  report,
}: {
  report: BookingReport;
}) {
  const { dataset, metrics } = report;
  const { curr, prev } = metrics;
  if (!curr) {
    return (
      <section className="print-section">
        <Panel>
          <p className="text-[13px] text-[var(--color-text-muted)]">
            네이버 예약 데이터를 읽지 못했습니다.
          </p>
        </Panel>
      </section>
    );
  }
  const cur = shortMonth(metrics.currentMonth);
  return (
    <>
      <section className="print-section">
        <div className="flex items-center justify-between border-b border-[var(--color-border-strong)] pb-3 text-[12px]">
          <span className="font-black tracking-widest text-[var(--color-secondary)]">
            LUNE&amp;LEAF
          </span>
          <span className="text-[var(--color-text-faint)]">
            네이버 예약 성과 리포트
          </span>
        </div>
        <div className="py-10">
          <p className="text-[14px] font-semibold text-[var(--color-text-muted)]">
            {dataset.clinicName} ·{" "}
            {fmtRange(dataset.range.from, dataset.range.to)}
          </p>
          <h1 className="mt-3 text-[34px] font-black leading-[1.2] text-[var(--color-primary)]">
            {dataset.clinicName} 네이버 예약 성과
          </h1>
          <p className="mt-2 text-[15px] leading-relaxed text-[var(--color-text-muted)]">
            {cur} 기준 예약 신청·내원·취소와 유입경로를 정리했습니다. (예약
            신청일 기준 집계)
          </p>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          <StatCard
            label={`예약 신청 (${cur})`}
            value={`${num(curr.requests)}건`}
            sub={
              prev
                ? `전월 ${num(prev.requests)}건 · ${dPct(curr.requests, prev.requests)}`
                : undefined
            }
            tone="gold"
          />
          <StatCard
            label="내원 (이용완료)"
            value={`${num(curr.visited)}건`}
            sub={
              prev
                ? `전월 ${num(prev.visited)}건 · ${dPct(curr.visited, prev.visited)}`
                : undefined
            }
            tone="positive"
          />
          <StatCard
            label="완료율"
            value={pct(metrics.completionRateCurr)}
            sub={prev ? `전월 ${pct(metrics.completionRatePrev)}` : undefined}
          />
          <StatCard
            label="취소율"
            value={pct(metrics.cancelRateCurr)}
            sub={prev ? `전월 ${pct(metrics.cancelRatePrev)}` : undefined}
          />
          {curr.confirmed > 0 && (
            <StatCard
              label="예약 확정(대기)"
              value={`${num(curr.confirmed)}건`}
            />
          )}
        </div>
      </section>

      <section className="print-section">
        <SectionTitle
          index="01"
          title="예약 성과"
          subtitle={
            prev ? `${shortMonth(metrics.previousMonth)} → ${cur}` : cur
          }
        />
        <BookingPerformance metrics={metrics} />
      </section>

      <section className="print-section">
        <SectionTitle index="02" title="데이터 메모" />
        <Panel>
          <ul className="list-disc pl-5 text-[11.5px] leading-relaxed text-[var(--color-text-muted)]">
            <li>
              네이버 예약 신청일 기준 집계이며, 개인정보(예약자·연락처)는
              포함하지 않습니다.
            </li>
            <li>
              유입경로는 네이버 분류를 채널 단위(플레이스·지도 / 광고 / 기타)로
              묶은 것입니다.
            </li>
            <li>의료광고법(의료법 제56조)을 준수하여 작성했습니다.</li>
          </ul>
        </Panel>
      </section>
    </>
  );
});
