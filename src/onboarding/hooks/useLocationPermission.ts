import { useEffect, useState } from "react";
import { AppState, Linking } from "react-native";
import * as Location from "expo-location";
import { hasLocationPermission } from "../../common/lib/userLocationManager";

export function useLocationPermission(onDone: () => void) {
  const [canAskAgain, setCanAskAgain] = useState(true);

  useEffect(() => {
    void Location.getForegroundPermissionsAsync().then((permission) => setCanAskAgain(permission.canAskAgain));

    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "active") {
        void hasLocationPermission().then((isGranted) => {
          if (isGranted) {
            onDone();
          }
        });
      }
    });
    return () => subscription.remove();
  }, [onDone]);

  const requestPermission = async (): Promise<void> => {
    await Location.requestForegroundPermissionsAsync().catch(() => null);
    onDone();
  };

  const openSettings = (): void => {
    void Linking.openSettings();
  };

  return { canAskAgain, requestPermission, openSettings };
}
