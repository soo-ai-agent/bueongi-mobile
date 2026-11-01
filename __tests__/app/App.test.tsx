import type { ReactNode } from "react";
import { act, create } from "react-test-renderer";
import { AppInfoStatus, AppUpdateRequirement } from "../../src/splash/enums/appInfo";
import type { AppInfoResult } from "../../src/splash/types/appInfo";
import App from "../../App";

// jest.mock 팩토리는 mock 접두 변수만 참조할 수 있다 — 케이스마다 결과를 갈아 끼우려 여기 둔다.
let mockResult: AppInfoResult = { status: AppInfoStatus.FAILED };
let mockRouterProps: { isOnboarded: boolean } | undefined;
let mockSplashProps: { isUnreachable: boolean; onRetry: () => void } | undefined;
let mockUpdateRequiredProps: { onOpenStore: () => void } | undefined;

jest.mock("../../src/splash/services/appInfo", () => ({
  getAppInfo: () => Promise.resolve(mockResult),
}));
jest.mock("../../src/splash/services/versionLine", () => ({
  getVersionLine: () => "앱 v1.0.0",
}));
jest.mock("../../src/onboarding/api/onboardingStorage", () => ({
  hasSeenOnboarding: () => Promise.resolve(true),
}));
jest.mock("../../src/app/Providers", () => ({
  Providers: ({ children }: { children: ReactNode }) => children,
}));
jest.mock("../../src/app/Router", () => ({
  Router: (props: { isOnboarded: boolean }) => {
    mockRouterProps = props;
    return null;
  },
}));
jest.mock("../../src/splash/components/SplashScreen", () => ({
  SplashScreen: (props: { isUnreachable: boolean; onRetry: () => void }) => {
    mockSplashProps = props;
    return null;
  },
}));
jest.mock("../../src/splash/components/UpdateRequiredScreen", () => ({
  UpdateRequiredScreen: (props: { onOpenStore: () => void }) => {
    mockUpdateRequiredProps = props;
    return null;
  },
}));
jest.mock("../../src/app/lib/prepareApp", () => ({}));
jest.mock("../../src/share/api/backgroundShareLocation", () => ({}));
jest.mock("expo-splash-screen", () => ({
  preventAutoHideAsync: () => Promise.resolve(),
}));

/** 스플래시 최소 노출 시간을 기다리지 않고 흘려보낸다. */
async function bootApp(): Promise<void> {
  await act(async () => {
    create(<App />);
  });
  await act(async () => {
    jest.runOnlyPendingTimers();
  });
}

beforeEach(() => {
  jest.useFakeTimers();
  mockRouterProps = undefined;
  mockSplashProps = undefined;
  mockUpdateRequiredProps = undefined;
});

afterEach(() => {
  jest.useRealTimers();
});

describe("앱 진입 관문", () => {
  it("서버 정보를 받으면 첫 화면으로 들어간다", async () => {
    mockResult = { status: AppInfoStatus.SUCCESS, serverVersion: "1.2.3", updateRequirement: AppUpdateRequirement.NONE };

    await bootApp();

    if (!mockRouterProps) {
      throw new Error("Router 가 그려지지 않았다");
    }
    expect(mockRouterProps.isOnboarded).toBe(true);
  });

  it("서버에 못 닿으면 들어가지 않고 접속 불량으로 남는다", async () => {
    mockResult = { status: AppInfoStatus.FAILED };

    await bootApp();

    expect(mockRouterProps).toBeUndefined();
    if (!mockSplashProps) {
      throw new Error("스플래시가 그려지지 않았다");
    }
    expect(mockSplashProps.isUnreachable).toBe(true);
  });

  it("다시 시도해서 연결되면 그때 들어간다", async () => {
    mockResult = { status: AppInfoStatus.FAILED };
    await bootApp();

    if (mockRouterProps) {
      throw new Error("재시도 전에 이미 준비 상태가 되었다");
    }
    if (!mockSplashProps) {
      throw new Error("스플래시가 그려지지 않았다");
    }
    mockResult = { status: AppInfoStatus.SUCCESS, serverVersion: "1.2.3", updateRequirement: AppUpdateRequirement.NONE };
    const onRetry: () => void = mockSplashProps.onRetry;
    await act(async () => {
      onRetry();
    });

    expect(mockRouterProps).toBeDefined();
  });

  it("지원이 끝난 버전이면 첫 화면 대신 업데이트 화면을 막아 세운다", async () => {
    mockResult = {
      status: AppInfoStatus.SUCCESS, serverVersion: "1.2.3",
      updateRequirement: AppUpdateRequirement.FORCE
    };

    await bootApp();

    expect(mockRouterProps).toBeUndefined();
    expect(mockUpdateRequiredProps).toBeDefined();
  });
});
