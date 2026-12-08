import type { EffectCallback } from "react";
import { useCallback, useState } from "react";
import { AppState, type AppStateStatus, type NativeEventSubscription } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import type { LatLng, UserLocation } from "../types/types";
import { UserLocationStatus } from "../enums/location";
import { getOriginErrorMessage } from "../lib/location";
import { pickIsMoving } from "../lib/motion";
import { getLastLocation } from "../lib/locationCache";
import type { LastLocation, LocationInfo } from "../types/location";
import { watchLocationAgain, watchLocation } from "../lib/locationWatch";

function getLastUserLocation(): UserLocation {
  const last: LastLocation = getLastLocation();
  if (!last.isKnown) {
    return { status: UserLocationStatus.WAITING };
  }
  return { status: UserLocationStatus.LOCATED, position: last.position, isMoving: false, failureMessage: "" };
}

function makeLocated(previous: UserLocation, location: LatLng, info: LocationInfo): UserLocation {
  const wasMoving: boolean = previous.status === UserLocationStatus.LOCATED && previous.isMoving;
  const isMoving: boolean = pickIsMoving(wasMoving, info.speed);
  return { status: UserLocationStatus.LOCATED, position: location, isMoving, failureMessage: "" };
}

function makeFailed(previous: UserLocation, failureMessage: string): UserLocation {
  if (previous.status === UserLocationStatus.LOCATED) {
    return { ...previous, failureMessage };
  }
  return { status: UserLocationStatus.FAILED, failureMessage };
}

/**
 * 화면이 보이는 동안 사용자 위치를 구독합니다.
 *
 * @returns 위치 상태(대기, 확인됨, 실패)
 */
export function useUserLocation(): UserLocation {
  const [userLocation, setUserLocation] = useState<UserLocation>(getLastUserLocation);

  const focusEffect: EffectCallback = useCallback(() => {
    const unwatchLocation: () => void = watchLocation({
      onFix: (location: LatLng, info: LocationInfo) => {
        setUserLocation((previous: UserLocation) => makeLocated(previous, location, info));
      },
      onError: (error: Error) => {
        const failureMessage: string = getOriginErrorMessage(error);
        setUserLocation((previous: UserLocation) => makeFailed(previous, failureMessage));
      },
    });

    const subscription: NativeEventSubscription = AppState.addEventListener("change", (state: AppStateStatus) => {
      if (state === "active") {
        watchLocationAgain();
      }
    });

    return () => {
      subscription.remove();
      unwatchLocation();
    };
  }, []);
  useFocusEffect(focusEffect);

  return userLocation;
}
