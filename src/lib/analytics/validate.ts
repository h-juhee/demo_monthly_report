import type { ClinicDataset, MonthData } from "@/types/dataset";
import type { ComputedMetrics } from "@/types/report";
export type CheckStatus = "pass" | "warn" | "fail" | "skip";
export interface ValidationCheck {
  id: string;
  label: string;
  status: CheckStatus;
  detail: string;
  evidence?: string;
}
export interface ValidationResult {
  overall: CheckStatus;
  checks: ValidationCheck[];
  passCount: number;
  warnCount: number;
  failCount: number;
}
function worstStatus(checks: ValidationCheck[]): CheckStatus {
  if (checks.some((c) => c.status === "fail")) return "fail";
  if (checks.some((c) => c.status === "warn")) return "warn";
  return "pass";
}
function checkReferralSum(months: MonthData[]): ValidationCheck {
  const mismatches: string[] = [];
  for (const m of months) {
    if (!m.hasReferral) continue;
    const chNew = m.channels.reduce((s, c) => s + c.newPatients, 0);
    if (chNew !== m.totalNew) {
      mismatches.push(
        `${m.month}: 합계행 ${m.totalNew}명 ≠ 채널합 ${chNew}명 (차이 ${m.totalNew - chNew})`,
      );
    }
  }
  return {
    id: "referral_sum",
    label: "신환수 합계 일치",
    status: mismatches.length === 0 ? "pass" : "fail",
    detail:
      mismatches.length === 0
        ? "전 월 내원경로 합계행 = 채널 합산 일치"
        : `${mismatches.length}개월 불일치 — 원본 확인 필요`,
    evidence: mismatches.length ? mismatches.join(" / ") : undefined,
  };
}
function checkRevenueCross(months: MonthData[]): ValidationCheck {
  const diffs: string[] = [];
  const checked: string[] = [];
  for (const m of months) {
    if (!m.hasReferral || !m.hasTreatment) continue;
    const refRev = m.totalRevenue;
    const treatRev = m.treatments.reduce((s, t) => s + t.amount, 0);
    if (refRev === 0 || treatRev === 0) continue;
    const diff = Math.abs(refRev - treatRev) / refRev;
    checked.push(m.month);
    if (diff > 0.05) {
      diffs.push(
        `${m.month}: 내원경로 ${refRev.toLocaleString()}원 ↔ 진료항목 ${treatRev.toLocaleString()}원 (${(diff * 100).toFixed(1)}% 차이)`,
      );
    }
  }
  if (checked.length === 0) {
    return {
      id: "revenue_cross",
      label: "매출 교차검증",
      status: "skip",
      detail: "비교 가능한 월 없음 (두 파일 모두 있는 달 필요)",
    };
  }
  return {
    id: "revenue_cross",
    label: "매출 교차검증",
    status: diffs.length === 0 ? "pass" : diffs.length <= 1 ? "warn" : "fail",
    detail:
      diffs.length === 0
        ? `${checked.length}개월 내원경로↔진료항목 매출 5% 이내 일치`
        : `${diffs.length}개월 5% 초과 차이 — 집계 기준 상이 가능성`,
    evidence: diffs.length ? diffs.join(" / ") : undefined,
  };
}
function checkTreatmentSum(months: MonthData[]): ValidationCheck {
  const issues: string[] = [];
  for (const m of months) {
    if (!m.hasTreatment || m.treatments.length === 0) continue;
    const ratioSum = m.treatments.reduce((s, t) => s + t.amountRatio, 0);
    if (ratioSum > 0 && (ratioSum < 0.92 || ratioSum > 1.08)) {
      issues.push(
        `${m.month}: 금액비율 합 ${(ratioSum * 100).toFixed(1)}% (기대 ~100%)`,
      );
    }
  }
  if (!months.some((m) => m.hasTreatment)) {
    return {
      id: "treatment_sum",
      label: "진료항목 비율 합계",
      status: "skip",
      detail: "진료항목 파일 없음",
    };
  }
  return {
    id: "treatment_sum",
    label: "진료항목 비율 합계",
    status: issues.length === 0 ? "pass" : "warn",
    detail:
      issues.length === 0
        ? "전 월 진료항목 금액비율 합 정상"
        : `${issues.length}개월 비율 합계 이상`,
    evidence: issues.length ? issues.join(" / ") : undefined,
  };
}
function checkMonthContinuity(dataset: ClinicDataset): ValidationCheck {
  const { from, to } = dataset.range;
  if (!from || !to)
    return {
      id: "continuity",
      label: "월별 연속성",
      status: "skip",
      detail: "기간 정보 없음",
    };
  const [fy, fm] = from.split("-").map(Number);
  const [ty, tm] = to.split("-").map(Number);
  const expected = (ty - fy) * 12 + (tm - fm) + 1;
  const actual = dataset.months.length;
  if (expected <= 1)
    return {
      id: "continuity",
      label: "월별 연속성",
      status: "skip",
      detail: "단일기간 집계",
    };
  const gap = expected - actual;
  return {
    id: "continuity",
    label: "월별 연속성",
    status: gap === 0 ? "pass" : gap <= 1 ? "warn" : "fail",
    detail:
      gap === 0
        ? `${actual}개월 연속 데이터 완전`
        : `${expected}개월 중 ${actual}개월만 있음 (${gap}개월 공백)`,
    evidence:
      gap > 0
        ? `기간 ${from}~${to}, 실제 월: ${dataset.months.map((m) => m.month).join(", ")}`
        : undefined,
  };
}
function checkUnknownChannels(months: MonthData[]): ValidationCheck {
  const allUnknown = new Set<string>();
  let unknownNew = 0;
  let totalNew = 0;
  for (const mo of months) {
    for (const c of mo.channels) {
      totalNew += c.newPatients;
      if (mo.unknownChannelLabels.includes(c.rawLabel)) {
        allUnknown.add(c.rawLabel);
        unknownNew += c.newPatients;
      }
    }
  }
  if (totalNew === 0)
    return {
      id: "unknown_channels",
      label: "채널 분류율",
      status: "skip",
      detail: "채널 데이터 없음",
    };
  const unknownPct = unknownNew / totalNew;
  return {
    id: "unknown_channels",
    label: "채널 분류율",
    status: unknownPct === 0 ? "pass" : unknownPct < 0.1 ? "warn" : "fail",
    detail:
      unknownPct === 0
        ? "전 채널 정상 분류 (기타 포함)"
        : `미분류 채널 신환 ${(unknownPct * 100).toFixed(1)}% — 채널 분류 보강 권장`,
    evidence: allUnknown.size
      ? `미분류: ${Array.from(allUnknown).slice(0, 5).join(", ")}`
      : undefined,
  };
}
function checkReturningData(
  months: MonthData[],
  dataset: ClinicDataset,
): ValidationCheck {
  const hasReturning =
    (dataset.periodReturning ?? 0) > 0 ||
    months.some((m) => m.totalReturning > 0);
  if (!months.some((m) => m.hasReferral)) {
    return {
      id: "returning_data",
      label: "구환 데이터",
      status: "skip",
      detail: "내원경로 파일 없음",
    };
  }
  if (!hasReturning) {
    return {
      id: "returning_data",
      label: "구환 데이터",
      status: "warn",
      detail: "구환수 전부 0 — 덴트웹 '신규환자' 전용 파일이거나 원본 미입력",
      evidence: "신환/구환 비율 분석 불가, 재방문율 지표 생략됨",
    };
  }
  return {
    id: "returning_data",
    label: "구환 데이터",
    status: "pass",
    detail: "구환 데이터 정상 확인",
  };
}
export function verifyFooterClean(
  result: ValidationResult | null | undefined,
): boolean {
  if (!result) return false;
  const failIds = new Set(
    result.checks.filter((c) => c.status === "fail").map((c) => c.id),
  );
  const integrity = ["referral_sum", "revenue_cross", "data_warnings"];
  return !integrity.some((id) => failIds.has(id));
}
export function computeValidation(
  dataset: ClinicDataset,
  metrics: ComputedMetrics,
  complianceWarnings: string[],
  narrativeSource: "ai" | "fallback" | undefined,
): ValidationResult {
  const months = dataset.months;
  const checks: ValidationCheck[] = [
    checkReferralSum(months),
    checkRevenueCross(months),
    checkTreatmentSum(months),
    checkMonthContinuity(dataset),
    checkUnknownChannels(months),
    checkReturningData(months, dataset),
    {
      id: "compliance",
      label: "의료광고법 준수",
      status: complianceWarnings.length === 0 ? "pass" : "fail",
      detail:
        complianceWarnings.length === 0
          ? "금지 표현 없음"
          : `위반 ${complianceWarnings.length}건 — 수정 필요`,
      evidence: complianceWarnings.length
        ? complianceWarnings.slice(0, 3).join("; ")
        : undefined,
    },
    {
      id: "narrative_quality",
      label: "AI 서술 생성",
      status:
        narrativeSource === "ai"
          ? "pass"
          : narrativeSource === "fallback"
            ? "warn"
            : "skip",
      detail:
        narrativeSource === "ai"
          ? "Claude AI 서술 정상 생성"
          : narrativeSource === "fallback"
            ? "템플릿 기반 서술 (AI 미사용) — 표현 품질 직접 확인 권장"
            : "서술 품질 정보 없음",
    },
  ];
  const active = checks.filter((c) => c.status !== "skip");
  const passCount = active.filter((c) => c.status === "pass").length;
  const warnCount = active.filter((c) => c.status === "warn").length;
  const failCount = active.filter((c) => c.status === "fail").length;
  return {
    overall: worstStatus(active),
    checks,
    passCount,
    warnCount,
    failCount,
  };
}
import type { AgencyReport } from "@/types/agency";
import { scanUserContent } from "@/lib/ai/compliance/scan";
export function computeAgencyValidation(
  report: AgencyReport,
): ValidationResult {
  const checks: ValidationCheck[] = [];
  const cc = report.contractCheck;
  if (cc) {
    const failed = cc.summary.short;
    const unlinked = cc.summary.unlinkedCount;
    const total = cc.summary.comparableCount;
    checks.push({
      id: "contract_exec",
      label: "계약 대비 실행",
      status: failed === 0 ? "pass" : failed <= 2 ? "warn" : "fail",
      detail:
        failed === 0
          ? `전 ${total}개 비교 항목 충족`
          : `미달 ${failed}건 / 미연동 ${unlinked}건`,
      evidence:
        failed > 0
          ? cc.comparable
              .filter((i) => i.status === "short")
              .map((i) => `${i.label} 계약${i.contracted}↔실행${i.executed}`)
              .slice(0, 5)
              .join(", ")
          : undefined,
    });
  } else {
    checks.push({
      id: "contract_exec",
      label: "계약 대비 실행",
      status: "skip",
      detail: "청구 데이터 없음",
    });
  }
  if (cc) {
    const zeros = cc.comparable.filter(
      (i) => i.contracted > 0 && (i.executed ?? 0) === 0,
    );
    if (zeros.length > 0) {
      checks.push({
        id: "silent_drop",
        label: "실행 0 항목 — 원본 2차 확인",
        status: "warn",
        detail: `계약은 있으나 실행 0인 항목 ${zeros.length}건 — 진짜 미실행인지 자료 미수집(양식 변형 등)인지 원본 확인 권장`,
        evidence: zeros
          .map((i) => `${i.label} 계약${i.contracted}`)
          .slice(0, 6)
          .join(", "),
      });
    }
  }
  const hasExecution =
    (report.dataset?.months?.length ?? 0) > 0 ||
    (report.dataset?.blogMonthly?.length ?? 0) > 0;
  checks.push({
    id: "exec_data",
    label: "실행 데이터 연결",
    status: hasExecution ? "pass" : "warn",
    detail: hasExecution
      ? "외주사 실행 데이터 연결됨"
      : "실행 데이터 없음 (청구만 있음)",
  });
  const hasPlace = (report.metrics?.placeTop?.length ?? 0) > 0;
  checks.push({
    id: "place_data",
    label: "플레이스 순위",
    status: hasPlace ? "pass" : "warn",
    detail: hasPlace
      ? `${report.metrics.placeTop.length}개 키워드 순위 연결`
      : "플레이스 순위 데이터 없음",
  });
  const bs = report.blogStatus;
  if (bs && bs.length > 0) {
    const totalPending = bs.reduce(
      (s, m) =>
        s +
        m.categories.reduce(
          (cs, c) => cs + c.pending.reduce((ps, p) => ps + p.count, 0),
          0,
        ),
      0,
    );
    checks.push({
      id: "blog_status",
      label: "블로그 발행 현황",
      status: totalPending === 0 ? "pass" : totalPending <= 3 ? "warn" : "fail",
      detail:
        totalPending === 0 ? "미완료 블로그 없음" : `미완료 ${totalPending}건`,
      evidence:
        totalPending > 0
          ? bs
              .filter((m) => m.categories.some((c) => c.pending.length > 0))
              .map((m) => `${m.month}`)
              .join(", ") + " 미완료 있음"
          : undefined,
    });
  }
  const hasBooking = report.booking != null;
  checks.push({
    id: "booking_data",
    label: "네이버 예약",
    status: hasBooking ? "pass" : "warn",
    detail: hasBooking
      ? "예약 성과 연결됨"
      : "예약 데이터 없음 (네이버 예약 DB 미연결)",
  });
  const warnItems = (report.warnings ?? []).filter((w) =>
    /미매칭|불일치|누락|오류|ENOENT|파싱 실패/.test(w),
  );
  checks.push({
    id: "data_warnings",
    label: "데이터 경고",
    status:
      warnItems.length === 0 ? "pass" : warnItems.length <= 2 ? "warn" : "fail",
    detail:
      warnItems.length === 0
        ? "데이터 경고 없음"
        : `경고 ${warnItems.length}건 확인 필요`,
    evidence: warnItems.length ? warnItems.slice(0, 3).join(" / ") : undefined,
  });
  const userTexts: {
    text: string;
    source: string;
  }[] = [];
  for (const p of report.blogPosts ?? [])
    userTexts.push({ text: p.title, source: `블로그 글제목(${p.month})` });
  for (const v of report.viralPosts ?? [])
    userTexts.push({
      text: v.title,
      source: `${v.channel} 게시 제목(${v.month})`,
    });
  for (const c of report.commentPosts ?? [])
    userTexts.push({ text: c.comment, source: `카페 댓글 내용(${c.month})` });
  for (const m of report.blogStatus ?? [])
    for (const c of m.categories)
      for (const pd of c.pending)
        userTexts.push({
          text: pd.reason,
          source: `블로그 미발행 사유(${m.month})`,
        });
  const contentHits = scanUserContent(userTexts);
  checks.push({
    id: "compliance_user_content",
    label: "원본 콘텐츠 금칙어",
    status: contentHits.length === 0 ? "pass" : "warn",
    detail:
      contentHits.length === 0
        ? "블로그·바이럴 제목에 하드 금칙어 없음"
        : `하드 금칙어 ${contentHits.length}건 — 발송 전 확인(환자교육 제목 등 보존 결정분일 수 있음)`,
    evidence: contentHits.length
      ? contentHits
          .slice(0, 5)
          .map((h) => `'${h.term}' @ ${h.source}`)
          .join(" / ")
      : undefined,
  });
  const active = checks.filter((c) => c.status !== "skip");
  return {
    overall: worstStatus(active),
    checks,
    passCount: active.filter((c) => c.status === "pass").length,
    warnCount: active.filter((c) => c.status === "warn").length,
    failCount: active.filter((c) => c.status === "fail").length,
  };
}
