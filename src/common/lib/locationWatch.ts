import * as Location from "expo-location";
import { LocationResultMessages } from "../enums/messages";
import { assertLocationPermission } from "./location";
import { addListener, hasListeners, notifyError, removeListener, setWatching, updateLocation } from "./locationCache";
import { UNKNOWN_ACCURACY, type LocationHandler } from "./locationCache";
import { loadFirstLocation } from "./locationMeasure";

const WATCH_INTERVAL_MS: number = 3_000;
const WATCH_DISTANCE_METERS: number = 5;

let watch: Location.LocationSubscription | undefined;
let isStarting: boolean = false;

export function watchLocation(handler: LocationHandler): () => void {
  addListener(handler);

  void startWatch();

  return function unwatch() {
    removeListener(handler);
    stopWatch();
  };
}

export function retryWatchLocation(): void {
  if (hasListeners()) {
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
    loadFirstLocation();

    const subscription: Location.LocationSubscription = await Location.watchPositionAsync(
      {
        accuracy: Location.Accuracy.Balanced,
        timeInterval: WATCH_INTERVAL_MS,
        distanceInterval: WATCH_DISTANCE_METERS,
      },
      (position: Location.LocationObject) => {
        updateLocation(
          { lat: position.coords.latitude, lng: position.coords.longitude },
          {
            speed: position.coords.speed ?? 0,
            accuracy: position.coords.accuracy ?? UNKNOWN_ACCURACY,
          },
        );
      },
    );

    if (!hasListeners()) {
      subscription.remove();
      return;
    }

    watch = subscription;
    setWatching(true);
  } catch (error) {
    notifyError(error instanceof Error ? error : new Error(LocationResultMessages.LOCATION_UNAVAILABLE));
  } finally {
    isStarting = false;
  }
}

function stopWatch(): void {
  if (!hasListeners() && watch) {
    watch.remove();
    watch = undefined;
    setWatching(false);
  }
}
