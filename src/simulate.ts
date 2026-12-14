import { artwork } from "./artwork";
import { computeMarketingMetrics } from "./lib/analytics/marketingMetrics";
import { computeMetrics } from "./lib/analytics/metrics";
import { computeAgencyMetrics } from "./lib/analytics/agencyMetrics";
import { computeBookingMetrics } from "./lib/analytics/bookingMetrics";
import { buildFallbackNarrative } from "./lib/ai/narrative";
import { CHANNEL_BUCKETS } from "./types/dataset";
import { TEAM_META, type TeamKey } from "./types/team";
import { nextMonth } from "./lib/parse/number";

const clinics = [
  "달온결치과",
  "솔마루빛치과",
  "새봄누리치과",
  "여울담치과",
  "초록이음치과",
  "온하루숲치과",
  "라온물결치과",
  "별뜰미소치과",
];
const months = Array.from({ length: 12 }, (_, i) =>
  new Date(Date.UTC(2025, 11 + i)).toISOString().slice(0, 7),
);
const topics = [
  "스케일링 전 확인할 사항",
  "교정 장치 관리법",
  "임플란트 상담 준비",
  "아이의 첫 구강검진",
  "시린 이와 잇몸 관리",
  "사랑니 발치 후 식사",
  "보철물 정기 점검",
  "치간칫솔 고르는 법",
  "충치 치료 후 관리",
  "유치가 흔들리는 시기",
  "양치 습관 점검",
  "구강검진 주기",
];
const sum = (rows: any[], key: string) =>
  rows.reduce((n, row) => n + row[key], 0);
