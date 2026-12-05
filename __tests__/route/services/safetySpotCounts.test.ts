import { countSafetySpots, totalSafetySpots } from "../../../src/route/services/safetySpotCounts";
import type { SafetySpotCount } from "../../../src/route/services/safetySpotCounts";
import { MapMarkerType } from "../../../src/common/enums/map";
import type { RouteMarker } from "../../../src/common/types/types";

function marker(type: MapMarkerType): RouteMarker {
  return {
    type, x: 0, y: 0, lat: 37.5, lng: 127.03, name: "", purpose: "", cameraCount: 0, address: "",
    phone: ""
  };
}

describe("경로 주변 안심시설 개수", () => {
  it("한 종류도 빠뜨리지 않는다 — 0 도 자리를 지킨다", () => {
    const counts: SafetySpotCount[] = countSafetySpots([marker(MapMarkerType.BELL)]);

    expect(counts.map((spot) => spot.label)).toEqual([
      "CCTV", "비상벨", "안심집", "지구대", "가로등", "보안등"
    ]);
    expect(counts.find((spot) => spot.type === MapMarkerType.LAMP)?.count).toBe(0);
  });

  it("종류별로 센다", () => {
    const counts: SafetySpotCount[] = countSafetySpots([
      marker(MapMarkerType.CCTV), marker(MapMarkerType.CCTV), marker(MapMarkerType.LAMP)
    ]);

    expect(counts.find((spot) => spot.type === MapMarkerType.CCTV)?.count).toBe(2);
    expect(counts.find((spot) => spot.type === MapMarkerType.LAMP)?.count).toBe(1);
    expect(totalSafetySpots(counts)).toBe(3);
  });

  it("출발·도착 마커는 세지 않는다", () => {
    const counts: SafetySpotCount[] = countSafetySpots([marker(MapMarkerType.START), marker(MapMarkerType.END)]);

    expect(totalSafetySpots(counts)).toBe(0);
  });
});
