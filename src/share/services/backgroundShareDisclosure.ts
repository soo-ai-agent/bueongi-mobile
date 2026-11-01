import * as Location from "expo-location";
import { requestBackgroundShareLocationPermission } from "../api/backgroundShareLocation";
import { notify } from "../../common/lib/notify";
import { ShareDisclosureMessages, ShareDisclosureResultMessages } from "../enums/share";

/** Google Play 정책 — OS 권한 팝업 전에 앱이 직접 용도를 고지하고 동의받아야 한다. */
export async function ensureBackgroundShareLocationPermission(): Promise<boolean> {
  const isAlreadyGranted: boolean = await isBackgroundGranted();
  if (isAlreadyGranted) {
    return true;
  }
  const hasConsented: boolean = await confirmDisclosure();
  if (!hasConsented) {
    notify.info(ShareDisclosureResultMessages.FOREGROUND_ONLY);
    return false;
  }
  return requestBackgroundShareLocationPermission();
}

async function isBackgroundGranted(): Promise<boolean> {
  try {
    const permission: Location.LocationPermissionResponse =
      await Location.getBackgroundPermissionsAsync();
    return permission.status === Location.PermissionStatus.GRANTED;
  } catch {
    return false;
  }
}

function confirmDisclosure(): Promise<boolean> {
  return notify.confirm({
    title: ShareDisclosureMessages.TITLE,
    body: ShareDisclosureMessages.BODY,
    confirmText: ShareDisclosureMessages.ACCEPT,
    cancelText: ShareDisclosureMessages.DECLINE,
    isDestructive: false,
  });
}
