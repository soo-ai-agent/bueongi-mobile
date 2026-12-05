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

interface BoundingBox {
  minLat: number;
  maxLat: number;
  minLng: number;
  maxLng: number;
}

const SOUTH_KOREA_BOUNDING_BOX: BoundingBox = { minLat: 33.0, maxLat: 38.7, minLng: 124.5, maxLng: 132.0 };

export function isInKorea(point: LatLng): boolean {
  return (
    SOUTH_KOREA_BOUNDING_BOX.minLat <= point.lat &&
    point.lat <= SOUTH_KOREA_BOUNDING_BOX.maxLat &&
    SOUTH_KOREA_BOUNDING_BOX.minLng <= point.lng &&
    point.lng <= SOUTH_KOREA_BOUNDING_BOX.maxLng
  );
}

function toRadians(degrees: number): number {
  return (degrees * Math.PI) / 180;
}
export function metersBetween(a: LatLng, b: LatLng): number {
  const latDelta: number = toRadians(b.lat - a.lat);
  const lngDelta: number = toRadians(b.lng - a.lng);
  const latA: number = toRadians(a.lat);
  const latB: number = toRadians(b.lat);
  const haversine: number = Math.sin(latDelta / 2) ** 2 + Math.cos(latA) * Math.cos(latB) * Math.sin(lngDelta / 2) ** 2;
  return 2 * EARTH_RADIUS_METERS * Math.asin(Math.min(1, Math.sqrt(haversine)));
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

interface MetersOffset {
  x: number;
  y: number;
}

export function findClosestPointOnPath(
  path: LatLng[],
  current: LatLng,
  fromIndex: number = 0,
): ClosestPointOnPath | undefined {
  if (path.length === 0) {
    return undefined;
  }
  return findClosestPointOnNonEmptyPath(path, current, fromIndex);
}

function findClosestPointOnNonEmptyPath(path: LatLng[], current: LatLng, fromIndex: number): ClosestPointOnPath {
  const metersPerDegreeLng: number = METERS_PER_DEGREE_LAT * Math.cos(toRadians(current.lat));
  const toMetersFromCurrent = (point: LatLng): MetersOffset => ({
    x: (point.lng - current.lng) * metersPerDegreeLng,
    y: (point.lat - current.lat) * METERS_PER_DEGREE_LAT,
  });

  if (path.length === 1) {
    const only: MetersOffset = toMetersFromCurrent(path[0]);
    return { segmentIndex: 0, point: path[0], distanceMeters: Math.hypot(only.x, only.y) };
  }

  const start: number = Math.min(Math.max(0, fromIndex), path.length - 2);
  let best: ClosestPointOnPath = {
    segmentIndex: start, point: path[start], distanceMeters: Infinity
  };
  let scannedMeters: number = 0;
  for (let i: number = start; i < path.length - 1; i += 1) {
    const segmentStart: MetersOffset = toMetersFromCurrent(path[i]);
    const segmentEnd: MetersOffset = toMetersFromCurrent(path[i + 1]);
    const segmentX: number = segmentEnd.x - segmentStart.x;
    const segmentY: number = segmentEnd.y - segmentStart.y;
    const lengthSquared: number = segmentX * segmentX + segmentY * segmentY;
    let ratioAlongSegment: number = 0;
    if (lengthSquared > 0) {
      const projection: number = -(segmentStart.x * segmentX + segmentStart.y * segmentY) / lengthSquared;
      ratioAlongSegment = Math.min(1, Math.max(0, projection));
    }
    const closestX: number = segmentStart.x + ratioAlongSegment * segmentX;
    const closestY: number = segmentStart.y + ratioAlongSegment * segmentY;
    const distanceMeters: number = Math.hypot(closestX, closestY);
    if (distanceMeters < best.distanceMeters) {
      best = {
        segmentIndex: i,
        point: {
          lat: path[i].lat + ratioAlongSegment * (path[i + 1].lat - path[i].lat),
          lng: path[i].lng + ratioAlongSegment * (path[i + 1].lng - path[i].lng)
        },
        distanceMeters,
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

export function remainingPath(path: LatLng[], current: LatLng, fromIndex: number = 0): RemainingPath {
  if (path.length < 2) {
    return { points: path, segmentIndex: 0 };
  }
  const closestPoint: ClosestPointOnPath = findClosestPointOnNonEmptyPath(path, current, fromIndex);
  const rest: LatLng[] = path.slice(closestPoint.segmentIndex + 1);
  const points: LatLng[] = [closestPoint.point, ...rest];
  return { points, segmentIndex: closestPoint.segmentIndex };
}
