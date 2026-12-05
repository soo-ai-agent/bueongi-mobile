import { act, create, type ReactTestRenderer } from "react-test-renderer";
import { getFreshLocation } from "../../../src/common/lib/userLocationManager";
import { LocationResultMessages } from "../../../src/common/enums/messages";
import { OriginSource } from "../../../src/common/enums/route";
import type { CarriedOrigin, LatLng } from "../../../src/common/types/types";
import { OriginStatus } from "../../../src/route/enums/origin";
import { useOriginRequest } from "../../../src/route/hooks/useOriginRequest";
import type { OriginRequest } from "../../../src/route/hooks/useOriginRequest";

jest.mock("../../../src/common/lib/userLocationManager");

const GPS_ORIGIN: LatLng = { lat: 37.5, lng: 127.03 };
const NO_ORIGIN: CarriedOrigin = { source: OriginSource.NONE };
const CHOSEN_ORIGIN: CarriedOrigin = {
  source: OriginSource.CHOSEN, position: { lat: 37.6, lng: 127.1 }, name: "서울역"
};

let originRequest: OriginRequest;
let tree: ReactTestRenderer | undefined;

function Host({ carriedOrigin }: { carriedOrigin: CarriedOrigin }): null {
  originRequest = useOriginRequest(carriedOrigin);
  return null;
}

describe("경로 비교 출발지", () => {
  afterEach(() => {
    act(() => {
      tree?.unmount();
    });
    tree = undefined;
    jest.clearAllMocks();
  });

  it("직접 고른 출발지가 없으면 GPS 로 확인한 현재 위치가 출발지가 된다", async () => {
    jest.mocked(getFreshLocation).mockResolvedValue(GPS_ORIGIN);

    await act(async () => {
      tree = create(<Host carriedOrigin={NO_ORIGIN} />);
    });

    expect(originRequest.originState).toEqual({
      status: OriginStatus.READY, origin: { source: OriginSource.GPS, position: GPS_ORIGIN }
    });
  });

  it("GPS 위치가 출발지를 직접 고른 뒤에 늦게 확인돼도 직접 고른 출발지를 유지한다", async () => {
    let resolveGps: (location: LatLng) => void = (): void => {};
    jest.mocked(getFreshLocation).mockReturnValue(
      new Promise<LatLng>((resolve: (location: LatLng) => void): void => {
        resolveGps = resolve;
      }),
    );
    act(() => {
      tree = create(<Host carriedOrigin={NO_ORIGIN} />);
    });
    act(() => {
      tree?.update(<Host carriedOrigin={CHOSEN_ORIGIN} />);
    });

    await act(async () => {
      resolveGps(GPS_ORIGIN);
    });

    expect(originRequest.originState).toEqual({ status: OriginStatus.READY, origin: CHOSEN_ORIGIN });
  });

  it("넘겨받은 출발지가 있으면 GPS 를 다시 묻지 않는다", async () => {
    await act(async () => {
      tree = create(<Host carriedOrigin={CHOSEN_ORIGIN} />);
    });

    expect(getFreshLocation).not.toHaveBeenCalled();
  });

  it("GPS 로 현재 위치를 확인하는 동안은 확인 중 상태다", () => {
    jest.mocked(getFreshLocation).mockReturnValue(new Promise<LatLng>((): void => {}));

    act(() => {
      tree = create(<Host carriedOrigin={NO_ORIGIN} />);
    });

    expect(originRequest.originState).toEqual({ status: OriginStatus.LOCATING });
  });

  it("GPS 로 현재 위치를 확인하지 못하면 실패 상태와 안내 문구를 준다", async () => {
    jest.mocked(getFreshLocation).mockRejectedValue(new Error("gps off"));

    await act(async () => {
      tree = create(<Host carriedOrigin={NO_ORIGIN} />);
    });

    expect(originRequest.originState).toEqual({
      status: OriginStatus.FAILED, message: LocationResultMessages.ORIGIN_RETRY_LATER
    });
  });
});
