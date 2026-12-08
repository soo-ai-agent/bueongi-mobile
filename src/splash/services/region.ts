import { hasLocationPermission } from "../../common/lib/location";
import { getFreshLocation } from "../../common/lib/locationMeasure";
import type { LatLng } from "../../common/types/types";
import { isInKorea } from "../lib/koreaRegion";
import { GpsRegion } from "../enums/startup";

const GPS_TIMEOUT_MS: number = 5_000;
const KOREA_COUNTRY_CODE: string = "KR";

export async function checkGpsRegion(): Promise<GpsRegion> {
  const hasPermission: boolean = await hasLocationPermission();
  if (!hasPermission) {
    return GpsRegion.NO_PERMISSION;
  }

  const located: Promise<GpsRegion> = locateRegion();
  return unknownAfterTimeout(located);
}

function locateRegion(): Promise<GpsRegion> {
  return getFreshLocation().then(
    (location: LatLng): GpsRegion => regionOf(location),
    (): GpsRegion => GpsRegion.UNKNOWN,
  );
}

function regionOf(location: LatLng): GpsRegion {
  if (isInKorea(location)) {
    return GpsRegion.KOREA;
  }
  return GpsRegion.OUTSIDE_KOREA;
}

function unknownAfterTimeout(located: Promise<GpsRegion>): Promise<GpsRegion> {
  return new Promise<GpsRegion>((resolve: (value: GpsRegion | PromiseLike<GpsRegion>) => void) => {
    const timer: ReturnType<typeof setTimeout> = setTimeout(() => {
      resolve(GpsRegion.UNKNOWN);
    }, GPS_TIMEOUT_MS);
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
      return isOtherCountry(ipCountryCode);
    default: {
      const unhandled: never = gpsRegion;
      return unhandled;
    }
  }
}

function isOtherCountry(countryCode: string): boolean {
  if (countryCode === "") {
    return false;
  }
  return countryCode !== KOREA_COUNTRY_CODE;
}
