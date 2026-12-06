import { UserLocationStatus } from "../../../src/common/enums/location";
import { positionMarker } from "../../../src/common/lib/mapMarker";
import { MapMarkerType } from "../../../src/common/enums/map";
import { OriginSource } from "../../../src/common/enums/route";
import type { UserLocation } from "../../../src/common/types/types";
import type { LatLng } from "../../../src/common/types/types";
import { DEFAULT_MAP_CENTER } from "../../../src/map/enums/map";
import type { DestinationSelection } from "../../../src/place/types/place";
import { OriginStatus } from "../../../src/route/enums/origin";
import { buildComparisonMarkers, pickComparisonMapCenter } from "../../../src/route/lib/comparisonMarkers";
import type { OriginState } from "../../../src/route/types/origin";
import type { PreviewRoute } from "../../../src/route/types/routeComparison";

const ORIGIN: LatLng = { lat: 37.5, lng: 127.03 };
const HERE: LatLng = { lat: 37.49, lng: 127.02 };
const HOME: LatLng = { lat: 37.56, lng: 126.97 };
const READY: OriginState = { status: OriginStatus.READY, origin: { source: OriginSource.GPS, position: ORIGIN } };
const LOCATING: OriginState = { status: OriginStatus.LOCATING };
const LOCATED: UserLocation = {
  status: UserLocationStatus.LOCATED, position: HERE, isMoving: false, failureMessage: ""
};
const WAITING: UserLocation = { status: UserLocationStatus.WAITING };
const SELECTED: DestinationSelection = { isSelected: true, destination: { name: "집", address: "", ...HOME } };
const NOT_SELECTED: DestinationSelection = { isSelected: false };
const NO_PREVIEW: PreviewRoute = { hasRoute: false };

describe("경로 비교 지도의 중심", () => {
  it("출발지가 준비되면 출발지가 중심이다", () => {
    expect(pickComparisonMapCenter(READY, LOCATED, SELECTED)).toEqual(ORIGIN);
  });

  it("출발지가 없으면 현재 위치가 중심이다", () => {
    expect(pickComparisonMapCenter(LOCATING, LOCATED, SELECTED)).toEqual(HERE);
  });

  it("출발지도 현재 위치도 없으면 목적지가 중심이다", () => {
    expect(pickComparisonMapCenter(LOCATING, WAITING, SELECTED)).toEqual(HOME);
  });

  it("아무것도 없으면 기본 중심이다", () => {
    expect(pickComparisonMapCenter(LOCATING, WAITING, NOT_SELECTED)).toEqual(DEFAULT_MAP_CENTER);
  });
});

describe("경로 비교 지도의 마커", () => {
  it("목적지가 없으면 마커를 그리지 않는다", () => {
    expect(buildComparisonMarkers(NO_PREVIEW, NOT_SELECTED, READY, LOCATED)).toEqual([]);
  });

  it("경로가 아직 없으면 출발지, 목적지, 현재 위치를 그린다", () => {
    expect(buildComparisonMarkers(NO_PREVIEW, SELECTED, READY, LOCATED)).toEqual([
      positionMarker(MapMarkerType.START, ORIGIN),
      positionMarker(MapMarkerType.END, HOME),
      positionMarker(MapMarkerType.CURRENT_LOCATION, HERE),
    ]);
  });

  it("출발지와 현재 위치를 모르면 목적지만 그린다", () => {
    expect(buildComparisonMarkers(NO_PREVIEW, SELECTED, LOCATING, WAITING)).toEqual([
      positionMarker(MapMarkerType.END, HOME),
    ]);
  });
});
