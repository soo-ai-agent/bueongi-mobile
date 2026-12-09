import AsyncStorage from "@react-native-async-storage/async-storage";
import { UserLocationStatus } from "../../../src/common/enums/location";
import { notify } from "../../../src/common/lib/notify";
import type { NativeDestination, UserLocation } from "../../../src/common/types/types";
import { DEFAULT_MAP_CENTER } from "../../../src/map/enums/map";
import type { MapCenterPick } from "../../../src/map/types/map";
import { readHomeAddress } from "../../../src/place/api/placeStorage";
import { HomeSetupLabel } from "../../../src/place/enums/homeSetup";
import { HomeAddressStatus, PlaceResultMessages } from "../../../src/place/enums/place";
import {
  getHomeAddress, getHomeSetupCenter, getHomeSetupMapKey, getHomeSetupSearchText, getHomeSetupView, saveHomeAddress
} from "../../../src/place/services/homeSetup";
import type { HomeSetupPick } from "../../../src/place/types/place";

const PLACE: NativeDestination = { name: "망원동 주민센터", address: "서울 마포구 망원동", lat: 37.556, lng: 126.905 };
const CENTER: MapCenterPick = { lat: 37.556, lng: 126.905, address: "서울 마포구 망원동 1" };
const PICKED: HomeSetupPick = { isPicked: true, center: CENTER };
const PICKED_WITHOUT_ADDRESS: HomeSetupPick = { isPicked: true, center: { ...CENTER, address: "" } };
const HOME: NativeDestination = { name: "집", address: "서울 마포구 망원동 1", lat: 37.556, lng: 126.905 };

beforeEach(async () => {
  await AsyncStorage.clear();
  jest.restoreAllMocks();
});

describe("집 주소 등록 지도", () => {
  it("검색으로 고른 곳이 없으면 현재 위치에서, 위치를 모르면 기본 위치에서 시작한다", () => {
    const located: UserLocation = {
      status: UserLocationStatus.LOCATED, position: { lat: 37.5, lng: 127 }, isMoving: false, failureMessage: "",
    };

    const waiting: UserLocation = { status: UserLocationStatus.WAITING };

    expect(getHomeSetupCenter({ isPicked: false }, waiting)).toEqual(DEFAULT_MAP_CENTER);
    expect(getHomeSetupCenter({ isPicked: false }, located)).toEqual({ lat: 37.5, lng: 127 });
  });

  it("검색으로 고른 곳이 있으면 그곳으로 지도를 옮기고 검색창에 이름을 보여 준다", () => {
    const destinationPick: { isPicked: true; destination: NativeDestination } = { isPicked: true, destination: PLACE };

    expect(getHomeSetupCenter(destinationPick, { status: UserLocationStatus.WAITING })).toBe(PLACE);
    expect(getHomeSetupSearchText(destinationPick)).toBe("망원동 주민센터");
    expect(getHomeSetupMapKey(destinationPick)).not.toBe(getHomeSetupMapKey({ isPicked: false }));
  });

  it("검색 전에는 검색창에 안내 문구를 보여 준다", () => {
    expect(getHomeSetupSearchText({ isPicked: false })).toBe(HomeSetupLabel.SEARCH_PLACEHOLDER);
  });
});

describe("집 주소 등록 화면", () => {
  it("지도 가운데 주소를 받기 전에는 확인 중이라고 하고 저장을 막는다", () => {
    expect(getHomeSetupView({ isPicked: false })).toEqual({
      address: HomeSetupLabel.ADDRESS_LOADING, addressHint: HomeSetupLabel.ADDRESS_HINT, canSave: false,
    });
  });

  it("지도 가운데 주소를 보여 주고 저장을 연다", () => {
    expect(getHomeSetupView(PICKED)).toEqual({
      address: "서울 마포구 망원동 1", addressHint: HomeSetupLabel.ADDRESS_HINT, canSave: true,
    });
  });

  it("주소를 찾지 못한 자리는 지도를 움직이라고 안내하고 저장을 막는다", () => {
    expect(getHomeSetupView(PICKED_WITHOUT_ADDRESS)).toEqual({
      address: HomeSetupLabel.ADDRESS_FAILED, addressHint: HomeSetupLabel.ADDRESS_FAILED_HINT, canSave: false,
    });
  });
});

describe("집 주소 저장", () => {
  it("이름은 집으로 하고, 상세 주소를 주소 뒤에 붙인다", () => {
    expect(getHomeAddress(CENTER, " 101동 202호 ")).toEqual({ ...HOME, address: "서울 마포구 망원동 1 101동 202호" });
  });

  it("저장하면 집 주소로 남기고 끝났다고 알린다", async () => {
    const onSaved: jest.Mock<void, []> = jest.fn();

    await saveHomeAddress(PICKED, "", onSaved);

    expect(await readHomeAddress()).toEqual({ status: HomeAddressStatus.SAVED, place: HOME });
    expect(onSaved).toHaveBeenCalledTimes(1);
  });

  it("저장에 실패하면 저장 공간 문제라고 알리고 화면에 남는다", async () => {
    const onSaved: jest.Mock<void, []> = jest.fn();
    const infoSpy: jest.SpyInstance = jest.spyOn(notify, "information").mockImplementationOnce(() => {});
    jest.spyOn(AsyncStorage, "setItem").mockRejectedValueOnce(new Error("저장 공간 부족"));

    await saveHomeAddress(PICKED, "", onSaved);

    expect(infoSpy).toHaveBeenCalledWith(PlaceResultMessages.SAVE_FAILED);
    expect(onSaved).not.toHaveBeenCalled();
  });

  it.each([
    ["주소를 받기 전", { isPicked: false } as HomeSetupPick],
    ["주소를 찾지 못한 자리", PICKED_WITHOUT_ADDRESS],
  ])("%s에는 아무것도 저장하지 않는다", async (_name: string, pick: HomeSetupPick) => {
    const onSaved: jest.Mock<void, []> = jest.fn();

    await saveHomeAddress(pick, "101동", onSaved);

    expect(await readHomeAddress()).toEqual({ status: HomeAddressStatus.NONE });
    expect(onSaved).not.toHaveBeenCalled();
  });
});
