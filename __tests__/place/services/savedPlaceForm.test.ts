import { DEFAULT_SAVED_PLACE_ICON } from "../../../src/place/enums/savedPlaceForm";
import { savedPlaceIconOf, savedPlaceLabelOf } from "../../../src/place/services/savedPlaceForm";

describe("저장한 장소 입력값", () => {
  it("이모지를 비워 두면 기본 이모지를 쓴다", () => {
    expect(savedPlaceIconOf("   ")).toBe(DEFAULT_SAVED_PLACE_ICON);
  });

  it("이모지 앞뒤 공백은 뗀다", () => {
    expect(savedPlaceIconOf(" 🏋️ ")).toBe("🏋️");
  });

  it("이름 앞뒤 공백은 떼고, 공백뿐이면 빈 이름이다", () => {
    expect(savedPlaceLabelOf(" 헬스장 ")).toBe("헬스장");
    expect(savedPlaceLabelOf("   ")).toBe("");
  });
});
