import type {
  AgencyDataset,
  AgencyMetrics,
  AgencyKpi,
  PlaceRankSeries,
} from "@/types/agency";
function deltaPct(curr: number | null, prev: number | null): number | null {
  if (curr === null || prev === null || prev === 0) return null;
  return ((curr - prev) / prev) * 100;
}
function sumBlog(
  blog: {
    contractCount: number | null;
  }[],
): number | null {
  if (blog.length === 0) return null;
  return blog.reduce((s, b) => s + (b.contractCount ?? 0), 0);
}
export interface AgencyRangeOpts {
  range?: {
    from: string;
    to: string;
  };
  mode?: "lastMonth" | "rangeSum";
}
function periodLabel(from: string, to: string): string {
  const [fy, fm] = from.split("-");
  const [ty, tm] = to.split("-");
  if (from === to) return `${Number(fm)}월`;
  if (fy === ty) return `${Number(fm)}월~${Number(tm)}월`;
  return `${fy}.${fm}~${ty}.${tm}`;
}
function rangeMetrics(
  ds: AgencyDataset,
  range: {
    from: string;
    to: string;
  },
): AgencyMetrics {
  const months = ds.months.filter(
    (m) => m.month >= range.from && m.month <= range.to,
  );
  const sum = (
    f: (m: AgencyDataset["months"][number]) => number | null,
  ): number | null => {
    const v = months.reduce((s, m) => s + (f(m) ?? 0), 0);
    return v || null;
  };
  const contractTotal = sum((m) => m.contractTotal);
  const contractCount =
    months.reduce((s, m) => s + m.contracts.length, 0) || null;
  const blogCount = sum((m) => sumBlog(m.blog));
  const cafeCount = sum((m) => m.cafeCount);
  const byKw = new Map<string, PlaceRankSeries>();
  for (const m of months)
    for (const p of m.place) {
      const ex = byKw.get(p.keyword);
      const best = Math.min(ex?.bestRank ?? 9999, p.bestRank ?? 9999);
      byKw.set(p.keyword, {
        keyword: p.keyword,
        ranks: p.ranks?.length ? p.ranks : (ex?.ranks ?? []),
        bestRank: best === 9999 ? null : best,
        lastRank: p.lastRank ?? ex?.lastRank ?? null,
      });
    }
  const placeTop = [...byKw.values()]
    .sort((a, b) => (a.bestRank ?? 999) - (b.bestRank ?? 999))
    .slice(0, 8);
  const kpis: AgencyKpi[] = [
    {
      key: "contractTotal",
      label: "계약 금액(기간)",
      unit: "원",
      curr: contractTotal,
      prev: null,
      deltaPct: null,
    },
    {
      key: "contractCount",
      label: "계약 상품수",
      unit: "개",
      curr: contractCount,
      prev: null,
      deltaPct: null,
    },
    {
      key: "blog",
      label: "블로그 발행(기간)",
      unit: "건",
      curr: blogCount,
      prev: null,
      deltaPct: null,
    },
    {
      key: "cafe",
      label: "카페 바이럴(기간)",
      unit: "건",
      curr: cafeCount,
      prev: null,
      deltaPct: null,
    },
    {
      key: "place",
      label: "순위 작업 키워드",
      unit: "개",
      curr: byKw.size || null,
      prev: null,
      deltaPct: null,
    },
  ];
  return {
    currentMonth: range.to,
    previousMonth: range.from !== range.to ? range.from : null,
    periodLabel: periodLabel(range.from, range.to),
    isRange: range.from !== range.to,
    contractCount,
    contractTotal,
    contractTotalPrev: null,
    blogCount,
    cafeCount,
    placeKeywordCount: byKw.size || null,
    placeTop,
    monthlyContract: months.map((m) => ({
      month: m.month,
      total: m.contractTotal,
      count: m.contracts.length,
    })),
    kpis,
    monthly: months,
  };
}
export function computeAgencyMetrics(
  ds: AgencyDataset,
  opts?: AgencyRangeOpts,
): AgencyMetrics {
  if (opts?.mode === "rangeSum" && opts.range)
    return rangeMetrics(ds, opts.range);
  const months = ds.months;
  const cur = months.length ? months[months.length - 1] : null;
  const prev = months.length >= 2 ? months[months.length - 2] : null;
  const blogCount = cur ? sumBlog(cur.blog) : null;
  const blogPrev = prev ? sumBlog(prev.blog) : null;
  const monthlyContract = months.map((m) => ({
    month: m.month,
    total: m.contractTotal,
    count: m.contracts.length,
  }));
  const placeTop = cur
    ? [...cur.place]
        .sort((a, b) => (a.lastRank ?? 999) - (b.lastRank ?? 999))
        .slice(0, 8)
    : [];
  const kpis: AgencyKpi[] = [
    {
      key: "contractTotal",
      label: "계약 금액",
      unit: "원",
      curr: cur?.contractTotal ?? null,
      prev: prev?.contractTotal ?? null,
      deltaPct: deltaPct(
        cur?.contractTotal ?? null,
        prev?.contractTotal ?? null,
      ),
    },
    {
      key: "contractCount",
      label: "계약 상품수",
      unit: "개",
      curr: cur ? cur.contracts.length || null : null,
      prev: prev ? prev.contracts.length || null : null,
      deltaPct: deltaPct(
        cur?.contracts.length ?? null,
        prev?.contracts.length ?? null,
      ),
    },
    {
      key: "blog",
      label: "블로그 발행",
      unit: "건",
      curr: blogCount,
      prev: blogPrev,
      deltaPct: deltaPct(blogCount, blogPrev),
    },
    {
      key: "cafe",
      label: "카페 바이럴",
      unit: "건",
      curr: cur?.cafeCount ?? null,
      prev: prev?.cafeCount ?? null,
      deltaPct: deltaPct(cur?.cafeCount ?? null, prev?.cafeCount ?? null),
    },
    {
      key: "place",
      label: "순위 작업 키워드",
      unit: "개",
      curr: cur ? cur.place.length || null : null,
      prev: prev ? prev.place.length || null : null,
      deltaPct: null,
    },
  ];
  return {
    currentMonth: cur?.month ?? "",
    previousMonth: prev?.month ?? null,
    contractCount: cur ? cur.contracts.length || null : null,
    contractTotal: cur?.contractTotal ?? null,
    contractTotalPrev: prev?.contractTotal ?? null,
    blogCount,
    cafeCount: cur?.cafeCount ?? null,
    placeKeywordCount: cur ? cur.place.length || null : null,
    placeTop,
    monthlyContract,
    kpis,
    monthly: months,
  };
}
