import { useCallback, useState } from "react";
import { useFocusEffect } from "@react-navigation/native";
import type { LatLng } from "../types/types";
import { getLastLocation, watchLocation } from "../lib/userLocationManager";

const MOVING_ON_METERS_PER_SECOND: number = 0.7;
const MOVING_OFF_METERS_PER_SECOND: number = 0.3;

interface UserLocationState {
  position: LatLng | undefined;
  isMoving: boolean;
  error: Error | undefined;
}

export function useUserLocation(isEnabled: boolean = true): UserLocationState {
  const [position, setPosition] = useState<LatLng | undefined>(getLastLocation());
  const [error, setError] = useState<Error | undefined>(undefined);
  const [isMoving, setIsMoving] = useState(false);

  useFocusEffect(
    useCallback(() => {
      if (!isEnabled) {
        return undefined;
      }
      return watchLocation({
        onFix: (fix, meta) => {
          setPosition(fix);
          setIsMoving((wasMoving) => {
            if (wasMoving) {
              return meta.speed > MOVING_OFF_METERS_PER_SECOND;
            }
            return meta.speed > MOVING_ON_METERS_PER_SECOND;
          });
          setError(undefined);
        },
        onError: setError,
      });
    }, [isEnabled]),
  );

  return { position, isMoving, error };
}
