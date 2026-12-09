import AsyncStorage from "@react-native-async-storage/async-storage";
import { PlaceSearchMode } from "../../../src/common/enums/navigation";
import { OriginSource } from "../../../src/common/enums/route";
import type { GivenOrigin, NativeDestination, RouteOrigin } from "../../../src/common/types/types";
import { loadPickedDestination, readHomeAddress } from "../../../src/place/api/placeStorage";
import { HomeAddressStatus } from "../../../src/place/enums/place";
import { pickSearchedPlace } from "../../../src/place/services/placePick";
import type { PlacePickNavigation } from "../../../src/place/services/placePick";

const PLACE: NativeDestination = { name: "서울역", address: "서울 용산구", lat: 37.55, lng: 126.97 };
const GPS_ORIGIN: GivenOrigin = { source: OriginSource.GPS, position: { lat: 37.5, lng: 127.03 } };

const goToRouteCompareWithOrigin: jest.Mock<void, [RouteOrigin]> = jest.fn();
const goToRouteCompare: jest.Mock<void, [NativeDestination, GivenOrigin]> = jest.fn();
const goToHomeSetup: jest.Mock<void, [NativeDestination]> = jest.fn();
const navigation: PlacePickNavigation = { goToRouteCompareWithOrigin, goToRouteCompare, goToHomeSetup };

beforeEach(async () => {
  await AsyncStorage.clear();
  jest.clearAllMocks();
});

describe("검색한 장소를 골랐을 때", () => {
  it("출발지 검색이면 고른 장소의 이름을 단 출발지로 경로 비교에 돌아간다", async () => {
    await pickSearchedPlace(PLACE, { mode: PlaceSearchMode.ORIGIN }, navigation);

    expect(goToRouteCompareWithOrigin).toHaveBeenCalledWith({
      source: OriginSource.PICKED, position: { lat: 37.55, lng: 126.97 }, name: "서울역"
    });
    expect(await loadPickedDestination()).toEqual({ isPicked: false });
  });

  it("집 주소 검색이면 저장하지 않고 고른 장소를 집 주소 등록 화면에 넘긴다", async () => {
    await pickSearchedPlace(PLACE, { mode: PlaceSearchMode.HOME }, navigation);

    expect(goToHomeSetup).toHaveBeenCalledWith(PLACE);
    expect(await readHomeAddress()).toEqual({ status: HomeAddressStatus.NONE });
    expect(goToRouteCompare).not.toHaveBeenCalled();
  });

  it("목적지 검색이면 목적지로 기억하고, 넘겨받은 출발지와 함께 경로 비교로 간다", async () => {
    await pickSearchedPlace(
      PLACE, { mode: PlaceSearchMode.DESTINATION, origin: GPS_ORIGIN, keyword: "" }, navigation,
    );

    expect(await loadPickedDestination()).toEqual({ isPicked: true, destination: PLACE });
    expect(goToRouteCompare).toHaveBeenCalledWith(PLACE, GPS_ORIGIN);
  });
});
