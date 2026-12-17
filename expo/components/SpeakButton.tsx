import { Pressable } from "react-native";

import { canSpeak, speak } from "@/lib/speak";
import { useThemeColors } from "@/lib/theme";

import { Icon } from "./Icon";
import { T } from "./T";

/** Lit un texte à voix haute (voix française, approximation du fon). */
export function SpeakButton({ text, large }: { text: string; large?: boolean }) {
  const colors = useThemeColors();
  if (!canSpeak) return large ? <T v="caption">L&apos;écoute sera disponible après la prochaine mise à jour de l&apos;application.</T> : null;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Écouter ${text}`}
      onPress={() => speak(text)}
      className={large ? "h-[88px] w-[88px] items-center justify-center rounded-full bg-primary active:opacity-80" : "h-[44px] w-[44px] items-center justify-center rounded-full bg-secondary active:opacity-70"}
    >
      <Icon name="speaker.wave.2.fill" size={large ? 40 : 20} color={large ? colors.primaryForeground : colors.primary} />
    </Pressable>
  );
}
