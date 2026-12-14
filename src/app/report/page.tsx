import { simulate } from "@/simulate";

import { useEffect, useMemo, useState } from "react";
import { lazy as dynamic } from "react";
import type { ClinicReport } from "@/types/report";
import type { MarketingReport } from "@/types/marketing";
import type { AgencyReport } from "@/types/agency";
import type { BookingReport } from "@/types/booking";
import { computeMetrics } from "@/lib/analytics/metrics";
import { loadReportRaw, saveReportData } from "@/lib/report/storage";
import {
  computeValidation,
  computeAgencyValidation,
  verifyFooterClean,
} from "@/lib/analytics/validate";
import { scanExportText } from "@/lib/ai/compliance/scan";
import { scrubVendor } from "@/lib/report/scrubVendor";
import { ValidationBadge } from "@/components/ui/ValidationBadge";
import { EditContext, deepSet } from "@/components/ui/Editable";
import { MaskContext, scrubName, scrubMoney } from "@/components/ui/Mask";
import {
  SectionCover,
  SectionDiagnosis,
  SectionFindings,
  SectionDirection,
  SectionMonthlyPlan,
  SectionRoadmap,
  SectionDataBasis,
  SectionAppendix,
  SectionAgeDist,
  SectionRegionDist,
  SectionConsultStats,
  SectionMonthlyAccess,
} from "@/components/report/Sections";
import { SectionExtraAnalysis } from "@/components/report/ExtraAnalysis";
const SectionMarketingCover = dynamic(() =>
  import("@/components/report/MarketingSections").then((m) => ({
    default: m.SectionMarketingCover,
  })),
);
const SectionMarketingKpi = dynamic(() =>
  import("@/components/report/MarketingSections").then((m) => ({
    default: m.SectionMarketingKpi,
  })),
);
const SectionMarketingChannel = dynamic(() =>
  import("@/components/report/MarketingSections").then((m) => ({
    default: m.SectionMarketingChannel,
  })),
);
const SectionMarketingKeyword = dynamic(() =>
  import("@/components/report/MarketingSections").then((m) => ({
    default: m.SectionMarketingKeyword,
  })),
);
const SectionMarketingActions = dynamic(() =>
  import("@/components/report/MarketingSections").then((m) => ({
    default: m.SectionMarketingActions,
  })),
);
const SectionMarketingAppendix = dynamic(() =>
  import("@/components/report/MarketingSections").then((m) => ({
    default: m.SectionMarketingAppendix,
  })),
);
const SectionAgencyExecution = dynamic(() =>
  import("@/components/report/agency/AgencyExecution").then((m) => ({
    default: m.SectionAgencyExecution,
  })),
);
const SectionAgencyCover = dynamic(() =>
  import("@/components/report/agency/AgencyCover").then((m) => ({
    default: m.SectionAgencyCover,
  })),
);
const SectionAgencyDirection = dynamic(() =>
  import("@/components/report/agency/AgencyDirection").then((m) => ({
    default: m.SectionAgencyDirection,
  })),
);
const BookingSections = dynamic(() =>
  import("@/components/report/BookingSections").then((m) => ({
    default: m.BookingSections,
  })),
);
import { ManualNote } from "@/components/report/ManualNote";
import { TeamGuideView } from "@/components/report/TeamGuide";
import {
  TEAM_KEYS,
  TEAM_META,
  type TeamGuide,
  type TeamKey,
} from "@/types/team";
import {
  buildAgencyTeamGuide,
  nextMonth,
} from "@/lib/analytics/agencyTeamGuide";
type Kind = "operational" | "marketing" | "agency" | "booking";
type AnyReport = ClinicReport | MarketingReport | AgencyReport | BookingReport;
interface Wrapper {
  kind: Kind;
  report: AnyReport;
}
const OP_KEYS = [
  "diagnosis",
  "findings",
  "direction",
  "monthlyPlan",
  "roadmap",
  "extra",
  "appendix",
] as const;
const MKT_KEYS = ["kpi", "channel", "keyword", "actions", "appendix"] as const;
const AGENCY_KEYS = ["execution", "mktdir"] as const;
const BOOKING_KEYS = [] as const;
const LABELS: Record<string, string> = {
  diagnosis: "현황 진단",
  findings: "강점·기회",
  direction: "방향성·컨셉",
  monthlyPlan: "다음 달 플랜",
  roadmap: "로드맵·제안",
  extra: "추가 자료 분석",
  appendix: "데이터 부록",
  kpi: "성과 비교",
  channel: "유입 채널",
  keyword: "키워드",
  actions: "하이라이트·제안",
  contract: "계약 상품",
  execution: "실행 진행",
  performance: "성과·매출",
  mktdir: "마케팅 방향성",
};
const monthOpt = (iso: string) => iso.replace("-", ".");
export default function ReportPage() {
  const [raw, setRaw] = useState<string | null>("loading");
  useEffect(() => {
    (async () => {
      setRaw(loadReportRaw());
    })();
  }, []);
  const parsedWrapper = useMemo<Wrapper | null>(() => {
    if (!raw || raw === "loading") return null;
    try {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.kind && parsed.report) return parsed as Wrapper;
      if (parsed && parsed.dataset)
        return { kind: "operational", report: parsed as ClinicReport };
      return null;
    } catch {
      return null;
    }
  }, [raw]);
  const [refined, setRefined] = useState<Wrapper | null>(null);
  const [instruction, setInstruction] = useState("");
  const [refining, setRefining] = useState(false);
  const [refineErr, setRefineErr] = useState<string | null>(null);
  const [editing, setEditing] = useState(false);
  const [reference, setReference] = useState(false);
  const [clientSend, setClientSend] = useState(false);
  const [alias, setAlias] = useState("○○치과");
  const [maskRegion, setMaskRegion] = useState("");
  const [blur, setBlur] = useState(8);
  const [view, setView] = useState<"report" | "team">("report");
  const [teamSel, setTeamSel] = useState<Record<TeamKey, boolean>>({
    마케팅: true,
    블로그: true,
    디자인: true,
    웹퍼블리셔: true,
    영상: true,
  });
  const [teamGuide, setTeamGuide] = useState<TeamGuide | null>(() => {
    if (typeof window === "undefined") return null;
    try {
      const s = sessionStorage.getItem("folio:guide");
      return s ? (JSON.parse(s) as TeamGuide) : null;
    } catch {
      return null;
    }
  });
  const [teamGen, setTeamGen] = useState(false);
  const [teamErr, setTeamErr] = useState<string | null>(null);
  const wrapper = refined ?? parsedWrapper;
  const kind: Kind = wrapper?.kind ?? "operational";
  const displayWrapper = useMemo<Wrapper | null>(() => {
    if (!reference || !wrapper) return wrapper;
    const real = wrapper.report.dataset.clinicName;
    let cloned = structuredClone(wrapper.report) as AnyReport;
    cloned.dataset = { ...cloned.dataset, clinicName: alias };
    cloned = scrubName(cloned, real, alias);
    const regions = maskRegion
      .split(/[,，]+/)
      .map((s) => s.trim())
      .filter((s) => s.length >= 2);
    for (const r of regions) cloned = scrubName(cloned, r, "○○");
    cloned = scrubMoney(cloned);
    return { kind: wrapper.kind, report: cloned };
  }, [reference, alias, maskRegion, wrapper]);
  const opReport =
    kind === "operational"
      ? (displayWrapper?.report as ClinicReport | undefined)
      : undefined;
  const mktReport =
    kind === "marketing"
      ? (displayWrapper?.report as MarketingReport | undefined)
      : undefined;
  const agencyReport =
    kind === "agency"
      ? (displayWrapper?.report as AgencyReport | undefined)
      : undefined;
  const bookingReport =
    kind === "booking"
      ? (displayWrapper?.report as BookingReport | undefined)
      : undefined;
  const opMonths = useMemo(() => opReport?.dataset.months ?? [], [opReport]);
  const [fromIdx, setFromIdx] = useState(0);
  const [toIdx, setToIdx] = useState(-1);
  const [on, setOn] = useState<Record<string, boolean>>({});
  const effTo = toIdx < 0 ? Math.max(0, opMonths.length - 1) : toIdx;
  const diagMetrics = useMemo(() => {
    if (!opReport?.dataset) return null;
    const months = opReport.dataset.months;
    const last = Math.max(0, months.length - 1);
    const hiRaw = toIdx < 0 ? last : toIdx;
    const lo = Math.min(fromIdx, hiRaw);
    const hi = Math.max(fromIdx, hiRaw);
    const slice = months.slice(lo, hi + 1);
    if (slice.length === 0) return opReport.metrics;
    return computeMetrics({
      ...opReport.dataset,
      months: slice,
      range: { from: slice[0].month, to: slice[slice.length - 1].month },
    });
  }, [opReport, fromIdx, toIdx]);
  const diagControl = useMemo(
    () => (
      <div className="flex items-center gap-1.5 text-[12px] text-[var(--color-text-muted)]">
        <span>기간</span>
        <select
          value={fromIdx}
          onChange={(e) => setFromIdx(Number(e.target.value))}
          className="rounded-[var(--radius-sm)] border border-[var(--color-border-strong)] px-2 py-1"
        >
          {opMonths.map((m, i) => (
            <option key={m.month} value={i}>
              {monthOpt(m.month)}
            </option>
          ))}
        </select>
        <span>~</span>
        <select
          value={effTo}
          onChange={(e) => setToIdx(Number(e.target.value))}
          className="rounded-[var(--radius-sm)] border border-[var(--color-border-strong)] px-2 py-1"
        >
          {opMonths.map((m, i) => (
            <option key={m.month} value={i}>
              {monthOpt(m.month)}
            </option>
          ))}
        </select>
      </div>
    ),
    [fromIdx, effTo, opMonths],
  );
  const validation = useMemo(() => {
    if (kind !== "operational" || !opReport) return null;
    return computeValidation(
      opReport.dataset,
      opReport.metrics,
      opReport.complianceWarnings ?? [],
      opReport.narrativeSource,
    );
  }, [kind, opReport]);
  const agencyValidation = useMemo(() => {
    if (kind !== "agency" || !agencyReport) return null;
    return computeAgencyValidation(agencyReport);
  }, [kind, agencyReport]);
  if (raw === "loading") return null;
  if (!wrapper) {
    return (
      <main className="mx-auto max-w-md px-6 py-24 text-center">
        <p className="text-[15px] text-[var(--color-text-muted)]">
          표시할 리포트가 없습니다.
        </p>
        <a
          href="#"
          className="mt-4 inline-block rounded-[var(--radius-sm)] bg-[var(--color-primary)] px-5 py-2.5 text-[14px] font-semibold text-white"
        >
          데이터 업로드로 이동
        </a>
      </main>
    );
  }
  const report = wrapper.report;
  const hasExtra = (opReport?.extraTables?.length ?? 0) > 0;
  const keys: readonly string[] =
    kind === "marketing"
      ? MKT_KEYS
      : kind === "agency"
        ? AGENCY_KEYS
        : kind === "booking"
          ? BOOKING_KEYS
          : OP_KEYS.filter((k) => k !== "extra" || hasExtra);
  const supportsEdit = kind !== "booking";
  const supportsRefine = kind !== "agency" && kind !== "booking";
  const isOn = (k: string) => on[k] !== false;
  const toggle = (k: string) => setOn((s) => ({ ...s, [k]: !isOn(k) }));
  const confirmCompliance = (): boolean => {
    const el = document.querySelector(".report-page");
    const text = (el as HTMLElement | null)?.innerText ?? el?.textContent ?? "";
    const hits = scanExportText(text);
    if (hits.length === 0) return true;
    return window.confirm(
      `본문에 의료광고법 주의 표현이 있습니다: ${hits.join(", ")}\n` +
        `(플레이스 순위 '1위' 등은 제외했습니다. 후기·원본 보존 콘텐츠일 수 있습니다.)\n그대로 진행할까요?`,
    );
  };
  const exportHtml = () => {
    if (!confirmCompliance()) return;
    let css = "";
    for (const sheet of Array.from(document.styleSheets)) {
      try {
        for (const rule of Array.from(sheet.cssRules)) {
          if (!rule.cssText.startsWith("@import")) css += rule.cssText + "\n";
        }
      } catch {}
    }
    const el = document.querySelector(".report-page");
    const inner = el ? el.innerHTML : "";
    const exportName =
      displayWrapper?.report.dataset.clinicName ?? report.dataset.clinicName;
    const title = `${exportName} ${kind === "marketing" ? "마케팅 성과" : kind === "agency" ? "실행업무 현황" : kind === "booking" ? "네이버 예약 성과" : "마케팅 전략"} 리포트${reference ? " (레퍼런스)" : clientSend ? " (거래처용)" : ""}`;
    const font = "";
    const toss = kind === "agency" || kind === "booking";
    const pageBg = toss ? "#f2f4f6" : "#f5f4f2";
    const embed =
      !reference && !clientSend
        ? `<script id="__folio_data__" type="application/json">${JSON.stringify(kind === "agency" ? scrubVendor(wrapper) : wrapper).replace(/</g, "\\u003c")}</script>`
        : "";
    const coverHeroCss = "";
    const html = `<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; img-src data:; font-src data:"><meta name="viewport" content="width=device-width,initial-scale=1">${font}<title>${title.replaceAll("<", "&lt;")}</title><style>${css}
${coverHeroCss}
html,body{background:${pageBg};font-family:'Pretendard',system-ui,sans-serif;margin:0;}
.standalone-wrap{max-width:860px;margin:24px auto;background:#fff;padding:48px;box-shadow:0 4px 16px rgba(0,0,0,.07);}

.standalone-wrap.report-toss{max-width:1140px;}

@media (max-width:640px){.standalone-wrap{padding:16px;margin:0;}}

.no-print{display:none!important;}
[contenteditable]{outline:none!important;}
@media print{.standalone-wrap{box-shadow:none;margin:0;max-width:none;padding:0;}}
</style></head><body><div class="standalone-wrap report-page${toss ? " report-toss" : ""}">${inner}</div>${embed}</body></html>`;
    const blob = new Blob([html], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `리포트_${exportName}_${report.dataset.range.to}${reference ? "_레퍼런스" : clientSend ? "_거래처용" : ""}.html`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };
  const refine = async () => {
    const text = instruction.trim();
    if (!text || refining) return;
    setRefining(true);
    setRefineErr(null);
    try {
      const res = await simulate("refine", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind,
          clinicName: report.dataset.clinicName,
          dataset: report.dataset,
          instruction: text,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setRefineErr(data?.error ?? "수정에 실패했습니다.");
        setRefining(false);
        return;
      }
      const next = { kind: data.kind, report: data.report } as Wrapper;
      if (next.kind === "operational" && "extraTables" in report) {
        const ex = (report as ClinicReport).extraTables;
        if (ex?.length) (next.report as ClinicReport).extraTables = ex;
      }
      setRefined(next);
      saveReportData(next);
      setInstruction("");
    } catch {
      setRefineErr("네트워크 오류가 발생했습니다.");
    }
    setRefining(false);
  };
  const onEdit = (path: string, value: string) => {
    let nextReport: AnyReport;
    if (path.startsWith("@@")) {
      const key = path.slice(2);
      const cur =
        (
          report as {
            manualEdits?: Record<string, string>;
          }
        ).manualEdits ?? {};
      nextReport = {
        ...report,
        manualEdits: { ...cur, [key]: value },
      } as AnyReport;
    } else if ("narrative" in report) {
      nextReport = {
        ...report,
        narrative: deepSet(report.narrative, path, value),
      } as AnyReport;
    } else {
      return;
    }
    const next = { kind: wrapper.kind, report: nextReport } as Wrapper;
    setRefined(next);
    saveReportData(next);
  };
  const baseOp = kind === "operational" ? (report as ClinicReport) : null;
  const plan = baseOp?.narrative.monthlyActionPlan;
  const baseAgency = kind === "agency" ? (report as AgencyReport) : null;
  const agencyTeamTarget = baseAgency
    ? nextMonth(
        baseAgency.dataset.range.to || baseAgency.metrics.currentMonth || "",
      )
    : null;
  const canTeamGuide =
    (!!plan && Array.isArray(plan.blogTopics)) ||
    (!!baseAgency &&
      (!!baseAgency.contractCheck?.hasContract ||
        (baseAgency.executionItems?.length ?? 0) > 0 ||
        !!baseAgency.booking));
  const guideTarget = plan ? plan.targetMonth : agencyTeamTarget;
  const validGuide =
    teamGuide &&
    guideTarget &&
    teamGuide.targetMonth === guideTarget &&
    teamGuide.clinicName === report.dataset.clinicName
      ? teamGuide
      : null;
  const selectedTeams = TEAM_KEYS.filter((k) => teamSel[k]);
  const genTeamGuide = async () => {
    if (teamGen) return;
    if (selectedTeams.length === 0) {
      setTeamErr("팀을 한 개 이상 선택해주세요.");
      return;
    }
    if (baseAgency) {
      const guide = buildAgencyTeamGuide(baseAgency, selectedTeams);
      setTeamGuide(guide);
      try {
        sessionStorage.setItem("folio:guide", JSON.stringify(guide));
      } catch {}
      setTeamErr(null);
      return;
    }
    if (!baseOp || !plan) return;
    setTeamGen(true);
    setTeamErr(null);
    try {
      const res = await simulate("team-guide", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clinicName: report.dataset.clinicName,
          teams: selectedTeams,
          plan,
          direction: baseOp.narrative.direction,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setTeamErr(data?.error ?? "가이드 생성에 실패했습니다.");
        setTeamGen(false);
        return;
      }
      setTeamGuide(data.guide as TeamGuide);
      try {
        sessionStorage.setItem("folio:guide", JSON.stringify(data.guide));
      } catch {}
    } catch {
      setTeamErr("네트워크 오류가 발생했습니다.");
    }
    setTeamGen(false);
  };
  const narrativeSource =
    "narrativeSource" in report ? report.narrativeSource : undefined;
  const complianceWarnings =
    "complianceWarnings" in report ? report.complianceWarnings : [];
  const hasWarnings =
    narrativeSource === "fallback" ||
    report.warnings.length > 0 ||
    complianceWarnings.length > 0;
  const verifyDate = new Date().toISOString().slice(0, 10);
  const footerComplianceClean =
    kind === "operational"
      ? !(opReport?.complianceWarnings ?? []).some((w) =>
          w.startsWith("의료광고법 주의"),
        )
      : kind === "agency"
        ? agencyValidation?.checks.find(
            (c) => c.id === "compliance_user_content",
          )?.status !== "warn"
        : false;
  return (
    <div>
      <div className="no-print sticky top-0 z-10 border-b border-[var(--color-border)] bg-[var(--color-surface)]/95 backdrop-blur">
        <div className="mx-auto flex max-w-[900px] flex-wrap items-center justify-between gap-3 px-4 py-3">
          <a
            href="#"
            className="text-[13px] font-semibold text-[var(--color-text-muted)] hover:text-[var(--color-primary)]"
          >
            ← 새 분석
          </a>
          {view === "report" ? (
            <>
              <div className="flex flex-wrap items-center gap-2">
                {keys.map((k) => (
                  <button
                    key={k}
                    onClick={() => toggle(k)}
                    aria-pressed={isOn(k)}
                    className={`rounded-full border px-3 py-1 text-[12px] font-semibold transition ${isOn(k) ? "border-[var(--color-primary)] bg-[var(--color-primary)] text-white" : "border-[var(--color-border-strong)] bg-white text-[var(--color-text-muted)]"}`}
                  >
                    {LABELS[k]}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-2">
                {supportsEdit && !reference && (
                  <button
                    onClick={() => setEditing((v) => !v)}
                    aria-pressed={editing}
                    className={`rounded-[var(--radius-sm)] border px-4 py-2 text-[13px] font-bold transition ${editing ? "border-[var(--signal-positive)] bg-[var(--signal-positive)] text-white" : "border-[var(--color-border-strong)] bg-white text-[var(--color-text)]"}`}
                  >
                    {editing ? "편집 완료" : "직접 편집"}
                  </button>
                )}
                {kind === "agency" && (
                  <button
                    onClick={() =>
                      setClientSend((v) => {
                        const nv = !v;
                        if (nv) {
                          setReference(false);
                          setEditing(false);
                        }
                        return nv;
                      })
                    }
                    aria-pressed={clientSend}
                    title="원장님(거래처)에게 보낼 때: 외주사명·작가명·외주 비용·내부 비고를 가립니다. 거래처명·키워드·순위·매출은 그대로 노출."
                    className={`rounded-[var(--radius-sm)] border px-4 py-2 text-[13px] font-bold transition ${clientSend ? "border-[var(--signal-positive)] bg-[var(--signal-positive)] text-white" : "border-[var(--color-border-strong)] bg-white text-[var(--color-text)]"}`}
                  >
                    {clientSend ? "📤 거래처 발송용 ON" : "거래처 발송용"}
                  </button>
                )}
                <button
                  onClick={() =>
                    setReference((v) => {
                      const nv = !v;
                      if (nv) {
                        setClientSend(false);
                        setEditing(false);
                      }
                      return nv;
                    })
                  }
                  aria-pressed={reference}
                  title="거래처명·금액·담당자·지역 키워드를 가려 다른 거래처에 레퍼런스로 보낼 수 있게 합니다"
                  className={`rounded-[var(--radius-sm)] border px-4 py-2 text-[13px] font-bold transition ${reference ? "border-[var(--color-secondary)] bg-[var(--color-secondary)] text-white" : "border-[var(--color-border-strong)] bg-white text-[var(--color-text)]"}`}
                >
                  {reference ? "🔒 레퍼런스 ON" : "레퍼런스용"}
                </button>
                {(kind === "operational" || kind === "agency") &&
                  canTeamGuide &&
                  !reference && (
                    <button
                      onClick={() => setView("team")}
                      title="이번 기간 계획을 마케팅·블로그·디자인·웹퍼블리셔·영상팀 업무로 분배합니다"
                      className="rounded-[var(--radius-sm)] border border-[var(--signal-positive)] bg-white px-4 py-2 text-[13px] font-bold text-[var(--signal-positive)] transition hover:bg-[var(--signal-positive-bg)]"
                    >
                      📋 팀별 실행 가이드
                    </button>
                  )}
                <button
                  onClick={exportHtml}
                  className="rounded-[var(--radius-sm)] border border-[var(--color-primary)] px-4 py-2 text-[13px] font-bold text-[var(--color-primary)] hover:bg-[var(--color-surface-alt)]"
                >
                  HTML로 저장
                </button>
                <button
                  onClick={() => window.print()}
                  className="rounded-[var(--radius-sm)] bg-[var(--color-primary)] px-4 py-2 text-[13px] font-bold text-white hover:bg-[var(--color-primary-hover)]"
                >
                  PDF / 인쇄
                </button>
              </div>
            </>
          ) : (
            <>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setView("report")}
                  className="rounded-[var(--radius-sm)] border border-[var(--color-border-strong)] bg-white px-4 py-2 text-[13px] font-bold text-[var(--color-text)] transition hover:bg-[var(--color-surface-alt)]"
                >
                  ◀ 전략 리포트
                </button>
                <span className="text-[13px] font-black text-[var(--signal-positive)]">
                  📋 팀별 실행 가이드
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={exportHtml}
                  className="rounded-[var(--radius-sm)] border border-[var(--color-primary)] px-4 py-2 text-[13px] font-bold text-[var(--color-primary)] hover:bg-[var(--color-surface-alt)]"
                >
                  HTML로 저장
                </button>
                <button
                  onClick={() => window.print()}
                  className="rounded-[var(--radius-sm)] bg-[var(--color-primary)] px-4 py-2 text-[13px] font-bold text-white hover:bg-[var(--color-primary-hover)]"
                >
                  PDF / 인쇄
                </button>
              </div>
            </>
          )}
        </div>

        {view === "report" && validation && (
          <ValidationBadge result={validation} />
        )}
        {view === "report" && agencyValidation && (
          <ValidationBadge result={agencyValidation} />
        )}
        {view === "report" &&
          (hasWarnings || (kind === "agency" && agencyReport?.profile)) && (
            <div className="mx-auto max-w-[900px] px-4 pb-3">
              {narrativeSource === "fallback" && (
                <p className="text-[11px] text-[var(--color-warning)]">
                  ※ 템플릿 기반 서술로 생성되었습니다 (AI 미사용).
                </p>
              )}
              {complianceWarnings.map((w, i) => (
                <p
                  key={`c${i}`}
                  className="text-[11px] text-[var(--color-danger)]"
                >
                  ⚠ {w}
                </p>
              ))}
              {report.warnings.map((w, i) => (
                <p
                  key={`w${i}`}
                  className="text-[11px] text-[var(--color-text-faint)]"
                >
                  · {w}
                </p>
              ))}
              {kind === "agency" && agencyReport?.profile && (
                <p className="mt-1 text-[11px] text-[var(--color-text-faint)]">
                  · 거래처 프로파일: 별칭 {agencyReport.profile.aliases.length}
                  개
                  {` · 플레이스 목표 ${agencyReport.profile.placeTargetRank}위`}
                  {agencyReport.validationLog
                    ? ` · 검증 ${agencyReport.validationLog.overall}(경고 ${agencyReport.validationLog.warnCount}, 오류 ${agencyReport.validationLog.failCount})`
                    : ""}
                </p>
              )}
            </div>
          )}
        {view === "report" && reference && (
          <div className="mx-auto max-w-[900px] border-t border-[var(--color-border)] px-4 py-2.5">
            <div className="flex flex-wrap items-center gap-2 text-[12px]">
              <span className="font-bold text-[var(--color-secondary)]">
                🔒 레퍼런스용
              </span>
              <span className="text-[var(--color-text-muted)]">
                거래처명·금액·담당자 자동 가림. 표시 가명:
              </span>
              <input
                value={alias}
                onChange={(e) => setAlias(e.target.value)}
                className="w-28 rounded-[var(--radius-sm)] border border-[var(--color-border-strong)] px-2 py-1 text-[13px] outline-none focus:border-[var(--color-primary)]"
              />
              <span className="text-[var(--color-text-muted)]">
                가릴 지역명:
              </span>
              <input
                value={maskRegion}
                onChange={(e) => setMaskRegion(e.target.value)}
                placeholder="예: 별뜰동, 여울동"
                className="w-32 rounded-[var(--radius-sm)] border border-[var(--color-border-strong)] px-2 py-1 text-[13px] outline-none focus:border-[var(--color-primary)]"
              />
              <span className="text-[var(--color-text-muted)]">내용 블러:</span>
              <input
                type="number"
                min={0}
                max={40}
                value={blur}
                onChange={(e) =>
                  setBlur(
                    Math.max(0, Math.min(40, Number(e.target.value) || 0)),
                  )
                }
                className="w-16 rounded-[var(--radius-sm)] border border-[var(--color-border-strong)] px-2 py-1 text-[13px] outline-none focus:border-[var(--color-primary)]"
              />
              <span className="text-[11px] text-[var(--color-text-muted)]">
                px
              </span>
            </div>
            <p className="mt-1 text-[10px] text-[var(--color-text-faint)]">
              블러를 쓰면 <b>PDF/인쇄로 저장</b>하세요 — PDF엔 블러가 고정돼
              안전합니다. HTML 저장은 블러가 시각효과라 원본 텍스트가 파일에
              남습니다(이름·금액은 가려져도 그 외 본문은 노출). 안전한 공유 ={" "}
              <b>PDF</b>.
            </p>
          </div>
        )}
        {view === "report" && clientSend && (
          <div className="mx-auto max-w-[900px] border-t border-[var(--color-border)] px-4 py-2 text-[12px]">
            <span className="font-bold text-[var(--signal-positive)]">
              📤 거래처 발송용
            </span>{" "}
            <span className="text-[var(--color-text-muted)]">
              외주사명·작가명·외주 비용·내부 비고를 가렸습니다.
              거래처명·키워드·순위·매출은 그대로 노출. 외부 발송은 PDF/인쇄
              권장.
            </span>
          </div>
        )}

        {view === "report" && supportsRefine && !reference && (
          <div className="mx-auto max-w-[900px] border-t border-[var(--color-border)] px-4 py-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <input
                value={instruction}
                onChange={(e) => setInstruction(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") refine();
                }}
                placeholder="프롬프트로 수정 (예: 톤을 더 부드럽게 / 임플란트 강조 강화 / 이벤트 아이디어 추가) — 수치·차트는 그대로 유지"
                className="min-w-[260px] flex-1 rounded-[var(--radius-sm)] border border-[var(--color-border-strong)] px-3 py-2 text-[13px] outline-none focus:border-[var(--color-primary)]"
              />
              <button
                onClick={refine}
                disabled={refining || !instruction.trim()}
                className="rounded-[var(--radius-sm)] bg-[var(--color-primary)] px-4 py-2 text-[13px] font-bold text-white transition hover:bg-[var(--color-primary-hover)] disabled:opacity-50"
              >
                {refining ? "수정 중…" : "프롬프트로 수정"}
              </button>
            </div>
            {refineErr && (
              <p className="mt-1 text-[12px] font-semibold text-[var(--color-danger)]">
                {refineErr}
              </p>
            )}
            <p className="mt-1 text-[10px] text-[var(--color-text-faint)]">
              데이터 수치·차트·표는 그대로 유지되고, 서술(요약·인사이트·제안)만
              요청에 맞게 다시 작성됩니다.
            </p>
          </div>
        )}

        {view === "team" && (
          <div className="mx-auto max-w-[900px] border-t border-[var(--color-border)] px-4 py-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[12px] font-bold text-[var(--color-text-muted)]">
                팀 선택:
              </span>
              {TEAM_KEYS.map((k) => (
                <button
                  key={k}
                  onClick={() => setTeamSel((s) => ({ ...s, [k]: !s[k] }))}
                  aria-pressed={teamSel[k]}
                  className="rounded-full border px-3 py-1 text-[12px] font-semibold transition"
                  style={
                    teamSel[k]
                      ? {
                          borderColor: TEAM_META[k].accent,
                          background: TEAM_META[k].accent,
                          color: "#fff",
                        }
                      : {
                          borderColor: "var(--color-border-strong)",
                          background: "#fff",
                          color: "var(--color-text-muted)",
                        }
                  }
                >
                  {TEAM_META[k].emoji} {TEAM_META[k].label}
                </button>
              ))}
              <button
                onClick={genTeamGuide}
                disabled={teamGen || selectedTeams.length === 0}
                className="ml-auto rounded-[var(--radius-sm)] bg-[var(--signal-positive)] px-4 py-2 text-[13px] font-bold text-white transition hover:opacity-90 disabled:opacity-50"
              >
                {teamGen
                  ? "생성 중…"
                  : validGuide
                    ? "다시 생성"
                    : "가이드 생성"}
              </button>
            </div>
            {teamErr && (
              <p className="mt-1 text-[12px] font-semibold text-[var(--color-danger)]">
                {teamErr}
              </p>
            )}
            <p className="mt-1 text-[10px] text-[var(--color-text-faint)]">
              {kind === "agency"
                ? "계약·실행·예약 데이터를 선택한 팀의 다음 기간 업무로 분배합니다 (결정론 — 즉시 생성)."
                : "이번 달 플랜(블로그·릴스·이벤트)을 선택한 팀 업무로 분배합니다. 플랜을 편집한 뒤 다시 생성하면 편집 내용이 반영됩니다."}
            </p>
          </div>
        )}
      </div>

      {refining && (
        <div className="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/30">
          <div className="rounded-[var(--radius-md)] bg-white px-8 py-6 text-center shadow-[var(--shadow-lg)]">
            <div className="mx-auto mb-3 h-8 w-8 animate-spin rounded-full border-4 border-[var(--color-surface-alt)] border-t-[var(--color-primary)]" />
            <p className="text-[14px] font-semibold text-[var(--color-text)]">
              요청에 맞춰 서술을 다시 작성하는 중…
            </p>
            <p className="mt-1 text-[12px] text-[var(--color-text-faint)]">
              수치는 그대로, 서술만 갱신 (최대 2분)
            </p>
          </div>
        </div>
      )}

      {teamGen && (
        <div className="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/30">
          <div className="rounded-[var(--radius-md)] bg-white px-8 py-6 text-center shadow-[var(--shadow-lg)]">
            <div className="mx-auto mb-3 h-8 w-8 animate-spin rounded-full border-4 border-[var(--color-surface-alt)] border-t-[var(--signal-positive)]" />
            <p className="text-[14px] font-semibold text-[var(--color-text)]">
              팀별 업무로 분배하는 중…
            </p>
            <p className="mt-1 text-[12px] text-[var(--color-text-faint)]">
              이번 달 플랜을 각 팀 실행안으로 (최대 2분)
            </p>
          </div>
        </div>
      )}

      {editing && (
        <div className="no-print mx-auto my-2 max-w-[860px] rounded-[var(--radius-sm)] bg-[var(--signal-positive-bg)] px-4 py-2 text-[12px] text-[var(--signal-positive)]">
          ✎ 편집 모드 — <b>점선이 표시된 텍스트</b>(표지
          문구·설명문·주석·방향성·맨 아래 수기 메모)를 클릭해 직접 수정하세요.
          숫자·표·차트·글 제목은 원본 데이터라 잠겨 있습니다. 수정은 자동
          저장됩니다.
        </div>
      )}
      <main
        className={`report-page mx-auto my-6 bg-[var(--color-surface)] px-4 py-8 sm:px-12 sm:py-12 shadow-[var(--shadow-lg)]${kind === "agency" || kind === "booking" ? " report-toss max-w-[1140px]" : " max-w-[860px]"}`}
      >
        {view === "team" ? (
          validGuide ? (
            <TeamGuideView guide={validGuide} />
          ) : (
            <div className="py-20 text-center">
              <p className="text-[16px] font-bold text-[var(--color-text)]">
                팀별 실행 가이드를 만들어 보세요
              </p>
              <p className="mx-auto mt-2 max-w-md text-[13px] leading-relaxed text-[var(--color-text-muted)]">
                위에서 팀(마케팅·블로그·디자인·웹퍼블리셔·영상)을 선택하고{" "}
                <b>‘가이드 생성’</b>을 누르면, 이번 기간 계획을 각 팀이 바로
                착수할 수 있는 업무로 분배합니다.
              </p>
            </div>
          )
        ) : (
          <>
            {reference && (
              <div className="mb-7 rounded-[var(--radius-md)] border-2 border-dashed border-[var(--color-secondary)] bg-[var(--color-surface-alt)] px-5 py-3.5 text-center">
                <p className="text-[14px] font-black text-[var(--color-secondary)]">
                  레퍼런스용 샘플 리포트
                </p>
                <p className="mt-1 text-[12px] leading-relaxed text-[var(--color-text-muted)]">
                  거래처명은 가명이며, 표시된 수치는 <b>무작위 예시</b>로 실제
                  데이터가 아닙니다. 리포트 형식·구성 참고용입니다.
                </p>
              </div>
            )}
            <div
              style={
                reference && blur > 0
                  ? { filter: `blur(${blur}px)` }
                  : undefined
              }
            >
              <MaskContext.Provider
                value={{ mask: reference, client: clientSend, alias }}
              >
                <EditContext.Provider value={{ editing, onEdit }}>
                  {kind === "booking" && bookingReport ? (
                    <BookingSections report={bookingReport} />
                  ) : kind === "agency" && agencyReport ? (
                    <>
                      <SectionAgencyCover report={agencyReport} />

                      {isOn("execution") && (
                        <SectionAgencyExecution report={agencyReport} />
                      )}
                      {isOn("mktdir") && (
                        <SectionAgencyDirection report={agencyReport} />
                      )}
                      <ManualNote note={agencyReport.manualEdits?.["note"]} />
                    </>
                  ) : kind === "marketing" && mktReport ? (
                    <>
                      <SectionMarketingCover report={mktReport} />
                      {isOn("kpi") && (
                        <SectionMarketingKpi report={mktReport} />
                      )}
                      {isOn("channel") && (
                        <SectionMarketingChannel report={mktReport} />
                      )}
                      {isOn("keyword") && (
                        <SectionMarketingKeyword report={mktReport} />
                      )}
                      {isOn("actions") && (
                        <SectionMarketingActions report={mktReport} />
                      )}
                      {isOn("appendix") && (
                        <SectionMarketingAppendix report={mktReport} />
                      )}
                    </>
                  ) : opReport && diagMetrics ? (
                    <>
                      <SectionCover report={opReport} />
                      {isOn("diagnosis") && (
                        <SectionDiagnosis
                          metrics={diagMetrics}
                          control={diagControl}
                        />
                      )}
                      {isOn("findings") && (
                        <SectionFindings report={opReport} />
                      )}

                      {opReport.metrics.ageDist?.length ? (
                        <SectionAgeDist ageDist={opReport.metrics.ageDist} />
                      ) : null}
                      {opReport.metrics.regionDist?.length ? (
                        <SectionRegionDist
                          regionDist={opReport.metrics.regionDist}
                        />
                      ) : null}
                      {opReport.metrics.consultStats ? (
                        <SectionConsultStats
                          stats={opReport.metrics.consultStats}
                        />
                      ) : null}
                      {opReport.metrics.monthlyAccess?.length ? (
                        <SectionMonthlyAccess
                          rows={opReport.metrics.monthlyAccess}
                        />
                      ) : null}
                      {isOn("direction") && (
                        <SectionDirection report={opReport} />
                      )}
                      {isOn("monthlyPlan") && (
                        <SectionMonthlyPlan report={opReport} />
                      )}
                      {isOn("roadmap") && <SectionRoadmap report={opReport} />}
                      {isOn("extra") && opReport.extraTables?.length ? (
                        <SectionExtraAnalysis tables={opReport.extraTables} />
                      ) : null}
                      <SectionDataBasis report={opReport} />
                      {isOn("appendix") && (
                        <SectionAppendix report={opReport} />
                      )}
                      <ManualNote note={opReport.manualEdits?.["note"]} />
                    </>
                  ) : (
                    <p className="text-center text-[var(--color-text-muted)]">
                      리포트를 불러오는 중…
                    </p>
                  )}
                </EditContext.Provider>
              </MaskContext.Provider>

              {!reference &&
                verifyFooterClean(validation ?? agencyValidation) &&
                footerComplianceClean && (
                  <div className="mt-8 border-t border-[var(--color-border-strong)] pt-3 text-[11px] leading-relaxed text-[var(--color-text-muted)]">
                    본 리포트의 수치는 병원·실행 원본 자료에서 자동(결정론)으로
                    산출됐으며, 데이터 정합성 점검과 의료광고법 표현 점검을
                    통과했습니다.
                    <span className="mt-1 block text-[10px] text-[var(--color-text-faint)]">
                      검증 {verifyDate} · 루네앤리프
                    </span>
                  </div>
                )}
            </div>
          </>
        )}
      </main>
    </div>
  );
}
