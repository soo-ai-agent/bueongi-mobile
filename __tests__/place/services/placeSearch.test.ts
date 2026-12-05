import { PlaceSearchMode } from "../../../src/common/enums/navigation";
import { OriginSource } from "../../../src/common/enums/route";
import { PlaceSearchStatus } from "../../../src/place/enums/placeSearch";
import { judgePlaceSearchStatus, searchPlaceholderOf } from "../../../src/place/services/placeSearch";
import type { PlaceSearchProgress } from "../../../src/place/services/placeSearch";

const IDLE: PlaceSearchProgress = {
  keywordLength: 2, resultCount: 0, isSearching: false, hasSearchFailed: false, isSearchUnavailable: false
};

describe("장소 검색 상태 판정", () => {
  it("한 글자 검색어는 검색하지 않으므로 결과 없음이 아니라 검색어가 짧은 상태다", () => {
    expect(judgePlaceSearchStatus({ ...IDLE, keywordLength: 1 })).toBe(PlaceSearchStatus.KEYWORD_TOO_SHORT);
  });

  it("검색어가 짧으면 앞선 검색의 결과가 남아 있어도 결과를 보여 주지 않는다", () => {
    const status: PlaceSearchStatus = judgePlaceSearchStatus({ ...IDLE, keywordLength: 1, resultCount: 2 });
    expect(status).toBe(PlaceSearchStatus.KEYWORD_TOO_SHORT);
  });

  it("결과가 있으면 다시 찾는 중이거나 실패했어도 결과를 보여 준다", () => {
    const status: PlaceSearchStatus = judgePlaceSearchStatus({
      ...IDLE, resultCount: 2, isSearching: true, hasSearchFailed: true
    });
    expect(status).toBe(PlaceSearchStatus.FOUND);
  });

  it("서버가 장소 검색을 못 쓰는 상태는 일반 실패보다 먼저 알린다", () => {
    const status: PlaceSearchStatus = judgePlaceSearchStatus({
      ...IDLE, hasSearchFailed: true, isSearchUnavailable: true
    });
    expect(status).toBe(PlaceSearchStatus.UNAVAILABLE);
  });

  it("실패한 뒤 다시 시도하는 동안에도 실패 안내를 유지한다", () => {
    const status: PlaceSearchStatus = judgePlaceSearchStatus({ ...IDLE, hasSearchFailed: true, isSearching: true });
    expect(status).toBe(PlaceSearchStatus.FAILED);
  });

  it("결과 없이 찾는 중이면 검색 중이다", () => {
    expect(judgePlaceSearchStatus({ ...IDLE, isSearching: true })).toBe(PlaceSearchStatus.SEARCHING);
  });

  it("다 찾았는데 결과가 없으면 결과 없음이다", () => {
    expect(judgePlaceSearchStatus(IDLE)).toBe(PlaceSearchStatus.NOT_FOUND);
  });
});

describe("검색창 안내 문구", () => {
  it("출발지 검색이 저장할 이름보다 앞선다", () => {
    expect(searchPlaceholderOf({ mode: PlaceSearchMode.ORIGIN })).toBe("출발지로 지정할 장소 검색");
  });

  it("저장할 이름이 있으면 그 이름으로 안내한다", () => {
    expect(searchPlaceholderOf({ mode: PlaceSearchMode.SAVE_AS, savedPlaceId: "home", label: "집" }))
      .toBe("집(으)로 등록할 장소 검색");
  });

  it("둘 다 아니면 기본 문구다", () => {
    expect(searchPlaceholderOf({ mode: PlaceSearchMode.DESTINATION, origin: { source: OriginSource.NONE }, keyword: "" }))
      .toBe("장소, 버스, 지하철역 검색");
  });
});
