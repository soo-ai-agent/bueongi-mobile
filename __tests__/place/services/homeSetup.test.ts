import AsyncStorage from "@react-native-async-storage/async-storage";
import { UserLocationStatus } from "../../../src/common/enums/location";
import { MapMarkerType } from "../../../src/common/enums/map";
import { notify } from "../../../src/common/lib/notify";
import type { NativeDestination } from "../../../src/common/types/types";
import { DEFAULT_MAP_CENTER } from "../../../src/map/enums/map";
import { readHomeAddress } from "../../../src/place/api/placeStorage";
import { HomeAddressStatus, PlaceResultMessages } from "../../../src/place/enums/place";
import { homeAddressOf, homeSetupViewOf, saveHomeAddress } from "../../../src/place/services/homeSetup";
import type { HomeSetupView } from "../../../src/place/types/place";

const PLACE: NativeDestination = { name: "망원동 주민센터", address: "서울 마포구 망원동", lat: 37.556, lng: 126.905 };

beforeEach(async () => {
  await AsyncStorage.clear();
  jest.restoreAllMocks();
});

describe("집 주소 등록 화면", () => {
  it("고른 곳이 없으면 현재 위치를 보여 주고 저장을 막는다", () => {
    const view: HomeSetupView = homeSetupViewOf({ isSelected: false }, { status: UserLocationStatus.WAITING });

    expect(view).toMatchObject({ center: DEFAULT_MAP_CENTER, markers: [], canSave: false });
  });

  it("고른 곳이 있으면 그곳에 핀을 찍고 주소를 보여 준다", () => {
    const view: HomeSetupView = homeSetupViewOf(
      { isSelected: true, destination: PLACE }, { status: UserLocationStatus.WAITING },
    );

    expect(view).toMatchObject({ center: PLACE, address: "서울 마포구 망원동", canSave: true });
    expect(view.markers.map((marker) => marker.type)).toEqual([MapMarkerType.END]);
  });
});

describe("집 주소 저장", () => {
  it("이름은 집으로 하고, 상세 주소를 주소 뒤에 붙인다", () => {
    expect(homeAddressOf(PLACE, " 101동 202호 ")).toEqual({
      name: "집", address: "서울 마포구 망원동 101동 202호", lat: 37.556, lng: 126.905,
    });
  });

  it("주소가 없는 장소는 장소 이름을 주소로 쓴다", () => {
    expect(homeAddressOf({ ...PLACE, address: "" }, "").address).toBe("망원동 주민센터");
  });

  it("저장하면 집 주소로 남기고 끝났다고 알린다", async () => {
    const onSaved: jest.Mock<void, []> = jest.fn();

    await saveHomeAddress({ isSelected: true, destination: PLACE }, "", onSaved);

    expect(await readHomeAddress()).toEqual({
      status: HomeAddressStatus.REGISTERED, place: { ...PLACE, name: "집" },
    });
    expect(onSaved).toHaveBeenCalledTimes(1);
  });

  it("저장에 실패하면 저장 공간 문제라고 알리고 화면에 남는다", async () => {
    const onSaved: jest.Mock<void, []> = jest.fn();
    const infoSpy: jest.SpyInstance = jest.spyOn(notify, "info").mockImplementationOnce(() => {});
    jest.spyOn(AsyncStorage, "setItem").mockRejectedValueOnce(new Error("저장 공간 부족"));

    await saveHomeAddress({ isSelected: true, destination: PLACE }, "", onSaved);

    expect(infoSpy).toHaveBeenCalledWith(PlaceResultMessages.SAVE_FAILED);
    expect(onSaved).not.toHaveBeenCalled();
  });

  it("고른 곳이 없으면 아무것도 저장하지 않는다", async () => {
    const onSaved: jest.Mock<void, []> = jest.fn();

    await saveHomeAddress({ isSelected: false }, "101동", onSaved);

    expect(await readHomeAddress()).toEqual({ status: HomeAddressStatus.NONE });
    expect(onSaved).not.toHaveBeenCalled();
  });
});
