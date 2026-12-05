import { Linking } from "react-native";
import { act, create } from "react-test-renderer";
import {
  useLocationPermission,
  type LocationPermission,
} from "../../../src/onboarding/hooks/useLocationPermission";

let mockCanAskAgain: boolean = true;
const mockRequest: jest.Mock<void, []> = jest.fn();

jest.mock("expo-location", () => ({
  getForegroundPermissionsAsync: () => Promise.resolve({ canAskAgain: mockCanAskAgain }),
  requestForegroundPermissionsAsync: () => {
    mockRequest();
    return Promise.resolve({ granted: false });
  },
}));
jest.mock("../../../src/common/lib/userLocationManager", () => ({
  hasLocationPermission: () => Promise.resolve(false),
}));

let permission: LocationPermission;
const onDone: jest.Mock<void, []> = jest.fn();

function Host(): null {
  permission = useLocationPermission(onDone);
  return null;
}

async function renderScreen(): Promise<void> {
  await act(async () => {
    create(<Host />);
  });
}

beforeEach(() => {
  mockCanAskAgain = true;
  mockRequest.mockClear();
  onDone.mockClear();
  jest.spyOn(Linking, "openSettings").mockResolvedValue(undefined);
});

describe("위치 권한 화면", () => {
  it("권한을 물은 뒤에는 허용 여부와 상관없이 다음 화면으로 넘어간다", async () => {
    await renderScreen();
    expect(permission.canAskAgain).toBe(true);

    await act(async () => {
      await permission.requestPermission();
    });

    expect(mockRequest).toHaveBeenCalled();
    expect(onDone).toHaveBeenCalled();
  });

  it("더 물을 수 없으면 설정 열기로 안내한다", async () => {
    mockCanAskAgain = false;
    await renderScreen();
    expect(permission.canAskAgain).toBe(false);

    act(() => {
      permission.openSettings();
    });

    expect(Linking.openSettings).toHaveBeenCalled();
    expect(onDone).not.toHaveBeenCalled();
  });
});
