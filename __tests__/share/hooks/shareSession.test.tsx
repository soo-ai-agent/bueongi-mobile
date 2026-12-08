import { act, create, type ReactTestRenderer } from "react-test-renderer";
import type { ReactElement } from "react";
import { QueryClient, QueryClientProvider, notifyManager } from "@tanstack/react-query";
import { RouteType } from "../../../src/common/enums/route";
import type { ActiveShareLoad, CreateShareResponse, ShareRoute } from "../../../src/share/types/share";
import { ActiveShareStatus, ShareStatus } from "../../../src/share/enums/share";
import { END_SHARE_RETRY_MS } from "../../../src/share/services/shareEnd";
import { SHARE_ROUTE_RETRY_MS } from "../../../src/share/services/shareRouteRegistration";
import {
  useBackgroundShareDisclosure, type BackgroundShareDisclosure
} from "../../../src/share/hooks/useBackgroundShareDisclosure";
import { useBackgroundShareTracking } from "../../../src/share/hooks/useBackgroundShareTracking";
import { useGuardianWatching } from "../../../src/share/hooks/useGuardianWatching";
import { useShareLink, type ShareLink } from "../../../src/share/hooks/useShareLink";
import { useShareLocationSending } from "../../../src/share/hooks/useShareLocationSending";
import { useShareRouteRegistration } from "../../../src/share/hooks/useShareRouteRegistration";
import type { ShareLocationLoopOptions } from "../../../src/share/services/shareLocationLoop";

const HOUR_MS: number = 60 * 60 * 1000;
const WATCHING_CHECK_INTERVAL_MS: number = 5000;
const NOTHING_STORED: ActiveShareLoad = { status: ActiveShareStatus.NONE };
let mockStored: ActiveShareLoad = NOTHING_STORED;
let mockCreateCalls: number = 0;
let mockPendingCreate: Promise<void> = Promise.resolve();
let mockSavedShares: CreateShareResponse[] = [];
let mockRouteSaveFailures: Error[] = [];
let mockEndFailures: Error[] = [];
let mockEndedTokens: string[] = [];
let mockWatchedTokens: string[] = [];
let mockLoopOptions: ShareLocationLoopOptions | undefined;
let mockDisclosureAsked: number = 0;
let mockSavedRoutes: { token: string; route: ShareRoute }[] = [];
let mockWatchingAnswers: (() => Promise<boolean>)[] = [];

jest.mock("../../../src/share/api/share", () => {
  const actual: typeof import("../../../src/share/api/share") =
    jest.requireActual<typeof import("../../../src/share/api/share")>("../../../src/share/api/share");
  return {
    ...actual,
    createShare: async (): Promise<CreateShareResponse> => {
      mockCreateCalls += 1;
      const created: CreateShareResponse = {
        token: `t${mockCreateCalls}`, ownerSecret: "s", shareUrl: `https://x/share/t${mockCreateCalls}`,
        expiresAt: new Date(Date.now() + HOUR_MS).toISOString()
      };
      await mockPendingCreate;
      return created;
    },
    endShare: (token: string): Promise<void> => {
      mockEndedTokens.push(token);
      const failure: Error | undefined = mockEndFailures.shift();
      if (failure) {
        return Promise.reject(failure);
      }
      return Promise.resolve();
    },
    getShareWatching: (token: string): Promise<boolean> => {
      mockWatchedTokens.push(token);
      return mockWatchingAnswers.shift()?.() ?? Promise.resolve(false);
    },
    saveShareRoute: (token: string, _ownerSecret: string, route: ShareRoute): Promise<void> => {
      mockSavedRoutes.push({ token, route });
      const failure: Error | undefined = mockRouteSaveFailures.shift();
      if (failure) {
        return Promise.reject(failure);
      }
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
  loadActiveShare: (): Promise<ActiveShareLoad> => Promise.resolve(mockStored),
  saveActiveShare: (share: CreateShareResponse): Promise<boolean> => {
    mockSavedShares.push(share);
    return Promise.resolve(true);
  },
  clearActiveShare: () => Promise.resolve(true),
}));
jest.mock("../../../src/share/api/backgroundShareLocation", () => ({
  startBackgroundShareLocation: () => Promise.resolve(true),
  stopBackgroundShareLocation: () => Promise.resolve(),
}));
jest.mock("../../../src/share/services/backgroundShareDisclosure", () => ({
  isBackgroundShareGranted: () => {
    mockDisclosureAsked += 1;
    return Promise.resolve(false);
  },
}));

interface ShareSession {
  shareUrl: string;
  shareStatus: ShareStatus;
  isGuardianWatching: boolean;
  askBackgroundSharing: () => Promise<void>;
  endShareSession: () => void;
}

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
  const {
    link, isShareActive, shareUrl, renewAfterExpiry, stopAfterRejection, endShare
  }: ShareLink = useShareLink(20);
  const shareStatus: ShareStatus = useShareLocationSending(
    link, { lat: 37.5, lng: 127.03 }, { remainingMeters: 500, remainingSeconds: 400 },
    (dead: CreateShareResponse): void => void renewAfterExpiry(dead), stopAfterRejection,
  );
  const isGuardianWatching: boolean = useGuardianWatching(link);
  const { askBackgroundSharing }: BackgroundShareDisclosure = useBackgroundShareDisclosure();
  useBackgroundShareTracking(isShareActive);
  useShareRouteRegistration(link, route);
  session = {
    shareUrl, shareStatus, isGuardianWatching, askBackgroundSharing, endShareSession: endShare
  };
  return null;
}

