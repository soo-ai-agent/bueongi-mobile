import { useEffect } from "react";
import { Share } from "react-native";
import { ShareResultMessages } from "../../share/enums/share";
import { notify } from "../../common/lib/notify";
import { usePrimaryContact } from "../../emergency/hooks/usePrimaryContact";
import type { EmergencyContact } from "../../emergency/types/emergency";
import { preloadInterstitial } from "../../common/lib/ads/interstitial";

interface ArrivalCompleteScreenState {
  primaryContact: EmergencyContact | undefined;
  notifyArrival: () => Promise<void>;
}

export function useArrivalComplete(destinationName: string): ArrivalCompleteScreenState {
  const primaryContact: EmergencyContact | undefined = usePrimaryContact();

  // 전면 광고는 미리 로드해야 한다 — 표시 시점에 요청하면 로드 전이라 건너뛴다.
  useEffect(() => {
    preloadInterstitial();
  }, []);

  const notifyArrival = async (): Promise<void> => {
    const where: string = destinationName.trim() || "목적지";
    try {
      await Share.share({ message: `[부엉이 안심귀가] ${where}에 안전하게 도착했습니다.` });
    } catch {
      notify.info(ShareResultMessages.NOTIFY_FAILED);
    }
  };

  return { primaryContact, notifyArrival };
}
