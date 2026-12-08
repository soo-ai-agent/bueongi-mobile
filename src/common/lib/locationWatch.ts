import * as Location from "expo-location";
import { LocationResultMessages } from "../enums/messages";
import { assertLocationPermission } from "./location";
import {
  addLocationListener, applyLocationFix, hasLocationListeners, markWatchStarted, markWatchStopped,
  notifyLocationError, removeLocationListener, UNKNOWN_ACCURACY, type LocationHandler
} from "./locationCache";
import { loadInitialLocation } from "./locationMeasure";

const WATCH_INTERVAL_MS: number = 3_000;
const WATCH_DISTANCE_METERS: number = 5;

let watch: Location.LocationSubscription | undefined;
let isStarting: boolean = false;

export function watchLocation(handler: LocationHandler): () => void {
  addLocationListener(handler);

  void startWatch();

  return function unwatchLocation() {
    removeLocationListener(handler);
    stopWatchIfIdle();
  };
}

export function retryWatchLocation(): void {
  if (hasLocationListeners()) {
    void startWatch();
  }
}

async function startWatch(): Promise<void> {
  if (watch || isStarting) {
    return;
  }
  isStarting = true;

  try {
    await assertLocationPermission();
    loadInitialLocation();

    const subscription: Location.LocationSubscription = await Location.watchPositionAsync(
      {
        accuracy: Location.Accuracy.Balanced,
        timeInterval: WATCH_INTERVAL_MS,
        distanceInterval: WATCH_DISTANCE_METERS,
      },
      (position: Location.LocationObject) => {
        applyLocationFix(
          { lat: position.coords.latitude, lng: position.coords.longitude },
          {
            speed: position.coords.speed ?? 0,
            accuracy: position.coords.accuracy ?? UNKNOWN_ACCURACY,
          },
        );
      },
    );

    if (!hasLocationListeners()) {
      subscription.remove();
      return;
    }

    watch = subscription;
    markWatchStarted();
  } catch (error) {
    notifyLocationError(error instanceof Error ? error : new Error(LocationResultMessages.LOCATION_UNAVAILABLE));
  } finally {
    isStarting = false;
  }
}

function stopWatchIfIdle(): void {
  if (!hasLocationListeners() && watch) {
    watch.remove();
    watch = undefined;
    markWatchStopped();
  }
}
