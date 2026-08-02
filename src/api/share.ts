import Constants from 'expo-constants';
import type { LatLng } from '../types';
import { hasValidLatLng, isFiniteInRange } from '../geo';

/**
 * 위치 공유 서버 클라이언트(네이티브) — 웹 `features/share/services/shareSession.ts`·`shareLocationLoop.ts`의 RN 이식.
 *
 * 백엔드 계약(`/share/*`, 1~3시간 TTL) 그대로(재구현 금지):
 * - POST /share/create            { expires_in_hours } -> { token, owner_secret, share_url, expires_at }
 * - POST /share/{token}/location  { lat, lng, owner_secret, remaining_m?, remaining_s? } -> { updated_at, expires_at }
 * - POST /share/{token}/end       { owner_secret } -> 종료(멱등, 404도 성공 취급)
 * - POST /share/{token}/watching  { owner_secret } -> { watching, lat, lng, updated_at, expired }
 *
 * base URL은 웹 `VITE_SHARE_API_BASE_URL` 대응으로 expo `extra.apiBaseUrl`을 쓴다(vite가 `/share/*`를 8119로 프록시).
 * 공유 API는 만료/토큰없음을 404 값으로 주므로, 네이티브 라우팅 클라이언트(routes.ts)와 동일하게 fetch 상태코드를 직접 분기한다.
 */

const extra = (Constants.expoConfig?.extra ?? {}) as { apiBaseUrl?: string };
const SHARE_API_BASE_URL: string = (extra.apiBaseUrl ?? 'https://localhost:3619').replace(/\/+$/, '');

/** 보호자 웹의 5초 폴링과 짝을 이루는 위치 전송 주기. */
export const SHARE_LOCATION_INTERVAL_MS: number = 5000;

export type ShareExpiresHours = 1 | 2 | 3;

/**
 * 공유 만료/토큰 부재(서버 404) 전용 에러. 위치 전송 루프가 일시적 네트워크 오류와 구분해
 * "더 보낼 필요 없음 → 루프 종료" 신호로 쓴다(instanceof로 판별).
 */
export class ShareExpiredError extends Error {
  constructor(message = '공유가 만료되었거나 토큰이 없습니다') {
    super(message);
    this.name = 'ShareExpiredError';
  }
}

/**
 * 저장된 공유 세션이 만료됐는지 판정한다(재로드/재시작 후 재사용 가드 — 웹 isShareExpired 동형).
 * expiresAt이 없거나 파싱 불가면 만료로 단정하지 않는다(실제 죽은 링크는 전송 루프의 서버 404 처리에 맡긴다).
 */
export function isShareExpired(share: { expiresAt?: string }, nowMs: number = Date.now()): boolean {
  if (!share.expiresAt) {
    return false;
  }
  const parsed: number = Date.parse(share.expiresAt);
  return Number.isFinite(parsed) && parsed <= nowMs;
}

export interface CreateShareResponse {
  /** 공유 URL에 담기는 읽기 전용 토큰(보호자가 위치를 조회). */
  token: string;
  /** 위치 쓰기/종료에 필요한 비밀(앱만 보관, 공유 URL엔 미포함). 매 전송/종료에 본문으로 보낸다. */
  ownerSecret: string;
  shareUrl: string;
  expiresAt: string;
}

/** 위치 전송 시 함께 보내는 잔여 거리/시간(선택). 비유한/음수는 서버로 보내지 않는다. */
export interface ShareRemaining {
  remainingM?: number | null;
  remainingS?: number | null;
}

/** 관리자(사용자 본인) 전용 공유 상태: 보호자가 보는 중인지 + 현재 공유 위치. owner_secret 필요. */
export interface ShareOwnerView {
  watching: boolean;
  lat: number | null;
  lng: number | null;
  updatedAt: string | null;
  expired: boolean;
}

function isOkStatus(status: number): boolean {
  return status >= 200 && status < 300;
}

/** 유한하고 0 이상이면 그대로, 아니면 null(잔여 거리/시간의 정직한 표기용). */
function toFiniteNonNegOrNull(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0 ? value : null;
}

function resolveToken(token: string): string {
  const trimmed: string = token.trim();
  if (!trimmed) {
    throw new Error('위치 공유 토큰이 없습니다');
  }
  return trimmed;
}

/**
 * POST /share/create — 공유 토큰/URL 생성. TTL은 1~3시간만 허용(설계 기준).
 * etaSeconds(선택)를 주면 예정 도착까지 남은 시간을 함께 보내, 서버 미도착 감시(워치독)가 기준 시각을 잡게 한다.
 * 유효(유한·양수)할 때만 싣는다 — 없으면 서버는 그 세션을 감시에서 제외한다(하위호환).
 */
