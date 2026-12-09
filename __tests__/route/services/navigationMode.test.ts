import { MapMarkerType } from "../../../src/common/enums/map";
import { SafetyItemName } from "../../../src/common/enums/route";
import type { RouteMarker } from "../../../src/common/types/types";
import { NavigationMode } from "../../../src/route/enums/navigation";
import { getArrivalStatTexts, getArrivalStats } from "../../../src/route/services/arrivalStats";
import { getNavigationMode } from "../../../src/route/services/navigationMode";
import { getSafetySpotChips } from "../../../src/route/services/safetySpotChips";
import type { SafetySpotChip, SafetySpotChips } from "../../../src/route/types/navigation";

const GOOD_ACCURACY: number = 20;
const BAD_ACCURACY: number = 150;

function markerOf(type: MapMarkerType): RouteMarker {
  return { type, x: 0, y: 0, lat: 0, lng: 0, name: "", purpose: "", cameraCount: 0, address: "", phone: "" };
}

describe("안내 화면 상태", () => {
  it("도착 물음이 열려 있으면 다른 상태보다 먼저다", () => {
    expect(getNavigationMode({ isNearQuestionOpen: true, isRerouting: true, accuracyMeters: BAD_ACCURACY }))
      .toBe(NavigationMode.NEAR_DESTINATION);
  });

  it("재탐색 중이면 약한 신호보다 먼저 알린다", () => {
    expect(getNavigationMode({ isNearQuestionOpen: false, isRerouting: true, accuracyMeters: BAD_ACCURACY }))
      .toBe(NavigationMode.REROUTING);
  });

  it("위치 오차가 100m 를 넘으면 신호가 약하다고 보고, 아니면 평소 안내다", () => {
    expect(getNavigationMode({ isNearQuestionOpen: false, isRerouting: false, accuracyMeters: BAD_ACCURACY }))
      .toBe(NavigationMode.WEAK_GPS);
    expect(getNavigationMode({ isNearQuestionOpen: false, isRerouting: false, accuracyMeters: GOOD_ACCURACY }))
      .toBe(NavigationMode.GUIDING);
  });
});

describe("안전시설 칩", () => {
  it("종류마다 경로 마커 수를 센다", () => {
    const data: SafetySpotChips = getSafetySpotChips(
      [markerOf(MapMarkerType.CCTV), markerOf(MapMarkerType.CCTV), markerOf(MapMarkerType.STORE)], [],
    );

    expect(data.chips.map((chip: SafetySpotChip): string => `${chip.label} ${chip.countText}`)).toEqual([
      "CCTV 2", "안전 비상벨 0", "편의점 1", "지구대·파출소 0", "여성안심지킴이집 0", "가로등 0", "보안등 0",
    ]);
    expect(data.unknownNotice).toBe("");
  });

  it("정보가 없는 종류는 수 대신 줄표를 보이고 어느 정보가 없는지 알린다", () => {
    const data: SafetySpotChips = getSafetySpotChips([markerOf(MapMarkerType.CCTV)], [SafetyItemName.BELL]);

    expect(data.chips[1]).toEqual({ type: MapMarkerType.BELL, label: "안전 비상벨", countText: "—", isUnknown: true });
    expect(data.unknownNotice).toBe("이 구간은 안전 비상벨 정보가 없어요");
  });
});

describe("도착 통계", () => {
  it("걸린 시간은 분으로, 걸은 거리와 지나온 시설 수는 단위를 붙여 보여 준다", () => {
    expect(getArrivalStatTexts(getArrivalStats(0, 14 * 60_000, 1234, 56))).toEqual({
      duration: "14분", distance: "1.2km", safetySpots: "56곳",
    });
  });

  it("1분이 안 걸렸어도 1분으로 보여 준다", () => {
    expect(getArrivalStats(0, 10_000, 30, 0).durationMinutes).toBe(1);
  });
});
