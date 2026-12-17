import { Text, type TextProps } from "react-native";

import { cn } from "@/lib/utils";

const styles = {
  body: "font-ui text-[17px] leading-[24px] text-foreground",
  strong: "font-strong text-[17px] leading-[24px] text-foreground",
  title: "font-display text-[22px] leading-[28px] text-foreground",
  display: "font-display text-[34px] leading-[40px] text-foreground",
  caption: "font-ui text-[13px] leading-[18px] text-muted-foreground",
  label: "font-strong text-[15px] leading-[20px] text-foreground",
};

/** Texte de Kwabo, en Andika. */
export function T({ v = "body", className, ...props }: TextProps & { v?: keyof typeof styles }) {
  return <Text className={cn(styles[v], className)} {...props} />;
}
