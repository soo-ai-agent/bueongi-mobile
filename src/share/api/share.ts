import type { LatLng } from "../../common/types/types";
import { api, ApiError } from "../../common/api/httpClient";
import type {
  CreateShareRequestDto, CreateShareResponseDto, SaveShareRouteRequestDto,
  ShareRouteMarkerRequestDto, ShareWatchingResponseDto, UpdateShareLocationRequestDto
} from "../types/dto";
import { ShareExpiresHours } from "../enums/share";
import type { CreateShareResponse, ShareRemaining, ShareRoute } from "../types/share";
export const SHARE_LOCATION_INTERVAL_MS: number = 5000;
const NOT_FOUND_STATUS: number = 404;
const MAX_LATITUDE: number = 90;
const MAX_LONGITUDE: number = 180;

export class ShareExpiredError extends Error {
  constructor(message: string = "공유가 만료되었거나 토큰이 없습니다") {
    super(message);
    this.name = "ShareExpiredError";
  }
}
// expiresAt 은 AsyncStorage 구버전 저장분에 없을 수 있다(하위호환) — 없으면 만료로 보지 않는다.
export function isShareExpired(share: { expiresAt?: string }, nowMs: number = Date.now()): boolean {
  if (!share.expiresAt) {
    return false;
  }
  const parsed: number = Date.parse(share.expiresAt);
  return Number.isFinite(parsed) && parsed <= nowMs;
}

async function postToShare<ResponseDto = unknown>(path: string, body: object): Promise<ResponseDto> {
  try {
    return await api.post<ResponseDto>(path, body);
  } catch (error) {
    if (error instanceof ApiError && error.status === NOT_FOUND_STATUS) {
      throw new ShareExpiredError();
    }
    throw error;
  }
}

function resolveToken(token: string): string {
  const trimmed: string = token.trim();
  if (!trimmed) {
    throw new Error("위치 공유 토큰이 없습니다");
  }
  return trimmed;
}

export async function createShare(expiresInHours: ShareExpiresHours, etaSeconds: number): Promise<CreateShareResponse> {
  const body: CreateShareRequestDto = { expires_in_hours: expiresInHours };
  const eta: number = Math.round(etaSeconds);
  if (eta > 0) {
    body.eta_seconds = eta;
  }
  const dto: CreateShareResponseDto = await api.post<CreateShareResponseDto>("/share/create", body);
  return {
    token: dto.token, ownerSecret: dto.owner_secret, shareUrl: dto.share_url,
    expiresAt: dto.expires_at
  };
}
export async function updateShareLocation(
  token: string,
  location: LatLng,
  ownerSecret: string,
  remaining?: ShareRemaining,
): Promise<void> {
  const shareToken: string = resolveToken(token);
  if (Math.abs(location.lat) > MAX_LATITUDE || Math.abs(location.lng) > MAX_LONGITUDE) {
    throw new Error("위치 갱신에 유효한 좌표가 필요합니다");
  }
  const body: UpdateShareLocationRequestDto = {
    lat: location.lat, lng: location.lng, owner_secret: ownerSecret
  };
  const remainingMeters: number = remaining?.remainingMeters ?? 0;
  if (remainingMeters > 0) {
    body.remaining_meters = remainingMeters;
  }
  const remainingSeconds: number = remaining?.remainingSeconds ?? 0;
  if (remainingSeconds > 0) {
    body.remaining_seconds = remainingSeconds;
  }
  await postToShare(`/share/${encodeURIComponent(shareToken)}/location`, body);
}
export async function saveShareRoute(token: string, ownerSecret: string, route: ShareRoute): Promise<void> {
  const shareToken: string = resolveToken(token);
  const markers: ShareRouteMarkerRequestDto[] = [];
  for (const marker of route.safetySpotMarkers) {
    markers.push({
      type: marker.type, lat: marker.lat, lng: marker.lng, x: marker.x, y: marker.y, name: marker.name,
      purpose: marker.purpose, camera_count: marker.cameraCount, address: marker.address, phone: marker.phone
    });
  }
  const body: SaveShareRouteRequestDto = {
    owner_secret: ownerSecret,
    destination: { name: route.destination.name, lat: route.destination.lat, lng: route.destination.lng },
    path: route.path,
    markers,
    total_distance_m: route.totalDistanceMeters,
    total_time_s: route.totalTimeSeconds,
    type: route.type,
  };
  await postToShare(`/share/${encodeURIComponent(shareToken)}/route`, body);
}
export async function endShare(token: string, ownerSecret: string): Promise<void> {
  const shareToken: string = resolveToken(token);
  try {
    await postToShare(`/share/${encodeURIComponent(shareToken)}/end`, { owner_secret: ownerSecret });
  } catch (error) {
    if (error instanceof ShareExpiredError) {
      return;
    }
    throw error;
  }
}

export async function getShareWatching(token: string, ownerSecret: string): Promise<boolean> {
  const shareToken: string = resolveToken(token);
  try {
    const dto: ShareWatchingResponseDto = await api.post<ShareWatchingResponseDto>(
      `/share/${encodeURIComponent(shareToken)}/watching`,
      { owner_secret: ownerSecret },
    );
    return dto.watching;
  } catch (error) {
    if (error instanceof ApiError) {
      return false;
    }
    throw error;
  }
}
