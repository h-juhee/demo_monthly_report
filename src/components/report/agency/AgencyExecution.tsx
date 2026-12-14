import { memo, type ReactNode } from "react";
const Image = ({ unoptimized, priority, fill, ...props }: any) => (
  <img {...props} />
);
import type { AgencyReport } from "@/types/agency";
import { Sensitive, useMask } from "@/components/ui/Mask";
import { EditableText } from "@/components/ui/Editable";
import { PlaceCalendar } from "../PlaceCalendar";
import { computeAgencyHighlights } from "@/lib/analytics/agencyHighlights";
import { periodBadge, shortMonth } from "./agencyUtils";
const NAVY = "#3182F6";
const GREEN = "#16a34a";
const RED = "#dc2626";
const GRAPHITE = "#1a2233";
const PEWTER = "#667085";
const ASH = "#98a2b3";
const DRIFT = "#e6eaf1";
const PAPER = "#f1f4f9";
const SAND = "#d3dbe7";
const VELLUM = "#f6f9fc";
const SOFT_SHADOW =
  "0 1px 3px rgba(16,24,40,0.09), 0 1px 2px rgba(16,24,40,0.05)";
const V5_CARD_BORDER = "#e2e8f0";
const V5_CARD_SHADOW = "0 2px 8px rgba(0,0,0,0.05), 0 1px 3px rgba(0,0,0,0.03)";
const V5_ACCENT_BG = "rgba(49,130,246,0.06)";
function Band({
  children,
}: {
  bg?: string;
  border?: string;
  children: ReactNode;
}) {
  return (
    <div
      className="avoid-break"
      style={{
        background: "white",
        border: `1px solid ${V5_CARD_BORDER}`,
        borderRadius: 20,
        padding: "24px 28px",
        boxShadow: V5_CARD_SHADOW,
        marginBottom: 16,
      }}
    >
      {children}
    </div>
  );
}
const EMOJI_BG: Record<string, string> = {
  "📅": "#dbeafe",
  "✅": "#dcfce7",
  "✍️": "#ede9fe",
  "📢": "#fff7ed",
  "📍": "#fef3c7",
  "🎨": "#fce7f3",
  "🖼️": "#f0fdf4",
  "⭐": "#fef9c3",
  "📊": "#e0f2fe",
  "🏆": "#fef3c7",
};
function Kicker({
  n,
  label,
  emoji,
}: {
  n: number;
  label: string;
  emoji?: string;
}) {
  const iconBg = emoji ? (EMOJI_BG[emoji] ?? "#f1f5f9") : "#f1f5f9";
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        marginBottom: 20,
        paddingBottom: 16,
        borderBottom: `1px solid ${V5_CARD_BORDER}`,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        {emoji && (
          <div
            style={{
              width: 40,
              height: 40,
              borderRadius: 12,
              background: iconBg,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 18,
              flexShrink: 0,
            }}
          >
            {emoji}
          </div>
        )}
        <div>
          <div
            style={{
              fontSize: 16,
              fontWeight: 800,
              color: GRAPHITE,
              lineHeight: 1.2,
            }}
          >
            {label}
          </div>
          <div
            style={{
              fontSize: 10,
              fontWeight: 700,
              color: ASH,
              letterSpacing: "0.06em",
              textTransform: "uppercase" as const,
              marginTop: 3,
            }}
          >
            Performance Analysis
          </div>
        </div>
      </div>
      <span
        style={{
          fontSize: 11,
          fontWeight: 700,
          padding: "5px 12px",
          borderRadius: 9999,
          background: V5_ACCENT_BG,
          color: NAVY,
          border: `1px solid rgba(49,130,246,0.15)`,
        }}
      >
        #{n}
      </span>
    </div>
  );
}
function DonutRing({
  pct,
  color = NAVY,
  size = 80,
  stroke = 9,
  label,
  sub,
}: {
  pct: number;
  color?: string;
  size?: number;
  stroke?: number;
  label?: ReactNode;
  sub?: ReactNode;
}) {
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const capped = Math.min(Math.max(pct, 0), 100);
  const filled = circ * (capped / 100);
  return (
    <div
      style={{ position: "relative", width: size, height: size, flexShrink: 0 }}
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        style={{ transform: "rotate(-90deg)", display: "block" }}
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={DRIFT}
          strokeWidth={stroke}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeDasharray={`${filled} ${circ - filled}`}
          strokeLinecap="round"
        />
      </svg>
      {(label || sub) && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            textAlign: "center",
          }}
        >
          {label && (
            <span
              style={{
                fontSize: Math.round(size / 5),
                fontWeight: 900,
                color: GRAPHITE,
                lineHeight: 1,
                fontVariantNumeric: "tabular-nums",
              }}
            >
              {label}
            </span>
          )}
          {sub && (
            <span
              style={{
                fontSize: Math.round(size / 9),
                color: PEWTER,
                marginTop: 2,
              }}
            >
              {sub}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
function PhaseCard({
  month,
  isCurrent,
  children,
}: {
  month: string;
  isCurrent: boolean;
  children: ReactNode;
}) {
  const mo = parseInt(month.split("-")[1] ?? "0");
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "64px 1fr",
        border: `1px solid ${isCurrent ? NAVY : DRIFT}`,
        borderRadius: 12,
        overflow: "hidden",
        marginBottom: 12,
      }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: isCurrent ? NAVY : SAND,
          color: isCurrent ? "white" : NAVY,
          padding: "16px 0",
          textAlign: "center",
          lineHeight: 1.2,
        }}
      >
        <span
          style={{ fontSize: 24, fontWeight: 900, letterSpacing: "-0.03em" }}
        >
          {mo}
        </span>
        <span style={{ fontSize: 11, fontWeight: 700 }}>월</span>
        {isCurrent && (
          <span
            style={{
              fontSize: 9,
              background: "rgba(255,255,255,0.25)",
              borderRadius: 4,
              padding: "1px 5px",
              marginTop: 4,
            }}
          >
            당월
          </span>
        )}
      </div>
      <div
        style={{
          background: isCurrent ? VELLUM : "white",
          padding: "16px 18px",
        }}
      >
        {children}
      </div>
    </div>
  );
}
function TouchRow({
  icon,
  title,
  sub,
  badge,
  badgeBg = PAPER,
  badgeColor = NAVY,
  href,
  unpublished = false,
}: {
  icon: ReactNode;
  title: ReactNode;
  sub?: ReactNode;
  badge?: ReactNode;
  badgeBg?: string;
  badgeColor?: string;
  href?: string;
  unpublished?: boolean;
}) {
  const inner = (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "36px 1fr auto",
        gap: 12,
        alignItems: "center",
        background: "white",
        border: unpublished ? `1px solid ${RED}` : `1px solid ${DRIFT}`,
        borderLeft: unpublished ? `4px solid ${RED}` : "4px solid transparent",
        borderRadius: 10,
        padding: "12px 14px",
        boxShadow: SOFT_SHADOW,
      }}
    >
      <div
        style={{
          width: 32,
          height: 32,
          borderRadius: 8,
          background: PAPER,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: 15,
          flexShrink: 0,
          border: `1px solid ${DRIFT}`,
        }}
      >
        {icon}
      </div>
      <div style={{ minWidth: 0 }}>
        <div
          style={{
            fontSize: 13,
            fontWeight: 600,
            color: unpublished ? PEWTER : GRAPHITE,
            lineHeight: 1.35,
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
          }}
        >
          {title}
        </div>
        {sub && (
          <div style={{ fontSize: 11.5, color: PEWTER, marginTop: 2 }}>
            {sub}
          </div>
        )}
      </div>
      {badge && (
        <span
          style={{
            fontSize: 10.5,
            fontWeight: 700,
            padding: "3px 9px",
            borderRadius: 9999,
            whiteSpace: "nowrap",
            flexShrink: 0,
            background: badgeBg,
            color: badgeColor,
          }}
        >
          {badge}
        </span>
      )}
    </div>
  );
  if (href)
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        style={{ display: "block" }}
      >
        {inner}
      </a>
    );
  return inner;
}
function NoteBox({ children }: { children: ReactNode }) {
  return (
    <div
      style={{
        background: PAPER,
        border: `1px solid ${SAND}`,
        borderRadius: 10,
        padding: "13px 17px",
        fontSize: 12.5,
        color: GRAPHITE,
        lineHeight: 1.7,
      }}
    >
      {children}
    </div>
  );
}
function fmtDelta(value: number | null | undefined, unit = "건") {
  if (typeof value !== "number") return "전월 없음";
  if (value === 0) return "변동 없음";
  return `${value > 0 ? "+" : ""}${value.toLocaleString("ko-KR")}${unit}`;
}
function DeltaPill({
  label,
  value,
  unit = "건",
  goodWhenDown = false,
}: {
  label: string;
  value: number | null;
  unit?: string;
  goodWhenDown?: boolean;
}) {
  const changed = typeof value === "number" && value !== 0;
  const good =
    typeof value === "number" ? (goodWhenDown ? value < 0 : value > 0) : false;
  const color = !changed ? PEWTER : good ? GREEN : RED;
  const bg = !changed ? PAPER : good ? "#f0fdf4" : "#fef2f2";
  return (
    <div
      style={{
        borderRadius: 9,
        background: bg,
        border: `1px solid ${changed ? (good ? "#bbf7d0" : "#fecaca") : DRIFT}`,
        padding: "10px 12px",
      }}
    >
      <div style={{ fontSize: 10.5, color: PEWTER, marginBottom: 3 }}>
        {label}
      </div>
      <div
        style={{
          fontSize: 14,
          fontWeight: 900,
          color,
          fontVariantNumeric: "tabular-nums",
        }}
      >
        {fmtDelta(value, unit)}
      </div>
    </div>
  );
}
function ContractMatrix({ report }: { report: AgencyReport }) {
  const cc = report.contractCheck;
  if (!cc || !cc.hasContract) return null;
  const allLabels = [
    ...new Set(
      cc.monthly.flatMap((m) =>
        m.lines.filter((l) => l.comparable || l.unlinked).map((l) => l.label),
      ),
    ),
  ];
  const ccTableMonths = [...cc.monthly]
    .filter((m) => m.lines.some((l) => l.comparable || l.unlinked))
    .sort((a, b) => a.month.localeCompare(b.month));
  if (allLabels.length === 0 || ccTableMonths.length === 0) return null;
  const lastCcMonth = ccTableMonths[ccTableMonths.length - 1]?.month;
  const lastM = ccTableMonths[ccTableMonths.length - 1];
  const lastLines = lastM ? lastM.lines.filter((l) => l.comparable) : [];
  const lastMet = lastLines.filter((l) => l.status !== "short").length;
  const lastShort = lastLines.length - lastMet;
  return (
    <Band bg="white">
      <Kicker n={2} label="계약 이행 현황" emoji="✅" />
      <p style={{ fontSize: 11.5, color: PEWTER, marginBottom: 18 }}>
        <EditableText
          k="cap.contract"
          edits={report.manualEdits}
          def="월별 계약 항목과 실제 실행 건수. ✓=달성  !=미달."
        />
      </p>
      {lastLines.length > 0 && (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 20,
            marginBottom: 20,
          }}
        >
          <DonutRing
            pct={Math.round((lastMet / lastLines.length) * 100)}
            color={lastShort === 0 ? GREEN : PEWTER}
            size={72}
            label={lastShort === 0 ? "✓" : `${lastMet}/${lastLines.length}`}
            sub={lastM ? shortMonth(lastM.month) : ""}
          />
          <div>
            <div
              style={{
                display: "flex",
                alignItems: "baseline",
                flexWrap: "wrap",
                gap: 10,
                marginBottom: 6,
              }}
            >
              <span
                style={{
                  fontSize: 24,
                  fontWeight: 900,
                  letterSpacing: "-0.03em",
                  color: lastShort > 0 ? GRAPHITE : NAVY,
                  fontVariantNumeric: "tabular-nums",
                }}
              >
                {lastShort === 0
                  ? "전체 충족"
                  : `${lastMet}/${lastLines.length}`}
              </span>
              <span style={{ fontSize: 12, color: PEWTER }}>
                계약 {allLabels.length}종
                {lastM ? ` · ${shortMonth(lastM.month)} 기준` : ""}
              </span>
            </div>
            {lastShort > 0 && (
              <span
                style={{
                  fontSize: 11.5,
                  fontWeight: 700,
                  padding: "3px 10px",
                  borderRadius: 9999,
                  background: "#fef2f2",
                  color: RED,
                }}
              >
                미달 {lastShort}종
              </span>
            )}
          </div>
        </div>
      )}
      <div className="agency-contract-table-wrap" style={{ overflowX: "auto" }}>
        <table
          className="agency-contract-table"
          style={{
            width: "100%",
            borderCollapse: "collapse",
            fontSize: 12.5,
            border: `1px solid ${DRIFT}`,
          }}
        >
          <thead>
            <tr
              style={{
                background: PAPER,
                color: PEWTER,
                borderBottom: `2px solid ${SAND}`,
              }}
            >
              <th
                style={{
                  textAlign: "left",
                  padding: "11px 14px",
                  fontWeight: 700,
                  fontSize: 11,
                  letterSpacing: "0.06em",
                  textTransform: "uppercase",
                  whiteSpace: "nowrap",
                }}
              >
                항목
              </th>
              {ccTableMonths.map((m) => {
                const isCurr = m.month === lastCcMonth;
                return (
                  <th
                    key={m.month}
                    style={{
                      textAlign: "center",
                      padding: "11px 12px",
                      fontWeight: 700,
                      fontSize: 11.5,
                      letterSpacing: "0.02em",
                      whiteSpace: "nowrap",
                      color: isCurr ? NAVY : PEWTER,
                    }}
                  >
                    {shortMonth(m.month)}
                    {isCurr && ccTableMonths.length > 1 && (
                      <span
                        style={{
                          marginLeft: 6,
                          fontSize: 9,
                          fontWeight: 800,
                          background: NAVY,
                          color: "white",
                          borderRadius: 4,
                          padding: "1px 5px",
                          verticalAlign: "middle",
                        }}
                      >
                        당월
                      </span>
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {allLabels.map((label, ri) => (
              <tr
                key={label}
                style={{
                  borderTop: `1px solid ${DRIFT}`,
                  background: ri % 2 === 1 ? PAPER : "white",
                }}
              >
                <td
                  style={{
                    padding: "10px 14px",
                    color: GRAPHITE,
                    fontWeight: 500,
                    whiteSpace: "nowrap",
                  }}
                >
                  {label}
                </td>
                {ccTableMonths.map((m) => {
                  const isCurrCol = m.month === lastCcMonth;
                  const colBg = isCurrCol ? VELLUM : undefined;
                  const l = m.lines.find((x) => x.label === label);
                  if (!l)
                    return (
                      <td
                        key={m.month}
                        style={{
                          textAlign: "center",
                          color: PEWTER,
                          padding: "10px 12px",
                          background: colBg,
                        }}
                      >
                        —
                      </td>
                    );
                  if (l.unlinked) {
                    return (
                      <td
                        key={m.month}
                        style={{
                          textAlign: "center",
                          padding: "10px 12px",
                          background: colBg,
                        }}
                      >
                        <span
                          style={{
                            fontSize: 10.5,
                            fontWeight: 600,
                            padding: "3px 8px",
                            borderRadius: 9999,
                            background: PAPER,
                            border: `1px solid ${DRIFT}`,
                            color: PEWTER,
                          }}
                        >
                          미연동
                        </span>
                      </td>
                    );
                  }
                  if (!l.comparable)
                    return (
                      <td
                        key={m.month}
                        style={{
                          textAlign: "center",
                          color: PEWTER,
                          padding: "10px 12px",
                          background: colBg,
                        }}
                      >
                        —
                      </td>
                    );
                  const exec = l.executed ?? 0;
                  const isMet = l.status !== "short";
                  return (
                    <td
                      key={m.month}
                      style={{
                        textAlign: "center",
                        padding: "10px 12px",
                        background: isMet ? colBg : "#fef2f2",
                      }}
                    >
                      <span
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: 3,
                          fontSize: 11,
                          fontWeight: 700,
                          padding: "3px 8px",
                          borderRadius: 9999,
                          background: isMet ? "#f0fdf4" : "#fef2f2",
                          color: isMet ? GREEN : RED,
                          fontVariantNumeric: "tabular-nums",
                        }}
                      >
                        {isMet ? "✓" : "!"} {exec}
                        <span style={{ fontWeight: 400, opacity: 0.6 }}>
                          /{l.contracted}
                        </span>
                      </span>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {(() => {
        const allUnlinked = [
          ...new Set(
            ccTableMonths.flatMap((m) =>
              m.lines.filter((l) => l.unlinked).map((l) => l.label),
            ),
          ),
        ];
        return allUnlinked.length > 0 ? (
          <p style={{ marginTop: 10, fontSize: 10.5, color: PEWTER }}>
            * 미연동: {allUnlinked.join(", ")} — 내부 운영 항목으로 실행 데이터
            미연동.
          </p>
        ) : null;
      })()}
    </Band>
  );
}
function SectionBooking({ report }: { report: AgencyReport }) {
  const booking = report.booking;
  if (!booking) return null;
  const { metrics } = booking;
  const curr = metrics.curr;
  if (!curr) return null;
  const prev = metrics.prev;
  const allMonths = metrics.allMonths.slice(-5);
  const maxReq = Math.max(...allMonths.map((m) => m.requests), 1);
  const delta = prev != null ? curr.requests - prev.requests : null;
  const completionDelta =
    prev != null
      ? Math.round(
          (metrics.completionRateCurr - metrics.completionRatePrev) * 100,
        )
      : null;
  const cancelDelta =
    prev != null
      ? Math.round((metrics.cancelRateCurr - metrics.cancelRatePrev) * 100)
      : null;
  const cancelReasons =
    (
      curr as {
        cancelReasons?: {
          name: string;
          count: number;
        }[];
      }
    ).cancelReasons ?? [];
  const prevCancelReasons =
    (
      prev as {
        cancelReasons?: {
          name: string;
          count: number;
        }[];
      } | null
    )?.cancelReasons ?? [];
  const sortedProducts = [...curr.products].sort((a, b) => b.count - a.count);
  const prevProductMap = new Map<string, number>(
    (prev?.products ?? []).map((p) => [p.name, p.count]),
  );
  const prevCancelMap = new Map<string, number>(
    prevCancelReasons.map((r) => [r.name, r.count]),
  );
  const maxProduct = sortedProducts.length
    ? Math.max(
        ...sortedProducts.map((p) => p.count),
        ...sortedProducts.map((p) => prevProductMap.get(p.name) ?? 0),
        1,
      )
    : 1;
  const maxCancel = cancelReasons.length
    ? Math.max(
        ...cancelReasons.map((r) => r.count),
        ...cancelReasons.map((r) => prevCancelMap.get(r.name) ?? 0),
        1,
      )
    : 1;
  const maxInflow = curr.inflow.length
    ? Math.max(...curr.inflow.map((i) => i.count), 1)
    : 1;
  const showPanels =
    sortedProducts.length > 0 ||
    cancelReasons.length > 0 ||
    curr.inflow.length > 0;
  const cancelColor = (name: string): string => {
    if (/자동취소|미확정/.test(name)) return ASH;
    if (/환자/.test(name)) return "#d97706";
    if (/병원/.test(name)) return "#3b82f6";
    return PEWTER;
  };
  const panelBox = {
    border: `1px solid ${V5_CARD_BORDER}`,
    borderRadius: 14,
    background: "white",
    padding: "18px 20px",
    boxShadow: V5_CARD_SHADOW,
  };
  const barRow = {
    display: "grid" as const,
    gridTemplateColumns: "minmax(80px, 1.2fr) 2fr 32px",
    gap: 8,
    alignItems: "center" as const,
    marginBottom: 8,
  };
  return (
    <Band bg={VELLUM} border={SAND}>
      <Kicker n={1} label="네이버 예약 성과" emoji="📅" />

      {prev != null ? (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 10,
            marginBottom: 22,
          }}
        >
          <div
            style={{
              padding: "18px 20px",
              background: "#f8fafc",
              border: `1px solid ${V5_CARD_BORDER}`,
              borderLeft: "4px solid #94a3b8",
              borderRadius: 12,
            }}
          >
            <div
              style={{
                fontSize: 10,
                fontWeight: 700,
                color: ASH,
                letterSpacing: "0.05em",
                textTransform: "uppercase" as const,
                marginBottom: 10,
              }}
            >
              {shortMonth(metrics.previousMonth)} 전월
            </div>
            <div
              style={{
                fontSize: 32,
                fontWeight: 900,
                color: PEWTER,
                fontVariantNumeric: "tabular-nums",
                lineHeight: 1,
                marginBottom: 10,
              }}
            >
              {prev.requests.toLocaleString("ko-KR")}
              <span style={{ fontSize: 12, fontWeight: 600, color: ASH }}>
                {" "}
                건
              </span>
            </div>
            <div style={{ fontSize: 12, color: PEWTER, marginBottom: 4 }}>
              완료율{" "}
              <strong>{Math.round(metrics.completionRatePrev * 100)}%</strong>
            </div>
            <div style={{ fontSize: 12, color: PEWTER }}>
              취소율{" "}
              <strong>{Math.round(metrics.cancelRatePrev * 100)}%</strong>
            </div>
          </div>

          <div
            style={{
              padding: "18px 20px",
              background: "rgba(49,130,246,0.06)",
              border: `1px solid rgba(49,130,246,0.2)`,
              borderLeft: `4px solid ${NAVY}`,
              borderRadius: 12,
            }}
          >
            <div
              style={{
                fontSize: 10,
                fontWeight: 700,
                color: NAVY,
                letterSpacing: "0.05em",
                textTransform: "uppercase" as const,
                marginBottom: 10,
              }}
            >
              {shortMonth(metrics.currentMonth)} 이번달
            </div>
            <div
              style={{
                fontSize: 32,
                fontWeight: 900,
                color: NAVY,
                fontVariantNumeric: "tabular-nums",
                lineHeight: 1,
                marginBottom: 4,
              }}
            >
              {curr.requests.toLocaleString("ko-KR")}
              <span style={{ fontSize: 12, fontWeight: 600, opacity: 0.7 }}>
                {" "}
                건
              </span>
            </div>
            {delta != null && (
              <div
                style={{
                  fontSize: 12,
                  fontWeight: 800,
                  marginBottom: 10,
                  color: delta >= 0 ? "#16a34a" : "#dc2626",
                }}
              >
                {delta > 0 ? "+" : ""}
                {delta}건 ({delta >= 0 ? "+" : ""}
                {Math.round((delta / prev.requests) * 100)}%)
              </div>
            )}
            <div
              style={{
                fontSize: 12,
                color: NAVY,
                opacity: 0.85,
                marginBottom: 4,
              }}
            >
              완료율{" "}
              <strong>{Math.round(metrics.completionRateCurr * 100)}%</strong>
              {completionDelta != null && (
                <span
                  style={{
                    marginLeft: 4,
                    fontSize: 11,
                    color: completionDelta >= 0 ? "#16a34a" : "#dc2626",
                  }}
                >
                  ({completionDelta >= 0 ? "+" : ""}
                  {completionDelta}%p)
                </span>
              )}
            </div>
            <div style={{ fontSize: 12, color: NAVY, opacity: 0.85 }}>
              취소율{" "}
              <strong>{Math.round(metrics.cancelRateCurr * 100)}%</strong>
              {cancelDelta != null && (
                <span
                  style={{
                    marginLeft: 4,
                    fontSize: 11,
                    color: cancelDelta <= 0 ? "#16a34a" : "#dc2626",
                  }}
                >
                  ({cancelDelta >= 0 ? "+" : ""}
                  {cancelDelta}%p)
                </span>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div
          style={{
            display: "flex",
            alignItems: "flex-start",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: 12,
            marginBottom: 20,
          }}
        >
          <p
            style={{
              fontSize: 11.5,
              color: PEWTER,
              lineHeight: 1.6,
              margin: 0,
            }}
          >
            예약 데이터는 계약 실행 건수와 별도로, 네이버 예약자관리 원본
            집계입니다.
          </p>
        </div>
      )}

      {prev != null && (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(120px, 1fr))",
            gap: 8,
            marginBottom: 22,
          }}
        >
          <DeltaPill label="예약 신청 전월 대비" value={delta} />
          {completionDelta != null && (
            <DeltaPill
              label="완료율 전월 대비"
              value={completionDelta}
              unit="%p"
            />
          )}
          <DeltaPill
            label="취소 전월 대비"
            value={prev != null ? curr.cancelled - prev.cancelled : null}
            goodWhenDown
          />
        </div>
      )}

      {allMonths.length >= 2 && (
        <div style={{ marginBottom: 28 }}>
          <div
            style={{
              fontSize: 11.5,
              fontWeight: 700,
              color: PEWTER,
              marginBottom: 14,
              letterSpacing: "0.04em",
            }}
          >
            월별 예약 신청 추이
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "flex-end",
              gap: 6,
              height: 130,
            }}
          >
            {allMonths.map((m, i) => {
              const isCurr = i === allMonths.length - 1;
              const barH = Math.max(Math.round((m.requests / maxReq) * 80), 4);
              return (
                <div
                  key={m.month}
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    flex: 1,
                    minWidth: 0,
                  }}
                >
                  <span
                    style={{
                      fontSize: 11,
                      fontWeight: 800,
                      color: isCurr ? NAVY : PEWTER,
                      fontVariantNumeric: "tabular-nums",
                      marginBottom: 6,
                    }}
                  >
                    {m.requests.toLocaleString("ko-KR")}
                  </span>
                  <div style={{ flex: 1 }} />
                  <div
                    style={{
                      width: "100%",
                      borderRadius: "5px 5px 2px 2px",
                      height: barH,
                      background: isCurr ? NAVY : "#cbd5e1",
                    }}
                  />
                  <span
                    style={{
                      fontSize: 10,
                      color: PEWTER,
                      whiteSpace: "nowrap",
                      marginTop: 6,
                    }}
                  >
                    {shortMonth(m.month)}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(110px, 1fr))",
          gap: 10,
          marginBottom: 20,
        }}
      >
        {(
          [
            {
              label: "예약 신청",
              value: curr.requests,
              prevVal: prev?.requests,
              color: NAVY,
              isNeg: false,
            },
            {
              label: "이용 완료",
              value: curr.visited,
              prevVal: prev?.visited,
              color: GREEN,
              isNeg: false,
            },
            {
              label: "취소·노쇼",
              value: curr.cancelled,
              prevVal: prev?.cancelled,
              color: RED,
              isNeg: true,
            },
            {
              label: "확정",
              value: curr.confirmed,
              prevVal: prev?.confirmed,
              color: GRAPHITE,
              isNeg: false,
            },
          ] as {
            label: string;
            value: number;
            prevVal?: number;
            color: string;
            isNeg: boolean;
          }[]
        ).map(({ label, value, prevVal, color, isNeg }) => {
          const d = prevVal != null ? value - prevVal : null;
          return (
            <div
              key={label}
              style={{
                border: `1px solid ${DRIFT}`,
                borderRadius: 10,
                background: "white",
                padding: "13px 14px",
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  fontSize: 11,
                  fontWeight: 700,
                  color: PEWTER,
                  marginBottom: 6,
                }}
              >
                {label}
              </div>
              <div
                style={{
                  fontSize: 26,
                  fontWeight: 900,
                  letterSpacing: "-0.04em",
                  color,
                  fontVariantNumeric: "tabular-nums",
                  lineHeight: 1,
                  whiteSpace: "nowrap",
                }}
              >
                {value.toLocaleString("ko-KR")}
              </div>
              {prevVal != null && (
                <div
                  style={{
                    fontSize: 10,
                    color: ASH,
                    marginTop: 5,
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  전월 {prevVal.toLocaleString("ko-KR")}
                  {d != null && d !== 0 && (
                    <span
                      style={{
                        marginLeft: 3,
                        fontWeight: 700,
                        color: isNeg
                          ? d > 0
                            ? RED
                            : GREEN
                          : d > 0
                            ? GREEN
                            : RED,
                      }}
                    >
                      {d > 0 ? " +" : " "}
                      {d}
                    </span>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: metrics.cancelRateCurr > 0 ? "1fr 1fr" : "1fr",
          gap: 12,
          marginBottom: 24,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 16,
            padding: "14px 18px",
            borderRadius: 12,
            background: "white",
            border: `1px solid ${DRIFT}`,
            boxShadow: SOFT_SHADOW,
          }}
        >
          <DonutRing
            pct={Math.round(metrics.completionRateCurr * 100)}
            color={GREEN}
            size={68}
            label={`${Math.round(metrics.completionRateCurr * 100)}%`}
            sub="완료율"
          />
          <div>
            <div
              style={{
                fontSize: 11,
                fontWeight: 700,
                color: PEWTER,
                marginBottom: 4,
              }}
            >
              이용 완료율
            </div>
            {prev != null && (
              <div style={{ fontSize: 11, color: ASH }}>
                전월 {Math.round(metrics.completionRatePrev * 100)}%
              </div>
            )}
            {completionDelta != null && (
              <span
                style={{
                  display: "inline-block",
                  fontSize: 11.5,
                  fontWeight: 700,
                  padding: "2px 8px",
                  borderRadius: 9999,
                  marginTop: 6,
                  background: completionDelta >= 0 ? "#f0fdf4" : "#fef2f2",
                  color: completionDelta >= 0 ? GREEN : RED,
                }}
              >
                {completionDelta >= 0 ? "+" : ""}
                {completionDelta}%p
              </span>
            )}
          </div>
        </div>
        {metrics.cancelRateCurr > 0 && (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 16,
              padding: "14px 18px",
              borderRadius: 12,
              background: "white",
              border: `1px solid ${DRIFT}`,
              boxShadow: SOFT_SHADOW,
            }}
          >
            <DonutRing
              pct={Math.round(metrics.cancelRateCurr * 100)}
              color={RED}
              size={68}
              label={`${Math.round(metrics.cancelRateCurr * 100)}%`}
              sub="취소율"
            />
            <div>
              <div
                style={{
                  fontSize: 11,
                  fontWeight: 700,
                  color: PEWTER,
                  marginBottom: 4,
                }}
              >
                취소율
              </div>
              {prev != null && (
                <div style={{ fontSize: 11, color: ASH }}>
                  전월 {Math.round(metrics.cancelRatePrev * 100)}%
                </div>
              )}
              {cancelDelta != null && (
                <span
                  style={{
                    display: "inline-block",
                    fontSize: 11.5,
                    fontWeight: 700,
                    padding: "2px 8px",
                    borderRadius: 9999,
                    marginTop: 6,
                    background: cancelDelta <= 0 ? "#f0fdf4" : "#fef2f2",
                    color: cancelDelta <= 0 ? GREEN : RED,
                  }}
                >
                  {cancelDelta >= 0 ? "+" : ""}
                  {cancelDelta}%p
                </span>
              )}
            </div>
          </div>
        )}
      </div>

      {showPanels && (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 14,
            marginBottom: 16,
          }}
        >
          {sortedProducts.length > 0 && (
            <div style={panelBox}>
              <div
                style={{
                  fontSize: 11.5,
                  fontWeight: 700,
                  color: PEWTER,
                  marginBottom: 4,
                  letterSpacing: "0.04em",
                }}
              >
                상품별 신청 현황
                {prev != null && (
                  <span
                    style={{
                      fontSize: 10,
                      fontWeight: 500,
                      color: ASH,
                      marginLeft: 6,
                    }}
                  >
                    │ 회색=전월
                  </span>
                )}
              </div>
              <div style={{ fontSize: 10, color: ASH, marginBottom: 12 }}>
                당월 실적 기준 내림차순
              </div>
              {sortedProducts.map((p) => {
                const prevCount = prevProductMap.get(p.name);
                const currPct = Math.round((p.count / maxProduct) * 100);
                const prevPct =
                  prevCount != null
                    ? Math.round((prevCount / maxProduct) * 100)
                    : 0;
                const d = prevCount != null ? p.count - prevCount : null;
                return (
                  <div key={p.name} style={{ marginBottom: 12 }}>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        marginBottom: 4,
                      }}
                    >
                      <span
                        style={{ fontSize: 11, fontWeight: 600, color: PEWTER }}
                      >
                        {p.name}
                      </span>
                      <span
                        style={{
                          fontSize: 12,
                          fontWeight: 800,
                          color: GRAPHITE,
                          fontVariantNumeric: "tabular-nums",
                        }}
                      >
                        {p.count}
                        {d != null && d !== 0 && (
                          <span
                            style={{
                              fontSize: 10,
                              fontWeight: 700,
                              color: d > 0 ? GREEN : RED,
                              marginLeft: 4,
                            }}
                          >
                            {d > 0 ? "+" : ""}
                            {d}
                          </span>
                        )}
                      </span>
                    </div>
                    <div
                      style={{
                        position: "relative",
                        height: 12,
                        background: DRIFT,
                        borderRadius: 9999,
                        overflow: "hidden",
                      }}
                    >
                      {prevPct > 0 && (
                        <div
                          style={{
                            position: "absolute",
                            inset: 0,
                            width: `${prevPct}%`,
                            background: SAND,
                            borderRadius: 9999,
                          }}
                        />
                      )}
                      <div
                        style={{
                          position: "absolute",
                          inset: 0,
                          width: `${currPct}%`,
                          background: NAVY,
                          borderRadius: 9999,
                        }}
                      />
                    </div>
                    {prevCount != null && prevCount > 0 && (
                      <div style={{ fontSize: 9.5, color: ASH, marginTop: 2 }}>
                        전월 {prevCount}건
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
          {cancelReasons.length > 0 && (
            <div style={panelBox}>
              <div
                style={{
                  fontSize: 11.5,
                  fontWeight: 700,
                  color: PEWTER,
                  marginBottom: 4,
                  letterSpacing: "0.04em",
                }}
              >
                취소 사유
                {prev != null && (
                  <span
                    style={{
                      fontSize: 10,
                      fontWeight: 500,
                      color: ASH,
                      marginLeft: 6,
                    }}
                  >
                    │ 회색=전월
                  </span>
                )}
              </div>
              <div style={{ fontSize: 10, color: ASH, marginBottom: 12 }}>
                자동취소=시스템 처리 · 환자=개인 사유
              </div>
              {cancelReasons.map((r) => {
                const prevCount = prevCancelMap.get(r.name);
                const currPct = Math.round((r.count / maxCancel) * 100);
                const prevPct =
                  prevCount != null
                    ? Math.round((prevCount / maxCancel) * 100)
                    : 0;
                const col = cancelColor(r.name);
                const d = prevCount != null ? r.count - prevCount : null;
                return (
                  <div key={r.name} style={{ marginBottom: 12 }}>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        marginBottom: 4,
                      }}
                    >
                      <span
                        style={{ fontSize: 11, fontWeight: 600, color: PEWTER }}
                      >
                        {r.name}
                      </span>
                      <span
                        style={{
                          fontSize: 12,
                          fontWeight: 800,
                          color: GRAPHITE,
                          fontVariantNumeric: "tabular-nums",
                        }}
                      >
                        {r.count}
                        {d != null && d !== 0 && (
                          <span
                            style={{
                              fontSize: 10,
                              fontWeight: 700,
                              color: d > 0 ? RED : GREEN,
                              marginLeft: 4,
                            }}
                          >
                            {d > 0 ? "+" : ""}
                            {d}
                          </span>
                        )}
                      </span>
                    </div>
                    <div
                      style={{
                        position: "relative",
                        height: 12,
                        background: DRIFT,
                        borderRadius: 9999,
                        overflow: "hidden",
                      }}
                    >
                      {prevPct > 0 && (
                        <div
                          style={{
                            position: "absolute",
                            inset: 0,
                            width: `${prevPct}%`,
                            background: SAND,
                            borderRadius: 9999,
                          }}
                        />
                      )}
                      <div
                        style={{
                          position: "absolute",
                          inset: 0,
                          width: `${currPct}%`,
                          background: col,
                          borderRadius: 9999,
                        }}
                      />
                    </div>
                    {prevCount != null && prevCount > 0 && (
                      <div style={{ fontSize: 9.5, color: ASH, marginTop: 2 }}>
                        전월 {prevCount}건
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
          {curr.inflow.length > 0 && (
            <div style={panelBox}>
              <div
                style={{
                  fontSize: 11.5,
                  fontWeight: 700,
                  color: PEWTER,
                  marginBottom: 14,
                  letterSpacing: "0.04em",
                }}
              >
                예약 유입 경로
              </div>
              {curr.inflow.map((inf) => {
                const pct = Math.round((inf.count / maxInflow) * 100);
                return (
                  <div key={inf.bucket} style={barRow}>
                    <span
                      style={{
                        fontSize: 11,
                        fontWeight: 600,
                        color: PEWTER,
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {inf.bucket}
                    </span>
                    <div
                      style={{
                        height: 8,
                        background: DRIFT,
                        borderRadius: 9999,
                        overflow: "hidden",
                      }}
                    >
                      <div
                        style={{
                          height: "100%",
                          width: `${pct}%`,
                          background: NAVY,
                          borderRadius: 9999,
                        }}
                      />
                    </div>
                    <span
                      style={{
                        fontSize: 12,
                        fontWeight: 800,
                        color: GRAPHITE,
                        textAlign: "right",
                        fontVariantNumeric: "tabular-nums",
                      }}
                    >
                      {inf.count}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      <p style={{ margin: 0, fontSize: 10.5, color: ASH }}>
        네이버 예약자관리 파일 기준 · 예약 신청일 기준 집계 · PII(예약자·연락처)
        미포함
      </p>
    </Band>
  );
}
function SectionBlog({
  report,
  mask,
}: {
  report: AgencyReport;
  mask: boolean;
}) {
  const posts = report.blogPosts ?? [];
  if (posts.length === 0) return null;
  const pubPosts = posts.filter((p) => p.published !== false);
  const unpubPosts = posts.filter((p) => p.published === false);
  const months = [...new Set(posts.map((p) => p.month))].sort((a, b) =>
    b.localeCompare(a),
  );
  const contractedForMonth = (month: string): number => {
    const bs = report.blogStatus?.find((s) => s.month === month);
    return bs ? bs.categories.reduce((s, c) => s + c.contracted, 0) : 0;
  };
  const hasViews = pubPosts.some((p) => (p.views ?? 0) > 0);
  const totalViews = pubPosts.reduce((s, p) => s + (p.views ?? 0), 0);
  const top5Views = hasViews
    ? [...pubPosts]
        .filter((p) => (p.views ?? 0) > 0)
        .sort((a, b) => (b.views ?? 0) - (a.views ?? 0))
        .slice(0, 5)
    : [];
  const maxViews = top5Views.length > 0 ? (top5Views[0].views ?? 1) : 1;
  return (
    <Band bg={PAPER} border={DRIFT}>
      <Kicker n={3} label="블로그 실행" emoji="✍️" />

      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "flex-end",
          gap: 28,
          marginBottom: unpubPosts.length > 0 ? 12 : 20,
        }}
      >
        <div>
          <div
            style={{
              fontSize: 32,
              fontWeight: 900,
              letterSpacing: "-0.03em",
              color: NAVY,
              fontVariantNumeric: "tabular-nums",
              lineHeight: 1,
            }}
          >
            {pubPosts.length}
            <span style={{ fontSize: 13, fontWeight: 700, color: PEWTER }}>
              {" "}
              편
            </span>
          </div>
          <div
            style={{
              fontSize: 11,
              fontWeight: 600,
              color: PEWTER,
              marginTop: 6,
            }}
          >
            블로그 발행
          </div>
        </div>
        {hasViews && totalViews > 0 && (
          <div>
            <div
              style={{
                fontSize: 32,
                fontWeight: 900,
                letterSpacing: "-0.03em",
                color: GRAPHITE,
                fontVariantNumeric: "tabular-nums",
                lineHeight: 1,
              }}
            >
              {totalViews >= 10000
                ? `${(totalViews / 10000).toFixed(1)}만`
                : totalViews.toLocaleString("ko-KR")}
              <span style={{ fontSize: 13, fontWeight: 700, color: PEWTER }}>
                {" "}
                조회
              </span>
            </div>
            <div
              style={{
                fontSize: 11,
                fontWeight: 600,
                color: PEWTER,
                marginTop: 6,
              }}
            >
              누적 조회수
            </div>
          </div>
        )}
      </div>

      {unpubPosts.length > 0 && (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            marginBottom: 20,
            padding: "9px 14px",
            borderRadius: 9,
            background: "#fffbeb",
            border: "1px solid #fde68a",
          }}
        >
          <span style={{ fontSize: 11.5, fontWeight: 700, color: "#b45309" }}>
            이월 {unpubPosts.length}건
          </span>
          <span style={{ fontSize: 11.5, color: PEWTER }}>
            · 다음 기간 발행 예정
          </span>
        </div>
      )}

      <div
        style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 22 }}
      >
        {months.map((month) => {
          const contracted = contractedForMonth(month);
          const pubInMonth = posts.filter(
            (p) => p.month === month && p.published !== false,
          ).length;
          const met = contracted === 0 || pubInMonth >= contracted;
          return (
            <div
              key={month}
              style={{
                padding: "8px 14px",
                borderRadius: 10,
                background: met ? "#f0fdf4" : "#fef2f2",
                border: `1px solid ${met ? "#bbf7d0" : "#fecaca"}`,
              }}
            >
              <span
                style={{
                  fontSize: 13,
                  fontWeight: 800,
                  color: met ? GREEN : RED,
                }}
              >
                {shortMonth(month)}
              </span>
              {contracted > 0 ? (
                <span style={{ fontSize: 11.5, color: PEWTER, marginLeft: 8 }}>
                  계약 {contracted} / 발행 {pubInMonth}
                </span>
              ) : (
                <span style={{ fontSize: 11.5, color: PEWTER, marginLeft: 8 }}>
                  {pubInMonth}편
                </span>
              )}
            </div>
          );
        })}
      </div>

      {top5Views.length > 0 && (
        <div
          style={{
            background: "white",
            border: `1px solid ${DRIFT}`,
            borderRadius: 12,
            padding: "16px 18px",
            marginBottom: 20,
            boxShadow: SOFT_SHADOW,
          }}
        >
          <div
            style={{
              fontSize: 11.5,
              fontWeight: 700,
              color: PEWTER,
              marginBottom: 14,
              letterSpacing: "0.04em",
            }}
          >
            조회수 TOP {top5Views.length}
          </div>
          {top5Views.map((p, i) => {
            const pct = Math.round(((p.views ?? 0) / maxViews) * 100);
            const label =
              p.title ||
              (p.category.includes("정보성")
                ? "정보성"
                : p.category.includes("임상")
                  ? "임상"
                  : "블로그");
            return (
              <div
                key={i}
                style={{
                  display: "grid",
                  gridTemplateColumns: "20px 1fr 72px",
                  gap: 10,
                  alignItems: "center",
                  paddingBottom: 10,
                  marginBottom: 10,
                  borderBottom:
                    i < top5Views.length - 1 ? `1px solid ${DRIFT}` : "none",
                }}
              >
                <span
                  style={{
                    fontSize: 12,
                    fontWeight: 900,
                    color: i === 0 ? NAVY : PEWTER,
                  }}
                >
                  {i + 1}
                </span>
                <div style={{ minWidth: 0 }}>
                  {p.url ? (
                    <a
                      href={p.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{
                        fontSize: 12,
                        color: GRAPHITE,
                        textDecoration: "none",
                        display: "block",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {label}
                    </a>
                  ) : (
                    <span
                      style={{
                        fontSize: 12,
                        color: GRAPHITE,
                        display: "block",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {label}
                    </span>
                  )}
                  <div
                    style={{
                      marginTop: 5,
                      height: 6,
                      background: DRIFT,
                      borderRadius: 9999,
                      overflow: "hidden",
                    }}
                  >
                    <div
                      style={{
                        height: "100%",
                        width: `${pct}%`,
                        background: NAVY,
                        borderRadius: 9999,
                      }}
                    />
                  </div>
                </div>
                <div
                  style={{
                    textAlign: "right",
                    fontSize: 12,
                    fontWeight: 800,
                    color: GRAPHITE,
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  {(p.views ?? 0).toLocaleString("ko-KR")}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {mask ? (
        <NoteBox>
          블로그 제목·링크는 레퍼런스 모드에서 숨김 처리됩니다. 총{" "}
          {posts.length}건
        </NoteBox>
      ) : (
        <div>
          {months.map((month) => {
            const pub = posts.filter(
              (p) => p.month === month && p.published !== false,
            );
            const unpub = posts.filter(
              (p) => p.month === month && p.published === false,
            );
            return (
              <div key={month}>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                    marginTop: 8,
                    marginBottom: 10,
                  }}
                >
                  <span
                    style={{
                      fontSize: 14,
                      fontWeight: 800,
                      color: NAVY,
                      letterSpacing: "-0.01em",
                    }}
                  >
                    {shortMonth(month)}
                  </span>
                  <span style={{ fontSize: 11.5, color: PEWTER }}>
                    {pub.length}편 발행
                  </span>
                  {unpub.length > 0 && (
                    <span
                      style={{
                        fontSize: 10.5,
                        fontWeight: 700,
                        padding: "2px 7px",
                        borderRadius: 9999,
                        background: "#fffbeb",
                        color: "#b45309",
                      }}
                    >
                      이월 {unpub.length}
                    </span>
                  )}
                  <div style={{ flex: 1, height: 1, background: DRIFT }} />
                </div>
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: 6,
                    marginBottom: 8,
                  }}
                >
                  {pub.map((p, i) => {
                    const cat = p.category.includes("정보성")
                      ? "정보성"
                      : p.category.includes("임상")
                        ? "임상"
                        : p.category || "블로그";
                    const day =
                      p.date?.length >= 8
                        ? p.date.slice(5).replace("-", "/")
                        : "";
                    return (
                      <div
                        key={`pub-${month}-${i}`}
                        style={{
                          display: "grid",
                          gridTemplateColumns: "38px auto 1fr",
                          alignItems: "center",
                          gap: 10,
                          background: "white",
                          border: `1px solid ${DRIFT}`,
                          borderLeft: "3px solid #c7d2fe",
                          borderRadius: 9,
                          padding: "10px 13px",
                          boxShadow: SOFT_SHADOW,
                        }}
                      >
                        <span
                          style={{
                            fontSize: 11,
                            color: PEWTER,
                            fontVariantNumeric: "tabular-nums",
                            textAlign: "right",
                          }}
                        >
                          {day}
                        </span>
                        <span
                          style={{
                            fontSize: 10.5,
                            fontWeight: 700,
                            padding: "3px 9px",
                            borderRadius: 9999,
                            whiteSpace: "nowrap",
                            flexShrink: 0,
                            background: "#eff6ff",
                            color: NAVY,
                          }}
                        >
                          {cat}
                        </span>
                        {p.url ? (
                          <a
                            href={p.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{
                              fontSize: 12.5,
                              color: GRAPHITE,
                              textDecoration: "underline",
                              overflow: "hidden",
                              textOverflow: "ellipsis",
                              whiteSpace: "nowrap",
                            }}
                          >
                            {p.title || "—"}
                          </a>
                        ) : (
                          <span
                            style={{
                              fontSize: 12.5,
                              color: GRAPHITE,
                              overflow: "hidden",
                              textOverflow: "ellipsis",
                              whiteSpace: "nowrap",
                            }}
                          >
                            {p.title || "—"}
                          </span>
                        )}
                      </div>
                    );
                  })}
                  {unpub.map((p, i) => {
                    const cat = p.category.includes("정보성")
                      ? "정보성"
                      : p.category.includes("임상")
                        ? "임상"
                        : p.category || "블로그";
                    const day =
                      p.date?.length >= 8
                        ? p.date.slice(5).replace("-", "/")
                        : "";
                    return (
                      <div
                        key={`unpub-${month}-${i}`}
                        style={{
                          display: "grid",
                          gridTemplateColumns: "38px auto 1fr",
                          alignItems: "center",
                          gap: 10,
                          background: "white",
                          border: `1px solid ${DRIFT}`,
                          borderLeft: "3px solid #fde68a",
                          borderRadius: 9,
                          padding: "10px 13px",
                          boxShadow: SOFT_SHADOW,
                          opacity: 0.75,
                        }}
                      >
                        <span
                          style={{
                            fontSize: 11,
                            color: PEWTER,
                            fontVariantNumeric: "tabular-nums",
                            textAlign: "right",
                          }}
                        >
                          {day}
                        </span>
                        <span
                          style={{
                            fontSize: 10.5,
                            fontWeight: 700,
                            padding: "3px 9px",
                            borderRadius: 9999,
                            whiteSpace: "nowrap",
                            flexShrink: 0,
                            background: "#fffbeb",
                            color: "#b45309",
                          }}
                        >
                          이월
                        </span>
                        <span
                          style={{
                            fontSize: 12.5,
                            color: PEWTER,
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            whiteSpace: "nowrap",
                            textDecoration: "line-through",
                          }}
                        >
                          {p.title ? p.title : `${cat} 미발행`}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <p style={{ fontSize: 10.5, color: PEWTER, marginTop: 12 }}>
        <EditableText
          k="note.blogPosts"
          edits={report.manualEdits}
          def="블로그 글별 발행 현황. 이월=다음 기간 발행 예정."
        />
      </p>
    </Band>
  );
}
function SectionViral({
  report,
  mask,
}: {
  report: AgencyReport;
  mask: boolean;
}) {
  const viral = report.viralPosts ?? [];
  const comments = report.commentPosts ?? [];
  if (viral.length === 0 && comments.length === 0) return null;
  const viralMonths = [...new Set(viral.map((p) => p.month))].sort((a, b) =>
    b.localeCompare(a),
  );
  const hasViralViews = viral.some((p) => (p.views ?? 0) > 0);
  const totalViralViews = viral.reduce((s, p) => s + (p.views ?? 0), 0);
  const channelCounts = [
    ...viral
      .reduce((m, p) => {
        m.set(p.channel, (m.get(p.channel) ?? 0) + 1);
        return m;
      }, new Map<string, number>())
      .entries(),
  ].sort((a, b) => b[1] - a[1]);
  const maxChannelCount = channelCounts.length > 0 ? channelCounts[0][1] : 1;
  return (
    <Band bg="white">
      <Kicker n={4} label="카페·당근 바이럴" emoji="📢" />

      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "flex-end",
          gap: 28,
          marginBottom: 20,
        }}
      >
        {viral.length > 0 && (
          <div>
            <div
              style={{
                fontSize: 32,
                fontWeight: 900,
                letterSpacing: "-0.03em",
                color: "#c2410c",
                fontVariantNumeric: "tabular-nums",
                lineHeight: 1,
              }}
            >
              {viral.length}
              <span style={{ fontSize: 13, fontWeight: 700, color: PEWTER }}>
                {" "}
                건
              </span>
            </div>
            <div
              style={{
                fontSize: 11,
                fontWeight: 600,
                color: PEWTER,
                marginTop: 6,
              }}
            >
              바이럴
            </div>
          </div>
        )}
        {hasViralViews && totalViralViews > 0 && (
          <div>
            <div
              style={{
                fontSize: 32,
                fontWeight: 900,
                letterSpacing: "-0.03em",
                color: GRAPHITE,
                fontVariantNumeric: "tabular-nums",
                lineHeight: 1,
              }}
            >
              {totalViralViews >= 10000
                ? `${(totalViralViews / 10000).toFixed(1)}만`
                : totalViralViews.toLocaleString("ko-KR")}
              <span style={{ fontSize: 13, fontWeight: 700, color: PEWTER }}>
                {" "}
                조회
              </span>
            </div>
            <div
              style={{
                fontSize: 11,
                fontWeight: 600,
                color: PEWTER,
                marginTop: 6,
              }}
            >
              누적 조회수
            </div>
          </div>
        )}
        {comments.length > 0 && (
          <div>
            <div
              style={{
                fontSize: 32,
                fontWeight: 900,
                letterSpacing: "-0.03em",
                color: GRAPHITE,
                fontVariantNumeric: "tabular-nums",
                lineHeight: 1,
              }}
            >
              {comments.length}
              <span style={{ fontSize: 13, fontWeight: 700, color: PEWTER }}>
                {" "}
                건
              </span>
            </div>
            <div
              style={{
                fontSize: 11,
                fontWeight: 600,
                color: PEWTER,
                marginTop: 6,
              }}
            >
              카페 댓글
            </div>
          </div>
        )}
      </div>

      {channelCounts.length > 1 && (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 8,
            marginBottom: 20,
            padding: "14px 18px",
            background: "white",
            border: `1px solid ${DRIFT}`,
            borderRadius: 12,
            boxShadow: SOFT_SHADOW,
          }}
        >
          <div
            style={{
              fontSize: 11.5,
              fontWeight: 700,
              color: PEWTER,
              marginBottom: 4,
              letterSpacing: "0.04em",
            }}
          >
            채널별 현황
          </div>
          {channelCounts.map(([ch, cnt]) => {
            const pct = Math.round((cnt / maxChannelCount) * 100);
            const isReview = ch === "당근후기";
            const isDanggeun = ch.startsWith("당근");
            const barColor = isReview
              ? "#d97706"
              : isDanggeun
                ? "#c2410c"
                : NAVY;
            return (
              <div
                key={ch}
                style={{
                  display: "grid",
                  gridTemplateColumns: "64px 1fr 36px",
                  gap: 10,
                  alignItems: "center",
                }}
              >
                <span style={{ fontSize: 11, fontWeight: 700, color: PEWTER }}>
                  {ch}
                </span>
                <div
                  style={{
                    height: 8,
                    background: DRIFT,
                    borderRadius: 9999,
                    overflow: "hidden",
                  }}
                >
                  <div
                    style={{
                      height: "100%",
                      width: `${pct}%`,
                      background: barColor,
                      borderRadius: 9999,
                    }}
                  />
                </div>
                <span
                  style={{
                    fontSize: 12,
                    fontWeight: 800,
                    color: GRAPHITE,
                    textAlign: "right",
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  {cnt}
                </span>
              </div>
            );
          })}
        </div>
      )}

      {viral.length > 0 &&
        (mask ? (
          <NoteBox>
            게시물 제목·링크는 레퍼런스 모드에서 숨김 처리됩니다. 총{" "}
            {viral.length}건
          </NoteBox>
        ) : (
          <div>
            {viralMonths.map((month) => {
              const mViral = viral.filter((p) => p.month === month);
              return (
                <div key={month}>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 8,
                      marginTop: 8,
                      marginBottom: 10,
                    }}
                  >
                    <span
                      style={{
                        fontSize: 14,
                        fontWeight: 800,
                        color: NAVY,
                        letterSpacing: "-0.01em",
                      }}
                    >
                      {shortMonth(month)}
                    </span>
                    <span style={{ fontSize: 11.5, color: PEWTER }}>
                      {mViral.length}건
                    </span>
                    <div style={{ flex: 1, height: 1, background: DRIFT }} />
                  </div>
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: 6,
                      marginBottom: 8,
                    }}
                  >
                    {mViral.map((p, i) => {
                      const isReview = p.channel === "당근후기";
                      const isDanggeun = p.channel.startsWith("당근");
                      const badgeBg = isReview
                        ? "#fffbeb"
                        : isDanggeun
                          ? "#fff7ed"
                          : PAPER;
                      const badgeColor = isReview
                        ? "#d97706"
                        : isDanggeun
                          ? "#c2410c"
                          : NAVY;
                      const leftBorder = isReview
                        ? "#fde68a"
                        : isDanggeun
                          ? "#fed7aa"
                          : DRIFT;
                      const day =
                        p.date?.length >= 8
                          ? p.date.slice(5).replace("-", "/")
                          : "";
                      return (
                        <div
                          key={`viral-${month}-${i}`}
                          style={{
                            display: "grid",
                            gridTemplateColumns: "38px auto 1fr",
                            alignItems: "center",
                            gap: 10,
                            background: "white",
                            border: `1px solid ${DRIFT}`,
                            borderLeft: `3px solid ${leftBorder}`,
                            borderRadius: 9,
                            padding: "10px 13px",
                            boxShadow: SOFT_SHADOW,
                          }}
                        >
                          <span
                            style={{
                              fontSize: 11,
                              color: PEWTER,
                              fontVariantNumeric: "tabular-nums",
                              textAlign: "right",
                            }}
                          >
                            {day}
                          </span>
                          <span
                            style={{
                              fontSize: 10.5,
                              fontWeight: 700,
                              padding: "3px 9px",
                              borderRadius: 9999,
                              whiteSpace: "nowrap",
                              flexShrink: 0,
                              background: badgeBg,
                              color: badgeColor,
                            }}
                          >
                            {p.channel || "바이럴"}
                          </span>
                          {p.url ? (
                            <a
                              href={p.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              style={{
                                fontSize: 12.5,
                                color: GRAPHITE,
                                textDecoration: "underline",
                                overflow: "hidden",
                                textOverflow: "ellipsis",
                                whiteSpace: "nowrap",
                              }}
                            >
                              {p.title || "—"}
                            </a>
                          ) : (
                            <span
                              style={{
                                fontSize: 12.5,
                                color: isReview ? PEWTER : GRAPHITE,
                                overflow: "hidden",
                                textOverflow: "ellipsis",
                                whiteSpace: "nowrap",
                              }}
                            >
                              {p.title || "—"}
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        ))}

      {comments.length > 0 && (
        <div style={{ marginTop: viral.length > 0 ? 24 : 0 }}>
          <div
            style={{
              fontSize: 14,
              fontWeight: 800,
              color: NAVY,
              marginBottom: 12,
              letterSpacing: "-0.01em",
            }}
          >
            카페 댓글
          </div>
          {mask ? (
            <NoteBox>
              카페 댓글 제목·링크는 레퍼런스 모드에서 숨김 처리됩니다.{" "}
              {comments.length}건
            </NoteBox>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              {comments.map((p, i) => {
                const day =
                  p.date?.length >= 8 ? p.date.slice(5).replace("-", "/") : "";
                const cafeLabel =
                  (
                    p as {
                      cafe?: string;
                    }
                  ).cafe || "카페";
                return (
                  <div
                    key={`comment-${i}`}
                    style={{
                      display: "grid",
                      gridTemplateColumns: "38px auto 1fr",
                      alignItems: "center",
                      gap: 10,
                      background: "white",
                      border: `1px solid ${DRIFT}`,
                      borderLeft: `3px solid ${DRIFT}`,
                      borderRadius: 9,
                      padding: "10px 13px",
                      boxShadow: SOFT_SHADOW,
                    }}
                  >
                    <span
                      style={{
                        fontSize: 11,
                        color: PEWTER,
                        fontVariantNumeric: "tabular-nums",
                        textAlign: "right",
                      }}
                    >
                      {day}
                    </span>
                    <span
                      style={{
                        fontSize: 10.5,
                        fontWeight: 700,
                        padding: "3px 9px",
                        borderRadius: 9999,
                        whiteSpace: "nowrap",
                        flexShrink: 0,
                        background: NAVY,
                        color: "white",
                      }}
                    >
                      {cafeLabel}
                    </span>
                    {p.url ? (
                      <a
                        href={p.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{
                          fontSize: 12.5,
                          color: GRAPHITE,
                          textDecoration: "underline",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {p.title || p.comment || "—"}
                      </a>
                    ) : (
                      <span
                        style={{
                          fontSize: 12.5,
                          color: GRAPHITE,
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {p.title || p.comment || "—"}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      <p style={{ fontSize: 10.5, color: PEWTER, marginTop: 12 }}>
        <EditableText
          k="note.viral"
          edits={report.manualEdits}
          def="카페·당근마켓 게시물별 현황. 당근마켓 건수=게시+후기 합산."
        />
      </p>
    </Band>
  );
}
export const SectionAgencyExecution = memo(function SectionAgencyExecution({
  report,
}: {
  report: AgencyReport;
}) {
  const { metrics } = report;
  const { mask } = useMask();
  const hasPlace = report.dataset.months.some((m) => m.place && m.place.length);
  const placeMonths = report.dataset.months
    .filter((m) => m.place && m.place.length)
    .map((m) => ({ month: m.month, place: m.place }));
  const place = metrics.placeTop;
  const placeTarget = 5;
  const h = computeAgencyHighlights(report);
  const placeAgg = (() => {
    const byKw = new Map<
      string,
      {
        ranks: (number | null)[];
        best: number | null;
        last: number | null;
      }
    >();
    for (const m of placeMonths) {
      for (const p of m.place ?? []) {
        const e = byKw.get(p.keyword) ?? { ranks: [], best: null, last: null };
        e.ranks.push(...(p.ranks ?? []));
        if (p.bestRank != null)
          e.best = e.best == null ? p.bestRank : Math.min(e.best, p.bestRank);
        if (p.lastRank != null) e.last = p.lastRank;
        byKw.set(p.keyword, e);
      }
    }
    return [...byKw.entries()]
      .map(([keyword, e]) => {
        const valid = e.ranks.filter((r): r is number => r != null && r > 0);
        const inTarget = valid.filter((r) => r <= placeTarget).length;
        const avg = valid.length
          ? valid.reduce((s, r) => s + r, 0) / valid.length
          : null;
        return {
          keyword,
          best: e.best,
          last: e.last,
          inTarget,
          total: valid.length,
          avg,
        };
      })
      .sort(
        (a, b) =>
          (a.last ?? 99) - (b.last ?? 99) || (a.best ?? 99) - (b.best ?? 99),
      );
  })();
  const posts = report.blogPosts ?? [];
  const hasPosts = posts.length > 0;
  const viral = report.viralPosts ?? [];
  const pubPosts = posts.filter((p) => p.published !== false);
  const bookingCurr = report.booking?.metrics?.curr ?? null;
  const contentTotal = pubPosts.length + viral.length;
  const reviews = report.reviewPosts ?? [];
  const reviewMonths = [...new Set(reviews.map((p) => p.month))].sort();
  const reviewsByMonth = reviewMonths.map((month) => ({
    month,
    list: reviews.filter((p) => p.month === month),
  }));
  const hasReviews = reviews.length > 0;
  const acKws = report.autocompleteKeywords ?? [];
  const ccActive = !!(
    report.contractCheck &&
    report.contractCheck.hasContract &&
    (report.contractCheck.comparable.length > 0 ||
      report.contractCheck.unlinked.length > 0)
  );
  const latestCcM = ccActive
    ? report
        .contractCheck!.monthly.filter((m) => m.lines.some((l) => l.comparable))
        .slice(-1)[0]
    : null;
  const latestCcLines = latestCcM
    ? latestCcM.lines.filter((l) => l.comparable)
    : [];
  const latestMetCnt = latestCcLines.filter((l) => l.status !== "short").length;
  const hasGallery =
    (report.reviewImages?.length ?? 0) > 0 ||
    (report.receiptImages?.length ?? 0) > 0 ||
    (report.designImages?.length ?? 0) > 0;
  const cur = metrics.monthly.length
    ? metrics.monthly[metrics.monthly.length - 1]
    : null;
  const blog = cur?.blog ?? [];
  const bm = report.dataset.blogMonthly ?? [];
  const bmLatest = bm.length ? bm[0] : null;
  const bmPrev = bm.length >= 2 ? bm[1] : null;
  const bmRecent = bm.slice(0, 4).reverse();
  const catOrder = (t: string) => (t === "정보성" ? 0 : t === "임상" ? 1 : 2);
  const cats = [
    ...new Set(bm.flatMap((m) => m.byType.map((t) => t.type))),
  ].sort((a, b) => catOrder(a) - catOrder(b));
  const catCount = (m: (typeof bm)[number], cat: string) =>
    m.byType.find((t) => t.type === cat)?.count ?? 0;
  const bmMax = Math.max(...bmRecent.map((m) => m.total), 1);
  const contractCountAt = (month: string, labels: string[]): number => {
    const m = report.contractCheck?.monthly?.find((x) => x.month === month);
    return m
      ? m.lines
          .filter((l) => labels.includes(l.label))
          .reduce((s, l) => s + (l.contracted ?? 0), 0)
      : 0;
  };
  const hasExec =
    (report.contractCheck?.comparable?.length ?? 0) > 0 ||
    !!report.executionItems?.length ||
    (report.blogStatus?.length ?? 0) > 0 ||
    (report.designWork?.totalTasks ?? 0) > 0 ||
    hasPosts ||
    viral.length > 0 ||
    (report.commentPosts?.length ?? 0) > 0 ||
    (report.reviewPosts?.length ?? 0) > 0 ||
    hasPlace ||
    !!report.blogRank?.length ||
    (report.reviewImages?.length ?? 0) > 0 ||
    (report.receiptImages?.length ?? 0) > 0 ||
    (report.designImages?.length ?? 0) > 0 ||
    !!report.booking;
  if (!hasExec) return null;
  return (
    <section className="print-break-before" style={{ background: "#f8fafc" }}>
      <div
        className="-mx-4 px-4 py-14 sm:-mx-12 sm:px-12"
        style={{ background: NAVY, color: "white", marginBottom: 20 }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "flex-start",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: 20,
          }}
        >
          <div>
            <div
              style={{
                fontSize: 10.5,
                fontWeight: 700,
                letterSpacing: "0.22em",
                opacity: 0.5,
                marginBottom: 10,
              }}
            >
              EXECUTION ·{" "}
              {periodBadge(report.dataset.range.from, report.dataset.range.to)}
            </div>
            <h2
              style={{
                fontSize: "clamp(26px, 4vw, 40px)",
                fontWeight: 900,
                letterSpacing: "-0.03em",
                lineHeight: 1.1,
                marginBottom: 6,
              }}
            >
              실행 현황
            </h2>
            <p style={{ fontSize: 13, opacity: 0.55 }}>
              계약 이행 · 콘텐츠 실행 · 성과 달성
            </p>
          </div>
          <div
            style={{
              display: "flex",
              gap: 28,
              flexWrap: "wrap",
              alignItems: "flex-start",
              paddingTop: 4,
            }}
          >
            {bookingCurr != null && (
              <div style={{ textAlign: "center" }}>
                <div
                  style={{
                    fontSize: "clamp(28px, 4vw, 38px)",
                    fontWeight: 900,
                    lineHeight: 1,
                    letterSpacing: "-0.04em",
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  {bookingCurr.requests.toLocaleString("ko-KR")}
                </div>
                <div
                  style={{
                    fontSize: 10.5,
                    fontWeight: 600,
                    opacity: 0.5,
                    marginTop: 5,
                  }}
                >
                  예약 신청
                </div>
              </div>
            )}
            {contentTotal > 0 && (
              <div style={{ textAlign: "center" }}>
                <div
                  style={{
                    fontSize: "clamp(28px, 4vw, 38px)",
                    fontWeight: 900,
                    lineHeight: 1,
                    letterSpacing: "-0.04em",
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  {contentTotal}
                </div>
                <div
                  style={{
                    fontSize: 10.5,
                    fontWeight: 600,
                    opacity: 0.5,
                    marginTop: 5,
                  }}
                >
                  콘텐츠
                </div>
              </div>
            )}
            {latestCcLines.length > 0 && (
              <div style={{ textAlign: "center" }}>
                <div
                  style={{
                    fontSize: "clamp(28px, 4vw, 38px)",
                    fontWeight: 900,
                    lineHeight: 1,
                    letterSpacing: "-0.04em",
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  {latestMetCnt}
                  <span style={{ fontSize: "0.45em", opacity: 0.5 }}>
                    /{latestCcLines.length}
                  </span>
                </div>
                <div
                  style={{
                    fontSize: 10.5,
                    fontWeight: 600,
                    opacity: 0.5,
                    marginTop: 5,
                  }}
                >
                  계약 달성
                </div>
              </div>
            )}
            {place.length > 0 && (
              <div style={{ textAlign: "center" }}>
                <div
                  style={{
                    fontSize: "clamp(28px, 4vw, 38px)",
                    fontWeight: 900,
                    lineHeight: 1,
                    letterSpacing: "-0.04em",
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  {
                    place.filter(
                      (p) => p.lastRank != null && p.lastRank <= placeTarget,
                    ).length
                  }
                </div>
                <div
                  style={{
                    fontSize: 10.5,
                    fontWeight: 600,
                    opacity: 0.5,
                    marginTop: 5,
                  }}
                >
                  플레이스 달성
                </div>
              </div>
            )}
          </div>
        </div>

        {(bookingCurr != null ||
          latestCcLines.length > 0 ||
          contentTotal > 0 ||
          place.length > 0) && (
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: 8,
              marginTop: 20,
              paddingTop: 16,
              borderTop: "1px solid rgba(255,255,255,0.15)",
            }}
          >
            {bookingCurr != null &&
              (() => {
                const bDelta =
                  report.booking?.metrics?.prev != null
                    ? bookingCurr.requests -
                      report.booking.metrics.prev.requests
                    : null;
                const ok = bDelta == null || bDelta >= 0;
                return (
                  <span
                    style={{
                      fontSize: 11.5,
                      fontWeight: 700,
                      padding: "5px 12px",
                      borderRadius: 9999,
                      background: ok
                        ? "rgba(134,239,172,0.15)"
                        : "rgba(252,165,165,0.15)",
                      border: `1px solid ${ok ? "rgba(134,239,172,0.35)" : "rgba(252,165,165,0.35)"}`,
                      color: ok ? "#86efac" : "#fca5a5",
                    }}
                  >
                    📅 예약 {bookingCurr.requests.toLocaleString("ko-KR")}건
                    {bDelta != null && bDelta !== 0
                      ? ` (${bDelta > 0 ? "+" : ""}${bDelta})`
                      : ""}
                  </span>
                );
              })()}
            {latestCcLines.length > 0 &&
              (() => {
                const ccShort = latestCcLines.length - latestMetCnt;
                const ok = ccShort === 0;
                return (
                  <span
                    style={{
                      fontSize: 11.5,
                      fontWeight: 700,
                      padding: "5px 12px",
                      borderRadius: 9999,
                      background: ok
                        ? "rgba(134,239,172,0.15)"
                        : "rgba(255,255,255,0.1)",
                      border: `1px solid ${ok ? "rgba(134,239,172,0.35)" : "rgba(255,255,255,0.2)"}`,
                      color: ok ? "#86efac" : "rgba(255,255,255,0.8)",
                    }}
                  >
                    ✅ 계약{" "}
                    {ok
                      ? "전체 충족"
                      : `${latestMetCnt}/${latestCcLines.length} 달성`}
                  </span>
                );
              })()}
            {contentTotal > 0 && (
              <span
                style={{
                  fontSize: 11.5,
                  fontWeight: 700,
                  padding: "5px 12px",
                  borderRadius: 9999,
                  background: "rgba(255,255,255,0.1)",
                  border: "1px solid rgba(255,255,255,0.2)",
                  color: "rgba(255,255,255,0.8)",
                }}
              >
                ✍️ 콘텐츠 {contentTotal}건
              </span>
            )}
            {place.length > 0 &&
              (() => {
                const inTarget = place.filter(
                  (p) => p.lastRank != null && p.lastRank <= placeTarget,
                ).length;
                const ok = inTarget === place.length;
                return (
                  <span
                    style={{
                      fontSize: 11.5,
                      fontWeight: 700,
                      padding: "5px 12px",
                      borderRadius: 9999,
                      background: ok
                        ? "rgba(134,239,172,0.15)"
                        : "rgba(255,255,255,0.1)",
                      border: `1px solid ${ok ? "rgba(134,239,172,0.35)" : "rgba(255,255,255,0.2)"}`,
                      color: ok ? "#86efac" : "rgba(255,255,255,0.8)",
                    }}
                  >
                    📍 플레이스 {inTarget}/{place.length} 달성
                  </span>
                );
              })()}
          </div>
        )}
      </div>

      <SectionBooking report={report} />

      <ContractMatrix report={report} />

      <SectionBlog report={report} mask={mask} />

      <SectionViral report={report} mask={mask} />

      {(place.length > 0 ||
        (report.blogRank?.length ?? 0) > 0 ||
        acKws.length > 0) && (
        <Band bg="white">
          <Kicker n={5} label="플레이스 & 검색 노출" emoji="📍" />

          {place.length > 0 && (
            <div style={{ marginBottom: 32 }}>
              <div
                style={{
                  fontSize: 14,
                  fontWeight: 800,
                  color: NAVY,
                  marginBottom: 10,
                  letterSpacing: "-0.01em",
                }}
              >
                플레이스 키워드 순위
              </div>
              <p style={{ fontSize: 11.5, color: PEWTER, marginBottom: 16 }}>
                <EditableText
                  k="cap.place"
                  edits={report.manualEdits}
                  def={`네이버 플레이스 검색 순위 월별 추이(색=목표 미만 → 이내 순위 변동). ${placeTarget}위 이내 진입 키워드를 달성으로 집계. 공백 달이 있는 키워드는 해당 기간 순위 미확인.`}
                  rich={
                    <>
                      네이버 플레이스 검색 순위 월별 추이.{" "}
                      <b style={{ color: GREEN }}>
                        {placeTarget}위 이내 진입 키워드
                      </b>
                      를 달성으로 집계.
                    </>
                  }
                />
              </p>
              {h.insights.place && (
                <p
                  style={{
                    fontSize: 13.5,
                    fontWeight: 700,
                    color: GRAPHITE,
                    marginBottom: 16,
                    letterSpacing: "-0.01em",
                  }}
                >
                  {h.insights.place}
                </p>
              )}
              {placeAgg.length > 0 && (
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns:
                      "repeat(auto-fill, minmax(200px, 1fr))",
                    gap: 10,
                    marginBottom: 22,
                  }}
                >
                  {placeAgg.map((k) => {
                    const held = k.total > 2 && k.inTarget === k.total;
                    return (
                      <div
                        key={k.keyword}
                        style={{
                          border: `1px solid ${held ? "#bbf7d0" : DRIFT}`,
                          background: held ? "#f0fdf4" : "white",
                          borderRadius: 12,
                          padding: "14px 16px",
                          boxShadow: SOFT_SHADOW,
                        }}
                      >
                        <div
                          style={{
                            fontSize: 12,
                            fontWeight: 700,
                            color: GRAPHITE,
                            marginBottom: 9,
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            whiteSpace: "nowrap",
                          }}
                        >
                          <Sensitive>{k.keyword}</Sensitive>
                        </div>
                        <div
                          style={{
                            display: "flex",
                            alignItems: "baseline",
                            gap: 7,
                          }}
                        >
                          <span
                            style={{
                              fontSize: 27,
                              fontWeight: 900,
                              letterSpacing: "-0.03em",
                              color: held ? GREEN : NAVY,
                              fontVariantNumeric: "tabular-nums",
                              lineHeight: 1,
                            }}
                          >
                            {k.last != null ? k.last : (k.best ?? "-")}
                            <span
                              style={{
                                fontSize: 13,
                                fontWeight: 700,
                                color: PEWTER,
                              }}
                            >
                              위
                            </span>
                          </span>
                          {k.avg != null && k.total > 2 && (
                            <span style={{ fontSize: 11, color: PEWTER }}>
                              평균 {k.avg.toFixed(1).replace(/\.0$/, "")}위
                            </span>
                          )}
                        </div>
                        <div
                          style={{
                            fontSize: 10.5,
                            color: PEWTER,
                            marginTop: 7,
                          }}
                        >
                          {k.best != null ? `${k.best}위 도달` : ""}
                          {k.total > 2
                            ? `${k.best != null ? " · " : ""}${k.inTarget}/${k.total}일 ${placeTarget}위 이내`
                            : ""}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
              <PlaceCalendar months={placeMonths} target={placeTarget} />
              {place.some(
                (p) =>
                  p.bestRank != null &&
                  p.lastRank != null &&
                  p.lastRank - p.bestRank >= 10,
              ) && (
                <p style={{ marginTop: 12, fontSize: 11, color: PEWTER }}>
                  <EditableText
                    k="note.placeVar"
                    edits={report.manualEdits}
                    def="일부 키워드 순위가 기간 중 크게 변동되어 모니터링 강화가 필요합니다."
                  />
                </p>
              )}
            </div>
          )}

          {report.blogRank && report.blogRank.length > 0 && (
            <div style={{ marginBottom: 32 }}>
              <div
                style={{
                  fontSize: 14,
                  fontWeight: 800,
                  color: NAVY,
                  marginBottom: 10,
                  letterSpacing: "-0.01em",
                }}
              >
                블로그 상위노출
              </div>
              <p style={{ fontSize: 11.5, color: PEWTER, marginBottom: 16 }}>
                <EditableText
                  k="cap.blogRank"
                  edits={report.manualEdits}
                  def="네이버 블로그 검색 상위노출 순위 월별 추이."
                />
              </p>
              <PlaceCalendar months={report.blogRank} target={5} />
            </div>
          )}

          {acKws.length > 0 && (
            <div>
              <div
                style={{
                  fontSize: 14,
                  fontWeight: 800,
                  color: NAVY,
                  marginBottom: 10,
                  letterSpacing: "-0.01em",
                }}
              >
                검색 자동완성
              </div>
              <p style={{ fontSize: 11.5, color: PEWTER, marginBottom: 14 }}>
                <EditableText
                  k="cap.autocomplete"
                  edits={report.manualEdits}
                  def="네이버 검색창에서 병원명으로 자동완성에 등록됩니다."
                />
              </p>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
                {acKws.map((k, i) => (
                  <span
                    key={i}
                    style={{
                      padding: "8px 16px",
                      borderRadius: 9999,
                      fontSize: 13,
                      fontWeight: 600,
                      background: PAPER,
                      border: `1px solid ${SAND}`,
                      color: NAVY,
                    }}
                  >
                    {k.keyword}
                  </span>
                ))}
              </div>
            </div>
          )}
        </Band>
      )}

      {((report.designWork &&
        (report.designWork.totalTasks > 0 ||
          (report.designWork.outOfPeriod ?? 0) > 0)) ||
        hasReviews) && (
        <Band bg={VELLUM} border={SAND}>
          <Kicker n={6} label="디자인 & 체험단" emoji="🎨" />

          {report.designWork &&
            report.designWork.totalTasks > 0 &&
            (() => {
              const dw = report.designWork!;
              return (
                <div style={{ marginBottom: hasReviews ? 36 : 0 }}>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "baseline",
                      justifyContent: "space-between",
                      marginBottom: 16,
                    }}
                  >
                    <div
                      style={{
                        fontSize: 14,
                        fontWeight: 800,
                        color: NAVY,
                        letterSpacing: "-0.01em",
                      }}
                    >
                      디자인팀 작업
                    </div>
                    <span style={{ fontSize: 11, color: PEWTER }}>
                      {dw.periodLabel} 기준
                    </span>
                  </div>
                  {dw.typeCompare.length > 0 && (
                    <>
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          flexWrap: "wrap",
                          gap: 12,
                          marginBottom: dw.byMonth.length >= 2 ? 18 : 0,
                        }}
                      >
                        <span
                          style={{
                            fontSize: 30,
                            fontWeight: 900,
                            letterSpacing: "-0.03em",
                            color: NAVY,
                            fontVariantNumeric: "tabular-nums",
                          }}
                        >
                          {dw.totalTasks}
                          <span
                            style={{
                              fontSize: 14,
                              fontWeight: 700,
                              color: PEWTER,
                            }}
                          >
                            {" "}
                            건
                          </span>
                        </span>
                        <div
                          style={{ display: "flex", flexWrap: "wrap", gap: 7 }}
                        >
                          {dw.byType.map((t, i) => (
                            <span
                              key={i}
                              style={{
                                padding: "5px 12px",
                                borderRadius: 9999,
                                fontSize: 12,
                                fontWeight: 600,
                                border: `1px solid ${DRIFT}`,
                                color: GRAPHITE,
                                background: "white",
                              }}
                            >
                              {t.label} <b style={{ color: NAVY }}>{t.count}</b>
                            </span>
                          ))}
                        </div>
                      </div>
                      {dw.byMonth.length >= 2 &&
                        dw.byMonth.map((m, idx) => {
                          const isCurr = idx === dw.byMonth.length - 1;
                          return (
                            <PhaseCard
                              key={m.month}
                              month={m.month}
                              isCurrent={isCurr}
                            >
                              <div
                                style={{
                                  display: "flex",
                                  flexDirection: "column",
                                  gap: 8,
                                }}
                              >
                                {m.items.map((it, i) => (
                                  <div
                                    key={i}
                                    style={{
                                      display: "flex",
                                      alignItems: "center",
                                      justifyContent: "space-between",
                                      gap: 8,
                                      fontSize: 12.5,
                                    }}
                                  >
                                    <span
                                      style={{
                                        color: PEWTER,
                                        overflow: "hidden",
                                        textOverflow: "ellipsis",
                                        whiteSpace: "nowrap",
                                      }}
                                    >
                                      {it.label}
                                    </span>
                                    <span
                                      style={{
                                        fontWeight: 600,
                                        color: GRAPHITE,
                                        flexShrink: 0,
                                      }}
                                    >
                                      {it.count}건
                                      {it.revisions > 0
                                        ? ` · 수정 ${it.revisions}회`
                                        : ""}
                                      {it.deliverables > 0
                                        ? ` · ${it.deliverables}p`
                                        : ""}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            </PhaseCard>
                          );
                        })}
                    </>
                  )}
                  {dw.undatedNote && (
                    <p style={{ marginTop: 6, fontSize: 10.5, color: PEWTER }}>
                      * {dw.undatedNote}
                    </p>
                  )}
                  {(dw.outOfPeriod ?? 0) > 0 && (
                    <p style={{ marginTop: 4, fontSize: 10.5, color: PEWTER }}>
                      * 기간 외 디자인 작업 {dw.outOfPeriod}건은 다음 달 보고에
                      반영됩니다.
                    </p>
                  )}
                </div>
              );
            })()}

          {report.designWork &&
            report.designWork.totalTasks === 0 &&
            (report.designWork.outOfPeriod ?? 0) > 0 && (
              <div style={{ marginBottom: hasReviews ? 32 : 0 }}>
                <div
                  style={{
                    fontSize: 14,
                    fontWeight: 800,
                    color: NAVY,
                    marginBottom: 10,
                    letterSpacing: "-0.01em",
                  }}
                >
                  디자인팀 작업
                </div>
                <NoteBox>
                  이번 기간({report.designWork.periodLabel}) 디자인 작업은
                  없습니다.{" "}
                  <span style={{ color: PEWTER }}>
                    (기간 외 {report.designWork.outOfPeriod}건은 다음 달 반영)
                  </span>
                </NoteBox>
              </div>
            )}

          {hasReviews && (
            <div>
              <div
                style={{
                  fontSize: 14,
                  fontWeight: 800,
                  color: NAVY,
                  marginBottom: 10,
                  letterSpacing: "-0.01em",
                }}
              >
                체험단 후기
              </div>
              <p style={{ fontSize: 11.5, color: PEWTER, marginBottom: 16 }}>
                <EditableText
                  k="cap.reviews"
                  edits={report.manualEdits}
                  def="체험단 · 후기 블로그 · 검색 노출 키워드별 발행 현황."
                  rich={
                    <>
                      체험단 · 후기 블로그 · <b>검색 노출 키워드별 발행 현황</b>
                      .
                    </>
                  }
                />
              </p>
              {mask ? (
                <NoteBox>
                  후기 링크는 레퍼런스 모드에서 숨김 처리됩니다. 후기:{" "}
                  {reviews.length}건
                </NoteBox>
              ) : (
                reviewsByMonth.map((mb, idx) => {
                  const isCurr = idx === reviewsByMonth.length - 1;
                  return (
                    <div key={mb.month} style={{ marginBottom: 20 }}>
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 10,
                          marginBottom: 10,
                          paddingBottom: 10,
                          borderBottom: `1px solid ${DRIFT}`,
                        }}
                      >
                        <span
                          style={{ fontSize: 15, fontWeight: 800, color: NAVY }}
                        >
                          {shortMonth(mb.month)}
                        </span>
                        <span style={{ fontSize: 12, color: PEWTER }}>
                          계약 {contractCountAt(mb.month, ["체험단 후기"])}건 /
                          실행 {mb.list.length}건
                        </span>
                        {isCurr && reviewsByMonth.length >= 2 && (
                          <span
                            style={{
                              fontSize: 11,
                              fontWeight: 700,
                              padding: "2px 8px",
                              borderRadius: 6,
                              background: "white",
                              color: NAVY,
                            }}
                          >
                            당월
                          </span>
                        )}
                      </div>
                      <div
                        style={{
                          display: "flex",
                          flexDirection: "column",
                          gap: 7,
                        }}
                      >
                        {mb.list.map((p, i) => {
                          const day = p.date.slice(5).replace("-", "/");
                          return (
                            <TouchRow
                              key={i}
                              icon="⭐"
                              title={
                                p.keywords
                                  ? `노출: ${p.keywords}`
                                  : "체험단 후기"
                              }
                              sub={day}
                              badge="체험단"
                              badgeBg="#F0FDF4"
                              badgeColor={GREEN}
                              href={p.url}
                            />
                          );
                        })}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}
        </Band>
      )}

      {hasGallery && (
        <Band bg={PAPER}>
          <Kicker n={7} label="제작물 갤러리" emoji="🖼️" />

          {report.reviewImages && report.reviewImages.length > 0 && (
            <div style={{ marginBottom: 28 }}>
              <div
                style={{
                  fontSize: 14,
                  fontWeight: 800,
                  color: NAVY,
                  marginBottom: 14,
                  letterSpacing: "-0.01em",
                }}
              >
                깜냥 리뷰 캡처
              </div>
              {[...new Set(report.reviewImages.map((img) => img.month))]
                .sort()
                .map((month) => {
                  const imgs = report.reviewImages!.filter(
                    (img) => img.month === month,
                  );
                  return (
                    <div key={month} style={{ marginBottom: 16 }}>
                      <span
                        style={{
                          display: "inline-block",
                          marginBottom: 10,
                          padding: "3px 12px",
                          borderRadius: 9999,
                          fontSize: 11.5,
                          fontWeight: 600,
                          background: PAPER,
                          border: `1px solid ${DRIFT}`,
                          color: PEWTER,
                        }}
                      >
                        {month}
                      </span>
                      <div
                        style={{
                          display: "grid",
                          gridTemplateColumns:
                            "repeat(auto-fill, minmax(175px, 1fr))",
                          gap: 10,
                        }}
                      >
                        {imgs.map((img) => (
                          <figure
                            key={img.filename}
                            style={{
                              overflow: "hidden",
                              borderRadius: 10,
                              border: `1px solid ${DRIFT}`,
                              margin: 0,
                            }}
                          >
                            <Image
                              src={img.dataUri}
                              alt={img.alt ?? img.filename}
                              width={img.width}
                              height={img.height}
                              style={{
                                width: "100%",
                                height: "auto",
                                display: "block",
                              }}
                              loading="lazy"
                              unoptimized
                            />
                            <figcaption
                              style={{
                                padding: "4px 8px",
                                fontSize: 10,
                                color: PEWTER,
                                overflow: "hidden",
                                textOverflow: "ellipsis",
                                whiteSpace: "nowrap",
                              }}
                            >
                              {img.filename}
                            </figcaption>
                          </figure>
                        ))}
                      </div>
                    </div>
                  );
                })}
            </div>
          )}

          {report.receiptImages && report.receiptImages.length > 0 && (
            <div style={{ marginBottom: 28 }}>
              <div
                style={{
                  fontSize: 14,
                  fontWeight: 800,
                  color: NAVY,
                  marginBottom: 14,
                  letterSpacing: "-0.01em",
                }}
              >
                깜냥 영수증 취합
              </div>
              {[...new Set(report.receiptImages.map((img) => img.month))]
                .sort()
                .map((date) => {
                  const imgs = report.receiptImages!.filter(
                    (img) => img.month === date,
                  );
                  const parts = date.split("-");
                  const label =
                    parts.length === 3
                      ? `${parseInt(parts[1])}월 ${parseInt(parts[2])}일`
                      : date;
                  return (
                    <div key={date} style={{ marginBottom: 16 }}>
                      <span
                        style={{
                          display: "inline-block",
                          marginBottom: 10,
                          padding: "3px 12px",
                          borderRadius: 9999,
                          fontSize: 11.5,
                          fontWeight: 600,
                          background: PAPER,
                          border: `1px solid ${DRIFT}`,
                          color: PEWTER,
                        }}
                      >
                        {label}
                      </span>
                      <div
                        style={{
                          display: "grid",
                          gridTemplateColumns:
                            "repeat(auto-fill, minmax(175px, 1fr))",
                          gap: 10,
                        }}
                      >
                        {imgs.map((img) => (
                          <figure
                            key={img.filename}
                            style={{
                              overflow: "hidden",
                              borderRadius: 10,
                              border: `1px solid ${DRIFT}`,
                              margin: 0,
                            }}
                          >
                            <Image
                              src={img.dataUri}
                              alt={img.alt ?? img.filename}
                              width={img.width}
                              height={img.height}
                              style={{
                                width: "100%",
                                height: "auto",
                                display: "block",
                              }}
                              loading="lazy"
                              unoptimized
                            />
                          </figure>
                        ))}
                      </div>
                    </div>
                  );
                })}
            </div>
          )}

          {report.designImages && report.designImages.length > 0 && (
            <div>
              <div
                style={{
                  fontSize: 14,
                  fontWeight: 800,
                  color: NAVY,
                  marginBottom: 14,
                  letterSpacing: "-0.01em",
                }}
              >
                디자인팀 제작물
              </div>
              {[...new Set(report.designImages.map((img) => img.month))]
                .sort()
                .map((month) => {
                  const imgs = report.designImages!.filter(
                    (img) => img.month === month,
                  );
                  return (
                    <div key={month} style={{ marginBottom: 16 }}>
                      <span
                        style={{
                          display: "inline-block",
                          marginBottom: 10,
                          padding: "3px 12px",
                          borderRadius: 9999,
                          fontSize: 11.5,
                          fontWeight: 600,
                          background: PAPER,
                          border: `1px solid ${DRIFT}`,
                          color: PEWTER,
                        }}
                      >
                        {month}
                      </span>
                      <div
                        style={{
                          display: "grid",
                          gridTemplateColumns:
                            "repeat(auto-fill, minmax(200px, 1fr))",
                          gap: 10,
                        }}
                      >
                        {imgs.map((img) => (
                          <figure
                            key={img.filename}
                            style={{
                              overflow: "hidden",
                              borderRadius: 10,
                              border: `1px solid ${DRIFT}`,
                              margin: 0,
                            }}
                          >
                            <Image
                              src={img.dataUri}
                              alt={img.alt ?? img.filename}
                              width={img.width}
                              height={img.height}
                              style={{
                                width: "100%",
                                height: "auto",
                                display: "block",
                                objectFit: "cover",
                              }}
                              loading="lazy"
                              unoptimized
                            />
                            <figcaption
                              style={{
                                padding: "4px 8px",
                                fontSize: 10,
                                color: PEWTER,
                                overflow: "hidden",
                                textOverflow: "ellipsis",
                                whiteSpace: "nowrap",
                              }}
                            >
                              {img.filename}
                            </figcaption>
                          </figure>
                        ))}
                      </div>
                    </div>
                  );
                })}
            </div>
          )}
        </Band>
      )}

      {!hasPosts && report.blogStatus && report.blogStatus.length > 0 && (
        <Band bg="white">
          <Kicker n={3} label="블로그 발행 현황" emoji="✍️" />
          <p style={{ fontSize: 11.5, color: PEWTER, marginBottom: 18 }}>
            <EditableText
              k="cap.blogStatus"
              edits={report.manualEdits}
              def="계약(목표) 대비 발행 완료 · 유예·사유 내역 · 이월 기록 · 월별 현황"
              rich={
                <>
                  계약(목표) 대비 발행 완료 · 유예·사유 내역 · 이월 기록 ·{" "}
                  <b>월별 현황</b>
                </>
              }
            />
          </p>
          <div
            className="agency-contract-table-wrap"
            style={{ overflowX: "auto" }}
          >
            <table
              className="agency-contract-table"
              style={{
                width: "100%",
                borderCollapse: "collapse",
                fontSize: 12.5,
                border: `1px solid ${DRIFT}`,
              }}
            >
              <thead>
                <tr
                  style={{
                    background: PAPER,
                    color: PEWTER,
                    borderBottom: `2px solid ${SAND}`,
                  }}
                >
                  <th
                    style={{
                      textAlign: "left",
                      padding: "11px 14px",
                      fontWeight: 700,
                      fontSize: 11,
                      letterSpacing: "0.05em",
                    }}
                  >
                    월
                  </th>
                  <th
                    style={{
                      textAlign: "right",
                      padding: "11px 10px",
                      fontWeight: 700,
                      fontSize: 11,
                      letterSpacing: "0.02em",
                    }}
                  >
                    정보성 계약/완료
                  </th>
                  <th
                    style={{
                      textAlign: "right",
                      padding: "10px 10px",
                      fontWeight: 700,
                      letterSpacing: "0.04em",
                    }}
                  >
                    임상 계약/완료
                  </th>
                  <th
                    style={{
                      textAlign: "left",
                      padding: "10px 10px",
                      fontWeight: 700,
                      letterSpacing: "0.04em",
                    }}
                  >
                    유예·사유(내역)
                  </th>
                  <th
                    style={{
                      textAlign: "left",
                      padding: "10px 14px",
                      fontWeight: 700,
                      letterSpacing: "0.04em",
                    }}
                  >
                    이월 기록
                  </th>
                </tr>
              </thead>
              <tbody>
                {report.blogStatus.map((m, ri) => {
                  const mLabel = `${Number(m.month.split("-")[1])}월`;
                  const find = (name: "정보성" | "임상") =>
                    m.categories.find((c) => c.category === name);
                  const cell = (name: "정보성" | "임상") => {
                    const c = find(name);
                    if (!c || (c.contracted === 0 && c.completed === 0))
                      return <span style={{ color: ASH }}>—</span>;
                    const short = c.completed < c.contracted;
                    return (
                      <span
                        style={{
                          color: short
                            ? RED
                            : c.completed > c.contracted
                              ? GREEN
                              : GRAPHITE,
                        }}
                      >
                        {c.contracted}/{c.completed}
                      </span>
                    );
                  };
                  const pend = m.categories
                    .filter((c) => c.pending.length)
                    .map(
                      (c) =>
                        `${c.category} ${c.pending.reduce((s, p) => s + p.count, 0)}건(${c.pending.map((p) => p.reason).join("·")})`,
                    )
                    .join(", ");
                  const carry = m.categories
                    .filter((c) => c.carriedIn.length)
                    .flatMap((c) =>
                      c.carriedIn.map(
                        (ci) =>
                          `${Number(ci.from.split("-")[1])}월 ${c.category} ${ci.count}건`,
                      ),
                    )
                    .join(", ");
                  return (
                    <tr
                      key={m.month}
                      style={{
                        borderTop: `1px solid ${DRIFT}`,
                        background: ri % 2 === 1 ? PAPER : "white",
                      }}
                    >
                      <td
                        style={{
                          padding: "10px 14px",
                          fontWeight: 600,
                          color: GRAPHITE,
                        }}
                      >
                        {mLabel}
                      </td>
                      <td
                        style={{
                          padding: "10px 10px",
                          textAlign: "right",
                          fontVariantNumeric: "tabular-nums",
                        }}
                      >
                        {cell("정보성")}
                      </td>
                      <td
                        style={{
                          padding: "10px 10px",
                          textAlign: "right",
                          fontVariantNumeric: "tabular-nums",
                        }}
                      >
                        {cell("임상")}
                      </td>
                      <td
                        style={{
                          padding: "10px 10px",
                          fontSize: 12,
                          color: PEWTER,
                        }}
                      >
                        {pend || <span style={{ color: ASH }}>—</span>}
                      </td>
                      <td
                        style={{
                          padding: "10px 14px",
                          fontSize: 12,
                          color: GREEN,
                        }}
                      >
                        {carry || <span style={{ color: ASH }}>—</span>}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Band>
      )}

      {!hasPosts &&
        !(report.blogStatus && report.blogStatus.length) &&
        bm.length > 0 && (
          <Band bg="white">
            <Kicker
              n={3}
              label={`블로그 발행 (월별)${bmPrev && bmLatest ? ` · ${bmPrev.label}→${bmLatest.label}` : ""}`}
              emoji="✍️"
            />
            <div style={{ overflowX: "auto" }}>
              <table
                style={{
                  width: "100%",
                  borderCollapse: "collapse",
                  fontSize: 12.5,
                }}
              >
                <thead>
                  <tr style={{ borderBottom: `1px solid ${DRIFT}` }}>
                    <th
                      style={{
                        textAlign: "left",
                        padding: "8px 0",
                        fontWeight: 600,
                        color: PEWTER,
                      }}
                    >
                      월
                    </th>
                    {cats.map((c) => (
                      <th
                        key={c}
                        style={{
                          textAlign: "center",
                          padding: "8px 10px",
                          fontWeight: 600,
                          color: PEWTER,
                        }}
                      >
                        {c}
                      </th>
                    ))}
                    <th
                      style={{
                        textAlign: "center",
                        padding: "8px 10px",
                        fontWeight: 600,
                        color: PEWTER,
                      }}
                    >
                      합계
                    </th>
                    <th
                      style={{
                        textAlign: "left",
                        padding: "8px 0",
                        fontWeight: 600,
                        color: PEWTER,
                      }}
                    >
                      발행량
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {bmRecent.map((m, i) => {
                    const isLast = i === bmRecent.length - 1;
                    return (
                      <tr
                        key={m.label}
                        style={{
                          borderBottom: `1px solid ${DRIFT}`,
                          fontWeight: isLast ? 700 : 400,
                        }}
                      >
                        <td style={{ padding: "8px 0", color: GRAPHITE }}>
                          {m.label}
                        </td>
                        {cats.map((c) => (
                          <td
                            key={c}
                            style={{
                              textAlign: "center",
                              padding: "8px 10px",
                              color: GRAPHITE,
                              fontVariantNumeric: "tabular-nums",
                            }}
                          >
                            {catCount(m, c)}
                          </td>
                        ))}
                        <td
                          style={{
                            textAlign: "center",
                            padding: "8px 10px",
                            fontVariantNumeric: "tabular-nums",
                            color: isLast ? NAVY : GRAPHITE,
                          }}
                        >
                          {m.total}
                        </td>
                        <td style={{ padding: "8px 0", paddingLeft: 8 }}>
                          <div
                            style={{
                              height: 7,
                              background: DRIFT,
                              borderRadius: 9999,
                              overflow: "hidden",
                              maxWidth: 120,
                            }}
                          >
                            <div
                              style={{
                                height: "100%",
                                width: `${Math.max(4, Math.round((m.total / bmMax) * 100))}%`,
                                background: isLast ? NAVY : SAND,
                                borderRadius: 9999,
                              }}
                            />
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <p style={{ marginTop: 12, fontSize: 11, color: PEWTER }}>
              <EditableText
                k="note.blogStatus"
                edits={report.manualEdits}
                def="블로그 진행 시트(월별기준)에서 월별 발행 건수를 카테고리별로 집계합니다."
              />
            </p>
          </Band>
        )}

      {!hasPosts &&
        !(report.blogStatus && report.blogStatus.length) &&
        blog.length > 0 && (
          <Band bg="white">
            <Kicker n={3} label="블로그 진행" emoji="✍️" />
            <div style={{ overflowX: "auto" }}>
              <table
                style={{
                  width: "100%",
                  borderCollapse: "collapse",
                  fontSize: 12.5,
                  border: `1px solid ${DRIFT}`,
                }}
              >
                <thead>
                  <tr style={{ background: NAVY, color: "white" }}>
                    <th
                      style={{
                        textAlign: "left",
                        padding: "10px 14px",
                        fontWeight: 700,
                        letterSpacing: "0.04em",
                      }}
                    >
                      유형
                    </th>
                    <th
                      style={{
                        textAlign: "center",
                        padding: "10px 10px",
                        fontWeight: 700,
                        letterSpacing: "0.04em",
                      }}
                    >
                      건수
                    </th>
                    <th
                      style={{
                        textAlign: "left",
                        padding: "10px 10px",
                        fontWeight: 700,
                        letterSpacing: "0.04em",
                      }}
                    >
                      담당
                    </th>
                    <th
                      style={{
                        textAlign: "left",
                        padding: "10px 14px",
                        fontWeight: 700,
                        letterSpacing: "0.04em",
                      }}
                    >
                      비고
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {blog.map((b, i) => (
                    <tr
                      key={i}
                      style={{
                        borderTop: `1px solid ${DRIFT}`,
                        background: i % 2 === 1 ? PAPER : "white",
                      }}
                    >
                      <td
                        style={{
                          padding: "10px 14px",
                          fontWeight: 600,
                          color: GRAPHITE,
                        }}
                      >
                        {b.contentType || "-"}
                      </td>
                      <td
                        style={{
                          padding: "10px 10px",
                          textAlign: "center",
                          fontVariantNumeric: "tabular-nums",
                          color: GRAPHITE,
                        }}
                      >
                        {b.contractCount !== null
                          ? `${b.contractCount}건`
                          : "-"}
                      </td>
                      <td style={{ padding: "10px 10px", color: PEWTER }}>
                        {[b.worker, b.assignee].filter(Boolean).join(" · ") ||
                          "-"}
                      </td>
                      <td style={{ padding: "10px 14px", color: ASH }}>
                        {b.note || "-"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Band>
        )}
    </section>
  );
});