function operational(clinicName: string, period: string[], seed: number) {
  const rows = period.map((month) => {
    const i = Number(month.slice(-2)) + seed;
    const channels = CHANNEL_BUCKETS.map((bucket, j) => {
      const newPatients = [26, 7, 35, 18, 6, 3][j] + ((i * 7 + j * 3) % 11);
      const returning = [84, 26, 143, 92, 34, 18][j] + ((i + j * 4) % 23);
      const patients = newPatients + returning,
        avgFee = 119000 + ((i * 13 + j * 7) % 67) * 1000;
      return {
        rawLabel: [
          "네이버검색",
          "제휴기관",
          "지인추천",
          "인근 거주",
          "간판",
          "기타",
        ][j],
        bucket,
        patients,
        newPatients,
        returning,
        visits: patients + 29,
        avgFee,
        revenue: patients * avgFee,
      };
    });
    const totalRevenue = sum(channels, "revenue"),
      totalNew = sum(channels, "newPatients"),
      totalReturning = sum(channels, "returning");
    const treatments = (
      ["보험", "임플란트", "보철", "보존", "교정", "소아"] as const
    ).map((key, j) => {
      const count = [283, 31, 74, 133, 49, 32][j] + (i % 9),
        amountRatio = [19, 33, 18, 13, 12, 5][j] / 100;
      return {
        key,
        rawLabel: key,
        count,
        patients: count - 5,
        amountRatio,
        countRatio: count / (602 + 6 * (i % 9)),
        amount: Math.round(totalRevenue * amountRatio),
      };
    });
    const split = (n: number, j: number) =>
      Math.floor(n / 5) + Number(j < n % 5);
    const ageDist = ["20세 미만", "20대", "30대", "40대", "50대 이상"].map(
      (ageGroup, j) => {
        const newPatients = split(totalNew, j),
          returning = split(totalReturning, j);
        return {
          ageGroup,
          newPatients,
          returning,
          patients: newPatients + returning,
          avgFee: null,
        };
      },
    );
    const daily = [
      {
        dateLabel: month,
        workDays: 23,
        newPatients: totalNew,
        receptions: totalNew + totalReturning,
        totalReceptions: sum(channels, "visits"),
      },
    ];
    return {
      month,
      channels,
      treatments,
      daily,
      ageDist,
      totalRevenue,
      totalNew,
      totalReturning,
      hasDaily: true,
      hasReferral: true,
      hasTreatment: true,
      unknownChannelLabels: [],
    };
  });
  return {
    clinicName,
    months: rows,
    range: { from: period[0], to: period.at(-1)! },
  };
}
function agency(clinicName: string, from: string, to: string, seed: number) {
  const range = { from, to },
    period = months.filter((m) => m <= to);
  const rows = period.map((month, i) => {
    const n = i + seed,
      count = 5 + (n % 4),
      cafeCount = 2 + (n % 3);
    const place = ["치과", "임플란트", "어린이치과", "치아교정"].map(
      (word, j) => {
        const ranks = Array.from(
          {
            length: new Date(+month.slice(0, 4), +month.slice(5), 0).getDate(),
          },
          (_, d) =>
            Math.max(1, 14 - i + j * 3 + ((d * 3 + n) % 7) - Math.floor(d / 7)),
        );
        return {
          keyword: "별뜰동 " + word,
          ranks,
          bestRank: Math.min(...ranks),
          lastRank: ranks.at(-1)!,
        };
      },
    );
    const executionItems = [
      { label: "블로그 발행", count, vendor: "" },
      { label: "카페 게시", count: cafeCount, vendor: "" },
      { label: "플레이스 관리", count: place.length, vendor: "" },
    ];
    const contracts = executionItems.map(({ label, count }, j) => ({
      category: label,
      detail: count + "건",
      period: month,
      unitPrice: [95000, 70000, 85000][j],
      amount: count * [95000, 70000, 85000][j],
    }));
    return {
      month,
      contracts,
      contractTotal: sum(contracts, "amount"),
      blog: [
        {
          contractCount: count,
          contentType: "정보성",
          worker: "",
          assignee: "",
          note: "",
        },
      ],
      place,
      cafeCount,
      executionItems,
      hasBlog: true,
      hasCafe: true,
      hasPlace: true,
      hasContract: true,
    };
  });
  const dataset = { clinicName, months: rows, range };
  const metrics = computeAgencyMetrics(
    dataset,
    from === to ? undefined : { range, mode: "rangeSum" },
  );
  const selected = rows.filter((r) => r.month >= from);
  const executionItems = rows
    .at(-1)!
    .executionItems.map((item, j) => ({
      ...item,
      count: selected.reduce((n, r) => n + r.executionItems[j].count, 0),
    }));
  const bookingData = {
    clinicName,
    range: { from: period[0], to },
    months: period.map((month, i) => {
      const visited = 38 + seed + i * 2,
        cancelled = 5 + (i % 5),
        confirmed = 3,
        requests = visited + cancelled + confirmed;
      return {
        month,
        visited,
        cancelled,
        confirmed,
        requests,
        inflow: [
          { bucket: "플레이스", count: requests - 13 },
          { bucket: "검색", count: 13 },
        ],
        products: [
          { name: "정기 검진", count: requests - 22 },
          { name: "교정 상담", count: 12 },
          { name: "임플란트 상담", count: 10 },
        ],
      };
    }),
  };
  const date = (month: string, j: number) =>
    month + "-" + String(2 + j * 3).padStart(2, "0");
  const blogPosts = selected.flatMap((r) =>
    Array.from({ length: r.blog[0].contractCount }, (_, j) => ({
      month: r.month,
      date: date(r.month, j),
      category: j < 2 ? "임상" : "정보성",
      title: topics[(j + Number(r.month.slice(5))) % 12],
      url: "",
      published: true,
      likes: 5 + j,
      views: 91 + seed + j * 17,
      comments: j % 4,
      keyword: r.place[j % 4].keyword,
    })),
  );
  const viralPosts = selected.flatMap((r) =>
    Array.from({ length: r.cafeCount }, (_, j) => ({
      month: r.month,
      date: date(r.month, j),
      channel: "카페",
      source: "별뜰 생활나눔",
      title: [
        "주말 검진 일정 안내",
        "가족 구강관리 교실",
        "방학 중 어린이 검진",
        "야간 진료 안내",
      ][j],
      url: "",
      views: 154 + j * 13,
      comments: 3 + j,
    })),
  );

  const lines = (items: typeof executionItems) =>
    items.map(({ label, count }) => ({
      label,
      fromProducts: [label],
      vendor: "",
      contracted: count,
      executed: count,
      status: "met",
      shortBy: 0,
      comparable: true,
    }));
  const contractCheck = {
    clinicCanonical: clinicName,
    clinicDisplay: clinicName,
    period: range,
    comparable: lines(executionItems),
    place: null,
    unlinked: [],
    summary: { met: 3, short: 0, comparableCount: 3, unlinkedCount: 0 },
    hasContract: true,
    monthly: selected.map((r) => ({
      month: r.month,
      lines: lines(r.executionItems),
    })),
  };
  const blogStatus = selected.map((r) => ({
    month: r.month,
    categories: ["정보성", "임상"].map((category) => {
      const completed = blogPosts.filter(
        (p) => p.month === r.month && p.category === category,
      ).length;
      return {
        category,
        completed,
        contracted: completed,
        carriedIn: [],
        pending: [],
      };
    }),
  }));
  metrics.monthlyExecution = rows.map((r) => ({
    month: r.month,
    count: sum(r.executionItems, "count"),
  }));

  const designImages = selected.flatMap((r) => artwork(r.month, seed));
  const byType = ["공지 배너", "교육 카드", "관리 안내"].map((label) => ({
    label,
    count: selected.length,
  }));
  const designWork = {
    totalTasks: designImages.length,
    totalDeliverables: designImages.length,
    totalRevisions: selected.length,
    byType,
    periodLabel: from + " ~ " + to,
    typeCompare: [],
    byMonth: selected.map((r) => ({
      month: r.month,
      items: byType.map(({ label }, j) => ({
        label,
        count: 1,
        revisions: Number(j === 0),
        deliverables: 1,
      })),
    })),
  };
  return {
    dataset,
    metrics,
    designWork,
    designImages,
    contractCheck,
    blogStatus,
    executionItems,
    blogPosts,
    viralPosts,
    revenue: null,
    booking: {
      dataset: {
        ...bookingData,
        range,
        months: bookingData.months.filter((r) => r.month >= from),
      },
      metrics: computeBookingMetrics(bookingData),
    },
  };
}

