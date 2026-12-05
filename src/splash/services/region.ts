import { getFreshLocation, hasLocationPermission } from "../../common/lib/userLocationManager";
import type { LatLng } from "../../common/types/types";
import { isInKorea } from "../../common/utils/geo";
import { GpsRegion } from "../enums/startup";

const GPS_TIMEOUT_MS: number = 5_000;
const KOREA_COUNTRY_CODE: string = "KR";

export async function checkGpsRegion(): Promise<GpsRegion> {
  if (!(await hasLocationPermission())) {
    return GpsRegion.NO_PERMISSION;
  }

  const timeout: Promise<null> = new Promise<null>((resolve) => setTimeout(() => resolve(null), GPS_TIMEOUT_MS));
  const location: LatLng | null = await Promise.race([getFreshLocation().catch(() => null), timeout]);

  if (location === null) {
    return GpsRegion.UNKNOWN;
  }
  return isInKorea(location) ? GpsRegion.KOREA : GpsRegion.ABROAD;
}

export function isAbroad(gpsRegion: GpsRegion, ipCountryCode: string): boolean {
  if (gpsRegion === GpsRegion.KOREA) {
    return false;
  }
  if (gpsRegion === GpsRegion.ABROAD) {
    return true;
  }
  if (gpsRegion === GpsRegion.CHECKING) {
    return false;
  }
  return ipCountryCode !== "" && ipCountryCode !== KOREA_COUNTRY_CODE;
}
