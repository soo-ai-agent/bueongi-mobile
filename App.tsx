import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import {
  SafeAreaProvider,
  initialWindowMetrics,
} from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { OnboardingScreen } from "./src/onboarding/screens/OnboardingScreen";
import { HomeScreen } from "./src/home/screens/HomeScreen";
import { EmergencyContactScreen } from "./src/emergency/screens/EmergencyContactScreen";
import { SavedPlacesScreen } from "./src/place/screens/SavedPlacesScreen";
import { ArrivalCompleteScreen } from "./src/route/screens/ArrivalCompleteScreen";
import { ConfirmLocationScreen } from "./src/route/screens/ConfirmLocationScreen";
import { PlaceSearchScreen } from "./src/place/screens/PlaceSearchScreen";
import { RouteComparisonScreen } from "./src/route/screens/RouteComparisonScreen";
import { RouteDetailScreen } from "./src/route/screens/RouteDetailScreen";
import { NavigationScreen } from "./src/route/screens/NavigationScreen";
import { SplashScreen } from "./src/common/components/layout/SplashScreen";
import { colors } from "./src/common/lib/theme";
import { markOnboardingSeen } from "./src/common/lib/storage";
import type { RootStackParamList } from "./src/common/types/navigationTypes";
import "./src/share/api/backgroundShareLocation";
import { AppLegalScreen } from "./src/legal/screens/AppLegalScreen";
import { ConfirmDialogHost } from "./src/common/components/modal/ConfirmDialogHost";
import { useAppStartup, type AppStartup } from "./src/common/hooks/useAppStartup";
export type { RootStackParamList } from "./src/common/types/navigationTypes";

const Stack = createNativeStackNavigator<RootStackParamList>();

/**
 * 하단 탭 3화면(홈·자주 가는 곳·내 정보)과 경로 선택은 push 의 좌우 슬라이드가 어색하다 —
 * 전환·복귀가 전부 크로스페이드로 붙게 화면 단위로 지정한다(그 외 과업 흐름 화면은 슬라이드 유지).
 */
const FADE_SCREEN_OPTIONS = { animation: "fade" } as const;

export default function App() {
  const startup: AppStartup = useAppStartup();

  // 서버 정보를 받기 전에는 들어가지 않는다 — 못 닿으면 스플래시가 안내와 다시 시도를 띄운다.
  if (!startup.initialRoute) {
    return (
      <SafeAreaProvider initialMetrics={initialWindowMetrics}>
        <StatusBar style="light" />
        <SplashScreen
          infoLine={startup.infoLine}
          serverUnreachable={startup.serverUnreachable}
          onRetry={startup.retry}
        />
      </SafeAreaProvider>
    );
  }

  return (
    <SafeAreaProvider initialMetrics={initialWindowMetrics}>
      <StatusBar style="light" />
      <NavigationContainer>
        <Stack.Navigator
          initialRouteName={startup.initialRoute}
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: colors.bg },
          }}
        >
          <Stack.Screen name="Onboarding">
            {({ navigation }) => (
              <OnboardingScreen
                onComplete={async () => {
                  await markOnboardingSeen();
                  navigation.reset({ index: 0, routes: [{ name: "Home" }] });
                }}
              />
            )}
          </Stack.Screen>
          <Stack.Screen name="Home" component={HomeScreen} options={FADE_SCREEN_OPTIONS} />
          <Stack.Screen name="Navigation" component={NavigationScreen} />
          <Stack.Screen
            name="EmergencyContacts"
            component={EmergencyContactScreen}
            options={FADE_SCREEN_OPTIONS}
          />
          <Stack.Screen name="SavedPlaces" component={SavedPlacesScreen} options={FADE_SCREEN_OPTIONS} />
          <Stack.Screen name="AppLegal" component={AppLegalScreen} />
          <Stack.Screen name="Arrived" component={ArrivalCompleteScreen} />
          <Stack.Screen
            name="ConfirmLocation"
            component={ConfirmLocationScreen}
          />
          <Stack.Screen name="PlaceSearch" component={PlaceSearchScreen} />
          <Stack.Screen
            name="RouteComparison"
            component={RouteComparisonScreen}
            options={FADE_SCREEN_OPTIONS}
          />
          <Stack.Screen name="RouteDetail" component={RouteDetailScreen} />
        </Stack.Navigator>
      </NavigationContainer>
      <ConfirmDialogHost />
    </SafeAreaProvider>
  );
}
