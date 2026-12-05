import { computeRouteRemaining, formatDistanceKo, parseEtaMinutes } from "../../../src/route/lib/routeProgress";
import type { RouteRemaining } from "../../../src/route/lib/routeProgress";

// 경로 총합 1,000m / 900s → 페이스 0.9초/m.
const TOTAL: RouteRemaining = { distanceMeters: 1000, timeSeconds: 900 };

describe("computeRouteRemaining (남은 거리·예상 시간)", () => {
  it("경로선 기준 남은 거리를 쓰고, 경로 평균 페이스로 시간을 환산한다", () => {
    // 걷는 대로 줄어드는 값(400m)이 단계 합계(600m)보다 실제에 가깝다.
    const result: RouteRemaining = computeRouteRemaining(400, { distanceMeters: 600, timeSeconds: 540 }, TOTAL);
    expect(result.distanceMeters).toBe(400);
    expect(result.timeSeconds).toBe(360);
  });

  it("같은 단계 안에서 걸어도 값이 이어서 줄어든다(단계 경계에서만 뚝 떨어지지 않는다)", () => {
    const far: RouteRemaining = computeRouteRemaining(400, { distanceMeters: 600, timeSeconds: 540 }, TOTAL);
    const near: RouteRemaining = computeRouteRemaining(380, { distanceMeters: 600, timeSeconds: 540 }, TOTAL);
    expect(near.distanceMeters).toBeLessThan(far.distanceMeters);
    expect(near.timeSeconds).toBeLessThan(far.timeSeconds);
  });

  it("경로선 정보가 없으면 단계 합계 거리로 폴백한다", () => {
    const result: RouteRemaining = computeRouteRemaining(0, { distanceMeters: 600, timeSeconds: 540 }, TOTAL);
    expect(result.distanceMeters).toBe(600);
  });

  it("총합이 없으면 기본 보행 페이스로 환산한다 — 0분으로 죽지 않는다", () => {
    const result: RouteRemaining = computeRouteRemaining(
      600, { distanceMeters: 0, timeSeconds: 0 }, { distanceMeters: 0, timeSeconds: 0 }
    );
    expect(result.distanceMeters).toBe(600);
    expect(result.timeSeconds).toBe(498);
  });
});

describe("표기 유틸", () => {
  it("1km 미만은 m, 이상은 소수 한 자리 km", () => {
    expect(formatDistanceKo(940)).toBe("940m");
    expect(formatDistanceKo(1400)).toBe("1.4km");
  });

  it("경로 시간 문구에서 분을 읽고, 숫자가 없으면 폴백값을 쓴다", () => {
    expect(parseEtaMinutes("33분")).toBe(33);
    expect(parseEtaMinutes("정보 없음", 24)).toBe(24);
  });
});
