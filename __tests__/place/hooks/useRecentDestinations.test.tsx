import type { ReactElement } from "react";
import { act, create } from "react-test-renderer";
import type { ReactTestRenderer } from "react-test-renderer";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { createNavigationContainerRef, NavigationContainer } from "@react-navigation/native";
import type { NavigationContainerRefWithCurrent } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import type { RootStackParameterList } from "../../../src/common/types/navigationTypes";
import type { NativeDestination } from "../../../src/common/types/types";
import { saveRecentDestination } from "../../../src/place/services/recentDestinations";
import type { RecentPlace } from "../../../src/place/types/place";
import { useRecentDestinations } from "../../../src/place/hooks/useRecentDestinations";

const GANGNAM: NativeDestination = { name: "강남역", address: "서울 강남구", lat: 37.498, lng: 127.028 };

const Stack: ReturnType<typeof createNativeStackNavigator<RootStackParameterList>> =
  createNativeStackNavigator<RootStackParameterList>();

let seen: RecentPlace[] = [];

function RecentsHost(): null {
  seen = useRecentDestinations();
  return null;
}

function Blank(): null {
  return null;
}

function SearchScreenUnderAnotherScreen({ navigationRef }: {
  navigationRef: NavigationContainerRefWithCurrent<RootStackParameterList>;
}): ReactElement {
  return (
    <NavigationContainer ref={navigationRef}>
      <Stack.Navigator>
        <Stack.Screen name="PlaceSearch" component={RecentsHost} />
        <Stack.Screen name="AppLegal" component={Blank} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

beforeEach(async () => {
  await AsyncStorage.clear();
});

const mounted: ReactTestRenderer[] = [];

afterEach(async () => {
  await act(async () => {
    mounted.splice(0).forEach((renderer: ReactTestRenderer) => renderer.unmount());
  });
});

describe("최근 목적지 목록", () => {
  it("다른 화면에서 목적지를 고르고 돌아오면 새 목적지가 보인다", async () => {
    const navigationRef: NavigationContainerRefWithCurrent<RootStackParameterList> =
      createNavigationContainerRef<RootStackParameterList>();
    await act(async () => {
      mounted.push(create(<SearchScreenUnderAnotherScreen navigationRef={navigationRef} />));
    });
    expect(seen).toEqual([]);

    await act(async () => {
      navigationRef.navigate("AppLegal");
    });
    await saveRecentDestination(GANGNAM);
    await act(async () => {
      navigationRef.goBack();
    });

    expect(seen).toEqual([{ ...GANGNAM, visitedLabel: "오늘" }]);
  });
});
