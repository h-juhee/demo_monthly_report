import type { ClinicDataset } from "@/types/dataset";
import type { ComputedMetrics, Narrative } from "@/types/report";
import { nextMonth, shortMonthLabel, yearAgo } from "@/lib/parse/number";
export function buildFallbackNarrative(
  dataset: ClinicDataset,
  m: ComputedMetrics,
): Narrative {
  const naverFirst = m.naverTrend[0] ?? 0;
  const naverLast = m.naverTrend[m.naverTrend.length - 1] ?? 0;
  const naverUp =
    m.naverTrend.length >= 2 &&
    naverLast > naverFirst &&
    m.naverGrowthSlope > 0;
  const naverClause = naverUp
    ? `광고 없이도 네이버 검색 신환이 ${naverFirst}명에서 ${naverLast}명으로 늘어 검색 수요가 보입니다. `
    : m.naverTrend.some((v) => v > 0)
      ? `광고 없이도 네이버 검색을 통한 신환 유입이 꾸준합니다. `
      : ``;
  const empty = m.emptyCategories[0] ?? "고부가 진료";
  const targetMonth = nextMonth(dataset.range.to);
  const tm = Number(targetMonth.split("-")[1]) || 1;
  const SEASON: Record<number, string> = {
    1: "연초 건강검진·스케일링(연 1회 보험) 수요",
    2: "설 연휴 전후 임플란트 상담",
    3: "신학기 소아·청소년 교정 상담",
    4: "봄 결혼 시즌 심미·미백 수요",
    5: "가정의 달 부모님 임플란트·틀니 효도 수요",
    6: "여름 방학 직전 학생 교정·사랑니 상담이 늘어나고 휴가·웨딩 대비 미백 관심이 높아지는",
    7: "방학 성수기 교정·사랑니, 휴가철 미백",
    8: "방학 성수기 교정·사랑니, 더위 구강건강",
    9: "추석 전 임플란트·보철 수요",
    10: "가을 정기검진 시즌",
    11: "연말 보험 혜택 소진(스케일링·임플란트 보험)",
    12: "연말 결산·보험 소진 이벤트",
  };
  const yoy = dataset.months.find((mm) => mm.month === yearAgo(targetMonth));
  const a = m.availability;
  const revClause = a.revenue
    ? `최근 ${dataset.months.length}개월 누적 매출 ${won(m.totalRevenue)}, 월평균 ${won(m.avgMonthlyRevenue)}으로 진료가 안정적입니다. `
    : `최근 ${dataset.months.length}개월간 진료가 꾸준히 이어지고 있습니다. `;
  const referralClause = a.channels
    ? `신규환자의 ${pct(m.referralPartnerShare)}가 추천·소개·입지로 들어와 신뢰가 두텁습니다. `
    : ``;
  const implantClause =
    a.treatments && a.treatmentRevenue
      ? `임플란트가 매출의 ${pct(m.implantAmountRatio)}를 만드는 강점에, ${empty}는 새 성장 기회입니다. `
      : a.treatments
        ? `주요 진료가 안정적인 가운데 ${empty}는 새 성장 기회입니다. `
        : ``;
  const executiveSummary = `${revClause}${referralClause}${naverClause}${implantClause}여기에 디지털을 더하면 유입을 넓힐 수 있습니다.`;
  const naverTail =
    a.channels && (naverUp || m.naverTrend.some((v) => v > 0))
      ? `(네이버 ${naverFirst}→${naverLast})`
      : ``;
  const implantSeasonClause =
    a.treatments && a.treatmentRevenue
      ? `이 병원의 강점인 임플란트(매출 ${pct(m.implantAmountRatio)})를 검색 콘텐츠로 알리고, `
      : `이 병원의 진료 강점을 검색 콘텐츠로 알리고, `;
  const seasonalContext = `${shortMonthLabel(targetMonth)}은 ${SEASON[tm] ?? "계절 수요"} 시기입니다. ${implantSeasonClause}새로 시작하기 좋은 ${empty} 상담을 시즌에 맞춰 안내하기 좋은 시점입니다.`;
  const yoyInsight = yoy
    ? a.revenue
      ? `작년 동월(${yoy.month}) 신환 ${yoy.regNew ?? yoy.totalNew}명·매출 ${won(yoy.totalRevenue)} 대비 흐름을 비교해 시즌 수요를 가늠할 수 있습니다.`
      : `작년 동월(${yoy.month}) 신환 ${yoy.regNew ?? yoy.totalNew}명 대비 흐름을 비교해 시즌 수요를 가늠할 수 있습니다.`
    : `작년 동월 데이터 없음 — 계절성과 최근 추이${naverTail}로 추론했습니다.`;
  const pkgRationale =
    a.treatments && a.treatmentRevenue
      ? `이미 자연 성장 중인 검색 채널${naverTail}을 선점하고, 매출 엔진인 임플란트(${pct(m.implantAmountRatio)})의 검색 점유를 키우는 데 집중한 구성입니다. ${empty} 콘텐츠를 더해 신규 매출 카테고리 개척까지 노립니다.`
      : `검색·콘텐츠 채널을 선점해 안정적 신환 유입 기반을 만들고, ${empty} 콘텐츠로 신규 카테고리를 개척하는 구성입니다.`;
  return {
    headline: `추천·신뢰가 탄탄한 ${dataset.clinicName}, 다음은 디지털 신환`,
    executiveSummary,
    findings: m.findings.map((f) => ({ title: f.label, body: f.evidence })),
    direction: {
      concept: `'정직한 전문성'이 핵심 가치입니다. 임플란트 강점과 편안한 진료를 검색·콘텐츠로 알립니다. 두터운 추천·신뢰에 검색·플레이스·콘텐츠를 더해 예측 가능한 유입을 만들고, ${empty}로 새 성장 기회를 엽니다.`,
      keywords: [
        "정직한 전문성",
        "임플란트 신뢰",
        "지역 1차 치과",
        "편안한 진료",
      ],
      slogan: "정직하게, 오래 보는 치과",
      toneAndManner:
        "과장 없이 신뢰감을 주는 톤. 정돈된 네이비·화이트를 기본으로 따뜻한 포인트 컬러. 의료진의 전문성과 환자의 편안함을 함께 전달하는 차분하고 깔끔한 비주얼.",
      targetDefinition:
        "1차: 임플란트·보철을 고민하는 40~60대 지역 거주자(네이버 검색·지도로 탐색). 2차: 교정·심미를 고려하는 20~30대와 그 가족(인스타·블로그 탐색).",
      palette: ["#1F3A5F", "#2E7D74", "#F4F1EC", "#C9A14A"],
      channelStrategy: [
        {
          channel: "네이버 플레이스 상위노출",
          rationale:
            "이미 자연 검색 유입이 늘고 있는 채널을 선점해 지역 1차 유입을 안정화.",
        },
        {
          channel: "정보성·임상 블로그",
          rationale:
            "임플란트·보존 등 고관여 진료의 검색 수요를 신뢰 콘텐츠로 흡수.",
        },
        {
          channel: "인스타그램",
          rationale:
            "교정·심미 신규 카테고리의 20~30대 타겟에게 병원 분위기와 사례 전달.",
        },
        {
          channel: "검색광고",
          rationale:
            "성수기·신규 카테고리 런칭 시점에 즉시 유입을 보강하는 가속 채널.",
        },
      ],
    },
    roadmap: [
      {
        phase: "1단계",
        period: "D+0~30일",
        actions: [
          "네이버 플레이스 정비·키워드 설계",
          "정보성 블로그 사전 콘텐츠 확보",
          "병원 핵심 메시지·톤앤매너 확정",
        ],
        goal: "검색 유입 기반 구축 및 브랜드 일관성 확보",
      },
      {
        phase: "2단계",
        period: "D+30~90일",
        actions: [
          "임상 블로그·플레이스 상위노출 본격화",
          `${empty} 콘텐츠로 신규 카테고리 인지 형성`,
          "후기·상담 전환 동선 정비",
        ],
        goal: "임플란트 검색 점유 확대 + 신규 카테고리 유입 시작",
      },
      {
        phase: "3단계",
        period: "D+90일~",
        actions: [
          "인스타그램·검색광고로 타겟 확장",
          "월간 성과 리뷰로 채널 최적화",
          "재방문·소개 유도 캠페인",
        ],
        goal: "디지털 유입 비중 상승 및 안정적 성장 기반 마련",
      },
    ],
    monthlyActionPlan: {
      targetMonth,
      seasonalContext,
      toneForMonth:
        "정보 중심의 신뢰형 톤. 시즌 키워드를 자연스럽게 녹이되 효과 단정·과장은 피하고, 상담·예약으로 이어지는 명확한 안내를 둡니다.",
      yoyInsight,
      blogTopics: [
        `${shortMonthLabel(targetMonth)} ${SEASON[tm]?.split(" ")[0] ?? ""} 관련 — 임플란트 비용·과정 투명 안내`,
        `${empty} 시작 전 알아야 할 것 (대상·기간·관리)`,
        "통증 걱정 줄이는 진료 과정 안내",
        "보험 적용 항목과 자기부담 정직하게 정리",
      ],
      reelsIdeas: [
        "원장이 직접 설명하는 60초 임플란트 Q&A",
        `${empty} 상담 현장 비하인드(환자 동의·블러)`,
        "내원부터 상담까지 진료 동선 한 컷 소개",
      ],
      eventIdeas: [
        `${shortMonthLabel(targetMonth)} 시즌 무료 상담·정밀 진단 안내`,
        `${empty} 사전 상담 예약 이벤트`,
      ],
    },
    proposedPackage: {
      name: "디지털 성장 기반 패키지",
      items: [
        "네이버 플레이스 상위노출",
        "정보성 블로그",
        "임상 블로그",
        "월간 성과 리포트",
      ],
      rationale: pkgRationale,
    },
    complianceNotes: CLEAN_COMPLIANCE_NOTES,
  };
}
const pct = (v: number) => `${Math.round(v * 100)}%`;
const won = (v: number) =>
  `${(v / 10000).toLocaleString("ko-KR", { maximumFractionDigits: 0 })}만원`;
const CLEAN_COMPLIANCE_NOTES = [
  "이 리포트는 가상 운영 통계를 기준으로 작성되었습니다.",
  "예상 수치와 성장 전망은 가정에 기반한 참고값입니다.",
];
