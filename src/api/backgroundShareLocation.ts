import * as Location from 'expo-location';
import * as TaskManager from 'expo-task-manager';
import { loadActiveShare, clearActiveShare } from '../appData';
import {
  isShareExpired,
  updateShareLocation,
  ShareExpiredError,
  SHARE_LOCATION_INTERVAL_MS,
  type CreateShareResponse,
} from './share';

/**
 * 백그라운드 위치 공유(F1) — 앱이 백그라운드로 가거나 화면이 꺼지면 포그라운드 위치 전송 루프(NavigationScreen 의
 * setInterval)와 watchPositionAsync 콜백이 얼어붙어 보호자에게 가는 위치가 끊긴다. OS 백그라운드 위치 태스크로
 * 전환해, 앱이 안 보여도 보호자 페이지에 위치가 계속 흐르게 한다(안심 앱의 핵심 약속).
 *
 * 설계(최소·가산): 포그라운드에서는 기존 루프가 그대로 전송하고(잔여거리·지연/만료 배너 유지), 백그라운드일 때만
 * 이 태스크가 좌표만 전송한다 — 두 경로가 동시에 돌지 않게 NavigationScreen 의 AppState 게이트가 start/stop 을 제어한다.
 *
 * 제약: 백그라운드 위치 태스크는 Expo Go 에서 동작하지 않는다(개발/EAS 빌드 필요). iOS 는 '항상 허용' 권한과
 * UIBackgroundModes:location 이, Android 는 포그라운드 서비스가 있어야 한다(app.json 의 expo-location 플러그인이 구성).
 * 태스크 콜백은 컴포넌트와 분리된(헤드리스) JS 컨텍스트라 화면 상태를 못 읽는다 → 활성 공유는 저장소에서 읽는다(loadActiveShare).
 */

/** 백그라운드 위치 태스크 이름(정의·start·stop·hasStarted 에 동일하게 쓴다). */
export const BACKGROUND_SHARE_LOCATION_TASK: string = 'bueongi-share-location';

interface LocationTaskData {
  locations?: Location.LocationObject[];
}

/**
 * 태스크 정의는 모듈 로드 시(전역 스코프) 1회 등록돼야 한다 — OS 가 앱을 백그라운드에서 깨워 위치를 넘길 때
 * 이 정의가 있어야 한다. App.tsx 가 이 모듈을 import 해 앱 기동 시 항상 등록되게 한다.
 */
TaskManager.defineTask<LocationTaskData>(BACKGROUND_SHARE_LOCATION_TASK, async ({ data, error }) => {
  if (error) {
    return;
  }
  const locations: Location.LocationObject[] = data?.locations ?? [];
  const latest: Location.LocationObject | undefined = locations[locations.length - 1];
  if (!latest) {
    return;
  }
  const share: CreateShareResponse | null = await loadActiveShare();
  if (!share || isShareExpired(share)) {
    // 공유가 없거나 만료됨 — 백그라운드 추적을 멈춘다(불필요한 배터리·위치 소모 방지).
    await stopBackgroundShareLocation();
    return;
  }
  try {
    // 백그라운드에서는 잔여 거리/시간을 계산할 경로 상태가 없다 → 좌표만 보낸다(보호자 실시간 위치·서버 워치독 유지엔 충분).
    await updateShareLocation(
      share.token,
      { lat: latest.coords.latitude, lng: latest.coords.longitude },
      share.ownerSecret,
    );
  } catch (taskError) {
    if (taskError instanceof ShareExpiredError) {
      // 서버가 공유를 만료시킴 — 죽은 세션을 지우고 추적을 멈춘다.
      await clearActiveShare();
      await stopBackgroundShareLocation();
    }
    // 일시 네트워크 오류는 무시한다 — 다음 위치 갱신에서 재시도(한 번의 실패로 추적을 끊지 않는다).
  }
});

/**
 * 백그라운드 위치 권한을 (포그라운드에서 미리) 요청한다 — iOS 는 '항상 허용'을 포그라운드에서만 물을 수 있어,
 * 공유 시작 시점(포그라운드)에 호출해 두어야 이후 백그라운드 전환에서 바로 추적이 시작된다.
 * 거부돼도 예외를 던지지 않는다 — 포그라운드-only 로 조용히 degrade 한다.
 */
export async function requestBackgroundShareLocationPermission(): Promise<boolean> {
  try {
    // 포그라운드 권한이 먼저다(백그라운드의 전제). 이미 허용돼 있으면 재요청은 프롬프트 없이 현재 상태만 돌려준다.
    const foregroundGranted: boolean =
      (await Location.requestForegroundPermissionsAsync()).status === Location.PermissionStatus.GRANTED;
    if (!foregroundGranted) {
      return false;
    }
    const backgroundGranted: boolean =
      (await Location.requestBackgroundPermissionsAsync()).status === Location.PermissionStatus.GRANTED;
    return backgroundGranted;
  } catch {
    return false;
  }
}

/**
 * 백그라운드 위치 추적을 시작한다(멱등). 이미 돌고 있으면 아무것도 하지 않는다.
 * 권한이 없거나 시작에 실패하면 false 로 조용히 물러난다(포그라운드 루프가 계속 담당).
 */
export async function startBackgroundShareLocation(): Promise<boolean> {
  try {
    const backgroundGranted: boolean =
      (await Location.getBackgroundPermissionsAsync()).status === Location.PermissionStatus.GRANTED;
    if (!backgroundGranted) {
      return false;
    }
    const alreadyStarted: boolean = await Location.hasStartedLocationUpdatesAsync(BACKGROUND_SHARE_LOCATION_TASK);
    if (alreadyStarted) {
      return true;
    }
    await Location.startLocationUpdatesAsync(BACKGROUND_SHARE_LOCATION_TASK, {
      accuracy: Location.Accuracy.Balanced,
      timeInterval: SHARE_LOCATION_INTERVAL_MS,
      distanceInterval: 5,
      pausesUpdatesAutomatically: false,
      showsBackgroundLocationIndicator: true,
      // Android 포그라운드 서비스(지속 알림) — 이게 있어야 백그라운드에서 위치 추적이 유지된다.
      foregroundService: {
        notificationTitle: '부엉이 안심귀가',
        notificationBody: '보호자에게 실시간 위치를 공유하고 있어요.',
        notificationColor: '#0f172a',
      },
    });
    return true;
  } catch {
    return false;
  }
}

/** 백그라운드 위치 추적을 중단한다(멱등). 시작 안 돼 있으면 아무것도 하지 않는다. */
export async function stopBackgroundShareLocation(): Promise<void> {
  try {
    const started: boolean = await Location.hasStartedLocationUpdatesAsync(BACKGROUND_SHARE_LOCATION_TASK);
    if (started) {
      await Location.stopLocationUpdatesAsync(BACKGROUND_SHARE_LOCATION_TASK);
    }
  } catch {
    // 이미 중단/미등록 — 무시.
  }
}
