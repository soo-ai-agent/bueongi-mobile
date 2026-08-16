import { useEffect, useState } from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import {
  SafeAreaProvider,
  initialWindowMetrics,
} from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { OnboardingScreen } from "./src/screens/onboarding/OnboardingScreen";
import { HomeScreen } from "./src/screens/home/HomeScreen";
import { EmergencyContactScreen } from "./src/screens/emergency/EmergencyContactScreen";
import { SavedPlacesScreen } from "./src/screens/place/SavedPlacesScreen";
import { ArrivalCompleteScreen } from "./src/screens/route/ArrivalCompleteScreen";
import { ConfirmLocationScreen } from "./src/screens/route/ConfirmLocationScreen";
import { PlaceSearchScreen } from "./src/screens/place/PlaceSearchScreen";
import { RouteComparisonScreen } from "./src/screens/route/RouteComparisonScreen";
import { RouteDetailScreen } from "./src/screens/route/RouteDetailScreen";
import { NavigationScreen } from "./src/screens/route/NavigationScreen";
import { SplashScreen } from "./src/components/common/SplashScreen";
import { colors } from "./src/lib/common/theme";
import { hasSeenOnboarding, markOnboardingSeen } from "./src/lib/common/storage";
import type { RootStackParamList } from "./src/types/route/navigationTypes";
import "./src/api/share/backgroundShareLocation";
export type { RootStackParamList } from "./src/types/route/navigationTypes";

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
