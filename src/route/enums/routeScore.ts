/**
 * 안심 점수가 실제로 무엇인지 화면에 그대로 적는다. 숫자는 백엔드 계산과 같아야 한다 —
 * 밀도 상한(SafetyScorer), 우회 예산(RouteCandidateCollector, 앱은 '안심'으로 요청),
 * 중복 병합 기준(RouteCandidateMerger).
 */
export enum RouteScoreMessages {
  DETAIL_SUMMARY = "안심 점수는 1km에 안전 시설이 몇 개인지로 매겨져요.",
  TOGGLE_OPEN = "점수는 어떻게 매겨지나요?",
  TOGGLE_CLOSE = "설명 접기",
  DENSITY = "시설이 몇 개인지가 아니라 1km에 몇 개인지로 봐요. 그래서 길이 길면 시설이 더 많아도 점수가 낮을 수 있어요.",
  SATURATION = "시설이 아주 많아도 점수가 계속 오르지는 않아요. 1km에 CCTV 20대, 조명 40개, 비상벨 5개까지만 반영해요.",
  DETOUR_BUDGET = "너무 돌아가는 길은 후보에서 빼요. 가장 짧은 길보다 35% 넘게 길면 점수를 보기 전에 제외해요.",
  MERGE = "거의 같은 길은 하나만 보여 줘요. 85% 넘게 겹치면 같은 길로 봐요.",
}
