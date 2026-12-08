import type { ReactElement } from "react";
import { createNativeStackNavigator, type NativeStackScreenProps } from "@react-navigation/native-stack";
import type { RootStackParamList } from "../../common/types/navigationTypes";
import { AppLegalScreen } from "../../legal/screens/AppLegalScreen";
import { EntryStep } from "../enums/entryStep";
import { useEntryFlow, type EntryFlow, type EntryFlowStart } from "../hooks/useEntryFlow";
import { AdTrackingScreen } from "./AdTrackingScreen";
import { ConsentScreen } from "./ConsentScreen";
import { PermissionScreen } from "./PermissionScreen";

/**
 * 공식문서: 조건에 따라 등록하는 화면을 바꾸면 수동 navigate 없이 자동으로 넘어갑니다
 * https://reactnavigation.org/docs/auth-flow/
 */
const Stack: ReturnType<typeof createNativeStackNavigator<RootStackParamList>> =
  createNativeStackNavigator<RootStackParamList>();

interface Props extends EntryFlowStart {
  children: ReactElement;
}

export function EntryStack({ children, ...start }: Props): ReactElement {
  const {
    entryStep, canReturnToLocation, finishLocation, askLocationLater, goBackToLocation, finishConsent,
    finishAdTracking
  }: EntryFlow = useEntryFlow(start);

  const makeScreens = (step: Exclude<EntryStep, EntryStep.MAIN>): ReactElement => {
    switch (step) {
      case EntryStep.LOCATION_PERMISSION:
        return (
          <Stack.Screen name="LocationPermission">
            {() => <PermissionScreen onDone={finishLocation} onLater={askLocationLater} />}
          </Stack.Screen>
        );
      case EntryStep.CONSENT:
        return (
          <>
            <Stack.Screen name="Consent">
              {(screen: NativeStackScreenProps<RootStackParamList, "Consent">) => (
                <ConsentScreen
                  canGoBack={canReturnToLocation}
                  onBack={goBackToLocation}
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
      default: {
        const unhandled: never = step;
        return unhandled;
      }
    }
  };

  if (entryStep === EntryStep.MAIN) {
    return children;
  }

  return (
    <Stack.Navigator screenOptions={{ headerShown: false, animation: "none" }}>
      {makeScreens(entryStep)}
    </Stack.Navigator>
  );
}
