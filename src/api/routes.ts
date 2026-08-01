import Constants from 'expo-constants';
import type {
  LatLng,
  NativeDestination,
  NavStep,
  RouteMapPoi,
  RouteMapPoiType,
  RouteOption,
  RouteOptionTag,
  RouteProvenance,
  RouteScoreBreakdown,
  RouteTagVariant,
  RouteType,
} from '../types';

/**
 * 안심 라우팅 API 클라이언트 — 백엔드 `POST /api/routes/safe-compare`를 호출한다.
 * **안전점수·경로계산·경유지 우회는 전부 백엔드가 담당한다(프론트 재구현 금지)** — 여기선 요청 조립과
 * 응답 파싱만 한다. 응답은 안전점수 내림차순 RouteOption[]이며 각 경로에 path/score/markers/breakdown이 포함된다.
 * (웹 routeCompare.ts·safeCompare.ts 계약 그대로 이식.)
 */

const extra = (Constants.expoConfig?.extra ?? {}) as { apiBaseUrl?: string };
const API_BASE_URL: string = extra.apiBaseUrl ?? 'https://localhost:3619';

export const SAFE_COMPARE_PATH: string = '/api/routes/safe-compare';

/** 안심 강도. balanced=균형, safe=안심 우선(기본), safest=안심 최우선. */
export type SafetyPreference = 'balanced' | 'safe' | 'safest';

function isFiniteInRange(value: unknown, min: number, max: number): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value >= min && value <= max;
}

function hasValidLatLng(value: unknown): value is LatLng {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const point: Partial<LatLng> = value as Partial<LatLng>;
  return isFiniteInRange(point.lat, -90, 90) && isFiniteInRange(point.lng, -180, 180);
}

function isRouteType(value: unknown): value is RouteType {
  return value === 'safe' || value === 'main' || value === 'fast';
}

function isRouteTagVariant(value: unknown): value is RouteTagVariant {
  return value === 'default' || value === 'mint' || value === 'blue' || value === 'yellow' || value === 'outline';
}

function toRouteOptionTag(value: unknown): RouteOptionTag | null {
  if (typeof value !== 'object' || value === null) {
    return null;
  }
  const tag: Partial<RouteOptionTag> = value as Partial<RouteOptionTag>;
  if (typeof tag.text !== 'string' || !isRouteTagVariant(tag.variant)) {
    return null;
  }
  return { text: tag.text, variant: tag.variant };
}

function isRouteMapPoiType(value: unknown): value is RouteMapPoiType {
  return (
    value === 'cctv' ||
    value === 'bell' ||
    value === 'store' ||
    value === 'police' ||
    value === 'safehouse' ||
    value === 'lamp' ||
    value === 'start' ||
    value === 'end'
  );
}

/** 경로 좌표열(path) 파싱 — 유효 LatLng만 남긴다. 비배열/빈 배열이면 undefined. */
function toRoutePath(value: unknown): LatLng[] | undefined {
  if (!Array.isArray(value)) {
    return undefined;
  }
  const path = value.filter(hasValidLatLng).map((point) => ({ lat: point.lat, lng: point.lng }));
  return path.length > 0 ? path : undefined;
}

/** 거점 마커(markers) 파싱 — type/x/y 필수, lat/lng/name 등은 선택. */
function toRouteMapPoi(value: unknown): RouteMapPoi | null {
  if (typeof value !== 'object' || value === null) {
    return null;
  }
  const poi: Partial<RouteMapPoi> = value as Partial<RouteMapPoi>;
  if (!isRouteMapPoiType(poi.type) || typeof poi.x !== 'number' || typeof poi.y !== 'number') {
    return null;
  }
  const marker: RouteMapPoi = { type: poi.type, x: poi.x, y: poi.y };
  if (typeof poi.lat === 'number') {
    marker.lat = poi.lat;
  }
  if (typeof poi.lng === 'number') {
    marker.lng = poi.lng;
  }
  if (typeof poi.name === 'string') {
    marker.name = poi.name;
  }
  if (typeof poi.purpose === 'string') {
    marker.purpose = poi.purpose;
  }
  if (typeof poi.cameraCount === 'number') {
    marker.cameraCount = poi.cameraCount;
  }
  if (typeof poi.address === 'string') {
    marker.address = poi.address;
  }
  if (typeof poi.phone === 'string') {
    marker.phone = poi.phone;
  }
  return marker;
}

function toRouteMarkers(value: unknown): RouteMapPoi[] | undefined {
  if (!Array.isArray(value)) {
    return undefined;
  }
  const markers: RouteMapPoi[] = value.map(toRouteMapPoi).filter((marker): marker is RouteMapPoi => marker !== null);
  return markers.length > 0 ? markers : undefined;
}

/** 단계별 안내 지점(NavStep) 파싱 — 계약 필수 필드가 모두 있을 때만 채운다(백엔드 safe-compare steps 동형). */
function toNavStep(value: unknown): NavStep | null {
  if (typeof value !== 'object' || value === null) {
    return null;
  }
  const step: Partial<NavStep> = value as Partial<NavStep>;
  if (
    typeof step.index !== 'number' ||
    typeof step.lat !== 'number' ||
    typeof step.lng !== 'number' ||
    typeof step.description !== 'string' ||
    typeof step.turnType !== 'number' ||
    typeof step.distanceM !== 'number' ||
    typeof step.timeS !== 'number' ||
    typeof step.pointType !== 'string'
  ) {
    return null;
  }
  return {
    index: step.index,
    lat: step.lat,
    lng: step.lng,
    description: step.description,
    turnType: step.turnType,
    distanceM: step.distanceM,
    timeS: step.timeS,
    pointType: step.pointType,
  };
}

