import type { LatLng } from "../types/types";
const EARTH_RADIUS_METERS = 6_371_000;
const METERS_PER_DEGREE_LAT = 111_320;
const MAX_LATITUDE = 90;
const MAX_LONGITUDE = 180;

export function hasValidCoordinates(point: LatLng): boolean {
  return (
    Number.isFinite(point.lat) &&
    Number.isFinite(point.lng) &&
    Math.abs(point.lat) <= MAX_LATITUDE &&
    Math.abs(point.lng) <= MAX_LONGITUDE
  );
}

const SOUTH_KOREA_BOUNDING_BOX = { minLat: 33.0, maxLat: 38.7, minLng: 124.5, maxLng: 132.0 };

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
  const latDelta = toRadians(b.lat - a.lat);
  const lngDelta = toRadians(b.lng - a.lng);
  const latA = toRadians(a.lat);
  const latB = toRadians(b.lat);
  const haversine = Math.sin(latDelta / 2) ** 2 + Math.cos(latA) * Math.cos(latB) * Math.sin(lngDelta / 2) ** 2;
  return 2 * EARTH_RADIUS_METERS * Math.asin(Math.min(1, Math.sqrt(haversine)));
}
export function pathLengthMeters(path: LatLng[]): number {
  let total = 0;
  for (let i = 1; i < path.length; i += 1) {
    total += metersBetween(path[i - 1], path[i]);
  }
  return total;
}

export interface ClosestPointOnPath {
  segmentIndex: number;
  point: LatLng;
  distanceMeters: number;
}
const FORWARD_WINDOW_METERS = 200;

export function findClosestPointOnPath(
  path: LatLng[],
  current: LatLng,
  fromIndex: number = 0,
): ClosestPointOnPath | undefined {
  if (path.length === 0) {
    return undefined;
  }
  const metersPerDegreeLng = METERS_PER_DEGREE_LAT * Math.cos(toRadians(current.lat));
  const toMetersFromCurrent = (point: LatLng) => ({
    x: (point.lng - current.lng) * metersPerDegreeLng,
    y: (point.lat - current.lat) * METERS_PER_DEGREE_LAT,
  });

  if (path.length === 1) {
    const only = toMetersFromCurrent(path[0]);
    return { segmentIndex: 0, point: path[0], distanceMeters: Math.hypot(only.x, only.y) };
  }

  const start = Math.min(Math.max(0, fromIndex), path.length - 2);
  let best: ClosestPointOnPath = {
    segmentIndex: start, point: path[start], distanceMeters: Infinity
  };
  let scannedMeters = 0;
  for (let i = start; i < path.length - 1; i += 1) {
    const segmentStart = toMetersFromCurrent(path[i]);
    const segmentEnd = toMetersFromCurrent(path[i + 1]);
    const segmentX = segmentEnd.x - segmentStart.x;
    const segmentY = segmentEnd.y - segmentStart.y;
    const lengthSquared = segmentX * segmentX + segmentY * segmentY;
    let ratioAlongSegment = 0;
    if (lengthSquared > 0) {
      const projection = -(segmentStart.x * segmentX + segmentStart.y * segmentY) / lengthSquared;
      ratioAlongSegment = Math.min(1, Math.max(0, projection));
    }
    const closestX = segmentStart.x + ratioAlongSegment * segmentX;
    const closestY = segmentStart.y + ratioAlongSegment * segmentY;
    const distanceMeters = Math.hypot(closestX, closestY);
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
  const closestPoint = findClosestPointOnPath(path, current, fromIndex);
  if (!closestPoint) {
    return { points: path, segmentIndex: fromIndex };
  }
  const rest = path.slice(closestPoint.segmentIndex + 1);
  const points = [closestPoint.point, ...rest];
  return { points, segmentIndex: closestPoint.segmentIndex };
}
