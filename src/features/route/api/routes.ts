import { API_BASE_URL } from "../../../shared/lib/config";
import type { LatLng, NativeDestination, RouteOption } from "../../../shared/types/types";
import type { SafeRouteResponseDto } from "../../../shared/api/dto";
import { SafetyPreference } from "../enums/route";

export const SAFE_COMPARE_PATH = "/api/routes/safe-compare";

export interface FetchSafeRoutesOptions {
  /** 미지정이면 백엔드 기본 안전 성향 — 재탐색 호출부는 생략한다. */
  safetyPreference?: SafetyPreference;
  /** 요청 중단이 필요 없는 호출부(재탐색)는 생략한다. */
  signal?: AbortSignal;
}

interface RouteRequestDto {
  origin: LatLng;
  /** 빈 목적지명은 키 생략 — 요청 와이어 규격. */
  destination: LatLng & { name?: string };
  /** 미지정이면 키 생략 — 백엔드가 기본 성향을 적용한다. */
  safetyPreference?: SafetyPreference;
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
  };
}

function toRouteOption(dto: SafeRouteResponseDto): RouteOption {
  return {
    ...dto,
    path: dto.path ?? [],
    steps: dto.steps ?? [],
    score: dto.score ?? 0,
    provenance: dto.provenance
      ? { ...dto.provenance, basedOn: dto.provenance.basedOn ?? "" }
      : undefined,
    markers: (dto.markers ?? []).map((marker) => ({
      ...marker,
      name: marker.name ?? "",
      purpose: marker.purpose ?? "",
      cameraCount: marker.cameraCount ?? 0,
      address: marker.address ?? "",
      phone: marker.phone ?? "",
    })),
  };
}

export async function fetchSafeRoutes(
  origin: LatLng,
  destination: NativeDestination,
  options: FetchSafeRoutesOptions = {},
): Promise<RouteOption[]> {
  const response = await fetch(`${API_BASE_URL}${SAFE_COMPARE_PATH}`, {
    method: "POST",
    headers: { Accept: "application/json", "Content-Type": "application/json" },
    body: JSON.stringify(buildRequestBody(origin, destination, options)),
    signal: options.signal,
  });
  if (!response.ok) {
    throw new Error(`Safe route compare failed (${response.status})`);
  }

  const routes: SafeRouteResponseDto[] = await response.json();
  return routes.map(toRouteOption);
}
