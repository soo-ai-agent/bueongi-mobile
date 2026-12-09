import * as Location from "expo-location";
import { LocationResultMessages } from "../../../src/common/enums/messages";
import type { LatLng } from "../../../src/common/types/types";

type LocationManagerModule = typeof import("../../../src/common/lib/location")
  & typeof import("../../../src/common/lib/locationCache")
  & typeof import("../../../src/common/lib/locationMeasure")
  & typeof import("../../../src/common/lib/locationWatch");
type WatchCallback = (position: Location.LocationObject) => void;

jest.mock("expo-location", () => ({
  PermissionStatus: { GRANTED: "granted", DENIED: "denied", UNDETERMINED: "undetermined" },
  Accuracy: { Low: 2, Balanced: 3, High: 4 },
  getForegroundPermissionsAsync: jest.fn(),
  getLastKnownPositionAsync: jest.fn(),
  getCurrentPositionAsync: jest.fn(),
  watchPositionAsync: jest.fn(),
}));

const NOW_MS: number = 1_800_000_000_000;
const FIVE_MINUTES_MS: number = 300_000;
const ELEVEN_MINUTES_MS: number = 660_000;
const LAST_KNOWN: LatLng = { lat: 37.1, lng: 127.1 };
const LOW_ACCURACY: LatLng = { lat: 37.2, lng: 127.2 };
const BALANCED: LatLng = { lat: 37.3, lng: 127.3 };
const WATCHED: LatLng = { lat: 37.4, lng: 127.4 };
const GRANTED: Location.LocationPermissionResponse = {
  status: Location.PermissionStatus.GRANTED,
  granted: true,
  canAskAgain: true,
  expires: "never",
};

function positionAt(location: LatLng, timeMilliseconds: number): Location.LocationObject {
  return {
    coords: {
      latitude: location.lat,
      longitude: location.lng,
      altitude: null,
      accuracy: null,
      altitudeAccuracy: null,
      heading: null,
      speed: null,
    },
    timestamp: timeMilliseconds,
  };
}

function loadManager(): LocationManagerModule {
  let manager: LocationManagerModule | undefined;
  jest.isolateModules(() => {
    manager = {
      ...require("../../../src/common/lib/location"),
      ...require("../../../src/common/lib/locationCache"),
      ...require("../../../src/common/lib/locationMeasure"),
      ...require("../../../src/common/lib/locationWatch"),
    };
  });
  if (!manager) {
    throw new Error("location modules did not load");
  }
  return manager;
}

async function settlePromises(): Promise<void> {
  for (let turn: number = 0; turn < 10; turn += 1) {
    await Promise.resolve();
  }
}

function answerCurrentPosition(lowAccuracy: Promise<Location.LocationObject>): void {
  jest.mocked(Location.getCurrentPositionAsync).mockImplementation((options: Location.LocationOptions | undefined) => {
    if (options?.accuracy === Location.Accuracy.Low) {
      return lowAccuracy;
    }
    return Promise.resolve(positionAt(BALANCED, NOW_MS));
  });
}

function neverAnswers(): Promise<Location.LocationObject> {
  return new Promise<Location.LocationObject>(() => {});
}

