import * as Location from "expo-location";
import { LocationResultMessages } from "../enums/messages";
import { stopIfNoLocationPermission } from "./location";
import { listeners, sendLastLocation, setWatching, saveLocation } from "./locationCache";
import { UNKNOWN_RANGE } from "./locationCache";
import type { LocationHandler, LocationInformation } from "../types/location";
import type { LatLng } from "../types/types";
import { loadFirstLocation } from "./locationMeasure";

type Watch = { isOn: false } | { isOn: true; listener: Location.LocationSubscription };

const WATCH_INTERVAL_MILLISECONDS: number = 3_000;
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

export function watchLocationAgain(): void {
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

    const listener: Location.LocationSubscription = await Location.watchPositionAsync(
      {
        accuracy: Location.Accuracy.Balanced,
        timeInterval: WATCH_INTERVAL_MILLISECONDS,
        distanceInterval: WATCH_DISTANCE_METERS,
      },
      saveWatchedPosition,
    );

    if (!listeners.has()) {
      listener.remove();
      return;
    }

    watch = { isOn: true, listener };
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
  const reported: LocationInformation = {
    speed: position.coords.speed ?? 0,
    rangeMeters: position.coords.accuracy ?? UNKNOWN_RANGE,
  };
  saveLocation(location, reported);
}

function makeWatchError(error: unknown): Error {
  if (error instanceof Error) {
    return error;
  }
  return new Error(LocationResultMessages.NO_LOCATION);
}

function stopWatch(): void {
  if (!listeners.has() && watch.isOn) {
    watch.listener.remove();
    watch = WATCH_OFF;
    setWatching(false);
  }
}
