import { SafetyItemName } from "../../common/enums/route";

const ITEM_LABELS: Record<SafetyItemName, string> = {
  [SafetyItemName.CCTV]: "CCTV",
  [SafetyItemName.LAMP]: "조명",
  [SafetyItemName.BELL]: "비상벨",
  [SafetyItemName.SAFEHOUSE]: "안심지킴이집",
  [SafetyItemName.POLICE]: "치안시설",
  [SafetyItemName.SAFE_PATH]: "안심귀갓길",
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
