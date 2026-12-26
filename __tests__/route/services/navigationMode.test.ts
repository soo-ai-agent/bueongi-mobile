import { NavigationMode } from "../../../src/route/enums/navigation";
import { getWalkResultTexts, getWalkResult } from "../../../src/route/services/walkResult";
import { getNavigationMode } from "../../../src/route/services/navigationMode";

const GOOD_ACCURACY: number = 20;
const BAD_ACCURACY: number = 150;

describe("안내 화면 상태", () => {
  it("도착 물음이 열려 있으면 다른 상태보다 먼저다", () => {
    expect(getNavigationMode({ isNearQuestionOpen: true, isRerouting: true, gpsRangeMeters: BAD_ACCURACY }))
      .toBe(NavigationMode.NEAR_DESTINATION);
  });

  it("재탐색 중이면 약한 신호보다 먼저 알린다", () => {
    expect(getNavigationMode({ isNearQuestionOpen: false, isRerouting: true, gpsRangeMeters: BAD_ACCURACY }))
      .toBe(NavigationMode.REROUTING);
  });

  it("위치 오차가 100m 를 넘으면 신호가 약하다고 보고, 아니면 평소 안내다", () => {
    expect(getNavigationMode({ isNearQuestionOpen: false, isRerouting: false, gpsRangeMeters: BAD_ACCURACY }))
      .toBe(NavigationMode.WEAK_GPS);
    expect(getNavigationMode({ isNearQuestionOpen: false, isRerouting: false, gpsRangeMeters: GOOD_ACCURACY }))
      .toBe(NavigationMode.GUIDING);
  });
});

describe("도착 통계", () => {
  it("걸린 시간은 분으로, 걸은 거리와 지나온 시설 수는 단위를 붙여 보여 준다", () => {
    expect(getWalkResultTexts(getWalkResult(0, 14 * 60_000, 1234, 56))).toEqual({
      duration: "14분", distance: "1.2km", safetySpots: "56곳",
    });
  });

  it("1분이 안 걸렸어도 1분으로 보여 준다", () => {
    expect(getWalkResult(0, 10_000, 30, 0).durationMinutes).toBe(1);
  });
});
