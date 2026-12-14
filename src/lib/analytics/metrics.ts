import type {
  ClinicDataset,
  TreatmentKey,
  AgeDist,
  RegionDist,
  ConsultStats,
  MonthlyAccessRow,
  MonthData,
} from "@/types/dataset";
import type {
  ChannelMixPoint,
  ComputedMetrics,
  DataAvailability,
  Finding,
  MonthlyPoint,
  TreatmentMixPoint,
} from "@/types/report";
export function resolveAvailability(m: ComputedMetrics): DataAvailability {
  if (m.availability) return m.availability;
  return {
    revenue: (m.totalRevenue ?? 0) > 0,
    channels: (m.channelMix?.length ?? 0) > 0,
    newReturning: (m.totalNew ?? 0) + (m.totalReturning ?? 0) > 0,
    returning: (m.totalReturning ?? 0) > 0,
    treatments: (m.treatmentMix?.length ?? 0) > 0,
    treatmentRevenue: (m.treatmentMix ?? []).some((t) => t.amount > 0),
    daily: false,
  };
}
import { TREATMENT_LABELS } from "@/lib/parse/channelGroups";
import { shortMonthLabel } from "@/lib/parse/number";
import { buildRoiScenarios } from "./roi";
function slope(ys: number[]): number {
  const n = ys.length;
  if (n < 2) return 0;
  const xs = ys.map((_, i) => i);
  const mx = xs.reduce((a, b) => a + b, 0) / n;
  const my = ys.reduce((a, b) => a + b, 0) / n;
  let num = 0;
  let den = 0;
  for (let i = 0; i < n; i++) {
    num += (xs[i] - mx) * (ys[i] - my);
    den += (xs[i] - mx) ** 2;
  }
  return den === 0 ? 0 : num / den;
}
const isNaver = (label: string) => label.replace(/\s+/g, "").includes("네이버");
function mergeAllAgeDist(months: MonthData[]): AgeDist[] {
  const map = new Map<string, AgeDist>();
  for (const m of months) {
    for (const row of m.ageDist ?? []) {
      const e = map.get(row.ageGroup);
      if (e) {
        e.patients += row.patients;
        e.returning += row.returning;
        e.newPatients += row.newPatients;
      } else map.set(row.ageGroup, { ...row });
    }
  }
  return [...map.values()];
}
function mergeAllRegionDist(months: MonthData[]): RegionDist[] {
  const map = new Map<string, RegionDist>();
  for (const m of months) {
    for (const row of m.regionDist ?? []) {
      const e = map.get(row.region);
      if (e) {
        e.patients += row.patients;
        e.returning += row.returning;
        e.newPatients += row.newPatients;
        e.visits += row.visits;
      } else map.set(row.region, { ...row });
    }
  }
  return [...map.values()]
    .sort((a, b) => b.newPatients - a.newPatients)
    .slice(0, 15);
}
function mergeAllConsultStats(months: MonthData[]): ConsultStats | null {
  const allRows = months.flatMap((m) => m.consultStats?.rows ?? []);
  if (!allRows.length) return null;
  const totalPlanned = allRows.reduce((s, r) => s + r.planned, 0);
  const totalConfirmed = allRows.reduce((s, r) => s + r.confirmed, 0);
  const totalAmount = allRows.reduce((s, r) => s + r.confirmedAmount, 0);
  return {
    totalPlanned,
    totalConfirmed,
    confirmRate: totalPlanned > 0 ? totalConfirmed / totalPlanned : 0,
    confirmedAmount: totalAmount,
    rows: allRows,
  };
}
function collectMonthlyAccess(months: MonthData[]): MonthlyAccessRow[] {
  return months
    .flatMap((m) => m.monthlyAccessRows ?? [])
    .sort((a, b) => a.month.localeCompare(b.month));
}
export function computeMetrics(dataset: ClinicDataset): ComputedMetrics {
  const months = dataset.months;
  const monthly: MonthlyPoint[] = months.map((m) => {
    const naverNew = m.channels
      .filter((c) => isNaver(c.rawLabel))
      .reduce((s, c) => s + c.newPatients, 0);
    const digitalNew = m.channels
      .filter((c) => c.bucket === "디지털")
      .reduce((s, c) => s + c.newPatients, 0);
    return {
      month: m.month,
      label: shortMonthLabel(m.month),
      revenue: m.totalRevenue,
      newPatients: m.regNew ?? m.totalNew,
      returning: m.regReturning ?? m.totalReturning,
      naverNew,
      digitalNew,
    };
  });
  const monthlyRevenue = monthly.reduce((s, p) => s + p.revenue, 0);
  const totalRevenue =
    (dataset.periodRevenue ?? 0) > 0 ? dataset.periodRevenue! : monthlyRevenue;
  const revMonths = monthly.filter((p) => p.revenue > 0);
  const avgMonthlyRevenue = revMonths.length
    ? Math.round(monthlyRevenue / revMonths.length)
    : 0;
  let momSum = 0;
  let momCnt = 0;
  for (let i = 1; i < monthly.length; i++) {
    const prev = monthly[i - 1].revenue;
    if (prev > 0) {
      momSum += (monthly[i].revenue - prev) / prev;
      momCnt++;
    }
  }
  const momRevenueGrowth = momCnt ? momSum / momCnt : 0;
  const totalNew = monthly.reduce((s, p) => s + p.newPatients, 0);
  const hasRegReturning = months.some((m) => m.regReturning != null);
  const totalReturning =
    !hasRegReturning && (dataset.periodReturning ?? 0) > 0
      ? dataset.periodReturning!
      : monthly.reduce((s, p) => s + p.returning, 0);
  const newShare =
    totalNew + totalReturning > 0 ? totalNew / (totalNew + totalReturning) : 0;
  const bucketNew = new Map<string, number>();
  for (const m of months) {
    for (const c of m.channels) {
      bucketNew.set(c.bucket, (bucketNew.get(c.bucket) ?? 0) + c.newPatients);
    }
  }
  const channelNewTotal =
    [...bucketNew.values()].reduce((a, b) => a + b, 0) || 1;
  const bucketOrder = [
    "추천·지인",
    "제휴처(B2B)",
    "디지털",
    "입지(거주·근무)",
    "오프라인 노출",
    "기타",
  ];
  const channelMix: ChannelMixPoint[] = bucketOrder
    .filter((b) => bucketNew.has(b))
    .map((b) => ({
      bucket: b,
      newPatients: bucketNew.get(b) ?? 0,
      share: (bucketNew.get(b) ?? 0) / channelNewTotal,
    }));
  const referralPartnerShare =
    ((bucketNew.get("추천·지인") ?? 0) + (bucketNew.get("제휴처(B2B)") ?? 0)) /
    channelNewTotal;
  const digitalShare = (bucketNew.get("디지털") ?? 0) / channelNewTotal;
  const naverTrend = monthly.map((p) => p.naverNew);
  const naverGrowthSlope = slope(naverTrend);
  const amountByKey = new Map<TreatmentKey, number>();
  const patientsByKey = new Map<TreatmentKey, number>();
  let totalTxAmount = 0;
  let totalTxPatients = 0;
  for (const m of months) {
    for (const t of m.treatments) {
      amountByKey.set(t.key, (amountByKey.get(t.key) ?? 0) + t.amount);
      patientsByKey.set(t.key, (patientsByKey.get(t.key) ?? 0) + t.patients);
      totalTxAmount += t.amount;
      totalTxPatients += t.patients;
    }
  }
  const treatmentMix: TreatmentMixPoint[] = [...amountByKey.entries()]
    .map(([key, amount]) => ({
      key,
      label: TREATMENT_LABELS[key] ?? key,
      amount,
      amountRatio: totalTxAmount > 0 ? amount / totalTxAmount : 0,
      patientRatio:
        totalTxPatients > 0
          ? (patientsByKey.get(key) ?? 0) / totalTxPatients
          : 0,
    }))
    .sort((a, b) => b.amount - a.amount);
  const treatmentSeries = [...patientsByKey.entries()]
    .filter(([, p]) => p > 0)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([key]) => {
      const points = months.map((m) => {
        const t = m.treatments.find((x) => x.key === key);
        return {
          month: m.month,
          label: shortMonthLabel(m.month),
          patients: t?.patients ?? 0,
          amount: t?.amount ?? 0,
        };
      });
      return {
        key,
        label: TREATMENT_LABELS[key] ?? key,
        totalPatients: patientsByKey.get(key) ?? 0,
        totalAmount: amountByKey.get(key) ?? 0,
        points,
      };
    });
  const implantAmount = amountByKey.get("임플란트") ?? 0;
  const implantPatients = patientsByKey.get("임플란트") ?? 0;
  const implantAmountRatio =
    totalTxAmount > 0 ? implantAmount / totalTxAmount : 0;
  const implantPatientRatio =
    totalTxPatients > 0 ? implantPatients / totalTxPatients : 0;
  const implantUnitPrice =
    implantPatients > 0 ? Math.round(implantAmount / implantPatients) : 0;
  const availability = {
    revenue: totalRevenue > 0,
    channels: channelMix.length > 0,
    newReturning: totalNew + totalReturning > 0,
    returning: totalReturning > 0,
    treatments: treatmentMix.length > 0,
    treatmentRevenue: totalTxAmount > 0,
    daily: months.some((m) => (m.daily?.length ?? 0) > 0),
  };
  const hasTx = months.some((m) => m.hasTreatment);
  const emptyCategories: string[] = [];
  if (hasTx) {
    for (const [key, amount] of amountByKey.entries()) {
      if (amount === 0 && (patientsByKey.get(key) ?? 0) === 0) {
        emptyCategories.push(TREATMENT_LABELS[key] ?? key);
      }
    }
  }
  const shareOf = (b: string) => (bucketNew.get(b) ?? 0) / channelNewTotal;
  const referralShare = shareOf("추천·지인");
  const partnerShare = shareOf("제휴처(B2B)");
  const locationShare = shareOf("입지(거주·근무)");
  const findings: Finding[] = [];
  if (availability.channels) {
    findings.push({
      id: "trust-base",
      value: referralPartnerShare + locationShare,
      label: "탄탄한 추천·신뢰 기반",
      evidence: `신환 ${totalNew}명 중 추천·지인 ${(referralShare * 100).toFixed(0)}%, 제휴처 ${(partnerShare * 100).toFixed(0)}%, 입지 ${(locationShare * 100).toFixed(0)}%가 입소문·신뢰로 유입되어, 환자 만족도가 높은 병원임을 보여줍니다. 이 신뢰 자산 위에 디지털을 더하면 유입을 한층 넓힐 수 있습니다.`,
      severity: "positive",
    });
    findings.push({
      id: "digital-headroom",
      value: digitalShare,
      label: "디지털 성장 여력",
      evidence: `검색·SNS·콘텐츠 등 디지털 유입이 현재 신환의 ${(digitalShare * 100).toFixed(0)}%(${bucketNew.get("디지털") ?? 0}명)로, 앞으로 키워갈 여지가 큰 영역입니다.`,
      severity: "neutral",
    });
    const naverHasActivity =
      naverTrend.length >= 2 && naverTrend.some((v) => v > 0);
    const naverRising =
      naverHasActivity &&
      naverTrend[naverTrend.length - 1] > naverTrend[0] &&
      naverGrowthSlope > 0;
    if (naverRising) {
      findings.push({
        id: "naver-demand",
        value: naverGrowthSlope,
        label: "네이버 검색 자연 유입 증가",
        evidence: `광고 없이도 네이버 검색 신환이 ${naverTrend[0]}명에서 ${naverTrend[naverTrend.length - 1]}명으로 늘어, 지역 검색 수요가 형성되고 있다는 긍정적인 신호입니다.`,
        severity: "positive",
      });
    } else if (naverHasActivity) {
      findings.push({
        id: "naver-demand",
        value: naverGrowthSlope,
        label: "네이버 검색 자연 유입",
        evidence: `광고 없이도 네이버 검색을 통해 월 최대 ${Math.max(...naverTrend)}명의 신환이 유입되어, 지역 검색 채널에 꾸준한 수요가 있음을 보여줍니다.`,
        severity: "neutral",
      });
    }
  }
  if (availability.treatments && (implantPatients > 0 || implantAmount > 0)) {
    const implantEvidence = availability.treatmentRevenue
      ? `임플란트는 진료항목 환자수 기준 ${(implantPatientRatio * 100).toFixed(0)}%에서 진료매출의 ${(implantAmountRatio * 100).toFixed(0)}%를 만들어내는 대표 강점 진료입니다 (건당 약 ${implantUnitPrice.toLocaleString()}원).`
      : `임플란트는 진료항목 환자수 기준 ${(implantPatientRatio * 100).toFixed(0)}%를 차지하는 대표 진료로, 병원의 핵심 강점입니다.`;
    findings.push({
      id: "implant-strength",
      value: availability.treatmentRevenue
        ? implantAmountRatio
        : implantPatientRatio,
      label: "임플란트 — 검증된 대표 진료",
      evidence: implantEvidence,
      severity: "positive",
    });
  }
  if (emptyCategories.length) {
    findings.push({
      id: "new-opportunity",
      value: emptyCategories.length,
      label: `${emptyCategories.join(", ")} — 새로운 성장 기회`,
      evidence: `${emptyCategories.join(", ")}는 현재 기록이 없어, 마케팅으로 새롭게 시작할 수 있는 성장 기회 영역입니다.`,
      severity: "positive",
    });
  }
  const recentNaverNew = naverTrend.length
    ? naverTrend[naverTrend.length - 1]
    : 0;
  const roi = buildRoiScenarios({ implantUnitPrice, recentNaverNew });
  const ageDist = mergeAllAgeDist(months);
  const regionDist = mergeAllRegionDist(months);
  const consultStats = mergeAllConsultStats(months);
  const monthlyAccess = collectMonthlyAccess(months);
  return {
    availability,
    totalRevenue,
    avgMonthlyRevenue,
    momRevenueGrowth,
    totalNew,
    totalReturning,
    newShare,
    referralPartnerShare,
    digitalShare,
    naverTrend,
    naverGrowthSlope,
    implantAmountRatio,
    implantPatientRatio,
    implantUnitPrice,
    emptyCategories,
    monthly,
    channelMix,
    treatmentMix,
    treatmentSeries,
    findings,
    roi,
    partialLastMonth: dataset.partialLastMonth ?? false,
    ageDist,
    regionDist,
    consultStats,
    monthlyAccess,
  };
}
