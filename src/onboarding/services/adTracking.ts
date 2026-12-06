import { Platform } from "react-native";
import {
  getTrackingPermissionsAsync, PermissionStatus, requestTrackingPermissionsAsync
} from "expo-tracking-transparency";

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

export async function requestAdTracking(): Promise<void> {
  try {
    await requestTrackingPermissionsAsync();
  } catch {
    return;
  }
}
