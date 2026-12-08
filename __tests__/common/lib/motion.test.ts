import { pickIsMoving, pickSpeed } from "../../../src/common/lib/motion";
import type { LastLocation } from "../../../src/common/types/location";
import type { LatLng } from "../../../src/common/types/types";

const FROM: LatLng = { lat: 37.5, lng: 127.0 };
const TO_10_METERS: LatLng = { lat: 37.50009, lng: 127.0 };
const PREVIOUS: LastLocation = { isKnown: true, position: FROM };
const NO_PREVIOUS: LastLocation = { isKnown: false };

describe("pickSpeed (이동 속도)", () => {
  it("OS 가 준 양수 속도를 그대로 쓴다", () => {
    expect(pickSpeed({
      reportedMetersPerSecond: 1.4, previous: PREVIOUS, current: TO_10_METERS, elapsedSeconds: 5
    })).toBe(1.4);
  });

  it("OS 가 0 을 주면 '모름'으로 보고 좌표로 계산한다 — 안드로이드가 속도를 모를 때 0 을 준다", () => {
    const speed: number = pickSpeed({
      reportedMetersPerSecond: 0, previous: PREVIOUS, current: TO_10_METERS, elapsedSeconds: 5
    });
    expect(speed).toBeGreaterThan(1.5);
  });

  it("OS 가 0 을 줘도 걷는 속도가 나온다 — 정지로 판정되면 부엉이가 날갯짓하지 않는다", () => {
    const speed: number = pickSpeed({
      reportedMetersPerSecond: 0, previous: PREVIOUS, current: TO_10_METERS, elapsedSeconds: 5
    });
    expect(pickIsMoving(false, speed)).toBe(true);
  });

  it("음수(모름)도 좌표로 계산한다", () => {
    expect(
      pickSpeed({
        reportedMetersPerSecond: -1, previous: PREVIOUS, current: TO_10_METERS, elapsedSeconds: 5
      }),
    ).toBeGreaterThan(1.5);
  });

  it("첫 fix·시간 역전·오래된 간격은 0 — 잘못된 속도로 이동을 단정하지 않는다", () => {
    expect(pickSpeed({
      reportedMetersPerSecond: 0, previous: NO_PREVIOUS, current: TO_10_METERS, elapsedSeconds: 5
    })).toBe(0);
    expect(pickSpeed({
      reportedMetersPerSecond: 0, previous: PREVIOUS, current: TO_10_METERS, elapsedSeconds: 0
    })).toBe(0);
    expect(pickSpeed({
      reportedMetersPerSecond: 0, previous: PREVIOUS, current: TO_10_METERS, elapsedSeconds: 120
    })).toBe(0);
  });
});

describe("pickIsMoving (이동 판정)", () => {
  it("멈춰 있다가 0.7m/s 를 넘어야 이동으로 바뀐다", () => {
    expect(pickIsMoving(false, 0.7)).toBe(false);
    expect(pickIsMoving(false, 0.71)).toBe(true);
  });

  it("이동 중에는 0.3m/s 이하로 떨어져야 정지로 바뀐다 — 그 사이 속도에서는 판정이 흔들리지 않는다", () => {
    expect(pickIsMoving(true, 0.5)).toBe(true);
    expect(pickIsMoving(false, 0.5)).toBe(false);
    expect(pickIsMoving(true, 0.3)).toBe(false);
  });
});
