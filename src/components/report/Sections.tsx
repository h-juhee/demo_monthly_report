import { memo, type ReactNode } from "react";
import type { ClinicReport, ComputedMetrics } from "@/types/report";
import type {
  AgeDist,
  RegionDist,
  ConsultStats,
  MonthlyAccessRow,
} from "@/types/dataset";
import {
  RevenueTrendChart,
  NewVsReturningChart,
  ChannelMixChart,
  DigitalGrowthChart,
  TreatmentRevenueChart,
  TreatmentTrendChart,
} from "@/components/charts/Charts";
import {
  Callout,
  Chip,
  Panel,
  SectionTitle,
  StatCard,
} from "@/components/ui/Primitives";
import { MultiViewPanel, MiniTable } from "@/components/ui/MultiView";
import { Editable } from "@/components/ui/Editable";
import { Sensitive, useMask } from "@/components/ui/Mask";
import { resolveAvailability } from "@/lib/analytics/metrics";
import { num, pct, wonFull, wonShort } from "@/lib/format";
function Delta({
  curr,
  prev,
  kind = "num",
}: {
  curr: number;
  prev: number;
  kind?: "num" | "won";
}) {
  const d = curr - prev;
  const pctv = prev !== 0 ? (d / prev) * 100 : 0;
  const up = d > 0;
  const flat = d === 0;
  const color = flat
    ? "var(--color-text-faint)"
    : up
      ? "var(--signal-positive)"
      : "var(--signal-risk)";
  const arrow = flat ? "–" : up ? "▲" : "▼";
  return (
    <span className="tnum text-[12px] font-bold" style={{ color }}>
      {arrow} {kind === "won" ? wonShort(Math.abs(d)) : num(Math.abs(d))}
      {prev !== 0 && (
        <span className="ml-0.5 text-[10px]">
          ({up ? "+" : ""}
          {pctv.toFixed(0)}%)
        </span>
      )}
    </span>
  );
}
const fmtRange = (from: string, to: string) =>
  `${from.replace("-", ".")} ~ ${to.replace("-", ".")}`;
