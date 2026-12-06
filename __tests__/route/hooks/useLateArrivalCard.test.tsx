import { Share } from "react-native";
import { act, create, type ReactTestRenderer } from "react-test-renderer";
import { useLateArrivalCard, type LateArrivalCardState } from "../../../src/route/hooks/useLateArrivalCard";

const DUE_IN_MS: number = 120_000;
const REROUTE_EXTRA_MS: number = 300_000;

let lateArrivalCard: LateArrivalCardState;
let tree: ReactTestRenderer | undefined;
let startedAtMs: number = 0;

function Host({ arrivalDueAtMs }: { arrivalDueAtMs: number }): null {
  lateArrivalCard = useLateArrivalCard({ arrivalDueAtMs, destinationName: "집", shareUrl: "" });
  return null;
}

function passTime(ms: number): void {
  act(() => {
    jest.advanceTimersByTime(ms);
  });
}

function reroute(): void {
  act(() => {
    tree?.update(<Host arrivalDueAtMs={startedAtMs + DUE_IN_MS + REROUTE_EXTRA_MS} />);
  });
}

describe("도착 예정 확인 카드", () => {
  beforeEach(() => {
    jest.useFakeTimers();
    startedAtMs = Date.now();
    act(() => {
      tree = create(<Host arrivalDueAtMs={startedAtMs + DUE_IN_MS} />);
    });
  });

  afterEach(() => {
    act(() => {
      tree?.unmount();
    });
    tree = undefined;
    jest.restoreAllMocks();
    jest.useRealTimers();
  });

  it("도착하지 않은 채 예정 시각이 지나면 확인 카드가 뜬다", () => {
    expect(lateArrivalCard.isLateArrivalCardOpen).toBe(false);

    passTime(DUE_IN_MS);

    expect(lateArrivalCard.isLateArrivalCardOpen).toBe(true);
  });

  it("닫기를 누르면 시간이 지나도, 재탐색이 되어도 다시 뜨지 않는다", () => {
    act(() => {
      lateArrivalCard.closeLateArrivalCard();
    });

    passTime(DUE_IN_MS);
    reroute();
    passTime(REROUTE_EXTRA_MS);

    expect(lateArrivalCard.isLateArrivalCardOpen).toBe(false);
  });

  it("카드가 뜨기 전에 재탐색되면 새 예정 시각까지 기다린다", () => {
    reroute();

    passTime(DUE_IN_MS);
    expect(lateArrivalCard.isLateArrivalCardOpen).toBe(false);

    passTime(REROUTE_EXTRA_MS);
    expect(lateArrivalCard.isLateArrivalCardOpen).toBe(true);
  });

  it("카드가 뜬 뒤에는 재탐색되어도 닫히지 않는다", () => {
    passTime(DUE_IN_MS);

    reroute();

    expect(lateArrivalCard.isLateArrivalCardOpen).toBe(true);
  });

  it("공유 창을 취소하면 카드가 남고, 공유하면 닫힌다", async () => {
    passTime(DUE_IN_MS);
    const share: jest.SpyInstance = jest.spyOn(Share, "share");

    share.mockResolvedValueOnce({ action: Share.dismissedAction });
    await act(async () => {
      await lateArrivalCard.handleLateArrivalNotify();
    });
    expect(lateArrivalCard.isLateArrivalCardOpen).toBe(true);

    share.mockResolvedValueOnce({ action: Share.sharedAction });
    await act(async () => {
      await lateArrivalCard.handleLateArrivalNotify();
    });
    expect(lateArrivalCard.isLateArrivalCardOpen).toBe(false);
  });
});
