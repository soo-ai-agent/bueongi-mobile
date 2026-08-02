import { useEffect, useRef, useState } from 'react';
import { AppState, type AppStateStatus, type NativeEventSubscription } from 'react-native';
import type { LatLng } from '../types';
import {
  createShare,
  endShare,
  getShareWatching,
  startShareLocationLoop,
  SHARE_LOCATION_INTERVAL_MS,
  type CreateShareResponse,
  type ShareRemaining,
} from '../api/share';
import { loadActiveShare, saveActiveShare, clearActiveShare } from '../appData';
import {
  requestBackgroundShareLocationPermission,
  startBackgroundShareLocation,
  stopBackgroundShareLocation,
} from '../api/backgroundShareLocation';

/** 위치 전송 상태 — 'delayed'(일시 실패, 회복되면 자동 해제) / 'expired'(서버 만료, 재시작 필요). */
export type ShareStatus = 'ok' | 'delayed' | 'expired';

export interface ShareSession {
  /** null = 공유 세션이 아직 준비 안 됨(생성 전·생성 실패) — 공유 버튼은 '준비 중' 안내. */
  shareUrl: string | null;
  shareStatus: ShareStatus;
  isGuardianWatching: boolean;
  /** 도착/중단 시 공유를 종료한다(진행 중 세션 없으면 no-op, 서버 종료는 멱등). */
  endShareSession: () => void;
}

/**
 * 길안내 위치 공유 세션 훅 — 공유 생성/재개, 5초 위치 전송 루프, 백그라운드 추적 게이트,
 * 보호자 시청 확인, 종료를 담당한다. UI(NavigationScreen)는 공유 링크·전송 상태·시청 여부만 읽고,
 * 공유 API(api/share·api/backgroundShareLocation) 호출은 전부 여기로 내렸다.
 * livePosition/remaining 은 매 틱 최신값을 쓰도록 ref로 받아 둔다.
 */
