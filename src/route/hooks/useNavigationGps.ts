import { useEffect, useRef, useState } from "react";
import * as Location from "expo-location";
import { notify } from "../../common/lib/notify";
import { LocationResultMessages } from "../../common/enums/messages";
import { haversineMeters } from "../../common/utils/geo";
import type { LatLng, NavStep } from "../../common/types/types";

/** 다음 단계 지점 접근 판정 반경(m) — 이 안에 들어오면 단계를 전진한다. */
const STEP_ADVANCE_METERS: number = 15;

export interface NavigationGpsParams {
  initialPosition: LatLng;
  steps: NavStep[];
  /** GPS fix 마다 호출 — 경로 이탈 판정(useOffRouteReroute) 배선용. 최신 함수를 ref 로 읽는다. */
  onGeoFix: (current: LatLng) => void;
}

export interface NavigationGpsState {
  livePosition: LatLng;
  heading: number;
  currentStepIdx: number;
  /** 재탐색으로 경로가 바뀌면 단계 인덱스를 처음으로 되돌린다. */
  resetStepIndex: () => void;
}

/**
 * 길안내 GPS 추적의 단일책임 훅 — 권한 확인·실시간 위치/방위 구독·다음 단계 전진을 소유한다.
 * 권한·추적 실패는 조용히 삼키지 않고 Alert 로 알린다.
 * 구독은 마운트 시 1회 — 단계 전진은 함수형 업데이트(+stepsRef)로 최신 상태를 읽는다.
 */
export function useNavigationGps({
  initialPosition, steps, onGeoFix
}: NavigationGpsParams): NavigationGpsState {
  const [livePosition, setLivePosition] = useState<LatLng>(initialPosition);
  const [heading, setHeading] = useState(0);
  const [currentStepIdx, setCurrentStepIdx] = useState(0);

  const stepsRef = useRef(steps);
  useEffect(() => {
    stepsRef.current = steps;
  }, [steps]);
  const onGeoFixRef = useRef(onGeoFix);
  onGeoFixRef.current = onGeoFix;

  useEffect(() => {
    let subscription: Location.LocationSubscription | undefined;
    let headingSubscription: Location.LocationSubscription | undefined;
    let cancelled: boolean = false;
    const start = async () => {
      let permission: Location.LocationPermissionResponse;
      try {
        permission = await Location.requestForegroundPermissionsAsync();
      } catch {
        notify.locationError(LocationResultMessages.PERMISSION_CHECK_FAILED);
        return;
      }
      if (permission.status !== Location.PermissionStatus.GRANTED) {
        notify.locationPermission(LocationResultMessages.PERMISSION_REQUIRED);
        return;
      }
      try {
        [subscription, headingSubscription] = await Promise.all([
          Location.watchPositionAsync(
            {
              accuracy: Location.Accuracy.Balanced, timeInterval: 3000, distanceInterval: 5
            },
            (position) => {
              const current = {
                lat: position.coords.latitude, lng: position.coords.longitude
              };
              setLivePosition((prev) =>
                prev && prev.lat === current.lat && prev.lng === current.lng ? prev : current,
              );
              onGeoFixRef.current(current);
              setCurrentStepIdx((prev) => {
                const stepList = stepsRef.current;
                if (stepList.length === 0 || prev >= stepList.length - 1) {
                  return prev;
                }
                const nextStep = stepList[prev + 1];
                const distance: number = haversineMeters(current, {
                  lat: nextStep.lat, lng: nextStep.lng
                });
                return distance < STEP_ADVANCE_METERS
                  ? Math.min(prev + 1, stepList.length - 1)
                  : prev;
              });
            },
          ),
          Location.watchHeadingAsync((result) => {
            const nextHeading = result.trueHeading >= 0 ? result.trueHeading : result.magHeading;
            setHeading(nextHeading);
          }),
        ]);
      } catch {
        notify.locationError(LocationResultMessages.TRACKING_FAILED);
        return;
      }
      if (cancelled) {
        subscription.remove();
        headingSubscription.remove();
        subscription = undefined;
        headingSubscription = undefined;
      }
    };
    void start();
    return () => {
      cancelled = true;
      subscription?.remove();
      headingSubscription?.remove();
    };
  }, []);

  const resetStepIndex = (): void => {
    setCurrentStepIdx(0);
  };

  return { livePosition, heading, currentStepIdx, resetStepIndex };
}
