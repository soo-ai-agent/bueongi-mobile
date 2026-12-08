import { AppState, Linking, type AppStateEvent, type AppStateStatus } from "react-native";
import { act, create } from "react-test-renderer";
import { LocationPermissionStatus } from "../../../src/onboarding/enums/locationPermission";
import {
  useLocationPermission,
  type LocationPermission,
} from "../../../src/onboarding/hooks/useLocationPermission";

interface PermissionAnswer {
  granted: boolean;
  canAskAgain: boolean;
}

const CAN_ASK: PermissionAnswer = { granted: false, canAskAgain: true };
const BLOCKED: PermissionAnswer = { granted: false, canAskAgain: false };
const GRANTED: PermissionAnswer = { granted: true, canAskAgain: true };

let mockPermissionCheck: Promise<PermissionAnswer> = Promise.resolve(CAN_ASK);
let mockPermissionRequest: Promise<PermissionAnswer> = Promise.resolve(CAN_ASK);
const mockRequest: jest.Mock<void, []> = jest.fn();

jest.mock("expo-location", () => ({
  getForegroundPermissionsAsync: () => mockPermissionCheck,
  requestForegroundPermissionsAsync: () => {
    mockRequest();
    return mockPermissionRequest;
  },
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
  mockPermissionCheck = Promise.resolve(CAN_ASK);
  mockPermissionRequest = Promise.resolve(CAN_ASK);
  mockRequest.mockClear();
  onDone.mockClear();
  jest.spyOn(Linking, "openSettings").mockResolvedValue(undefined);
  jest.spyOn(AppState, "addEventListener").mockImplementation((
    _type: AppStateEvent, listener: (state: AppStateStatus) => void,
  ) => {
    changeAppState = listener;
    return { remove: () => undefined };
  });
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe("위치 권한 화면", () => {
  it("권한을 물은 뒤 다시 물을 수 있으면 허용하지 않아도 다음 화면으로 넘어간다", async () => {
    await renderScreen();
    expect(permission.status).toBe(LocationPermissionStatus.CAN_ASK);

    await act(async () => {
      await permission.pressButton();
    });

    expect(mockRequest).toHaveBeenCalled();
    expect(onDone).toHaveBeenCalled();
  });

  it("권한 요청이 실패해도 다음 화면으로 넘어간다", async () => {
    await renderScreen();
    mockPermissionRequest = Promise.reject(new Error("request failed"));

    await act(async () => {
      await permission.pressButton();
    });

    expect(onDone).toHaveBeenCalledTimes(1);
  });

  it("더 물을 수 없으면 설정 열기로 안내한다", async () => {
    mockPermissionCheck = Promise.resolve(BLOCKED);
    await renderScreen();
    expect(permission.status).toBe(LocationPermissionStatus.NEEDS_SETTINGS);

    await act(async () => {
      await permission.pressButton();
    });

    expect(Linking.openSettings).toHaveBeenCalled();
    expect(onDone).not.toHaveBeenCalled();
  });

  it("다시 물을 수 있는지 확인이 끝나기 전에는 확인 중 상태다", async () => {
    mockPermissionCheck = new Promise<PermissionAnswer>(() => undefined);
    await renderScreen();

    expect(permission.status).toBe(LocationPermissionStatus.CHECKING);
  });

  it("다시 물을 수 있는지 확인하지 못하면 권한을 물을 수 있게 둔다", async () => {
    mockPermissionCheck = Promise.reject(new Error("check failed"));
    await renderScreen();

    expect(permission.status).toBe(LocationPermissionStatus.CAN_ASK);
  });

  it("설정에서 권한을 허용하고 돌아오면 다음 화면으로 넘어간다", async () => {
    mockPermissionCheck = Promise.resolve(BLOCKED);
    await renderScreen();
    mockPermissionCheck = Promise.resolve(GRANTED);

    await act(async () => {
      changeAppState("active");
    });

    expect(onDone).toHaveBeenCalledTimes(1);
  });

  it("설정에서 권한을 허용하지 않고 돌아오면 화면에 머문다", async () => {
    mockPermissionCheck = Promise.resolve(BLOCKED);
    await renderScreen();

    await act(async () => {
      changeAppState("active");
    });

    expect(onDone).not.toHaveBeenCalled();
  });

  it("권한을 물었는데 더 물을 수 없게 되면 화면에 머물러 설정 열기로 안내한다", async () => {
    await renderScreen();
    mockPermissionRequest = Promise.resolve(BLOCKED);

    await act(async () => {
      await permission.pressButton();
    });

    expect(permission.status).toBe(LocationPermissionStatus.NEEDS_SETTINGS);
    expect(onDone).not.toHaveBeenCalled();
  });

  it("허용 버튼을 연달아 눌러도 권한은 한 번만 묻는다", async () => {
    await renderScreen();

    await act(async () => {
      await Promise.all([permission.pressButton(), permission.pressButton()]);
    });

    expect(mockRequest).toHaveBeenCalledTimes(1);
  });

  it("이미 허용돼 있으면 바로 다음 화면으로 넘어간다", async () => {
    mockPermissionCheck = Promise.resolve(GRANTED);
    await renderScreen();

    expect(onDone).toHaveBeenCalledTimes(1);
  });
});
