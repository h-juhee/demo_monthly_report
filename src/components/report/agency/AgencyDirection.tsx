import { memo } from "react";
import type { AgencyReport } from "@/types/agency";
import { StatCard, ActionCard } from "@/components/ui/Primitives";
import { AgencySectionHead } from "./agencyKit";
import { Editable, EditableText } from "@/components/ui/Editable";
import { computeAgencyHighlights } from "@/lib/analytics/agencyHighlights";
import { periodBadge } from "./agencyUtils";
export const SectionAgencyDirection = memo(function SectionAgencyDirection({
  report,
}: {
  report: AgencyReport;
}) {
  const h = computeAgencyHighlights(report);
  const evid = [
    h.metPct !== null && {
      label: "계약 충족",
      value: h.metPct >= 100 ? "전체 충족" : `${h.metPct}%`,
      tone: (h.metPct >= 80 ? "positive" : "neutral") as "positive" | "neutral",
      sub: h.metTotal ? `${h.metMet}/${h.metTotal}종` : undefined,
    },
    h.placeKw > 0 && {
      label: "상위노출 키워드",
      value: `${h.placeTop10 || h.placeKw}개`,
      tone: "positive" as const,
      sub: h.placeTop10 ? `${h.placeKw}개 중 상위` : "노출 진행",
    },
    h.blogTotal > 0 && {
      label: "블로그 발행",
      value: `${h.blogTotal}편`,
      tone: "neutral" as const,
      sub: `정보성 ${h.blogInfo}·임상 ${h.blogClin}`,
    },
    h.bookingRequests > 0 && {
      label: "예약 신청",
      value: `${h.bookingRequests}건`,
      tone: "neutral" as const,
      sub: h.bookingVisited > 0 ? `내원 ${h.bookingVisited}` : undefined,
    },
  ].filter(Boolean) as {
    label: string;
    value: string;
    tone: "neutral" | "positive";
    sub?: string;
  }[];
  const dir = h.direction;
  return (
    <section className="print-break-before pt-12">
      <AgencySectionHead
        sublabel="DIRECTION"
        title="마케팅 방향성"
        subtitle="실행 데이터 기반 · 다음 기간 중점 과제"
        badge={periodBadge(report.dataset.range.from, report.dataset.range.to)}
      />

      {evid.length > 0 && (
        <div
          className={`mb-5 grid grid-cols-2 gap-3 ${evid.length >= 4 ? "sm:grid-cols-4" : evid.length === 3 ? "sm:grid-cols-3" : "sm:grid-cols-2"}`}
        >
          {evid.map((e) => (
            <StatCard
              key={e.label}
              label={e.label}
              value={e.value}
              tone={e.tone}
              sub={e.sub}
            />
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {dir.map((d, i) => (
          <div
            key={i}
            className={i === 0 && dir.length > 1 ? "sm:col-span-2" : ""}
          >
            <ActionCard
              index={i + 1}
              accent="var(--color-primary)"
              title={
                <Editable
                  path={`@@dir.item.${i}`}
                  value={report.manualEdits?.[`dir.item.${i}`] ?? d}
                />
              }
            />
          </div>
        ))}
      </div>

      <p className="mt-4 text-[11px] text-[var(--color-text-faint)]">
        <EditableText
          k="note.direction"
          edits={report.manualEdits}
          def="실행 데이터를 바탕으로 정리한 다음 기간 운영 방향입니다."
        />
      </p>
    </section>
  );
});
