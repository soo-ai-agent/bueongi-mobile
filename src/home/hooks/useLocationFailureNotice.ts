import { useCallback, useEffect } from "react";
import { useFocusEffect } from "@react-navigation/native";
import { notify } from "../../common/lib/notify";
import { LocationResultMessages } from "../../common/enums/messages";

const NO_FIX_TIMEOUT_MS: number = 12_000;

let hasNotifiedLocationFailureThisAppRun: boolean = false;

function notifyLocationFailureOnce(message: string): void {
  if (hasNotifiedLocationFailureThisAppRun) {
    return;
  }
  hasNotifiedLocationFailureThisAppRun = true;
  notify.locationError(message);
}

/**
 * 위치를 잡지 못하면 앱 실행당 한 번만 알립니다.
 *
 * @param isLocated 위치를 이미 잡았는지
 * @param failureMessage 위치 실패 메시지. 없으면 빈 문자열
 */
export function useLocationFailureNotice(isLocated: boolean, failureMessage: string): void {
  useEffect(() => {
    if (failureMessage !== "") {
      notifyLocationFailureOnce(failureMessage);
    }
  }, [failureMessage]);

  useFocusEffect(
    useCallback(() => {
      if (isLocated || hasNotifiedLocationFailureThisAppRun) {
        return;
      }
      const watchdog: ReturnType<typeof setTimeout> = setTimeout(() => {
        notifyLocationFailureOnce(LocationResultMessages.TRACKING_FAILED);
      }, NO_FIX_TIMEOUT_MS);
      return () => clearTimeout(watchdog);
    }, [isLocated]),
  );
}
