import type { EffectCallback } from "react";
import { act, create } from "react-test-renderer";
import { useUserLocation } from "../../../src/common/hooks/useUserLocation";
import { UserLocationStatus } from "../../../src/common/enums/location";
import { LocationResultMessages } from "../../../src/common/enums/messages";
import type { LocationHandler } from "../../../src/common/types/location";
import type { LatLng, UserLocation } from "../../../src/common/types/types";

const HERE: LatLng = { lat: 37.4981, lng: 127.0276 };

let mockWatchHandler: LocationHandler | undefined;

jest.mock("../../../src/common/lib/locationCache", () => ({
  getLastLocation: (): { isKnown: false } => ({ isKnown: false }),
}));
jest.mock("../../../src/common/lib/locationWatch", () => ({
  watchLocation: (handler: LocationHandler): (() => void) => {
    mockWatchHandler = handler;
    return (): void => {};
  },
}));
jest.mock("@react-navigation/native", () => ({
  useFocusEffect: (effect: EffectCallback) => {
    const react: typeof import("react") = jest.requireActual<typeof import("react")>("react");
    react.useEffect(effect, [effect]);
  },
}));

let latest: UserLocation = { status: UserLocationStatus.WAITING };

function Host(): null {
  latest = useUserLocation();
  return null;
}

function watchUserLocation(): LocationHandler {
  act(() => {
    create(<Host />);
  });
  if (!mockWatchHandler) {
    throw new Error("위치 구독이 시작되지 않았다");
  }
  return mockWatchHandler;
}

beforeEach(() => {
  mockWatchHandler = undefined;
});

describe("화면이 쓰는 현재 위치", () => {
  it("위치를 잡은 뒤에 추적이 실패해도 마지막 위치를 버리지 않고 실패 안내 문구를 함께 준다", () => {
    const handler: LocationHandler = watchUserLocation();
    act(() => handler.onLocation(HERE, { rangeMeters: 10, speed: 0 }));

    act(() => handler.onError(new Error("gps off")));

    expect(latest).toEqual({
      status: UserLocationStatus.LOCATED,
      position: HERE,
      isMoving: false,
      failureMessage: LocationResultMessages.ORIGIN_RETRY_LATER,
    });
  });

  it("위치를 한 번도 못 잡고 추적이 실패하면 실패 상태가 된다", () => {
    const handler: LocationHandler = watchUserLocation();

    act(() => handler.onError(new Error("gps off")));

    expect(latest).toEqual({
      status: UserLocationStatus.FAILED, failureMessage: LocationResultMessages.ORIGIN_RETRY_LATER
    });
  });

  it("실패한 뒤 위치를 다시 잡으면 실패 안내 문구를 지운다", () => {
    const handler: LocationHandler = watchUserLocation();
    act(() => handler.onError(new Error("gps off")));

    act(() => handler.onLocation(HERE, { rangeMeters: 10, speed: 0 }));

    expect(latest).toEqual({ status: UserLocationStatus.LOCATED, position: HERE, isMoving: false, failureMessage: "" });
  });
});
