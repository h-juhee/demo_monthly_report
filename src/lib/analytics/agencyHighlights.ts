import type { AgencyReport } from "@/types/agency";
export interface AgencyHighlights {
  metMet: number;
  metTotal: number;
  metPct: number | null;
  execTotal: number;
  placeKw: number;
  placeTop10: number;
  blogInfo: number;
  blogClin: number;
  blogTotal: number;
  carried: number;
  bookingRequests: number;
  bookingVisited: number;
  placeKeywords: {
    keyword: string;
    rankBest: number | null;
    rankLast: number | null;
  }[];
  summary: string;
  execBars: {
    label: string;
    value: number;
  }[];
  contractBars: {
    name: string;
    prev: number;
    curr: number;
  }[];
  blogMoM: {
    name: string;
    prev: number;
    curr: number;
  }[];
  execMoM: {
    label: string;
    value: number;
  }[];
  momExec: {
    prevLabel: string;
    currLabel: string;
    metrics: {
      label: string;
      dot: string;
      prev: number;
      curr: number;
    }[];
  } | null;
  insights: {
    contract: string;
    blog: string;
    place: string;
  };
  direction: string[];
}
export function computeAgencyHighlights(
  report: AgencyReport,
): AgencyHighlights {
  const cc = report.contractCheck;
  const exec = report.executionItems ?? [];
  const bs = report.blogStatus ?? [];
  const metMet = cc?.summary.met ?? 0;
  const metTotal = cc?.summary.comparableCount ?? 0;
  const metPct = metTotal ? Math.round((metMet / metTotal) * 100) : null;
  const execTotal = exec.reduce((s, it) => s + it.count, 0);
  const kws =
    cc?.place?.keywords ??
    report.metrics.placeTop.map((p) => ({
      keyword: p.keyword,
      rankBest: p.bestRank,
      rankLast: p.lastRank,
    }));
  const placeKw = kws.length;
  const ranks = kws
    .map((k) => k.rankBest)
    .filter((r): r is number => r != null);
  const placeTop10 = ranks.filter((r) => r <= 10).length;
  let blogInfo = 0,
    blogClin = 0,
    carried = 0;
  for (const m of bs)
    for (const c of m.categories) {
      if (c.category === "정보성") blogInfo += c.completed;
      else blogClin += c.completed;
      carried += c.carriedIn.reduce((s, x) => s + x.count, 0);
    }
  const blogTotal = blogInfo + blogClin;
  const bms = report.booking?.dataset.months ?? [];
  const bookingRequests = bms.reduce((s, m) => s + (m.requests ?? 0), 0);
  const bookingVisited = bms.reduce((s, m) => s + (m.visited ?? 0), 0);
  const parts: string[] = [];
  if (metTotal) parts.push(`계약 ${metTotal}종 중 ${metMet}종 충족`);
  if (execTotal) parts.push(`실행 ${execTotal}건`);
  if (blogTotal) parts.push(`블로그 ${blogTotal}건 발행`);
  if (placeKw) parts.push(`플레이스 ${placeKw}개 키워드 상위 노출 진행`);
  if (bookingRequests)
    parts.push(
      `네이버 예약 신청 ${bookingRequests}건(내원 ${bookingVisited}건)`,
    );
  const summary = parts.length
    ? `이번 기간 ${parts.join(" · ")}.`
    : "이번 기간 실행 내역을 정리했습니다.";
  const execBars = exec.map((it) => ({ label: it.label, value: it.count }));
  const contractBars = (cc?.comparable ?? []).map((c) => ({
    name: c.label,
    prev: c.contracted,
    curr: c.executed,
  }));
  const blogMoM = bs.map((m) => ({
    name: `${Number(m.month.split("-")[1])}월`,
    prev: m.categories.find((c) => c.category === "정보성")?.completed ?? 0,
    curr: m.categories.find((c) => c.category === "임상")?.completed ?? 0,
  }));
  const execMoM = (report.metrics.monthlyExecution ?? []).map((m) => ({
    label: `${Number(m.month.split("-")[1])}월`,
    value: m.count,
  }));
  const meByMonth = new Map(
    (report.metrics.monthlyExecution ?? []).map((m) => [m.month, m.count]),
  );
  const blogByMonth = new Map<
    string,
    {
      info: number;
      clin: number;
    }
  >();
  for (const m of bs)
    blogByMonth.set(m.month, {
      info: m.categories.find((c) => c.category === "정보성")?.completed ?? 0,
      clin: m.categories.find((c) => c.category === "임상")?.completed ?? 0,
    });
  const momMonths = [
    ...new Set([...meByMonth.keys(), ...blogByMonth.keys()]),
  ].sort();
  let momExec: AgencyHighlights["momExec"] = null;
  if (momMonths.length >= 2) {
    const pv = momMonths[momMonths.length - 2],
      cv = momMonths[momMonths.length - 1];
    const sm = (iso: string) => `${Number(iso.split("-")[1])}월`;
    const bp = blogByMonth.get(pv) ?? { info: 0, clin: 0 },
      bcur = blogByMonth.get(cv) ?? { info: 0, clin: 0 };
    const mets = [
      {
        label: "실행",
        dot: "var(--color-primary)",
        prev: meByMonth.get(pv) ?? 0,
        curr: meByMonth.get(cv) ?? 0,
      },
      {
        label: "정보성 블로그",
        dot: "var(--signal-positive)",
        prev: bp.info,
        curr: bcur.info,
      },
      {
        label: "임상 블로그",
        dot: "var(--signal-gold)",
        prev: bp.clin,
        curr: bcur.clin,
      },
    ].filter((m) => m.prev || m.curr);
    if (mets.length)
      momExec = { prevLabel: sm(pv), currLabel: sm(cv), metrics: mets };
  }
  const short = cc?.summary.short ?? 0;
  const insights = {
    contract: metTotal
      ? `계약 ${metTotal}종 중 ${metMet}종 충족${short ? `, ${short}종 진행/부족` : ""}${metPct != null ? (metPct === 100 ? ` (전체 충족)` : ` (충족률 ${metPct}%)`) : ""}.`
      : "",
    blog:
      blogTotal || carried
        ? `블로그 ${blogTotal}건 발행(정보성 ${blogInfo}·임상 ${blogClin})${carried ? `, 이월 ${carried}건 해결` : ""}.`
        : "",
    place: placeKw
      ? `${placeKw}개 키워드 노출 진행${placeTop10 ? `, 그 중 ${placeTop10}개 상위권 노출` : ""}.`
      : "",
  };
  const rankDropped = kws.some(
    (k) =>
      k.rankBest != null &&
      k.rankLast != null &&
      (k.rankLast - k.rankBest >= 10 || (k.rankLast > 10 && k.rankBest <= 5)),
  );
  const cancelRate = report.booking?.metrics?.cancelRateCurr ?? 0;
  const direction: string[] = [];
  if (short > 0)
    direction.push(
      `계약 항목 중 미충족분(${short}종)은 잔여 기간 내 보강을 우선 진행합니다.`,
    );
  if (rankDropped)
    direction.push(
      `순위 변동 폭이 큰 키워드의 노출 회복을 우선 과제로 둡니다.`,
    );
  if (metTotal && !short)
    direction.push(`계약 항목을 충족 수준으로 유지·관리합니다.`);
  if (placeTop10 && !rankDropped)
    direction.push(
      `상위 노출 중인 키워드 ${placeTop10}개의 순위를 유지·관리합니다.`,
    );
  else if (placeKw && !rankDropped)
    direction.push(
      `플레이스 노출 키워드 ${placeKw}개의 순위 개선을 진행합니다.`,
    );
  if (bookingRequests && cancelRate > 0.35)
    direction.push(
      `예약 취소 비중이 높아 예약 확인·리마인드 등 취소 관리에 집중합니다.`,
    );
  else if (bookingRequests)
    direction.push(
      `예약 유입경로와 취소 사유를 모니터링하여 내원 전환을 관리합니다.`,
    );
  if (blogTotal)
    direction.push(`정보성·임상 블로그 발행을 계획대로 지속합니다.`);
  if (!direction.length)
    direction.push(`현재 실행 항목을 계획대로 지속합니다.`);
  const placeKeywords = kws.map((k) => ({
    keyword: k.keyword,
    rankBest: k.rankBest,
    rankLast: k.rankLast,
  }));
  return {
    metMet,
    metTotal,
    metPct,
    execTotal,
    placeKw,
    placeTop10,
    blogInfo,
    blogClin,
    blogTotal,
    carried,
    bookingRequests,
    bookingVisited,
    placeKeywords,
    summary,
    execBars,
    contractBars,
    blogMoM,
    execMoM,
    momExec,
    insights,
    direction,
  };
}
