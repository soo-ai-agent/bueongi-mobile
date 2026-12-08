import * as Location from "expo-location";
import { LocationResultMessages } from "../enums/messages";
import { stopIfNoLocationPermission } from "./location";
import { listeners, sendLastLocation, setWatching, updateLocation } from "./locationCache";
import { UNKNOWN_ACCURACY } from "./locationCache";
import type { LocationHandler, LocationInfo } from "../types/location";
import type { LatLng } from "../types/types";
import { loadFirstLocation } from "./locationMeasure";

type Watch = { isOn: false } | { isOn: true; subscription: Location.LocationSubscription };

const WATCH_INTERVAL_MS: number = 3_000;
const WATCH_DISTANCE_METERS: number = 5;
const WATCH_OFF: Watch = { isOn: false };

let watch: Watch = WATCH_OFF;
let isStarting: boolean = false;

export function watchLocation(handler: LocationHandler): () => void {
  listeners.add(handler);
  sendLastLocation(handler);

  void startWatch();

  return function unwatch() {
    listeners.remove(handler);
    stopWatch();
  };
}

export function retryWatchLocation(): void {
  if (listeners.has()) {
    void startWatch();
  }
}

async function startWatch(): Promise<void> {
  if (watch.isOn || isStarting) {
    return;
  }
  isStarting = true;

  try {
    await stopIfNoLocationPermission();
    loadFirstLocation();

    const subscription: Location.LocationSubscription = await Location.watchPositionAsync(
      {
        accuracy: Location.Accuracy.Balanced,
        timeInterval: WATCH_INTERVAL_MS,
        distanceInterval: WATCH_DISTANCE_METERS,
      },
      saveWatchedPosition,
    );

    if (!listeners.has()) {
      subscription.remove();
      return;
    }

    watch = { isOn: true, subscription };
    setWatching(true);
  } catch (error) {
    const failure: Error = makeWatchError(error);
    listeners.callEach((listener: LocationHandler): void => listener.onError(failure));
  } finally {
    isStarting = false;
  }
}

function saveWatchedPosition(position: Location.LocationObject): void {
  const location: LatLng = { lat: position.coords.latitude, lng: position.coords.longitude };
  const reported: LocationInfo = {
    speed: position.coords.speed ?? 0,
    accuracy: position.coords.accuracy ?? UNKNOWN_ACCURACY,
  };
  updateLocation(location, reported);
}

function makeWatchError(error: unknown): Error {
  if (error instanceof Error) {
    return error;
  }
  return new Error(LocationResultMessages.LOCATION_UNAVAILABLE);
}

function stopWatch(): void {
  if (!listeners.has() && watch.isOn) {
    watch.subscription.remove();
    watch = WATCH_OFF;
    setWatching(false);
  }
}
