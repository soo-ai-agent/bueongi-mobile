import type { LatLng } from "../types/types";
const EARTH_RADIUS_METERS: number = 6_371_000;
const METERS_PER_DEGREE_LAT: number = 111_320;
const MAX_LATITUDE: number = 90;
const MAX_LONGITUDE: number = 180;

export function hasValidCoordinates(point: LatLng): boolean {
  return (
    Number.isFinite(point.lat) &&
    Number.isFinite(point.lng) &&
    Math.abs(point.lat) <= MAX_LATITUDE &&
    Math.abs(point.lng) <= MAX_LONGITUDE
  );
}

// ponytail: 남한을 감싸는 사각형(마라도~DMZ, 백령도~독도). 대마도와 휴전선 북쪽 일부도 들어간다.
// 국경 정밀도가 문제되면 행정 경계 폴리곤이나 역지오코딩 국가 코드로 바꾼다.
const KOREA_BOUNDS = { minLat: 33.0, maxLat: 38.7, minLng: 124.5, maxLng: 132.0 };

export function isInKorea(point: LatLng): boolean {
  return (
    point.lat >= KOREA_BOUNDS.minLat &&
    point.lat <= KOREA_BOUNDS.maxLat &&
    point.lng >= KOREA_BOUNDS.minLng &&
    point.lng <= KOREA_BOUNDS.maxLng
  );
}

function toRadians(degrees: number): number {
  return (degrees * Math.PI) / 180;
}
export function metersBetween(a: LatLng, b: LatLng): number {
  const dLat: number = toRadians(b.lat - a.lat);
  const dLng: number = toRadians(b.lng - a.lng);
  const lat1: number = toRadians(a.lat);
  const lat2: number = toRadians(b.lat);
  const h: number =
    Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_RADIUS_METERS * Math.asin(Math.min(1, Math.sqrt(h)));
}
export function pathLengthMeters(path: LatLng[]): number {
  let total: number = 0;
  for (let i: number = 1; i < path.length; i += 1) {
    total += metersBetween(path[i - 1], path[i]);
  }
  return total;
}

export interface ClosestPointOnPath {
  segmentIndex: number;
  point: LatLng;
  distanceMeters: number;
}
const FORWARD_WINDOW_METERS: number = 200;

export function findClosestPointOnPath(
  path: LatLng[], current: LatLng, fromIndex: number = 0,
): ClosestPointOnPath | undefined {
  if (path.length === 0) {
    return undefined;
  }
  const metersPerDegreeLng: number = METERS_PER_DEGREE_LAT * Math.cos(toRadians(current.lat));
  const toXY = (p: LatLng) => ({
    x: (p.lng - current.lng) * metersPerDegreeLng,
    y: (p.lat - current.lat) * METERS_PER_DEGREE_LAT,
  });

  if (path.length === 1) {
    const only = toXY(path[0]);
    return { segmentIndex: 0, point: path[0], distanceMeters: Math.hypot(only.x, only.y) };
  }

  const start: number = Math.min(Math.max(0, fromIndex), path.length - 2);
  let best: ClosestPointOnPath = {
    segmentIndex: start, point: path[start], distanceMeters: Infinity
  };
  let scannedMeters: number = 0;
  for (let i: number = start; i < path.length - 1; i += 1) {
    const a = toXY(path[i]);
    const b = toXY(path[i + 1]);
    const segmentX: number = b.x - a.x;
    const segmentY: number = b.y - a.y;
    const lengthSquared: number = segmentX * segmentX + segmentY * segmentY;
    let t: number = 0;
    if (lengthSquared > 0) {
      t = Math.min(1, Math.max(0, -(a.x * segmentX + a.y * segmentY) / lengthSquared));
    }
    const closestX: number = a.x + t * segmentX;
    const closestY: number = a.y + t * segmentY;
    const dist: number = Math.hypot(closestX, closestY);
    if (dist < best.distanceMeters) {
      best = {
        segmentIndex: i,
        point: {
          lat: path[i].lat + t * (path[i + 1].lat - path[i].lat),
          lng: path[i].lng + t * (path[i + 1].lng - path[i].lng)
        },
        distanceMeters: dist,
      };
    }
    scannedMeters += metersBetween(path[i], path[i + 1]);
    if (scannedMeters > FORWARD_WINDOW_METERS) {
      break;
    }
  }
  return best;
}
export interface RemainingPath {
  points: LatLng[];
  segmentIndex: number;
}

export function remainingPath(
  path: LatLng[], current: LatLng, fromIndex: number = 0,
): RemainingPath {
  if (path.length < 2) {
    return { points: path, segmentIndex: 0 };
  }
  const closestPoint: ClosestPointOnPath | undefined = findClosestPointOnPath(path, current, fromIndex);
  if (!closestPoint) {
    return { points: path, segmentIndex: fromIndex };
  }
  const rest: LatLng[] = path.slice(closestPoint.segmentIndex + 1);
  const points: LatLng[] = [closestPoint.point, ...rest];
  return { points, segmentIndex: closestPoint.segmentIndex };
}
