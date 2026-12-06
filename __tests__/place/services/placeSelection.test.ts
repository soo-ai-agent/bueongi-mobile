import AsyncStorage from "@react-native-async-storage/async-storage";
import { PlaceSearchMode } from "../../../src/common/enums/navigation";
import { OriginSource } from "../../../src/common/enums/route";
import type { CarriedOrigin, NativeDestination, RouteOrigin } from "../../../src/common/types/types";
import { loadSelectedDestination, readHomeAddress } from "../../../src/place/api/placeStorage";
import { HomeAddressStatus } from "../../../src/place/enums/place";
import { selectSearchedPlace } from "../../../src/place/services/placeSelection";
import type { PlaceSelectionNavigation } from "../../../src/place/services/placeSelection";

const PLACE: NativeDestination = { name: "서울역", address: "서울 용산구", lat: 37.55, lng: 126.97 };
const GPS_ORIGIN: CarriedOrigin = { source: OriginSource.GPS, position: { lat: 37.5, lng: 127.03 } };

const goToRouteComparisonWithOrigin: jest.Mock<void, [RouteOrigin]> = jest.fn();
const goToRouteComparison: jest.Mock<void, [NativeDestination, CarriedOrigin]> = jest.fn();
const goToHomeSetup: jest.Mock<void, [NativeDestination]> = jest.fn();
const navigation: PlaceSelectionNavigation = { goToRouteComparisonWithOrigin, goToRouteComparison, goToHomeSetup };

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

  it("집 주소 검색이면 저장하지 않고 고른 장소를 집 주소 등록 화면에 넘긴다", async () => {
    await selectSearchedPlace(PLACE, { mode: PlaceSearchMode.HOME }, navigation);

    expect(goToHomeSetup).toHaveBeenCalledWith(PLACE);
    expect(await readHomeAddress()).toEqual({ status: HomeAddressStatus.NONE });
    expect(goToRouteComparison).not.toHaveBeenCalled();
  });

  it("목적지 검색이면 목적지로 기억하고, 넘겨받은 출발지와 함께 경로 비교로 간다", async () => {
    await selectSearchedPlace(
      PLACE, { mode: PlaceSearchMode.DESTINATION, origin: GPS_ORIGIN, keyword: "" }, navigation,
    );

    expect(await loadSelectedDestination()).toEqual({ isSelected: true, destination: PLACE });
    expect(goToRouteComparison).toHaveBeenCalledWith(PLACE, GPS_ORIGIN);
  });
});
