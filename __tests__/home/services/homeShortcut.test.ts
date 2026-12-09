import type { NativeDestination } from "../../../src/common/types/types";
import { HomeShortcutKind } from "../../../src/home/enums/homeSheet";
import { getHomeInsets } from "../../../src/home/services/homeInsets";
import { getHomeShortcut, openHomeShortcut } from "../../../src/home/services/homeShortcut";
import { HomeAddressStatus } from "../../../src/place/enums/place";
import type { HomeAddress } from "../../../src/place/types/place";

const HOME: NativeDestination = { name: "우리 집", address: "서울 중구", lat: 37.5, lng: 127 };
const LOADING: HomeAddress = { status: HomeAddressStatus.LOADING };
const NONE: HomeAddress = { status: HomeAddressStatus.NONE };
const SAVED: HomeAddress = { status: HomeAddressStatus.SAVED, place: HOME };

describe("홈 바로 가기", () => {
  it("집 주소가 없으면 등록을, 있으면 출발을 권하고, 읽는 중에는 숨긴다", () => {
    expect(getHomeShortcut(NONE)).toMatchObject({ kind: HomeShortcutKind.ADD, title: "집 주소를 등록해 주세요" });
    expect(getHomeShortcut(SAVED)).toMatchObject({ kind: HomeShortcutKind.GO, title: "집으로", place: HOME });
    expect(getHomeShortcut(LOADING).kind).toBe(HomeShortcutKind.NONE);
  });

  it("바로 가기 종류에 맞는 동작을 부른다", () => {
    const onGo: jest.Mock<void, [NativeDestination]> = jest.fn();
    const onAdd: jest.Mock<void, []> = jest.fn();
    openHomeShortcut(getHomeShortcut(NONE), { onGo, onAdd });
    openHomeShortcut(getHomeShortcut(SAVED), { onGo, onAdd });
    openHomeShortcut(getHomeShortcut(LOADING), { onGo, onAdd });
    expect(onAdd).toHaveBeenCalledTimes(1);
    expect(onGo).toHaveBeenCalledTimes(1);
    expect(onGo).toHaveBeenCalledWith(HOME);
  });

  it("지도는 시트 위 모서리 밑까지만 내려온다", () => {
    expect(getHomeInsets(10, 0).mapBottom).toBe(getHomeInsets(10, 0).bottomBoxInset);
    expect(getHomeInsets(10, 124).mapBottom).toBe(getHomeInsets(10, 0).bottomBoxInset + 100);
  });
});
