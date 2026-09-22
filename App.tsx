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

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: false } },
});

export default function App() {
  const startup: AppStartup = useAppStartup();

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
