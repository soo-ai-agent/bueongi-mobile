import * as Location from 'expo-location';
import type { LatLng } from './types';

/**
 * 원샷 현재 위치(출발지) 취득 — 웹 currentLocation.ts/useRequestOrigin의 RN 이식.
 * navigator.geolocation 대신 expo-location을 쓰고, 실패는 사용자 안내 문구를 담은 예외로 표면화한다.
 * 정밀도는 Balanced(저~중정밀) — 실내/신호 약한 곳에서 high-accuracy가 fix를 못 얻어 실패하던 문제를 피한다.
 */

export type OriginFailureCode = 'permission_denied' | 'unavailable';

export class CurrentOriginError extends Error {
  readonly code: OriginFailureCode;

  constructor(code: OriginFailureCode, message: string) {
    super(message);
    this.name = 'CurrentOriginError';
    this.code = code;
  }
}

/** 현재 위치를 취득한다. 권한 거부·측위 실패는 CurrentOriginError로 throw한다. */
export async function getCurrentOrigin(): Promise<LatLng> {
  let permission: Location.LocationPermissionResponse;
  try {
    permission = await Location.requestForegroundPermissionsAsync();
  } catch {
    throw new CurrentOriginError('unavailable', '위치 권한을 확인하지 못했어요. 잠시 후 다시 시도해 주세요.');
  }
  if (permission.status !== Location.PermissionStatus.GRANTED) {
    throw new CurrentOriginError(
      'permission_denied',
      '위치 권한이 거부되었어요. 설정에서 위치 권한을 허용하거나, 출발지를 직접 선택해 주세요.',
    );
  }
  try {
    const position: Location.LocationObject = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
    return { lat: position.coords.latitude, lng: position.coords.longitude };
  } catch {
    throw new CurrentOriginError(
      'unavailable',
      '현재 위치를 확인하지 못했어요. 실내·지하는 신호가 약할 수 있어요. 출발지를 직접 선택할 수도 있어요.',
    );
  }
}

/** 현재 위치 실패 예외를 사용자 안내 문구로 바꾼다(비-CurrentOriginError는 일반 문구). */
export function getOriginErrorMessage(error: unknown): string {
  if (error instanceof CurrentOriginError) {
    return error.message;
  }
  return '현재 위치를 확인하지 못했어요. 잠시 후 다시 시도해 주세요.';
}
