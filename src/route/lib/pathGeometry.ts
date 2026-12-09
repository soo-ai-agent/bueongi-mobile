import type { LatLng } from "../../common/types/types";
import { getMetersBetween, getRadians } from "../../common/utils/geography";

const METERS_PER_DEGREE_LAT: number = 111_320;
const MAXIMUM_LATITUDE: number = 90;
const MAXIMUM_LONGITUDE: number = 180;

export function hasValidLatLng(point: LatLng): boolean {
  const isNumber: boolean = Number.isFinite(point.lat) && Number.isFinite(point.lng);
  const isLatInRange: boolean = Math.abs(point.lat) <= MAXIMUM_LATITUDE;
  const isLngInRange: boolean = Math.abs(point.lng) <= MAXIMUM_LONGITUDE;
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
  lineIndex: number;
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

function getRatioAlongLine(lineStart: MetersOffset, lineEnd: MetersOffset): number {
  const lineX: number = lineEnd.x - lineStart.x;
  const lineY: number = lineEnd.y - lineStart.y;
  const lengthSquared: number = lineX * lineX + lineY * lineY;
  if (lengthSquared > 0) {
    const ratio: number = -(lineStart.x * lineX + lineStart.y * lineY) / lengthSquared;
    const forward: number = Math.max(0, ratio);
    return Math.min(1, forward);
  }
  return 0;
}

function findClosestPointOnLine(path: LatLng[], lineIndex: number, current: LatLng): ClosestPointOnPath {
  const from: LatLng = path[lineIndex];
  const to: LatLng = path[lineIndex + 1];
  const lineStart: MetersOffset = getMetersFromCurrent(current, from);
  const lineEnd: MetersOffset = getMetersFromCurrent(current, to);
  const ratio: number = getRatioAlongLine(lineStart, lineEnd);
  const closestX: number = lineStart.x + ratio * (lineEnd.x - lineStart.x);
  const closestY: number = lineStart.y + ratio * (lineEnd.y - lineStart.y);
  const point: LatLng = {
    lat: from.lat + ratio * (to.lat - from.lat),
    lng: from.lng + ratio * (to.lng - from.lng),
  };
  return { lineIndex, point, distanceMeters: Math.hypot(closestX, closestY) };
}

export function findClosestPoint(path: LatLng[], current: LatLng, fromIndex: number): ClosestPointOnPath {
  const from: number = Math.max(0, fromIndex);
  const start: number = Math.min(from, path.length - 2);
  let best: ClosestPointOnPath = { lineIndex: start, point: path[start], distanceMeters: Infinity };
  let checkedMeters: number = 0;
  for (let lineIndex: number = start; lineIndex < path.length - 1; lineIndex += 1) {
    const pointOnLine: ClosestPointOnPath = findClosestPointOnLine(path, lineIndex, current);
    if (pointOnLine.distanceMeters < best.distanceMeters) {
      best = pointOnLine;
    }
    checkedMeters += getMetersBetween(path[lineIndex], path[lineIndex + 1]);
    if (checkedMeters > FORWARD_WINDOW_METERS) {
      break;
    }
  }
  return best;
}

export interface RemainingPath {
  points: LatLng[];
  lineIndex: number;
}

export function getRemainingPath(path: LatLng[], current: LatLng, fromIndex: number): RemainingPath {
  if (path.length < 2) {
    return { points: path, lineIndex: 0 };
  }
  const closestPoint: ClosestPointOnPath = findClosestPoint(path, current, fromIndex);
  const rest: LatLng[] = path.slice(closestPoint.lineIndex + 1);
  const points: LatLng[] = [closestPoint.point, ...rest];
  return { points, lineIndex: closestPoint.lineIndex };
}

export function getWalkedMeters(path: LatLng[], current: LatLng, fromIndex: number): number {
  const remaining: RemainingPath = getRemainingPath(path, current, fromIndex);
  const totalMeters: number = getPathLengthMeters(path);
  const remainingMeters: number = getPathLengthMeters(remaining.points);
  return Math.max(0, totalMeters - remainingMeters);
}
