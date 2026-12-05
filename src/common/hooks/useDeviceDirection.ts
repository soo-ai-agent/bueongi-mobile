import { useCallback, useState } from "react";
import { useFocusEffect } from "@react-navigation/native";
import * as Location from "expo-location";

function keepInitialDirection() {}

export function useDeviceDirection(): number {
  const [directionDegrees, setDirectionDegrees] = useState(0);

  useFocusEffect(
    useCallback(() => {
      let isScreenVisible = true;
      let subscription: Location.LocationSubscription | undefined;

      const applyDirection = (heading: Location.LocationHeadingObject) => {
        const isTrueNorthCalibrated = heading.trueHeading >= 0;
        setDirectionDegrees(isTrueNorthCalibrated ? heading.trueHeading : heading.magHeading);
      };

      const keepSubscriptionWhileVisible = (created: Location.LocationSubscription) => {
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
