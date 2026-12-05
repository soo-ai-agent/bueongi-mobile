import { computeRouteRemaining, formatDistanceKo, parseEtaMinutes } from "../../../src/route/services/routeProgress";
import type { RouteRemaining } from "../../../src/route/services/routeProgress";

const TOTAL_1000M_IN_900S: RouteRemaining = { distanceMeters: 1000, timeSeconds: 900 };

describe("computeRouteRemaining (남은 거리·예상 시간)", () => {
  it("단계 합계(600m)가 아니라 경로선 기준 남은 거리(400m)를 쓰고, 경로 평균 페이스(0.9초/m)로 시간을 환산한다", () => {
    const result: RouteRemaining = computeRouteRemaining(400, { distanceMeters: 600, timeSeconds: 540 }, TOTAL_1000M_IN_900S);
    expect(result.distanceMeters).toBe(400);
    expect(result.timeSeconds).toBe(360);
  });

  it("같은 단계 안에서 걸어도 값이 이어서 줄어든다(단계 경계에서만 뚝 떨어지지 않는다)", () => {
    const far: RouteRemaining = computeRouteRemaining(400, { distanceMeters: 600, timeSeconds: 540 }, TOTAL_1000M_IN_900S);
    const near: RouteRemaining = computeRouteRemaining(380, { distanceMeters: 600, timeSeconds: 540 }, TOTAL_1000M_IN_900S);
    expect(near.distanceMeters).toBeLessThan(far.distanceMeters);
    expect(near.timeSeconds).toBeLessThan(far.timeSeconds);
  });

  it("경로선 정보가 없으면 단계 합계 거리로 폴백한다", () => {
    const result: RouteRemaining = computeRouteRemaining(0, { distanceMeters: 600, timeSeconds: 540 }, TOTAL_1000M_IN_900S);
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
    expect(parseEtaMinutes("33분", 0)).toBe(33);
    expect(parseEtaMinutes("정보 없음", 24)).toBe(24);
  });
});
