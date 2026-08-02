import * as Location from "expo-location";
import type { LatLng } from "./types";
export enum OriginFailureCode {
  PERMISSION_DENIED = "permission_denied",
  UNAVAILABLE = "unavailable",
}

export class CurrentOriginError extends Error {
  readonly code: OriginFailureCode;

  constructor(code: OriginFailureCode, message: string) {
    super(message);
    this.name = "CurrentOriginError";
    this.code = code;
  }
}
export async function getCurrentOrigin(): Promise<LatLng> {
  let permission: Location.LocationPermissionResponse;
  try {
    permission = await Location.requestForegroundPermissionsAsync();
  } catch {
    throw new CurrentOriginError(
      OriginFailureCode.UNAVAILABLE,
      "위치 권한을 확인하지 못했어요. 잠시 후 다시 시도해 주세요.",
    );
  }
  if (permission.status !== Location.PermissionStatus.GRANTED) {
    throw new CurrentOriginError(
      OriginFailureCode.PERMISSION_DENIED,
      "위치 권한이 거부되었어요. 설정에서 위치 권한을 허용하거나, 출발지를 직접 선택해 주세요.",
    );
  }
  try {
    const position: Location.LocationObject =
      await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
    return { lat: position.coords.latitude, lng: position.coords.longitude };
  } catch {
    throw new CurrentOriginError(
      OriginFailureCode.UNAVAILABLE,
      "현재 위치를 확인하지 못했어요. 실내·지하는 신호가 약할 수 있어요. 출발지를 직접 선택할 수도 있어요.",
    );
  }
}
export function getOriginErrorMessage(error: Error): string {
  if (error instanceof CurrentOriginError) {
    return error.message;
  }
  return "현재 위치를 확인하지 못했어요. 잠시 후 다시 시도해 주세요.";
}
