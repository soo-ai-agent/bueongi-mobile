import * as Location from "expo-location";
import * as TaskManager from "expo-task-manager";
import { loadActiveShare, clearActiveShare } from "./shareStorage";
import type { CreateShareResponse } from "../types/share";
import { updateShareLocation, ShareExpiredError, SHARE_LOCATION_INTERVAL_MS } from "./share";
const BACKGROUND_SHARE_LOCATION_TASK: string = "bueongi-share-location";
const SHARE_DISTANCE_INTERVAL_METERS: number = 5;

interface LocationTaskData {
  /** expo-task-manager 위치 이벤트 규격 — 위치 배열이 없는 이벤트가 올 수 있다. */
  locations?: Location.LocationObject[];
}
export function defineBackgroundShareLocationTask(): void {
  TaskManager.defineTask<LocationTaskData>(
    BACKGROUND_SHARE_LOCATION_TASK,
    async ({ data, error }: TaskManager.TaskManagerTaskBody<LocationTaskData>) => {
      if (error) {
        return;
      }
      const locations: Location.LocationObject[] = data?.locations ?? [];
      if (locations.length === 0) {
        return;
      }
      const latest: Location.LocationObject = locations[locations.length - 1];
      const share: CreateShareResponse | undefined = await loadActiveShare();
      if (!share) {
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
}
export async function requestBackgroundShareLocationPermission(): Promise<boolean> {
  try {
    const isForegroundGranted: boolean =
      (await Location.getForegroundPermissionsAsync()).status ===
      Location.PermissionStatus.GRANTED;
    if (!isForegroundGranted) {
      return false;
    }
    const isBackgroundGranted: boolean =
      (await Location.requestBackgroundPermissionsAsync()).status ===
      Location.PermissionStatus.GRANTED;
    return isBackgroundGranted;
  } catch {
    return false;
  }
}
export async function startBackgroundShareLocation(): Promise<boolean> {
  try {
    const isBackgroundGranted: boolean =
      (await Location.getBackgroundPermissionsAsync()).status === Location.PermissionStatus.GRANTED;
    if (!isBackgroundGranted) {
      return false;
    }
    const hasAlreadyStarted: boolean = await Location.hasStartedLocationUpdatesAsync(
      BACKGROUND_SHARE_LOCATION_TASK,
    );
    if (hasAlreadyStarted) {
      return true;
    }
    await Location.startLocationUpdatesAsync(BACKGROUND_SHARE_LOCATION_TASK, {
      accuracy: Location.Accuracy.Balanced,
      timeInterval: SHARE_LOCATION_INTERVAL_MS,
      distanceInterval: SHARE_DISTANCE_INTERVAL_METERS,
      pausesUpdatesAutomatically: false,
      showsBackgroundLocationIndicator: true,
      foregroundService: {
        notificationTitle: "부엉이 안심귀가", notificationBody: "보호자에게 실시간 위치를 공유하고 있어요.",
        notificationColor: "#0f172a"
      },
    });
    return true;
  } catch {
    return false;
  }
}
export async function stopBackgroundShareLocation(): Promise<void> {
  try {
    const hasStarted: boolean = await Location.hasStartedLocationUpdatesAsync(
      BACKGROUND_SHARE_LOCATION_TASK,
    );
    if (hasStarted) {
      await Location.stopLocationUpdatesAsync(BACKGROUND_SHARE_LOCATION_TASK);
    }
  } catch {
    return;
  }
}
