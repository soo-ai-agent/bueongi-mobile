import { useEffect, useState } from "react";
import { Share } from "react-native";
import { ShareResultMessages } from "../../common/enums/messages";
import { notify } from "../../common/lib/notify";
import { loadContacts, type EmergencyContact } from "../../common/lib/storage";
import { preloadInterstitial } from "../../common/lib/ads/interstitial";

interface ArrivalCompleteScreenState {
  primaryContact: EmergencyContact | undefined;
  notifyArrival: () => Promise<void>;
}

function composeArrivalMessage(destinationName: string): string {
  const where: string = destinationName.trim() || "목적지";
  return `[부엉이 안심귀가] ${where}에 안전하게 도착했습니다.`;
}

export function useArrivalComplete(destinationName: string): ArrivalCompleteScreenState {
  const [primaryContact, setPrimaryContact] = useState<EmergencyContact>();

  // 전면 광고는 미리 로드해야 한다 — 표시 시점에 요청하면 로드 전이라 건너뛴다.
  useEffect(() => {
    preloadInterstitial();
  }, []);

  useEffect(() => {
    let active: boolean = true;
    void loadContacts().then((contacts) => {
      if (active) {
        setPrimaryContact(contacts[0]);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const notifyArrival = async (): Promise<void> => {
    try {
      await Share.share({ message: composeArrivalMessage(destinationName) });
    } catch {
      notify.info(ShareResultMessages.NOTIFY_FAILED);
    }
  };

  return { primaryContact, notifyArrival };
}
