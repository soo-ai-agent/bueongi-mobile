import { useEffect, useRef, useState } from "react";
import { Share } from "react-native";
import { ShareResultMessages } from "../../share/enums/share";
import { notify } from "../../common/lib/notify";
import { composeLateArrivalMessage } from "../lib/shareMessages";
import { expectedArrivalAt } from "../lib/lateArrival";

interface LateArrivalCardParams {
  initialEtaMinutes: number;
  destinationName: string;
  shareUrl: string;
}

export interface LateArrivalCardState {
  isLateArrivalCardOpen: boolean;
  closeLateArrivalCard: () => void;
  handleLateArrivalNotify: () => Promise<void>;
}

export function useLateArrivalCard({
  initialEtaMinutes, destinationName, shareUrl
}: LateArrivalCardParams): LateArrivalCardState {
  const [isLateArrivalCardOpen, setIsLateArrivalCardOpen] = useState(false);
  const navigationStartedAtRef = useRef(Date.now());
  const isClosedRef = useRef(false);

  const closeLateArrivalCard = (): void => {
    isClosedRef.current = true;
    setIsLateArrivalCardOpen(false);
  };
  useEffect(() => {
    const target: number = expectedArrivalAt(navigationStartedAtRef.current, initialEtaMinutes);
    const delay: number = Math.max(0, target - Date.now());
    const timer: NodeJS.Timeout = setTimeout(() => {
      if (!isClosedRef.current) {
        setIsLateArrivalCardOpen(true);
      }
    }, delay);
    return () => clearTimeout(timer);
  }, [initialEtaMinutes]);
  const handleLateArrivalNotify = async (): Promise<void> => {
    try {
      await Share.share({ message: composeLateArrivalMessage(destinationName, shareUrl) });
    } catch {
      notify.info(ShareResultMessages.NOTIFY_FAILED);
    }
    setIsLateArrivalCardOpen(false);
  };

  return { isLateArrivalCardOpen, closeLateArrivalCard, handleLateArrivalNotify };
}
