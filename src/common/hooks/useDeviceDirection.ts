import type { EffectCallback } from "react";
import { useCallback, useState } from "react";
import { useFocusEffect } from "@react-navigation/native";
import * as Location from "expo-location";
import { pickDirectionDegrees } from "../lib/direction";

function keepInitialDirection(): void {}

function getCompassDegrees(compass: Location.LocationHeadingObject): number {
  const hasTrueNorth: boolean = compass.trueHeading >= 0;
  if (hasTrueNorth) {
    return compass.trueHeading;
  }
  return compass.magHeading;
}

/**
 * 화면이 보이는 동안 기기가 향한 방향을 구독합니다.
 *
 * @returns 방향 각도(도). 처음에는 0
 */
export function useDeviceDirection(): number {
  const [directionDegrees, setDirectionDegrees] = useState<number>(0);

  const focusEffect: EffectCallback = useCallback(() => {
    let isScreenVisible: boolean = true;
    let removeWatch: () => void = (): void => {};

    const saveDirection = (compass: Location.LocationHeadingObject): void => {
      const compassDegrees: number = getCompassDegrees(compass);
      setDirectionDegrees((previous: number): number => pickDirectionDegrees(previous, compassDegrees));
    };

    const keepWatchWhileVisible = (created: Location.LocationSubscription): void => {
      if (isScreenVisible) {
        removeWatch = (): void => created.remove();
      } else {
        created.remove();
      }
    };

    void Location.watchHeadingAsync(saveDirection)
      .then(keepWatchWhileVisible)
      .catch(keepInitialDirection);

    return () => {
      isScreenVisible = false;
      removeWatch();
    };
  }, []);
  useFocusEffect(focusEffect);

  return directionDegrees;
}
