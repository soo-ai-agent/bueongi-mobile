import { useCallback, useEffect, useRef, useState } from "react";
import { AppState, type AppStateStatus, type NativeEventSubscription } from "react-native";
import type { LatLng } from "../../common/types/types";
import {
  createShare, endShare, getShareWatching, isShareExpired, saveShareRoute, SHARE_LOCATION_INTERVAL_MS,
  type CreateShareResponse, type ShareRemaining, type ShareRoute,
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
  confirmBackgroundSharing: () => Promise<void>;
  endShareSession: () => void;
}
export function useShareSession(
  livePosition: LatLng,
  remainingM: number,
  remainingS: number,
  etaMinutes: number,
  route: ShareRoute,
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
  /** 세션은 서버 메모리에만 있어 재시작하면 지워진다 — 만료 전 404 면 새 링크로 이어 간다. */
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
    } catch {
      setShareStatus(ShareStatus.FAILED);
    }
  }, []);

  useEffect(() => {
    if (!activeShare) {
      return;
    }
    setShareStatus(ShareStatus.OK);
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
    // 실패해도 위치 공유는 이어진다 — 보호자 지도에 경로선만 빠지고, 다음 경로 변경 때 다시 보낸다.
    void saveShareRoute(activeShare.token, activeShare.ownerSecret, route).catch(() => undefined);
  }, [activeShare, route]);
  const backgroundAskedRef = useRef(false);
  /** Play 정책상 OS 권한 팝업 전에 앱이 직접 용도를 고지하고 동의받아야 한다. */
  const confirmBackgroundSharing = useCallback(async (): Promise<void> => {
    if (backgroundAskedRef.current) {
      return;
    }
    backgroundAskedRef.current = true;
    await ensureBackgroundShareLocationPermission();
  }, []);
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
    shareUrl: activeShare?.shareUrl ?? "", shareStatus, isGuardianWatching,
    confirmBackgroundSharing, endShareSession
  };
}
