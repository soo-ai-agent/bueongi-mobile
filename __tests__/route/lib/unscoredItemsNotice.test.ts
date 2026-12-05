import { SafetyItemName } from "../../../src/common/enums/route";
import { buildUnscoredItemsNotice } from "../../../src/route/lib/unscoredItemsNotice";

describe("buildUnscoredItemsNotice", () => {
  it("자료 없는 항목들을 한국어 이름으로 이어 안내문을 만든다", () => {
    const notice: string = buildUnscoredItemsNotice([SafetyItemName.SAFEHOUSE, SafetyItemName.POLICE]);
    expect(notice).toBe(
      "이 지역은 안심지킴이집·치안시설 위치가 공공 데이터로 제공되지 않아, 나머지 시설만 안전 점수에 반영됐어요.",
    );
  });

  it("모든 항목에 자료가 있으면 빈 문자열을 낸다", () => {
    expect(buildUnscoredItemsNotice([])).toBe("");
  });
});
