import type { ReactNode } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { QueryClient, QueryClientProvider as MockQueryClientProvider, notifyManager } from "@tanstack/react-query";
import { act, create, type ReactTestInstance, type ReactTestRenderer } from "react-test-renderer";
import { AppInfoStatus, AppUpdateNeed } from "../../src/splash/enums/appInfo";
import { StartupMessages } from "../../src/splash/enums/startup";
import type { AppInfoResult } from "../../src/splash/types/appInfo";
import { notify } from "../../src/common/lib/notify";
import type { LatLng } from "../../src/common/types/types";
import type { EntryFlowStart } from "../../src/onboarding/hooks/useEntryFlow";
import App from "../../App";

let mockResult: AppInfoResult = { status: AppInfoStatus.FAILED };
const SEOUL: LatLng = { lat: 37.5665, lng: 126.978 };
const TOKYO: LatLng = { lat: 35.6762, lng: 139.6503 };
let mockLocation: Promise<{ lat: number; lng: number }> = Promise.resolve(SEOUL);
let mockHasLocationPermission: boolean = true;
let mockOnboardingRead: Promise<boolean> = Promise.resolve(true);
let mockHasAgreedConsent: boolean = true;
let mockNeedsAdTracking: boolean = false;
let mockEntryStart: EntryFlowStart | undefined;
let mockCompleteOnboarding: (() => void) | undefined;
let mockQueryClient: QueryClient = new QueryClient();
notifyManager.setScheduler(queueMicrotask);

jest.mock("../../src/splash/services/appInfo", () => ({
  ...jest.requireActual("../../src/splash/services/appInfo"),
  getAppInfo: () => Promise.resolve(mockResult),
}));
jest.mock("../../src/common/lib/locationMeasure", () => ({
  getFreshLocation: () => mockLocation,
  loadFirstLocationIfAllowed: () => undefined,
}));
jest.mock("../../src/common/lib/location", () => ({
  hasLocationPermission: () => Promise.resolve(mockHasLocationPermission),
}));
jest.mock("../../src/common/lib/ads/admob", () => ({
  startAds: () => undefined,
}));
jest.mock("../../src/onboarding/api/onboardingStorage", () => ({
  hasSeenOnboarding: () => mockOnboardingRead,
}));
jest.mock("../../src/app/Providers", () => ({
  Providers: ({ children }: { children: ReactNode }) => (
    <MockQueryClientProvider client={mockQueryClient}>{children}</MockQueryClientProvider>
  ),
}));
jest.mock("../../src/app/Router", () => ({
  Router: () => null,
}));
jest.mock("../../src/onboarding/screens/EntryStack", () => ({
  EntryStack: ({ shouldAskLocation, needsConsent, needsAdTracking }: EntryFlowStart) => {
    mockEntryStart = { shouldAskLocation, needsConsent, needsAdTracking };
    return null;
  },
}));
jest.mock("../../src/onboarding/screens/OnboardingScreen", () => ({
  OnboardingScreen: (props: { onEnd: () => void }) => {
    mockCompleteOnboarding = props.onEnd;
    return null;
  },
}));
jest.mock("expo-splash-screen", () => ({
  preventAutoHideAsync: () => Promise.resolve(),
  hideAsync: () => Promise.resolve(),
}));
jest.mock("../../src/onboarding/api/consentStorage", () => ({
  hasAgreedConsent: () => Promise.resolve(mockHasAgreedConsent),
}));
jest.mock("../../src/onboarding/services/adTracking", () => ({
  needsAdTrackingNotice: () => Promise.resolve(mockNeedsAdTracking),
  checkPersonalAds: () => Promise.resolve(),
}));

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
  mockQueryClient = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: 0 } } });
  mockOnboardingRead = Promise.resolve(true);
  mockLocation = Promise.resolve(SEOUL);
  mockHasLocationPermission = true;
  mockHasAgreedConsent = true;
  mockNeedsAdTracking = false;
  mockEntryStart = undefined;
  mockCompleteOnboarding = undefined;
});

afterEach(() => {
  jest.useRealTimers();
});

