import { resolveSpeedMps } from "../../../src/common/lib/motion";

const FROM = { lat: 37.5, lng: 127.0 };
// 위도 0.00009도 ≈ 10m.
const TO_10M = { lat: 37.50009, lng: 127.0 };

describe("resolveSpeedMps (이동 속도)", () => {
  it("OS 가 준 양수 속도를 그대로 쓴다", () => {
    expect(resolveSpeedMps({ reportedMps: 1.4, previous: FROM, current: TO_10M, elapsedS: 5 })).toBe(1.4);
  });

  it("OS 가 0 을 주면 '모름'으로 보고 좌표로 계산한다 — 안드로이드가 속도를 모를 때 0 을 준다", () => {
    // 이 처리가 없으면 걷는 동안에도 정지로 판정돼 부엉이가 날갯짓하지 않는다.
    const speed = resolveSpeedMps({ reportedMps: 0, previous: FROM, current: TO_10M, elapsedS: 5 });
    expect(speed).toBeGreaterThan(1.5);
  });

  it("음수(모름)도 좌표로 계산한다", () => {
    expect(
      resolveSpeedMps({ reportedMps: -1, previous: FROM, current: TO_10M, elapsedS: 5 }),
    ).toBeGreaterThan(1.5);
  });

  it("첫 fix·시간 역전·오래된 간격은 0 — 잘못된 속도로 이동을 단정하지 않는다", () => {
    expect(resolveSpeedMps({ reportedMps: undefined, previous: undefined, current: TO_10M, elapsedS: 5 })).toBe(0);
    expect(resolveSpeedMps({ reportedMps: undefined, previous: FROM, current: TO_10M, elapsedS: 0 })).toBe(0);
    expect(resolveSpeedMps({ reportedMps: undefined, previous: FROM, current: TO_10M, elapsedS: 120 })).toBe(0);
  });

  it("제자리면 0 에 가깝다", () => {
    expect(resolveSpeedMps({ reportedMps: 0, previous: FROM, current: FROM, elapsedS: 5 })).toBe(0);
  });
});
