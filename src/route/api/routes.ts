import axios from "axios";
import { httpClient } from "../../common/api/httpClient";
import type {
  LatLng, NativeDestination, RouteMapPoi, RouteOption
} from "../../common/types/types";
import type { RouteMarkerResponseDto, SafeRouteResponseDto } from "../types/dto";
import { SafetyPreference } from "../../common/enums/route";
import { MapMarkerType } from "../../common/enums/map";

const DRAWN_MARKER_TYPES: MapMarkerType[] = Object.values(MapMarkerType);

function toDrawnMarkerType(wireType: string): MapMarkerType | undefined {
  for (const type of DRAWN_MARKER_TYPES) {
    if (type === wireType) {
      return type;
    }
  }
  return undefined;
}

function toRouteMapPois(markers: RouteMarkerResponseDto[]): RouteMapPoi[] {
  const pois: RouteMapPoi[] = [];
  for (const marker of markers) {
    const type: MapMarkerType | undefined = toDrawnMarkerType(marker.type);
    if (!type) {
      continue;
    }
    pois.push({ ...marker, type, cameraCount: marker.cameraCount ?? 0 });
  }
  return pois;
}

const SAFE_COMPARE_PATH = "/api/routes/safe-compare";

/** 서버가 경로 탐색을 제공하지 못하는 상태(외부 API 장애·한도 초과) — 503 전용. */
export class RouteSearchUnavailableError extends Error {
  constructor() {
    super("route search unavailable");
    this.name = "RouteSearchUnavailableError";
  }
}

interface FetchSafeRoutesOptions {
  /** 미지정이면 백엔드 기본 안전 성향 — 재탐색 호출부는 생략한다. */
  safetyPreference?: SafetyPreference;
  /** 요청 중단이 필요 없는 호출부(재탐색)는 생략한다. */
  signal?: AbortSignal;
  /** 경로 이탈 재탐색이면 true — 백엔드가 외부 호출 예산을 달리 쓴다. */
  reroute?: boolean;
}

interface RouteRequestDto {
  origin: LatLng;
  /** 빈 목적지명은 키 생략 — 요청 와이어 규격. */
  destination: LatLng & { name?: string };
  /** 미지정이면 키 생략 — 백엔드가 기본 성향을 적용한다. */
  safetyPreference?: SafetyPreference;
  /** 최초 탐색이면 키 생략 — 백엔드 기본값이 false 다. */
  reroute?: boolean;
}

function buildRequestBody(
  origin: LatLng,
  destination: NativeDestination,
  options: FetchSafeRoutesOptions,
): RouteRequestDto {
  const destinationName = destination.name.trim();
  const safetyPreference = options.safetyPreference;
  return {
    origin,
    destination: {
      lat: destination.lat,
      lng: destination.lng,
      ...(destinationName ? { name: destinationName } : {}),
    },
    ...(safetyPreference ? { safetyPreference } : {}),
    ...(options.reroute ? { reroute: true } : {}),
  };
}

function toRouteOption(dto: SafeRouteResponseDto): RouteOption {
  return {
    ...dto,
    path: dto.path ?? [],
    steps: dto.steps ?? [],
    score: dto.score ?? 0,
    provenance: dto.provenance,
    markers: toRouteMapPois(dto.markers ?? []),
  };
}

export async function fetchSafeRoutes(
  origin: LatLng,
  destination: NativeDestination,
  options: FetchSafeRoutesOptions = {},
): Promise<RouteOption[]> {
  let response;
  try {
    response = await httpClient.post<SafeRouteResponseDto[]>(
      SAFE_COMPARE_PATH,
      buildRequestBody(origin, destination, options),
      { signal: options.signal },
    );
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 503) {
      throw new RouteSearchUnavailableError();
    }
    throw error;
  }
  return response.data.map(toRouteOption);
}
