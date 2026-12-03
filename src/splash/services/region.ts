import { getFreshLocation } from "../../common/lib/userLocationManager";
import type { LatLng } from "../../common/types/types";
import { isInKorea } from "../../common/utils/geo";
import { RegionStatus } from "../enums/startup";

const REGION_CHECK_TIMEOUT_MS: number = 5_000;
const KOREA_COUNTRY_CODE: string = "KR";

/** 현재 위치가 한국 안인지 판정합니다. 권한 거부, 측정 실패, 시간 초과면 UNKNOWN 으로 막지 않습니다. */
export async function checkRegion(): Promise<RegionStatus> {
  const timeout = new Promise<null>((resolve) => setTimeout(() => resolve(null), REGION_CHECK_TIMEOUT_MS));
  const location: LatLng | null = await Promise.race([getFreshLocation().catch(() => null), timeout]);

  if (location === null) {
    return RegionStatus.UNKNOWN;
  }
  return isInKorea(location) ? RegionStatus.KOREA : RegionStatus.OUTSIDE_KOREA;
}

/**
 * 한국 밖이라 막아야 하는지 정합니다.
 * 1. GPS로 위치를 알면 GPS를 따릅니다.
 * 2. GPS로 모르면(권한 거부 등) 서버가 접속 IP로 본 국가를 따릅니다.
 * 3. 둘 다 모르면 막지 않습니다.
 */
export function isOutsideKorea(region: RegionStatus, serverCountryCode: string): boolean {
  if (region === RegionStatus.KOREA) {
    return false;
  }
  if (region === RegionStatus.OUTSIDE_KOREA) {
    return true;
  }
  if (region === RegionStatus.UNKNOWN) {
    return serverCountryCode !== "" && serverCountryCode !== KOREA_COUNTRY_CODE;
  }
  return false; // 아직 GPS 확인 중
}
