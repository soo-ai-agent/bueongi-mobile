import * as Location from "expo-location";
import * as TaskManager from "expo-task-manager";
import { loadActiveShare, clearActiveShare } from "./shareStorage";
import { colors } from "../../common/lib/theme";
import { ActiveShareStatus, ShareNotificationLabel } from "../enums/share";
import { isShareTimeOver } from "../lib/shareTimeOver";
import type { LatLng } from "../../common/types/types";
import type { ActiveShareLoad, CreateShareResponse } from "../types/share";
import {
  sendShareLocation, ShareTimeOverError, ShareBlockedError, SHARE_LOCATION_INTERVAL_MILLISECONDS
} from "./share";

const BACKGROUND_SHARE_LOCATION_TASK: string = "bueongi-share-location";
const SHARE_DISTANCE_INTERVAL_METERS: number = 5;

interface LocationTaskData {
  locations?: Location.LocationObject[];
}

function isShareDead(share: CreateShareResponse, sendError: unknown): boolean {
  if (sendError instanceof ShareBlockedError) {
    return true;
  }
  return sendError instanceof ShareTimeOverError && isShareTimeOver(share);
}

function isGranted(permission: Location.PermissionResponse): boolean {
  return permission.status === Location.PermissionStatus.GRANTED;
}

async function forgetShare(): Promise<void> {
  await clearActiveShare();
  await stopBackgroundShare();
}

async function sendLatestLocation(latest: Location.LocationObject): Promise<void> {
  const stored: ActiveShareLoad = await loadActiveShare();
  switch (stored.status) {
    case ActiveShareStatus.BROKEN:
      return;
    case ActiveShareStatus.NONE:
      await stopBackgroundShare();
      return;
    case ActiveShareStatus.TIME_OVER:
      await forgetShare();
      return;
    case ActiveShareStatus.ACTIVE:
      break;
  }

  const position: LatLng = { lat: latest.coords.latitude, lng: latest.coords.longitude };
  try {
    await sendShareLocation(stored.share.token, position, stored.share.ownerSecret);
  } catch (sendError) {
    if (isShareDead(stored.share, sendError)) {
      await forgetShare();
    }
    throw sendError;
  }
}

export function addBackgroundTask(): void {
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

      const latest: Location.LocationObject = locations[locations.length - 1];
      await sendLatestLocation(latest);
    },
  );
}

export async function askBackgroundPermission(): Promise<boolean> {
  try {
    const foreground: Location.PermissionResponse = await Location.getForegroundPermissionsAsync();
    if (!isGranted(foreground)) {
      return false;
    }

    const background: Location.PermissionResponse = await Location.requestBackgroundPermissionsAsync();
    return isGranted(background);
  } catch {
    return false;
  }
}

export async function startBackgroundShare(): Promise<boolean> {
  try {
    const background: Location.PermissionResponse = await Location.getBackgroundPermissionsAsync();
    if (!isGranted(background)) {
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
      timeInterval: SHARE_LOCATION_INTERVAL_MILLISECONDS,
      distanceInterval: SHARE_DISTANCE_INTERVAL_METERS,
      pausesUpdatesAutomatically: false,
      showsBackgroundLocationIndicator: true,
      foregroundService: {
        notificationTitle: ShareNotificationLabel.TITLE,
        notificationBody: ShareNotificationLabel.BODY,
        notificationColor: colors.background,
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
