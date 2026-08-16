import type { LatLng } from "../../../shared/types/types";
import { API_BASE_URL } from "../../../shared/lib/config";
import type { CreateShareResponseDto, ShareWatchingResponseDto } from "../../../shared/api/dto";
import { ShareExpiresHours } from "../enums/share";
const SHARE_API_BASE_URL = API_BASE_URL.replace(/\/+$/, "");
export const SHARE_LOCATION_INTERVAL_MS: number = 5000;

export class ShareExpiredError extends Error {
  constructor(message = "공유가 만료되었거나 토큰이 없습니다") {
    super(message);
    this.name = "ShareExpiredError";
  }
}
// expiresAt 은 AsyncStorage 구버전 저장분에 없을 수 있다(하위호환) — 없으면 만료로 보지 않는다.
export function isShareExpired(
  share: { expiresAt?: string },
  nowMs: number = Date.now(),
): boolean {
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
function isOkStatus(status: number): boolean {
  return status >= 200 && status < 300;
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
  const response: Response = await fetch(`${SHARE_API_BASE_URL}/share/create`, {
    method: "POST",
    headers: { Accept: "application/json", "Content-Type": "application/json" },
    body: JSON.stringify({
      expires_in_hours: expiresInHours,
      ...(eta > 0 ? { eta_seconds: eta } : {}),
    }),
  });
  if (!isOkStatus(response.status)) {
    throw new Error(`공유 생성 실패: ${response.status}`);
  }
  const dto: CreateShareResponseDto = await response.json();
  return {
    token: dto.token,
    ownerSecret: dto.owner_secret,
    shareUrl: dto.share_url,
    expiresAt: dto.expires_at,
  };
}
export async function updateShareLocation(
  token: string,
  location: LatLng,
  ownerSecret: string,
  // 백그라운드 위치 태스크는 잔여 거리·시간 없이 호출한다.
  remaining?: ShareRemaining,
): Promise<void> {
  const shareToken: string = resolveToken(token);
  if (Math.abs(location.lat) > 90 || Math.abs(location.lng) > 180) {
    throw new Error("위치 갱신에 유효한 좌표가 필요합니다");
  }
  const remainingM = remaining?.remainingM ?? 0;
  const remainingS = remaining?.remainingS ?? 0;
  const response: Response = await fetch(
    `${SHARE_API_BASE_URL}/share/${encodeURIComponent(shareToken)}/location`,
    {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        lat: location.lat,
        lng: location.lng,
        owner_secret: ownerSecret,
        ...(remainingM > 0 ? { remaining_m: remainingM } : {}),
        ...(remainingS > 0 ? { remaining_s: remainingS } : {}),
      }),
    },
  );
  if (response.status === 404) {
    throw new ShareExpiredError();
  }
  if (!isOkStatus(response.status)) {
    throw new Error(`위치 갱신 실패: ${response.status}`);
  }
}
export async function endShare(
  token: string,
  ownerSecret: string,
): Promise<void> {
  const shareToken: string = resolveToken(token);
  const response: Response = await fetch(
    `${SHARE_API_BASE_URL}/share/${encodeURIComponent(shareToken)}/end`,
    {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ owner_secret: ownerSecret }),
    },
  );
  if (!isOkStatus(response.status) && response.status !== 404) {
    throw new Error(`공유 종료 실패: ${response.status}`);
  }
}

export async function getShareWatching(
  token: string,
  ownerSecret: string,
): Promise<boolean> {
  const shareToken: string = resolveToken(token);
  const response: Response = await fetch(
    `${SHARE_API_BASE_URL}/share/${encodeURIComponent(shareToken)}/watching`,
    {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ owner_secret: ownerSecret }),
    },
  );
  if (!isOkStatus(response.status)) {
    return false;
  }
  const dto: ShareWatchingResponseDto = await response.json();
  return dto.watching;
}
// 위치 미획득이면 undefined — 그 틱의 전송은 건너뛴다.
export type LocationProvider = () =>
  Promise<LatLng | undefined> | LatLng | undefined;

export interface ShareLocationLoopOptions {
  getLocation: LocationProvider;
  ownerSecret: string;
  getRemaining: () => ShareRemaining;
  /** 미지정이면 기본 전송 주기(SHARE_LOCATION_INTERVAL_MS). */
  intervalMs?: number;
  onExpired: () => void;
  onError: (error: Error) => void;
}

export interface ShareLocationLoopHandle {
  stop: () => void;
  isRunning: () => boolean;
}
export function startShareLocationLoop(
  token: string,
  options: ShareLocationLoopOptions,
): ShareLocationLoopHandle {
  const intervalMs: number = options.intervalMs ?? SHARE_LOCATION_INTERVAL_MS;
  let stopped: boolean = false;
  // 기동 전·stop() 후에는 타이머가 없다.
  let timer: ReturnType<typeof setInterval> | undefined;

  const stop = () => {
    if (stopped) {
      return;
    }
    stopped = true;
    if (timer !== undefined) {
      clearInterval(timer);
      timer = undefined;
    }
  };

  const tick = async () => {
    if (stopped) {
      return;
    }
    // 위치 미획득이면 이번 틱은 전송하지 않는다.
    let location: LatLng | undefined;
    try {
      location = await options.getLocation();
    } catch {
      return;
    }
    if (!location) {
      return;
    }
    // getRemaining 이 던지면 잔여 정보 없이 전송한다.
    let remaining: ShareRemaining | undefined;
    try {
      remaining = options.getRemaining();
    } catch {
      remaining = undefined;
    }
    try {
      await updateShareLocation(
        token,
        location,
        options.ownerSecret,
        remaining,
      );
    } catch (error) {
      if (stopped) {
        return;
      }
      if (error instanceof ShareExpiredError) {
        options.onExpired();
        stop();
        return;
      }
      options.onError(
        error instanceof Error ? error : new Error("위치 공유에 실패했습니다"),
      );
    }
  };

  void tick();
  timer = setInterval(() => {
    void tick();
  }, intervalMs);

  return { stop, isRunning: () => !stopped };
}
