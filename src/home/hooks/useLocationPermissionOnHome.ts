import { useEffect, useState } from "react";
import { AppState, Linking } from "react-native";
import * as Location from "expo-location";
import { notify } from "../../common/lib/notify";
import { hasLocationPermission } from "../../common/lib/userLocationManager";
import { LocationSettingsGuide } from "../enums/locationPermission";

export function useLocationPermissionOnHome(): boolean {
  const [isGranted, setIsGranted] = useState(false);

  useEffect(() => {
    void askOrGuideToSettings().then(setIsGranted);

    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "active") {
        void hasLocationPermission().then(setIsGranted);
      }
    });
    return () => subscription.remove();
  }, []);

  return isGranted;
}

async function askOrGuideToSettings(): Promise<boolean> {
  const current: Location.LocationPermissionResponse = await Location.getForegroundPermissionsAsync();
  if (current.granted) {
    return true;
  }
  if (current.canAskAgain) {
    const asked: Location.LocationPermissionResponse = await Location.requestForegroundPermissionsAsync();
    return asked.granted;
  }

  const isConfirmed: boolean = await notify.confirm({
    title: LocationSettingsGuide.TITLE,
    body: LocationSettingsGuide.BODY,
    confirmText: LocationSettingsGuide.OPEN_SETTINGS,
    cancelText: LocationSettingsGuide.LATER,
    isDestructive: false,
  });
  if (isConfirmed) {
    await Linking.openSettings();
  }
  return false;
}
