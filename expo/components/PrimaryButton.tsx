import { Pressable, type PressableProps } from "react-native";

import { tick } from "@/lib/haptics";
import { cn } from "@/lib/utils";

import { T } from "./T";

type Props = Omit<PressableProps, "children"> & { label: string; tone?: "primary" | "destructive" | "quiet" | "onColor" };

const tones = {
  primary: ["bg-primary active:opacity-80", "text-primary-foreground"],
  destructive: ["bg-destructive active:opacity-80", "text-destructive-foreground"],
  quiet: ["bg-secondary active:opacity-70", "text-foreground"],
  onColor: ["bg-white active:opacity-80", "text-[#0b5c28]"],
} as const;

/** Bouton principal : pleine largeur, 52 pt de haut. */
export function PrimaryButton({ label, tone = "primary", disabled, className, onPress, ...props }: Props) {
  const [fill, text] = tones[tone];
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={(e) => {
        tick();
        onPress?.(e);
      }}
      className={cn("min-h-[52px] items-center justify-center rounded-control px-margin", disabled ? "bg-muted" : fill, className)}
      {...props}
    >
      <T v="strong" className={disabled ? "text-muted-foreground" : text}>
        {label}
      </T>
    </Pressable>
  );
}
