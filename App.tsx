import { useEffect, useState } from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import {
  SafeAreaProvider,
  initialWindowMetrics,
} from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { OnboardingScreen } from "./src/features/onboarding/screens/OnboardingScreen";
import { HomeScreen } from "./src/features/home/screens/HomeScreen";
import { EmergencyContactScreen } from "./src/features/emergency/screens/EmergencyContactScreen";
import { SavedPlacesScreen } from "./src/features/place/screens/SavedPlacesScreen";
import { ArrivalCompleteScreen } from "./src/features/route/screens/ArrivalCompleteScreen";
import { ConfirmLocationScreen } from "./src/features/route/screens/ConfirmLocationScreen";
import { PlaceSearchScreen } from "./src/features/place/screens/PlaceSearchScreen";
import { RouteComparisonScreen } from "./src/features/route/screens/RouteComparisonScreen";
import { RouteDetailScreen } from "./src/features/route/screens/RouteDetailScreen";
import { NavigationScreen } from "./src/features/route/screens/NavigationScreen";
import { SplashScreen } from "./src/shared/components/SplashScreen";
import { colors } from "./src/shared/lib/theme";
import { hasSeenOnboarding, markOnboardingSeen } from "./src/shared/lib/storage";
import type { RootStackParamList } from "./src/features/route/types/navigationTypes";
import "./src/features/share/api/backgroundShareLocation";
export type { RootStackParamList } from "./src/features/route/types/navigationTypes";

const Stack = createNativeStackNavigator<RootStackParamList>();
const SPLASH_DURATION_MS = 3_000;

export default function App() {
  const [initialRoute, setInitialRoute] = useState<keyof RootStackParamList | "">("");

  useEffect(() => {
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
          <Stack.Screen name="Home" component={HomeScreen} />
          <Stack.Screen name="Navigation" component={NavigationScreen} />
          <Stack.Screen
            name="EmergencyContacts"
            component={EmergencyContactScreen}
          />
          <Stack.Screen name="SavedPlaces" component={SavedPlacesScreen} />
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
    </SafeAreaProvider>
  );
}
