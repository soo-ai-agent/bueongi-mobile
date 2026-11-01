import type { SafetyItemName } from "../../common/types/types";

const ITEM_LABELS: Record<SafetyItemName, string> = {
  cctv: "CCTV",
  lamp: "조명",
  bell: "비상벨",
  safehouse: "안심지킴이집",
  police: "치안시설",
  safePath: "안심귀갓길",
};

export function buildUnscoredItemsNotice(unscoredItems: SafetyItemName[]): string {
  if (unscoredItems.length === 0) {
    return "";
  }
  const labels: string[] = [];
  for (const item of unscoredItems) {
    labels.push(ITEM_LABELS[item]);
  }
  return `이 지역은 ${labels.join("·")} 위치가 공공 데이터로 제공되지 않아, 나머지 시설만 안전 점수에 반영됐어요.`;
}
