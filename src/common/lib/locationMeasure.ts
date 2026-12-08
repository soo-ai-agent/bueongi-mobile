import * as Location from "expo-location";
import type { LatLng } from "../types/types";
import { assertLocationPermission, getCurrentOrigin, hasLocationPermission } from "./location";
import {
  applyLocationFix, getLocationWithin, holdLastKnownLocation, replaceLastKnownLocation, type LastLocation
} from "./locationCache";

const FRESH_AGE_MS: number = 30_000;
const WARM_UP_MAX_AGE_MS: number = 600_000;

let isWarmedUp: boolean = false;

function keepLastLocation(): void {}

function toLatLng(position: Location.LocationObject): LatLng {
  return { lat: position.coords.latitude, lng: position.coords.longitude };
}

export async function getFreshLocation(): Promise<LatLng> {
  const recent: LastLocation = getLocationWithin(FRESH_AGE_MS);
  if (recent.isKnown) {
    return recent.position;
  }

  const location: LatLng = await getCurrentOrigin();
  applyLocationFix(location);

  return location;
}

export async function measureAndCacheLocation(): Promise<void> {
  try {
    await assertLocationPermission();

    const position: Location.LocationObject = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.High,
    });

    applyLocationFix(toLatLng(position));
  } catch {
    return;
  }
}

export function warmUpLocation(): void {
  void hasLocationPermission().then((isGranted: boolean) => {
    if (isGranted) {
      loadInitialLocation();
    }
  });
}

export function loadInitialLocation(): void {
  if (isWarmedUp) {
    return;
  }
  isWarmedUp = true;

  void Location.getLastKnownPositionAsync({ maxAge: WARM_UP_MAX_AGE_MS })
    .then((position: Location.LocationObject | null) => {
      if (position) {
        holdLastKnownLocation(toLatLng(position), position.timestamp);
      }
    })
    .catch(keepLastLocation);

  void Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Low })
    .then((position: Location.LocationObject) => {
      replaceLastKnownLocation(toLatLng(position), position.timestamp);
    })
    .catch(keepLastLocation);
}
