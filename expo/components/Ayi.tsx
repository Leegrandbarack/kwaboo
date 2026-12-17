import Svg, { Circle, Ellipse, Path } from "react-native-svg";

import { useThemeColors } from "@/lib/theme";

type Mood = "happy" | "thinking" | "cheer" | "sad";

/** AYI, la mascotte de Kwabo (même dessin que sur le site). */
export function Ayi({ size = 120, mood = "happy" }: { size?: number; mood?: Mood }) {
  const c = useThemeColors();
  const eyeY = mood === "sad" ? 56 : 52;
  const mouth = mood === "sad" ? "M 50 78 Q 70 70 90 78" : mood === "thinking" ? "M 52 76 L 88 76" : "M 48 74 Q 70 92 92 74";
  const dx = mood === "thinking" ? 2 : 0;
  return (
    <Svg viewBox="0 0 140 140" width={size} height={size} accessibilityLabel="AYI, la mascotte de Kwabo">
      <Circle cx="70" cy="70" r="62" fill={c.gold} opacity={0.25} />
      <Ellipse cx="70" cy="80" rx="48" ry="46" fill="#16a34a" />
      <Ellipse cx="70" cy="92" rx="32" ry="28" fill="#fbf8ec" />
      <Path d="M50 100 Q70 108 90 100" stroke={c.gold} strokeWidth="3" fill="none" strokeLinecap="round" />
      <Path d="M54 110 Q70 116 86 110" stroke="#ef4444" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      <Circle cx="56" cy={eyeY} r="7" fill="#ffffff" />
      <Circle cx="84" cy={eyeY} r="7" fill="#ffffff" />
      <Circle cx={57 + dx} cy={eyeY + 1} r="3.5" fill="#1a1a1a" />
      <Circle cx={85 + dx} cy={eyeY + 1} r="3.5" fill="#1a1a1a" />
      <Circle cx={58 + dx} cy={eyeY} r="1.2" fill="#ffffff" />
      <Circle cx="46" cy="66" r="4" fill="#f4a3a0" opacity={0.6} />
      <Circle cx="94" cy="66" r="4" fill="#f4a3a0" opacity={0.6} />
      <Path d={mouth} stroke="#1a1a1a" strokeWidth="3" fill="none" strokeLinecap="round" />
      <Path d="M62 30 Q70 12 78 30" stroke={c.gold} strokeWidth="5" fill="none" strokeLinecap="round" />
      <Circle cx="70" cy="20" r="4" fill={c.gold} />
    </Svg>
  );
}
