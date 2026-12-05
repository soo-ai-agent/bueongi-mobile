import { AppState, Linking, type AppStateStatus } from "react-native";
import { act, create } from "react-test-renderer";
import { LocationPermissionStatus } from "../../../src/onboarding/enums/locationPermission";
import {
  useLocationPermission,
  type LocationPermission,
} from "../../../src/onboarding/hooks/useLocationPermission";

let mockPermissionCheck: Promise<{ canAskAgain: boolean }> = Promise.resolve({ canAskAgain: true });
let mockPermissionRequest: Promise<{ granted: boolean }> = Promise.resolve({ granted: false });
let mockHasLocationPermission: boolean = false;
const mockRequest: jest.Mock<void, []> = jest.fn();

jest.mock("expo-location", () => ({
  getForegroundPermissionsAsync: () => mockPermissionCheck,
  requestForegroundPermissionsAsync: () => {
    mockRequest();
    return mockPermissionRequest;
  },
}));
jest.mock("../../../src/common/lib/userLocationManager", () => ({
  hasLocationPermission: () => Promise.resolve(mockHasLocationPermission),
}));

let permission: LocationPermission;
let changeAppState: (state: AppStateStatus) => void = () => undefined;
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
  mockPermissionCheck = Promise.resolve({ canAskAgain: true });
  mockPermissionRequest = Promise.resolve({ granted: false });
  mockHasLocationPermission = false;
  mockRequest.mockClear();
  onDone.mockClear();
  jest.spyOn(Linking, "openSettings").mockResolvedValue(undefined);
  jest.spyOn(AppState, "addEventListener").mockImplementation((_type, listener) => {
    changeAppState = listener;
    return { remove: () => undefined };
  });
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe("위치 권한 화면", () => {
  it("권한을 물은 뒤에는 허용 여부와 상관없이 다음 화면으로 넘어간다", async () => {
    await renderScreen();
    expect(permission.status).toBe(LocationPermissionStatus.CAN_ASK);

    await act(async () => {
      await permission.requestPermission();
    });

    expect(mockRequest).toHaveBeenCalled();
    expect(onDone).toHaveBeenCalled();
  });

  it("권한 요청이 실패해도 다음 화면으로 넘어간다", async () => {
    await renderScreen();
    mockPermissionRequest = Promise.reject(new Error("request failed"));

    await act(async () => {
      await permission.requestPermission();
    });

    expect(onDone).toHaveBeenCalledTimes(1);
  });

  it("더 물을 수 없으면 설정 열기로 안내한다", async () => {
    mockPermissionCheck = Promise.resolve({ canAskAgain: false });
    await renderScreen();
    expect(permission.status).toBe(LocationPermissionStatus.NEEDS_SETTINGS);

    act(() => {
      permission.openSettings();
    });

    expect(Linking.openSettings).toHaveBeenCalled();
    expect(onDone).not.toHaveBeenCalled();
  });

  it("다시 물을 수 있는지 확인이 끝나기 전에는 확인 중 상태다", async () => {
    mockPermissionCheck = new Promise<{ canAskAgain: boolean }>(() => undefined);
    await renderScreen();

    expect(permission.status).toBe(LocationPermissionStatus.CHECKING);
  });

  it("다시 물을 수 있는지 확인하지 못하면 권한을 물을 수 있게 둔다", async () => {
    mockPermissionCheck = Promise.reject(new Error("check failed"));
    await renderScreen();

    expect(permission.status).toBe(LocationPermissionStatus.CAN_ASK);
  });

  it("설정에서 권한을 허용하고 돌아오면 다음 화면으로 넘어간다", async () => {
    mockPermissionCheck = Promise.resolve({ canAskAgain: false });
    await renderScreen();
    mockHasLocationPermission = true;

    await act(async () => {
      changeAppState("active");
    });

    expect(onDone).toHaveBeenCalledTimes(1);
  });

  it("설정에서 권한을 허용하지 않고 돌아오면 화면에 머문다", async () => {
    mockPermissionCheck = Promise.resolve({ canAskAgain: false });
    await renderScreen();

    await act(async () => {
      changeAppState("active");
    });

    expect(onDone).not.toHaveBeenCalled();
  });
});
