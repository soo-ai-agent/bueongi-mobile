import { useCallback, useState } from "react";
import { useFocusEffect } from "@react-navigation/native";
import type { LatLng } from "../types/types";
import { pickIsMoving } from "../lib/motion";
import { getLastLocation, watchLocation } from "../lib/userLocationManager";

export interface UserLocation {
  position: LatLng | undefined;
  isMoving: boolean;
  error: Error | undefined;
}


export function useUserLocation(): UserLocation {
  const [position, setPosition] = useState<LatLng | undefined>(getLastLocation());
  const [error, setError] = useState<Error | undefined>(undefined);
  const [isMoving, setIsMoving] = useState<boolean>(false);

  useFocusEffect(
    useCallback(() => {
      return watchLocation({
        onFix: (location, info) => {
          setPosition(location);
          setIsMoving((wasMoving) => pickIsMoving(wasMoving, info.speed));
          setError(undefined);
        },
        onError: setError,
      });
    }, []),
  );

  return { position, isMoving, error };
}
