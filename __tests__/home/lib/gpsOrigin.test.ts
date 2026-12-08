import { UserLocationStatus } from "../../../src/common/enums/location";
import { OriginSource } from "../../../src/common/enums/route";
import type { LatLng } from "../../../src/common/types/types";
import { makeGpsOrigin } from "../../../src/home/lib/gpsOrigin";

const HERE: LatLng = { lat: 37.4981, lng: 127.0276 };

describe("홈에서 경로 화면으로 넘기는 출발지", () => {
  it("현재 위치를 잡았으면 GPS 출발지로 넘긴다 — 직접 고른 출발지와 구분된다", () => {
    expect(makeGpsOrigin({ status: UserLocationStatus.LOCATED, position: HERE, isMoving: true, failureMessage: "" }))
      .toEqual({ source: OriginSource.GPS, position: HERE });
  });

  it("아직 위치를 기다리는 중이면 출발지를 넘기지 않는다", () => {
    expect(makeGpsOrigin({ status: UserLocationStatus.WAITING })).toEqual({ source: OriginSource.NONE });
  });

  it("위치 확인에 실패했으면 출발지를 넘기지 않는다", () => {
    expect(makeGpsOrigin({ status: UserLocationStatus.FAILED, failureMessage: "gps off" }))
      .toEqual({ source: OriginSource.NONE });
  });
});
