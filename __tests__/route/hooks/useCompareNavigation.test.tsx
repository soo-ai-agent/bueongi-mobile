import { act, create } from "react-test-renderer";
import { OriginSource, RouteType } from "../../../src/common/enums/route";
import type { NativeDestination, RouteOption } from "../../../src/common/types/types";
import { OriginStatus } from "../../../src/route/enums/origin";
import { useCompareNavigation, type RouteCompareNavigation } from "../../../src/route/hooks/useCompareNavigation";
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
  id: "safe", time: "", distance: "", type: RouteType.SAFE, path: [], steps: [], score: 0,
  markers: [], scoreDetail: { noScoreItems: [] }, source: { basedOn: "", origin: "" }
};

let compareNavigation: RouteCompareNavigation;

function Host(): null {
  compareNavigation = useCompareNavigation({
    originState: ORIGIN, destination: { isPicked: true, destination: HOME },
    clearPicked: async (): Promise<void> => {},
  });
  return null;
}

test("출발을 누르면 고른 길과 목적지로 안내 화면을 연다", () => {
  act(() => {
    create(<Host />);
  });

  compareNavigation.startRoute(ROUTE);

  expect(mockNavigate).toHaveBeenCalledWith("Navigation", expect.objectContaining({ route: ROUTE, destination: HOME }));
});

test("시설 카드에서 길안내를 누르면 그 장소를 목적지로 경로 비교를 새로 연다", () => {
  act(() => {
    create(<Host />);
  });
  const store: NativeDestination = { name: "편의점", address: "서울 마포구", lat: 37.45, lng: 127.01 };

  compareNavigation.findRouteToPlace(store);

  expect(mockPush).toHaveBeenCalledWith("RouteCompare", { destination: store, origin: ORIGIN.origin });
});
