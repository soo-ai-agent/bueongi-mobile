import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import {
  SafeAreaProvider,
  initialWindowMetrics,
} from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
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
import {
  useAppStartup,
  type AppStartup,
} from "./src/common/hooks/useAppStartup";
export type { RootStackParamList } from "./src/common/types/navigationTypes";

const Stack = createNativeStackNavigator<RootStackParamList>();

// 실패 표시·재시도는 각 화면이 직접 다룬다(안전 앱 — 조용한 자동 재시도로 낡은 경로를 보여 주지 않는다).
const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: false } },
});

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
    <QueryClientProvider client={queryClient}>
      <SafeAreaProvider initialMetrics={initialWindowMetrics}>
        <StatusBar style="light" />
        <NavigationContainer>
          <Stack.Navigator
            initialRouteName={startup.initialRoute}
            screenOptions={{
              headerShown: false,
              contentStyle: { backgroundColor: colors.bg },
              // 전환 없이 바로 바꾼다 — 좌우로 미는 기본 전환도, 크로스페이드도 쓰지 않는다.
              // 지도(WebView)가 있는 화면은 페이드 중에 한 번 깜빡였다.
              animation: "none",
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
            <Stack.Screen name="Home" component={HomeScreen} />
            <Stack.Screen name="Navigation" component={NavigationScreen} />
            <Stack.Screen
              name="EmergencyContacts"
              component={EmergencyContactScreen}
            />
            <Stack.Screen name="SavedPlaces" component={SavedPlacesScreen} />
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
            />
            <Stack.Screen name="RouteDetail" component={RouteDetailScreen} />
          </Stack.Navigator>
        </NavigationContainer>
        <ConfirmDialogHost />
      </SafeAreaProvider>
    </QueryClientProvider>
  );
}
