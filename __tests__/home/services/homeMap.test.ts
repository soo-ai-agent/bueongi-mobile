import { UserLocationStatus } from "../../../src/common/enums/location";
import { MapMarkerType } from "../../../src/common/enums/map";
import type { LatLng } from "../../../src/common/types/types";
import { LocationResultMessages } from "../../../src/common/enums/messages";
import {
  homeMapOf, isLocationPermissionOff, locationFailureMessageOf, type HomeMap
} from "../../../src/home/services/homeMap";
import { DEFAULT_MAP_CENTER } from "../../../src/map/enums/map";

const HERE: LatLng = { lat: 37.4981, lng: 127.0276 };

describe("홈 지도", () => {
  it("위치를 알면 내 위치를 중심에 두고 마커를 찍는다", () => {
    const homeMap: HomeMap = homeMapOf({
      status: UserLocationStatus.LOCATED, position: HERE, isMoving: true, failureMessage: "",
    });

    expect(homeMap).toMatchObject({ center: HERE, isLocated: true, isMoving: true });
    expect(homeMap.markers).toHaveLength(1);
    expect(homeMap.markers[0].type).toBe(MapMarkerType.CURRENT_LOCATION);
  });

  it("위치를 모르면 기본 위치를 보여 주고 마커를 찍지 않는다", () => {
    const expected: HomeMap = { center: DEFAULT_MAP_CENTER, markers: [], isLocated: false, isMoving: false };

    expect(homeMapOf({ status: UserLocationStatus.WAITING })).toEqual(expected);
    expect(homeMapOf({ status: UserLocationStatus.FAILED, failureMessage: "gps off" })).toEqual(expected);
  });
});

describe("위치 권한이 꺼졌을 때", () => {
  it("권한 거부로 위치를 못 받으면 꺼짐으로 보고, 카드로 안내하므로 알림 문구는 비운다", () => {
    const denied: { status: UserLocationStatus.FAILED; failureMessage: string } = {
      status: UserLocationStatus.FAILED, failureMessage: LocationResultMessages.PERMISSION_DENIED,
    };

    expect(isLocationPermissionOff(denied)).toBe(true);
    expect(locationFailureMessageOf(denied)).toBe("");
  });

  it("다른 이유로 못 받으면 꺼짐이 아니고 그 이유를 알린다", () => {
    const failed: { status: UserLocationStatus.FAILED; failureMessage: string } = {
      status: UserLocationStatus.FAILED, failureMessage: "gps off",
    };

    expect(isLocationPermissionOff(failed)).toBe(false);
    expect(locationFailureMessageOf(failed)).toBe("gps off");
  });
});
