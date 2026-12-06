import type { ReactNode } from "react";
import { act, create, type ReactTestInstance, type ReactTestRenderer } from "react-test-renderer";
import { AppInfoStatus, AppUpdateRequirement } from "../../src/splash/enums/appInfo";
import { StartupMessages } from "../../src/splash/enums/startup";
import type { AppInfoResult } from "../../src/splash/types/appInfo";
import { notify } from "../../src/common/lib/notify";
import type { LatLng } from "../../src/common/types/types";
import App from "../../App";

let mockResult: AppInfoResult = { status: AppInfoStatus.FAILED };
const SEOUL: LatLng = { lat: 37.5665, lng: 126.978 };
const TOKYO: LatLng = { lat: 35.6762, lng: 139.6503 };
let mockLocation: Promise<{ lat: number; lng: number }> = Promise.resolve(SEOUL);
let mockHasLocationPermission: boolean = true;
let mockOnboardingRead: Promise<boolean> = Promise.resolve(true);
let mockRouterProps: { shouldAskLocation: boolean } | undefined;
let mockCompleteOnboarding: (() => void) | undefined;

jest.mock("../../src/splash/services/appInfo", () => ({
  ...jest.requireActual("../../src/splash/services/appInfo"),
  getAppInfo: () => Promise.resolve(mockResult),
}));
jest.mock("../../src/splash/services/versionLine", () => ({
  getVersionLine: () => "앱 v1.0.0",
}));
jest.mock("../../src/common/lib/userLocationManager", () => ({
  getFreshLocation: () => mockLocation,
  hasLocationPermission: () => Promise.resolve(mockHasLocationPermission),
  warmUpLocation: () => undefined,
}));
jest.mock("../../src/common/lib/ads/admob", () => ({
  initializeAds: () => undefined,
}));
jest.mock("../../src/onboarding/api/onboardingStorage", () => ({
  hasSeenOnboarding: () => mockOnboardingRead,
}));
jest.mock("../../src/app/Providers", () => ({
  Providers: ({ children }: { children: ReactNode }) => children,
}));
jest.mock("../../src/app/Router", () => ({
  Router: (props: { shouldAskLocation: boolean }) => {
    mockRouterProps = props;
    return null;
  },
}));
jest.mock("../../src/onboarding/screens/OnboardingScreen", () => ({
  OnboardingScreen: (props: { onComplete: () => void }) => {
    mockCompleteOnboarding = props.onComplete;
    return null;
  },
}));
jest.mock("expo-splash-screen", () => ({
  preventAutoHideAsync: () => Promise.resolve(),
  hideAsync: () => Promise.resolve(),
}));
jest.mock("expo-font", () => ({
  useFonts: () => [true, null],
}));
jest.mock("@expo-google-fonts/jua", () => ({}));
jest.mock("@expo-google-fonts/gowun-dodum", () => ({}));

async function skipSplashMinimumDelay(): Promise<void> {
  await act(async () => {
    jest.runOnlyPendingTimers();
  });
}

async function bootApp(): Promise<ReactTestRenderer> {
  let renderer: ReactTestRenderer | undefined;
  await act(async () => {
    renderer = create(<App />);
  });
  await skipSplashMinimumDelay();
  if (!renderer) {
    throw new Error("앱이 그려지지 않았다");
  }
  return renderer;
}

function findRetryButton(renderer: ReactTestRenderer): ReactTestInstance {
  return renderer.root.findByProps({ accessibilityLabel: StartupMessages.RETRY });
}

beforeEach(() => {
  jest.useFakeTimers();
  mockOnboardingRead = Promise.resolve(true);
  mockLocation = Promise.resolve(SEOUL);
  mockHasLocationPermission = true;
  mockRouterProps = undefined;
  mockCompleteOnboarding = undefined;
});

afterEach(() => {
  jest.useRealTimers();
});

