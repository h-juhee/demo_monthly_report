import { memo } from "react";
import type { AgencyReport } from "@/types/agency";
import { Panel } from "@/components/ui/Primitives";
import { EditableText } from "@/components/ui/Editable";
import { computeAgencyHighlights } from "@/lib/analytics/agencyHighlights";
import { num } from "@/lib/format";
import { fmtRange, shortMonth, activeAgencySections } from "./agencyUtils";
export const SectionAgencyCover = memo(function SectionAgencyCover({
  report,
}: {
  report: AgencyReport;
}) {
  const { dataset, metrics } = report;
  const cur =
    metrics.periodLabel ??
    (metrics.currentMonth ? shortMonth(metrics.currentMonth) : "");
  const period = fmtRange(dataset.range.from, dataset.range.to);
  const h = computeAgencyHighlights(report);
  const bm = report.booking?.metrics;
  const bPrev = bm?.allMonths?.length
    ? bm.allMonths[bm.allMonths.length - 2]
    : bm?.prev;
  const bCurr = bm?.allMonths?.length
    ? bm.allMonths[bm.allMonths.length - 1]
    : bm?.curr;
  const bookingDelta =
    !metrics.isRange && bPrev && bCurr && bPrev.requests > 0
      ? Math.round(((bCurr.requests - bPrev.requests) / bPrev.requests) * 100)
      : null;
  const kpis = [
    h.metPct !== null && {
      label: "계약 충족률",
      value: h.metPct >= 100 ? "전체 충족" : `${h.metPct}%`,
      good: h.metPct >= 80,
      sub: h.metTotal ? `${h.metMet}/${h.metTotal}종 충족` : undefined,
    },
    h.bookingRequests > 0 && {
      label: "예약 신청",
      value: `${num(h.bookingRequests)}건`,
      good: true,
      sub:
        bookingDelta != null
          ? `전월 ${bookingDelta >= 0 ? "+" : ""}${bookingDelta}%`
          : h.bookingVisited > 0
            ? `내원 ${num(h.bookingVisited)}`
            : undefined,
    },
    h.blogTotal > 0 && {
      label: "블로그 발행",
      value: `${num(h.blogTotal)}편`,
      good: true,
      sub: `정보성 ${h.blogInfo}·임상 ${h.blogClin}`,
    },
    h.execTotal > 0 && {
      label: "총 실행 건수",
      value: `${num(h.execTotal)}건`,
      good: true,
      sub: undefined,
    },
  ].filter(Boolean) as {
    label: string;
    value: string;
    good: boolean;
    sub?: string;
  }[];
  return (
    <section className="print-section">
      <div
        className="relative mb-7 overflow-hidden"
        style={{
          borderRadius: 20,
          padding: "52px 48px 46px",
          background:
            "linear-gradient(135deg, #0a2342 0%, #123c78 48%, #1d5fd6 100%)",
          color: "#fff",
          boxShadow:
            "0 18px 44px rgba(10,35,72,0.30), 0 4px 12px rgba(10,35,72,0.18)",
          WebkitPrintColorAdjust: "exact",
          printColorAdjust: "exact",
        }}
      >
        <div
          className="pointer-events-none absolute"
          style={{
            top: -130,
            right: -90,
            width: 440,
            height: 440,
            background:
              "radial-gradient(circle, rgba(120,170,255,0.40) 0%, transparent 62%)",
          }}
        />
        <div
          className="pointer-events-none absolute"
          style={{
            bottom: -150,
            left: "22%",
            width: 380,
            height: 380,
            background:
              "radial-gradient(circle, rgba(56,189,248,0.22) 0%, transparent 66%)",
          }}
        />

        <div
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage:
              "radial-gradient(circle, rgba(255,255,255,0.085) 1px, transparent 1px)",
            backgroundSize: "22px 22px",
            opacity: 0.55,
          }}
        />

        <div
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='140' height='140'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
            opacity: 0.12,
            mixBlendMode: "overlay",
          }}
        />

        <div className="relative">
          <div className="mb-9 flex items-start justify-between">
            <div
              className="text-[12px] font-extrabold uppercase tracking-[0.28em]"
              style={{ color: "rgba(255,255,255,0.88)" }}
            >
              LUNE &amp; LEAF
            </div>
            <div
              className="text-[10px] font-semibold uppercase tracking-[0.18em]"
              style={{ color: "rgba(255,255,255,0.5)" }}
            >
              Dental Marketing
            </div>
          </div>
          <p
            className="mb-3 text-[13px] font-semibold"
            style={{ color: "rgba(255,255,255,0.72)" }}
          >
            <EditableText
              k="cover.kicker"
              edits={report.manualEdits}
              def={`${period} · 거래처 실행업무 현황 리포트`}
            />
          </p>
          <h1
            className="text-[clamp(38px,6vw,56px)] font-black leading-[1.04] tracking-[-0.035em]"
            style={{ color: "#fff", textShadow: "0 2px 22px rgba(0,0,0,0.20)" }}
          >
            {dataset.clinicName}
          </h1>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <span
              className="inline-flex items-center rounded-full px-3.5 py-1 text-[12px] font-bold"
              style={{
                background: "rgba(255,255,255,0.16)",
                color: "#fff",
                border: "1px solid rgba(255,255,255,0.24)",
              }}
            >
              {cur} 기준
            </span>
            <span
              className="text-[13px]"
              style={{ color: "rgba(255,255,255,0.78)" }}
            >
              <EditableText
                k="cover.subtitle"
                edits={report.manualEdits}
                def="네이버 예약 성과 · 계약 상품 · 계약 대비 실행 현황"
              />
            </span>
          </div>
        </div>
      </div>

      {kpis.length > 0 &&
        (() => {
          const [hero, ...rest] = kpis;
          const restCols =
            rest.length >= 3
              ? "sm:grid-cols-3"
              : rest.length === 2
                ? "sm:grid-cols-2"
                : "sm:grid-cols-1";
          const shadow =
            "0 1px 3px rgba(16,24,40,0.09), 0 1px 2px rgba(16,24,40,0.05)";
          return (
            <div className="mb-7">
              <div
                className="rounded-[var(--radius-md)] border-2 bg-[var(--color-surface)] px-7 py-6"
                style={{
                  borderColor: hero.good ? "var(--color-primary)" : "#F04452",
                  boxShadow: shadow,
                }}
              >
                <div className="text-[11px] font-bold uppercase tracking-[0.1em] text-[var(--color-text-faint)]">
                  {hero.label}
                </div>
                <div
                  className="tnum mt-2 whitespace-nowrap text-[clamp(36px,6vw,48px)] font-black leading-none tracking-[-0.03em]"
                  style={{
                    color: hero.good ? "var(--color-primary)" : "#F04452",
                  }}
                >
                  {hero.value}
                </div>
                {hero.sub && (
                  <div className="mt-2.5 text-[12.5px] font-semibold text-[var(--color-text-muted)]">
                    {hero.sub}
                  </div>
                )}
              </div>
              {rest.length > 0 && (
                <div className={`mt-4 grid grid-cols-2 gap-4 ${restCols}`}>
                  {rest.map((k) => (
                    <div
                      key={k.label}
                      className="rounded-[var(--radius-md)] border border-[var(--color-border-strong)] bg-[var(--color-surface)] p-5"
                      style={{ boxShadow: shadow }}
                    >
                      <div className="mb-2 text-[10px] font-semibold uppercase tracking-[0.1em] text-[var(--color-text-faint)]">
                        {k.label}
                      </div>
                      <div
                        className="tnum whitespace-nowrap text-[26px] font-black leading-none"
                        style={{
                          color: k.good ? "var(--color-primary)" : "#F04452",
                        }}
                      >
                        {k.value}
                      </div>
                      {k.sub && (
                        <div className="mt-1.5 text-[11px] font-medium text-[var(--color-text-muted)]">
                          {k.sub}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })()}

      <Panel>
        <h3 className="mb-3 text-[12px] font-bold uppercase tracking-[0.08em] text-[var(--color-text-faint)]">
          목차
        </h3>
        <div
          className={`grid gap-2 ${activeAgencySections(report).length >= 3 ? "sm:grid-cols-2" : "grid-cols-1"}`}
        >
          {activeAgencySections(report).map((key, i) => {
            const labels: Record<string, string> = {
              performance: "📊 성과 현황",
              contract: "📋 계약 상품",
              execution: "✍️ 실행 내역",
              direction: "🧭 마케팅 방향성",
            };
            return (
              <div
                key={key}
                className="flex items-center gap-3 rounded-[var(--radius-sm)] bg-[var(--color-surface-alt)] px-3 py-2.5"
              >
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--color-primary)] text-[10px] font-bold text-white">
                  {i + 1}
                </span>
                <span className="text-[13px] font-medium text-[var(--color-text)]">
                  {labels[key] ?? key}
                </span>
              </div>
            );
          })}
        </div>
      </Panel>
    </section>
  );
});