notifyManager.setScheduler(queueMicrotask);
let queryClient: QueryClient = new QueryClient();

function hostOf(route: ShareRoute): ReactElement {
  return (
    <QueryClientProvider client={queryClient}>
      <Host route={route} />
    </QueryClientProvider>
  );
}

async function startSharing(): Promise<void> {
  await act(async () => {
    tree = create(hostOf(SAFE_ROUTE));
  });
}

async function serverAnswersSessionNotFound(): Promise<void> {
  await act(async () => {
    mockLoopOptions?.onExpired();
  });
}

async function serverRejectsLocation(): Promise<void> {
  await act(async () => {
    mockLoopOptions?.onRejected();
  });
}

function storedShareExpiringIn(offsetMs: number): ActiveShareLoad {
  return {
    status: ActiveShareStatus.ACTIVE,
    share: {
      token: "old", ownerSecret: "s", shareUrl: "https://x/share/old",
      expiresAt: new Date(Date.now() + offsetMs).toISOString()
    }
  };
}

beforeEach(() => {
  queryClient = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: 0 } } });
  mockCreateCalls = 0;
  mockLoopOptions = undefined;
  mockStored = NOTHING_STORED;
  mockPendingCreate = Promise.resolve();
  mockSavedShares = [];
  mockRouteSaveFailures = [];
  mockEndFailures = [];
  mockEndedTokens = [];
  mockWatchedTokens = [];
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

describe("공유 링크를 만드는 동안", () => {
  it("정상이 아니라 준비 중으로 알리고 링크를 내주지 않는다", async () => {
    let finishCreate: () => void = () => {};
    mockPendingCreate = new Promise<void>((resolve: (value: void | PromiseLike<void>) => void) => {
      finishCreate = resolve;
    });

    await startSharing();

    expect(session.shareStatus).toBe(ShareStatus.PREPARING);
    expect(session.shareUrl).toBe("");

    await act(async () => {
      finishCreate();
    });

    expect(session.shareStatus).toBe(ShareStatus.OK);
    expect(session.shareUrl).toBe("https://x/share/t1");
  });
});

describe("화면 꺼짐 뒤 전송 고지", () => {
  it("공유 세션이 생겼다고 바로 묻지 않는다 — 사용자가 링크를 보낸 뒤에 묻는다", async () => {
    await startSharing();

    expect(mockDisclosureAsked).toBe(0);
  });

  it("링크를 보내면 한 번 묻고, 다시 보내도 되묻지 않는다", async () => {
    await startSharing();

    await act(async () => {
      await session.askBackgroundSharing();
      await session.askBackgroundSharing();
    });

    expect(mockDisclosureAsked).toBe(1);
  });
});

