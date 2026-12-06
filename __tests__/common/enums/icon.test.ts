import Ionicons from "@expo/vector-icons/Ionicons";
import { IconName } from "../../../src/common/enums/icon";

describe("IconName", () => {
  it("모든 값이 Ionicons 글리프 이름이다", () => {
    const missing: string[] = Object.values(IconName).filter((name: string) => !(name in Ionicons.glyphMap));
    expect(missing).toEqual([]);
  });
});