// 네트워크 요청 없이 화면에서 사용하는 응답 형식만 재현한다.
export async function simulate(action: string, options?: RequestInit) {
  await new Promise((resolve) => setTimeout(resolve, 280));
  const body = options?.body;
  const input =
    body instanceof FormData
      ? Object.fromEntries(body)
      : JSON.parse(String(body || "{}"));
  const generatedAt = new Date().toISOString();
  const answer = (data: unknown) => ({
    ok: true,
    json: async () => data as any,
  });
  if (action === "dentweb/clinics") return answer({ clinics });
  if (action.startsWith("drive/") && !body)
    return answer({
      clinics: clinics.map((display) => ({ canonical: display, display })),
      months,
      meta: {
        rosterSource: "billing",
        generatedAt,
        billingClinicCount: clinics.length,
      },
    });
  if (action === "preview" && body instanceof FormData)
    return answer({
      results: body
        .getAll("files")
        .map((file) => ({
          name: (file as File).name,
          type: "referral",
          typeLabel: /예약/.test((file as File).name)
            ? "예약 현황"
            : "운영 통계",
          month: months.at(-1),
          summary: "월별 가상 집계 자료",
          warnings: [],
        })),
    });
  if (
    input.from &&
    (!months.includes(input.from) ||
      !months.includes(input.to) ||
      input.from > input.to)
  ) {
    return {
      ok: false,
      json: async () =>
        ({
          error: "시작월과 종료월을 자료 기간 안에서 순서대로 지정하세요.",
        }) as any,
    };
  }
  const clinicName =
    input.clinic ||
    (["이 거래처", "이 병원"].includes(input.clinicName)
      ? clinics[0]
      : input.clinicName) ||
    clinics[0];
  const seed = clinics.includes(clinicName)
    ? clinics.indexOf(clinicName)
    : clinicName.length;
  if (action === "team-guide")
    return answer({
      guide: {
        clinicName,
        generatedAt,
        source: "fallback",
        warnings: [],
        targetMonth: input.plan.targetMonth,
        overview: input.plan.seasonalContext,
        teams: input.teams.map((team: TeamKey) => ({
          team,
          mission: TEAM_META[team].role,
          tasks: [
            {
              priority: "높음",
              title: clinicName + " 월간 구강관리 안내",
              steps: [
                "진료 일정과 상담 주제 확인",
                TEAM_META[team].role + " 진행",
                "게시 전 표현 검토",
              ],
              deliverable: {
                마케팅: "채널 일정표 1부",
                블로그: "관리법 원고 3편",
                디자인: "카드뉴스 4장",
                웹퍼블리셔: "예약 안내 페이지 1면",
                영상: "세로 영상 2편",
              }[team],
            },
          ],
        })),
      },
    });
  sessionStorage.removeItem("folio:guide");
  const common = { edition: "folio-v1", generatedAt, warnings: [] };

  const files =
    body instanceof FormData
      ? body.getAll("files").map((f) => (f as File).name)
      : [];
  if (
    files.length &&
    files.every((name) => /예약|booking/i.test(name)) &&
    input.mode !== "agency"
  ) {
    const booking = agency(clinicName, months[0], months.at(-1)!, seed).booking;
    return answer({ kind: "booking", report: { ...common, ...booking } });
  }
  if (
    input.kind === "marketing" ||
    files.some((name) => /place-stats|naver_searchad|naver_datalab/i.test(name))
  ) {
    const booking = agency(clinicName, months[0], months.at(-1)!, seed).booking;
    const dataset = input.dataset || {
      clinicName,
      range: booking.dataset.range,
      months: booking.dataset.months.map((b, i) => {
        const searchKeywords = [
          "별뜰동 치과",
          "별뜰동 교정",
          "별뜰동 검진",
          clinicName,
        ].map((keyword, j) => {
          const pc = 80 - j * 14 + i * 3,
            mobile = pc * 4 + seed;
          return { keyword, pc, mobile, total: pc + mobile };
        });
        return {
          month: b.month,
          placeVisits: 1150 + i * 42 + seed * 17,
          bookingInflow: b.requests * 3,
          bookingRequest: b.requests,
          bookingCompleted: b.visited,
          bookingConfirmed: b.confirmed,
          bookingCancelled: b.cancelled,
          channels: [
            { name: "네이버 검색", pct: 52 + i },
            { name: "네이버 지도", pct: 36 - i },
            { name: "블로그", pct: 12 },
          ],
          keywords: searchKeywords.map(({ keyword }, j) => ({
            name: keyword,
            pct: 40 - j * 10,
          })),
          searchKeywords,
          searchTotal: sum(searchKeywords, "total"),
          hasPlace: true,
          hasSearch: true,
        };
      }),
    };
    const metrics = computeMarketingMetrics(dataset);
    const narrative = {
      headline: clinicName + " 검색 유입과 예약 추이",
      summary:
        input.instruction || "플레이스 방문과 예약 요청이 함께 늘고 있습니다.",
      highlights: metrics.findings.map((f) => ({
        title: f.label,
        body: f.evidence,
      })),
      channelInsight: "지도와 검색에서 유입되는 경로를 함께 점검합니다.",
      keywordInsight:
        "지역명과 진료 항목을 조합한 검색어에 맞춰 안내를 구성합니다.",
      nextMonthActions: [
        "검진 안내 사진 갱신",
        "예약 경로 점검",
        "교정 상담 안내 작성",
      ],
      complianceNotes: ["가상 집계 자료입니다."],
    };
    return answer({
      kind: "marketing",
      report: {
        ...common,
        dataset,
        metrics,
        narrative,
        narrativeSource: "fallback",
        complianceWarnings: [],
      },
    });
  }
  if (input.clinic || input.mode === "agency")
    return answer({
      kind: "agency",
      report: {
        ...common,
        ...agency(
          clinicName,
          input.from || months.at(-1),
          input.to || months.at(-1),
          seed,
        ),
      },
    });
  let period = months;
  if (input.rangeFrom && input.rangeTo) {
    period = [];
    for (
      let m = input.rangeFrom;
      m <= input.rangeTo && period.length < 120;
      m = nextMonth(m)
    )
      period.push(m);
    if (!period.length || period.at(-1) !== input.rangeTo)
      return {
        ok: false,
        json: async () =>
          ({ error: "분석 기간을 1~120개월로 지정하세요." }) as any,
      };
  }
  const dataset = input.dataset || operational(clinicName, period, seed);
  const metrics = computeMetrics(dataset),
    narrative = buildFallbackNarrative(dataset, metrics);
  if (input.instruction)
    narrative.executiveSummary +=
      " 이번 달 기획 방향은 ‘" + input.instruction + "’입니다.";
  return answer({
    kind: "operational",
    report: {
      ...common,
      dataset,
      metrics,
      narrative,
      narrativeSource: "fallback",
      complianceWarnings: [],
    },
  });
}