describe("앱 진입 관문", () => {
  it("서버 정보를 받으면 첫 화면으로 들어간다", async () => {
    mockResult = {
      status: AppInfoStatus.SUCCESS,
      updateNeed: AppUpdateNeed.NONE,
      ipCountryCode: "KR",
    };

    await bootApp();

    expect(mockEntryStart).toBeDefined();
  });

  it("켜면 예전 버전이 남긴 최근 목적지 기록만 지운다", async () => {
    await AsyncStorage.setItem("bueongi-recent-destinations-v1", "[]");
    await AsyncStorage.setItem("bueongi-home-address-v1", "{}");

    await bootApp();

    expect(await AsyncStorage.getItem("bueongi-recent-destinations-v1")).toBeNull();
    expect(await AsyncStorage.getItem("bueongi-home-address-v1")).toBe("{}");
  });

  it("서버 응답을 기다리는 동안에는 들어가지 않는다", async () => {
    mockResult = { status: AppInfoStatus.LOADING };

    await bootApp();

    expect(mockEntryStart).toBeUndefined();
  });

  it("서버에 못 닿으면 들어가지 않고 접속 불량으로 남는다", async () => {
    mockResult = { status: AppInfoStatus.FAILED };

    const renderer: ReactTestRenderer = await bootApp();

    expect(mockEntryStart).toBeUndefined();
    expect(findRetryButton(renderer)).toBeDefined();
  });

  it("다시 시도해서 연결되면 그때 들어간다", async () => {
    mockResult = { status: AppInfoStatus.FAILED };
    const renderer: ReactTestRenderer = await bootApp();

    if (mockEntryStart) {
      throw new Error("재시도 전에 이미 준비 상태가 되었다");
    }
    mockResult = {
      status: AppInfoStatus.SUCCESS,
      updateNeed: AppUpdateNeed.NONE,
      ipCountryCode: "KR",
    };
    await act(async () => {
      findRetryButton(renderer).props.onPress();
    });

    expect(mockEntryStart).toBeDefined();
  });

  it("지원이 끝난 버전이면 들어가지 않고 업데이트 알림을 띄운다", async () => {
    mockResult = {
      status: AppInfoStatus.SUCCESS,
      updateNeed: AppUpdateNeed.FORCE, ipCountryCode: "KR",
    };

    const requireNotice: jest.SpiedFunction<typeof notify.require> = jest
      .spyOn(notify, "require")
      .mockReturnValue(new Promise(() => undefined));

    await bootApp();

    expect(mockEntryStart).toBeUndefined();
    expect(requireNotice).toHaveBeenCalledTimes(1);
    requireNotice.mockRestore();
  });

  it("권장 업데이트 안내에 답한 뒤에 들어간다", async () => {
    mockResult = {
      status: AppInfoStatus.SUCCESS,
      updateNeed: AppUpdateNeed.RECOMMEND, ipCountryCode: "KR",
    };
    let answer: (isConfirmed: boolean) => void = () => undefined;
    const confirm: jest.SpiedFunction<typeof notify.confirm> = jest.spyOn(notify, "confirm").mockReturnValue(
      new Promise((resolve: (value: boolean | PromiseLike<boolean>) => void) => {
        answer = resolve;
      }),
    );

    await bootApp();
    expect(confirm).toHaveBeenCalledTimes(1);
    expect(mockEntryStart).toBeUndefined();

    await act(async () => {
      answer(false);
    });
    expect(mockEntryStart).toBeDefined();
    confirm.mockRestore();
  });

  it("온보딩 여부를 다 읽기 전에는 들어가지 않는다", async () => {
    mockResult = {
      status: AppInfoStatus.SUCCESS,
      updateNeed: AppUpdateNeed.NONE,
      ipCountryCode: "KR",
    };
    let finishRead: (isSeen: boolean) => void = () => undefined;
    mockOnboardingRead = new Promise((resolve: (value: boolean | PromiseLike<boolean>) => void) => {
      finishRead = resolve;
    });

    await bootApp();
    expect(mockEntryStart).toBeUndefined();

    await act(async () => {
      finishRead(true);
    });
    expect(mockEntryStart).toBeDefined();
  });

  it("현재 위치가 한국 밖이면 들어가지 않고 다시 시도를 준다", async () => {
    mockResult = {
      status: AppInfoStatus.SUCCESS,
      updateNeed: AppUpdateNeed.NONE,
      ipCountryCode: "KR",
    };
    mockLocation = Promise.resolve(TOKYO);

    const renderer: ReactTestRenderer = await bootApp();

    expect(mockEntryStart).toBeUndefined();
    expect(renderer.root.findAllByProps({ children: StartupMessages.OUTSIDE_KOREA_TITLE }).length).toBeGreaterThan(0);
    expect(renderer.root.findAllByProps({ accessibilityLabel: StartupMessages.RETRY }).length).toBeGreaterThan(0);
  });

  it("위치를 확인하지 못하면 막지 않는다", async () => {
    mockResult = {
      status: AppInfoStatus.SUCCESS,
      updateNeed: AppUpdateNeed.NONE,
      ipCountryCode: "KR",
    };
    mockLocation = Promise.reject(new Error("측정 실패"));

    await bootApp();

    expect(mockEntryStart).toBeDefined();
  });

  it("온보딩을 안 했으면 온보딩을 마친 뒤에 들어간다", async () => {
    mockResult = {
      status: AppInfoStatus.SUCCESS,
      updateNeed: AppUpdateNeed.NONE,
      ipCountryCode: "KR",
    };
    mockOnboardingRead = Promise.resolve(false);

    await bootApp();
    expect(mockEntryStart).toBeUndefined();

    await act(async () => {
      mockCompleteOnboarding?.();
    });
    expect(mockEntryStart).toBeDefined();
  });

  it("위치 권한이 없으면 서버가 본 접속 국가로 막는다", async () => {
    mockResult = {
      status: AppInfoStatus.SUCCESS,
      updateNeed: AppUpdateNeed.NONE,
      ipCountryCode: "JP",
    };
    mockHasLocationPermission = false;

    const renderer: ReactTestRenderer = await bootApp();

    expect(mockEntryStart).toBeUndefined();
    expect(renderer.root.findAllByProps({ children: StartupMessages.OUTSIDE_KOREA_TITLE }).length).toBeGreaterThan(0);
  });

  it("위치 권한이 없으면 위치 권한 화면부터 보여 준다", async () => {
    mockResult = {
      status: AppInfoStatus.SUCCESS,
      updateNeed: AppUpdateNeed.NONE,
      ipCountryCode: "KR",
    };
    mockHasLocationPermission = false;

    await bootApp();

    expect(mockEntryStart?.shouldAskLocation).toBe(true);
  });

  it("위치 권한이 있으면 위치 권한 화면을 건너뛴다", async () => {
    mockResult = {
      status: AppInfoStatus.SUCCESS,
      updateNeed: AppUpdateNeed.NONE,
      ipCountryCode: "KR",
    };

    await bootApp();

    expect(mockEntryStart?.shouldAskLocation).toBe(false);
  });

  it("동의했고 추적 안내가 필요 없으면 동의와 광고 추적 안내를 건너뛴다", async () => {
    mockResult = {
      status: AppInfoStatus.SUCCESS,
      updateNeed: AppUpdateNeed.NONE,
      ipCountryCode: "KR",
    };

    await bootApp();

    expect(mockEntryStart).toMatchObject({ needsConsent: false, needsAdTracking: false });
  });

  it("동의한 적이 없으면 동의 화면이, 추적을 아직 묻지 않았으면 광고 추적 안내가 필요하다", async () => {
    mockResult = {
      status: AppInfoStatus.SUCCESS,
      updateNeed: AppUpdateNeed.NONE,
      ipCountryCode: "KR",
    };
    mockHasAgreedConsent = false;
    mockNeedsAdTracking = true;

    await bootApp();

    expect(mockEntryStart).toMatchObject({ needsConsent: true, needsAdTracking: true });
  });
});
