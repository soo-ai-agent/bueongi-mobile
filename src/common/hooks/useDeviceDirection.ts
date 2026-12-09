import type { EffectCallback } from "react";
import { useCallback, useState } from "react";
import { useFocusEffect } from "@react-navigation/native";
import * as Location from "expo-location";
import { pickDirectionDegrees } from "../lib/direction";

function keepInitialDirection(): void {}

function getHeadingDegrees(heading: Location.LocationHeadingObject): number {
  const hasTrueNorth: boolean = heading.trueHeading >= 0;
  if (hasTrueNorth) {
    return heading.trueHeading;
  }
  return heading.magHeading;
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

    const saveDirection = (heading: Location.LocationHeadingObject): void => {
      const headingDegrees: number = getHeadingDegrees(heading);
      setDirectionDegrees((previous: number): number => pickDirectionDegrees(previous, headingDegrees));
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
