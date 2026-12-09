import type { EffectCallback } from "react";
import { useCallback, useEffect } from "react";
import { useFocusEffect } from "@react-navigation/native";
import { notify } from "../../common/lib/notify";
import { LocationResultMessages } from "../../common/enums/messages";

const NO_LOCATION_TIMEOUT_MILLISECONDS: number = 12_000;

let hasNotifiedLocationFailureThisAppRun: boolean = false;

function showFailureOnce(message: string): void {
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
export function useLocationNotice(isLocated: boolean, failureMessage: string): void {
  useEffect(() => {
    if (failureMessage !== "") {
      showFailureOnce(failureMessage);
    }
  }, [failureMessage]);

  const focusEffect: EffectCallback = useCallback(() => {
    if (isLocated || hasNotifiedLocationFailureThisAppRun) {
      return;
    }

    const timer: ReturnType<typeof setTimeout> = setTimeout(() => {
      showFailureOnce(LocationResultMessages.TRACKING_FAILED);
    }, NO_LOCATION_TIMEOUT_MILLISECONDS);

    return () => clearTimeout(timer);
  }, [isLocated]);
  useFocusEffect(focusEffect);
}
