import { useCallback, useState } from "react";
import { useFocusEffect } from "@react-navigation/native";
import type { LatLng, UserLocation } from "../types/types";
import { UserLocationStatus } from "../enums/location";
import { getOriginErrorMessage } from "../lib/location";
import { pickIsMoving } from "../lib/motion";
import { getLastLocation, watchLocation } from "../lib/userLocationManager";

function lastUserLocation(): UserLocation {
  const lastLocation: LatLng | undefined = getLastLocation();
  if (!lastLocation) {
    return { status: UserLocationStatus.WAITING };
  }
  return { status: UserLocationStatus.LOCATED, position: lastLocation, isMoving: false, failureMessage: "" };
}

export function useUserLocation(): UserLocation {
  const [userLocation, setUserLocation] = useState<UserLocation>(lastUserLocation);

  useFocusEffect(
    useCallback(() => {
      return watchLocation({
        onFix: (location, info) => {
          setUserLocation((previous) => {
            const wasMoving: boolean = previous.status === UserLocationStatus.LOCATED && previous.isMoving;
            return {
              status: UserLocationStatus.LOCATED,
              position: location,
              isMoving: pickIsMoving(wasMoving, info.speed),
              failureMessage: "",
            };
          });
        },
        onError: (error) => {
          const failureMessage: string = getOriginErrorMessage(error);
          setUserLocation((previous) => {
            if (previous.status === UserLocationStatus.LOCATED) {
              return { ...previous, failureMessage };
            }
            return { status: UserLocationStatus.FAILED, failureMessage };
          });
        },
      });
    }, []),
  );

  return userLocation;
}
