import * as Location from "expo-location";
import * as TaskManager from "expo-task-manager";
import { loadActiveShare, clearActiveShare } from "../../../shared/lib/appData";
import { isShareExpired, updateShareLocation, ShareExpiredError, SHARE_LOCATION_INTERVAL_MS } from "./share";
export const BACKGROUND_SHARE_LOCATION_TASK: string = "bueongi-share-location";

interface LocationTaskData {
  /** expo-task-manager 위치 이벤트 규격 — 위치 배열이 없는 이벤트가 올 수 있다. */
  locations?: Location.LocationObject[];
}
TaskManager.defineTask<LocationTaskData>(
  BACKGROUND_SHARE_LOCATION_TASK,
  async ({ data, error }) => {
    if (error) {
      return;
    }
    const locations: Location.LocationObject[] = data?.locations ?? [];
    if (locations.length === 0) {
      return;
    }
    const latest: Location.LocationObject = locations[locations.length - 1];
    const share = await loadActiveShare();
    if (!share || isShareExpired(share)) {
      await stopBackgroundShareLocation();
      return;
    }
    try {
      await updateShareLocation(
        share.token,
        { lat: latest.coords.latitude, lng: latest.coords.longitude },
        share.ownerSecret,
      );
    } catch (taskError) {
      if (taskError instanceof ShareExpiredError) {
        await clearActiveShare();
        await stopBackgroundShareLocation();
      }
    }
  },
);
export async function requestBackgroundShareLocationPermission(): Promise<boolean> {
  try {
    const foregroundGranted: boolean =
      (await Location.requestForegroundPermissionsAsync()).status ===
      Location.PermissionStatus.GRANTED;
    if (!foregroundGranted) {
      return false;
    }
    const backgroundGranted: boolean =
      (await Location.requestBackgroundPermissionsAsync()).status ===
      Location.PermissionStatus.GRANTED;
    return backgroundGranted;
  } catch {
    return false;
  }
}
export async function startBackgroundShareLocation(): Promise<boolean> {
  try {
    const backgroundGranted: boolean =
      (await Location.getBackgroundPermissionsAsync()).status ===
      Location.PermissionStatus.GRANTED;
    if (!backgroundGranted) {
      return false;
    }
    const alreadyStarted: boolean =
      await Location.hasStartedLocationUpdatesAsync(
        BACKGROUND_SHARE_LOCATION_TASK,
      );
    if (alreadyStarted) {
      return true;
    }
    await Location.startLocationUpdatesAsync(BACKGROUND_SHARE_LOCATION_TASK, {
      accuracy: Location.Accuracy.Balanced,
      timeInterval: SHARE_LOCATION_INTERVAL_MS,
      distanceInterval: 5,
      pausesUpdatesAutomatically: false,
      showsBackgroundLocationIndicator: true,
      foregroundService: {
        notificationTitle: "부엉이 안심귀가",
        notificationBody: "보호자에게 실시간 위치를 공유하고 있어요.",
        notificationColor: "#0f172a",
      },
    });
    return true;
  } catch {
    return false;
  }
}
export async function stopBackgroundShareLocation(): Promise<void> {
  try {
    const started: boolean = await Location.hasStartedLocationUpdatesAsync(
      BACKGROUND_SHARE_LOCATION_TASK,
    );
    if (started) {
      await Location.stopLocationUpdatesAsync(BACKGROUND_SHARE_LOCATION_TASK);
    }
  } catch {
    return;
  }
}
