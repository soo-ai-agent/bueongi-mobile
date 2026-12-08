import Ionicons from "@expo/vector-icons/Ionicons";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { IconName } from "../../../src/common/enums/icon";

const COMMUNITY_PREFIX: string = "mci:";

describe("IconName", () => {
  it("아이콘 없음을 뺀 모든 이름이 자기 아이콘 세트에 있다", () => {
    const drawnNames: string[] = Object.values(IconName).filter((name: string) => name !== IconName.NONE);
    const missing: string[] = drawnNames.filter((name: string) => {
      if (name.startsWith(COMMUNITY_PREFIX)) {
        return !(name.slice(COMMUNITY_PREFIX.length) in MaterialCommunityIcons.glyphMap);
      }
      return !(name in Ionicons.glyphMap);
    });
    expect(missing).toEqual([]);
  });

  it("같은 그림을 두 이름으로 두지 않는다", () => {
    const names: string[] = Object.values(IconName);
    expect(new Set<string>(names).size).toBe(names.length);
  });
});
