import { Stack } from "expo-router";
import { SafeAreaProvider, initialWindowMetrics } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { colors } from "../common/lib/theme";
import { ConfirmDialogHost } from "../common/components/modal/ConfirmDialogHost";
import "../share/api/backgroundShareLocation";

export default function RootLayout() {
  return (
    <SafeAreaProvider initialMetrics={initialWindowMetrics}>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.bg },
          animation: "none",
        }}
      />
      <ConfirmDialogHost />
    </SafeAreaProvider>
  );
}
