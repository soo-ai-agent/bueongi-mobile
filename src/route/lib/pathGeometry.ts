import type { LatLng } from "../../common/types/types";
import { metersBetween, toRadians } from "../../common/utils/geo";

const METERS_PER_DEGREE_LAT: number = 111_320;
const MAX_LATITUDE: number = 90;
const MAX_LONGITUDE: number = 180;

export function hasValidCoordinates(point: LatLng): boolean {
  const isNumber: boolean = Number.isFinite(point.lat) && Number.isFinite(point.lng);
  const isLatInRange: boolean = Math.abs(point.lat) <= MAX_LATITUDE;
  const isLngInRange: boolean = Math.abs(point.lng) <= MAX_LONGITUDE;
  return isNumber && isLatInRange && isLngInRange;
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

export function findClosestPoint(
  path: LatLng[],
  current: LatLng,
  fromIndex: number = 0,
): ClosestPointOnPath | undefined {
  if (path.length === 0) {
    return undefined;
  }
  return closestPointOf(path, current, fromIndex);
}

function metersFromCurrent(current: LatLng, point: LatLng): MetersOffset {
  const latRadians: number = toRadians(current.lat);
  const metersPerDegreeLng: number = METERS_PER_DEGREE_LAT * Math.cos(latRadians);
  const x: number = (point.lng - current.lng) * metersPerDegreeLng;
  const y: number = (point.lat - current.lat) * METERS_PER_DEGREE_LAT;
  return { x, y };
}

function ratioAlongSegment(segmentStart: MetersOffset, segmentEnd: MetersOffset): number {
  const segmentX: number = segmentEnd.x - segmentStart.x;
  const segmentY: number = segmentEnd.y - segmentStart.y;
  const lengthSquared: number = segmentX * segmentX + segmentY * segmentY;
  if (lengthSquared > 0) {
    const projection: number = -(segmentStart.x * segmentX + segmentStart.y * segmentY) / lengthSquared;
    const forward: number = Math.max(0, projection);
    return Math.min(1, forward);
  }
  return 0;
}

function closestPointOnSegment(path: LatLng[], segmentIndex: number, current: LatLng): ClosestPointOnPath {
  const from: LatLng = path[segmentIndex];
  const to: LatLng = path[segmentIndex + 1];
  const segmentStart: MetersOffset = metersFromCurrent(current, from);
  const segmentEnd: MetersOffset = metersFromCurrent(current, to);
  const ratio: number = ratioAlongSegment(segmentStart, segmentEnd);
  const closestX: number = segmentStart.x + ratio * (segmentEnd.x - segmentStart.x);
  const closestY: number = segmentStart.y + ratio * (segmentEnd.y - segmentStart.y);
  const point: LatLng = {
    lat: from.lat + ratio * (to.lat - from.lat),
    lng: from.lng + ratio * (to.lng - from.lng),
  };
  return { segmentIndex, point, distanceMeters: Math.hypot(closestX, closestY) };
}

function closestPointOf(path: LatLng[], current: LatLng, fromIndex: number): ClosestPointOnPath {
  if (path.length === 1) {
    const only: MetersOffset = metersFromCurrent(current, path[0]);
    return { segmentIndex: 0, point: path[0], distanceMeters: Math.hypot(only.x, only.y) };
  }

  const from: number = Math.max(0, fromIndex);
  const start: number = Math.min(from, path.length - 2);
  let best: ClosestPointOnPath = { segmentIndex: start, point: path[start], distanceMeters: Infinity };
  let scannedMeters: number = 0;
  for (let segmentIndex: number = start; segmentIndex < path.length - 1; segmentIndex += 1) {
    const candidate: ClosestPointOnPath = closestPointOnSegment(path, segmentIndex, current);
    if (candidate.distanceMeters < best.distanceMeters) {
      best = candidate;
    }
    scannedMeters += metersBetween(path[segmentIndex], path[segmentIndex + 1]);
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
  const closestPoint: ClosestPointOnPath = closestPointOf(path, current, fromIndex);
  const rest: LatLng[] = path.slice(closestPoint.segmentIndex + 1);
  const points: LatLng[] = [closestPoint.point, ...rest];
  return { points, segmentIndex: closestPoint.segmentIndex };
}

export function walkedMetersOnPath(path: LatLng[], current: LatLng, fromIndex: number = 0): number {
  const remaining: RemainingPath = remainingPath(path, current, fromIndex);
  const totalMeters: number = pathLengthMeters(path);
  const remainingMeters: number = pathLengthMeters(remaining.points);
  return Math.max(0, totalMeters - remainingMeters);
}
