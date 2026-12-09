import { SHARE_LOCATION_INTERVAL_MILLISECONDS, ShareBlockedError } from "../../../src/share/api/share";
import {
  startShareLocationLoop, type ShareLocationLoopHandle, type ShareLocationLoopOptions
} from "../../../src/share/services/shareLocationLoop";

interface PendingSend {
  succeed: () => void;
  fail: (error: Error) => void;
}

let mockPendingSends: PendingSend[] = [];

jest.mock("../../../src/share/api/share", () => {
  const actual: typeof import("../../../src/share/api/share") =
    jest.requireActual<typeof import("../../../src/share/api/share")>("../../../src/share/api/share");
  return {
    ...actual,
    sendShareLocation: (): Promise<void> =>
      new Promise<void>((resolve: (value: void | PromiseLike<void>) => void, reject: (reason?: unknown) => void) => {
        mockPendingSends.push({ succeed: resolve, fail: reject });
      }),
  };
});

let rejectedCount: number = 0;
let errorCount: number = 0;
let loop: ShareLocationLoopHandle;

const OPTIONS: ShareLocationLoopOptions = {
  getLocation: () => ({ lat: 37.5, lng: 127.03 }),
  getRemaining: () => ({ remainingMeters: 500, remainingSeconds: 400 }),
  ownerSecret: "s",
  onTimeOver: () => {},
  onBlocked: () => {
    rejectedCount += 1;
  },
  onError: () => {
    errorCount += 1;
  },
};

async function settleSend(): Promise<void> {
  await Promise.resolve();
  await Promise.resolve();
}

beforeEach(() => {
  jest.useFakeTimers();
  mockPendingSends = [];
  rejectedCount = 0;
  errorCount = 0;
  loop = startShareLocationLoop("t1", OPTIONS);
});

afterEach(() => {
  loop.stop();
  jest.useRealTimers();
});

describe("위치 전송 루프", () => {
  it("앞선 전송이 아직 끝나지 않았으면 다음 주기에 겹쳐 보내지 않는다", () => {
    jest.advanceTimersByTime(SHARE_LOCATION_INTERVAL_MILLISECONDS);

    expect(mockPendingSends).toHaveLength(1);
  });

  it("앞선 전송이 끝나면 다음 주기에 다시 보낸다", async () => {
    mockPendingSends[0].succeed();
    await settleSend();

    jest.advanceTimersByTime(SHARE_LOCATION_INTERVAL_MILLISECONDS);

    expect(mockPendingSends).toHaveLength(2);
  });

  it("서버가 거절하면(권한 없음, 형식 오류) 거절로 알리고 더 보내지 않는다 — 다시 보내도 같은 답이다", async () => {
    mockPendingSends[0].fail(new ShareBlockedError());
    await settleSend();

    jest.advanceTimersByTime(SHARE_LOCATION_INTERVAL_MILLISECONDS);

    expect(rejectedCount).toBe(1);
    expect(errorCount).toBe(0);
    expect(mockPendingSends).toHaveLength(1);
  });

  it("네트워크 실패는 지연으로 알리고 다음 주기에 다시 보낸다", async () => {
    mockPendingSends[0].fail(new Error("network"));
    await settleSend();

    jest.advanceTimersByTime(SHARE_LOCATION_INTERVAL_MILLISECONDS);

    expect(errorCount).toBe(1);
    expect(rejectedCount).toBe(0);
    expect(mockPendingSends).toHaveLength(2);
  });
});
