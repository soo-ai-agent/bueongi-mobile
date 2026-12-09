import { useCallback, useRef, useState } from "react";
import type { RefObject } from "react";
import { notify } from "../../common/lib/notify";
import { askBackgroundPermission } from "../api/backgroundShareLocation";
import { BackgroundShareResultMessages } from "../enums/share";
import { isBackgroundShareGranted } from "../services/backgroundShareNotice";

export interface BackgroundShareNotice {
  isBackgroundNoticeOpen: boolean;
  askBackgroundSharing: () => Promise<void>;
  allowBackgroundSharing: () => void;
  denyBackgroundSharing: () => void;
}

/**
 * 백그라운드 위치 공유 고지 창을 한 번만 열고, 동의와 거절을 처리합니다.
 *
 * @returns 고지 창 열림 여부와 묻기, 동의, 거절 함수
 */
export function useBackgroundShareNotice(): BackgroundShareNotice {
  const [isBackgroundNoticeOpen, setIsBackgroundNoticeOpen] = useState<boolean>(false);
  const hasAskedBackgroundRef: RefObject<boolean> = useRef<boolean>(false);

  const askBackgroundSharing: () => Promise<void> = useCallback(async (): Promise<void> => {
    if (hasAskedBackgroundRef.current) {
      return;
    }

    hasAskedBackgroundRef.current = true;
    const isAlreadyGranted: boolean = await isBackgroundShareGranted();
    setIsBackgroundNoticeOpen(!isAlreadyGranted);
  }, []);

  const allowBackgroundSharing: () => void = useCallback((): void => {
    setIsBackgroundNoticeOpen(false);
    void askBackgroundPermission();
  }, []);

  const denyBackgroundSharing: () => void = useCallback((): void => {
    setIsBackgroundNoticeOpen(false);
    notify.information(BackgroundShareResultMessages.FOREGROUND_ONLY);
  }, []);

  return { isBackgroundNoticeOpen, askBackgroundSharing, allowBackgroundSharing, denyBackgroundSharing };
}
