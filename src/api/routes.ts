import { API_BASE_URL } from "../config";
import type { LatLng, NativeDestination, RouteOption } from "../types";
import type { SafeRouteResponseDto } from "./dto";

export const SAFE_COMPARE_PATH = "/api/routes/safe-compare";
export enum SafetyPreference {
  BALANCED = "balanced",
  SAFE = "safe",
  SAFEST = "safest",
}

export interface FetchSafeRoutesOptions {
  safetyPreference?: SafetyPreference;
  signal?: AbortSignal;
}

interface RouteRequestDto {
  origin: LatLng;
  destination: LatLng & { name?: string };
  safetyPreference?: SafetyPreference;
}

function buildRequestBody(
  origin: LatLng,
  destination: NativeDestination,
  safetyPreference?: SafetyPreference,
): RouteRequestDto {
  const destinationName = destination.name.trim();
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
    body: JSON.stringify(
      buildRequestBody(origin, destination, options.safetyPreference),
    ),
    signal: options.signal,
  });
  if (!response.ok) {
    throw new Error(`Safe route compare failed (${response.status})`);
  }

  const routes: SafeRouteResponseDto[] = await response.json();
  return routes.map(toRouteOption);
}
