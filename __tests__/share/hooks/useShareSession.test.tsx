import { act, create, type ReactTestRenderer } from "react-test-renderer";
import { RouteType } from "../../../src/common/enums/route";
import type { CreateShareResponse, ShareRoute } from "../../../src/share/types/share";
import { ShareStatus } from "../../../src/share/enums/share";
import { useShareSession, type ShareSession } from "../../../src/share/hooks/useShareSession";
import type { ShareLocationLoopOptions } from "../../../src/share/services/shareLocationLoop";

const HOUR_MS: number = 60 * 60 * 1000;
const WATCHING_CHECK_INTERVAL_MS: number = 5000;
let mockStored: CreateShareResponse | undefined;
let mockCreateCalls: number = 0;
let mockLoopOptions: ShareLocationLoopOptions | undefined;
let mockDisclosureAsked: number = 0;
let mockSavedRoutes: { token: string; route: ShareRoute }[] = [];
let mockWatchingAnswers: (() => Promise<boolean>)[] = [];

jest.mock("../../../src/share/api/share", () => {
  const actual: typeof import("../../../src/share/api/share") =
    jest.requireActual<typeof import("../../../src/share/api/share")>("../../../src/share/api/share");
  return {
    ...actual,
    createShare: () => {
      mockCreateCalls += 1;
      return Promise.resolve({
        token: `t${mockCreateCalls}`, ownerSecret: "s", shareUrl: `https://x/share/t${mockCreateCalls}`,
        expiresAt: new Date(Date.now() + HOUR_MS).toISOString()
      });
    },
    endShare: () => Promise.resolve(),
    getShareWatching: () => mockWatchingAnswers.shift()?.() ?? Promise.resolve(false),
    saveShareRoute: (token: string, _ownerSecret: string, route: ShareRoute) => {
      mockSavedRoutes.push({ token, route });
      return Promise.resolve();
    },
  };
});
jest.mock("../../../src/share/services/shareLocationLoop", () => ({
  startShareLocationLoop: (_token: string, options: ShareLocationLoopOptions) => {
    mockLoopOptions = options;
    return { stop: () => {} };
  },
}));
jest.mock("../../../src/share/api/shareStorage", () => ({
  loadActiveShare: () => Promise.resolve(mockStored),
  saveActiveShare: () => Promise.resolve(true),
  clearActiveShare: () => Promise.resolve(true),
}));
jest.mock("../../../src/share/api/backgroundShareLocation", () => ({
  startBackgroundShareLocation: () => Promise.resolve(true),
  stopBackgroundShareLocation: () => Promise.resolve(),
}));
jest.mock("../../../src/share/services/backgroundShareDisclosure", () => ({
  ensureBackgroundShareLocationPermission: () => {
    mockDisclosureAsked += 1;
    return Promise.resolve(true);
  },
}));

let session: ShareSession;
let tree: ReactTestRenderer | undefined;

function shareRoute(type: RouteType): ShareRoute {
  return {
    destination: { name: "집", address: "", lat: 37.56, lng: 126.97 },
    path: [{ lat: 37.5, lng: 127.03 }, { lat: 37.56, lng: 126.97 }],
    safetySpotMarkers: [], type, totalDistanceMeters: 1200, totalTimeSeconds: 900
  };
}

const SAFE_ROUTE: ShareRoute = shareRoute(RouteType.SAFE);

function Host({ route }: { route: ShareRoute }): null {
  session = useShareSession({ lat: 37.5, lng: 127.03 }, { remainingMeters: 500, remainingSeconds: 400 }, 20, route);
  return null;
}

async function startSharing(): Promise<void> {
  await act(async () => {
    tree = create(<Host route={SAFE_ROUTE} />);
  });
}

async function serverAnswersSessionNotFound(): Promise<void> {
  await act(async () => {
    mockLoopOptions?.onExpired();
  });
}

beforeEach(() => {
  mockCreateCalls = 0;
  mockLoopOptions = undefined;
  mockStored = undefined;
  mockDisclosureAsked = 0;
  mockSavedRoutes = [];
  mockWatchingAnswers = [];
});

function unmountSoGuardianPollingTimerDoesNotKeepJestRunning(): void {
  act(() => {
    tree?.unmount();
  });
  tree = undefined;
}

afterEach(unmountSoGuardianPollingTimerDoesNotKeepJestRunning);

describe("화면 꺼짐 뒤 전송 고지", () => {
  it("공유 세션이 생겼다고 바로 묻지 않는다 — 사용자가 링크를 보낸 뒤에 묻는다", async () => {
    await startSharing();

    expect(mockDisclosureAsked).toBe(0);
  });

  it("링크를 보내면 한 번 묻고, 다시 보내도 되묻지 않는다", async () => {
    await startSharing();

    await act(async () => {
      await session.confirmBackgroundSharing();
      await session.confirmBackgroundSharing();
    });

    expect(mockDisclosureAsked).toBe(1);
  });
});

describe("공유 세션이 서버에서 사라졌을 때", () => {
  it("만료 시각이 남았으면 새 링크로 조용히 이어 간다 — 서버 재시작이면 사용자는 방금 시작했다", async () => {
    mockStored = {
      token: "old", ownerSecret: "s", shareUrl: "https://x/share/old",
      expiresAt: new Date(Date.now() + HOUR_MS).toISOString()
    };
    await startSharing();

    await serverAnswersSessionNotFound();

    expect(mockCreateCalls).toBe(1);
    expect(session.shareUrl).toBe("https://x/share/t1");
    expect(session.shareStatus).toBe(ShareStatus.OK);
  });

  it("만료 시각이 지났으면 만료로 알린다 — 새 링크를 몰래 만들지 않는다", async () => {
    mockStored = {
      token: "old", ownerSecret: "s", shareUrl: "https://x/share/old",
      expiresAt: new Date(Date.now() - HOUR_MS).toISOString()
    };
    await startSharing();

    await serverAnswersSessionNotFound();

    expect(session.shareStatus).toBe(ShareStatus.EXPIRED);
  });
});

describe("보호자 지도용 경로 등록", () => {
  it("공유 링크가 생기면 지금 경로를 그 링크에 등록한다", async () => {
    await startSharing();

    expect(mockSavedRoutes).toEqual([{ token: "t1", route: SAFE_ROUTE }]);
  });

  it("경로를 다시 찾으면 새 경로로 다시 등록한다", async () => {
    await startSharing();
    const rerouted: ShareRoute = shareRoute(RouteType.FAST);

    await act(async () => {
      tree?.update(<Host route={rerouted} />);
    });

    expect(mockSavedRoutes.map((saved) => saved.route)).toEqual([SAFE_ROUTE, rerouted]);
  });
});

describe("보호자가 보고 있는지 확인", () => {
  afterEach(() => {
    jest.useRealTimers();
  });

  it("확인에 실패하면 '보고 있지 않음'으로 되돌린다(거짓 안심 금지)", async () => {
    jest.useFakeTimers();
    mockWatchingAnswers = [() => Promise.resolve(true), () => Promise.reject(new Error("network"))];
    await startSharing();
    expect(session.isGuardianWatching).toBe(true);

    await act(async () => {
      jest.advanceTimersByTime(WATCHING_CHECK_INTERVAL_MS);
    });

    expect(session.isGuardianWatching).toBe(false);
  });
});
