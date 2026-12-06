import { useCallback, useState } from "react";
import { useFocusEffect } from "@react-navigation/native";
import * as Location from "expo-location";
import { pickDirectionDegrees } from "../lib/direction";

function keepInitialDirection(): void {}

export function useDeviceDirection(): number {
  const [directionDegrees, setDirectionDegrees] = useState<number>(0);

  useFocusEffect(
    useCallback(() => {
      let isScreenVisible: boolean = true;
      let subscription: Location.LocationSubscription | undefined;

      const applyDirection = (heading: Location.LocationHeadingObject): void => {
        const isTrueNorthCalibrated: boolean = heading.trueHeading >= 0;
        const headingDegrees: number = isTrueNorthCalibrated ? heading.trueHeading : heading.magHeading;
        setDirectionDegrees((previous: number): number => pickDirectionDegrees(previous, headingDegrees));
      };

      const keepSubscriptionWhileVisible = (created: Location.LocationSubscription): void => {
        if (isScreenVisible) {
          subscription = created;
        } else {
          created.remove();
        }
      };

      void Location.watchHeadingAsync(applyDirection)
        .then(keepSubscriptionWhileVisible)
        .catch(keepInitialDirection);

      return () => {
        isScreenVisible = false;
        if (subscription) {
          subscription.remove();
        }
      };
    }, []),
  );

  return directionDegrees;
}
