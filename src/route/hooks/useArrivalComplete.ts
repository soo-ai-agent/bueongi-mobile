import { useEffect } from "react";
import { Share } from "react-native";
import { ShareResultMessages } from "../../share/enums/share";
import { notify } from "../../common/lib/notify";
import { usePrimaryGuardian } from "../../emergency/hooks/usePrimaryGuardian";
import type { PrimaryGuardian } from "../../emergency/types/emergency";
import { preloadInterstitial } from "../../common/lib/ads/interstitial";
import { composeArrivalMessage } from "../lib/shareMessages";

export interface ArrivalComplete {
  primaryGuardian: PrimaryGuardian;
  notifyArrival: () => Promise<void>;
}

export function useArrivalComplete(destinationName: string): ArrivalComplete {
  const primaryGuardian: PrimaryGuardian = usePrimaryGuardian();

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
