import { act, create, type ReactTestRenderer } from "react-test-renderer";
import { useLateArrivalCard, type LateArrivalCardState } from "../../../src/route/hooks/useLateArrivalCard";

let lateArrivalCard: LateArrivalCardState;
let tree: ReactTestRenderer | undefined;

const ARRIVAL_DUE_AT: number = Date.now() + 120_000;

function Host(): null {
  lateArrivalCard = useLateArrivalCard({ arrivalDueAt: ARRIVAL_DUE_AT, destinationName: "집", shareUrl: "" });
  return null;
}

describe("도착 예정 확인 카드", () => {
  beforeEach(() => {
    jest.useFakeTimers();
    act(() => {
      tree = create(<Host />);
    });
  });

  afterEach(() => {
    act(() => {
      tree?.unmount();
    });
    tree = undefined;
    jest.useRealTimers();
  });

  it("도착하지 않은 채 예정 시각이 지나면 확인 카드가 뜬다", () => {
    expect(lateArrivalCard.isLateArrivalCardOpen).toBe(false);

    act(() => {
      jest.runOnlyPendingTimers();
    });

    expect(lateArrivalCard.isLateArrivalCardOpen).toBe(true);
  });

  it("예정 시각 전에 도착해 닫으면 시간이 지나도 뜨지 않는다", () => {
    act(() => {
      lateArrivalCard.closeLateArrivalCard();
    });

    act(() => {
      jest.runOnlyPendingTimers();
    });

    expect(lateArrivalCard.isLateArrivalCardOpen).toBe(false);
  });
});
