import { useEffect, useRef, useState } from "react";
import type { RefObject } from "react";
import { Share } from "react-native";
import { ShareResultMessages } from "../../share/enums/share";
import { notify } from "../../common/lib/notify";
import { composeLateArrivalMessage } from "../lib/shareMessages";

interface LateArrivalCardParams {
  arrivalDueAt: number;
  destinationName: string;
  shareUrl: string;
}

export interface LateArrivalCardState {
  isLateArrivalCardOpen: boolean;
  closeLateArrivalCard: () => void;
  handleLateArrivalNotify: () => Promise<void>;
}

export function useLateArrivalCard({
  arrivalDueAt, destinationName, shareUrl
}: LateArrivalCardParams): LateArrivalCardState {
  const [isLateArrivalCardOpen, setIsLateArrivalCardOpen] = useState<boolean>(false);
  const isClosedRef: RefObject<boolean> = useRef<boolean>(false);

  const closeLateArrivalCard = (): void => {
    isClosedRef.current = true;
    setIsLateArrivalCardOpen(false);
  };

  useEffect(() => {
    setIsLateArrivalCardOpen(false);
    const delay: number = Math.max(0, arrivalDueAt - Date.now());
    const timer: ReturnType<typeof setTimeout> = setTimeout(() => {
      if (!isClosedRef.current) {
        setIsLateArrivalCardOpen(true);
      }
    }, delay);
    return () => clearTimeout(timer);
  }, [arrivalDueAt]);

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
