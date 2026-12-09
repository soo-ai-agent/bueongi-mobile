import { act, create, type ReactTestRenderer } from "react-test-renderer";
import type { LatLng } from "../../../src/common/types/types";
import { useArrive } from "../../../src/route/hooks/useArrive";
import { useEndOnce } from "../../../src/route/hooks/useEndOnce";
import type { EndOnce } from "../../../src/route/hooks/useEndOnce";
import { useNearDestination } from "../../../src/route/hooks/useNearDestination";
import type { NearDestination } from "../../../src/route/hooks/useNearDestination";

const DESTINATION: LatLng = { lat: 37.4979, lng: 127.0276 };

let endedCalls: number = 0;
let endOnce: EndOnce = (): void => {};

const endShareSession = (): void => {
  endedCalls += 1;
};

let tree: ReactTestRenderer | undefined;
let arrivedCalls: number = 0;
let near: NearDestination;
let arrive: () => void = (): void => {};

function Host(): null {
  endOnce = useEndOnce(endShareSession);
  near = useNearDestination(DESTINATION);
  arrive = useArrive(endOnce, () => {
    arrivedCalls += 1;
  });
  return null;
}

function receiveFix(current: LatLng): void {
  act(() => {
    near.countLocation(current);
  });
}

describe("목적지 근처 판정", () => {
  beforeEach(() => {
    arrivedCalls = 0;
    endedCalls = 0;
    act(() => {
      tree = create(<Host />);
    });
  });

  afterEach(() => {
    act(() => {
      tree?.unmount();
    });
    tree = undefined;
  });

  it("목적지 30m 안 위치가 연속 2번 들어와야 가까이 왔다고 본다 — 스스로 도착 처리하지는 않는다", () => {
    receiveFix({ lat: 37.498, lng: 127.0276 });
    expect(near.isNear).toBe(false);

    receiveFix({ lat: 37.498, lng: 127.0277 });
    expect(near.isNear).toBe(true);
    expect(arrivedCalls).toBe(0);
  });

  it("새 위치를 받지 않고 다시 렌더돼도 표본으로 세지 않는다", () => {
    receiveFix({ lat: 37.498, lng: 127.0276 });

    act(() => {
      tree?.update(<Host />);
    });
    expect(near.isNear).toBe(false);
  });

  it("목적지에서 멀어지면 가까이 왔다는 판정을 거둔다", () => {
    receiveFix({ lat: 37.498, lng: 127.0276 });
    receiveFix({ lat: 37.498, lng: 127.0277 });

    receiveFix({ lat: 37.51, lng: 127.0277 });

    expect(near.isNear).toBe(false);
  });

  it("귀가 완료를 고르면 공유를 끝내고 도착 콜백을 한 번만 부른다", () => {
    act(() => {
      arrive();
      arrive();
    });

    expect(arrivedCalls).toBe(1);
    expect(endedCalls).toBe(1);
  });

  it("종료를 고른 뒤에는 귀가 완료를 눌러도 도착 처리를 하지 않는다", () => {
    act(() => {
      endOnce(() => {});
    });

    act(() => {
      arrive();
    });

    expect(arrivedCalls).toBe(0);
    expect(endedCalls).toBe(1);
  });
});
