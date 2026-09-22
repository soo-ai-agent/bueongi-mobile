import { useEffect, useRef, useState } from "react";
import * as Location from "expo-location";
import { notify } from "../../common/lib/notify";
import { LocationResultMessages } from "../../common/enums/messages";
import { OriginFailureCode } from "../../common/enums/location";
import { CurrentOriginError, getOriginErrorMessage } from "../../common/lib/location";
import {
  getLastKnownUserLocation, refreshUserLocation, subscribeUserLocation, type UserLocationFix
} from "../../common/lib/locationStore";
import { haversineMeters } from "../../common/utils/geo";
import type { LatLng, NavStep } from "../../common/types/types";

const STEP_ADVANCE_METERS: number = 15;
const MOVING_ON_MPS: number = 0.7;
const MOVING_OFF_MPS: number = 0.3;

interface NavigationGpsParams {
  initialPosition: LatLng;
  steps: NavStep[];
  onGeoFix: (current: LatLng, meta: UserLocationFix) => void;
}

interface NavigationGpsState {
  livePosition: LatLng;
  heading: number;
  isMoving: boolean;
  /** 멈춰 있거나 알 수 없으면 없음. */
  courseDeg: number | undefined;
  currentStepIdx: number;
  resetStepIndex: () => void;
}

export function useNavigationGps({
  initialPosition, steps, onGeoFix
}: NavigationGpsParams): NavigationGpsState {
  const [livePosition, setLivePosition] = useState<LatLng>(
    () => getLastKnownUserLocation() ?? initialPosition,
  );
  const [heading, setHeading] = useState(0);
  const [currentStepIdx, setCurrentStepIdx] = useState(0);
  const [isMoving, setMoving] = useState(false);
  const [courseDeg, setCourseDeg] = useState<number | undefined>(undefined);

  const stepsRef = useRef(steps);
  useEffect(() => {
    stepsRef.current = steps;
  }, [steps]);
  const onGeoFixRef = useRef(onGeoFix);
  onGeoFixRef.current = onGeoFix;
  const gpsWarnedRef = useRef(false);

  useEffect(() => {
    const notifyOnce = (error: Error): void => {
      if (gpsWarnedRef.current) {
        return;
      }
      gpsWarnedRef.current = true;
      const permissionDenied: boolean =
        error instanceof CurrentOriginError && error.code === OriginFailureCode.PERMISSION_DENIED;
      if (permissionDenied) {
        notify.locationPermission(LocationResultMessages.PERMISSION_REQUIRED);
        return;
      }
      notify.locationError(getOriginErrorMessage(error));
    };

    void refreshUserLocation();

    const unsubscribe = subscribeUserLocation({
      onFix: (current, meta) => {
        setMoving((prev) => (prev ? meta.speedMps > MOVING_OFF_MPS : meta.speedMps > MOVING_ON_MPS));
        setCourseDeg(meta.courseDeg);
        setLivePosition((prev) =>
          prev && prev.lat === current.lat && prev.lng === current.lng ? prev : current,
        );
        onGeoFixRef.current(current, meta);
        setCurrentStepIdx((prev) => {
          const stepList = stepsRef.current;
          if (stepList.length === 0 || prev >= stepList.length - 1) {
            return prev;
          }
          const nextStep = stepList[prev + 1];
          const distance: number = haversineMeters(current, {
            lat: nextStep.lat, lng: nextStep.lng
          });
          return distance < STEP_ADVANCE_METERS ? Math.min(prev + 1, stepList.length - 1) : prev;
        });
      },
      onError: notifyOnce,
    });

    let headingSubscription: Location.LocationSubscription | undefined;
    let cancelled: boolean = false;
    void Location.watchHeadingAsync((result) => {
      const nextHeading = result.trueHeading >= 0 ? result.trueHeading : result.magHeading;
      setHeading(nextHeading);
    })
      .then((subscription) => {
        if (cancelled) {
          subscription.remove();
          return;
        }
        headingSubscription = subscription;
      })
      .catch(() => notifyOnce(new Error(LocationResultMessages.TRACKING_FAILED)));
    return () => {
      cancelled = true;
      unsubscribe();
      if (headingSubscription) {
        headingSubscription.remove();
      }
    };
  }, []);

  const resetStepIndex = (): void => {
    setCurrentStepIdx(0);
  };

  return { livePosition, heading, isMoving, courseDeg, currentStepIdx, resetStepIndex };
}
