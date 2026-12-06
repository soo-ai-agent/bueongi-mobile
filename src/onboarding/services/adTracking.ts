import { Platform } from "react-native";
import {
  getTrackingPermissionsAsync, PermissionStatus, requestTrackingPermissionsAsync
} from "expo-tracking-transparency";
import { setAdPersonalization } from "../../common/lib/ads/adRequest";
import { hasAgreedToAds } from "../api/consentStorage";

/**
 * 공식문서: 추적 권한은 iOS 14 이상에서만 묻고, 아직 묻지 않았으면 UNDETERMINED 입니다
 * https://docs.expo.dev/versions/v54.0.0/sdk/tracking-transparency/
 */
export async function needsAdTrackingNotice(): Promise<boolean> {
  if (Platform.OS !== "ios") {
    return false;
  }
  try {
    return (await getTrackingPermissionsAsync()).status === PermissionStatus.UNDETERMINED;
  } catch {
    return false;
  }
}

async function isTrackingAllowed(): Promise<boolean> {
  if (Platform.OS !== "ios") {
    return true;
  }
  try {
    return (await getTrackingPermissionsAsync()).status === PermissionStatus.GRANTED;
  } catch {
    return false;
  }
}

export async function syncAdPersonalization(): Promise<void> {
  setAdPersonalization((await hasAgreedToAds()) && (await isTrackingAllowed()));
}

export async function requestAdTracking(): Promise<void> {
  try {
    await requestTrackingPermissionsAsync();
  } catch {
    return;
  }
  await syncAdPersonalization();
}
