import { act, create, type ReactTestRenderer } from "react-test-renderer";
import { RouteType } from "../../../src/common/enums/route";
import { getLastLocation } from "../../../src/common/lib/locationCache";
import type { LocationHandler, LocationInfo } from "../../../src/common/lib/locationCache";
import { watchLocation } from "../../../src/common/lib/locationWatch";
import type { LatLng, NativeDestination, NavigationStep, RouteOption } from "../../../src/common/types/types";
import { useNavigationGps } from "../../../src/route/hooks/useNavigationGps";
import type { NavigationGps } from "../../../src/route/hooks/useNavigationGps";
import { useNavigationRoute } from "../../../src/route/hooks/useNavigationRoute";
import type { NavigationRoute } from "../../../src/route/hooks/useNavigationRoute";
import { useOffRouteReroute } from "../../../src/route/hooks/useOffRouteReroute";
import type { OffRouteReroute } from "../../../src/route/hooks/useOffRouteReroute";
import { useRouteProgress } from "../../../src/route/hooks/useRouteProgress";
import type { RouteProgress } from "../../../src/route/hooks/useRouteProgress";
import { searchSafeRoutes } from "../../../src/route/services/safeRoutes";

jest.mock("../../../src/common/lib/locationCache");
jest.mock("../../../src/common/lib/locationMeasure");
jest.mock("../../../src/common/lib/locationWatch");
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

let navigationRoute: NavigationRoute;
let progress: RouteProgress;
let tree: ReactTestRenderer | undefined;
let locationHandler: LocationHandler;

function Host(): null {
  navigationRoute = useNavigationRoute(STRAIGHT_ROUTE, START);
  const { routeOption, routeOrigin, pathProgressIndex, countdownMinutes }: NavigationRoute = navigationRoute;
  const { rerouteIfOffRoute }: OffRouteReroute = useOffRouteReroute({
    destination: DESTINATION, routePath: routeOption.path, currentType: routeOption.type,
    onRerouteStarted: navigationRoute.startReroute, onRerouted: navigationRoute.applyReroute,
    onRerouteFailed: navigationRoute.failReroute,
    onBackOnRoute: navigationRoute.clearRerouteFailure,
  });
  const { livePosition }: NavigationGps = useNavigationGps({
    initialPosition: START,
    onGeoFix: (current: LatLng, info: LocationInfo): void => {
      rerouteIfOffRoute(current, info, pathProgressIndex);
      navigationRoute.advanceProgress(current);
    },
  });
  progress = useRouteProgress({
    routeOption, routeOrigin, destination: DESTINATION, livePosition, pathProgressIndex, countdownMinutes,
    walkedBeforeMeters: navigationRoute.walkedBeforeMeters,
  });
  return null;
}

function moveTo(position: LatLng): void {
  act(() => {
    locationHandler.onFix(position, GPS_INFO);
  });
}

describe("길 안내 진행", () => {
  beforeEach(() => {
    jest.mocked(getLastLocation).mockReturnValue({ isKnown: false });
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
    expect(navigationRoute.hasRerouteFailed).toBe(false);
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

  it("걸어온 만큼 걸은 거리가 늘어난다", () => {
    moveTo(northOfStart(300));

    expect(Math.round(progress.walkedMeters / 10)).toBe(30);
  });

  it("재탐색 실패 안내는 경로 위 위치가 두 번 이어져야 사라진다", async () => {
    moveTo(northOfStart(400, 100));
    await act(async () => {
      locationHandler.onFix(northOfStart(405, 100), GPS_INFO);
    });
    expect(navigationRoute.hasRerouteFailed).toBe(true);

    moveTo(northOfStart(410));
    expect(navigationRoute.hasRerouteFailed).toBe(true);

    moveTo(northOfStart(420));
    expect(navigationRoute.hasRerouteFailed).toBe(false);
  });

  it("새 경로를 찾는 동안에는 재탐색 중이고, 새 경로를 받으면 끝난다", async () => {
    let finishSearch: (routes: RouteOption[]) => void = (): void => {};
    jest.mocked(searchSafeRoutes).mockReturnValue(new Promise<RouteOption[]>((
      resolve: (value: RouteOption[] | PromiseLike<RouteOption[]>) => void,
    ) => {
      finishSearch = resolve;
    }));

    moveTo(northOfStart(400, 100));
    await act(async () => {
      locationHandler.onFix(northOfStart(405, 100), GPS_INFO);
    });
    expect(navigationRoute.isRerouting).toBe(true);

    await act(async () => {
      finishSearch([{ ...STRAIGHT_ROUTE, time: "30분", steps: [] }]);
    });
    expect(navigationRoute.isRerouting).toBe(false);
  });
});
