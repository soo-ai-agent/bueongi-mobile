import type { LatLng, RouteMarker } from "../../common/types/types";
import { api, ApiError, NO_CONFIGURATION } from "../../common/api/httpClient";
import type {
  CreateShareRequestDto, CreateShareResponseDto, SaveShareRouteRequestDto,
  ShareRouteMarkerRequestDto, ShareWatchingResponseDto, UpdateShareLocationRequestDto
} from "../types/dto";
import type { CreateShareResponse, ShareRemaining, ShareRoute } from "../types/share";

export const SHARE_LOCATION_INTERVAL_MILLISECONDS: number = 5000;
const NOT_FOUND_STATUS: number = 404;
const REQUEST_TIMEOUT_STATUS: number = 408;
const TOO_MANY_REQUESTS_STATUS: number = 429;
const CLIENT_ERROR_MINIMUM_STATUS: number = 400;
const SERVER_ERROR_MINIMUM_STATUS: number = 500;
const MAXIMUM_LATITUDE: number = 90;
const MAXIMUM_LONGITUDE: number = 180;
const NO_REMAINING: ShareRemaining = { remainingMeters: 0, remainingSeconds: 0 };

export class ShareTimeOverError extends Error {
  constructor(message: string = "공유가 만료되었거나 토큰이 없습니다") {
    super(message);
    this.name = "ShareTimeOverError";
  }
}

export class ShareBlockedError extends Error {
  constructor(message: string = "서버가 공유 요청을 거절했습니다") {
    super(message);
    this.name = "ShareBlockedError";
  }
}

function isRetryBlocked(status: number): boolean {
  if (status === REQUEST_TIMEOUT_STATUS || status === TOO_MANY_REQUESTS_STATUS) {
    return false;
  }
  return status >= CLIENT_ERROR_MINIMUM_STATUS && status < SERVER_ERROR_MINIMUM_STATUS;
}

async function sendToShare(path: string, body: object): Promise<void> {
  try {
    await api.post<unknown>(path, body, NO_CONFIGURATION);
  } catch (error) {
    if (error instanceof ApiError && error.status === NOT_FOUND_STATUS) {
      throw new ShareTimeOverError();
    }
    if (error instanceof ApiError && isRetryBlocked(error.status)) {
      throw new ShareBlockedError(error.message);
    }
    throw error;
  }
}

function checkToken(token: string): string {
  const trimmed: string = token.trim();
  if (!trimmed) {
    throw new ShareBlockedError("위치 공유 토큰이 없습니다");
  }
  return trimmed;
}

function isOutsideEarth(location: LatLng): boolean {
  const isLatitudeTooBig: boolean = Math.abs(location.lat) > MAXIMUM_LATITUDE;
  const isLongitudeTooBig: boolean = Math.abs(location.lng) > MAXIMUM_LONGITUDE;
  return isLatitudeTooBig || isLongitudeTooBig;
}

function makeLocationBody(
  location: LatLng,
  ownerSecret: string,
  remaining: ShareRemaining,
): UpdateShareLocationRequestDto {
  const body: UpdateShareLocationRequestDto = { lat: location.lat, lng: location.lng, owner_secret: ownerSecret };
  if (remaining.remainingMeters > 0) {
    body.remaining_meters = remaining.remainingMeters;
  }
  if (remaining.remainingSeconds > 0) {
    body.remaining_seconds = remaining.remainingSeconds;
  }
  return body;
}

function makeMarkerDto(marker: RouteMarker): ShareRouteMarkerRequestDto {
  return {
    type: marker.type,
    lat: marker.lat,
    lng: marker.lng,
    x: marker.x,
    y: marker.y,
    name: marker.name,
    purpose: marker.usedFor,
    camera_count: marker.cameraCount,
    address: marker.address,
    phone: marker.phone,
  };
}

function makeMarkerDtos(markers: RouteMarker[]): ShareRouteMarkerRequestDto[] {
  const markerDtos: ShareRouteMarkerRequestDto[] = [];
  for (const marker of markers) {
    const markerDto: ShareRouteMarkerRequestDto = makeMarkerDto(marker);
    markerDtos.push(markerDto);
  }
  return markerDtos;
}

function makeRouteBody(ownerSecret: string, route: ShareRoute): SaveShareRouteRequestDto {
  const markers: ShareRouteMarkerRequestDto[] = makeMarkerDtos(route.safetySpotMarkers);
  return {
    owner_secret: ownerSecret,
    destination: { name: route.destination.name, lat: route.destination.lat, lng: route.destination.lng },
    path: route.path,
    markers,
    total_distance_m: route.totalDistanceMeters,
    total_time_s: route.totalTimeSeconds,
    type: route.type,
  };
}

export async function makeShare(lastsHours: number, routeSeconds: number): Promise<CreateShareResponse> {
  const body: CreateShareRequestDto = { expires_in_hours: lastsHours };
  const seconds: number = Math.round(routeSeconds);
  if (seconds > 0) {
    body.eta_seconds = seconds;
  }

  const dto: CreateShareResponseDto = await api.post<CreateShareResponseDto>("/share/create", body, NO_CONFIGURATION);
  return { token: dto.token, ownerSecret: dto.owner_secret, shareUrl: dto.share_url, endsAt: dto.expires_at };
}

export async function sendShareLocation(
  token: string,
  location: LatLng,
  ownerSecret: string,
  remaining: ShareRemaining = NO_REMAINING,
): Promise<void> {
  const shareToken: string = checkToken(token);
  if (isOutsideEarth(location)) {
    throw new Error("위치 갱신에 유효한 좌표가 필요합니다");
  }

  const body: UpdateShareLocationRequestDto = makeLocationBody(location, ownerSecret, remaining);
  await sendToShare(`/share/${encodeURIComponent(shareToken)}/location`, body);
}

export async function saveShareRoute(token: string, ownerSecret: string, route: ShareRoute): Promise<void> {
  const shareToken: string = checkToken(token);
  const body: SaveShareRouteRequestDto = makeRouteBody(ownerSecret, route);
  await sendToShare(`/share/${encodeURIComponent(shareToken)}/route`, body);
}

export async function endShare(token: string, ownerSecret: string): Promise<void> {
  const shareToken: string = checkToken(token);
  try {
    await sendToShare(`/share/${encodeURIComponent(shareToken)}/end`, { owner_secret: ownerSecret });
  } catch (error) {
    if (error instanceof ShareTimeOverError) {
      return;
    }
    throw error;
  }
}

export async function getShareWatching(token: string, ownerSecret: string): Promise<boolean> {
  const shareToken: string = checkToken(token);
  const dto: ShareWatchingResponseDto = await api.post<ShareWatchingResponseDto>(
    `/share/${encodeURIComponent(shareToken)}/watching`,
    { owner_secret: ownerSecret },
    NO_CONFIGURATION,
  );
  return dto.watching;
}
