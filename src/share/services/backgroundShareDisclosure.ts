import * as Location from "expo-location";
import { requestBackgroundShareLocationPermission } from "../api/backgroundShareLocation";
import { showConfirm } from "../../common/lib/confirmDialog";
import { notify } from "../../common/lib/notify";
import { ShareDisclosureMessages, ShareDisclosureResultMessages } from "../enums/share";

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
    // 고른 결과가 무엇인지 곧바로 확인시킨다 — "허용 안 함"이 아무 일도 안 한 것처럼 보이지 않게.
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
  return showConfirm({
    icon: "📍",
    title: ShareDisclosureMessages.TITLE,
    body: ShareDisclosureMessages.BODY,
    confirmText: ShareDisclosureMessages.ACCEPT,
    cancelText: ShareDisclosureMessages.DECLINE,
    destructive: false,
  });
}
