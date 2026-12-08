import { hasLocationPermission } from "../../common/lib/location";
import { getFreshLocation } from "../../common/lib/locationMeasure";
import type { LatLng } from "../../common/types/types";
import { isInKorea } from "../lib/koreaRegion";
import { GpsRegion } from "../enums/startup";

const GPS_TIMEOUT_MS: number = 5_000;
const KOREA_COUNTRY_CODE: string = "KR";

export async function checkGpsRegion(): Promise<GpsRegion> {
  if (!(await hasLocationPermission())) {
    return GpsRegion.NO_PERMISSION;
  }

  const located: Promise<GpsRegion> = getFreshLocation().then(
    (location: LatLng): GpsRegion => (isInKorea(location) ? GpsRegion.KOREA : GpsRegion.OUTSIDE_KOREA),
    (): GpsRegion => GpsRegion.UNKNOWN,
  );

  return new Promise<GpsRegion>((resolve: (value: GpsRegion | PromiseLike<GpsRegion>) => void) => {
    const timer: ReturnType<typeof setTimeout> = setTimeout(() => resolve(GpsRegion.UNKNOWN), GPS_TIMEOUT_MS);
    void located.then((region: GpsRegion): void => {
      clearTimeout(timer);
      resolve(region);
    });
  });
}

export function isOutsideKorea(gpsRegion: GpsRegion, ipCountryCode: string): boolean {
  switch (gpsRegion) {
    case GpsRegion.KOREA:
    case GpsRegion.CHECKING:
      return false;
    case GpsRegion.OUTSIDE_KOREA:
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
