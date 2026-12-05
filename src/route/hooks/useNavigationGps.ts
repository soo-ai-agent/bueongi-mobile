import { useEffect, useRef, useState } from "react";
import { notify } from "../../common/lib/notify";
import { LocationResultMessages } from "../../common/enums/messages";
import { OriginFailureCode } from "../../common/enums/location";
import { CurrentOriginError, getOriginErrorMessage } from "../../common/lib/location";
import {
  getLastLocation, measureAndCacheLocation, watchLocation, type LocationInfo
} from "../../common/lib/userLocationManager";
import { metersBetween } from "../../common/utils/geo";
import type { LatLng, NavigationStep } from "../../common/types/types";

const STEP_ADVANCE_METERS = 15;

interface NavigationGpsParams {
  initialPosition: LatLng;
  steps: NavigationStep[];
  onGeoFix: (current: LatLng, info: LocationInfo) => void;
}

export function useNavigationGps({ initialPosition, steps, onGeoFix }: NavigationGpsParams) {
  const [livePosition, setLivePosition] = useState(() => getLastLocation() ?? initialPosition);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);

  const stepsRef = useRef(steps);
  useEffect(() => {
    stepsRef.current = steps;
  }, [steps]);
  const onGeoFixRef = useRef(onGeoFix);
  onGeoFixRef.current = onGeoFix;
  const hasWarnedGpsRef = useRef(false);

  useEffect(() => {
    const notifyOnce = (error: Error) => {
      if (hasWarnedGpsRef.current) {
        return;
      }
      hasWarnedGpsRef.current = true;
      const isPermissionDenied =
        error instanceof CurrentOriginError && error.code === OriginFailureCode.PERMISSION_DENIED;
      if (isPermissionDenied) {
        notify.locationPermission(LocationResultMessages.PERMISSION_REQUIRED);
        return;
      }
      notify.locationError(getOriginErrorMessage(error));
    };

    void measureAndCacheLocation();

    const unsubscribe = watchLocation({
      onFix: (current, info) => {
        setLivePosition((previous) => {
          const isSamePosition = previous.lat === current.lat && previous.lng === current.lng;
          if (isSamePosition) {
            return previous;
          }
          return current;
        });
        onGeoFixRef.current(current, info);
        setCurrentStepIndex((previous) => {
          const stepList = stepsRef.current;
          if (previous >= stepList.length - 1) {
            return previous;
          }
          if (metersBetween(current, stepList[previous + 1]) < STEP_ADVANCE_METERS) {
            return previous + 1;
          }
          return previous;
        });
      },
      onError: notifyOnce,
    });

    return unsubscribe;
  }, []);

  const resetStepIndex = () => {
    setCurrentStepIndex(0);
  };

  return { livePosition, currentStepIndex, resetStepIndex };
}
