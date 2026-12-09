import type { ReactElement, ReactNode } from "react";
import { SafeAreaProvider, initialWindowMetrics } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { NavigationContainer } from "@react-navigation/native";
import { QueryClientProvider } from "@tanstack/react-query";
import { navigationTheme, queryClient } from "./providerConfiguration";

export function Providers({ children }: { children: ReactNode }): ReactElement {
  return (
    <QueryClientProvider client={queryClient}>
      <SafeAreaProvider initialMetrics={initialWindowMetrics}>
        <StatusBar style="light" />
        <NavigationContainer theme={navigationTheme}>{children}</NavigationContainer>
      </SafeAreaProvider>
    </QueryClientProvider>
  );
}
