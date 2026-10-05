import type { AxiosResponse } from "axios";
import type { LatLng, NativeDestination, RouteMapPoi } from "../../common/types/types";
import { httpClient } from "../../common/api/httpClient";
import type { RouteType } from "../../common/enums/route";
import type {
  CreateShareResponseDto, SaveShareRouteRequestDto, ShareRouteMarkerRequestDto, ShareWatchingResponseDto
} from "../types/dto";
import { ShareExpiresHours } from "../enums/share";
export const SHARE_LOCATION_INTERVAL_MS: number = 5000;

export class ShareExpiredError extends Error {
  constructor(message = "공유가 만료되었거나 토큰이 없습니다") {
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

export interface CreateShareResponse {
  token: string;
  ownerSecret: string;
  shareUrl: string;
  expiresAt: string;
}
export interface ShareRemaining {
  remainingM: number;
  remainingS: number;
}
export interface ShareRoute {
  destination: NativeDestination;
  path: LatLng[];
  safetySpotMarkers: RouteMapPoi[];
  type: RouteType;
  totalDistanceM: number;
  totalTimeS: number;
}
function isOkStatus(status: number): boolean {
  return status >= 200 && status < 300;
}

/** 공유 API 는 404 를 "만료"라는 값으로 읽어야 해서, 비2xx 도 응답으로 받아 직접 분기한다. */
function postShare(path: string, body: object): Promise<AxiosResponse<unknown>> {
  return httpClient.post<unknown>(path, body, { validateStatus: () => true });
}

function resolveToken(token: string): string {
  const trimmed: string = token.trim();
  if (!trimmed) {
    throw new Error("위치 공유 토큰이 없습니다");
  }
  return trimmed;
}

export async function createShare(
  expiresInHours: ShareExpiresHours,
  etaSeconds: number,
): Promise<CreateShareResponse> {
  if (expiresInHours !== 1 && expiresInHours !== 2 && expiresInHours !== 3) {
    throw new Error("공유 만료는 1, 2, 3시간만 허용됩니다");
  }
  const eta = etaSeconds && etaSeconds > 0 ? Math.round(etaSeconds) : 0;
  const response = await postShare("/share/create", {
    expires_in_hours: expiresInHours,
    ...(eta > 0 ? { eta_seconds: eta } : {}),
  });
  if (!isOkStatus(response.status)) {
    throw new Error(`공유 생성 실패: ${response.status}`);
  }
  const dto = response.data as CreateShareResponseDto;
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
  if (Math.abs(location.lat) > 90 || Math.abs(location.lng) > 180) {
    throw new Error("위치 갱신에 유효한 좌표가 필요합니다");
  }
  const remainingM = remaining?.remainingM ?? 0;
  const remainingS = remaining?.remainingS ?? 0;
  const response = await postShare(`/share/${encodeURIComponent(shareToken)}/location`, {
    lat: location.lat,
    lng: location.lng,
    owner_secret: ownerSecret,
    ...(remainingM > 0 ? { remaining_m: remainingM } : {}),
    ...(remainingS > 0 ? { remaining_s: remainingS } : {}),
  });
  if (response.status === 404) {
    throw new ShareExpiredError();
  }
  if (!isOkStatus(response.status)) {
    throw new Error(`위치 갱신 실패: ${response.status}`);
  }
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
    total_distance_m: route.totalDistanceM,
    total_time_s: route.totalTimeS,
    type: route.type,
  };
  const response = await postShare(`/share/${encodeURIComponent(shareToken)}/route`, body);
  if (response.status === 404) {
    throw new ShareExpiredError();
  }
  if (!isOkStatus(response.status)) {
    throw new Error(`경로 등록 실패: ${response.status}`);
  }
}
export async function endShare(token: string, ownerSecret: string): Promise<void> {
  const shareToken: string = resolveToken(token);
  const response = await postShare(`/share/${encodeURIComponent(shareToken)}/end`, {
    owner_secret: ownerSecret,
  });
  if (!isOkStatus(response.status) && response.status !== 404) {
    throw new Error(`공유 종료 실패: ${response.status}`);
  }
}

export async function getShareWatching(token: string, ownerSecret: string): Promise<boolean> {
  const shareToken: string = resolveToken(token);
  const response = await postShare(`/share/${encodeURIComponent(shareToken)}/watching`, {
    owner_secret: ownerSecret,
  });
  if (!isOkStatus(response.status)) {
    return false;
  }
  const dto = response.data as ShareWatchingResponseDto;
  return dto.watching;
}
