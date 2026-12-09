import type { LatLng } from "../../common/types/types";
import { getMetersBetween, getRadians } from "../../common/utils/geo";

const METERS_PER_DEGREE_LAT: number = 111_320;
const MAX_LATITUDE: number = 90;
const MAX_LONGITUDE: number = 180;

export function hasValidLatLng(point: LatLng): boolean {
  const isNumber: boolean = Number.isFinite(point.lat) && Number.isFinite(point.lng);
  const isLatInRange: boolean = Math.abs(point.lat) <= MAX_LATITUDE;
  const isLngInRange: boolean = Math.abs(point.lng) <= MAX_LONGITUDE;
  return isNumber && isLatInRange && isLngInRange;
}

export function getPathLengthMeters(path: LatLng[]): number {
  let total: number = 0;
  for (let index: number = 1; index < path.length; index += 1) {
    total += getMetersBetween(path[index - 1], path[index]);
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

function getMetersFromCurrent(current: LatLng, point: LatLng): MetersOffset {
  const latRadians: number = getRadians(current.lat);
  const metersPerDegreeLng: number = METERS_PER_DEGREE_LAT * Math.cos(latRadians);
  const x: number = (point.lng - current.lng) * metersPerDegreeLng;
  const y: number = (point.lat - current.lat) * METERS_PER_DEGREE_LAT;
  return { x, y };
}

function getRatioAlongSegment(segmentStart: MetersOffset, segmentEnd: MetersOffset): number {
  const segmentX: number = segmentEnd.x - segmentStart.x;
  const segmentY: number = segmentEnd.y - segmentStart.y;
  const lengthSquared: number = segmentX * segmentX + segmentY * segmentY;
  if (lengthSquared > 0) {
    const ratio: number = -(segmentStart.x * segmentX + segmentStart.y * segmentY) / lengthSquared;
    const forward: number = Math.max(0, ratio);
    return Math.min(1, forward);
  }
  return 0;
}

function findClosestPointOnSegment(path: LatLng[], segmentIndex: number, current: LatLng): ClosestPointOnPath {
  const from: LatLng = path[segmentIndex];
  const to: LatLng = path[segmentIndex + 1];
  const segmentStart: MetersOffset = getMetersFromCurrent(current, from);
  const segmentEnd: MetersOffset = getMetersFromCurrent(current, to);
  const ratio: number = getRatioAlongSegment(segmentStart, segmentEnd);
  const closestX: number = segmentStart.x + ratio * (segmentEnd.x - segmentStart.x);
  const closestY: number = segmentStart.y + ratio * (segmentEnd.y - segmentStart.y);
  const point: LatLng = {
    lat: from.lat + ratio * (to.lat - from.lat),
    lng: from.lng + ratio * (to.lng - from.lng),
  };
  return { segmentIndex, point, distanceMeters: Math.hypot(closestX, closestY) };
}

export function findClosestPoint(path: LatLng[], current: LatLng, fromIndex: number): ClosestPointOnPath {
  const from: number = Math.max(0, fromIndex);
  const start: number = Math.min(from, path.length - 2);
  let best: ClosestPointOnPath = { segmentIndex: start, point: path[start], distanceMeters: Infinity };
  let checkedMeters: number = 0;
  for (let segmentIndex: number = start; segmentIndex < path.length - 1; segmentIndex += 1) {
    const pointOnSegment: ClosestPointOnPath = findClosestPointOnSegment(path, segmentIndex, current);
    if (pointOnSegment.distanceMeters < best.distanceMeters) {
      best = pointOnSegment;
    }
    checkedMeters += getMetersBetween(path[segmentIndex], path[segmentIndex + 1]);
    if (checkedMeters > FORWARD_WINDOW_METERS) {
      break;
    }
  }
  return best;
}

export interface RemainingPath {
  points: LatLng[];
  segmentIndex: number;
}

export function getRemainingPath(path: LatLng[], current: LatLng, fromIndex: number): RemainingPath {
  if (path.length < 2) {
    return { points: path, segmentIndex: 0 };
  }
  const closestPoint: ClosestPointOnPath = findClosestPoint(path, current, fromIndex);
  const rest: LatLng[] = path.slice(closestPoint.segmentIndex + 1);
  const points: LatLng[] = [closestPoint.point, ...rest];
  return { points, segmentIndex: closestPoint.segmentIndex };
}

export function getWalkedMeters(path: LatLng[], current: LatLng, fromIndex: number): number {
  const remaining: RemainingPath = getRemainingPath(path, current, fromIndex);
  const totalMeters: number = getPathLengthMeters(path);
  const remainingMeters: number = getPathLengthMeters(remaining.points);
  return Math.max(0, totalMeters - remainingMeters);
}
