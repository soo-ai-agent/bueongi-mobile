import axios, { type AxiosResponse } from "axios";
import { httpClient } from "../../common/api/httpClient";
import type { LatLng, NativeDestination, RouteMarker, RouteOption } from "../../common/types/types";
import type { RouteMarkerResponseDto, RouteRequestDto, SafeRouteResponseDto } from "../types/dto";
import { SafetyPreference } from "../enums/routeSearch";
import { MapMarkerType } from "../../common/enums/map";

const ROUTE_OPTIONS_PATH = "/api/routes";
const SERVICE_UNAVAILABLE_STATUS = 503;
const DRAWN_MARKER_TYPES = Object.values(MapMarkerType);

function toRouteMarkers(markers: RouteMarkerResponseDto[]): RouteMarker[] {
  const routeMarkers: RouteMarker[] = [];
  for (const marker of markers) {
    const type = DRAWN_MARKER_TYPES.find((drawnType) => drawnType === marker.type);
    if (!type) {
      continue;
    }
    routeMarkers.push({ ...marker, type, cameraCount: marker.cameraCount ?? 0 });
  }
  return routeMarkers;
}

export class RouteSearchUnavailableError extends Error {
  constructor() {
    super("route search unavailable");
    this.name = "RouteSearchUnavailableError";
  }
}

interface FetchSafeRoutesOptions {
  safetyPreference?: SafetyPreference;
  signal?: AbortSignal;
  /** 경로 이탈 재탐색이면 true — 백엔드가 외부 호출 예산을 달리 쓴다. */
  reroute?: boolean;
}

function buildRequestBody(
  origin: LatLng,
  destination: NativeDestination,
  options: FetchSafeRoutesOptions,
): RouteRequestDto {
  const body: RouteRequestDto = {
    origin,
    destination: { lat: destination.lat, lng: destination.lng },
  };
  const destinationName = destination.name.trim();
  if (destinationName) {
    body.destination.name = destinationName;
  }
  if (options.safetyPreference) {
    body.safetyPreference = options.safetyPreference;
  }
  if (options.reroute) {
    body.reroute = true;
  }
  return body;
}

function toRouteOption(dto: SafeRouteResponseDto): RouteOption {
  return {
    ...dto,
    path: dto.path ?? [],
    steps: dto.steps ?? [],
    score: dto.score ?? 0,
    markers: toRouteMarkers(dto.markers ?? []),
    scoreDetail: dto.scoreDetail ?? { safePathOverlap: 0, unscoredItems: [] },
    source: dto.source ?? { basedOn: "", origin: "" },
  };
}

export async function fetchSafeRoutes(
  origin: LatLng,
  destination: NativeDestination,
  options: FetchSafeRoutesOptions = {},
): Promise<RouteOption[]> {
  let response: AxiosResponse<SafeRouteResponseDto[]>;
  try {
    response = await httpClient.post<SafeRouteResponseDto[]>(
      ROUTE_OPTIONS_PATH,
      buildRequestBody(origin, destination, options),
      { signal: options.signal },
    );
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === SERVICE_UNAVAILABLE_STATUS) {
      throw new RouteSearchUnavailableError();
    }
    throw error;
  }
  return response.data.map(toRouteOption);
}
