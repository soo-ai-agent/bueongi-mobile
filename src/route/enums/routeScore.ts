/**
 * 안심 점수가 실제로 무엇인지 화면에 그대로 적는다. 숫자는 백엔드 계산과 같아야 한다 —
 * 밀도 상한(SafetyScorer), 우회 예산(RouteCandidateCollector, 앱은 '안심'으로 요청),
 * 중복 병합 기준(RouteCandidateMerger).
 */
export enum RouteScoreMessages {
  DETAIL_SUMMARY = "안심 점수는 이 길의 1km당 시설 수로 매긴 값이에요.",
  TOGGLE_OPEN = "점수는 어떻게 매기나요?",
  TOGGLE_CLOSE = "설명 접기",
  DENSITY = "1km당 시설 수로 매겨요. 길이 길면 시설도 그만큼 많아야 점수가 올라서, 시설이 더 많은 길이 더 낮은 점수를 받기도 해요.",
  SATURATION = "항목마다 상한이 있어요. 1km당 CCTV 20대·조명 40개·비상벨 5개까지만 점수에 반영돼요.",
  DETOUR_BUDGET = "크게 도는 길은 후보에서 빠져요. 가장 짧은 길보다 35% 넘게 도는 길은 점수를 매기기 전에 제외해요.",
  MERGE = "거의 같은 길(85% 이상 겹침)은 하나로 묶어 보여 줘요.",
}

/** 후보가 몇 개였는지 그대로 적는다 — '가장 안전한 길'이 아니라 '받은 후보 중 높은 순서'다. */
export function routeCandidateSummaryMessage(candidateCount: number): string {
  return `이 구간에서 받은 후보 ${candidateCount}개 중 점수가 높은 순서예요.`;
}
