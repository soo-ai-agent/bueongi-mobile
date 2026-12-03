import { useEffect } from "react";
import type { LatLng } from "../../common/types/types";
import { notify } from "../../common/lib/notify";
import { LocationResultMessages } from "../../common/enums/messages";
import { getOriginErrorMessage } from "../../common/lib/location";

const NO_FIX_TIMEOUT_MS: number = 12_000;

// 홈을 드나들어도 같은 알림을 반복하지 않도록 앱 실행당 1회만 알린다.
let hasNotifiedHomeLocationFailure: boolean = false;

/** 위치를 못 잡으면(오류 또는 12초 무응답) 앱 실행당 한 번만 알립니다. */
export function useLocationFailureNotice(
  position: LatLng | undefined,
  error: Error | undefined,
  isPermissionGranted: boolean,
): void {
  useEffect(() => {
    if (isPermissionGranted && error && !hasNotifiedHomeLocationFailure) {
      hasNotifiedHomeLocationFailure = true;
      notify.locationError(getOriginErrorMessage(error));
    }
  }, [isPermissionGranted, error]);

  useEffect(() => {
    if (!isPermissionGranted || position || hasNotifiedHomeLocationFailure) {
      return;
    }
    const watchdog: NodeJS.Timeout = setTimeout(() => {
      if (!hasNotifiedHomeLocationFailure) {
        hasNotifiedHomeLocationFailure = true;
        notify.locationError(LocationResultMessages.TRACKING_FAILED);
      }
    }, NO_FIX_TIMEOUT_MS);
    return () => clearTimeout(watchdog);
  }, [isPermissionGranted, position]);
}
