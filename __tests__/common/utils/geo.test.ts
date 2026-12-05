import {
  findClosestPointOnPath,
  isInKorea,
  remainingPath,
  type ClosestPointOnPath,
  type RemainingPath,
} from "../../../src/common/utils/geo";
import type { LatLng } from "../../../src/common/types/types";

const BASE: LatLng = { lat: 37.5665, lng: 126.978 };
const ABOUT_56_METERS_IN_LAT_DEGREES: number = 0.0005;

function midOfSegmentAwayFromVertexTie(path: LatLng[], index: number): LatLng {
  return {
    lat: (path[index].lat + path[index + 1].lat) / 2,
    lng: (path[index].lng + path[index + 1].lng) / 2,
  };
}

function straightPath(points: number): LatLng[] {
  const path: LatLng[] = [];
  for (let i: number = 0; i < points; i += 1) {
    path.push({ lat: BASE.lat + i * ABOUT_56_METERS_IN_LAT_DEGREES, lng: BASE.lng });
  }
  return path;
}

describe("findClosestPointOnPath", () => {
  it("fromIndex 이전 구간으로는 되돌아가지 않는다", () => {
    const path: LatLng[] = straightPath(10);
    const backwards: LatLng = path[1];

    const closestPoint: ClosestPointOnPath | undefined = findClosestPointOnPath(path, backwards, 5);

    expect(closestPoint?.segmentIndex).toBeGreaterThanOrEqual(5);
  });

  it("한 번의 fix 로 전방 창(200m) 너머까지 건너뛰지 않는다", () => {
    const path: LatLng[] = straightPath(10);
    const farAhead: LatLng = path[8];

    const closestPoint: ClosestPointOnPath | undefined = findClosestPointOnPath(path, farAhead, 0);

    expect(closestPoint?.segmentIndex).toBeLessThanOrEqual(4);
  });

  it("창 안에서는 가장 가까운 구간을 고른다", () => {
    const path: LatLng[] = straightPath(10);
    const onThirdSegment: LatLng = midOfSegmentAwayFromVertexTie(path, 3);

    const closestPoint: ClosestPointOnPath | undefined = findClosestPointOnPath(path, onThirdSegment, 2);

    expect(closestPoint?.segmentIndex).toBe(3);
  });
});

describe("remainingPath", () => {
  it("현재 위치를 내린 지점부터 도착지까지 남기고 그 구간 번호를 함께 돌려준다", () => {
    const path: LatLng[] = straightPath(6);

    const remaining: RemainingPath = remainingPath(path, midOfSegmentAwayFromVertexTie(path, 2), 0);

    expect(remaining.segmentIndex).toBe(2);
    expect(remaining.points[0].lat).toBeCloseTo(midOfSegmentAwayFromVertexTie(path, 2).lat, 6);
    expect(remaining.points[remaining.points.length - 1]).toEqual(path[5]);
  });

  it("되먹인 구간 번호가 있으면 선이 다시 길어지지 않는다", () => {
    const path: LatLng[] = straightPath(6);
    const advanced: RemainingPath = remainingPath(path, path[3], 0);

    const afterJitter: RemainingPath = remainingPath(path, path[1], advanced.segmentIndex);

    expect(afterJitter.points.length).toBeLessThanOrEqual(advanced.points.length);
  });
});

describe("isInKorea", () => {
  it.each([
    ["서울", { lat: 37.5665, lng: 126.978 }, true],
    ["제주", { lat: 33.4996, lng: 126.5312 }, true],
    ["독도", { lat: 37.2412, lng: 131.8648 }, true],
    ["도쿄", { lat: 35.6762, lng: 139.6503 }, false],
    ["베이징", { lat: 39.9042, lng: 116.4074 }, false],
    ["평양", { lat: 39.0392, lng: 125.7625 }, false],
  ])("%s", (_name: string, point: LatLng, expected: boolean) => {
    expect(isInKorea(point)).toBe(expected);
  });
});
