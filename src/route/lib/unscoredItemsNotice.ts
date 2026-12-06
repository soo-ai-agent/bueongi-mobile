import { SafetyItemName } from "../../common/enums/route";
import { SafetyFacilityLabel } from "../enums/safetyFacility";

const ITEM_LABELS: Record<SafetyItemName, SafetyFacilityLabel> = {
  [SafetyItemName.CCTV]: SafetyFacilityLabel.CCTV,
  [SafetyItemName.LAMP]: SafetyFacilityLabel.LIGHTING,
  [SafetyItemName.BELL]: SafetyFacilityLabel.BELL,
  [SafetyItemName.SAFEHOUSE]: SafetyFacilityLabel.SAFEHOUSE,
  [SafetyItemName.POLICE]: SafetyFacilityLabel.POLICE,
  [SafetyItemName.SAFE_PATH]: SafetyFacilityLabel.SAFE_PATH,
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
