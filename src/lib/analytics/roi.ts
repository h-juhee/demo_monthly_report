import type { RoiScenario } from "@/types/report";
export interface RoiInputs {
  implantUnitPrice: number;
  recentNaverNew: number;
}
const ORTHO_ASSUMED_PRICE = 3500000;
export function buildRoiScenarios(inp: RoiInputs): RoiScenario[] {
  const implantPrice = Math.round(inp.implantUnitPrice) || 1400000;
  const naverAdded = Math.max(8, Math.round(inp.recentNaverNew * 0.8));
  const scA: RoiScenario = {
    label: "네이버 검색·플레이스 강화",
    assumptionNewPatients: naverAdded,
    unitPrice: implantPrice,
    conversionRate: 0.12,
    monthlyAddedRevenue: Math.round(naverAdded * 0.12 * implantPrice),
    note: `최근 네이버 자연유입(신환 ${inp.recentNaverNew}명)을 마케팅으로 확대한다고 가정. 유입 중 12%가 임플란트로 전환(실측 객단가 적용).`,
  };
  const orthoAdded = 4;
  const scB: RoiScenario = {
    label: "교정 신규 카테고리 개시",
    assumptionNewPatients: orthoAdded,
    unitPrice: ORTHO_ASSUMED_PRICE,
    conversionRate: 0.5,
    monthlyAddedRevenue: Math.round(orthoAdded * 0.5 * ORTHO_ASSUMED_PRICE),
    note: `현재 0건인 교정 상담을 디지털로 월 ${orthoAdded}건 창출, 50% 시작 가정. 교정 객단가는 전국 평균 가정값(${ORTHO_ASSUMED_PRICE.toLocaleString()}원).`,
  };
  const scC: RoiScenario = {
    label: "통합 디지털 패키지 (A+B)",
    assumptionNewPatients: naverAdded + orthoAdded,
    unitPrice: 0,
    conversionRate: 0,
    monthlyAddedRevenue: scA.monthlyAddedRevenue + scB.monthlyAddedRevenue,
    note: "검색 강화와 교정 개시를 동시 진행할 때의 합산 예상치.",
  };
  return [scA, scB, scC];
}
