import { fetchSafeRoutes } from "../api/routes";
import type { LatLng, NativeDestination, RouteMarker, RouteOption } from "../../common/types/types";
import type { RouteMarkerResponseDto, RouteRequestDto, SafeRouteResponseDto } from "../types/dto";
import { SafetyPreference } from "../enums/routeSearch";
import { MapMarkerType } from "../../common/enums/map";

const DRAWN_MARKER_TYPES: MapMarkerType[] = Object.values(MapMarkerType);

function isDrawnType(type: string): type is MapMarkerType {
  const drawnTypes: string[] = DRAWN_MARKER_TYPES;
  return drawnTypes.includes(type);
}

function toRouteMarkers(markers: RouteMarkerResponseDto[]): RouteMarker[] {
  const routeMarkers: RouteMarker[] = [];
  for (const marker of markers) {
    const type: string = marker.type;
    if (isDrawnType(type)) {
      routeMarkers.push({ ...marker, type, cameraCount: marker.cameraCount ?? 0 });
    }
  }
  return routeMarkers;
}

interface SafeRouteSearchOptions {
  safetyPreference?: SafetyPreference;
  signal?: AbortSignal;
  reroute?: boolean;
}

function buildRequestBody(
  origin: LatLng,
  destination: NativeDestination,
  options: SafeRouteSearchOptions,
): RouteRequestDto {
  const body: RouteRequestDto = {
    origin,
    destination: { lat: destination.lat, lng: destination.lng },
  };
  const destinationName: string = destination.name.trim();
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

export async function searchSafeRoutes(
  origin: LatLng,
  destination: NativeDestination,
  options: SafeRouteSearchOptions = {},
): Promise<RouteOption[]> {
  const body: RouteRequestDto = buildRequestBody(origin, destination, options);
  const dtos: SafeRouteResponseDto[] = await fetchSafeRoutes(body, options.signal);
  return dtos.map(toRouteOption);
}