export function useShareSession(
  livePosition: LatLng | null,
  remainingM: number | null,
  remainingS: number | null,
  etaMinutes: number,
): ShareSession {
  // null = 아직 공유 세션 없음(생성 전·실패).
  const [activeShare, setActiveShare] = useState<CreateShareResponse | null>(null);
  const [isGuardianWatching, setGuardianWatching] = useState(false);
  const [shareStatus, setShareStatus] = useState<ShareStatus>('ok');

  // ---- 최신값을 콜백/루프에서 재구독 없이 읽기 위한 ref들 ----
  const livePositionRef = useRef<LatLng | null>(livePosition);
  useEffect(() => {
    livePositionRef.current = livePosition;
  }, [livePosition]);
  const remainingRef = useRef<ShareRemaining>({ remainingM, remainingS });
  useEffect(() => {
    remainingRef.current = { remainingM, remainingS };
  }, [remainingM, remainingS]);
  const activeShareRef = useRef<CreateShareResponse | null>(activeShare);
  useEffect(() => {
    activeShareRef.current = activeShare;
  }, [activeShare]);

  // 공유 세션(위치 추적 링크)을 진입 시 1회 확보한다 — 공유 버튼을 누르면 이 링크가 즉시 공유되고, 아래 루프가 위치를 전송한다.
  // 진행 중(만료 전) 공유가 영속돼 있으면 같은 토큰으로 재개한다 — 앱이 회수/재시작돼도 보호자에게 보낸 링크가 죽지 않게(귀가 1회 = URL 1개).
  useEffect(() => {
    let cancelled: boolean = false;
    const ensureShare = async () => {
      const existing: CreateShareResponse | null = await loadActiveShare();
      if (cancelled) {
        return;
      }
      if (existing) {
        setActiveShare(existing);
        return;
      }
      try {
        // ETA(분→초)를 함께 보내 서버 미도착 감시의 기준 시각을 잡게 한다.
        const created: CreateShareResponse = await createShare(1, etaMinutes * 60);
        if (cancelled) {
          return;
        }
        setActiveShare(created);
        await saveActiveShare(created); // 재시작 후 재사용을 위해 영속.
      } catch {
        // 생성 실패 시 링크 없이 진행(공유 버튼은 '준비 중' 안내). 조용히 폴백한다.
      }
    };
    void ensureShare();
    return () => {
      cancelled = true;
    };
  }, []);

  // 공유 중 현재 위치+잔여 거리/시간을 5초마다 전송한다(보호자 뷰어 실시간 갱신). 언마운트 시 중단.
  useEffect(() => {
    if (!activeShare) {
      return;
    }
    setShareStatus('ok'); // 새 공유 세션마다 전송 상태를 초기화한다.
    let clearDelayedTimer: ReturnType<typeof setTimeout> | null = null;
    const cancelDelayedClear = () => {
      if (clearDelayedTimer !== null) {
        clearTimeout(clearDelayedTimer);
        clearDelayedTimer = null;
      }
    };
    const handle = startShareLocationLoop(activeShare.token, {
      getLocation: () => livePositionRef.current,
      getRemaining: () => remainingRef.current,
      ownerSecret: activeShare.ownerSecret,
      onExpired: () => {
        // 서버가 공유를 만료시킴(TTL 초과 등) — 사용자는 계속 공유 중이라 착각하므로 명확히 알린다.
        cancelDelayedClear();
        setShareStatus('expired');
      },
      onError: () => {
        // 일시 전송 실패 — '지연 중'만 표시하고, 전송이 회복되면(추가 오류 없이 2주기 경과) 자동으로 사라진다.
        setShareStatus((prev) => (prev === 'expired' ? prev : 'delayed'));
        cancelDelayedClear();
        clearDelayedTimer = setTimeout(() => {
          setShareStatus((prev) => (prev === 'delayed' ? 'ok' : prev));
        }, SHARE_LOCATION_INTERVAL_MS * 2);
      },
    });
    return () => {
      cancelDelayedClear();
      handle.stop();
    };
  }, [activeShare]);

  // F1 백그라운드 위치 공유 — 권한 선요청: iOS는 '항상 허용'을 포그라운드에서만 물을 수 있으므로, 공유가 준비되면
  // 미리 백그라운드 위치 권한을 요청해 둔다. 거부돼도 조용히 진행한다(포그라운드-only 로 degrade — 아래 게이트가 no-op).
  useEffect(() => {
    if (!activeShare) {
      return;
    }
    void requestBackgroundShareLocationPermission();
  }, [activeShare]);

  // F1 백그라운드 위치 공유 — AppState 게이트: 앱이 백그라운드로 가면(포그라운드 전송 루프가 얼어붙는다) OS 백그라운드
  // 위치 태스크로 전환해 보호자에게 위치가 계속 흐르게 하고, 포그라운드로 돌아오면 태스크를 멈춰 루프에 다시 맡긴다
  // (두 경로 동시 전송 방지·배터리 절약). 공유 중일 때만 동작한다.
  useEffect(() => {
    if (!activeShare) {
      return;
    }
    const syncBackgroundTracking = (state: AppStateStatus) => {
      if (state === 'active') {
        void stopBackgroundShareLocation();
      } else {
        void startBackgroundShareLocation();
      }
    };
    const subscription: NativeEventSubscription = AppState.addEventListener('change', syncBackgroundTracking);
    return () => {
      subscription.remove();
      void stopBackgroundShareLocation(); // 화면 이탈(도착·뒤로가기) 시 반드시 중단한다.
    };
  }, [activeShare]);

  // 보호자가 실제로 공유 위치를 보고 있는지 5초마다 확인한다(공유 중일 때만). owner_secret 조회라 시청자로 집계되지 않는다.
  useEffect(() => {
    if (!activeShare) {
      setGuardianWatching(false);
      return;
    }
    let stopped: boolean = false;
    const check = async () => {
      try {
        const watching = await getShareWatching(activeShare.token, activeShare.ownerSecret);
        if (!stopped) {
          setGuardianWatching(watching);
        }
      } catch {
        if (!stopped) {
          setGuardianWatching(false);
        }
      }
    };
    void check();
    const timer: NodeJS.Timeout = setInterval(() => void check(), 5000);
    return () => {
      stopped = true;
      clearInterval(timer);
    };
  }, [activeShare]);

  const endShareSession = (): void => {
    const share: CreateShareResponse | null = activeShareRef.current;
    if (share) {
      void endShare(share.token, share.ownerSecret).catch(() => {});
    }
    // 이 귀가는 끝났다 — 영속된 공유를 해제해 다음 귀가가 완료된 링크를 재사용하지 않게 한다.
    void clearActiveShare();
  };

  return {
    shareUrl: activeShare?.shareUrl ?? null,
    shareStatus,
    isGuardianWatching,
    endShareSession,
  };
}
