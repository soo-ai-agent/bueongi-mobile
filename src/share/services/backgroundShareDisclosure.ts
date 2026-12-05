import * as Location from "expo-location";
import { requestBackgroundShareLocationPermission } from "../api/backgroundShareLocation";
import { notify } from "../../common/lib/notify";
import { ShareDisclosureMessages, ShareDisclosureResultMessages } from "../enums/share";

export async function ensureBackgroundShareLocationPermission(): Promise<boolean> {
  const isAlreadyGranted: boolean = await isBackgroundGranted();
  if (isAlreadyGranted) {
    return true;
  }
  const hasConsented: boolean = await confirmGooglePlayProminentDisclosureBeforeOsPrompt();
  if (!hasConsented) {
    notify.info(ShareDisclosureResultMessages.FOREGROUND_ONLY);
    return false;
  }
  return requestBackgroundShareLocationPermission();
}

async function isBackgroundGranted(): Promise<boolean> {
  try {
    const permission: Location.PermissionResponse = await Location.getBackgroundPermissionsAsync();
    return permission.status === Location.PermissionStatus.GRANTED;
  } catch {
    return false;
  }
}

function confirmGooglePlayProminentDisclosureBeforeOsPrompt(): Promise<boolean> {
  return notify.confirm({
    title: ShareDisclosureMessages.TITLE,
    body: ShareDisclosureMessages.BODY,
    confirmText: ShareDisclosureMessages.ACCEPT,
    cancelText: ShareDisclosureMessages.DECLINE,
    isDestructive: false,
  });
}
