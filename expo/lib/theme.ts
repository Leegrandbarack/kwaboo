import { DarkTheme, DefaultTheme, type Theme } from "expo-router";
import { colorScheme, useColorScheme } from "nativewind";
import { type ColorValue, DynamicColorIOS, Platform, StyleSheet } from "react-native";

export { innerRadius, radius } from "./radius";

// Spacing steps in pt; the same names as the Tailwind spacing tokens.
export const space = { inline: 4, stack: 8, item: 12, inset: 16, margin: 20, group: 32, pause: 48, hero: 96 } as const;

// One device pixel: the width of every separator line (`border-hairline`, `h-hairline` in classes).
export const hairline = StyleSheet.hairlineWidth;

// Hex mirror of the RGB channels in global.css — change a token in both places.
export const palette = {
  light: {
    background: "#fbfcfa",
    foreground: "#12241a",
    card: "#ffffff",
    cardForeground: "#12241a",
    primary: "#11853b",
    primaryForeground: "#ffffff",
    secondary: "#ecf2ed",
    secondaryForeground: "#12241a",
    muted: "#ecf2ed",
    mutedForeground: "#526358",
    destructive: "#c8281e",
    destructiveForeground: "#ffffff",
    border: "#e0e7e2",
    input: "#ecf2ed",
    gold: "#facc15",
    goldForeground: "#3a2e00",
    coral: "#dc3c32",
  },
  dark: {
    background: "#0e1712",
    foreground: "#f2f6f2",
    card: "#17231b",
    cardForeground: "#f2f6f2",
    primary: "#4ade80",
    primaryForeground: "#06250f",
    secondary: "#213026",
    secondaryForeground: "#f2f6f2",
    muted: "#213026",
    mutedForeground: "#a3b3a8",
    destructive: "#ff6b5e",
    destructiveForeground: "#2a0500",
    border: "#2b3b30",
    input: "#213026",
    gold: "#facc15",
    goldForeground: "#3a2e00",
    coral: "#ff7a70",
  },
} as const;

export type ColorScheme = keyof typeof palette;
export type ThemeColors = (typeof palette)[ColorScheme];

// NativeWind's store is what `dark:` utilities read, so hook colors and utilities cannot disagree.
export function useAppColorScheme(): ColorScheme {
  return useColorScheme().colorScheme === "dark" ? "dark" : "light";
}

export function useThemeColors(): ThemeColors {
  return palette[useAppColorScheme()];
}

/**
 * A color with a light and a dark value, for style props on every platform (`DynamicColorIOS` throws on Android).
 *
 * iOS swaps it natively when the appearance changes. Android and web return the value for the scheme at the time
 * of the call, so call it while rendering a component that re-renders on a scheme change (one using `useThemeColors`).
 */
export function dynamicColor(light: string, dark: string): ColorValue {
  if (Platform.OS === "ios") return DynamicColorIOS({ light, dark });
  return colorScheme.get() === "dark" ? dark : light;
}

function navigationTheme(scheme: ColorScheme, base: Theme): Theme {
  const colors = palette[scheme];
  return {
    ...base,
    colors: {
      primary: colors.primary,
      background: colors.background,
      card: colors.card,
      text: colors.foreground,
      border: colors.border,
      notification: colors.destructive,
    },
  };
}

export const navigationThemes: Record<ColorScheme, Theme> = {
  light: navigationTheme("light", DefaultTheme),
  dark: navigationTheme("dark", DarkTheme),
};