/** 단계별 안내(steps) 파싱 — 유효 NavStep만 남긴다. 비배열/빈 배열이면 undefined. */
function toRouteSteps(value: unknown): NavStep[] | undefined {
  if (!Array.isArray(value)) {
    return undefined;
  }
  const steps: NavStep[] = value.map(toNavStep).filter((step): step is NavStep => step !== null);
  return steps.length > 0 ? steps : undefined;
}

/** 점수 근거(breakdown) 파싱 — 숫자 필드가 모두 유한할 때만 채운다. */
function toScoreBreakdown(value: unknown): RouteScoreBreakdown | undefined {
  if (typeof value !== 'object' || value === null) {
    return undefined;
  }
  const b: Partial<RouteScoreBreakdown> = value as Partial<RouteScoreBreakdown>;
  const nums: (number | undefined)[] = [b.routeKm, b.cctvDensity, b.lampDensity, b.bellDensity, b.safePathOverlap, b.safehouseCount, b.policeCount];
  if (!nums.every((v) => typeof v === 'number' && Number.isFinite(v))) {
    return undefined;
  }
  return {
    routeKm: b.routeKm as number,
    cctvDensity: b.cctvDensity as number,
    lampDensity: b.lampDensity as number,
    bellDensity: b.bellDensity as number,
    safehouseCount: b.safehouseCount as number,
    policeCount: b.policeCount as number,
    safePathOverlap: b.safePathOverlap as number,
  };
}

/** 출처(provenance) 파싱 — kind/origin 필수, basedOn 선택. */
function toProvenance(value: unknown): RouteProvenance | undefined {
  if (typeof value !== 'object' || value === null) {
    return undefined;
  }
  const p: Partial<RouteProvenance> = value as Partial<RouteProvenance>;
  if (typeof p.kind !== 'string' || typeof p.origin !== 'string') {
    return undefined;
  }
  return {
    kind: p.kind,
    origin: p.origin,
    ...(typeof p.basedOn === 'string' && p.basedOn ? { basedOn: p.basedOn } : {}),
  };
}

/**
 * 백엔드 RouteOption 파싱. 필수 UI 필드(id/name/time/dist/desc/tags/type)를 검증하고,
 * path/score/markers/breakdown/provenance는 유효할 때만 선택적으로 채운다(웹 toRouteOption 동형).
 */
export function toRouteOption(value: unknown): RouteOption | null {
  if (typeof value !== 'object' || value === null) {
    return null;
  }
  const route: Partial<RouteOption> = value as Partial<RouteOption>;
  if (
    typeof route.id !== 'string' ||
    typeof route.name !== 'string' ||
    typeof route.time !== 'string' ||
    typeof route.dist !== 'string' ||
    typeof route.desc !== 'string' ||
    !Array.isArray(route.tags) ||
    !isRouteType(route.type)
  ) {
    return null;
  }

  const option: RouteOption = {
    id: route.id,
    name: route.name,
    time: route.time,
    dist: route.dist,
    desc: route.desc,
    tags: route.tags.map(toRouteOptionTag).filter((tag): tag is RouteOptionTag => tag !== null),
    type: route.type,
  };

  const path: LatLng[] | undefined = toRoutePath(route.path);
  if (path) {
    option.path = path;
  }
  const steps: NavStep[] | undefined = toRouteSteps(route.steps);
  if (steps) {
    option.steps = steps;
  }
  if (isFiniteInRange(route.score, 0, 100)) {
    option.score = route.score;
  }
  const markers: RouteMapPoi[] | undefined = toRouteMarkers(route.markers);
  if (markers) {
    option.markers = markers;
  }
  const breakdown: RouteScoreBreakdown | undefined = toScoreBreakdown(route.breakdown);
  if (breakdown) {
    option.breakdown = breakdown;
  }
  const provenance: RouteProvenance | undefined = toProvenance(route.provenance);
  if (provenance) {
    option.provenance = provenance;
  }
  return option;
}

export interface FetchSafeRoutesOptions {
  safetyPreference?: SafetyPreference;
  signal?: AbortSignal;
}

/** 안심 라우팅 요청 body(웹 buildSafeCompareRequest 동형). */
function buildRequestBody(origin: LatLng, destination: NativeDestination, safetyPreference?: SafetyPreference): object {
  const destinationName: string = destination.name.trim();
  return {
    origin: { lat: origin.lat, lng: origin.lng },
    destination: {
      lat: destination.lat,
      lng: destination.lng,
      ...(destinationName ? { name: destinationName } : {}),
    },
    ...(safetyPreference ? { safetyPreference } : {}),
  };
}

/**
 * POST /api/routes/safe-compare. 안전점수 내림차순 RouteOption[]을 반환한다.
 * 네트워크·HTTP 오류면 throw(호출부가 에러 상태 + 재시도로 안내).
 */
export async function fetchSafeRoutes(
  origin: LatLng,
  destination: NativeDestination,
  options: FetchSafeRoutesOptions = {},
): Promise<RouteOption[]> {
  const url: string = `${API_BASE_URL}${SAFE_COMPARE_PATH}`;
  const response: Response = await fetch(url, {
    method: 'POST',
    headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
    body: JSON.stringify(buildRequestBody(origin, destination, options.safetyPreference)),
    signal: options.signal,
  });
  if (!response.ok) {
    throw new Error(`Safe route compare failed (${response.status})`);
  }
  const payload: unknown = await response.json();
  if (!Array.isArray(payload)) {
    throw new Error('Safe route compare response must be an array');
  }
  return payload.map(toRouteOption).filter((route): route is RouteOption => route !== null);
}
