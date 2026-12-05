import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import { LocationPermissionScreen } from "../onboarding/screens/LocationPermissionScreen";
import { OnboardingScreen } from "../onboarding/screens/OnboardingScreen";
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

import { useColors } from "../common/lib/theme";
import type { RootStackParamList } from "../common/types/navigationTypes";

/** [Native Stack Navigator]
 *  - 공식 문서: https://reactnavigation.org/docs/native-stack-navigator/
 *  - 온보딩 분기는 조건부 화면 등록 — 조건이 바뀌면 자동 전환되므로 수동 navigate 하지 않는다.
 *    https://reactnavigation.org/docs/auth-flow/
 **/
const Stack = createNativeStackNavigator<RootStackParamList>();

export function Router({
  shouldAskLocation,
  isOnboarded,
  onLocationDone,
  onComplete,
}: {
  shouldAskLocation: boolean;
  isOnboarded: boolean;
  onLocationDone: () => void;
  onComplete: () => void;
}) {
  const colors = useColors();
  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.bg },
          animation: "none",
        }}
      >
        {shouldAskLocation ? (
          <Stack.Screen name="LocationPermission">
            {() => <LocationPermissionScreen onDone={onLocationDone} />}
          </Stack.Screen>
        ) : !isOnboarded ? (
          <Stack.Screen name="Onboarding">{() => <OnboardingScreen onComplete={onComplete} />}</Stack.Screen>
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
    </NavigationContainer>
  );
}
