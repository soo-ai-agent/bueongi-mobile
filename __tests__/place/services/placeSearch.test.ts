import { PlaceSearchMode } from "../../../src/common/enums/navigation";
import { OriginSource } from "../../../src/common/enums/route";
import { UserLocationStatus } from "../../../src/common/enums/location";
import type { CarriedOrigin, NativeDestination, UserLocation } from "../../../src/common/types/types";
import { PlaceSearchStatus } from "../../../src/place/enums/placeSearch";
import {
  judgePlaceSearchStatus, placeDistanceOf, placeSearchModeViewOf
} from "../../../src/place/services/placeSearch";
import type { PlaceSearchProgress } from "../../../src/place/services/placeSearch";

const NO_ORIGIN: CarriedOrigin = { source: OriginSource.NONE };
const IDLE: PlaceSearchProgress = {
  keyword: "강남", searchedKeyword: "강남", resultCount: 0, isSearching: false, hasSearchFailed: false,
  isSearchUnavailable: false
};

describe("장소 검색 상태 판정", () => {
  it("한 글자 검색어는 검색하지 않으므로 결과 없음이 아니라 검색어가 짧은 상태다", () => {
    expect(judgePlaceSearchStatus({ ...IDLE, keyword: "강" })).toBe(PlaceSearchStatus.KEYWORD_TOO_SHORT);
  });

  it("검색어가 짧으면 앞선 검색의 결과가 남아 있어도 결과를 보여 주지 않는다", () => {
    const status: PlaceSearchStatus = judgePlaceSearchStatus({ ...IDLE, keyword: "강", resultCount: 2 });
    expect(status).toBe(PlaceSearchStatus.KEYWORD_TOO_SHORT);
  });

  it("결과가 있으면 다시 찾는 중이거나 실패했어도 결과를 보여 준다", () => {
    const status: PlaceSearchStatus = judgePlaceSearchStatus({
      ...IDLE, resultCount: 2, isSearching: true, hasSearchFailed: true
    });
    expect(status).toBe(PlaceSearchStatus.FOUND);
  });

  it("입력한 검색어와 결과가 속한 검색어가 다르면 앞선 결과나 실패 대신 검색 중이다", () => {
    const status: PlaceSearchStatus = judgePlaceSearchStatus({
      ...IDLE, keyword: "강남역", resultCount: 2, hasSearchFailed: true
    });
    expect(status).toBe(PlaceSearchStatus.SEARCHING);
  });

  it("서버가 장소 검색을 못 쓰는 상태는 일반 실패보다 먼저 알린다", () => {
    const status: PlaceSearchStatus = judgePlaceSearchStatus({
      ...IDLE, hasSearchFailed: true, isSearchUnavailable: true
    });
    expect(status).toBe(PlaceSearchStatus.UNAVAILABLE);
  });

  it("실패한 뒤 다시 시도하는 동안에는 검색 중이다", () => {
    const status: PlaceSearchStatus = judgePlaceSearchStatus({ ...IDLE, hasSearchFailed: true, isSearching: true });
    expect(status).toBe(PlaceSearchStatus.SEARCHING);
  });

  it("결과 없이 찾는 중이면 검색 중이다", () => {
    expect(judgePlaceSearchStatus({ ...IDLE, isSearching: true })).toBe(PlaceSearchStatus.SEARCHING);
  });

  it("다 찾았는데 결과가 없으면 결과 없음이다", () => {
    expect(judgePlaceSearchStatus(IDLE)).toBe(PlaceSearchStatus.NOT_FOUND);
  });
});

describe("검색창 안내 문구", () => {
  it("출발지 검색은 출발지 문구다", () => {
    expect(placeSearchModeViewOf({ mode: PlaceSearchMode.ORIGIN }).placeholder)
      .toBe("출발지로 지정할 장소 검색");
  });

  it("집 주소 검색은 집 주소 문구이고, 목적지 검색일 때만 넘겨받은 검색어로 시작한다", () => {
    expect(placeSearchModeViewOf({ mode: PlaceSearchMode.HOME }))
      .toEqual({ placeholder: "집 주소를 검색하세요", initialKeyword: "" });
    expect(placeSearchModeViewOf({ mode: PlaceSearchMode.DESTINATION, origin: NO_ORIGIN, keyword: "강남" }))
      .toMatchObject({ initialKeyword: "강남" });
  });

  it("둘 다 아니면 기본 문구다", () => {
    expect(placeSearchModeViewOf({ mode: PlaceSearchMode.DESTINATION, origin: NO_ORIGIN, keyword: "" }).placeholder)
      .toBe("어디로 갈까요?");
  });
});

describe("검색 결과의 거리", () => {
  const SEOUL_STATION: NativeDestination = { name: "서울역", address: "서울 용산구", lat: 37.5547, lng: 126.9706 };

  it("현재 위치를 알면 거기서부터의 거리를 적는다", () => {
    const here: UserLocation = {
      status: UserLocationStatus.LOCATED, position: { lat: 37.5665, lng: 126.978 }, isMoving: false, failureMessage: "",
    };

    expect(placeDistanceOf(here, SEOUL_STATION)).toBe("1.5km");
  });

  it("현재 위치를 모르면 거리를 비운다", () => {
    expect(placeDistanceOf({ status: UserLocationStatus.WAITING }, SEOUL_STATION)).toBe("");
  });
});
