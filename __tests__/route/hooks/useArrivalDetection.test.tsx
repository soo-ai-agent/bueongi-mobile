import { act, create, type ReactTestRenderer } from "react-test-renderer";
import type { LatLng } from "../../../src/common/types/types";
import { useArrivalDetection } from "../../../src/route/hooks/useArrivalDetection";

const DESTINATION: LatLng = { lat: 37.4979, lng: 127.0276 };

const endShareSession = (): void => {};

let tree: ReactTestRenderer | undefined;
let arrivedCalls: number = 0;

function Host({ livePosition }: { livePosition: LatLng }): null {
  useArrivalDetection({
    livePosition, destination: DESTINATION, endShareSession,
    onArrived: () => {
      arrivedCalls += 1;
    },
  });
  return null;
}

describe("목적지 근처 도착 자동 판정", () => {
  beforeEach(() => {
    arrivedCalls = 0;
  });

  afterEach(() => {
    act(() => {
      tree?.unmount();
    });
    tree = undefined;
  });

  it("목적지 30m 안 위치가 연속 2번 들어와야 도착 콜백이 한 번 불린다 — 1번이면 안 불린다", () => {
    act(() => {
      tree = create(<Host livePosition={{ lat: 37.498, lng: 127.0276 }} />);
    });
    expect(arrivedCalls).toBe(0);

    act(() => {
      tree?.update(<Host livePosition={{ lat: 37.498, lng: 127.0277 }} />);
    });
    expect(arrivedCalls).toBe(1);

    act(() => {
      tree?.update(<Host livePosition={{ lat: 37.498, lng: 127.0275 }} />);
    });
    expect(arrivedCalls).toBe(1);
  });

  it("위치가 그대로인 채 다시 렌더돼도 표본으로 세지 않는다", () => {
    const nearby: LatLng = { lat: 37.498, lng: 127.0276 };
    act(() => {
      tree = create(<Host livePosition={nearby} />);
    });

    act(() => {
      tree?.update(<Host livePosition={nearby} />);
    });
    expect(arrivedCalls).toBe(0);
  });
});
