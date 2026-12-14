import type {
  KpiCompare,
  MarketingDataset,
  MarketingFinding,
  MarketingMetrics,
  MonthMarketing,
} from "@/types/marketing";
function deltaPct(curr: number | null, prev: number | null): number | null {
  if (curr === null || prev === null || prev === 0) return null;
  return ((curr - prev) / prev) * 100;
}
const brandTokens = (clinicName: string): string[] => {
  const base = clinicName.replace(/치과의원|치과|의원|\s/g, "");
  return [base].filter(Boolean);
};
const isGeneralKeyword = (name: string, brands: string[]) =>
  name !== "(\uAC80\uC0C9\uC5B4 \uC5C6\uC74C)" &&
  !brands.some((b) => b && name.replace(/\s/g, "").includes(b));
export function computeMarketingMetrics(
  dataset: MarketingDataset,
): MarketingMetrics {
  const months = dataset.months;
  const current = months[months.length - 1] ?? null;
  const previous = months.length >= 2 ? months[months.length - 2] : null;
  const cur = (k: keyof MonthMarketing) =>
    current ? (current[k] as number | null) : null;
  const prv = (k: keyof MonthMarketing) =>
    previous ? (previous[k] as number | null) : null;
  const kpis: KpiCompare[] = [
    {
      key: "placeVisits",
      label: "\uD50C\uB808\uC774\uC2A4 \uBC29\uBB38\uC218",
      unit: "\uD68C",
      curr: cur("placeVisits"),
      prev: prv("placeVisits"),
      deltaPct: deltaPct(cur("placeVisits"), prv("placeVisits")),
    },
    {
      key: "bookingInflow",
      label: "\uC608\uC57D \uD398\uC774\uC9C0 \uC720\uC785",
      unit: "\uD68C",
      curr: cur("bookingInflow"),
      prev: prv("bookingInflow"),
      deltaPct: deltaPct(cur("bookingInflow"), prv("bookingInflow")),
    },
    {
      key: "bookingRequest",
      label: "\uC608\uC57D \uC694\uCCAD",
      unit: "\uAC74",
      curr: cur("bookingRequest"),
      prev: prv("bookingRequest"),
      deltaPct: deltaPct(cur("bookingRequest"), prv("bookingRequest")),
    },
    {
      key: "bookingConfirmed",
      label: "\uC608\uC57D \uD655\uC815",
      unit: "\uAC74",
      curr: cur("bookingConfirmed"),
      prev: prv("bookingConfirmed"),
      deltaPct: deltaPct(cur("bookingConfirmed"), prv("bookingConfirmed")),
    },
    {
      key: "bookingCompleted",
      label: "\uC608\uC57D \uC644\uB8CC(\uB0B4\uC6D0)",
      unit: "\uAC74",
      curr: cur("bookingCompleted"),
      prev: prv("bookingCompleted"),
      deltaPct: deltaPct(cur("bookingCompleted"), prv("bookingCompleted")),
    },
  ];
  const chanNames = new Set<string>();
  previous?.channels.forEach((c) => chanNames.add(c.name));
  current?.channels.forEach((c) => chanNames.add(c.name));
  const pctOf = (m: MonthMarketing | null, name: string) =>
    m?.channels.find((c) => c.name === name)?.pct ?? 0;
  const channelCompare = [...chanNames]
    .map((name) => ({
      name,
      prev: pctOf(previous, name),
      curr: pctOf(current, name),
    }))
    .sort((a, b) => b.curr - a.curr);
  const sKeys = new Set<string>();
  previous?.searchKeywords.forEach((k) => sKeys.add(k.keyword));
  current?.searchKeywords.forEach((k) => sKeys.add(k.keyword));
  const sVal = (m: MonthMarketing | null, kw: string) =>
    m?.searchKeywords.find((k) => k.keyword === kw)?.total ?? null;
  const searchCompare = [...sKeys]
    .map((keyword) => ({
      keyword,
      prev: sVal(previous, keyword),
      curr: sVal(current, keyword),
    }))
    .sort((a, b) => (b.curr ?? 0) - (a.curr ?? 0));
  const brands = brandTokens(dataset.clinicName);
  const findings: MarketingFinding[] = [];
  const pushDelta = (
    id: string,
    label: string,
    currV: number | null,
    prevV: number | null,
    unit: string,
  ) => {
    if (currV === null || prevV === null) return;
    const d = deltaPct(currV, prevV);
    const up = currV >= prevV;
    findings.push({
      id,
      label,
      evidence: `${prevV.toLocaleString()}${unit} → ${currV.toLocaleString()}${unit}${d !== null ? ` (${d >= 0 ? "+" : ""}${d.toFixed(0)}%)` : ""}`,
      severity: up ? "positive" : "neutral",
    });
  };
  pushDelta(
    "visits",
    "\uD50C\uB808\uC774\uC2A4 \uBC29\uBB38 \uBCC0\uD654",
    cur("placeVisits"),
    prv("placeVisits"),
    "\uD68C",
  );
  pushDelta(
    "completed",
    "\uC608\uC57D \uC644\uB8CC(\uB0B4\uC6D0) \uBCC0\uD654",
    cur("bookingCompleted"),
    prv("bookingCompleted"),
    "\uAC74",
  );
  pushDelta(
    "request",
    "\uC608\uC57D \uC694\uCCAD \uBCC0\uD654",
    cur("bookingRequest"),
    prv("bookingRequest"),
    "\uAC74",
  );
  if (current) {
    const prevNames = new Set((previous?.keywords ?? []).map((k) => k.name));
    const newGeneral = current.keywords.filter(
      (k) => isGeneralKeyword(k.name, brands) && !prevNames.has(k.name),
    );
    if (newGeneral.length) {
      findings.push({
        id: "general-keyword",
        label:
          "\uC77C\uBC18 \uAC80\uC0C9 \uD0A4\uC6CC\uB4DC \uC720\uC785 \uC2DC\uC791",
        evidence: `${newGeneral.map((k) => `${k.name}(${k.pct}%)`).join(", ")} 등 브랜드명 외 키워드로 플레이스에 유입되기 시작했습니다.`,
        severity: "positive",
      });
    }
  }
  const nv = channelCompare.find((c) =>
    c.name.replace(/\s/g, "").includes("\uB124\uC774\uBC84\uAC80\uC0C9"),
  );
  if (nv && previous) {
    findings.push({
      id: "naver-search-share",
      label: "\uB124\uC774\uBC84 \uAC80\uC0C9 \uC720\uC785 \uBE44\uC911",
      evidence: `네이버 검색을 통한 플레이스 유입이 ${nv.prev}%에서 ${nv.curr}%로, 검색 기반 유입이 안정적으로 자리잡고 있습니다.`,
      severity: "positive",
    });
  }
  return {
    currentMonth: current?.month ?? "",
    previousMonth: previous?.month ?? null,
    kpis,
    channelCompare,
    keywordCurr: current?.keywords ?? [],
    keywordPrev: previous?.keywords ?? [],
    searchCompare,
    searchTotalPrev: previous?.searchTotal ?? null,
    searchTotalCurr: current?.searchTotal ?? null,
    monthly: months,
    findings,
  };
}
