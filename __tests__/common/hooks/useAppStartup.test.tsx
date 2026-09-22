import { act, create } from "react-test-renderer";
import { AppInfoOutcome } from "../../../src/common/enums/appInfo";
import type { AppInfoResult } from "../../../src/common/types/appInfo";
import { useAppStartup, type AppStartup } from "../../../src/common/hooks/useAppStartup";

// jest.mock 팩토리는 mock 접두 변수만 참조할 수 있다 — 케이스마다 결과를 갈아 끼우려 여기 둔다.
let mockResult: AppInfoResult = { outcome: AppInfoOutcome.UNREACHABLE };

jest.mock("../../../src/common/services/appInfo", () => ({
  loadAppInfo: () => Promise.resolve(mockResult),
  formatAppInfoLine: () => "앱 v1.0.0",
}));
jest.mock("../../../src/common/lib/storage", () => ({ hasSeenOnboarding: () => Promise.resolve(true) }));
jest.mock("../../../src/common/lib/locationStore", () => ({ warmUpUserLocation: () => {} }));
jest.mock("../../../src/common/lib/ads/admob", () => ({ initializeAds: () => {} }));
jest.mock("../../../src/common/lib/clientId", () => ({ loadClientId: () => Promise.resolve("c1") }));

let startup: AppStartup;

function Host() {
  startup = useAppStartup();
  return null;
}

/** 스플래시 최소 노출 시간(3초)을 기다리지 않고 흘려보낸다. */
async function bootApp(): Promise<void> {
  await act(async () => {
    create(<Host />);
  });
  await act(async () => {
    jest.advanceTimersByTime(3_000);
  });
}

beforeEach(() => {
  jest.useFakeTimers();
});

afterEach(() => {
  jest.useRealTimers();
});

describe("앱 진입 관문", () => {
  it("서버 정보를 받으면 첫 화면으로 들어간다", async () => {
    mockResult = {
      outcome: AppInfoOutcome.LOADED,
      info: {
        serverVersion: "1.2.3", serverBuiltAt: "", serverStatus: "UP", frontendVersion: "",
        placeSource: "", locationStore: ""
      }
    };

    await bootApp();

    expect(startup.initialRoute).toBe("Home");
    expect(startup.serverUnreachable).toBe(false);
  });

  it("서버에 못 닿으면 들어가지 않고 접속 불량으로 남는다", async () => {
    mockResult = { outcome: AppInfoOutcome.UNREACHABLE };

    await bootApp();

    expect(startup.initialRoute).toBe("");
    expect(startup.serverUnreachable).toBe(true);
  });

  it("다시 시도해서 연결되면 그때 들어간다", async () => {
    mockResult = { outcome: AppInfoOutcome.UNREACHABLE };
    await bootApp();

    mockResult = {
      outcome: AppInfoOutcome.LOADED,
      info: {
        serverVersion: "1.2.3", serverBuiltAt: "", serverStatus: "UP", frontendVersion: "",
        placeSource: "", locationStore: ""
      }
    };
    await act(async () => {
      startup.retry();
    });
    await act(async () => {
      jest.advanceTimersByTime(0);
    });

    expect(startup.initialRoute).toBe("Home");
    expect(startup.serverUnreachable).toBe(false);
  });
});
