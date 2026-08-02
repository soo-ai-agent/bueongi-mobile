import type { LatLng } from './types';

/**
 * 길안내 지오메트리 유틸(순수) — 웹 `utils/geo.ts`·`features/route/routeProgress.ts`의 RN 이식.
 * 거리(m)·경로 투영·남은 경로선 계산에 쓴다. 도심 보행 스케일(수 km)에서는 등장방형(equirectangular)
 * 근사로 충분하다(위도 1도 ≈ 111,320m, 경도 1도 ≈ 111,320m × cos(위도)).
 */

const EARTH_RADIUS_M: number = 6_371_000;
const M_PER_DEG_LAT: number = 111_320;

/** 유한 숫자이면서 [min, max] 범위인지. 좌표·응답값 파싱 공용 가드. */
export function isFiniteInRange(value: unknown, min: number, max: number): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value >= min && value <= max;
}

/** 유효한 WGS84 좌표인지(위도 ±90 / 경도 ±180). 위치 전송 전 공용 검증. */
export function hasValidLatLng(value: unknown): value is LatLng {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const point: Partial<Record<keyof LatLng, unknown>> = value as Partial<Record<keyof LatLng, unknown>>;
  return isFiniteInRange(point.lat, -90, 90) && isFiniteInRange(point.lng, -180, 180);
}

function toRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

/** 두 WGS84 좌표 사이 대권거리(haversine, m). */
export function haversineMeters(a: LatLng, b: LatLng): number {
  const dLat: number = toRad(b.lat - a.lat);
  const dLng: number = toRad(b.lng - a.lng);
  const lat1: number = toRad(a.lat);
  const lat2: number = toRad(b.lat);
  const h: number = Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_RADIUS_M * Math.asin(Math.min(1, Math.sqrt(h)));
}

/** 경로(폴리라인) 전체 길이(m). 좌표가 2개 미만이면 0. */
export function pathLengthMeters(path: LatLng[]): number {
  let total: number = 0;
  for (let i: number = 1; i < path.length; i += 1) {
    total += haversineMeters(path[i - 1], path[i]);
  }
  return total;
}

export interface PathProjection {
  /** 최근접 세그먼트의 시작 인덱스(path[i] → path[i+1]). */
  segmentIndex: number;
  /** 경로 위 최근접(투영) 지점. */
  point: LatLng;
  /** 현재 위치 → 경로 최단 거리(m). */
  distanceM: number;
}

/** 경로 위 최근접 지점을 찾는다. path가 비었으면 null, 1점이면 그 점 기준. */
export function projectOntoPath(path: LatLng[], current: LatLng): PathProjection | null {
  if (path.length === 0) {
    return null;
  }
  const mPerDegLng: number = M_PER_DEG_LAT * Math.cos((current.lat * Math.PI) / 180);
  const toXY = (p: LatLng) => ({ x: (p.lng - current.lng) * mPerDegLng, y: (p.lat - current.lat) * M_PER_DEG_LAT });

  const first: LatLng = path[0];
  if (path.length === 1) {
    const a = toXY(first);
    return { segmentIndex: 0, point: first, distanceM: Math.hypot(a.x, a.y) };
  }

  let best: PathProjection = { segmentIndex: 0, point: first, distanceM: Infinity };
  for (let i: number = 0; i < path.length - 1; i += 1) {
    const a = toXY(path[i]);
    const b = toXY(path[i + 1]);
    const abx: number = b.x - a.x;
    const aby: number = b.y - a.y;
    const lenSq: number = abx * abx + aby * aby;
    // 현재 위치(원점 0,0)를 세그먼트에 투영한 파라미터 t ∈ [0,1].
    const t: number = lenSq > 0 ? Math.min(1, Math.max(0, -(a.x * abx + a.y * aby) / lenSq)) : 0;
    const px: number = a.x + t * abx;
    const py: number = a.y + t * aby;
    const dist: number = Math.hypot(px, py);
    if (dist < best.distanceM) {
      best = {
        segmentIndex: i,
        point: {
          lat: path[i].lat + t * (path[i + 1].lat - path[i].lat),
          lng: path[i].lng + t * (path[i + 1].lng - path[i].lng),
        },
        distanceM: dist,
      };
    }
  }
  return best;
}

/**
 * 남은 경로선: '현재 위치의 경로 투영점 → 도착지' 좌표열.
 * 경로가 없거나 2점 미만이면 원본을 그대로 반환한다(폴백 직선 유지).
 */
export function remainingPath(path: LatLng[], current: LatLng): LatLng[] {
  if (path.length < 2) {
    return path;
  }
  const proj: PathProjection | null = projectOntoPath(path, current);
  if (!proj) {
    return path;
  }
  const rest: LatLng[] = path.slice(proj.segmentIndex + 1);
  // 투영점이 마지막 점과 사실상 겹치면 최소 2점(도착지 포함)을 보장한다.
  if (rest.length === 0) {
    return [proj.point, path[path.length - 1]];
  }
  return [proj.point, ...rest];
}
