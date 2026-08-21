import { useEffect, useState } from "react";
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
import { loadClientId } from "./src/common/lib/clientId";
import { colors } from "./src/common/lib/theme";
import { hasSeenOnboarding, markOnboardingSeen } from "./src/common/lib/storage";
import type { RootStackParamList } from "./src/common/types/navigationTypes";
import "./src/share/api/backgroundShareLocation";
import { AppLegalScreen } from "./src/legal/screens/AppLegalScreen";
import { ConfirmDialogHost } from "./src/common/components/modal/ConfirmDialogHost";
import { warmUpUserLocation } from "./src/common/lib/locationStore";
import { initializeAds } from "./src/common/lib/ads/admob";
export type { RootStackParamList } from "./src/common/types/navigationTypes";

const Stack = createNativeStackNavigator<RootStackParamList>();

/**
 * 하단 탭 3화면(홈·자주 가는 곳·내 정보)과 경로 선택은 push 의 좌우 슬라이드가 어색하다 —
 * 전환·복귀가 전부 크로스페이드로 붙게 화면 단위로 지정한다(그 외 과업 흐름 화면은 슬라이드 유지).
 */
const FADE_SCREEN_OPTIONS = { animation: "fade" } as const;
const SPLASH_DURATION_MS = 3_000;

export default function App() {
  const [initialRoute, setInitialRoute] = useState<keyof RootStackParamList | "">("");

  useEffect(() => {
    // 스플래시가 떠 있는 동안 위치를 미리 데운다 — 홈이 뜨는 순간 지도가 사용자 위치에 있게.
    warmUpUserLocation();
    // 광고 SDK 초기화 — 이걸 안 하면 배너·전면 광고가 요청조차 되지 않는다.
    initializeAds();
    // 익명 관측 id 를 먼저 확보한다 — 이후 모든 API 호출에 X-Client-Id 로 실린다.
    void loadClientId();
    let active: boolean = true;
    Promise.all([
      hasSeenOnboarding(),
      new Promise<void>((resolve) => {
        setTimeout(resolve, SPLASH_DURATION_MS);
      }),
    ]).then(([seen]) => {
      if (active) {
        setInitialRoute(seen ? "Home" : "Onboarding");
      }
    });
    return () => {
      active = false;
    };
  }, []);

  if (!initialRoute) {
    return (
      <SafeAreaProvider initialMetrics={initialWindowMetrics}>
        <StatusBar style="light" />
        <SplashScreen />
      </SafeAreaProvider>
    );
  }

  return (
    <SafeAreaProvider initialMetrics={initialWindowMetrics}>
      <StatusBar style="light" />
      <NavigationContainer>
        <Stack.Navigator
          initialRouteName={initialRoute}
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
