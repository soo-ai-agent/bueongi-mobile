import { useCallback, useEffect } from "react";
import { useFocusEffect } from "@react-navigation/native";
import type { LatLng } from "../../common/types/types";
import { notify } from "../../common/lib/notify";
import { LocationResultMessages } from "../../common/enums/messages";
import { getOriginErrorMessage } from "../../common/lib/location";

const NO_FIX_TIMEOUT_MS: number = 12_000;

let hasNotifiedLocationFailureThisAppRun: boolean = false;

export function useLocationFailureNotice(position: LatLng | undefined, error: Error | undefined): void {
  useEffect(() => {
    if (error && !hasNotifiedLocationFailureThisAppRun) {
      hasNotifiedLocationFailureThisAppRun = true;
      notify.locationError(getOriginErrorMessage(error));
    }
  }, [error]);

  useFocusEffect(
    useCallback(() => {
      if (position || hasNotifiedLocationFailureThisAppRun) {
        return;
      }
      const watchdog: ReturnType<typeof setTimeout> = setTimeout(() => {
        if (!hasNotifiedLocationFailureThisAppRun) {
          hasNotifiedLocationFailureThisAppRun = true;
          notify.locationError(LocationResultMessages.TRACKING_FAILED);
        }
      }, NO_FIX_TIMEOUT_MS);
      return () => clearTimeout(watchdog);
    }, [position]),
  );
}
