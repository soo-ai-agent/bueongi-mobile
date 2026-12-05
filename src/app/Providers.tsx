import type { ReactNode } from "react";
import { SafeAreaProvider, initialWindowMetrics } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { DarkTheme, NavigationContainer, type Theme } from "@react-navigation/native";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ColorsContext, darkColors } from "../common/lib/theme";

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: false } },
});

const navigationTheme: Theme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    primary: darkColors.primary,
    background: darkColors.bg,
    card: darkColors.bgElevated,
    text: darkColors.text,
    border: darkColors.border,
  },
};

export function Providers({ children }: { children: ReactNode }) {
  return (
    <QueryClientProvider client={queryClient}>
      <SafeAreaProvider initialMetrics={initialWindowMetrics}>
        <ColorsContext.Provider value={darkColors}>
          <StatusBar style="light" />
          <NavigationContainer theme={navigationTheme}>{children}</NavigationContainer>
        </ColorsContext.Provider>
      </SafeAreaProvider>
    </QueryClientProvider>
  );
}