describe("위치 추적 (위치 캐시)", () => {
  beforeEach(() => {
    jest.resetAllMocks();
    jest.spyOn(Date, "now").mockReturnValue(NOW_MS);
    jest.mocked(Location.getForegroundPermissionsAsync).mockResolvedValue(GRANTED);
    jest.mocked(Location.getLastKnownPositionAsync).mockResolvedValue(null);
  });
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("5분 전에 측정된 마지막 위치는 최신으로 치지 않고 새로 측정한다", async () => {
    jest
      .mocked(Location.getLastKnownPositionAsync)
      .mockResolvedValue(positionAt(LAST_KNOWN, NOW_MS - FIVE_MINUTES_MS));
    answerCurrentPosition(neverAnswers());
    const manager: LocationManagerModule = loadManager();

    manager.loadFirstLocationIfAllowed();
    await settlePromises();

    expect(manager.getLastLocation()).toEqual({ isKnown: true, position: LAST_KNOWN });
    await expect(manager.getFreshLocation()).resolves.toEqual(BALANCED);
  });

  it("늦게 도착한 저정확도 측정은 이미 받은 watch 위치를 덮어쓰지 않는다", async () => {
    let resolveLowAccuracy: (position: Location.LocationObject) => void = () => {};
    answerCurrentPosition(
      new Promise<Location.LocationObject>((
        resolve: (value: Location.LocationObject | PromiseLike<Location.LocationObject>) => void,
      ) => {
        resolveLowAccuracy = resolve;
      }),
    );
    let emitWatched: WatchCallback = () => {};
    jest.mocked(Location.watchPositionAsync).mockImplementation(async (
      _options: Location.LocationOptions, callback: Location.LocationCallback,
    ) => {
      emitWatched = callback;
      return { remove: (): void => {} };
    });
    const manager: LocationManagerModule = loadManager();

    const unwatch: () => void = manager.watchLocation({ onLocation: () => {}, onError: () => {} });
    await settlePromises();
    emitWatched(positionAt(WATCHED, NOW_MS));
    resolveLowAccuracy(positionAt(LOW_ACCURACY, NOW_MS));
    await settlePromises();
    unwatch();

    expect(manager.getLastLocation()).toEqual({ isKnown: true, position: WATCHED });
  });

  it("마지막 위치만 들고 있을 때는 저정확도 측정으로 바꾼다", async () => {
    jest
      .mocked(Location.getLastKnownPositionAsync)
      .mockResolvedValue(positionAt(LAST_KNOWN, NOW_MS - FIVE_MINUTES_MS));
    answerCurrentPosition(Promise.resolve(positionAt(LOW_ACCURACY, NOW_MS)));
    const manager: LocationManagerModule = loadManager();

    manager.loadFirstLocationIfAllowed();
    await settlePromises();

    expect(manager.getLastLocation()).toEqual({ isKnown: true, position: LOW_ACCURACY });
  });

  it("watch 가 멈춘 지 오래된 위치는 현재 위치로 주지 않는다", async () => {
    answerCurrentPosition(neverAnswers());
    let emitWatched: WatchCallback = () => {};
    jest.mocked(Location.watchPositionAsync).mockImplementation(async (
      _options: Location.LocationOptions, callback: Location.LocationCallback,
    ) => {
      emitWatched = callback;
      return { remove: (): void => {} };
    });
    const manager: LocationManagerModule = loadManager();
    const unwatch: () => void = manager.watchLocation({ onLocation: () => {}, onError: () => {} });
    await settlePromises();
    emitWatched(positionAt(WATCHED, NOW_MS));

    jest.spyOn(Date, "now").mockReturnValue(NOW_MS + ELEVEN_MINUTES_MS);
    expect(manager.getLastLocation()).toEqual({ isKnown: true, position: WATCHED });
    unwatch();
    expect(manager.getLastLocation()).toEqual({ isKnown: true, position: WATCHED });

    jest.spyOn(Date, "now").mockReturnValue(NOW_MS + ELEVEN_MINUTES_MS * 2);
    const replayed: LatLng[] = [];
    expect(manager.getLastLocation()).toEqual({ isKnown: false });
    manager.watchLocation({ onLocation: (location: LatLng) => replayed.push(location), onError: () => {} });
    expect(replayed).toEqual([]);
  });

  it("권한 조회가 실패하면 watch 는 '거부'가 아니라 '확인 실패'를 알린다", async () => {
    jest.mocked(Location.getForegroundPermissionsAsync).mockRejectedValue(new Error("query failed"));
    const errors: Error[] = [];
    const manager: LocationManagerModule = loadManager();

    manager.watchLocation({ onLocation: () => {}, onError: (error: Error) => errors.push(error) });
    await settlePromises();

    expect(errors.map((error: Error): string => error.message)).toEqual([
      LocationResultMessages.PERMISSION_CHECK_FAILED,
    ]);
    await expect(manager.hasLocationPermission()).resolves.toBe(false);
  });
});
