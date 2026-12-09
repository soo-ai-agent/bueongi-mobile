import { DarkTheme, type Theme } from "@react-navigation/native";
import { QueryClient } from "@tanstack/react-query";
import { colors } from "../common/lib/theme";

export const queryClient: QueryClient = new QueryClient({
  defaultOptions: { queries: { retry: false } },
});

export const navigationTheme: Theme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    primary: colors.primary,
    background: colors.background,
    card: colors.backgroundRaised,
    text: colors.text,
    border: colors.border,
  },
};
