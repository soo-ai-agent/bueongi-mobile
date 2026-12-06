import type { EffectCallback } from "react";
import { act, create, type ReactTestRenderer } from "react-test-renderer";
import { useLocationFailureNotice } from "../../../src/home/hooks/useLocationFailureNotice";
import { LocationResultMessages } from "../../../src/common/enums/messages";
import { UserLocationStatus } from "../../../src/common/enums/location";
import type { UserLocation } from "../../../src/common/types/types";
import { homeMapOf, locationFailureMessageOf } from "../../../src/home/services/homeMap";

const NO_FIX_TIMEOUT_MS: number = 12_000;
const WAITING: UserLocation = { status: UserLocationStatus.WAITING };
const LOCATED: UserLocation = {
  status: UserLocationStatus.LOCATED, position: { lat: 37.4981, lng: 127.0276 }, isMoving: false, failureMessage: ""
};

const mockLocationError: jest.Mock<void, [string]> = jest.fn();
let mockIsScreenFocused: boolean = true;

jest.mock("../../../src/common/lib/notify", () => ({
  notify: { locationError: (message: string) => mockLocationError(message) },
}));
jest.mock("@react-navigation/native", () => ({
  useFocusEffect: (effect: EffectCallback) => {
    const react: typeof import("react") = jest.requireActual<typeof import("react")>("react");
    const isFocused: boolean = mockIsScreenFocused;
    react.useEffect(() => (isFocused ? effect() : undefined), [effect, isFocused]);
  },
}));

interface HostProps {
  userLocation: UserLocation;
}

function Host({ userLocation }: HostProps): null {
  useLocationFailureNotice(homeMapOf(userLocation).isLocated, locationFailureMessageOf(userLocation));
  return null;
}

function renderHome(userLocation: UserLocation): ReactTestRenderer {
  let tree: ReactTestRenderer | undefined;
  act(() => {
    tree = create(<Host userLocation={userLocation} />);
  });
  if (!tree) {
    throw new Error("렌더 실패");
  }
  return tree;
}

function leaveHome(tree: ReactTestRenderer): void {
  mockIsScreenFocused = false;
  act(() => {
    tree.update(<Host userLocation={WAITING} />);
  });
}

function waitForNoFixTimeout(): void {
  act(() => {
    jest.advanceTimersByTime(NO_FIX_TIMEOUT_MS);
  });
}

beforeEach(() => {
  jest.useFakeTimers();
  mockIsScreenFocused = true;
  mockLocationError.mockClear();
});

afterEach(() => {
  jest.useRealTimers();
});

describe("홈에서 위치를 못 잡을 때의 안내 (앱 실행 중 한 번만 알리므로 알림이 뜨는 경우를 마지막에 둔다)", () => {
  it("홈을 떠난 뒤에는 알리지 않는다 — 다른 화면 위에 위치 실패 알림이 뜨면 안 된다", () => {
    const tree: ReactTestRenderer = renderHome(WAITING);

    leaveHome(tree);
    waitForNoFixTimeout();

    expect(mockLocationError).not.toHaveBeenCalled();
  });

  it("위치를 잡았으면 알리지 않는다", () => {
    renderHome(LOCATED);

    waitForNoFixTimeout();

    expect(mockLocationError).not.toHaveBeenCalled();
  });

  it("홈에 머무는 동안 12초가 지나도록 위치를 못 잡으면 알린다", () => {
    renderHome(WAITING);

    waitForNoFixTimeout();

    expect(mockLocationError).toHaveBeenCalledWith(LocationResultMessages.TRACKING_FAILED);
  });
});
