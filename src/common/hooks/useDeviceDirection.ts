import { useCallback, useState } from "react";
import { useFocusEffect } from "@react-navigation/native";
import * as Location from "expo-location";

/** 화면이 보이는 동안 기기가 향한 방향(도 단위)을 나침반 센서로 구독합니다. */
export function useDeviceDirection(): number {
  const [direction, setDirection] = useState(0);

  useFocusEffect(
    useCallback(() => {
      let isScreenVisible: boolean = true;
      let subscription: Location.LocationSubscription | undefined;

      const applyDirection = (result: Location.LocationHeadingObject): void => {
        // trueHeading(진북)은 센서 보정이 안 되면 음수가 온다 — 그때는 자북(magHeading)을 쓴다.
        if (result.trueHeading >= 0) {
          setDirection(result.trueHeading);
        } else {
          setDirection(result.magHeading);
        }
      };

      const keepSubscriptionWhileVisible = (created: Location.LocationSubscription): void => {
        if (isScreenVisible) {
          subscription = created;
        } else {
          created.remove();
        }
      };

      // 권한이 없거나 센서가 없으면 구독 실패 — 방향은 0도로 남는다.
      void Location.watchHeadingAsync(applyDirection)
        .then(keepSubscriptionWhileVisible)
        .catch(() => {});

      return () => {
        isScreenVisible = false;
        if (subscription) {
          subscription.remove();
        }
      };
    }, []),
  );

  return direction;
}
