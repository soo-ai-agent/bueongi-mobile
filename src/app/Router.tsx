import type { ReactElement } from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import { HomeScreen } from "../home/screens/HomeScreen";
import { ArrivalCompleteScreen } from "../route/screens/ArrivalCompleteScreen";
import { HomeSetupScreen } from "../place/screens/HomeSetupScreen";
import { PlaceSearchScreen } from "../place/screens/PlaceSearchScreen";
import { RouteComparisonScreen } from "../route/screens/RouteComparisonScreen";
import { NavigationScreen } from "../route/screens/NavigationScreen";
import { AppLegalScreen } from "../legal/screens/AppLegalScreen";

import type { RootStackParamList } from "../common/types/navigationTypes";

/** [Native Stack Navigator]
 *  - createNativeStackNavigator 는 화면을 쌓아 이동하는 스택의 `Navigator` 와 `Screen` 컴포넌트를 만든다.
 *    `RootStackParamList` 를 넘기면 화면 이름과 화면별 파라미터를 타입으로 검사한다.
 *  - 공식 문서: https://reactnavigation.org/docs/native-stack-navigator/
 **/
const Stack: ReturnType<typeof createNativeStackNavigator<RootStackParamList>> =
  createNativeStackNavigator<RootStackParamList>();

export function Router(): ReactElement {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        animation: "none",
      }}
    >
      <Stack.Screen name="Home" component={HomeScreen} />
      <Stack.Screen name="Navigation" component={NavigationScreen} />
      <Stack.Screen name="AppLegal" component={AppLegalScreen} />
      <Stack.Screen name="Arrived" component={ArrivalCompleteScreen} />
      <Stack.Screen name="HomeSetup" component={HomeSetupScreen} />
      <Stack.Screen name="PlaceSearch" component={PlaceSearchScreen} />
      <Stack.Screen name="RouteComparison" component={RouteComparisonScreen} />
    </Stack.Navigator>
  );
}
