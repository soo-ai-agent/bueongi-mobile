import { act, create } from "react-test-renderer";
import { OriginSource, RouteType } from "../../../src/common/enums/route";
import type { NativeDestination, RouteOption } from "../../../src/common/types/types";
import { OriginStatus } from "../../../src/route/enums/origin";
import {
  useRouteComparisonNavigation, type RouteComparisonNavigation
} from "../../../src/route/hooks/useRouteComparisonNavigation";
import type { OriginState } from "../../../src/route/types/origin";

const mockNavigate: jest.Mock = jest.fn();
const mockPush: jest.Mock = jest.fn();

jest.mock("@react-navigation/native", () => ({
  useNavigation: () => ({ navigate: mockNavigate, push: mockPush }),
}));

const HOME: NativeDestination = { name: "집", address: "", lat: 37.5, lng: 127 };
const ORIGIN: OriginState = {
  status: OriginStatus.READY, origin: { source: OriginSource.GPS, position: { lat: 37.4, lng: 127 } }
};
const ROUTE: RouteOption = {
  id: "safe", name: "안심", time: "", dist: "", tags: [], type: RouteType.SAFE, path: [], steps: [], score: 0,
  markers: [], scoreDetail: { safePathOverlap: 0, unscoredItems: [] }, source: { basedOn: "", origin: "" }
};

let comparisonNavigation: RouteComparisonNavigation;
let finishCommit: () => void = (): void => {};
const commitRecent: jest.Mock<Promise<void>, []> = jest.fn(
  (): Promise<void> => new Promise<void>((resolve: () => void): void => {
    finishCommit = resolve;
  }),
);

function Host(): null {
  comparisonNavigation = useRouteComparisonNavigation({
    originState: ORIGIN, destination: { isSelected: true, destination: HOME }, commitRecent,
    clearSelected: async (): Promise<void> => {},
  });
  return null;
}

test("출발을 연달아 눌러도 안내 화면으로 한 번만 간다", async () => {
  act(() => {
    create(<Host />);
  });

  const first: Promise<void> = comparisonNavigation.startRoute(ROUTE);
  const second: Promise<void> = comparisonNavigation.startRoute(ROUTE);
  finishCommit();
  await Promise.all([first, second]);

  expect(commitRecent).toHaveBeenCalledTimes(1);
  expect(mockNavigate).toHaveBeenCalledTimes(1);
  expect(mockNavigate).toHaveBeenCalledWith("Navigation", expect.objectContaining({ route: ROUTE, destination: HOME }));
});

test("시설 카드에서 길안내를 누르면 그 장소를 목적지로 경로 비교를 새로 연다", () => {
  act(() => {
    create(<Host />);
  });
  const store: NativeDestination = { name: "편의점", address: "서울 마포구", lat: 37.45, lng: 127.01 };

  comparisonNavigation.routeToPlace(store);

  expect(mockPush).toHaveBeenCalledWith("RouteComparison", { destination: store, origin: ORIGIN.origin });
});
