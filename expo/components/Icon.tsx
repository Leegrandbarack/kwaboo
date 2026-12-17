import type { SFSymbol } from "expo-symbols";
import { SymbolView } from "expo-symbols";
import type { ColorValue } from "react-native";

import { symbolProps } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";

export function Icon({ name, size = 22, color }: { name: SFSymbol; size?: number; color?: ColorValue }) {
  const colors = useThemeColors();
  return <SymbolView {...symbolProps(name)} size={size} tintColor={color ?? colors.foreground} />;
}