export const SectionCover = memo(function SectionCover({
  report,
}: {
  report: ClinicReport;
}) {
  const { mask } = useMask();
  const { dataset, metrics, narrative } = report;
  const a = resolveAvailability(metrics);
  const hero: ReactNode[] = [];
  if (a.revenue)
    hero.push(
      <StatCard
        key="rev"
        label="누적 매출"
        value={<Sensitive>{wonShort(metrics.totalRevenue)}</Sensitive>}
        sub={
          mask
            ? "월평균 비공개"
            : metrics.monthly.length > 1
              ? `월평균 ${wonShort(metrics.avgMonthlyRevenue)}`
              : undefined
        }
        tone="gold"
      />,
    );
  if (a.newReturning)
    hero.push(
      <StatCard
        key="new"
        label={a.returning ? "신환 / 구환" : "신환"}
        value={`${num(metrics.totalNew)}명`}
        sub={a.returning ? `신환 비중 ${pct(metrics.newShare)}` : undefined}
      />,
    );
  if (a.channels)
    hero.push(
      <StatCard
        key="ch"
        label="추천·신뢰 기반"
        value={pct(metrics.referralPartnerShare)}
        sub={`디지털 성장 여력 ${pct(metrics.digitalShare)}`}
        tone="positive"
      />,
    );
  if (hero.length < 3 && a.treatmentRevenue)
    hero.push(
      <StatCard
        key="imp"
        label="임플란트 매출"
        value={pct(metrics.implantAmountRatio)}
        tone="gold"
      />,
    );
  else if (hero.length < 3 && a.treatments)
    hero.push(
      <StatCard
        key="impc"
        label="임플란트 비중"
        value={pct(metrics.implantPatientRatio)}
        tone="gold"
      />,
    );
  const heroCols =
    hero.length >= 3
      ? "grid-cols-3"
      : hero.length === 2
        ? "grid-cols-2"
        : "grid-cols-1";
  return (
    <section className="print-section">
      <div className="flex items-center justify-between border-b border-[var(--color-border-strong)] pb-3 text-[12px]">
        <span className="font-black tracking-widest text-[var(--color-secondary)]">
          LUNE&amp;LEAF
        </span>
        <span className="text-[var(--color-text-faint)]">
          치과 마케팅 전략 진단 리포트
        </span>
      </div>

      <div className="py-10">
        <p className="text-[14px] font-semibold text-[var(--color-text-muted)]">
          {dataset.clinicName} ·{" "}
          {fmtRange(dataset.range.from, dataset.range.to)}
        </p>
        <h1 className="mt-3 text-[40px] font-black leading-[1.2] text-[var(--color-primary)]">
          <Editable path="headline" value={narrative.headline} />
        </h1>
      </div>

      <div className={`grid gap-4 ${heroCols}`}>{hero}</div>

      <Panel className="mt-6">
        <h3 className="mb-2 text-[13px] font-black tracking-wide text-[var(--color-secondary)]">
          핵심 요약
        </h3>
        <p className="prose-body text-[16px] text-[var(--color-text)]">
          <Editable
            path="executiveSummary"
            value={narrative.executiveSummary}
          />
        </p>
      </Panel>
    </section>
  );
});
function ComparisonTable({ metrics }: { metrics: ComputedMetrics }) {
  const { mask } = useMask();
  const a = resolveAvailability(metrics);
  const mo = metrics.monthly;
  const partial = !!metrics.partialLastMonth;
  const ci = partial ? mo.length - 2 : mo.length - 1;
  if (ci < 1) return null;
  const cur = mo[ci];
  const prev = mo[ci - 1];
  const txRows = a.treatments
    ? metrics.treatmentSeries.slice(0, 5).map((s) => ({
        label: s.label,
        curr: s.points[ci]?.patients ?? 0,
        prev: s.points[ci - 1]?.patients ?? 0,
      }))
    : [];
  if (!a.revenue && !a.newReturning && txRows.length === 0) return null;
  return (
    <Panel>
      <h3 className="mb-1 text-[14px] font-bold text-[var(--color-text)]">
        전월 대비 ({prev.label} → {cur.label})
      </h3>
      <p className="mb-3 text-[11px] text-[var(--color-text-faint)]">
        {partial
          ? `최근 완성된 두 달 비교 (${mo[mo.length - 1].label}은 진행 중이라 제외)`
          : "선택 기간의 마지막 달과 직전 달 비교"}
      </p>
      <table className="w-full text-[13px]">
        <thead>
          <tr className="border-b border-[var(--color-border-strong)] text-left text-[var(--color-text-muted)]">
            <th className="py-1.5 font-semibold">지표</th>
            <th className="py-1.5 text-right font-semibold">{prev.label}</th>
            <th className="py-1.5 text-right font-semibold">{cur.label}</th>
            <th className="py-1.5 text-right font-semibold">증감</th>
          </tr>
        </thead>
        <tbody>
          {!mask && a.revenue && (
            <tr className="border-b border-[var(--color-divider,#EEE7DF)]">
              <td className="py-2 font-semibold text-[var(--color-text)]">
                매출
              </td>
              <td className="tnum py-2 text-right">{wonShort(prev.revenue)}</td>
              <td className="tnum py-2 text-right">{wonShort(cur.revenue)}</td>
              <td className="py-2 text-right">
                <Delta curr={cur.revenue} prev={prev.revenue} kind="won" />
              </td>
            </tr>
          )}
          {a.newReturning && (
            <tr className="border-b border-[var(--color-divider,#EEE7DF)]">
              <td className="py-2 font-semibold text-[var(--color-text)]">
                신환
              </td>
              <td className="tnum py-2 text-right">
                {num(prev.newPatients)}명
              </td>
              <td className="tnum py-2 text-right">{num(cur.newPatients)}명</td>
              <td className="py-2 text-right">
                <Delta curr={cur.newPatients} prev={prev.newPatients} />
              </td>
            </tr>
          )}
          {txRows.map((r) => (
            <tr
              key={r.label}
              className="border-b border-[var(--color-divider,#EEE7DF)]"
            >
              <td className="py-2 text-[var(--color-text-muted)]">
                {r.label} 환자수
              </td>
              <td className="tnum py-2 text-right">{num(r.prev)}명</td>
              <td className="tnum py-2 text-right">{num(r.curr)}명</td>
              <td className="py-2 text-right">
                <Delta curr={r.curr} prev={r.prev} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </Panel>
  );
}
function MoMHeadline({ metrics }: { metrics: ComputedMetrics }) {
  const { mask } = useMask();
  const a = resolveAvailability(metrics);
  const mo = metrics.monthly;
  const partial = !!metrics.partialLastMonth;
  const curIdx = partial ? mo.length - 2 : mo.length - 1;
  if (curIdx < 1) return null;
  const cur = mo[curIdx];
  const prev = mo[curIdx - 1];
  const hasMonthlyRev = mo.some((p) => p.revenue > 0);
  const hasMonthlyRet = mo.some((p) => p.returning > 0);
  const hasNaver = mo.some((p) => p.naverNew > 0);
  const items: {
    label: string;
    value: string;
    curr: number;
    prev: number;
    kind?: "won" | "num";
  }[] = [];
  if (!mask && a.revenue && hasMonthlyRev)
    items.push({
      label: "매출",
      value: wonShort(cur.revenue),
      curr: cur.revenue,
      prev: prev.revenue,
      kind: "won",
    });
  if (a.newReturning)
    items.push({
      label: "신환",
      value: `${num(cur.newPatients)}명`,
      curr: cur.newPatients,
      prev: prev.newPatients,
    });
  if (hasMonthlyRet)
    items.push({
      label: "구환",
      value: `${num(cur.returning)}명`,
      curr: cur.returning,
      prev: prev.returning,
    });
  if (a.channels && hasNaver)
    items.push({
      label: "네이버 검색 신환",
      value: `${num(cur.naverNew)}명`,
      curr: cur.naverNew,
      prev: prev.naverNew,
    });
  if (items.length === 0) return null;
  return (
    <Panel className="mb-4">
      <div className="mb-3 flex items-baseline justify-between gap-2">
        <h3 className="text-[14px] font-bold text-[var(--color-text)]">
          전월 대비 한눈에
        </h3>
        <span className="text-[12px] font-semibold text-[var(--color-text-faint)]">
          {prev.label} → {cur.label}
          {partial ? ` · ${mo[mo.length - 1].label} 진행 중` : ""}
        </span>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {items.map((it) => (
          <div
            key={it.label}
            className="v5-card avoid-break overflow-hidden rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface)] p-3.5"
          >
            <div className="text-[12px] font-semibold leading-snug text-[var(--color-text-muted)]">
              {it.label}
            </div>
            <div className="tnum mt-1 whitespace-nowrap text-[20px] font-black leading-none text-[var(--color-primary)]">
              {it.value}
            </div>
            <div className="mt-1.5">
              <Delta curr={it.curr} prev={it.prev} kind={it.kind} />
            </div>
          </div>
        ))}
      </div>
    </Panel>
  );
}
export const SectionDiagnosis = memo(function SectionDiagnosis({
  metrics,
  control,
}: {
  metrics: ComputedMetrics;
  control?: ReactNode;
}) {
  const { mask } = useMask();
  const a = resolveAvailability(metrics);
  return (
    <section className="print-break-before pt-12">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <SectionTitle
          index="01"
          title="현황 진단"
          subtitle="병원 운영 데이터로 본 객관적 현재 상태 — 각 카드에서 차트/표 전환"
        />
        {control && <div className="no-print mb-4">{control}</div>}
      </div>

      <MoMHeadline metrics={metrics} />

      <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
        {a.revenue && (
          <StatCard
            label="누적 매출"
            value={<Sensitive>{wonShort(metrics.totalRevenue)}</Sensitive>}
            tone="gold"
          />
        )}
        {a.revenue && metrics.monthly.length > 1 && (
          <StatCard
            label="월평균 매출"
            value={<Sensitive>{wonShort(metrics.avgMonthlyRevenue)}</Sensitive>}
          />
        )}
        {a.newReturning && (
          <StatCard label="신환" value={`${num(metrics.totalNew)}명`} />
        )}
        {a.returning && (
          <StatCard label="신환 비중" value={pct(metrics.newShare)} />
        )}
        {a.channels && (
          <StatCard
            label="디지털 유입"
            value={pct(metrics.digitalShare)}
            tone="positive"
          />
        )}
        {a.treatmentRevenue ? (
          <StatCard
            label="임플란트 매출"
            value={pct(metrics.implantAmountRatio)}
            tone="gold"
          />
        ) : a.treatments ? (
          <StatCard
            label="임플란트 비중"
            value={pct(metrics.implantPatientRatio)}
            tone="gold"
          />
        ) : null}
      </div>

      <div className="grid grid-cols-2 gap-4">
        {!mask &&
          a.revenue &&
          metrics.monthly.length > 1 &&
          metrics.monthly.some((p) => p.revenue > 0) && (
            <MultiViewPanel
              title="월별 매출 추이"
              caption={`월평균 ${wonShort(metrics.avgMonthlyRevenue)}${metrics.partialLastMonth ? ` · ${metrics.monthly[metrics.monthly.length - 1].label} 진행 중` : ""}`}
              views={[
                {
                  key: "chart",
                  label: "차트",
                  node: <RevenueTrendChart monthly={metrics.monthly} />,
                },
                {
                  key: "table",
                  label: "표",
                  node: (
                    <MiniTable
                      head={["월", "매출", "신환", "구환"]}
                      rows={metrics.monthly.map((m) => [
                        m.label,
                        wonShort(m.revenue),
                        `${num(m.newPatients)}명`,
                        `${num(m.returning)}명`,
                      ])}
                    />
                  ),
                },
              ]}
            />
          )}
        {a.newReturning && metrics.monthly.length > 1 && (
          <MultiViewPanel
            title={
              metrics.monthly.some((p) => p.returning > 0)
                ? "신환 · 구환 추이"
                : "신환 추이"
            }
            caption={
              a.returning
                ? `누적 신환 ${num(metrics.totalNew)}명 / 구환 ${num(metrics.totalReturning)}명`
                : `누적 신환 ${num(metrics.totalNew)}명`
            }
            views={[
              {
                key: "chart",
                label: "차트",
                node: <NewVsReturningChart monthly={metrics.monthly} />,
              },
              {
                key: "table",
                label: "표",
                node: (
                  <MiniTable
                    head={["월", "신환", "구환", "합계"]}
                    rows={metrics.monthly.map((m) => [
                      m.label,
                      `${num(m.newPatients)}`,
                      `${num(m.returning)}`,
                      `${num(m.newPatients + m.returning)}`,
                    ])}
                  />
                ),
              },
            ]}
          />
        )}
        {a.channels && (
          <MultiViewPanel
            title="신규환자 유입 채널"
            caption="신환 기준 채널 비중"
            views={[
              {
                key: "donut",
                label: "도넛",
                node: <ChannelMixChart channelMix={metrics.channelMix} />,
              },
              {
                key: "table",
                label: "표",
                node: (
                  <MiniTable
                    head={["채널", "신환", "비중"]}
                    rows={metrics.channelMix.map((c) => [
                      c.bucket,
                      `${num(c.newPatients)}명`,
                      pct(c.share),
                    ])}
                  />
                ),
              },
            ]}
          />
        )}
        {!mask && a.treatmentRevenue && (
          <MultiViewPanel
            title="진료항목 매출 비중"
            caption={`임플란트가 매출의 ${pct(metrics.implantAmountRatio)}`}
            views={[
              {
                key: "chart",
                label: "차트",
                node: (
                  <TreatmentRevenueChart treatmentMix={metrics.treatmentMix} />
                ),
              },
              {
                key: "table",
                label: "표",
                node: (
                  <MiniTable
                    head={["항목", "매출", "매출비중", "환자비중"]}
                    rows={metrics.treatmentMix
                      .filter((t) => t.amount > 0)
                      .map((t) => [
                        t.label,
                        wonShort(t.amount),
                        pct(t.amountRatio),
                        pct(t.patientRatio),
                      ])}
                  />
                ),
              },
            ]}
          />
        )}
      </div>

      <div className="mt-4 grid grid-cols-2 gap-4">
        {a.treatments && metrics.treatmentSeries.length > 0 && (
          <MultiViewPanel
            title={
              metrics.monthly.length > 1
                ? "월별 진료항목 환자수 추이"
                : "진료항목 환자수"
            }
            caption="비급여 상위 항목 (보험 항목 제외)"
            views={[
              {
                key: "chart",
                label: "차트",
                node: <TreatmentTrendChart series={metrics.treatmentSeries} />,
              },
              {
                key: "table",
                label: "표",
                node: (
                  <MiniTable
                    head={["항목", ...metrics.monthly.map((m) => m.label)]}
                    rows={metrics.treatmentSeries.map((s) => [
                      s.label,
                      ...s.points.map((p) => num(p.patients)),
                    ])}
                  />
                ),
              },
            ]}
          />
        )}
        <ComparisonTable metrics={metrics} />
      </div>
    </section>
  );
});
export const SectionFindings = memo(function SectionFindings({
  report,
}: {
  report: ClinicReport;
}) {
  const { metrics, narrative } = report;
  const sev = (i: number) => metrics.findings[i]?.severity ?? "neutral";
  return (
    <section className="print-break-before pt-12">
      <SectionTitle
        index="02"
        title="강점과 성장 기회"
        subtitle="데이터가 보여주는 병원의 강점과 앞으로의 기회"
      />
      <div className="grid grid-cols-2 gap-4">
        {narrative.findings.map((f, i) => {
          const lastOdd =
            i === narrative.findings.length - 1 &&
            narrative.findings.length % 2 === 1;
          return (
            <div key={i} className={lastOdd ? "col-span-2" : ""}>
              <Callout
                severity={sev(i)}
                title={
                  <Editable path={`findings.${i}.title`} value={f.title} />
                }
              >
                <Editable path={`findings.${i}.body`} value={f.body} />
              </Callout>
            </div>
          );
        })}
      </div>

      {resolveAvailability(metrics).channels &&
        metrics.naverTrend.some((v) => v > 0) && (
          <Panel className="mt-5">
            <h3 className="mb-1 text-[15px] font-bold text-[var(--color-text)]">
              지역 검색 수요 신호 — 네이버 검색 자연 유입
            </h3>
            <p className="mb-3 text-[13px] text-[var(--color-text-faint)]">
              광고 없이 발생한 월별 네이버 검색 신환 수
            </p>
            <DigitalGrowthChart monthly={metrics.monthly} />
          </Panel>
        )}
    </section>
  );
});
function hexOk(s: string) {
  return /^#?[0-9a-fA-F]{6}$/.test(s.trim());
}
export const SectionDirection = memo(function SectionDirection({
  report,
}: {
  report: ClinicReport;
}) {
  const d = report.narrative.direction;
  const palette = d.palette
    .filter(hexOk)
    .map((s) => (s.startsWith("#") ? s : `#${s}`));
  return (
    <section className="print-break-before pt-12">
      <SectionTitle
        index="03"
        title="마케팅 방향성 · 컨셉 · 톤앤매너"
        subtitle="데이터에 기반한 브랜드 전략 제안"
      />

      <Panel>
        <h3 className="text-[13px] font-black tracking-wide text-[var(--color-secondary)]">
          CONCEPT
        </h3>
        <p className="prose-body mt-2 text-[15px] text-[var(--color-text)]">
          <Editable path="direction.concept" value={d.concept} />
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          {d.keywords.map((k, i) => (
            <Chip key={i}>
              # <Editable path={`direction.keywords.${i}`} value={k} />
            </Chip>
          ))}
        </div>
        <div className="mt-5 rounded-[var(--radius-md)] bg-[var(--color-primary)] px-5 py-5 text-center">
          <span className="text-[11px] font-bold tracking-widest text-[var(--brand-tan)]">
            SLOGAN
          </span>
          <p className="mt-1.5 text-[24px] font-black text-white">
            “<Editable path="direction.slogan" value={d.slogan} />”
          </p>
        </div>
      </Panel>

      <div className="mt-4 grid grid-cols-2 gap-4">
        <Panel>
          <h3 className="mb-2 text-[14px] font-bold text-[var(--color-text)]">
            톤앤매너
          </h3>
          <p className="text-[14px] leading-relaxed text-[var(--color-text)]">
            <Editable path="direction.toneAndManner" value={d.toneAndManner} />
          </p>
          {palette.length > 0 && (
            <>
              <p className="mb-1.5 mt-4 text-[11px] font-semibold text-[var(--color-text-muted)]">
                추천 컬러
              </p>
              <div className="flex gap-2.5">
                {palette.map((c) => (
                  <div key={c} className="flex flex-col items-center gap-1">
                    <span
                      className="h-11 w-11 rounded-[var(--radius-sm)] border border-[var(--color-border-strong)] shadow-[var(--shadow-sm)]"
                      style={{ background: c }}
                    />
                    <span className="text-[10px] font-medium text-[var(--color-text-muted)]">
                      {c}
                    </span>
                  </div>
                ))}
              </div>
            </>
          )}
        </Panel>
        <Panel>
          <h3 className="mb-2 text-[14px] font-bold text-[var(--color-text)]">
            타겟 정의
          </h3>
          <p className="text-[14px] leading-relaxed text-[var(--color-text)]">
            <Editable
              path="direction.targetDefinition"
              value={d.targetDefinition}
            />
          </p>
        </Panel>
      </div>

      <Panel className="mt-4">
        <h3 className="mb-3 text-[14px] font-bold text-[var(--color-text)]">
          채널별 전략
        </h3>
        <div className="divide-y divide-[var(--color-divider,#EEE7DF)]">
          {d.channelStrategy.map((c, i) => (
            <div key={i} className="grid grid-cols-[140px_1fr] gap-3 py-2.5">
              <span className="text-[14px] font-bold text-[var(--color-primary)]">
                <Editable
                  path={`direction.channelStrategy.${i}.channel`}
                  value={c.channel}
                />
              </span>
              <span className="text-[14px] leading-relaxed text-[var(--color-text)]">
                <Editable
                  path={`direction.channelStrategy.${i}.rationale`}
                  value={c.rationale}
                />
              </span>
            </div>
          ))}
        </div>
      </Panel>
    </section>
  );
});
function fmtTargetMonth(iso: string) {
  const m = iso.match(/^(\d{4})-(\d{2})$/);
  return m ? `${m[1]}년 ${Number(m[2])}월` : iso;
}
function PlanColumn({
  title,
  emoji,
  items,
  accent,
  pathBase,
}: {
  title: string;
  emoji: string;
  items: string[];
  accent: string;
  pathBase: string;
}) {
  return (
    <Panel className="!p-5">
      <div
        className="mb-1 flex items-center gap-2 border-b-2 pb-2.5"
        style={{ borderColor: accent + "33" }}
      >
        <span
          className="flex h-7 w-7 items-center justify-center rounded-[var(--radius-sm)] text-[14px]"
          style={{ background: accent + "22" }}
        >
          {emoji}
        </span>
        <h3 className="text-[15px] font-extrabold text-[var(--color-text)]">
          {title}
        </h3>
        <span
          className="ml-auto flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[11px] font-bold"
          style={{ background: accent + "1F", color: accent }}
        >
          {items.length}
        </span>
      </div>
      <ol>
        {items.map((it, i) => (
          <li
            key={i}
            className={`flex gap-2.5 py-2.5 text-[14px] leading-relaxed text-[var(--color-text)] ${i ? "border-t border-[var(--color-border)]" : ""}`}
          >
            <span
              className="mt-px flex h-[19px] w-[19px] shrink-0 items-center justify-center rounded-full text-[11px] font-extrabold"
              style={{ background: accent + "22", color: accent }}
            >
              {i + 1}
            </span>
            <span>
              <Editable path={`${pathBase}.${i}`} value={it} />
            </span>
          </li>
        ))}
      </ol>
    </Panel>
  );
}
function ContextCard({
  label,
  value,
  path,
  color,
}: {
  label: string;
  value: string;
  path: string;
  color: string;
}) {
  return (
    <div className="avoid-break overflow-hidden rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface)] shadow-[var(--shadow-sm)]">
      <div className="flex h-full">
        <span
          className="w-1.5 shrink-0"
          style={{ background: color }}
          aria-hidden
        />
        <div className="p-4">
          <h3
            className="mb-1.5 text-[12px] font-black tracking-wide"
            style={{ color }}
          >
            {label}
          </h3>
          <p className="text-[13px] leading-relaxed text-[var(--color-text)]">
            <Editable path={path} value={value} />
          </p>
        </div>
      </div>
    </div>
  );
}
export const SectionMonthlyPlan = memo(function SectionMonthlyPlan({
  report,
}: {
  report: ClinicReport;
}) {
  const p = report.narrative.monthlyActionPlan;
  if (!p) {
    return (
      <section className="print-break-before pt-12">
        <SectionTitle
          index="04"
          title="다음 달 실행 플랜"
          subtitle="시의성과 데이터에 기반한 다음 달 콘텐츠·이벤트 제안"
        />
        <Panel>
          <p className="text-[13px] text-[var(--color-text-muted)]">
            이 항목은 최신 버전에서 추가되었습니다. 상단 <b>‘새 분석’</b>으로
            데이터를 다시 올려 리포트를 생성하면 다음 달 실행 플랜이 표시됩니다.
          </p>
        </Panel>
      </section>
    );
  }
  const blogTopics = p.blogTopics ?? [];
  const reelsIdeas = p.reelsIdeas ?? [];
  const eventIdeas = p.eventIdeas ?? [];
  return (
    <section className="print-break-before pt-12">
      <SectionTitle
        index="04"
        title={`${fmtTargetMonth(p.targetMonth)} 실행 플랜`}
        subtitle="시의성과 데이터에 기반한 다음 달 콘텐츠·이벤트 제안"
      />

      <div className="grid grid-cols-3 gap-3">
        <ContextCard
          label="시의성 · 왜 지금"
          value={p.seasonalContext}
          path="monthlyActionPlan.seasonalContext"
          color="var(--color-secondary)"
        />
        <ContextCard
          label="이 달의 톤앤매너"
          value={p.toneForMonth}
          path="monthlyActionPlan.toneForMonth"
          color="var(--color-secondary)"
        />
        <ContextCard
          label="작년 동월 대비 (YoY)"
          value={p.yoyInsight}
          path="monthlyActionPlan.yoyInsight"
          color="var(--signal-positive)"
        />
      </div>

      <p className="mb-2 mt-6 text-[13px] font-bold text-[var(--color-text-muted)]">
        다음 달 실행안
      </p>
      <div className="grid grid-cols-3 gap-4">
        <PlanColumn
          title="블로그 주제"
          emoji="📝"
          items={blogTopics}
          accent="#1F7A6D"
          pathBase="monthlyActionPlan.blogTopics"
        />
        <PlanColumn
          title="릴스 · 숏폼"
          emoji="🎬"
          items={reelsIdeas}
          accent="#B4541F"
          pathBase="monthlyActionPlan.reelsIdeas"
        />
        <PlanColumn
          title="이벤트 · 프로모션"
          emoji="🎁"
          items={eventIdeas}
          accent="#B8924A"
          pathBase="monthlyActionPlan.eventIdeas"
        />
      </div>
    </section>
  );
});
export const SectionDataBasis = memo(function SectionDataBasis({
  report,
}: {
  report: ClinicReport;
}) {
  const { metrics, dataset, extraTables } = report;
  const a = resolveAvailability(metrics);
  const reg = dataset.months.some((m) => m.regNew != null);
  const hasConsult = (extraTables ?? []).some((t) => /상담/.test(t.title));
  const rows: {
    item: string;
    source: string;
    method: string;
  }[] = [];
  if (a.newReturning)
    rows.push({
      item: "신환 · 구환(재내원)",
      source: reg ? "환자유형 시트" : "내원경로 시트",
      method: `${reg ? "실제 접수 기준" : "내원경로 합계행 기준"} (신환 ${num(metrics.totalNew)}명 / 구환 ${num(metrics.totalReturning)}명)`,
    });
  if (a.revenue)
    rows.push({
      item: "매출",
      source: "기간별 진료비 · 월별 매출",
      method: "총진료비 기준 누적",
    });
  if (a.channels)
    rows.push({
      item: "신환 유입 채널",
      source: "내원경로 시트",
      method: reg
        ? "유입 경로별 신환 — 접수 기준 합계와 집계 방식이 달라 합이 다를 수 있음"
        : "유입 경로별 신환",
    });
  if (metrics.ageDist?.length)
    rows.push({
      item: "연령 분포",
      source: "환자유형(연령대) 시트",
      method: "연령대별 월 합산",
    });
  if (metrics.regionDist?.length)
    rows.push({
      item: "지역 분포",
      source: "지역별 시트",
      method: "읍·면·동 단위 신환 집계",
    });
  if (hasConsult)
    rows.push({
      item: "상담 동의율",
      source: "상담관련자료",
      method: "월별 집계 (개별 상담 내역 미사용)",
    });
  if (a.treatments)
    rows.push({
      item: "진료항목",
      source: "진료항목별 시트",
      method: `항목별 환자수${a.treatmentRevenue ? " · 진료금액" : ""}`,
    });
  if (!rows.length) return null;
  const th =
    "py-1.5 px-2 text-left font-semibold text-[var(--color-text-muted)]";
  const td = "py-1.5 px-2 text-left align-top text-[var(--color-text)]";
  return (
    <section className="print-break-before pt-12">
      <SectionTitle
        index="ℹ"
        title="데이터 산출 기준 · 범위 안내"
        subtitle="각 수치가 어떤 자료를 어떤 기준으로 집계했는지, 무엇이 미반영인지 안내합니다"
      />
      <Panel className="mb-4">
        <h3 className="mb-2 text-[13px] font-bold text-[var(--color-text)]">
          사용한 데이터와 기준
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-[12px]">
            <thead>
              <tr className="border-b border-[var(--color-border-strong)]">
                <th className={th}>항목</th>
                <th className={th}>기준 데이터</th>
                <th className={th}>산출 방식</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr
                  key={r.item}
                  className="border-b border-[var(--color-divider,#EEE7DF)]"
                >
                  <td className={td + " whitespace-nowrap font-semibold"}>
                    {r.item}
                  </td>
                  <td
                    className={
                      td + " whitespace-nowrap text-[var(--color-text-muted)]"
                    }
                  >
                    {r.source}
                  </td>
                  <td className={td}>{r.method}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
      <Panel>
        <h3 className="mb-2 text-[13px] font-bold text-[var(--color-text)]">
          미반영 · 추가 제공 시 반영 가능
        </h3>
        <ul className="space-y-1.5 text-[12px] leading-relaxed text-[var(--color-text)]">
          <li>
            · <b>미수금</b> — 환자 본인부담 미납분은 별도 데이터가 있어야
            정확합니다. (총진료비−수납액 차이엔 공단 청구분이 섞여 있어 임의
            계산 시 부정확)
          </li>
          <li>
            · <b>개인 상담 내역 · 환자 명단</b> — 개인정보 보호를 위해 집계
            수치만 사용합니다.
          </li>
        </ul>
        <p className="mt-2 text-[11px] text-[var(--color-text-faint)]">
          필요한 항목을 추가로 제공해 주시면 그 형식에 맞춰 반영해 드립니다.
        </p>
      </Panel>
    </section>
  );
});
const BUCKET_ORDER = [
  "추천·지인",
  "제휴처(B2B)",
  "디지털",
  "입지(거주·근무)",
  "오프라인 노출",
  "기타",
];
export const SectionAppendix = memo(function SectionAppendix({
  report,
}: {
  report: ClinicReport;
}) {
  const { mask } = useMask();
  const money = (v: number) =>
    mask ? (
      <span className="font-normal text-[var(--color-text-faint)]">비공개</span>
    ) : (
      num(v)
    );
  const a = resolveAvailability(report.metrics);
  const months = report.dataset.months;
  const mp = report.metrics.monthly;
  const n = months.length;
  const chanMap = new Map<
    string,
    {
      bucket: string;
      per: number[];
      total: number;
    }
  >();
  months.forEach((m, i) => {
    for (const c of m.channels) {
      let e = chanMap.get(c.rawLabel);
      if (!e) {
        e = { bucket: c.bucket, per: Array(n).fill(0), total: 0 };
        chanMap.set(c.rawLabel, e);
      }
      e.per[i] += c.newPatients;
      e.total += c.newPatients;
    }
  });
  const sumPer = (
    rows: {
      per: number[];
    }[],
  ) => {
    const a = Array(n).fill(0);
    for (const r of rows) r.per.forEach((v, i) => (a[i] += v));
    return a;
  };
  const chanByBucket = new Map<
    string,
    {
      label: string;
      per: number[];
      total: number;
    }[]
  >();
  for (const [label, e] of chanMap) {
    if (e.total <= 0) continue;
    const arr = chanByBucket.get(e.bucket) ?? [];
    arr.push({ label, per: e.per, total: e.total });
    chanByBucket.set(e.bucket, arr);
  }
  type ARow = {
    kind: "sub" | "item" | "rest";
    label: string;
    per: number[];
    total: number;
    bucket: string;
  };
  const TOP_PER_BUCKET = 4;
  const chanDisplay: ARow[] = [];
  for (const bucket of BUCKET_ORDER) {
    const arr = (chanByBucket.get(bucket) ?? []).sort(
      (a, b) => b.total - a.total,
    );
    if (!arr.length) continue;
    chanDisplay.push({
      kind: "sub",
      label: bucket,
      per: sumPer(arr),
      total: arr.reduce((s, r) => s + r.total, 0),
      bucket,
    });
    const top = arr.slice(0, TOP_PER_BUCKET);
    const rest = arr.slice(TOP_PER_BUCKET);
    for (const r of top) chanDisplay.push({ kind: "item", ...r, bucket });
    if (rest.length)
      chanDisplay.push({
        kind: "rest",
        label: `그 외 ${rest.length}개 합산`,
        per: sumPer(rest),
        total: rest.reduce((s, r) => s + r.total, 0),
        bucket,
      });
  }
  const ENTITY_RE =
    /^\s*[CL]-\s?\d|[가-힣](치과|병원|의원)|협회|조합|노동조합|노조|연맹|지회|본부|㈜|\(주\)|주식회사/;
  const isPartnerName = (r: ARow) =>
    r.kind === "item" &&
    (r.bucket === "제휴처(B2B)" || ENTITY_RE.test(r.label));
  const txLabel = new Map(
    report.metrics.treatmentMix.map((t) => [t.key, t.label]),
  );
  const txMap = new Map<
    string,
    {
      per: number[];
      amt: number;
      pat: number;
    }
  >();
  months.forEach((m, i) => {
    for (const t of m.treatments) {
      const label = txLabel.get(t.key) ?? t.key;
      let e = txMap.get(label);
      if (!e) {
        e = { per: Array(n).fill(0), amt: 0, pat: 0 };
        txMap.set(label, e);
      }
      e.per[i] += t.patients;
      e.amt += t.amount;
      e.pat += t.patients;
    }
  });
  const txRows = [...txMap.entries()].sort((a, b) => b[1].amt - a[1].amt);
  const th =
    "py-1.5 px-2 text-right font-semibold text-[var(--color-text-muted)]";
  const td = "tnum py-1 px-2 text-right text-[var(--color-text)]";
  const tdL = "py-1 px-2 text-left text-[var(--color-text)]";
  return (
    <section className="print-break-before pt-12">
      <SectionTitle
        index="A"
        title="데이터 부록 — 원본 대조표"
        subtitle="병원 차트 프로그램의 수치와 직접 대조할 수 있는 원본 집계입니다"
      />

      {(a.revenue || a.newReturning) && (
        <Panel className="mb-4">
          <h3 className="mb-2 text-[13px] font-bold text-[var(--color-text)]">
            ① 월별{" "}
            {[a.revenue && "매출", a.newReturning && "신환·구환"]
              .filter(Boolean)
              .join(" · ")}
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-[12px]">
              <thead>
                <tr className="border-b border-[var(--color-border-strong)]">
                  <th className={th + " text-left"}>구분</th>
                  {mp.map((p) => (
                    <th key={p.month} className={th}>
                      {p.label}
                    </th>
                  ))}
                  <th className={th}>합계</th>
                </tr>
              </thead>
              <tbody>
                {a.revenue && (
                  <tr className="border-b border-[var(--color-divider,#EEE7DF)]">
                    <td className={tdL + " font-semibold"}>매출(원)</td>
                    {mp.map((p) => (
                      <td key={p.month} className={td}>
                        {money(p.revenue)}
                      </td>
                    ))}
                    <td className={td + " font-bold"}>
                      {money(report.metrics.totalRevenue)}
                    </td>
                  </tr>
                )}
                {a.newReturning && (
                  <tr className="border-b border-[var(--color-divider,#EEE7DF)]">
                    <td className={tdL + " font-semibold"}>신환(명)</td>
                    {mp.map((p) => (
                      <td key={p.month} className={td}>
                        {num(p.newPatients)}
                      </td>
                    ))}
                    <td className={td + " font-bold"}>
                      {num(report.metrics.totalNew)}
                    </td>
                  </tr>
                )}
                {a.returning && (
                  <tr>
                    <td className={tdL + " font-semibold"}>구환(명)</td>
                    {mp.map((p) => (
                      <td key={p.month} className={td}>
                        {num(p.returning)}
                      </td>
                    ))}
                    <td className={td + " font-bold"}>
                      {num(report.metrics.totalReturning)}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          {(a.revenue ||
            report.dataset.months.some((mm) => mm.regNew != null)) && (
            <p className="mt-1.5 text-[10px] text-[var(--color-text-faint)]">
              {a.revenue && "매출 = ‘총 진료비’ 기준. "}
              {report.dataset.months.some((mm) => mm.regNew != null) &&
                "신환·구환 = ‘환자유형’ 시트(실제 접수 기준). 아래 ③ 내원경로별 신환은 유입 경로 기준이라 집계 방식이 달라 합계가 다를 수 있습니다."}
            </p>
          )}
        </Panel>
      )}

      {a.treatments && txRows.length > 0 && (
        <Panel className="mb-4">
          <h3 className="mb-2 text-[13px] font-bold text-[var(--color-text)]">
            ② 진료항목별 월별 환자수{a.treatmentRevenue ? " + 총 진료금액" : ""}
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-[12px]">
              <thead>
                <tr className="border-b border-[var(--color-border-strong)]">
                  <th className={th + " text-left"}>진료항목</th>
                  {mp.map((p) => (
                    <th key={p.month} className={th}>
                      {p.label}
                    </th>
                  ))}
                  {a.treatmentRevenue && <th className={th}>총 진료금액</th>}
                </tr>
              </thead>
              <tbody>
                {txRows.map(([label, e]) => (
                  <tr
                    key={label}
                    className="border-b border-[var(--color-divider,#EEE7DF)]"
                  >
                    <td className={tdL}>{label}</td>
                    {e.per.map((v, i) => (
                      <td key={i} className={td}>
                        {v}
                      </td>
                    ))}
                    {a.treatmentRevenue && (
                      <td className={td + " font-semibold"}>{money(e.amt)}</td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      )}

      {a.channels && (
        <Panel>
          <h3 className="mb-2 text-[13px] font-bold text-[var(--color-text)]">
            ③ 내원경로별 월별 신환수 (버킷 소계)
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-[12px]">
              <thead>
                <tr className="border-b border-[var(--color-border-strong)]">
                  <th className={th + " text-left"}>내원경로 / 분류</th>
                  {mp.map((p) => (
                    <th key={p.month} className={th}>
                      {p.label}
                    </th>
                  ))}
                  <th className={th}>합계</th>
                </tr>
              </thead>
              <tbody>
                {chanDisplay.map((r, idx) => {
                  if (r.kind === "sub") {
                    return (
                      <tr
                        key={`s${idx}`}
                        className="border-t-2 border-[var(--color-border-strong)] bg-[var(--color-surface-alt)]"
                      >
                        <td className="py-1.5 px-2 text-left font-bold text-[var(--color-primary)]">
                          {r.label}
                        </td>
                        {r.per.map((v, i) => (
                          <td key={i} className={td + " font-bold"}>
                            {v}
                          </td>
                        ))}
                        <td className={td + " font-black"}>{r.total}</td>
                      </tr>
                    );
                  }
                  const faint = r.kind === "rest";
                  return (
                    <tr
                      key={`${r.kind}${idx}`}
                      className="border-b border-[var(--color-divider,#EEE7DF)]"
                    >
                      <td
                        className={`py-1 px-2 pl-5 text-left ${faint ? "italic text-[var(--color-text-faint)]" : "text-[var(--color-text)]"}`}
                      >
                        {mask && isPartnerName(r) ? (
                          <Sensitive>{r.label}</Sensitive>
                        ) : (
                          r.label
                        )}
                      </td>
                      {r.per.map((v, i) => (
                        <td
                          key={i}
                          className={
                            td +
                            (v === 0 ? " text-[var(--color-text-faint)]" : "")
                          }
                        >
                          {v}
                        </td>
                      ))}
                      <td className={td + " font-semibold"}>{r.total}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className="mt-1.5 text-[10px] text-[var(--color-text-faint)]">
            버킷(굵은 줄)은 소계, 그 아래는 상위 경로 개별값이며 소액 경로는 ‘그
            외 N개 합산’으로 묶었습니다. 신환수 0인 경로는 생략. 값은 각 월
            ‘신환수’ 원본 기준.
            {report.dataset.months.some((mm) => mm.regNew != null) &&
              " 이 표는 내원경로(유입) 기준이라 ① 신환 합계(접수 기준)와 차이가 있을 수 있습니다."}
          </p>
        </Panel>
      )}
    </section>
  );
});
export const SectionRoadmap = memo(function SectionRoadmap({
  report,
}: {
  report: ClinicReport;
}) {
  const { metrics, narrative } = report;
  const pkg = narrative.proposedPackage;
  return (
    <section className="print-break-before pt-12">
      <SectionTitle
        index="05"
        title="실행 로드맵 · 제안"
        subtitle="단계별 실행안과 제안 패키지"
      />

      <div className="grid grid-cols-3 gap-3">
        {narrative.roadmap.map((p, i) => (
          <Panel key={i}>
            <div className="mb-1 flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[var(--color-primary)] text-[12px] font-black text-white">
                {i + 1}
              </span>
              <span className="text-[13px] font-bold text-[var(--color-primary)]">
                <Editable path={`roadmap.${i}.phase`} value={p.phase} />
              </span>
            </div>
            <p className="mb-2 text-[11px] font-semibold text-[var(--color-secondary)]">
              <Editable path={`roadmap.${i}.period`} value={p.period} />
            </p>
            <ul className="mb-2 space-y-1.5">
              {p.actions.map((a, j) => (
                <li
                  key={j}
                  className="flex gap-1.5 text-[13px] leading-snug text-[var(--color-text)]"
                >
                  <span className="text-[var(--signal-positive)]">✓</span>
                  <span>
                    <Editable path={`roadmap.${i}.actions.${j}`} value={a} />
                  </span>
                </li>
              ))}
            </ul>
            <p className="rounded-[var(--radius-sm)] bg-[var(--color-surface-alt)] px-2.5 py-1.5 text-[12px] text-[var(--color-text-muted)]">
              목표 · <Editable path={`roadmap.${i}.goal`} value={p.goal} />
            </p>
          </Panel>
        ))}
      </div>

      <Panel className="mt-5 border-2 border-[var(--color-primary)]">
        <span className="text-[11px] font-bold tracking-widest text-[var(--color-secondary)]">
          제안 패키지
        </span>
        <h3 className="mt-1 text-[22px] font-black text-[var(--color-primary)]">
          <Editable path="proposedPackage.name" value={pkg.name} />
        </h3>
        <p className="mt-2.5 text-[14px] leading-relaxed text-[var(--color-text)]">
          <Editable path="proposedPackage.rationale" value={pkg.rationale} />
        </p>
        <div className="mt-4 grid grid-cols-2 gap-2.5">
          {pkg.items.map((it, i) => (
            <div
              key={i}
              className="flex items-start gap-2 rounded-[var(--radius-sm)] bg-[var(--color-surface-alt)] px-3.5 py-2.5"
            >
              <span className="mt-0.5 text-[13px] font-black text-[var(--signal-positive)]">
                ✓
              </span>
              <span className="text-[13px] font-semibold leading-snug text-[var(--color-text)]">
                <Editable path={`proposedPackage.items.${i}`} value={it} />
              </span>
            </div>
          ))}
        </div>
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

      <p className="mt-6 text-center text-[10px] text-[var(--color-text-faint)]">
        {resolveAvailability(metrics).revenue ? (
          <>
            본 리포트는 <Sensitive>{wonFull(metrics.totalRevenue)}</Sensitive>{" "}
            규모의 {report.dataset.range.from.replace("-", ".")}~
            {report.dataset.range.to.replace("-", ".")} 운영 데이터를 기반으로
            작성되었습니다. · 루네앤리프
          </>
        ) : (
          <>
            본 리포트는 {report.dataset.range.from.replace("-", ".")}~
            {report.dataset.range.to.replace("-", ".")} 운영 데이터를 기반으로
            작성되었습니다. · 루네앤리프
          </>
        )}
      </p>
    </section>
  );
});
export const SectionAgeDist = memo(function SectionAgeDist({
  ageDist,
}: {
  ageDist: AgeDist[];
}) {
  if (!ageDist.length) return null;
  const total = ageDist.reduce((s, r) => s + r.patients, 0);
  const maxNew = Math.max(...ageDist.map((r) => r.newPatients), 1);
  return (
    <section className="mt-10">
      <SectionTitle
        index="▸"
        title="연령별 환자 분포"
        subtitle="내원 환자 연령대 분석"
      />
      <Panel>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[var(--color-border)] text-[var(--color-text-muted)] text-xs">
                <th className="text-left py-2 pr-4 font-medium">연령대</th>
                <th className="text-right py-2 px-3 font-medium">내원</th>
                <th className="text-right py-2 px-3 font-medium">신환</th>
                <th className="text-right py-2 px-3 font-medium">구환</th>
                <th className="py-2 px-3 font-medium w-32">신환 비중</th>
              </tr>
            </thead>
            <tbody>
              {ageDist.map((r) => (
                <tr
                  key={r.ageGroup}
                  className="border-b border-[var(--color-border-subtle)] hover:bg-[var(--color-surface-alt)]"
                >
                  <td className="py-2 pr-4 font-medium">{r.ageGroup}</td>
                  <td className="text-right py-2 px-3">
                    {r.patients.toLocaleString()}
                  </td>
                  <td className="text-right py-2 px-3 text-[var(--color-primary)] font-medium">
                    {r.newPatients.toLocaleString()}
                  </td>
                  <td className="text-right py-2 px-3 text-[var(--color-text-muted)]">
                    {r.returning.toLocaleString()}
                  </td>
                  <td className="py-2 px-3">
                    <div className="flex items-center gap-2">
                      <div className="flex-1 bg-[var(--color-border-subtle)] rounded-full h-1.5">
                        <div
                          className="h-1.5 rounded-full bg-[var(--color-primary)]"
                          style={{
                            width: `${(r.newPatients / maxNew) * 100}%`,
                          }}
                        />
                      </div>
                      <span className="text-xs text-[var(--color-text-muted)] w-10 text-right">
                        {total > 0
                          ? `${((r.patients / total) * 100).toFixed(1)}%`
                          : "-"}
                      </span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </section>
  );
});
export const SectionRegionDist = memo(function SectionRegionDist({
  regionDist,
}: {
  regionDist: RegionDist[];
}) {
  if (!regionDist.length) return null;
  const maxNew = Math.max(...regionDist.map((r) => r.newPatients), 1);
  return (
    <section className="mt-10">
      <SectionTitle
        index="▸"
        title="지역별 환자 분포"
        subtitle="신환 기준 상위 지역"
      />
      <Panel>
        <div className="space-y-2">
          {regionDist.map((r) => (
            <div key={r.region} className="flex items-center gap-3 py-1">
              <span className="text-sm w-52 truncate text-[var(--color-text-body)] shrink-0">
                {r.region}
              </span>
              <div className="flex-1 bg-[var(--color-border-subtle)] rounded-full h-2">
                <div
                  className="h-2 rounded-full bg-[var(--color-accent,var(--color-primary))]"
                  style={{ width: `${(r.newPatients / maxNew) * 100}%` }}
                />
              </div>
              <span className="text-sm font-medium text-[var(--color-primary)] w-12 text-right shrink-0">
                {r.newPatients}명
              </span>
            </div>
          ))}
        </div>
      </Panel>
    </section>
  );
});
export const SectionConsultStats = memo(function SectionConsultStats({
  stats,
}: {
  stats: ConsultStats;
}) {
  const fmt = (n: number) =>
    n >= 10000000
      ? `${(n / 10000000).toFixed(1)}천만원`
      : n >= 10000
        ? `${Math.round(n / 10000)}만원`
        : `${n.toLocaleString()}원`;
  return (
    <section className="mt-10">
      <SectionTitle
        index="▸"
        title="상담 성과"
        subtitle="확정률 및 상담 금액 현황"
      />
      <div className="grid grid-cols-3 gap-4 mb-4">
        <StatCard label="총 상담 건수" value={`${stats.totalPlanned}건`} />
        <StatCard label="확정 건수" value={`${stats.totalConfirmed}건`} />
        <StatCard
          label="전체 확정률"
          value={`${(stats.confirmRate * 100).toFixed(1)}%`}
          delta={
            stats.confirmRate >= 0.7
              ? { up: true, text: "양호" }
              : stats.confirmRate >= 0.5
                ? { up: true, flat: true, text: "보통" }
                : { up: false, text: "낮음" }
          }
        />
      </div>
      {stats.confirmedAmount > 0 && (
        <Callout severity="positive" title="확정 금액">
          확정 금액 합계: <strong>{fmt(stats.confirmedAmount)}</strong>
        </Callout>
      )}
      {stats.rows.length > 1 && (
        <Panel className="mt-3">
          <p className="text-xs text-[var(--color-text-muted)] mb-3">
            상담실별 현황
          </p>
          <div className="space-y-2">
            {[...stats.rows]
              .sort((a, b) => b.confirmed - a.confirmed)
              .slice(0, 8)
              .map((r, i) => (
                <div key={i} className="flex items-center gap-3 text-sm">
                  <span className="w-28 truncate text-[var(--color-text-body)]">
                    {r.counselor}
                  </span>
                  <span className="w-16 text-right">{r.planned}건</span>
                  <div className="flex-1 bg-[var(--color-border-subtle)] rounded-full h-1.5">
                    <div
                      className="h-1.5 rounded-full bg-[var(--color-success,#22c55e)]"
                      style={{ width: `${r.confirmRate * 100}%` }}
                    />
                  </div>
                  <span className="w-14 text-right font-medium text-[var(--color-primary)]">
                    {(r.confirmRate * 100).toFixed(0)}%
                  </span>
                </div>
              ))}
          </div>
        </Panel>
      )}
    </section>
  );
});
export const SectionMonthlyAccess = memo(function SectionMonthlyAccess({
  rows,
}: {
  rows: MonthlyAccessRow[];
}) {
  if (!rows.length) return null;
  const maxNew = Math.max(...rows.map((r) => r.newPatients), 1);
  const shortMo = (iso: string) => {
    const m = iso.match(/^(\d{4})-(\d{2})$/);
    return m ? `${Number(m[2])}월` : iso;
  };
  return (
    <section className="mt-10">
      <SectionTitle
        index="▸"
        title="월별 접수 현황"
        subtitle="진료일수·신환·접수환자 추이"
      />
      <Panel>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[var(--color-border)] text-[var(--color-text-muted)] text-xs">
                <th className="text-left py-2 pr-4 font-medium">월</th>
                <th className="text-right py-2 px-3 font-medium">진료일수</th>
                <th className="text-right py-2 px-3 font-medium">신환</th>
                <th className="text-right py-2 px-3 font-medium">접수환자</th>
                <th className="text-right py-2 px-3 font-medium">총접수</th>
                <th className="py-2 px-3 font-medium w-24">신환 추이</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr
                  key={r.month}
                  className="border-b border-[var(--color-border-subtle)] hover:bg-[var(--color-surface-alt)]"
                >
                  <td className="py-2 pr-4 font-medium">{shortMo(r.month)}</td>
                  <td className="text-right py-2 px-3 text-[var(--color-text-muted)]">
                    {r.workDays}일
                  </td>
                  <td className="text-right py-2 px-3 text-[var(--color-primary)] font-medium">
                    {r.newPatients.toLocaleString()}
                  </td>
                  <td className="text-right py-2 px-3">
                    {r.receptions.toLocaleString()}
                  </td>
                  <td className="text-right py-2 px-3 text-[var(--color-text-muted)]">
                    {r.totalReceptions.toLocaleString()}
                  </td>
                  <td className="py-2 px-3">
                    <div className="bg-[var(--color-border-subtle)] rounded-full h-1.5">
                      <div
                        className="h-1.5 rounded-full bg-[var(--color-primary)]"
                        style={{ width: `${(r.newPatients / maxNew) * 100}%` }}
                      />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </section>
  );
});
