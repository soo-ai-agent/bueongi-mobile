import { useEffect, useState } from "react";
import { Share } from "react-native";
import { ShareResultMessages } from "../../common/enums/messages";
import { notify } from "../../common/lib/notify";
import { loadContacts, type EmergencyContact } from "../../common/lib/storage";
import { preloadInterstitial } from "../../common/lib/ads/interstitial";

export interface ArrivalCompleteScreenState {
  /** 보호자 미등록이 실제 상태 — 알림 버튼 노출이 갈린다. */
  primaryContact: EmergencyContact | undefined;
  notifyArrival: () => Promise<void>;
}

function composeArrivalMessage(destinationName: string): string {
  const where: string = destinationName.trim() || "목적지";
  return `[부엉이 안심귀가] ${where}에 안전하게 도착했습니다.`;
}

export function useArrivalComplete(destinationName: string): ArrivalCompleteScreenState {
  const [primaryContact, setPrimaryContact] = useState<EmergencyContact>();

  // 홈으로 돌아갈 때 띄울 전면 광고를 도착 화면을 읽는 동안 받아 둔다 — 그 자리에서 요청하면
  // 아직 안 받아져 그냥 넘어간다(길안내에서 미리 받아 둔 것이 이미 쓰였을 수도 있다).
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
