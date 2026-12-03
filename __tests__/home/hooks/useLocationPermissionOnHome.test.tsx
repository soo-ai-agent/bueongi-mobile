import { Linking } from "react-native";
import { act, create } from "react-test-renderer";
import { useLocationPermissionOnHome } from "../../../src/home/hooks/useLocationPermissionOnHome";

let mockCurrent = { granted: false, canAskAgain: true };
let mockAskedGranted = false;
let mockIsSettingsConfirmed = true;
const mockRequest = jest.fn();
const mockConfirm = jest.fn();

jest.mock("expo-location", () => ({
  getForegroundPermissionsAsync: () => Promise.resolve(mockCurrent),
  requestForegroundPermissionsAsync: () => {
    mockRequest();
    return Promise.resolve({ granted: mockAskedGranted });
  },
}));
jest.mock("../../../src/common/lib/notify", () => ({
  notify: {
    confirm: () => {
      mockConfirm();
      return Promise.resolve(mockIsSettingsConfirmed);
    },
  },
}));
jest.mock("../../../src/common/lib/userLocationManager", () => ({
  hasLocationPermission: () => Promise.resolve(mockCurrent.granted),
}));

let isGranted = false;

function Host() {
  isGranted = useLocationPermissionOnHome();
  return null;
}

async function renderHome(): Promise<void> {
  await act(async () => {
    create(<Host />);
  });
}

beforeEach(() => {
  mockCurrent = { granted: false, canAskAgain: true };
  mockAskedGranted = false;
  mockIsSettingsConfirmed = true;
  mockRequest.mockClear();
  mockConfirm.mockClear();
  jest.spyOn(Linking, "openSettings").mockResolvedValue(undefined);
});

describe("홈 화면 위치 권한", () => {
  it("이미 허용했으면 묻지 않는다", async () => {
    mockCurrent = { granted: true, canAskAgain: true };

    await renderHome();

    expect(isGranted).toBe(true);
    expect(mockRequest).not.toHaveBeenCalled();
    expect(mockConfirm).not.toHaveBeenCalled();
  });

  it("다시 물을 수 있으면 권한 창을 띄운다", async () => {
    mockAskedGranted = true;

    await renderHome();

    expect(mockRequest).toHaveBeenCalled();
    expect(isGranted).toBe(true);
  });

  it("다시 물을 수 없으면 설정으로 안내한다", async () => {
    mockCurrent = { granted: false, canAskAgain: false };

    await renderHome();

    expect(mockRequest).not.toHaveBeenCalled();
    expect(mockConfirm).toHaveBeenCalled();
    expect(Linking.openSettings).toHaveBeenCalled();
    expect(isGranted).toBe(false);
  });
});
