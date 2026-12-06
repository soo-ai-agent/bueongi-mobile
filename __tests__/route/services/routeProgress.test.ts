import {
  computeRouteRemaining, countPassedSafetySpots, formatDistanceKo, parseEtaMinutes, remainingDisplayOf,
  routeEtaMinutes, stepIndexAtProgress, stepPathIndexes
} from "../../../src/route/services/routeProgress";
import { MapMarkerType } from "../../../src/common/enums/map";
import { RouteType } from "../../../src/common/enums/route";
import type { LatLng, NavigationStep, RouteMarker, RouteOption } from "../../../src/common/types/types";
import type { RouteRemaining } from "../../../src/route/services/routeProgress";

const TOTAL_1KM_900S: RouteRemaining = { distanceMeters: 1000, timeSeconds: 900 };

describe("computeRouteRemaining (남은 거리·예상 시간)", () => {
  it("단계 합계(600m) 대신 경로선 남은 거리(400m)를 쓰고 페이스(0.9초/m)로 시간을 환산한다", () => {
    const result: RouteRemaining = computeRouteRemaining(
      400, { distanceMeters: 600, timeSeconds: 540 }, TOTAL_1KM_900S
    );
    expect(result.distanceMeters).toBe(400);
    expect(result.timeSeconds).toBe(360);
  });

  it("같은 단계 안에서 걸어도 값이 이어서 줄어든다(단계 경계에서만 뚝 떨어지지 않는다)", () => {
    const far: RouteRemaining = computeRouteRemaining(400, { distanceMeters: 600, timeSeconds: 540 }, TOTAL_1KM_900S);
    const near: RouteRemaining = computeRouteRemaining(380, { distanceMeters: 600, timeSeconds: 540 }, TOTAL_1KM_900S);
    expect(near.distanceMeters).toBeLessThan(far.distanceMeters);
    expect(near.timeSeconds).toBeLessThan(far.timeSeconds);
  });

  it("경로선 정보가 없으면 단계 합계 거리로 폴백한다", () => {
    const result: RouteRemaining = computeRouteRemaining(0, { distanceMeters: 600, timeSeconds: 540 }, TOTAL_1KM_900S);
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

  it("시간과 분이 함께 적힌 문구는 분으로 합쳐 읽는다", () => {
    expect(parseEtaMinutes("1시간 5분", 0)).toBe(65);
    expect(parseEtaMinutes("2시간", 0)).toBe(120);
  });
});

function routeWith(time: string, steps: NavigationStep[]): RouteOption {
  return {
    id: "safe", name: "", time, dist: "", tags: [], type: RouteType.SAFE, path: [], steps, score: 0, markers: [],
    scoreDetail: { safePathOverlap: 0, unscoredItems: [] }, source: { basedOn: "", origin: "" }
  };
}

function stepOf(point: LatLng, timeSeconds: number): NavigationStep {
  return { ...point, description: "", distanceMeters: 0, timeSeconds };
}

describe("routeEtaMinutes (경로 예상 소요 시간)", () => {
  it("단계별 시간이 있으면 문구 대신 단계 시간 합계(3900초 = 65분)를 쓴다", () => {
    const steps: NavigationStep[] = [stepOf({ lat: 37.5, lng: 127 }, 3000), stepOf({ lat: 37.51, lng: 127 }, 900)];
    expect(routeEtaMinutes(routeWith("1시간 5분", steps))).toBe(65);
  });

  it("단계가 없으면 문구를 읽는다", () => {
    expect(routeEtaMinutes(routeWith("1시간 5분", []))).toBe(65);
  });

  it("문구에도 숫자가 없으면 경로 길이(약 1.1km)를 걷는 시간으로 어림한다", () => {
    const path: LatLng[] = [{ lat: 37.5, lng: 127 }, { lat: 37.51, lng: 127 }];
    expect(routeEtaMinutes({ ...routeWith("정보 없음", []), path })).toBe(15);
  });

  it("경로도 시간도 없으면 1분으로 본다", () => {
    expect(routeEtaMinutes(routeWith("정보 없음", []))).toBe(1);
  });
});

describe("경로선 진행 위치로 현재 안내 단계 정하기", () => {
  const PATH: LatLng[] = [
    { lat: 37.5, lng: 127 }, { lat: 37.501, lng: 127 }, { lat: 37.502, lng: 127 }, { lat: 37.503, lng: 127 },
    { lat: 37.504, lng: 127 }
  ];
  const STEPS: NavigationStep[] = [stepOf(PATH[0], 60), stepOf(PATH[2], 60), stepOf(PATH[4], 0)];

  it("각 단계 지점을 경로선에서 가장 가까운 꼭짓점 순번으로 옮긴다", () => {
    expect(stepPathIndexes(PATH, STEPS)).toEqual([0, 2, 4]);
  });

  it("지나온 경로선 구간보다 앞에 있지 않은 마지막 단계가 현재 단계다", () => {
    expect(stepIndexAtProgress([0, 2, 4], 0)).toBe(0);
    expect(stepIndexAtProgress([0, 2, 4], 1)).toBe(0);
    expect(stepIndexAtProgress([0, 2, 4], 3)).toBe(1);
  });

  it("경로선이 없으면 첫 단계에 머문다", () => {
    expect(stepIndexAtProgress(stepPathIndexes([], STEPS), 0)).toBe(0);
  });
});

describe("남은 시간 표시", () => {
  it("남은 분이 있으면 도착까지 걸리는 분을 주고, 문구마다 목적지 이름과 남은 거리를 넣는다", () => {
    expect(remainingDisplayOf(9, "0.7km", "망원역")).toEqual({
      headline: "도착까지 약 9분", metaText: "망원역까지 0.7km 남았어요", nearText: "망원역까지 0.7km",
      farArrivalTitle: "아직 목적지까지 0.7km 남았어요", awayText: "망원역에서 약 0.7km 떨어진 곳",
    });
  });

  it("남은 분이 없으면 거의 다 왔다고 한다", () => {
    expect(remainingDisplayOf(0, "40m", "망원역").headline).toBe("거의 다 왔어요");
  });
});

describe("지나온 안전시설 수", () => {
  const path: LatLng[] = [{ lat: 37.5, lng: 127 }, { lat: 37.501, lng: 127 }, { lat: 37.502, lng: 127 }];
  const markerAt = (lat: number): RouteMarker => ({
    type: MapMarkerType.CCTV, x: 0, y: 0, lat, lng: 127, name: "", purpose: "", cameraCount: 0, address: "",
    phone: "",
  });

  it("지금 걷는 구간보다 뒤에 있는 시설만 센다", () => {
    const markers: RouteMarker[] = [markerAt(37.5), markerAt(37.501), markerAt(37.502)];

    expect(countPassedSafetySpots(path, markers, 0)).toBe(1);
    expect(countPassedSafetySpots(path, markers, 2)).toBe(3);
  });
});
