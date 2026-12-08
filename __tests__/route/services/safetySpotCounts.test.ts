import { countSafetySpots, getSafetyNoDataNote } from "../../../src/route/services/safetySpotCounts";
import type { SafetySpotCount } from "../../../src/route/types/safetySpot";
import { MapMarkerType } from "../../../src/common/enums/map";
import { SafetyItemName } from "../../../src/common/enums/route";
import type { RouteMarker } from "../../../src/common/types/types";

function marker(type: MapMarkerType): RouteMarker {
  return {
    type, x: 0, y: 0, lat: 37.5, lng: 127.03, name: "", purpose: "", cameraCount: 0, address: "",
    phone: ""
  };
}

describe("경로 주변 안심시설 개수", () => {
  it("한 종류도 빠뜨리지 않는다 — 0 도 자리를 지킨다", () => {
    const counts: SafetySpotCount[] = countSafetySpots([marker(MapMarkerType.BELL)], []);

    expect(counts.map((spot: SafetySpotCount) => spot.label)).toEqual([
      "CCTV", "안전 비상벨", "편의점", "지구대·파출소", "여성안심지킴이집", "가로등", "보안등"
    ]);
    expect(counts.find((spot: SafetySpotCount) => spot.type === MapMarkerType.LAMP)?.count).toBe(0);
  });

  it("종류별로 센다", () => {
    const counts: SafetySpotCount[] = countSafetySpots([
      marker(MapMarkerType.CCTV), marker(MapMarkerType.CCTV), marker(MapMarkerType.LAMP)
    ], []);

    expect(counts.find((spot: SafetySpotCount) => spot.type === MapMarkerType.CCTV)?.count).toBe(2);
    expect(counts.find((spot: SafetySpotCount) => spot.type === MapMarkerType.LAMP)?.count).toBe(1);
  });

  it("출발·도착 마커는 세지 않는다", () => {
    const counts: SafetySpotCount[] = countSafetySpots(
      [marker(MapMarkerType.START), marker(MapMarkerType.END)],
      [],
    );

    expect(counts.every((spot: SafetySpotCount) => spot.count === 0)).toBe(true);
  });

  it("정보가 없는 종류는 세지 않았다고 표시한다 — 조명은 가로등과 보안등 둘 다다", () => {
    const counts: SafetySpotCount[] = countSafetySpots([marker(MapMarkerType.BELL)], [SafetyItemName.LAMP]);

    expect(counts.filter((spot: SafetySpotCount) => !spot.hasData).map((spot: SafetySpotCount) => spot.type)).toEqual([
      MapMarkerType.LAMP, MapMarkerType.SECURITY_LAMP
    ]);
  });

  it("정보가 없는 종류가 있을 때만 안내 문구를 만든다", () => {
    expect(getSafetyNoDataNote([])).toBe("");
    expect(getSafetyNoDataNote([SafetyItemName.SAFE_PATH])).toBe("");
    expect(getSafetyNoDataNote([SafetyItemName.BELL])).toBe("안전 비상벨 정보가 없는 지역이라 비교에서 뺐어요");
  });
});
