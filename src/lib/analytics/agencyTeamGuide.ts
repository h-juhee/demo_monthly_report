import type { AgencyReport } from "@/types/agency";
import {
  TEAM_KEYS,
  type TeamGuide,
  type TeamKey,
  type TeamPlan,
  type TeamTask,
} from "@/types/team";
export function nextMonth(ym: string): string {
  const m = /^(\d{4})-(\d{2})$/.exec(ym || "");
  if (!m) return ym || "";
  const y = Number(m[1]),
    mo = Number(m[2]);
  return mo === 12 ? `${y + 1}-01` : `${y}-${String(mo + 1).padStart(2, "0")}`;
}
export function buildAgencyTeamGuide(
  report: AgencyReport,
  teamsIn: TeamKey[],
): TeamGuide {
  const teams = teamsIn.length ? teamsIn : [...TEAM_KEYS];
  const cc = report.contractCheck;
  const comp = cc?.comparable ?? [];
  const sumBy = (re: RegExp) =>
    comp.filter((c) => re.test(c.label)).reduce((s, c) => s + c.contracted, 0);
  let blogInfo = sumBy(/정보성/);
  let blogClin = sumBy(/임상/);
  if (!blogInfo && !blogClin && report.blogStatus?.length) {
    const last = report.blogStatus[report.blogStatus.length - 1];
    blogInfo =
      last.categories.find((c) => c.category === "정보성")?.contracted ?? 0;
    blogClin =
      last.categories.find((c) => c.category === "임상")?.contracted ?? 0;
  }
  const blogTotal = blogInfo + blogClin;
  const placeKw = cc?.place?.keywords.length ?? report.metrics.placeTop.length;
  const viralLabels = [
    ...new Set(
      comp
        .filter((c) =>
          /카페|당근|영수증|리뷰|체험단|자동완성|바이럴/.test(c.label),
        )
        .map((c) => c.label),
    ),
  ];
  const hasBooking = !!report.booking;
  const target = nextMonth(
    report.dataset.range.to || report.metrics.currentMonth || "",
  );
  const make: Record<TeamKey, () => TeamPlan> = {
    마케팅: () => {
      const tasks: TeamTask[] = [];
      if (placeKw)
        tasks.push({
          title: "플레이스 순위 관리",
          steps: ["키워드별 현재 순위 점검", "노출 정보·사진·소식 보강"],
          deliverable: `키워드 ${placeKw}개 순위 관리`,
          priority: "높음",
        });
      if (viralLabels.length)
        tasks.push({
          title: "바이럴·리뷰 운영",
          steps: ["채널별 진행 건수 배분", "발행·등록 점검"],
          deliverable: viralLabels.join("·") + " 진행",
          priority: "높음",
        });
      if (hasBooking)
        tasks.push({
          title: "예약 유입·전환 관리",
          steps: ["유입경로별 비중 점검", "취소 사유 대응 정리"],
          deliverable: "예약 채널 운영",
          priority: "보통",
        });
      if (!tasks.length)
        tasks.push({
          title: "채널 운영·성과 점검",
          steps: ["채널별 진행 점검", "다음 기간 개선점 정리"],
          deliverable: "월 채널 운영",
          priority: "보통",
        });
      return {
        team: "마케팅",
        mission: `${target} 플레이스·바이럴·예약 채널 운영을 책임집니다.`,
        tasks,
        collaboration: "블로그팀 원고·디자인팀 시각물을 채널에 배치",
      };
    },
    블로그: () => {
      const tasks: TeamTask[] = [];
      if (blogInfo)
        tasks.push({
          title: "정보성 블로그 원고",
          steps: ["주제·검색 키워드 선정", "원고 작성·검수"],
          deliverable: `정보성 ${blogInfo}편`,
          priority: "높음",
        });
      if (blogClin)
        tasks.push({
          title: "임상 블로그 원고",
          steps: ["증례·진료 내용 정리", "원고 작성·검수"],
          deliverable: `임상 ${blogClin}편`,
          priority: "높음",
        });
      if (!tasks.length)
        tasks.push({
          title: "블로그 원고 작성",
          steps: ["주제·키워드 선정", "원고 작성·검수"],
          deliverable: "계약 편수 발행",
          priority: "높음",
        });
      return {
        team: "블로그",
        mission: `${target} 블로그 원고를 작성·검수합니다.`,
        tasks,
        collaboration: "원고 확정 후 디자인팀에 썸네일 의뢰",
      };
    },
    디자인: () => {
      const tasks: TeamTask[] = [];
      if (blogTotal)
        tasks.push({
          title: "블로그 썸네일·이미지",
          steps: ["주제별 썸네일 시안", "본문 이미지 정리"],
          deliverable: `썸네일 ${blogTotal}종`,
          priority: "높음",
        });
      if (viralLabels.length)
        tasks.push({
          title: "바이럴·이벤트 시각물",
          steps: ["카드뉴스·배너 시안", "채널 규격 리사이즈"],
          deliverable: "콘텐츠 시각물",
          priority: "보통",
        });
      if (!tasks.length)
        tasks.push({
          title: "콘텐츠 시각물 제작",
          steps: ["시안 작업", "규격별 출력"],
          deliverable: "콘텐츠 시각물",
          priority: "보통",
        });
      return {
        team: "디자인",
        mission: `${target} 콘텐츠·채널 시각물을 제작합니다.`,
        tasks,
        collaboration: "블로그팀 원고 확정 후 착수, 시안은 웹퍼블리셔팀에 전달",
      };
    },
    웹퍼블리셔: () => {
      const tasks: TeamTask[] = [];
      if (placeKw)
        tasks.push({
          title: "플레이스·홈페이지 반영",
          steps: ["신규 콘텐츠 게시", "정보·링크 동선 점검"],
          deliverable: "채널 반영 완료",
          priority: "보통",
        });
      if (!tasks.length)
        tasks.push({
          title: "채널 반영·점검",
          steps: ["신규 콘텐츠 게시", "동선 점검"],
          deliverable: "채널 반영 완료",
          priority: "보통",
        });
      return {
        team: "웹퍼블리셔",
        mission: `${target} 콘텐츠를 채널에 반영합니다.`,
        tasks,
        collaboration: "디자인팀 시안 수령 후 착수",
      };
    },
    영상: () => ({
      team: "영상",
      mission: `${target} 숏폼·릴스를 촬영·편집합니다.`,
      tasks: [
        {
          title: "숏폼·릴스 제작",
          steps: ["구성안 확정", "촬영·편집·자막"],
          deliverable: "숏폼 콘텐츠",
          priority: "보통",
        },
      ],
      collaboration: "마케팅팀 메시지 수령 후 착수",
    }),
  };
  const parts: string[] = [];
  if (blogTotal) parts.push(`블로그 ${blogTotal}편`);
  if (placeKw) parts.push(`플레이스 ${placeKw}개`);
  if (viralLabels.length) parts.push(`바이럴·리뷰`);
  if (hasBooking) parts.push(`예약 관리`);
  const overview = `${target} 실행(${parts.join("·") || "계약 항목"})을 팀별 업무로 분배했습니다. 블로그팀이 원고를, 디자인팀이 시각물을, 마케팅팀이 채널·순위·예약을 운영합니다.`;
  return {
    clinicName: report.dataset.clinicName,
    targetMonth: target,
    overview,
    teams: teams.map((k) => make[k]()),
    source: "fallback",
    warnings: [],
    generatedAt: new Date().toISOString(),
  };
}
