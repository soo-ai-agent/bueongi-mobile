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

  const timeout: Promise<GpsRegion> = new Promise<GpsRegion>((resolve) => {
    setTimeout(() => resolve(GpsRegion.UNKNOWN), GPS_TIMEOUT_MS);
  });
  const located: Promise<GpsRegion> = getFreshLocation().then(
    (location: LatLng): GpsRegion => (isInKorea(location) ? GpsRegion.KOREA : GpsRegion.ABROAD),
    (): GpsRegion => GpsRegion.UNKNOWN,
  );

  return Promise.race([located, timeout]);
}

export function isAbroad(gpsRegion: GpsRegion, ipCountryCode: string): boolean {
  switch (gpsRegion) {
    case GpsRegion.KOREA:
    case GpsRegion.CHECKING:
      return false;
    case GpsRegion.ABROAD:
      return true;
    case GpsRegion.UNKNOWN:
    case GpsRegion.NO_PERMISSION:
      return ipCountryCode !== "" && ipCountryCode !== KOREA_COUNTRY_CODE;
    default: {
      const unhandled: never = gpsRegion;
      return unhandled;
    }
  }
}