export async function createShare(
  expiresInHours: ShareExpiresHours,
  etaSeconds?: number,
): Promise<CreateShareResponse> {
  if (expiresInHours !== 1 && expiresInHours !== 2 && expiresInHours !== 3) {
    throw new Error('공유 만료는 1, 2, 3시간만 허용됩니다');
  }
  const eta: number | null =
    typeof etaSeconds === 'number' && Number.isFinite(etaSeconds) && etaSeconds > 0 ? Math.round(etaSeconds) : null;
  const response: Response = await fetch(`${SHARE_API_BASE_URL}/share/create`, {
    method: 'POST',
    headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
    body: JSON.stringify({
      expires_in_hours: expiresInHours,
      ...(eta !== null ? { eta_seconds: eta } : {}),
    }),
  });
  if (!isOkStatus(response.status)) {
    throw new Error(`공유 생성 실패: ${response.status}`);
  }
  const payload: Record<string, unknown> = (await response.json()) as Record<string, unknown>;
  const token: unknown = payload.token;
  const ownerSecret: unknown = payload.owner_secret ?? payload.ownerSecret;
  const shareUrl: unknown = payload.share_url ?? payload.shareUrl;
  const expiresAt: unknown = payload.expires_at ?? payload.expiresAt;
  if (
    typeof token !== 'string' ||
    typeof ownerSecret !== 'string' ||
    typeof shareUrl !== 'string' ||
    typeof expiresAt !== 'string'
  ) {
    throw new Error('공유 생성 응답에 token/owner_secret/share_url/expires_at이 없습니다');
  }
  return { token, ownerSecret, shareUrl, expiresAt };
}

/** POST /share/{token}/location — 사용자 현재 위치 갱신(공유 중 5초마다). owner_secret(쓰기 비밀) 필요. */
export async function updateShareLocation(
  token: string,
  location: LatLng,
  ownerSecret: string,
  remaining?: ShareRemaining | null,
): Promise<void> {
  const shareToken: string = resolveToken(token);
  if (!isFiniteInRange(location.lat, -90, 90) || !isFiniteInRange(location.lng, -180, 180)) {
    throw new Error('위치 갱신에 유효한 좌표가 필요합니다');
  }
  // 잔여 거리/시간은 유효할 때만 싣는다(비유한/음수는 생략 — 보호자에게 0m/음수 오표기 방지).
  const remainingM: number | null = toFiniteNonNegOrNull(remaining?.remainingM);
  const remainingS: number | null = toFiniteNonNegOrNull(remaining?.remainingS);
  const response: Response = await fetch(`${SHARE_API_BASE_URL}/share/${encodeURIComponent(shareToken)}/location`, {
    method: 'POST',
    headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
    body: JSON.stringify({
      lat: location.lat,
      lng: location.lng,
      owner_secret: ownerSecret,
      ...(remainingM !== null ? { remaining_m: remainingM } : {}),
      ...(remainingS !== null ? { remaining_s: remainingS } : {}),
    }),
  });
  // 만료/없는 토큰은 404 — 호출부(루프)가 공유 중단으로 처리하도록 표면화.
  if (response.status === 404) {
    throw new ShareExpiredError();
  }
  if (!isOkStatus(response.status)) {
    throw new Error(`위치 갱신 실패: ${response.status}`);
  }
}

/**
 * POST /share/{token}/end — 공유 종료(사용자 도착/중단). 호출 후 보호자 페이지는 "공유 종료"로 바뀐다.
 * 멱등 계약: 이미 만료/없는 토큰(404)도 "이미 종료됨"으로 간주해 에러로 보지 않는다.
 */
export async function endShare(token: string, ownerSecret: string): Promise<void> {
  const shareToken: string = resolveToken(token);
  const response: Response = await fetch(`${SHARE_API_BASE_URL}/share/${encodeURIComponent(shareToken)}/end`, {
    method: 'POST',
    headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
    body: JSON.stringify({ owner_secret: ownerSecret }),
  });
  if (!isOkStatus(response.status) && response.status !== 404) {
    throw new Error(`공유 종료 실패: ${response.status}`);
  }
}

function toCoordinate(payload: Record<string, unknown>): Pick<ShareOwnerView, 'lat' | 'lng'> {
  const lat: number | null = isFiniteInRange(payload.lat, -90, 90) ? payload.lat : null;
  const lng: number | null = isFiniteInRange(payload.lng, -180, 180) ? payload.lng : null;
  if (lat === null || lng === null) {
    return { lat: null, lng: null };
  }
  return { lat, lng };
}

/**
 * POST /share/{token}/watching — 관리자 전용 조회: 보호자 시청 여부 + 현재 공유 위치(owner_secret 필요).
 * 이 호출 자체는 시청자로 집계되지 않으므로 길안내 중 주기 확인해도 안전하다.
 * 잘못된 비밀/네트워크 오류/404는 "보는 사람 없음 + 공유 종료"로 정직하게 표면화한다.
 */
