import { act, create, type ReactTestRenderer } from "react-test-renderer";
import { getFreshLocation } from "../../../src/common/lib/userLocationManager";
import type { LatLng } from "../../../src/common/types/types";
import { useOriginRequest } from "../../../src/route/hooks/useOriginRequest";
import type { OriginRequest } from "../../../src/route/hooks/useOriginRequest";

jest.mock("../../../src/common/lib/userLocationManager");

const GPS_ORIGIN: LatLng = { lat: 37.5, lng: 127.03 };
const MANUAL_ORIGIN: LatLng = { lat: 37.6, lng: 127.1 };

let originRequest: OriginRequest;
let tree: ReactTestRenderer | undefined;

function Host({ manualOrigin }: { manualOrigin: LatLng | undefined }): null {
  originRequest = useOriginRequest(manualOrigin);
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
      tree = create(<Host manualOrigin={undefined} />);
    });

    expect(originRequest.origin).toEqual(GPS_ORIGIN);
  });

  it("GPS 위치가 출발지를 직접 고른 뒤에 늦게 확인돼도 직접 고른 출발지를 유지한다", async () => {
    let resolveGps: (location: LatLng) => void = (): void => {};
    jest.mocked(getFreshLocation).mockReturnValue(
      new Promise<LatLng>((resolve: (location: LatLng) => void): void => {
        resolveGps = resolve;
      }),
    );
    act(() => {
      tree = create(<Host manualOrigin={undefined} />);
    });
    act(() => {
      tree?.update(<Host manualOrigin={MANUAL_ORIGIN} />);
    });

    await act(async () => {
      resolveGps(GPS_ORIGIN);
    });

    expect(originRequest.origin).toEqual(MANUAL_ORIGIN);
    expect(originRequest.isOriginLoading).toBe(false);
  });
});
