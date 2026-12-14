import { memo } from "react";
import type { MarketingReport } from "@/types/marketing";
import {
  ChannelCompareChart,
  BookingCompareChart,
  ChannelDonut,
  AgeGenderChart,
  HBarChart,
} from "@/components/charts/MarketingCharts";
import {
  Callout,
  Chip,
  Panel,
  SectionTitle,
  StatCard,
} from "@/components/ui/Primitives";
import { MultiViewPanel, MiniTable } from "@/components/ui/MultiView";
import { Editable } from "@/components/ui/Editable";
import { num } from "@/lib/format";
const sm = (iso: string | null) => {
  const m = iso?.match(/-(\d{2})$/);
  return m ? `${Number(m[1])}월` : (iso ?? "-");
};
const deltaText = (curr: number | null, prev: number | null) => {
  if (curr === null || prev === null || prev === 0) return "";
  const d = ((curr - prev) / prev) * 100;
  return `${prev.toLocaleString()} → ${curr.toLocaleString()} (${d >= 0 ? "+" : ""}${d.toFixed(0)}%)`;
};
function DeltaBadge({
  curr,
  prev,
}: {
  curr: number | null;
  prev: number | null;
}) {
  if (curr === null || prev === null)
    return (
      <span className="text-[12px] text-[var(--color-text-faint)]">-</span>
    );
  const d = prev !== 0 ? ((curr - prev) / prev) * 100 : null;
  const up = curr >= prev;
  const flat = curr === prev;
  const color = flat
    ? "var(--color-text-faint)"
    : up
      ? "var(--signal-positive)"
      : "var(--signal-risk)";
  return (
    <span className="tnum text-[13px] font-bold" style={{ color }}>
      {flat ? "–" : up ? "▲" : "▼"}{" "}
      {d !== null ? `${up ? "+" : ""}${d.toFixed(0)}%` : ""}
    </span>
  );
}
export const SectionMarketingCover = memo(function SectionMarketingCover({
  report,
}: {
  report: MarketingReport;
}) {
  const { dataset, metrics, narrative } = report;
  const k = (key: string) => metrics.kpis.find((x) => x.key === key);
  const visits = k("placeVisits");
  const completed = k("bookingCompleted");
  const request = k("bookingRequest");
  const period = `${sm(metrics.previousMonth)} → ${sm(metrics.currentMonth)}`;
  return (
    <section className="print-section">
      <div className="flex items-center justify-between border-b border-[var(--color-border-strong)] pb-3 text-[12px]">
        <span className="font-black tracking-widest text-[var(--color-secondary)]">
          LUNE&amp;LEAF
        </span>
        <span className="text-[var(--color-text-faint)]">
          마케팅 성과 월간 비교 리포트
        </span>
      </div>
      <div className="py-10">
        <p className="text-[14px] font-semibold text-[var(--color-text-muted)]">
          {dataset.clinicName} · {period} (네이버 플레이스·검색 기준)
        </p>
        <h1 className="mt-3 text-[38px] font-black leading-[1.2] text-[var(--color-primary)]">
          <Editable path="headline" value={narrative.headline} />
        </h1>
      </div>
      <div className="grid grid-cols-3 gap-4">
        <StatCard
          label={`플레이스 방문수 (${sm(metrics.currentMonth)})`}
          value={`${num(visits?.curr ?? 0)}회`}
          sub={visits ? deltaText(visits.curr, visits.prev) : ""}
          tone="positive"
        />
        <StatCard
          label="예약 완료(내원)"
          value={`${num(completed?.curr ?? 0)}건`}
          sub={completed ? deltaText(completed.curr, completed.prev) : ""}
          tone="gold"
        />
        <StatCard
          label="예약 요청"
          value={`${num(request?.curr ?? 0)}건`}
          sub={request ? deltaText(request.curr, request.prev) : ""}
        />
      </div>
      <Panel className="mt-6">
        <h3 className="mb-2 text-[13px] font-black tracking-wide text-[var(--color-secondary)]">
          핵심 요약
        </h3>
        <p className="text-[16px] leading-[1.8] text-[var(--color-text)]">
          <Editable path="summary" value={narrative.summary} />
        </p>
      </Panel>
    </section>
  );
});
const tileTone = (
  curr: number | null,
  prev: number | null,
): "positive" | "neutral" | "gold" => {
  if (curr === null || prev === null) return "neutral";
  return curr >= prev ? "positive" : "neutral";
};
export const SectionMarketingKpi = memo(function SectionMarketingKpi({
  report,
}: {
  report: MarketingReport;
}) {
  const { metrics } = report;
  const pl = sm(metrics.previousMonth);
  const cl = sm(metrics.currentMonth);
  const td = "tnum py-2 px-2 text-right text-[var(--color-text)]";
  const th =
    "py-2 px-2 text-right font-semibold text-[var(--color-text-muted)]";
  return (
    <section className="print-break-before pt-12">
      <SectionTitle
        index="01"
        title="성과 비교"
        subtitle={`${pl} 대비 ${cl} 네이버 플레이스 핵심 지표 — 차트/표 전환`}
      />

      <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
        {metrics.kpis.map((k) => (
          <StatCard
            key={k.key}
            label={`${k.label} (${cl})`}
            value={k.curr !== null ? `${num(k.curr)}${k.unit}` : "-"}
            sub={
              k.deltaPct !== null
                ? `${pl} 대비 ${k.deltaPct >= 0 ? "+" : ""}${k.deltaPct.toFixed(0)}%`
                : ""
            }
            tone={tileTone(k.curr, k.prev)}
          />
        ))}
      </div>

      <MultiViewPanel
        title="예약 퍼널 · 핵심 지표"
        caption={`${pl} → ${cl}`}
        views={[
          {
            key: "chart",
            label: "차트",
            node: (
              <BookingCompareChart
                kpis={metrics.kpis}
                prevLabel={pl}
                currLabel={cl}
              />
            ),
          },
          {
            key: "table",
            label: "표",
            node: (
              <table className="w-full text-[13px]">
                <thead>
                  <tr className="border-b border-[var(--color-border-strong)] text-[var(--color-text-muted)]">
                    <th className="py-2 px-2 text-left font-semibold">지표</th>
                    <th className={th}>{pl}</th>
                    <th className={th}>{cl}</th>
                    <th className={th}>증감</th>
                  </tr>
                </thead>
                <tbody>
                  {metrics.kpis.map((k) => (
                    <tr
                      key={k.key}
                      className="border-b border-[var(--color-divider,#EEE7DF)]"
                    >
                      <td className="py-2 px-2 text-left font-semibold text-[var(--color-text)]">
                        {k.label}
                      </td>
                      <td className={td}>
                        {k.prev !== null ? `${num(k.prev)}${k.unit}` : "-"}
                      </td>
                      <td className={td}>
                        {k.curr !== null ? `${num(k.curr)}${k.unit}` : "-"}
                      </td>
                      <td className="py-2 px-2 text-right">
                        <DeltaBadge curr={k.curr} prev={k.prev} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ),
          },
        ]}
      />
    </section>
  );
});
export const SectionMarketingChannel = memo(function SectionMarketingChannel({
  report,
}: {
  report: MarketingReport;
}) {
  const { metrics, narrative, dataset } = report;
  const pl = sm(metrics.previousMonth);
  const cl = sm(metrics.currentMonth);
  const current = dataset.months[dataset.months.length - 1];
  const demo = current?.demographics;
  return (
    <section className="print-break-before pt-12">
      <SectionTitle
        index="02"
        title="유입 채널 · 방문자 분포"
        subtitle="어느 채널·어떤 환자층이 들어오는지 — 차트/표 전환"
      />
      <div className="grid grid-cols-2 gap-4">
        <MultiViewPanel
          title="유입 채널 변화"
          caption={`${pl} → ${cl} (%)`}
          views={[
            {
              key: "bar",
              label: "막대비교",
              node: (
                <ChannelCompareChart
                  data={metrics.channelCompare}
                  prevLabel={pl}
                  currLabel={cl}
                />
              ),
            },
            {
              key: "donut",
              label: `도넛(${cl})`,
              node: <ChannelDonut channels={current?.channels ?? []} />,
            },
            {
              key: "table",
              label: "표",
              node: (
                <MiniTable
                  head={["채널", pl, cl]}
                  rows={metrics.channelCompare.map((c) => [
                    c.name,
                    `${c.prev}%`,
                    `${c.curr}%`,
                  ])}
                />
              ),
            },
          ]}
        />
        {demo && demo.byAge?.length ? (
          <MultiViewPanel
            title={`방문자 연령·성별 (${cl})`}
            caption={`남성 ${demo.male}% · 여성 ${demo.female}%`}
            views={[
              {
                key: "chart",
                label: "차트",
                node: <AgeGenderChart byAge={demo.byAge} />,
              },
              {
                key: "table",
                label: "표",
                node: (
                  <MiniTable
                    head={["연령", "남성", "여성"]}
                    rows={demo.byAge.map((b) => [
                      b.age,
                      `${b.male}%`,
                      `${b.female}%`,
                    ])}
                  />
                ),
              },
            ]}
          />
        ) : (
          <Callout severity="positive" title="채널 인사이트">
            <Editable path="channelInsight" value={narrative.channelInsight} />
          </Callout>
        )}
      </div>
      {demo && demo.byAge?.length ? (
        <Callout severity="positive" title="채널 인사이트">
          <span className="mt-4 block">
            <Editable path="channelInsight" value={narrative.channelInsight} />
          </span>
        </Callout>
      ) : null}
    </section>
  );
});
export const SectionMarketingKeyword = memo(function SectionMarketingKeyword({
  report,
}: {
  report: MarketingReport;
}) {
  const { metrics, narrative } = report;
  const pl = sm(metrics.previousMonth);
  const cl = sm(metrics.currentMonth);
  return (
    <section className="print-break-before pt-12">
      <SectionTitle
        index="03"
        title="유입 · 검색 키워드"
        subtitle="어떤 검색어로 병원을 찾는지 — 차트/표 전환"
      />
      <div className="grid grid-cols-2 gap-4">
        <MultiViewPanel
          title={`플레이스 유입 키워드 (${cl})`}
          caption="플레이스 방문이 어떤 검색어에서 왔는지"
          views={[
            {
              key: "chart",
              label: "막대",
              node: (
                <HBarChart
                  data={metrics.keywordCurr.map((k) => ({
                    label: k.name,
                    value: k.pct,
                  }))}
                  unit="%"
                />
              ),
            },
            {
              key: "table",
              label: "표",
              node: (
                <MiniTable
                  head={["키워드", "비중"]}
                  rows={metrics.keywordCurr.map((k) => [k.name, `${k.pct}%`])}
                />
              ),
            },
          ]}
        />
        <MultiViewPanel
          title="브랜드 키워드 검색량"
          caption={`${pl} → ${cl} 월 검색량`}
          views={[
            {
              key: "chart",
              label: "막대",
              node: (
                <HBarChart
                  data={metrics.searchCompare.map((s) => ({
                    label: s.keyword,
                    value: s.curr ?? 0,
                  }))}
                  unit="회"
                  color="#B8924A"
                />
              ),
            },
            {
              key: "table",
              label: "표",
              node: (
                <MiniTable
                  head={["키워드", pl, cl]}
                  rows={metrics.searchCompare
                    .slice(0, 8)
                    .map((s) => [
                      s.keyword,
                      s.prev !== null ? num(s.prev) : "-",
                      s.curr !== null ? num(s.curr) : "-",
                    ])}
                />
              ),
            },
          ]}
        />
      </div>
      <Callout severity="positive" title="키워드 인사이트">
        <span className="mt-4 block">
          <Editable path="keywordInsight" value={narrative.keywordInsight} />
        </span>
      </Callout>
    </section>
  );
});
export const SectionMarketingActions = memo(function SectionMarketingActions({
  report,
}: {
  report: MarketingReport;
}) {
  const { metrics, narrative } = report;
  const sev = (i: number) => metrics.findings[i]?.severity ?? "neutral";
  return (
    <section className="print-break-before pt-12">
      <SectionTitle
        index="04"
        title="성과 하이라이트 · 다음 달 제안"
        subtitle="이번 달 성과와 이어갈 실행안"
      />
      <div className="grid grid-cols-2 gap-4">
        {narrative.highlights.map((h, i) => (
          <Callout
            key={i}
            severity={sev(i) === "neutral" ? "neutral" : "positive"}
            title={<Editable path={`highlights.${i}.title`} value={h.title} />}
          >
            <Editable path={`highlights.${i}.body`} value={h.body} />
          </Callout>
        ))}
      </div>
      <Panel className="mt-5 border-2 border-[var(--color-primary)]">
        <h3 className="mb-3 text-[15px] font-bold text-[var(--color-primary)]">
          다음 달 실행 제안
        </h3>
        <ul className="space-y-2">
          {narrative.nextMonthActions.map((a, i) => (
            <li
              key={i}
              className="flex gap-2 text-[14px] leading-relaxed text-[var(--color-text)]"
            >
              <span className="mt-0.5 text-[var(--signal-positive)]">✓</span>
              <span>
                <Editable path={`nextMonthActions.${i}`} value={a} />
              </span>
            </li>
          ))}
        </ul>
      </Panel>
      {narrative.complianceNotes.length > 0 && (
        <Panel className="mt-4 bg-[var(--color-surface-alt)]">
          <h3 className="mb-1.5 text-[12px] font-bold text-[var(--color-text-muted)]">
            의료광고법 준수 메모
          </h3>
          <ul className="space-y-1">
            {narrative.complianceNotes.map((n, i) => (
              <li
                key={i}
                className="text-[11px] leading-relaxed text-[var(--color-text-muted)]"
              >
                · <Editable path={`complianceNotes.${i}`} value={n} />
              </li>
            ))}
          </ul>
        </Panel>
      )}
    </section>
  );
});
export const SectionMarketingAppendix = memo(function SectionMarketingAppendix({
  report,
}: {
  report: MarketingReport;
}) {
  const { dataset } = report;
  const th =
    "py-1.5 px-2 text-right font-semibold text-[var(--color-text-muted)]";
  const td = "tnum py-1.5 px-2 text-right text-[var(--color-text)]";
  const rows: {
    label: string;
    get: (m: (typeof dataset.months)[number]) => number | null;
  }[] = [
    { label: "플레이스 방문수", get: (m) => m.placeVisits },
    { label: "예약 유입", get: (m) => m.bookingInflow },
    { label: "예약 요청", get: (m) => m.bookingRequest },
    { label: "예약 확정", get: (m) => m.bookingConfirmed },
    { label: "예약 완료", get: (m) => m.bookingCompleted },
    { label: "예약 취소", get: (m) => m.bookingCancelled },
    { label: "브랜드 검색량 합", get: (m) => m.searchTotal },
  ];
  return (
    <section className="print-break-before pt-12">
      <SectionTitle
        index="A"
        title="데이터 부록 — 원본 대조표"
        subtitle="네이버 플레이스·검색광고 원본 수치"
      />
      <Panel>
        <table className="w-full text-[12px]">
          <thead>
            <tr className="border-b border-[var(--color-border-strong)]">
              <th className="py-1.5 px-2 text-left font-semibold text-[var(--color-text-muted)]">
                지표
              </th>
              {dataset.months.map((m) => (
                <th key={m.month} className={th}>
                  {sm(m.month)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr
                key={r.label}
                className="border-b border-[var(--color-divider,#EEE7DF)]"
              >
                <td className="py-1.5 px-2 text-left text-[var(--color-text)]">
                  {r.label}
                </td>
                {dataset.months.map((m) => {
                  const v = r.get(m);
                  return (
                    <td key={m.month} className={td}>
                      {v === null ? "-" : num(v)}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-2 text-[10px] text-[var(--color-text-faint)]">
          출처: 네이버 플레이스 통계(place-stats), 네이버 검색광고 키워드 도구.
          방문수는 플레이스 노출·방문 집계 기준.
        </p>
      </Panel>
      <Chip>{report.dataset.clinicName}</Chip>
    </section>
  );
});
