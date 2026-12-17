import { requireOptionalNativeModule } from "expo";
import { Platform } from "react-native";

import { getProgress } from "./progress";

// Le fon n'a pas de voix de synthèse : on lit avec une voix française, une approximation.
const available = Platform.OS === "web" || !!requireOptionalNativeModule("ExpoSpeech");
const Speech: typeof import("expo-speech") | null = available ? require("expo-speech") : null;

export const canSpeak = available;

export function speak(text: string) {
  if (!Speech || !getProgress().soundEnabled) return;
  Speech.stop();
  Speech.speak(text, { language: "fr-FR", rate: 0.85, pitch: 1.05 });
}
