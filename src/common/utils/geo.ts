import type { LatLng } from "../types/types";
const EARTH_RADIUS_M: number = 6_371_000;
const M_PER_DEG_LAT: number = 111_320;

function toRad(deg: number): number {
  return (deg * Math.PI) / 180;
}
export function haversineMeters(a: LatLng, b: LatLng): number {
  const dLat: number = toRad(b.lat - a.lat);
  const dLng: number = toRad(b.lng - a.lng);
  const lat1: number = toRad(a.lat);
  const lat2: number = toRad(b.lat);
  const h: number =
    Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_RADIUS_M * Math.asin(Math.min(1, Math.sqrt(h)));
}
export function pathLengthMeters(path: LatLng[]): number {
  let total: number = 0;
  for (let i: number = 1; i < path.length; i += 1) {
    total += haversineMeters(path[i - 1], path[i]);
  }
  return total;
}

export interface PathProjection {
  segmentIndex: number;
  point: LatLng;
  distanceM: number;
}
/**
 * 진행 방향으로만 훑는 창(m). GPS 한 번이 튀어도 경로를 이만큼 넘겨 건너뛰지 않는다 —
 * 창이 없으면 경로가 자기 자신과 가까운 곳(왕복 구간·교차로 회전)에서 먼 구간에 붙어 선이 껑충 뛴다.
 */
const FORWARD_WINDOW_M: number = 200;

/**
 * `fromIndex` 를 주면 그 구간부터 앞쪽만 훑는다 — 길안내처럼 이미 지나온 곳으로 되돌아가면
 * 안 되는 호출자가 쓴다. 기본값 0 은 경로 전체 탐색(경로 이탈 판정 등).
 */
export function projectOntoPath(
  path: LatLng[], current: LatLng, fromIndex: number = 0,
): PathProjection | undefined {
  if (path.length === 0) {
    return undefined;
  }
  const mPerDegLng: number = M_PER_DEG_LAT * Math.cos((current.lat * Math.PI) / 180);
  const toXY = (p: LatLng) => ({
    x: (p.lng - current.lng) * mPerDegLng,
    y: (p.lat - current.lat) * M_PER_DEG_LAT,
  });

  const first: LatLng = path[0];
  if (path.length === 1) {
    const a = toXY(first);
    return { segmentIndex: 0, point: first, distanceM: Math.hypot(a.x, a.y) };
  }

  const start: number = Math.min(Math.max(0, fromIndex), path.length - 2);
  let best: PathProjection = {
    segmentIndex: start, point: path[start], distanceM: Infinity
  };
  let scannedM: number = 0;
  for (let i: number = start; i < path.length - 1; i += 1) {
    const a = toXY(path[i]);
    const b = toXY(path[i + 1]);
    const abx: number = b.x - a.x;
    const aby: number = b.y - a.y;
    const lenSq: number = abx * abx + aby * aby;
    const t: number = lenSq > 0 ? Math.min(1, Math.max(0, -(a.x * abx + a.y * aby) / lenSq)) : 0;
    const px: number = a.x + t * abx;
    const py: number = a.y + t * aby;
    const dist: number = Math.hypot(px, py);
    if (dist < best.distanceM) {
      best = {
        segmentIndex: i,
        point: {
          lat: path[i].lat + t * (path[i + 1].lat - path[i].lat),
          lng: path[i].lng + t * (path[i + 1].lng - path[i].lng)
        },
        distanceM: dist,
      };
    }
    scannedM += haversineMeters(path[i], path[i + 1]);
    if (scannedM > FORWARD_WINDOW_M) {
      break;
    }
  }
  return best;
}
export interface RemainingPath {
  /** 현재 위치를 경로에 내린 지점부터 도착지까지. */
  points: LatLng[];
  /** 투영이 걸린 구간 번호 — 다음 호출에 fromIndex 로 되먹여 선이 뒤로 되돌아가지 않게 한다. */
  segmentIndex: number;
}

export function remainingPath(
  path: LatLng[], current: LatLng, fromIndex: number = 0,
): RemainingPath {
  if (path.length < 2) {
    return { points: path, segmentIndex: 0 };
  }
  const proj = projectOntoPath(path, current, fromIndex);
  if (!proj) {
    return { points: path, segmentIndex: fromIndex };
  }
  const rest: LatLng[] = path.slice(proj.segmentIndex + 1);
  const points: LatLng[] =
    rest.length === 0 ? [proj.point, path[path.length - 1]] : [proj.point, ...rest];
  return { points, segmentIndex: proj.segmentIndex };
}

/** 두 지점의 진행 방위(도, 북=0·시계 방향). 지도 마커의 방향 표시에 쓴다. */
export function bearingDeg(from: LatLng, to: LatLng): number {
  const toRad = (deg: number): number => (deg * Math.PI) / 180;
  const fromLat: number = toRad(from.lat);
  const toLat: number = toRad(to.lat);
  const deltaLng: number = toRad(to.lng - from.lng);
  const y: number = Math.sin(deltaLng) * Math.cos(toLat);
  const x: number =
    Math.cos(fromLat) * Math.sin(toLat) - Math.sin(fromLat) * Math.cos(toLat) * Math.cos(deltaLng);
  const deg: number = (Math.atan2(y, x) * 180) / Math.PI;
  return (deg + 360) % 360;
}
