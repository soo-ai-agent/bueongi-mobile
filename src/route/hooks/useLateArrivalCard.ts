import { useEffect, useState } from "react";
import { Share } from "react-native";
import type { ShareAction } from "react-native";
import { ShareResultMessages } from "../../share/enums/share";
import { notify } from "../../common/lib/notify";
import { LateArrivalCardStep } from "../enums/navigation";
import { composeLateArrivalMessage } from "../lib/shareMessages";

interface LateArrivalCardParams {
  arrivalDueAtMs: number;
  destinationName: string;
  shareUrl: string;
}

export interface LateArrivalCardState {
  isLateArrivalCardOpen: boolean;
  closeLateArrivalCard: () => void;
  handleLateArrivalNotify: () => Promise<void>;
}

function openIfWaiting(step: LateArrivalCardStep): LateArrivalCardStep {
  switch (step) {
    case LateArrivalCardStep.WAITING:
      return LateArrivalCardStep.OPEN;
    case LateArrivalCardStep.OPEN:
    case LateArrivalCardStep.DISMISSED:
      return step;
    default: {
      const unhandled: never = step;
      return unhandled;
    }
  }
}

export function useLateArrivalCard({
  arrivalDueAtMs, destinationName, shareUrl
}: LateArrivalCardParams): LateArrivalCardState {
  const [step, setStep] = useState<LateArrivalCardStep>(LateArrivalCardStep.WAITING);

  const closeLateArrivalCard = (): void => setStep(LateArrivalCardStep.DISMISSED);

  useEffect(() => {
    const delay: number = Math.max(0, arrivalDueAtMs - Date.now());
    const timer: ReturnType<typeof setTimeout> = setTimeout(() => setStep(openIfWaiting), delay);
    return () => clearTimeout(timer);
  }, [arrivalDueAtMs]);

  const handleLateArrivalNotify = async (): Promise<void> => {
    try {
      const result: ShareAction = await Share.share({ message: composeLateArrivalMessage(destinationName, shareUrl) });
      if (result.action !== Share.dismissedAction) {
        setStep(LateArrivalCardStep.DISMISSED);
      }
    } catch {
      notify.info(ShareResultMessages.NOTIFY_FAILED);
    }
  };

  return { isLateArrivalCardOpen: step === LateArrivalCardStep.OPEN, closeLateArrivalCard, handleLateArrivalNotify };
}
