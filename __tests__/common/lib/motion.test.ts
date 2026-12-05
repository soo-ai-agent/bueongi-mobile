import { pickSpeedMetersPerSecond } from "../../../src/common/lib/motion";
import type { LatLng } from "../../../src/common/types/types";

const FROM: LatLng = { lat: 37.5, lng: 127.0 };
// 위도 0.00009도 ≈ 10m.
const TO_10_METERS: LatLng = { lat: 37.50009, lng: 127.0 };

describe("pickSpeedMetersPerSecond (이동 속도)", () => {
  it("OS 가 준 양수 속도를 그대로 쓴다", () => {
    expect(pickSpeedMetersPerSecond({
      reportedMetersPerSecond: 1.4, previous: FROM, current: TO_10_METERS, elapsedSeconds: 5
    })).toBe(1.4);
  });

  it("OS 가 0 을 주면 '모름'으로 보고 좌표로 계산한다 — 안드로이드가 속도를 모를 때 0 을 준다", () => {
    // 이 처리가 없으면 걷는 동안에도 정지로 판정돼 부엉이가 날갯짓하지 않는다.
    const speed: number = pickSpeedMetersPerSecond({
      reportedMetersPerSecond: 0, previous: FROM, current: TO_10_METERS, elapsedSeconds: 5
    });
    expect(speed).toBeGreaterThan(1.5);
  });

  it("음수(모름)도 좌표로 계산한다", () => {
    expect(
      pickSpeedMetersPerSecond({
        reportedMetersPerSecond: -1, previous: FROM, current: TO_10_METERS, elapsedSeconds: 5
      }),
    ).toBeGreaterThan(1.5);
  });

  it("첫 fix·시간 역전·오래된 간격은 0 — 잘못된 속도로 이동을 단정하지 않는다", () => {
    expect(pickSpeedMetersPerSecond({
      reportedMetersPerSecond: 0, previous: undefined, current: TO_10_METERS, elapsedSeconds: 5
    })).toBe(0);
    expect(pickSpeedMetersPerSecond({
      reportedMetersPerSecond: 0, previous: FROM, current: TO_10_METERS, elapsedSeconds: 0
    })).toBe(0);
    expect(pickSpeedMetersPerSecond({
      reportedMetersPerSecond: 0, previous: FROM, current: TO_10_METERS, elapsedSeconds: 120
    })).toBe(0);
  });
});
