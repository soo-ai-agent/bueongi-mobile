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

/** 다음 단계 지점 접근 판정 반경(m) — 이 안에 들어오면 단계를 전진한다. */
const STEP_ADVANCE_METERS: number = 15;
/** 이동 판정 속도(m/s). 켜지는 문턱과 꺼지는 문턱을 벌려 걷다 멈출 때 표시가 깜빡이지 않게 한다. */
const MOVING_ON_MPS: number = 0.7;
const MOVING_OFF_MPS: number = 0.3;

export interface NavigationGpsParams {
  initialPosition: LatLng;
  steps: NavStep[];
  /** GPS fix 마다 호출 — 경로 이탈 판정(useOffRouteReroute) 배선용. 최신 함수를 ref 로 읽는다. */
  onGeoFix: (current: LatLng, meta: UserLocationFix) => void;
}

export interface NavigationGpsState {
  livePosition: LatLng;
  heading: number;
  /** 걷는 중인지 — 지도 부엉이가 이때만 날갯짓한다. */
  isMoving: boolean;
  /** 진행 방위(도) — 멈춰 있거나 알 수 없으면 없음. 지도 방향 빔에 쓴다. */
  courseDeg: number | undefined;
  currentStepIdx: number;
  /** 재탐색으로 경로가 바뀌면 단계 인덱스를 처음으로 되돌린다. */
  resetStepIndex: () => void;
}

/**
 * 길안내 GPS 추적의 단일책임 훅 — 위치는 싱글톤 저장소(locationStore) 구독으로 받고,
 * 방위 구독과 다음 단계 전진을 소유한다. 권한·추적 실패는 조용히 삼키지 않고 Alert 로 알린다.
 * 구독은 마운트 시 1회 — 단계 전진은 함수형 업데이트(+stepsRef)로 최신 상태를 읽는다.
 */
export function useNavigationGps({
  initialPosition, steps, onGeoFix
}: NavigationGpsParams): NavigationGpsState {
  // 첫 프레임부터 가장 최근에 아는 위치에서 시작한다 — 경로를 고를 때 잡은 출발지는 이미 낡았을 수 있다.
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
  // 실패 알림 1회 제한 — 저장소가 재시도할 때마다 같은 Alert 가 반복되지 않게.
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

    // 길안내는 낡은 출발지에서 시작하면 안 된다 — 시작 즉시 정밀 위치를 한 번 잡아 지도를 당긴다.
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

    // 방위(나침반)는 길안내 전용이라 저장소 밖에서 이 훅이 직접 구독한다.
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
