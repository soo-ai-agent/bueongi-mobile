import { HomeShortcutKind } from "../../../src/home/enums/homeSheet";
import { homeInsetsOf } from "../../../src/home/services/homeInsets";
import { homeShortcutsOf, openHomeShortcut, towardLabelOf } from "../../../src/home/services/homeShortcut";
import type { HomeShortcuts } from "../../../src/home/services/homeShortcut";
import type { SavedPlace } from "../../../src/place/types/place";

const HOME: SavedPlace = { id: "home", icon: "🏠", label: "집", place: { name: "", address: "", lat: 0, lng: 0 } };
const WORK: SavedPlace = {
  id: "work", icon: "💼", label: "회사", place: { name: "회사", address: "서울 중구", lat: 37.5, lng: 127 }
};

describe("홈 바로 가기", () => {
  it("받침에 맞는 조사를 붙인다", () => {
    expect(towardLabelOf("집")).toBe("집으로");
    expect(towardLabelOf("회사")).toBe("회사로");
    expect(towardLabelOf("교실")).toBe("교실로");
    expect(towardLabelOf("Gym")).toBe("Gym(으)로");
  });

  it("첫 장소가 등록 전이면 등록을, 등록됐으면 출발을 권한다", () => {
    const unregistered: HomeShortcuts = homeShortcutsOf([HOME, WORK]);
    expect(unregistered.primary.kind).toBe(HomeShortcutKind.REGISTER);
    expect(unregistered.others).toEqual([WORK]);
    expect(homeShortcutsOf([WORK, HOME])).toMatchObject({ primary: { kind: HomeShortcutKind.GO }, others: [] });
    expect(homeShortcutsOf([]).primary.kind).toBe(HomeShortcutKind.NONE);
  });

  it("바로 가기 종류에 맞는 동작을 부른다", () => {
    const onGo: jest.Mock<void, [SavedPlace]> = jest.fn();
    const onRegister: jest.Mock<void, [SavedPlace]> = jest.fn();
    openHomeShortcut(homeShortcutsOf([HOME]).primary, { onGo, onRegister });
    openHomeShortcut(homeShortcutsOf([WORK]).primary, { onGo, onRegister });
    expect(onRegister).toHaveBeenCalledWith(HOME);
    expect(onGo).toHaveBeenCalledWith(WORK);
  });

  it("지도는 시트 위 모서리 밑까지만 내려온다", () => {
    expect(homeInsetsOf(10, 0).mapBottom).toBe(homeInsetsOf(10, 0).dockBottom);
    expect(homeInsetsOf(10, 124).mapBottom).toBe(homeInsetsOf(10, 0).dockBottom + 100);
  });
});
