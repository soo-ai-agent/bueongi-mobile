import { useCallback, useState } from "react";
import { useFocusEffect } from "@react-navigation/native";
import type { LatLng } from "../types/types";
import { getLastLocation, watchLocation } from "../lib/userLocationManager";

const MOVING_ON_METERS_PER_SECOND: number = 0.7;
const MOVING_OFF_METERS_PER_SECOND: number = 0.3;

export interface UserLocationState {
  position: LatLng | undefined;
  isMoving: boolean;
  error: Error | undefined;
}

export type UserLocation = UserLocationState;

export function useUserLocation(): UserLocationState {
  const [position, setPosition] = useState<LatLng | undefined>(getLastLocation());
  const [error, setError] = useState<Error | undefined>(undefined);
  const [isMoving, setIsMoving] = useState<boolean>(false);

  useFocusEffect(
    useCallback(() => {
      return watchLocation({
        onFix: (location, info) => {
          setPosition(location);
          setIsMoving((wasMoving) => {
            if (wasMoving) {
              return info.speed > MOVING_OFF_METERS_PER_SECOND;
            }
            return info.speed > MOVING_ON_METERS_PER_SECOND;
          });
          setError(undefined);
        },
        onError: setError,
      });
    }, []),
  );

  return { position, isMoving, error };
}
