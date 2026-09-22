import { Stack } from "expo-router";
import { SafeAreaProvider, initialWindowMetrics } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { colors } from "../common/lib/theme";
import { ConfirmDialogHost } from "../common/components/modal/ConfirmDialogHost";
import "../share/api/backgroundShareLocation";

// 실패 표시·재시도는 각 화면이 직접 다룬다(안전 앱 — 조용한 자동 재시도로 낡은 경로를 보여 주지 않는다).
const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: false } },
});

export default function RootLayout() {
  return (
    <QueryClientProvider client={queryClient}>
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
    </QueryClientProvider>
  );
}
