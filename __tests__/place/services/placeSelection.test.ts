import AsyncStorage from "@react-native-async-storage/async-storage";
import { PlaceSearchMode } from "../../../src/common/enums/navigation";
import { OriginSource } from "../../../src/common/enums/route";
import type { CarriedOrigin, NativeDestination, RouteOrigin } from "../../../src/common/types/types";
import { notify } from "../../../src/common/lib/notify";
import { loadSelectedDestination, readHomeAddress } from "../../../src/place/api/placeStorage";
import { HomeAddressStatus, PlaceResultMessages } from "../../../src/place/enums/place";
import { selectSearchedPlace } from "../../../src/place/services/placeSelection";
import type { PlaceSelectionNavigation } from "../../../src/place/services/placeSelection";

const PLACE: NativeDestination = { name: "서울역", address: "서울 용산구", lat: 37.55, lng: 126.97 };
const GPS_ORIGIN: CarriedOrigin = { source: OriginSource.GPS, position: { lat: 37.5, lng: 127.03 } };

const goToRouteComparisonWithOrigin: jest.Mock<void, [RouteOrigin]> = jest.fn();
const goToRouteComparison: jest.Mock<void, [NativeDestination, CarriedOrigin]> = jest.fn();
const goBack: jest.Mock<void, []> = jest.fn();
const navigation: PlaceSelectionNavigation = { goToRouteComparisonWithOrigin, goToRouteComparison, goBack };

beforeEach(async () => {
  await AsyncStorage.clear();
  jest.clearAllMocks();
});

describe("검색한 장소를 골랐을 때", () => {
  it("출발지 검색이면 고른 장소의 이름을 단 출발지로 경로 비교에 돌아간다", async () => {
    await selectSearchedPlace(PLACE, { mode: PlaceSearchMode.ORIGIN }, navigation);

    expect(goToRouteComparisonWithOrigin).toHaveBeenCalledWith({
      source: OriginSource.CHOSEN, position: { lat: 37.55, lng: 126.97 }, name: "서울역"
    });
    expect(await loadSelectedDestination()).toEqual({ isSelected: false });
  });

  it("집 주소 검색이면 집 주소로 저장하고 돌아간다", async () => {
    expect(await readHomeAddress()).toEqual({ status: HomeAddressStatus.NONE });

    await selectSearchedPlace(PLACE, { mode: PlaceSearchMode.HOME }, navigation);

    expect(await readHomeAddress()).toEqual({ status: HomeAddressStatus.REGISTERED, place: PLACE });
    expect(goBack).toHaveBeenCalledTimes(1);
    expect(goToRouteComparison).not.toHaveBeenCalled();
  });

  it("저장에 실패하면 저장 공간 문제라고 알리고 검색 화면에 남는다", async () => {
    const infoSpy: jest.SpyInstance = jest.spyOn(notify, "info").mockImplementationOnce(() => {});
    jest.spyOn(AsyncStorage, "setItem").mockRejectedValueOnce(new Error("저장 공간 부족"));

    await selectSearchedPlace(PLACE, { mode: PlaceSearchMode.HOME }, navigation);

    expect(infoSpy).toHaveBeenCalledWith(PlaceResultMessages.SAVE_FAILED);
    expect(goBack).not.toHaveBeenCalled();
  });

  it("목적지 검색이면 목적지로 기억하고, 넘겨받은 출발지와 함께 경로 비교로 간다", async () => {
    await selectSearchedPlace(
      PLACE, { mode: PlaceSearchMode.DESTINATION, origin: GPS_ORIGIN, keyword: "" }, navigation,
    );

    expect(await loadSelectedDestination()).toEqual({ isSelected: true, destination: PLACE });
    expect(goToRouteComparison).toHaveBeenCalledWith(PLACE, GPS_ORIGIN);
  });
});
