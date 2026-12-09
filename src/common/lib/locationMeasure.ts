import * as Location from "expo-location";
import type { LatLng } from "../types/types";
import { stopIfNoLocationPermission, getCurrentOrigin, hasLocationPermission } from "./location";
import { getRecentLocation, saveIfGuess, setGuess, saveLocation } from "./locationCache";
import type { LastLocation } from "../types/location";

const FRESH_AGE_MILLISECONDS: number = 30_000;
const FIRST_LOCATION_MAXIMUM_AGE_MILLISECONDS: number = 600_000;

let isFirstLoadStarted: boolean = false;

function doNothing(): void {}

function makeLatLng(position: Location.LocationObject): LatLng {
  return { lat: position.coords.latitude, lng: position.coords.longitude };
}

export async function getFreshLocation(): Promise<LatLng> {
  const recent: LastLocation = getRecentLocation(FRESH_AGE_MILLISECONDS);
  if (recent.isKnown) {
    return recent.position;
  }

  const location: LatLng = await getCurrentOrigin();
  saveLocation(location);

  return location;
}

export async function loadCurrentLocation(): Promise<void> {
  try {
    await stopIfNoLocationPermission();

    const position: Location.LocationObject = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.High,
    });

    const location: LatLng = makeLatLng(position);
    saveLocation(location);
  } catch {
    return;
  }
}

export function loadFirstLocationIfAllowed(): void {
  void hasLocationPermission().then((isGranted: boolean) => {
    if (isGranted) {
      loadFirstLocation();
    }
  });
}

export function loadFirstLocation(): void {
  if (isFirstLoadStarted) {
    return;
  }
  isFirstLoadStarted = true;

  void Location.getLastKnownPositionAsync({ maxAge: FIRST_LOCATION_MAXIMUM_AGE_MILLISECONDS })
    .then((position: Location.LocationObject | null) => {
      if (position) {
        const location: LatLng = makeLatLng(position);
        setGuess(location, position.timestamp);
      }
    })
    .catch(doNothing);

  void Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Low })
    .then((position: Location.LocationObject) => {
      const location: LatLng = makeLatLng(position);
      saveIfGuess(location, position.timestamp);
    })
    .catch(doNothing);
}
