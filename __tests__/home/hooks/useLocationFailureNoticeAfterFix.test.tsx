import type { EffectCallback } from "react";
import { act, create } from "react-test-renderer";
import { useLocationFailureNotice } from "../../../src/home/hooks/useLocationFailureNotice";
import { UserLocationStatus } from "../../../src/common/enums/location";
import type { UserLocation } from "../../../src/common/types/types";
import { locationFailureMessageOf } from "../../../src/home/services/homeMap";

const LOCATED_THEN_FAILED: UserLocation = {
  status: UserLocationStatus.LOCATED,
  position: { lat: 37.4981, lng: 127.0276 },
  isMoving: false,
  failureMessage: "위치를 확인하지 못했어요",
};

const mockLocationError: jest.Mock<void, [string]> = jest.fn();

jest.mock("../../../src/common/lib/notify", () => ({
  notify: { locationError: (message: string) => mockLocationError(message) },
}));
jest.mock("@react-navigation/native", () => ({
  useFocusEffect: (effect: EffectCallback) => {
    const react: typeof import("react") = jest.requireActual<typeof import("react")>("react");
    react.useEffect(effect, [effect]);
  },
}));

function Host(): null {
  useLocationFailureNotice(true, locationFailureMessageOf(LOCATED_THEN_FAILED));
  return null;
}

describe("홈에서 위치를 잡은 뒤 추적이 실패했을 때의 안내", () => {
  it("마지막 위치가 남아 있어도 실패를 알린다", () => {
    act(() => {
      create(<Host />);
    });

    expect(mockLocationError).toHaveBeenCalledWith("위치를 확인하지 못했어요");
  });
});
