import { useCallback, useEffect } from "react";
import { useFocusEffect } from "@react-navigation/native";
import type { UserLocation } from "../../common/types/types";
import { UserLocationStatus } from "../../common/enums/location";
import { notify } from "../../common/lib/notify";
import { LocationResultMessages } from "../../common/enums/messages";

const NO_FIX_TIMEOUT_MS: number = 12_000;

let hasNotifiedLocationFailureThisAppRun: boolean = false;

export function useLocationFailureNotice(userLocation: UserLocation): void {
  const failureMessage: string = userLocation.status === UserLocationStatus.WAITING ? "" : userLocation.failureMessage;

  useEffect(() => {
    if (failureMessage !== "" && !hasNotifiedLocationFailureThisAppRun) {
      hasNotifiedLocationFailureThisAppRun = true;
      notify.locationError(failureMessage);
    }
  }, [failureMessage]);

  const isLocated: boolean = userLocation.status === UserLocationStatus.LOCATED;

  useFocusEffect(
    useCallback(() => {
      if (isLocated || hasNotifiedLocationFailureThisAppRun) {
        return;
      }
      const watchdog: ReturnType<typeof setTimeout> = setTimeout(() => {
        if (!hasNotifiedLocationFailureThisAppRun) {
          hasNotifiedLocationFailureThisAppRun = true;
          notify.locationError(LocationResultMessages.TRACKING_FAILED);
        }
      }, NO_FIX_TIMEOUT_MS);
      return () => clearTimeout(watchdog);
    }, [isLocated]),
  );
}
