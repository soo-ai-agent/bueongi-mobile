import { useCallback, useState } from "react";
import { useFocusEffect } from "@react-navigation/native";
import type { LatLng } from "../types/types";
import { getLastKnownUserLocation, subscribeUserLocation } from "../lib/locationStore";

const MOVING_ON_MPS: number = 0.7;
const MOVING_OFF_MPS: number = 0.3;

export interface UserLocationState {
  position: LatLng | undefined;
  isMoving: boolean;
  error: Error | undefined;
}

export function useUserLocation(): UserLocationState {
  const [position, setPosition] = useState<LatLng | undefined>(getLastKnownUserLocation());
  const [error, setError] = useState<Error | undefined>(undefined);
  const [isMoving, setMoving] = useState(false);

  useFocusEffect(
    useCallback(() => {
      const unsubscribe = subscribeUserLocation({
        onFix: (fix, meta) => {
          setPosition(fix);
          setMoving((prev) => (prev ? meta.speedMps > MOVING_OFF_MPS : meta.speedMps > MOVING_ON_MPS));
          setError(undefined);
        },
        onError: (failure) => setError(failure),
      });
      return unsubscribe;
    }, []),
  );

  return { position, isMoving, error };
}
