import { useEffect } from "react";
import { Share } from "react-native";
import { ShareResultMessages } from "../../share/enums/share";
import { notify } from "../../common/lib/notify";
import { usePrimaryGuardian } from "../../emergency/hooks/usePrimaryGuardian";
import type { PrimaryGuardian } from "../../emergency/types/emergency";
import { ArrivalLabel, guardianSubtitleOf } from "../enums/arrivalComplete";
import { preloadInterstitial, showInterstitial } from "../lib/interstitial";
import { composeArrivalMessage } from "../lib/shareMessages";

export interface ArrivalComplete {
  subtitle: string;
  canNotifyGuardian: boolean;
  notifyArrival: () => Promise<void>;
  leave: () => void;
}

export function useArrivalComplete(destinationName: string, goHome: () => void): ArrivalComplete {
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

  const leave = (): void => {
    showInterstitial();
    goHome();
  };

  return {
    subtitle: primaryGuardian.isRegistered
      ? guardianSubtitleOf(primaryGuardian.guardian.name)
      : ArrivalLabel.NO_GUARDIAN_SUBTITLE,
    canNotifyGuardian: primaryGuardian.isRegistered,
    notifyArrival,
    leave,
  };
}
