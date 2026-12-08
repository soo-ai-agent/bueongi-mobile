import * as Location from "expo-location";
import * as TaskManager from "expo-task-manager";
import { loadActiveShare, clearActiveShare } from "./shareStorage";
import { colors } from "../../common/lib/theme";
import { ActiveShareStatus, ShareNotificationLabel } from "../enums/share";
import { isShareExpired } from "../lib/shareExpiry";
import type { ActiveShareLoad, CreateShareResponse } from "../types/share";
import { updateShareLocation, ShareExpiredError, ShareRejectedError, SHARE_LOCATION_INTERVAL_MS } from "./share";
const BACKGROUND_SHARE_LOCATION_TASK: string = "bueongi-share-location";
const SHARE_DISTANCE_INTERVAL_METERS: number = 5;

interface LocationTaskData {
  locations?: Location.LocationObject[];
}

function isShareDead(share: CreateShareResponse, sendError: unknown): boolean {
  if (sendError instanceof ShareRejectedError) {
    return true;
  }
  return sendError instanceof ShareExpiredError && isShareExpired(share);
}

async function forgetShare(): Promise<void> {
  await clearActiveShare();
  await stopBackgroundShare();
}

async function sendLatestLocation(latest: Location.LocationObject): Promise<void> {
  const stored: ActiveShareLoad = await loadActiveShare();
  switch (stored.status) {
    case ActiveShareStatus.UNREADABLE:
      return;
    case ActiveShareStatus.NONE:
      await stopBackgroundShare();
      return;
    case ActiveShareStatus.EXPIRED:
      await forgetShare();
      return;
    case ActiveShareStatus.ACTIVE:
      break;
  }
  try {
    await updateShareLocation(
      stored.share.token,
      { lat: latest.coords.latitude, lng: latest.coords.longitude },
      stored.share.ownerSecret,
    );
  } catch (sendError) {
    if (isShareDead(stored.share, sendError)) {
      await forgetShare();
    }
    throw sendError;
  }
}

export function defineBackgroundTask(): void {
  TaskManager.defineTask<LocationTaskData>(
    BACKGROUND_SHARE_LOCATION_TASK,
    async ({ data, error }: TaskManager.TaskManagerTaskBody<LocationTaskData>) => {
      if (error) {
        throw new Error(`${BACKGROUND_SHARE_LOCATION_TASK} (${error.code}): ${error.message}`);
      }
      const locations: Location.LocationObject[] = data?.locations ?? [];
      if (locations.length === 0) {
        return;
      }
      await sendLatestLocation(locations[locations.length - 1]);
    },
  );
}
export async function requestBackgroundPermission(): Promise<boolean> {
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
export async function startBackgroundShare(): Promise<boolean> {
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
        notificationTitle: ShareNotificationLabel.TITLE, notificationBody: ShareNotificationLabel.BODY,
        notificationColor: colors.bg
      },
    });
    return true;
  } catch {
    return false;
  }
}
export async function stopBackgroundShare(): Promise<void> {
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