export async function getShareOwnerView(token: string, ownerSecret: string): Promise<ShareOwnerView> {
  const shareToken: string = resolveToken(token);
  const response: Response = await fetch(`${SHARE_API_BASE_URL}/share/${encodeURIComponent(shareToken)}/watching`, {
    method: 'POST',
    headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
    body: JSON.stringify({ owner_secret: ownerSecret }),
  });
  if (!isOkStatus(response.status)) {
    return { watching: false, lat: null, lng: null, updatedAt: null, expired: true };
  }
  const payload: Record<string, unknown> = (await response.json()) as Record<string, unknown>;
  const { lat, lng } = toCoordinate(payload);
  const updatedAtRaw: unknown = payload.updated_at ?? payload.updatedAt;
  return {
    watching: payload.watching === true,
    lat,
    lng,
    updatedAt: typeof updatedAtRaw === 'string' ? updatedAtRaw : null,
    expired: payload.expired === true,
  };
}

/** 보호자가 현재 공유 위치를 보고 있는지만 얕게 확인(길안내 '동행 중' 알림용). 이 호출도 시청자로 집계되지 않는다. */
export async function getShareWatching(token: string, ownerSecret: string): Promise<boolean> {
  return (await getShareOwnerView(token, ownerSecret)).watching;
}

/** 현재 위치 공급자. null/throw 시 해당 틱은 전송을 건너뛴다. */
export type LocationProvider = () => Promise<LatLng | null> | LatLng | null;

export interface ShareLocationLoopOptions {
  /** 전송 1회당 좌표 공급자(GPS). */
  getLocation: LocationProvider;
  /** 쓰기/종료 비밀(앱만 보유). 매 전송 본문 owner_secret으로 보낸다. */
  ownerSecret: string;
  /** 전송 1회당 잔여 거리/시간 공급자(선택). null/throw/미제공 시 잔여값 없이 좌표만 전송한다. */
  getRemaining?: () => ShareRemaining | null;
  /** 전송 주기(ms). 기본 5초. */
  intervalMs?: number;
  /** 공유 만료(서버 404) 시 호출. 이후 루프는 자동 중단된다. */
  onExpired?: () => void;
  /** 일시적 전송 실패 시 호출(루프는 계속). */
  onError?: (error: unknown) => void;
}

export interface ShareLocationLoopHandle {
  /** 루프 중단(멱등). */
  stop: () => void;
  /** 진행 중 여부. */
  isRunning: () => boolean;
}

/**
 * 5초 간격 위치 전송 루프 시작(웹 startShareLocationLoop 동형). 즉시 1회 보낸 뒤 interval로 반복한다.
 * - 위치를 못 얻거나 좌표가 무효면 그 틱만 건너뛴다(한 번의 GPS 실패로 공유를 끊지 않는다).
 * - 서버 만료(404 → ShareExpiredError)면 더 보낼 필요가 없어 스스로 멈춘다.
 * - 일시적 네트워크 오류는 onError로 표면화하되 루프는 계속한다(거짓 "공유 종료" 금지).
 * 반환 handle.stop()으로 언마운트 시 중단한다.
 */
export function startShareLocationLoop(token: string, options: ShareLocationLoopOptions): ShareLocationLoopHandle {
  const intervalMs: number = options.intervalMs ?? SHARE_LOCATION_INTERVAL_MS;
  let stopped: boolean = false;
  let timer: ReturnType<typeof setInterval> | null = null;

  const stop = () => {
    if (stopped) {
      return;
    }
    stopped = true;
    if (timer !== null) {
      clearInterval(timer);
      timer = null;
    }
  };

  const tick = async () => {
    if (stopped) {
      return;
    }
    let location: LatLng | null;
    try {
      location = await options.getLocation();
    } catch {
      // GPS 권한/타임아웃 등 — 이 틱만 건너뛴다(루프 유지).
      return;
    }
    if (!location || !hasValidLatLng(location)) {
      return;
    }
    // 잔여 거리/시간(선택). 공급자가 throw해도 좌표 전송은 막지 않는다.
    let remaining: ShareRemaining | null = null;
    try {
      remaining = options.getRemaining?.() ?? null;
    } catch {
      remaining = null;
    }
    try {
      await updateShareLocation(token, location, options.ownerSecret, remaining);
    } catch (error) {
      if (stopped) {
        return;
      }
      if (error instanceof ShareExpiredError) {
        options.onExpired?.();
        stop(); // 더 보낼 필요 없음 — 루프 종료.
        return;
      }
      options.onError?.(error);
    }
  };

  void tick(); // 진입 즉시 1회.
  timer = setInterval(() => {
    void tick();
  }, intervalMs);

  return { stop, isRunning: () => !stopped };
}
