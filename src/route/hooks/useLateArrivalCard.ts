import { useEffect, useRef, useState } from "react";
import type { RefObject } from "react";
import { Share } from "react-native";
import { ShareResultMessages } from "../../share/enums/share";
import { notify } from "../../common/lib/notify";
import { composeLateArrivalMessage } from "../lib/shareMessages";
import { expectedArrivalAt } from "../services/lateArrival";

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
  const [isLateArrivalCardOpen, setIsLateArrivalCardOpen] = useState<boolean>(false);
  const navigationStartedAtRef: RefObject<number> = useRef<number>(Date.now());
  const isClosedRef: RefObject<boolean> = useRef<boolean>(false);

  const closeLateArrivalCard = (): void => {
    isClosedRef.current = true;
    setIsLateArrivalCardOpen(false);
  };

  useEffect(() => {
    const target: number = expectedArrivalAt(navigationStartedAtRef.current, initialEtaMinutes);
    const delay: number = Math.max(0, target - Date.now());
    const timer: ReturnType<typeof setTimeout> = setTimeout(() => {
      if (!isClosedRef.current) {
        setIsLateArrivalCardOpen(true);
      }
    }, delay);
    return () => clearTimeout(timer);
  }, [initialEtaMinutes]);

  const handleLateArrivalNotify = async (): Promise<void> => {
    try {
      await Share.share({ message: composeLateArrivalMessage(destinationName, shareUrl) });
      setIsLateArrivalCardOpen(false);
    } catch {
      notify.info(ShareResultMessages.NOTIFY_FAILED);
    }
  };

  return { isLateArrivalCardOpen, closeLateArrivalCard, handleLateArrivalNotify };
}
