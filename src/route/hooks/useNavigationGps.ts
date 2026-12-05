import { useEffect, useRef, useState } from "react";
import type { RefObject } from "react";
import { notify } from "../../common/lib/notify";
import { LocationResultMessages } from "../../common/enums/messages";
import { OriginFailureCode } from "../../common/enums/location";
import { CurrentOriginError, getOriginErrorMessage } from "../../common/lib/location";
import {
  getLastLocation, measureAndCacheLocation, watchLocation, type LocationHandler, type LocationInfo
} from "../../common/lib/userLocationManager";
import { metersBetween } from "../../common/utils/geo";
import type { LatLng, NavigationStep } from "../../common/types/types";

const STEP_ADVANCE_METERS: number = 15;

interface NavigationGpsParams {
  initialPosition: LatLng;
  steps: NavigationStep[];
  onGeoFix: (current: LatLng, info: LocationInfo) => void;
}

export interface NavigationGps {
  livePosition: LatLng;
  currentStepIndex: number;
  resetStepIndex: () => void;
}

export function useNavigationGps({ initialPosition, steps, onGeoFix }: NavigationGpsParams): NavigationGps {
  const [livePosition, setLivePosition] = useState<LatLng>(() => getLastLocation() ?? initialPosition);
  const [currentStepIndex, setCurrentStepIndex] = useState<number>(0);

  const stepsRef: RefObject<NavigationStep[]> = useRef<NavigationStep[]>(steps);
  useEffect(() => {
    stepsRef.current = steps;
  }, [steps]);
  const onGeoFixRef: RefObject<LocationHandler["onFix"]> = useRef<LocationHandler["onFix"]>(onGeoFix);
  onGeoFixRef.current = onGeoFix;
  const hasWarnedGpsRef: RefObject<boolean> = useRef<boolean>(false);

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
        onGeoFixRef.current(current, info);
        setCurrentStepIndex((previous) => {
          const stepList: NavigationStep[] = stepsRef.current;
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

  const resetStepIndex = (): void => {
    setCurrentStepIndex(0);
  };

  return { livePosition, currentStepIndex, resetStepIndex };
}
