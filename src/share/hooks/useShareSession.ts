import { useCallback, useEffect, useRef, useState } from "react";
import { AppState, type AppStateStatus, type NativeEventSubscription } from "react-native";
import type { LatLng } from "../../common/types/types";
import {
  createShare, endShare, getShareWatching, isShareExpired, SHARE_LOCATION_INTERVAL_MS,
  type CreateShareResponse, type ShareRemaining,
} from "../api/share";
import { startShareLocationLoop } from "../services/shareLocationLoop";
import { loadActiveShare, saveActiveShare, clearActiveShare } from "../../common/lib/appData";
import {
  startBackgroundShareLocation, stopBackgroundShareLocation
} from "../api/backgroundShareLocation";
import { ensureBackgroundShareLocationPermission } from "../services/backgroundShareDisclosure";
import { ShareExpiresHours } from "../enums/share";
import { ShareStatus } from "../enums/share";
export { ShareStatus };

export interface ShareSession {
  shareUrl: string;
  shareStatus: ShareStatus;
  isGuardianWatching: boolean;
  endShareSession: () => void;
}
export function useShareSession(
  livePosition: LatLng,
  remainingM: number,
  remainingS: number,
  etaMinutes: number,
): ShareSession {
  const [activeShare, setActiveShare] = useState<CreateShareResponse>();
  const [isGuardianWatching, setGuardianWatching] = useState(false);
  const [shareStatus, setShareStatus] = useState<ShareStatus>(ShareStatus.OK);
  const initialEtaMinutesRef = useRef(etaMinutes);
  const livePositionRef = useRef(livePosition);
  useEffect(() => {
    livePositionRef.current = livePosition;
  }, [livePosition]);
  const remainingRef = useRef<ShareRemaining>({ remainingM, remainingS });
  useEffect(() => {
    remainingRef.current = { remainingM, remainingS };
  }, [remainingM, remainingS]);
  const activeShareRef = useRef<CreateShareResponse | undefined>(activeShare);
  useEffect(() => {
    activeShareRef.current = activeShare;
  }, [activeShare]);
  useEffect(() => {
    let cancelled: boolean = false;
    const ensureShare = async () => {
      const existing = await loadActiveShare();
      if (cancelled) {
        return;
      }
      if (existing) {
        setActiveShare(existing);
        return;
      }
      try {
        const created: CreateShareResponse = await createShare(
          ShareExpiresHours.ONE,
          initialEtaMinutesRef.current * 60,
        );
        if (cancelled) {
          return;
        }
        setActiveShare(created);
        await saveActiveShare(created);
      } catch {
        if (!cancelled) {
          // 링크가 없으면 보호자에게 아무것도 전달되지 않는다 — 조용히 넘기지 않고 배너로 알린다.
          setShareStatus(ShareStatus.FAILED);
        }
        return;
      }
    };
    void ensureShare();
    return () => {
      cancelled = true;
    };
  }, []);
  /**
   * 서버가 세션을 모른다고 답할 때(404). 만료 시각이 남아 있는데 사라졌다면 서버가 잊은 것이라
   * (세션은 메모리에만 있어 서버가 재시작하면 지워진다) 새 링크로 이어 간다. 이때 예전 링크는
   * 죽어 있으므로 화면이 '다시 보내주세요'를 띄운다. 시간이 정말 지났으면 만료로 알린다.
   */
  const continueWithNewShare = useCallback(async (dead: CreateShareResponse): Promise<void> => {
    if (isShareExpired(dead)) {
      setShareStatus(ShareStatus.EXPIRED);
      return;
    }
    await clearActiveShare();
    try {
      const created: CreateShareResponse = await createShare(
        ShareExpiresHours.ONE,
        initialEtaMinutesRef.current * 60,
      );
      setActiveShare(created);
      await saveActiveShare(created);
      setShareStatus(ShareStatus.RENEWED);
    } catch {
      setShareStatus(ShareStatus.FAILED);
    }
  }, []);

  useEffect(() => {
    if (!activeShare) {
      return;
    }
    // 새 링크 안내는 유지한다 — 링크가 바뀐 사실을 사용자가 봐야 다시 보낼 수 있다.
    setShareStatus((prev) => (prev === ShareStatus.RENEWED ? prev : ShareStatus.OK));
    let clearDelayedTimer: ReturnType<typeof setTimeout> | undefined;
    const cancelDelayedClear = () => {
      if (clearDelayedTimer !== undefined) {
        clearTimeout(clearDelayedTimer);
        clearDelayedTimer = undefined;
      }
    };
    const handle = startShareLocationLoop(activeShare.token, {
      getLocation: () => livePositionRef.current,
      getRemaining: () => remainingRef.current,
      ownerSecret: activeShare.ownerSecret,
      onExpired: () => {
        cancelDelayedClear();
        void continueWithNewShare(activeShare);
      },
      onError: () => {
        setShareStatus((prev) => (prev === ShareStatus.EXPIRED ? prev : ShareStatus.DELAYED));
        cancelDelayedClear();
        clearDelayedTimer = setTimeout(() => {
          setShareStatus((prev) => (prev === ShareStatus.DELAYED ? ShareStatus.OK : prev));
        }, SHARE_LOCATION_INTERVAL_MS * 2);
      },
    });
    return () => {
      cancelDelayedClear();
      handle.stop();
    };
  }, [activeShare, continueWithNewShare]);
  useEffect(() => {
    if (!activeShare) {
      return;
    }
    // Play 정책: OS 권한 팝업 전에 앱이 직접 용도를 고지하고 동의받아야 한다(사전 고지 서비스 경유).
    void ensureBackgroundShareLocationPermission();
  }, [activeShare]);
  useEffect(() => {
    if (!activeShare) {
      return;
    }
    const syncBackgroundTracking = (state: AppStateStatus) => {
      if (state === "active") {
        void stopBackgroundShareLocation();
      } else {
        void startBackgroundShareLocation();
      }
    };
    const subscription: NativeEventSubscription = AppState.addEventListener(
      "change",
      syncBackgroundTracking,
    );
    return () => {
      subscription.remove();
      void stopBackgroundShareLocation();
    };
  }, [activeShare]);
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

  const endShareSession = useCallback((): void => {
    const share = activeShareRef.current;
    if (share) {
      void endShare(share.token, share.ownerSecret).catch(() => undefined);
    }
    void clearActiveShare();
  }, []);

  return {
    shareUrl: activeShare?.shareUrl ?? "", shareStatus, isGuardianWatching, endShareSession
  };
}
