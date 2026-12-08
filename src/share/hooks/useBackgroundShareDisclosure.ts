import { useCallback, useRef, useState } from "react";
import type { RefObject } from "react";
import { notify } from "../../common/lib/notify";
import { requestBackgroundShareLocationPermission } from "../api/backgroundShareLocation";
import { ShareDisclosureResultMessages } from "../enums/share";
import { isBackgroundShareGranted } from "../services/backgroundShareDisclosure";

export interface BackgroundShareDisclosure {
  isDisclosureOpen: boolean;
  askBackgroundSharing: () => Promise<void>;
  acceptBackgroundSharing: () => void;
  declineBackgroundSharing: () => void;
}

export function useBackgroundShareDisclosure(): BackgroundShareDisclosure {
  const [isDisclosureOpen, setIsDisclosureOpen] = useState<boolean>(false);
  const hasAskedBackgroundRef: RefObject<boolean> = useRef<boolean>(false);

  const askBackgroundSharing: () => Promise<void> = useCallback(async (): Promise<void> => {
    if (hasAskedBackgroundRef.current) {
      return;
    }
    hasAskedBackgroundRef.current = true;
    const isAlreadyGranted: boolean = await isBackgroundShareGranted();
    setIsDisclosureOpen(!isAlreadyGranted);
  }, []);

  const acceptBackgroundSharing: () => void = useCallback((): void => {
    setIsDisclosureOpen(false);
    void requestBackgroundShareLocationPermission();
  }, []);

  const declineBackgroundSharing: () => void = useCallback((): void => {
    setIsDisclosureOpen(false);
    notify.info(ShareDisclosureResultMessages.FOREGROUND_ONLY);
  }, []);

  return { isDisclosureOpen, askBackgroundSharing, acceptBackgroundSharing, declineBackgroundSharing };
}
