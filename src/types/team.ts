export const TEAM_KEYS = [
  "마케팅",
  "블로그",
  "디자인",
  "웹퍼블리셔",
  "영상",
] as const;
export type TeamKey = (typeof TEAM_KEYS)[number];
export const TEAM_META: Record<
  TeamKey,
  {
    label: string;
    emoji: string;
    accent: string;
    role: string;
  }
> = {
  마케팅: {
    label: "마케팅팀",
    emoji: "📣",
    accent: "#A23B72",
    role: "이벤트 기획·인스타그램·채널 운영·성과 관리",
  },
  블로그: {
    label: "블로그팀",
    emoji: "📝",
    accent: "#1F7A6D",
    role: "블로그 원고 작성·검색 키워드·콘텐츠 검수",
  },
  디자인: {
    label: "디자인팀",
    emoji: "🎨",
    accent: "#B8924A",
    role: "썸네일·배너·카드뉴스·상세페이지 시안",
  },
  웹퍼블리셔: {
    label: "웹퍼블리셔팀",
    emoji: "💻",
    accent: "#2563A6",
    role: "랜딩·이벤트 페이지 퍼블리싱, 예약·폼 동선",
  },
  영상: {
    label: "영상팀",
    emoji: "🎬",
    accent: "#B4541F",
    role: "릴스·숏폼 촬영·편집·자막",
  },
};
export interface TeamTask {
  title: string;
  steps: string[];
  deliverable: string;
  priority: "높음" | "보통";
}
export interface TeamPlan {
  team: TeamKey;
  mission: string;
  tasks: TeamTask[];
  collaboration?: string;
}
export interface TeamGuide {
  clinicName: string;
  targetMonth: string;
  overview: string;
  teams: TeamPlan[];
  source: "ai" | "fallback";
  warnings: string[];
  generatedAt: string;
}