describe("앱 진입 관문", () => {
  it("서버 정보를 받으면 첫 화면으로 들어간다", async () => {
    mockResult = {
      status: AppInfoStatus.SUCCESS,
      serverVersion: "1.2.3",
      updateRequirement: AppUpdateRequirement.NONE,
      ipCountryCode: "KR",
    };

    await bootApp();

    expect(mockRouterProps).toBeDefined();
  });

  it("서버 응답을 기다리는 동안에는 들어가지 않는다", async () => {
    mockResult = { status: AppInfoStatus.LOADING };

    await bootApp();

    expect(mockRouterProps).toBeUndefined();
  });

  it("서버에 못 닿으면 들어가지 않고 접속 불량으로 남는다", async () => {
    mockResult = { status: AppInfoStatus.FAILED };

    const renderer: ReactTestRenderer = await bootApp();

    expect(mockRouterProps).toBeUndefined();
    expect(findRetryButton(renderer)).toBeDefined();
  });

  it("다시 시도해서 연결되면 그때 들어간다", async () => {
    mockResult = { status: AppInfoStatus.FAILED };
    const renderer: ReactTestRenderer = await bootApp();

    if (mockRouterProps) {
      throw new Error("재시도 전에 이미 준비 상태가 되었다");
    }
    mockResult = {
      status: AppInfoStatus.SUCCESS,
      serverVersion: "1.2.3",
      updateRequirement: AppUpdateRequirement.NONE,
      ipCountryCode: "KR",
    };
    await act(async () => {
      findRetryButton(renderer).props.onPress();
    });

    expect(mockRouterProps).toBeDefined();
  });

  it("지원이 끝난 버전이면 들어가지 않고 업데이트 알림을 띄운다", async () => {
    mockResult = {
      status: AppInfoStatus.SUCCESS, serverVersion: "1.2.3",
      updateRequirement: AppUpdateRequirement.FORCE, ipCountryCode: "KR",
    };

    const requireNotice: jest.SpiedFunction<typeof notify.require> = jest
      .spyOn(notify, "require")
      .mockReturnValue(new Promise(() => undefined));

    await bootApp();

    expect(mockRouterProps).toBeUndefined();
    expect(requireNotice).toHaveBeenCalledTimes(1);
    requireNotice.mockRestore();
  });

  it("권장 업데이트 안내에 답한 뒤에 들어간다", async () => {
    mockResult = {
      status: AppInfoStatus.SUCCESS, serverVersion: "1.2.3",
      updateRequirement: AppUpdateRequirement.RECOMMEND, ipCountryCode: "KR",
    };
    let answer: (isConfirmed: boolean) => void = () => undefined;
    const confirm: jest.SpiedFunction<typeof notify.confirm> = jest.spyOn(notify, "confirm").mockReturnValue(
      new Promise((resolve) => {
        answer = resolve;
      }),
    );

    await bootApp();
    expect(confirm).toHaveBeenCalledTimes(1);
    expect(mockRouterProps).toBeUndefined();

    await act(async () => {
      answer(false);
    });
    expect(mockRouterProps).toBeDefined();
    confirm.mockRestore();
  });

  it("온보딩 여부를 다 읽기 전에는 들어가지 않는다", async () => {
    mockResult = {
      status: AppInfoStatus.SUCCESS,
      serverVersion: "1.2.3",
      updateRequirement: AppUpdateRequirement.NONE,
      ipCountryCode: "KR",
    };
    let finishRead: (isSeen: boolean) => void = () => undefined;
    mockOnboardingRead = new Promise((resolve) => {
      finishRead = resolve;
    });

    await bootApp();
    expect(mockRouterProps).toBeUndefined();

    await act(async () => {
      finishRead(true);
    });
    expect(mockRouterProps).toBeDefined();
  });

  it("현재 위치가 한국 밖이면 들어가지 않고 다시 시도를 준다", async () => {
    mockResult = {
      status: AppInfoStatus.SUCCESS,
      serverVersion: "1.2.3",
      updateRequirement: AppUpdateRequirement.NONE,
      ipCountryCode: "KR",
    };
    mockLocation = Promise.resolve(TOKYO);

    const renderer: ReactTestRenderer = await bootApp();

    expect(mockRouterProps).toBeUndefined();
    expect(renderer.root.findAllByProps({ children: StartupMessages.OUTSIDE_KOREA_TITLE }).length).toBeGreaterThan(0);
    expect(renderer.root.findAllByProps({ accessibilityLabel: StartupMessages.RETRY }).length).toBeGreaterThan(0);
  });

  it("위치를 확인하지 못하면 막지 않는다", async () => {
    mockResult = {
      status: AppInfoStatus.SUCCESS,
      serverVersion: "1.2.3",
      updateRequirement: AppUpdateRequirement.NONE,
      ipCountryCode: "KR",
    };
    mockLocation = Promise.reject(new Error("측정 실패"));

    await bootApp();

    expect(mockRouterProps).toBeDefined();
  });

  it("온보딩을 안 했으면 온보딩을 마친 뒤에 들어간다", async () => {
    mockResult = {
      status: AppInfoStatus.SUCCESS,
      serverVersion: "1.2.3",
      updateRequirement: AppUpdateRequirement.NONE,
      ipCountryCode: "KR",
    };
    mockOnboardingRead = Promise.resolve(false);

    await bootApp();
    expect(mockRouterProps).toBeUndefined();

    await act(async () => {
      mockCompleteOnboarding?.();
    });
    expect(mockRouterProps).toBeDefined();
  });

  it("위치 권한이 없으면 서버가 본 접속 국가로 막는다", async () => {
    mockResult = {
      status: AppInfoStatus.SUCCESS,
      serverVersion: "1.2.3",
      updateRequirement: AppUpdateRequirement.NONE,
      ipCountryCode: "JP",
    };
    mockHasLocationPermission = false;

    const renderer: ReactTestRenderer = await bootApp();

    expect(mockRouterProps).toBeUndefined();
    expect(renderer.root.findAllByProps({ children: StartupMessages.OUTSIDE_KOREA_TITLE }).length).toBeGreaterThan(0);
  });

  it("위치 권한이 없으면 위치 권한 화면부터 보여 준다", async () => {
    mockResult = {
      status: AppInfoStatus.SUCCESS,
      serverVersion: "1.2.3",
      updateRequirement: AppUpdateRequirement.NONE,
      ipCountryCode: "KR",
    };
    mockHasLocationPermission = false;

    await bootApp();

    expect(mockRouterProps?.shouldAskLocation).toBe(true);
  });

  it("위치 권한이 있으면 위치 권한 화면을 건너뛴다", async () => {
    mockResult = {
      status: AppInfoStatus.SUCCESS,
      serverVersion: "1.2.3",
      updateRequirement: AppUpdateRequirement.NONE,
      ipCountryCode: "KR",
    };

    await bootApp();

    expect(mockRouterProps?.shouldAskLocation).toBe(false);
  });
});
