import type { EffectCallback } from "react";
import { useCallback, useState } from "react";
import { AppState, type AppStateStatus, type NativeEventSubscription } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import type { LatLng, UserLocation } from "../types/types";
import { UserLocationStatus } from "../enums/location";
import { getOriginErrorMessage } from "../lib/location";
import { pickIsMoving } from "../lib/motion";
import { getLastLocation } from "../lib/locationCache";
import type { LastLocation, LocationInformation } from "../types/location";
import { watchLocationAgain, watchLocation } from "../lib/locationWatch";

function getLastUserLocation(): UserLocation {
  const last: LastLocation = getLastLocation();
  if (!last.isKnown) {
    return { status: UserLocationStatus.WAITING };
  }
  return { status: UserLocationStatus.LOCATED, position: last.position, isMoving: false, failureMessage: "" };
}

function makeLocated(previous: UserLocation, location: LatLng, information: LocationInformation): UserLocation {
  const wasMoving: boolean = previous.status === UserLocationStatus.LOCATED && previous.isMoving;
  const isMoving: boolean = pickIsMoving(wasMoving, information.speed);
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
    const stopWatch: () => void = watchLocation({
      onLocation: (location: LatLng, information: LocationInformation) => {
        setUserLocation((previous: UserLocation) => makeLocated(previous, location, information));
      },
      onError: (error: Error) => {
        const failureMessage: string = getOriginErrorMessage(error);
        setUserLocation((previous: UserLocation) => makeFailed(previous, failureMessage));
      },
    });

    const listener: NativeEventSubscription = AppState.addEventListener("change", (state: AppStateStatus) => {
      if (state === "active") {
        watchLocationAgain();
      }
    });

    return () => {
      listener.remove();
      stopWatch();
    };
  }, []);
  useFocusEffect(focusEffect);

  return userLocation;
}
