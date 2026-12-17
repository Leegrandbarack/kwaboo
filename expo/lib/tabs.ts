import type { AndroidSymbol, SFSymbol } from "expo-symbols";

import { palette } from "./theme";

type Tab = { name: string; title: string; sf: { default: SFSymbol; selected: SFSymbol }; md: AndroidSymbol; web: AndroidSymbol };

export const tabs: Tab[] = [
  { name: "index", title: "Accueil", sf: { default: "house", selected: "house.fill" }, md: "home", web: "home" },
  { name: "learn", title: "Apprendre", sf: { default: "map", selected: "map.fill" }, md: "map", web: "map" },
  { name: "translate", title: "Traduction", sf: { default: "character.bubble", selected: "character.bubble.fill" }, md: "translate", web: "translate" },
  { name: "profile", title: "Profil", sf: { default: "person", selected: "person.fill" }, md: "person", web: "person" },
];

export const accent = palette.light.primary;
export const accentTint = "#d7efdf";
