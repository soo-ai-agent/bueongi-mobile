import type { ReactElement } from "react";
import { act, create } from "react-test-renderer";
import type { ReactTestRenderer } from "react-test-renderer";
import { createNavigationContainerRef, NavigationContainer } from "@react-navigation/native";
import type { NavigationContainerRefWithCurrent } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import type { RootStackParamList } from "../../../src/common/types/navigationTypes";
import { PlaceSearchMode } from "../../../src/common/enums/navigation";
import { OriginSource } from "../../../src/common/enums/route";
import type { NativeDestination, RouteOrigin } from "../../../src/common/types/types";
import { PlaceSearchStatus } from "../../../src/place/enums/placeSearch";
import type { PlaceSearchScreenState } from "../../../src/place/hooks/usePlaceSearchScreen";
import { PlaceSearchScreen } from "../../../src/place/screens/PlaceSearchScreen";

interface OriginNavigation {
  goToRouteComparisonWithOrigin: (origin: RouteOrigin) => void;
}

let mockNavigation: OriginNavigation = { goToRouteComparisonWithOrigin: () => {} };

const mockScreenState: PlaceSearchScreenState = {
  keyword: "", changeKeyword: () => {}, clearKeyword: () => {}, submitKeyword: () => {}, canClearKeyword: false,
  trimmedKeyword: "",
  placeholder: "", saveLabel: "", isSavingPlace: false, recents: [], results: [],
  searchStatus: PlaceSearchStatus.KEYWORD_TOO_SHORT, retry: () => {}, selectPlace: () => Promise.resolve()
};

jest.mock("../../../src/place/hooks/usePlaceSearchScreen", () => ({
  usePlaceSearchScreen: (_params: object | undefined, navigation: OriginNavigation): PlaceSearchScreenState => {
    mockNavigation = navigation;
    return mockScreenState;
  },
}));

const DESTINATION: NativeDestination = { name: "강남역", address: "서울 강남구", lat: 37.498, lng: 127.028 };
const PICKED_ORIGIN: RouteOrigin = {
  source: OriginSource.CHOSEN, position: { lat: 37.55, lng: 126.9 }, name: "서울역"
};

const Stack: ReturnType<typeof createNativeStackNavigator<RootStackParamList>> =
  createNativeStackNavigator<RootStackParamList>();

function Blank(): null {
  return null;
}

function OriginSearchOpenedFromRouteComparison({ navigationRef }: {
  navigationRef: NavigationContainerRefWithCurrent<RootStackParamList>;
}): ReactElement {
  return (
    <NavigationContainer
      ref={navigationRef}
      initialState={{
        routes: [
          { name: "Home" },
          { name: "RouteComparison", params: { destination: DESTINATION, origin: { source: OriginSource.NONE } } },
          { name: "PlaceSearch", params: { mode: PlaceSearchMode.ORIGIN } },
        ],
      }}
    >
      <Stack.Navigator>
        <Stack.Screen name="Home" component={Blank} />
        <Stack.Screen name="RouteComparison" component={Blank} />
        <Stack.Screen name="PlaceSearch" component={PlaceSearchScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const mounted: ReactTestRenderer[] = [];

afterEach(async () => {
  await act(async () => {
    mounted.splice(0).forEach((renderer) => renderer.unmount());
  });
});

describe("출발지 검색에서 장소를 고른 뒤", () => {
  it("새 경로 비교 화면을 쌓지 않고, 열어 둔 경로 비교 화면으로 돌아가 목적지를 유지한 채 출발지만 바꾼다", async () => {
    const navigationRef: NavigationContainerRefWithCurrent<RootStackParamList> =
      createNavigationContainerRef<RootStackParamList>();
    await act(async () => {
      mounted.push(create(<OriginSearchOpenedFromRouteComparison navigationRef={navigationRef} />));
    });

    await act(async () => {
      mockNavigation.goToRouteComparisonWithOrigin(PICKED_ORIGIN);
    });

    const routes: { name: string; params?: object }[] = navigationRef.getRootState()?.routes ?? [];
    expect(routes.map((route) => route.name)).toEqual(["Home", "RouteComparison"]);
    expect(routes[1].params).toEqual({ destination: DESTINATION, origin: PICKED_ORIGIN });
  });
});
