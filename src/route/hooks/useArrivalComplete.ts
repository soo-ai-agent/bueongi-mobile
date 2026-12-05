import { useEffect } from "react";
import { Share } from "react-native";
import { ShareResultMessages } from "../../share/enums/share";
import { notify } from "../../common/lib/notify";
import { usePrimaryGuardian } from "../../emergency/hooks/usePrimaryGuardian";
import { preloadInterstitial } from "../../common/lib/ads/interstitial";
import { composeArrivalMessage } from "../lib/shareMessages";

export function useArrivalComplete(destinationName: string) {
  const primaryGuardian = usePrimaryGuardian();

  useEffect(() => {
    preloadInterstitial();
  }, []);

  const notifyArrival = async () => {
    try {
      await Share.share({ message: composeArrivalMessage(destinationName) });
    } catch {
      notify.info(ShareResultMessages.NOTIFY_FAILED);
    }
  };

  return { primaryGuardian, notifyArrival };
}
