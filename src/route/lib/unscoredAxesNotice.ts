import type { SafetyAxisName } from "../../common/types/types";

const AXIS_LABELS: Record<SafetyAxisName, string> = {
  cctv: "CCTV",
  lamp: "조명",
  bell: "비상벨",
  safehouse: "안심지킴이집",
  police: "치안시설",
  safePath: "안심귀갓길",
};

/** 자료가 없는 축들을 "이 지역은 … 위치가 공공 데이터로 제공되지 않아 …" 안내문으로 만든다. 없으면 빈 문자열. */
export function buildUnscoredAxesNotice(unscoredAxes: SafetyAxisName[]): string {
  if (unscoredAxes.length === 0) {
    return "";
  }
  const labels: string[] = [];
  for (const axis of unscoredAxes) {
    labels.push(AXIS_LABELS[axis]);
  }
  return `이 지역은 ${labels.join("·")} 위치가 공공 데이터로 제공되지 않아, 나머지 시설만 안전 점수에 반영됐어요.`;
}
