import { act, create, type ReactTestRenderer } from "react-test-renderer";
import { RouteType } from "../../../src/common/enums/route";
import { watchLocation } from "../../../src/common/lib/userLocationManager";
import type { LocationHandler, LocationInfo } from "../../../src/common/lib/userLocationManager";
import type { LatLng, NativeDestination, NavigationStep, RouteOption } from "../../../src/common/types/types";
import { useRouteProgress } from "../../../src/route/hooks/useRouteProgress";
import type { RouteProgress } from "../../../src/route/hooks/useRouteProgress";
import { searchSafeRoutes } from "../../../src/route/services/safeRoutes";

jest.mock("../../../src/common/lib/userLocationManager");
jest.mock("../../../src/route/services/safeRoutes");

const START: LatLng = { lat: 37.5, lng: 127.03 };
const LAT_DEGREES_PER_METER: number = 1 / 111_320;
const LNG_DEGREES_PER_METER: number = 1 / (111_320 * Math.cos((START.lat * Math.PI) / 180));
const PATH_POINT_GAP_METERS: number = 50;
const STRAIGHT_PATH_METERS: number = 600;
const GPS_INFO: LocationInfo = { accuracy: 10, speed: 1.2 };

function northOfStart(meters: number, eastMeters: number = 0): LatLng {
  return { lat: START.lat + meters * LAT_DEGREES_PER_METER, lng: START.lng + eastMeters * LNG_DEGREES_PER_METER };
}

function stepAt(meters: number, description: string): NavigationStep {
  return { ...northOfStart(meters), description, distanceMeters: 0, timeSeconds: 0 };
}

const STRAIGHT_PATH: LatLng[] = [];
for (let meters: number = 0; meters <= STRAIGHT_PATH_METERS; meters += PATH_POINT_GAP_METERS) {
  STRAIGHT_PATH.push(northOfStart(meters));
}

const DESTINATION: NativeDestination = { name: "집", address: "", ...northOfStart(STRAIGHT_PATH_METERS) };
const STRAIGHT_ROUTE: RouteOption = {
  id: "safe", name: "안심 경로", time: "9분", dist: "600m", tags: [], type: RouteType.SAFE, path: STRAIGHT_PATH,
  steps: [stepAt(0, "출발"), stepAt(200, "좌회전"), stepAt(STRAIGHT_PATH_METERS, "도착")],
  score: 0, markers: [], scoreDetail: { safePathOverlap: 0, unscoredItems: [] }, source: { basedOn: "", origin: "" }
};

let progress: RouteProgress;
let tree: ReactTestRenderer | undefined;
let locationHandler: LocationHandler;

function Host(): null {
  progress = useRouteProgress(STRAIGHT_ROUTE, START, DESTINATION);
  return null;
}

function moveTo(position: LatLng): void {
  act(() => {
    locationHandler.onFix(position, GPS_INFO);
  });
}

describe("길 안내 진행", () => {
  beforeEach(() => {
    jest.mocked(watchLocation).mockImplementation((handler: LocationHandler) => {
      locationHandler = handler;
      return (): void => {};
    });
    jest.mocked(searchSafeRoutes).mockResolvedValue([]);
    act(() => {
      tree = create(<Host />);
    });
  });

  afterEach(() => {
    act(() => {
      tree?.unmount();
    });
    tree = undefined;
    jest.clearAllMocks();
  });

  it("500m 가 넘는 직선 경로를 끝까지 따라 걸어도 경로 이탈로 판정하지 않는다", () => {
    for (let meters: number = 0; meters <= STRAIGHT_PATH_METERS; meters += 20) {
      moveTo(northOfStart(meters));
    }

    expect(searchSafeRoutes).not.toHaveBeenCalled();
    expect(progress.hasRerouteFailed).toBe(false);
  });

  it("경로 중간(400m 지점)에서 옆으로 100m 벗어난 위치가 두 번 이어지면 새 경로를 요청한다", async () => {
    for (let meters: number = 0; meters <= 400; meters += 20) {
      moveTo(northOfStart(meters));
    }
    moveTo(northOfStart(400, 100));
    expect(searchSafeRoutes).not.toHaveBeenCalled();

    await act(async () => {
      locationHandler.onFix(northOfStart(405, 100), GPS_INFO);
    });

    expect(searchSafeRoutes).toHaveBeenCalledTimes(1);
  });

  it("다음 안내 지점 15m 안에서 위치가 잡히지 않고 지나쳐도 그다음 안내로 넘어간다", () => {
    moveTo(northOfStart(150));
    expect(progress.guide.text).toBe("좌회전");

    moveTo(northOfStart(300));

    expect(progress.guide.text).toBe("도착");
  });
});
