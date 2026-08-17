import { Alert } from "react-native";
import * as Location from "expo-location";
import { requestBackgroundShareLocationPermission } from "../api/backgroundShareLocation";
import { ShareDisclosureMessages } from "../enums/share";

/**
 * Google Play 백그라운드 위치 정책(prominent disclosure): OS 권한 팝업 전에
 * 앱이 직접 용도를 눈에 띄게 고지하고 동의를 받아야 한다. 동의한 경우에만 권한을 요청한다.
 * 거부해도 공유는 계속된다 — 화면이 켜져 있는 동안(전면)만 위치가 전송된다.
 */
export async function ensureBackgroundShareLocationPermission(): Promise<boolean> {
  const alreadyGranted: boolean = await isBackgroundGranted();
  if (alreadyGranted) {
    return true;
  }
  const consented: boolean = await confirmDisclosure();
  if (!consented) {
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
  return new Promise((resolve) => {
    Alert.alert(ShareDisclosureMessages.TITLE, ShareDisclosureMessages.BODY, [
      { text: ShareDisclosureMessages.DECLINE, style: "cancel", onPress: () => resolve(false) },
      { text: ShareDisclosureMessages.ACCEPT, onPress: () => resolve(true) },
    ]);
  });
}
