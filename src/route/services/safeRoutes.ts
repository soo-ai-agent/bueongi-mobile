import { loadSafeRoutes } from "../api/routes";
import type { LatLng, NativeDestination, RouteMarker, RouteOption } from "../../common/types/types";
import type { RouteMarkerResponseDto, RouteRequestDto, SafeRouteResponseDto } from "../types/dto";
import { SafetyChoice } from "../enums/routeSearch";
import { MapMarkerType } from "../../common/enums/map";

const DRAWN_MARKER_TYPES: MapMarkerType[] = Object.values(MapMarkerType);

function isDrawnType(type: string): type is MapMarkerType {
  const drawnTypes: string[] = DRAWN_MARKER_TYPES;
  return drawnTypes.includes(type);
}

function makeRouteMarkers(markers: RouteMarkerResponseDto[]): RouteMarker[] {
  const routeMarkers: RouteMarker[] = [];
  for (const marker of markers) {
    const type: string = marker.type;
    if (isDrawnType(type)) {
      routeMarkers.push({
        type,
        x: marker.x,
        y: marker.y,
        lat: marker.lat,
        lng: marker.lng,
        name: marker.name,
        usedFor: marker.purpose,
        cameraCount: marker.cameraCount ?? 0,
        address: marker.address,
        phone: marker.phone,
      });
    }
  }
  return routeMarkers;
}

export interface SafeRouteSearchOptions {
  isSafeFirst: boolean;
  isReroute: boolean;
  signal: AbortSignal;
}

function makeRequestBody(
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
  if (options.isSafeFirst) {
    body.safetyPreference = SafetyChoice.SAFE;
  }
  if (options.isReroute) {
    body.reroute = true;
  }
  return body;
}

function makeRouteOption(dto: SafeRouteResponseDto): RouteOption {
  return {
    id: dto.id,
    time: dto.time,
    distance: dto.dist,
    type: dto.type,
    path: dto.path ?? [],
    steps: dto.steps ?? [],
    score: dto.score ?? 0,
    markers: makeRouteMarkers(dto.markers ?? []),
    scoreDetail: { noScoreItems: dto.scoreDetail?.unscoredItems ?? [] },
    source: dto.source ?? { basedOn: "", origin: "" },
  };
}

export async function findSafeRoutes(
  origin: LatLng,
  destination: NativeDestination,
  options: SafeRouteSearchOptions,
): Promise<RouteOption[]> {
  const body: RouteRequestDto = makeRequestBody(origin, destination, options);
  const dtos: SafeRouteResponseDto[] = await loadSafeRoutes(body, options.signal);
  return dtos.map(makeRouteOption);
}
