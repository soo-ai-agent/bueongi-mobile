import { act, create, type ReactTestRenderer } from "react-test-renderer";
import type { LatLng } from "../../../src/common/types/types";
import { useEndOnce } from "../../../src/route/hooks/useEndOnce";
import type { EndOnce } from "../../../src/route/hooks/useEndOnce";
import { useArrivalDetection } from "../../../src/route/hooks/useArrivalDetection";
import type { ArrivalDetection } from "../../../src/route/hooks/useArrivalDetection";

const DESTINATION: LatLng = { lat: 37.4979, lng: 127.0276 };

let endedCalls: number = 0;
let endOnce: EndOnce = (): void => {};

const endShareSession = (): void => {
  endedCalls += 1;
};

let tree: ReactTestRenderer | undefined;
let arrivedCalls: number = 0;
let detection: ArrivalDetection;

function Host({ livePosition, fixCount }: { livePosition: LatLng; fixCount: number }): null {
  endOnce = useEndOnce(endShareSession);
  detection = useArrivalDetection({
    livePosition, fixCount, destination: DESTINATION, endOnce,
    onArrived: () => {
      arrivedCalls += 1;
    },
  });
  return null;
}

describe("목적지 근처 판정", () => {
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

  it("목적지 30m 안 위치가 연속 2번 들어와야 가까이 왔다고 본다 — 스스로 도착 처리하지는 않는다", () => {
    act(() => {
      tree = create(<Host livePosition={{ lat: 37.498, lng: 127.0276 }} fixCount={1} />);
    });
    expect(detection.isNear).toBe(false);

    act(() => {
      tree?.update(<Host livePosition={{ lat: 37.498, lng: 127.0277 }} fixCount={2} />);
    });
    expect(detection.isNear).toBe(true);
    expect(arrivedCalls).toBe(0);
  });

  it("새 위치를 받지 않고 다시 렌더돼도 표본으로 세지 않는다", () => {
    const nearby: LatLng = { lat: 37.498, lng: 127.0276 };
    act(() => {
      tree = create(<Host livePosition={nearby} fixCount={1} />);
    });

    act(() => {
      tree?.update(<Host livePosition={nearby} fixCount={1} />);
    });
    expect(detection.isNear).toBe(false);
  });

  it("목적지에서 멀어지면 가까이 왔다는 판정을 거둔다", () => {
    act(() => {
      tree = create(<Host livePosition={{ lat: 37.498, lng: 127.0276 }} fixCount={1} />);
    });
    act(() => {
      tree?.update(<Host livePosition={{ lat: 37.498, lng: 127.0277 }} fixCount={2} />);
    });

    act(() => {
      tree?.update(<Host livePosition={{ lat: 37.51, lng: 127.0277 }} fixCount={3} />);
    });

    expect(detection.isNear).toBe(false);
  });

  it("귀가 완료를 고르면 공유를 끝내고 도착 콜백을 한 번만 부른다", () => {
    act(() => {
      tree = create(<Host livePosition={{ lat: 37.498, lng: 127.0276 }} fixCount={1} />);
    });

    act(() => {
      detection.arrive();
      detection.arrive();
    });

    expect(arrivedCalls).toBe(1);
    expect(endedCalls).toBe(1);
  });

  it("종료를 고른 뒤에는 귀가 완료를 눌러도 도착 처리를 하지 않는다", () => {
    act(() => {
      tree = create(<Host livePosition={{ lat: 37.498, lng: 127.0276 }} fixCount={1} />);
    });
    act(() => {
      endOnce(() => {});
    });

    act(() => {
      detection.arrive();
    });

    expect(arrivedCalls).toBe(0);
    expect(endedCalls).toBe(1);
  });
});