describe("공유 세션이 서버에서 사라졌을 때", () => {
  it("만료 시각이 남았으면 새 링크로 조용히 이어 간다 — 서버 재시작이면 사용자는 방금 시작했다", async () => {
    mockStored = storedShareExpiringIn(HOUR_MS);
    await startSharing();

    await serverAnswersSessionNotFound();

    expect(mockCreateCalls).toBe(1);
    expect(session.shareUrl).toBe("https://x/share/t1");
    expect(session.shareStatus).toBe(ShareStatus.OK);
  });

  it("만료 시각이 지났으면 만료로 알린다 — 새 링크를 몰래 만들지 않는다", async () => {
    mockStored = storedShareExpiringIn(-HOUR_MS);
    await startSharing();

    await serverAnswersSessionNotFound();

    expect(session.shareStatus).toBe(ShareStatus.EXPIRED);
  });

  it("만료된 뒤에는 죽은 링크를 내주지 않는다 — 공유 버튼이 죽은 주소를 보내지 못한다", async () => {
    mockStored = storedShareExpiringIn(-HOUR_MS);
    await startSharing();

    await serverAnswersSessionNotFound();

    expect(session.shareUrl).toBe("");
  });

  it("만료된 뒤에는 죽은 토큰으로 보호자 확인과 경로 등록을 더 하지 않는다", async () => {
    jest.useFakeTimers();
    mockStored = storedShareExpiringIn(-HOUR_MS);
    await startSharing();
    await serverAnswersSessionNotFound();
    mockWatchedTokens = [];
    mockSavedRoutes = [];

    await act(async () => {
      jest.advanceTimersByTime(WATCHING_CHECK_INTERVAL_MS);
      tree?.update(hostOf(shareRoute(RouteType.FAST)));
    });
    jest.useRealTimers();

    expect(mockWatchedTokens).toEqual([]);
    expect(mockSavedRoutes).toEqual([]);
  });

  it("만료된 뒤 안내를 끝내면 죽은 토큰으로 종료 요청을 보내지 않는다", async () => {
    mockStored = storedShareExpiringIn(-HOUR_MS);
    await startSharing();
    await serverAnswersSessionNotFound();

    act(() => {
      session.endShareSession();
    });

    expect(mockEndedTokens).toEqual([]);
  });

  it("새 링크를 받는 사이 화면을 떠났으면 그 링크를 저장하지 않는다 — 다음 안내가 버려진 링크를 잇지 않는다", async () => {
    mockStored = storedShareExpiringIn(HOUR_MS);
    await startSharing();
    let finishCreate: () => void = () => {};
    mockPendingCreate = new Promise<void>((resolve: (value: void | PromiseLike<void>) => void) => {
      finishCreate = resolve;
    });
    await serverAnswersSessionNotFound();

    act(() => {
      tree?.unmount();
    });
    await act(async () => {
      finishCreate();
    });

    expect(mockCreateCalls).toBe(1);
    expect(mockSavedShares).toEqual([]);
    expect(mockEndedTokens).toEqual(["t1"]);
  });

  it("링크를 받는 사이 안내를 끝냈으면 늦게 온 링크로 공유를 시작하지 않고 서버에서 끝낸다", async () => {
    let finishCreate: () => void = () => {};
    mockPendingCreate = new Promise<void>((resolve: (value: void | PromiseLike<void>) => void) => {
      finishCreate = resolve;
    });
    await startSharing();

    act(() => {
      session.endShareSession();
    });
    await act(async () => {
      finishCreate();
    });

    expect(session.shareUrl).toBe("");
    expect(mockSavedShares).toEqual([]);
    expect(mockEndedTokens).toEqual(["t1"]);
  });
});

describe("서버가 위치 전송을 거절했을 때(권한 없음, 형식 오류)", () => {
  it("재연결 중이 아니라 실패로 알리고 링크를 내주지 않는다", async () => {
    await startSharing();

    await serverRejectsLocation();

    expect(session.shareStatus).toBe(ShareStatus.FAILED);
    expect(session.shareUrl).toBe("");
  });
});

describe("안내를 끝낼 때 공유 종료", () => {
  afterEach(() => {
    jest.useRealTimers();
  });

  it("종료 요청이 실패하면 다시 보낸다 — 보호자 화면에 끝난 공유가 남지 않게", async () => {
    jest.useFakeTimers();
    await startSharing();
    mockEndFailures = [new Error("network")];

    await act(async () => {
      session.endShareSession();
    });
    await act(async () => {
      jest.advanceTimersByTime(END_SHARE_RETRY_MS);
    });

    expect(mockEndedTokens).toEqual(["t1", "t1"]);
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
      tree?.update(hostOf(rerouted));
    });

    expect(mockSavedRoutes.map((
      saved: { token: string; route: ShareRoute; },
    ) => saved.route)).toEqual([SAFE_ROUTE, rerouted]);
  });

  it("등록에 실패하면 잠시 뒤 다시 등록한다 — 보호자 지도에 경로선이 끝내 빠지지 않게", async () => {
    jest.useFakeTimers();
    mockRouteSaveFailures = [new Error("network")];
    await startSharing();

    await act(async () => {
      jest.advanceTimersByTime(SHARE_ROUTE_RETRY_MS);
    });
    jest.useRealTimers();

    expect(mockSavedRoutes).toEqual([{ token: "t1", route: SAFE_ROUTE }, { token: "t1", route: SAFE_ROUTE }]);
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
