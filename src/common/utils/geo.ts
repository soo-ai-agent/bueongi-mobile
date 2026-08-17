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
export function projectOntoPath(path: LatLng[], current: LatLng): PathProjection | undefined {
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

  let best: PathProjection = {
    segmentIndex: 0, point: first, distanceM: Infinity
  };
  for (let i: number = 0; i < path.length - 1; i += 1) {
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
  }
  return best;
}
export function remainingPath(path: LatLng[], current: LatLng): LatLng[] {
  if (path.length < 2) {
    return path;
  }
  const proj = projectOntoPath(path, current);
  if (!proj) {
    return path;
  }
  const rest: LatLng[] = path.slice(proj.segmentIndex + 1);
  if (rest.length === 0) {
    return [proj.point, path[path.length - 1]];
  }
  return [proj.point, ...rest];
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
