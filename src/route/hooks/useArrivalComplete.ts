import { useEffect } from "react";
import { Share } from "react-native";
import { ShareResultMessages } from "../../share/enums/share";
import { notify } from "../../common/lib/notify";
import { usePrimaryGuardian } from "../../emergency/hooks/usePrimaryGuardian";
import type { PrimaryGuardian } from "../../emergency/types/emergency";
import { preloadInterstitial } from "../../common/lib/ads/interstitial";
import { composeArrivalMessage } from "../lib/shareMessages";

interface ArrivalCompleteScreenState {
  primaryGuardian: PrimaryGuardian;
  notifyArrival: () => Promise<void>;
}

export function useArrivalComplete(destinationName: string): ArrivalCompleteScreenState {
  const primaryGuardian: PrimaryGuardian = usePrimaryGuardian();

  // 전면 광고는 미리 로드해야 한다 — 표시 시점에 요청하면 로드 전이라 건너뛴다.
  useEffect(() => {
    preloadInterstitial();
  }, []);

  const notifyArrival = async (): Promise<void> => {
    try {
      await Share.share({ message: composeArrivalMessage(destinationName) });
    } catch {
      notify.info(ShareResultMessages.NOTIFY_FAILED);
    }
  };

  return { primaryGuardian, notifyArrival };
}
