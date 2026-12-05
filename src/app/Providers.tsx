import type { ReactNode } from "react";
import { SafeAreaProvider, initialWindowMetrics } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ColorsContext, darkColors } from "../common/lib/theme";

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: false } },
});

export function Providers({ children }: { children: ReactNode }) {
  return (
    <QueryClientProvider client={queryClient}>
      <SafeAreaProvider initialMetrics={initialWindowMetrics}>
        <ColorsContext.Provider value={darkColors}>
          <StatusBar style="light" />
          {children}
        </ColorsContext.Provider>
      </SafeAreaProvider>
    </QueryClientProvider>
  );
}
