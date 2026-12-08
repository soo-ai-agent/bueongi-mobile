import { useEffect, useRef, useState } from "react";
import type { RefObject } from "react";
import { notify } from "../../common/lib/notify";
import { LocationResultMessages } from "../../common/enums/messages";
import { OriginFailureCode } from "../../common/enums/location";
import { CurrentOriginError, getOriginErrorMessage } from "../../common/lib/location";
import {
  getLastLocation, measureAndCacheLocation, watchLocation, type LastLocation, type LocationHandler,
  type LocationInfo
} from "../../common/lib/userLocationManager";
import type { LatLng } from "../../common/types/types";

interface NavigationGpsParams {
  initialPosition: LatLng;
  onGeoFix: (current: LatLng, info: LocationInfo) => void;
}

export interface NavigationGps {
  livePosition: LatLng;
  fixCount: number;
  accuracyMeters: number;
}

export function useNavigationGps({ initialPosition, onGeoFix }: NavigationGpsParams): NavigationGps {
  const [livePosition, setLivePosition] = useState<LatLng>((): LatLng => {
    const last: LastLocation = getLastLocation();
    return last.isKnown ? last.position : initialPosition;
  });
  const [fixCount, setFixCount] = useState<number>(0);
  const [accuracyMeters, setAccuracyMeters] = useState<number>(0);
  const onGeoFixRef: RefObject<LocationHandler["onFix"]> = useRef<LocationHandler["onFix"]>(onGeoFix);
  const hasWarnedGpsRef: RefObject<boolean> = useRef<boolean>(false);

  useEffect(() => {
    onGeoFixRef.current = onGeoFix;
  }, [onGeoFix]);

  useEffect(() => {
    const notifyOnce = (error: Error): void => {
      if (hasWarnedGpsRef.current) {
        return;
      }
      hasWarnedGpsRef.current = true;
      const isPermissionDenied: boolean =
        error instanceof CurrentOriginError && error.code === OriginFailureCode.PERMISSION_DENIED;
      if (isPermissionDenied) {
        notify.locationPermission(LocationResultMessages.PERMISSION_REQUIRED);
        return;
      }
      notify.locationError(getOriginErrorMessage(error));
    };

    void measureAndCacheLocation();

    const unsubscribe: () => void = watchLocation({
      onFix: (current, info) => {
        setLivePosition((previous) => {
          const isSamePosition: boolean = previous.lat === current.lat && previous.lng === current.lng;
          if (isSamePosition) {
            return previous;
          }
          return current;
        });
        setFixCount((count: number): number => count + 1);
        setAccuracyMeters(info.accuracy);
        onGeoFixRef.current(current, info);
      },
      onError: notifyOnce,
    });

    return unsubscribe;
  }, []);

  return { livePosition, fixCount, accuracyMeters };
}
