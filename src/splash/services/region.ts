import { getFreshLocation } from "../../common/lib/userLocationManager";
import type { LatLng } from "../../common/types/types";
import { isInKorea } from "../../common/utils/geo";
import { RegionStatus } from "../enums/startup";

const REGION_CHECK_TIMEOUT_MS: number = 5_000;

/** 현재 위치가 한국 안인지 판정합니다. 권한 거부, 측정 실패, 시간 초과면 UNKNOWN 으로 막지 않습니다. */
export async function checkRegion(): Promise<RegionStatus> {
  const timeout = new Promise<null>((resolve) => setTimeout(() => resolve(null), REGION_CHECK_TIMEOUT_MS));
  const location: LatLng | null = await Promise.race([getFreshLocation().catch(() => null), timeout]);

  if (location === null) {
    return RegionStatus.UNKNOWN;
  }
  return isInKorea(location) ? RegionStatus.KOREA : RegionStatus.OUTSIDE_KOREA;
}
