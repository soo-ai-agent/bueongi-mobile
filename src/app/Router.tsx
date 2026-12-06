import type { ReactElement } from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import { EntryStep } from "../onboarding/enums/entryStep";
import { useEntryFlow, type EntryFlow, type EntryFlowStart } from "../onboarding/hooks/useEntryFlow";
import { AdTrackingScreen } from "../onboarding/screens/AdTrackingScreen";
import { ConsentScreen } from "../onboarding/screens/ConsentScreen";
import { LocationPermissionScreen } from "../onboarding/screens/LocationPermissionScreen";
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
 *  - 위치 권한, 동의, 광고 추적 안내 분기는 조건부 화면 등록 — 조건이 바뀌면 자동 전환되므로 수동 navigate 하지 않는다.
 *    https://reactnavigation.org/docs/auth-flow/
 **/
const Stack: ReturnType<typeof createNativeStackNavigator<RootStackParamList>> =
  createNativeStackNavigator<RootStackParamList>();

export function Router(start: EntryFlowStart): ReactElement {
  const {
    entryStep, canReturnToLocation, finishLocation, postponeLocation, returnToLocation, finishConsent,
    finishAdTracking
  }: EntryFlow = useEntryFlow(start);

  const renderScreens = (): ReactElement => {
    switch (entryStep) {
      case EntryStep.LOCATION_PERMISSION:
        return (
          <Stack.Screen name="LocationPermission">
            {() => <LocationPermissionScreen onDone={finishLocation} onLater={postponeLocation} />}
          </Stack.Screen>
        );
      case EntryStep.CONSENT:
        return (
          <>
            <Stack.Screen name="Consent">
              {(screen) => (
                <ConsentScreen
                  canGoBack={canReturnToLocation}
                  onBack={returnToLocation}
                  onAgree={finishConsent}
                  onViewTerms={() => screen.navigation.navigate("AppLegal")}
                />
              )}
            </Stack.Screen>
            <Stack.Screen name="AppLegal" component={AppLegalScreen} />
          </>
        );
      case EntryStep.AD_TRACKING:
        return (
          <Stack.Screen name="AdTracking">
            {() => <AdTrackingScreen onDone={finishAdTracking} />}
          </Stack.Screen>
        );
      case EntryStep.MAIN:
        return (
          <>
            <Stack.Screen name="Home" component={HomeScreen} />
            <Stack.Screen name="Navigation" component={NavigationScreen} />
            <Stack.Screen name="AppLegal" component={AppLegalScreen} />
            <Stack.Screen name="Arrived" component={ArrivalCompleteScreen} />
            <Stack.Screen name="HomeSetup" component={HomeSetupScreen} />
            <Stack.Screen name="PlaceSearch" component={PlaceSearchScreen} />
            <Stack.Screen name="RouteComparison" component={RouteComparisonScreen} />
          </>
        );
      default: {
        const unhandled: never = entryStep;
        return unhandled;
      }
    }
  };

  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        animation: "none",
      }}
    >
      {renderScreens()}
    </Stack.Navigator>
  );
}
