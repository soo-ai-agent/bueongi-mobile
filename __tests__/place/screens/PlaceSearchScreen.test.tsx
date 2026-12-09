import type { ReactElement } from "react";
import { TextInput } from "react-native";
import { act, create } from "react-test-renderer";
import type { ReactTestRenderer } from "react-test-renderer";
import { createNavigationContainerRef, NavigationContainer } from "@react-navigation/native";
import type { NavigationContainerRefWithCurrent } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import type { RootStackParameterList } from "../../../src/common/types/navigationTypes";
import { PlaceSearchMode } from "../../../src/common/enums/navigation";
import { OriginSource } from "../../../src/common/enums/route";
import { UserLocationStatus } from "../../../src/common/enums/location";
import type { NativeDestination, RouteOrigin, UserLocation } from "../../../src/common/types/types";
import { PlaceSearchStatus } from "../../../src/place/enums/placeSearch";
import type { PlaceSearch } from "../../../src/place/hooks/usePlaceSearch";
import { PlaceSearchScreen } from "../../../src/place/screens/PlaceSearchScreen";

interface OriginNavigation {
  goToRouteCompareWithOrigin: (origin: RouteOrigin) => void;
}

let mockNavigation: OriginNavigation = { goToRouteCompareWithOrigin: () => {} };

const mockWaiting: UserLocationStatus.WAITING = UserLocationStatus.WAITING;
const mockSearchNow: jest.Mock<void, []> = jest.fn();
const mockPlaceSearch: PlaceSearch = {
  results: [], searchStatus: PlaceSearchStatus.KEYWORD_TOO_SHORT, tryAgain: () => {}, findNow: mockSearchNow
};

jest.mock("../../../src/place/hooks/usePlacePick", () => ({
  usePlacePick: (_params: object | undefined, navigation: OriginNavigation): (() => Promise<void>) => {
    mockNavigation = navigation;
    return () => Promise.resolve();
  },
}));
jest.mock("../../../src/place/hooks/usePlaceSearch", () => ({
  usePlaceSearch: (): PlaceSearch => mockPlaceSearch,
}));
jest.mock("../../../src/common/hooks/useUserLocation", () => ({
  useUserLocation: (): UserLocation => ({ status: mockWaiting }),
}));

const DESTINATION: NativeDestination = { name: "강남역", address: "서울 강남구", lat: 37.498, lng: 127.028 };
const PICKED_ORIGIN: RouteOrigin = {
  source: OriginSource.PICKED, position: { lat: 37.55, lng: 126.9 }, name: "서울역"
};

const Stack: ReturnType<typeof createNativeStackNavigator<RootStackParameterList>> =
  createNativeStackNavigator<RootStackParameterList>();

function Blank(): null {
  return null;
}

function OriginSearchOpenedFromRouteComparison({ navigationRef }: {
  navigationRef: NavigationContainerRefWithCurrent<RootStackParameterList>;
}): ReactElement {
  return (
    <NavigationContainer
      ref={navigationRef}
      initialState={{
        routes: [
          { name: "Home" },
          { name: "RouteCompare", params: { destination: DESTINATION, origin: { source: OriginSource.NONE } } },
          { name: "PlaceSearch", params: { mode: PlaceSearchMode.ORIGIN } },
        ],
      }}
    >
      <Stack.Navigator>
        <Stack.Screen name="Home" component={Blank} />
        <Stack.Screen name="RouteCompare" component={Blank} />
        <Stack.Screen name="PlaceSearch" component={PlaceSearchScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const mounted: ReactTestRenderer[] = [];

afterEach(async () => {
  await act(async () => {
    mounted.splice(0).forEach((renderer: ReactTestRenderer) => renderer.unmount());
  });
});

describe("출발지 검색에서 장소를 고른 뒤", () => {
  it("새 경로 비교 화면을 쌓지 않고, 열어 둔 경로 비교 화면으로 돌아가 목적지를 유지한 채 출발지만 바꾼다", async () => {
    const navigationRef: NavigationContainerRefWithCurrent<RootStackParameterList> =
      createNavigationContainerRef<RootStackParameterList>();
    await act(async () => {
      mounted.push(create(<OriginSearchOpenedFromRouteComparison navigationRef={navigationRef} />));
    });

    await act(async () => {
      mockNavigation.goToRouteCompareWithOrigin(PICKED_ORIGIN);
    });

    const routes: { name: string; params?: object }[] = navigationRef.getRootState()?.routes ?? [];
    expect(routes.map((route: { name: string; params?: object; }) => route.name)).toEqual(["Home", "RouteCompare"]);
    expect(routes[1].params).toEqual({ destination: DESTINATION, origin: PICKED_ORIGIN });
  });

  it("키보드의 검색 버튼을 누르면 기다리지 않고 바로 검색한다", async () => {
    const navigationRef: NavigationContainerRefWithCurrent<RootStackParameterList> =
      createNavigationContainerRef<RootStackParameterList>();
    await act(async () => {
      mounted.push(create(<OriginSearchOpenedFromRouteComparison navigationRef={navigationRef} />));
    });

    await act(async () => {
      mounted[0].root.findByType(TextInput).props.onSubmitEditing();
    });

    expect(mockSearchNow).toHaveBeenCalledTimes(1);
  });
});
