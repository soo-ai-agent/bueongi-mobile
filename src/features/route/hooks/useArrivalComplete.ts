import { useEffect, useState } from "react";
import { Share } from "react-native";
import { ShareResultMessages } from "../../../shared/enums/messages";
import { notify } from "../../../shared/lib/notify";
import { loadContacts, type EmergencyContact } from "../../../shared/lib/storage";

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
