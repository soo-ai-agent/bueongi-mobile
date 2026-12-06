import { act, create, type ReactTestRenderer } from "react-test-renderer";
import type { LatLng } from "../../../src/common/types/types";
import { useEndOnce } from "../../../src/route/hooks/useEndOnce";
import type { EndOnce } from "../../../src/route/hooks/useEndOnce";
import { useArrivalDetection } from "../../../src/route/hooks/useArrivalDetection";

const DESTINATION: LatLng = { lat: 37.4979, lng: 127.0276 };

let endedCalls: number = 0;
let endOnce: EndOnce = (): void => {};

const endShareSession = (): void => {
  endedCalls += 1;
};

let tree: ReactTestRenderer | undefined;
let arrivedCalls: number = 0;

function Host({ livePosition, fixCount }: { livePosition: LatLng; fixCount: number }): null {
  endOnce = useEndOnce(endShareSession);
  useArrivalDetection({
    livePosition, fixCount, destination: DESTINATION, endOnce,
    onArrived: () => {
      arrivedCalls += 1;
    },
  });
  return null;
}

describe("목적지 근처 도착 자동 판정", () => {
  beforeEach(() => {
    arrivedCalls = 0;
    endedCalls = 0;
  });

  afterEach(() => {
    act(() => {
      tree?.unmount();
    });
    tree = undefined;
  });

  it("목적지 30m 안 위치가 연속 2번 들어와야 도착 콜백이 한 번 불린다 — 1번이면 안 불린다", () => {
    act(() => {
      tree = create(<Host livePosition={{ lat: 37.498, lng: 127.0276 }} fixCount={1} />);
    });
    expect(arrivedCalls).toBe(0);

    act(() => {
      tree?.update(<Host livePosition={{ lat: 37.498, lng: 127.0277 }} fixCount={2} />);
    });
    expect(arrivedCalls).toBe(1);

    act(() => {
      tree?.update(<Host livePosition={{ lat: 37.498, lng: 127.0275 }} fixCount={3} />);
    });
    expect(arrivedCalls).toBe(1);
  });

  it("새 위치를 받지 않고 다시 렌더돼도 표본으로 세지 않는다", () => {
    const nearby: LatLng = { lat: 37.498, lng: 127.0276 };
    act(() => {
      tree = create(<Host livePosition={nearby} fixCount={1} />);
    });

    act(() => {
      tree?.update(<Host livePosition={nearby} fixCount={1} />);
    });
    expect(arrivedCalls).toBe(0);
  });

  it("같은 좌표가 연속으로 들어와도 받은 횟수만큼 표본으로 센다", () => {
    const nearby: LatLng = { lat: 37.498, lng: 127.0276 };
    act(() => {
      tree = create(<Host livePosition={nearby} fixCount={1} />);
    });

    act(() => {
      tree?.update(<Host livePosition={nearby} fixCount={2} />);
    });
    expect(arrivedCalls).toBe(1);
  });

  it("도착한 뒤에는 종료를 골라도 아무 일도 하지 않는다", () => {
    act(() => {
      tree = create(<Host livePosition={{ lat: 37.498, lng: 127.0276 }} fixCount={1} />);
    });
    act(() => {
      tree?.update(<Host livePosition={{ lat: 37.498, lng: 127.0277 }} fixCount={2} />);
    });
    let exitCalls: number = 0;

    act(() => {
      endOnce(() => {
        exitCalls += 1;
      });
    });

    expect(exitCalls).toBe(0);
    expect(endedCalls).toBe(1);
  });

  it("종료를 고른 뒤에는 목적지 근처에 있어도 도착 처리를 하지 않는다", () => {
    act(() => {
      tree = create(<Host livePosition={{ lat: 37.498, lng: 127.0276 }} fixCount={1} />);
    });
    act(() => {
      endOnce(() => {});
    });

    act(() => {
      tree?.update(<Host livePosition={{ lat: 37.498, lng: 127.0277 }} fixCount={2} />);
    });

    expect(arrivedCalls).toBe(0);
    expect(endedCalls).toBe(1);
  });
});
