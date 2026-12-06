import { useCallback, useState, type ReactElement } from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import { LocationPermissionScreen } from "../onboarding/screens/LocationPermissionScreen";
import { HomeScreen } from "../home/screens/HomeScreen";
import { GuardianScreen } from "../emergency/screens/GuardianScreen";
import { SavedPlacesScreen } from "../place/screens/SavedPlacesScreen";
import { ArrivalCompleteScreen } from "../route/screens/ArrivalCompleteScreen";
import { ConfirmLocationScreen } from "../route/screens/ConfirmLocationScreen";
import { PlaceSearchScreen } from "../place/screens/PlaceSearchScreen";
import { RouteComparisonScreen } from "../route/screens/RouteComparisonScreen";
import { RouteDetailScreen } from "../route/screens/RouteDetailScreen";
import { NavigationScreen } from "../route/screens/NavigationScreen";
import { AppLegalScreen } from "../legal/screens/AppLegalScreen";

import type { RootStackParamList } from "../common/types/navigationTypes";

/** [Native Stack Navigator]
 *  - createNativeStackNavigator 는 화면을 쌓아 이동하는 스택의 `Navigator` 와 `Screen` 컴포넌트를 만든다.
 *    `RootStackParamList` 를 넘기면 화면 이름과 화면별 파라미터를 타입으로 검사한다.
 *  - 공식 문서: https://reactnavigation.org/docs/native-stack-navigator/
 *  - 위치 권한 분기는 조건부 화면 등록 — 조건이 바뀌면 자동 전환되므로 수동 navigate 하지 않는다.
 *    https://reactnavigation.org/docs/auth-flow/
 **/
const Stack: ReturnType<typeof createNativeStackNavigator<RootStackParamList>> =
  createNativeStackNavigator<RootStackParamList>();

export function Router({ shouldAskLocation }: { shouldAskLocation: boolean }): ReactElement {
  const [isLocationPermissionScreenOpen, setIsLocationPermissionScreenOpen] = useState<boolean>(shouldAskLocation);

  const closeLocationPermissionScreen: () => void = useCallback((): void => {
    setIsLocationPermissionScreenOpen(false);
  }, []);

  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        animation: "none",
      }}
    >
      {isLocationPermissionScreenOpen ? (
        <Stack.Screen name="LocationPermission">
          {() => <LocationPermissionScreen onDone={closeLocationPermissionScreen} />}
        </Stack.Screen>
      ) : (
        <>
          <Stack.Screen name="Home" component={HomeScreen} />
          <Stack.Screen name="Navigation" component={NavigationScreen} />
          <Stack.Screen name="Guardians" component={GuardianScreen} />
          <Stack.Screen name="SavedPlaces" component={SavedPlacesScreen} />
          <Stack.Screen name="AppLegal" component={AppLegalScreen} />
          <Stack.Screen name="Arrived" component={ArrivalCompleteScreen} />
          <Stack.Screen name="ConfirmLocation" component={ConfirmLocationScreen} />
          <Stack.Screen name="PlaceSearch" component={PlaceSearchScreen} />
          <Stack.Screen name="RouteComparison" component={RouteComparisonScreen} />
          <Stack.Screen name="RouteDetail" component={RouteDetailScreen} />
        </>
      )}
    </Stack.Navigator>
  );
}
