import { useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, View } from "react-native";

import { Toggle } from "@/components/native";
import { PrimaryButton } from "@/components/PrimaryButton";
import { T } from "@/components/T";
import { Input } from "@/components/ui/Input";
import { useToast } from "@/components/ui/Toast";
import { pathLessons } from "@/lib/curriculum";
import { tick } from "@/lib/haptics";
import { keyboardScrollProps } from "@/lib/motion";
import { getProgress, resetProgress, updateProgress, useProgress } from "@/lib/progress";
import { useTabScreenPadding } from "@/lib/screen";

const AVATARS = ["🧑🏾", "👨🏾", "👩🏾", "🧑🏿", "👨🏿", "👩🏿", "🦁", "🐘", "🐆", "🦓", "🦒", "🦅"];
const GOALS = [
  { xp: 10, label: "Décontracté" },
  { xp: 20, label: "Régulier" },
  { xp: 30, label: "Sérieux" },
  { xp: 60, label: "Intense" },
];

export default function Profile() {
  const p = useProgress();
  const toast = useToast();
  const [name, setName] = useState(p.username);
  const padding = useTabScreenPadding();
  const done = pathLessons.filter((l) => p.completed.includes(l.id)).length;

  function reset() {
    const before = getProgress();
    resetProgress();
    toast.show({ message: "Progression remise à zéro", action: { label: "Annuler", onPress: () => updateProgress(before) } });
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <ScrollView className="flex-1 bg-background" contentContainerStyle={padding} keyboardShouldPersistTaps="handled" {...keyboardScrollProps}>
        <View className="flex-row items-center gap-inset">
          <Text style={{ fontSize: 64, lineHeight: 78 }} accessibilityLabel="Ton avatar">
            {p.avatar}
          </Text>
          <View className="flex-1">
            <T v="display">{p.username}</T>
            <T v="caption">Fɔngbè · Niveau {Math.floor(p.xp / 100) + 1}</T>
          </View>
        </View>

        <View className="mt-group flex-row">
          <Stat value={p.streak} label="série" />
          <Stat value={p.xp} label="XP" />
          <Stat value={`${done}/${pathLessons.length}`} label="leçons" />
          <Stat value={p.gems} label="gemmes" />
        </View>

        <T v="title" className="mt-pause">
          Ton prénom
        </T>
        <Input
          className="mt-item font-ui"
          value={name}
          onChangeText={setName}
          onEndEditing={() => updateProgress({ username: name.trim() || "Apprenant" })}
          maxLength={20}
          autoComplete="given-name"
          textContentType="givenName"
          returnKeyType="done"
          accessibilityLabel="Ton prénom"
        />

        <T v="title" className="mt-group">
          Avatar
        </T>
        <View className="mt-item flex-row flex-wrap gap-stack">
          {AVATARS.map((a) => (
            <Pressable
              key={a}
              accessibilityRole="button"
              accessibilityLabel={`Avatar ${a}`}
              accessibilityState={{ selected: p.avatar === a }}
              onPress={() => {
                tick();
                updateProgress({ avatar: a });
              }}
              className={`h-[52px] w-[52px] items-center justify-center rounded-control border-2 ${p.avatar === a ? "border-primary bg-primary/10" : "border-transparent bg-secondary"}`}
            >
              <Text style={{ fontSize: 28, lineHeight: 36 }}>{a}</Text>
            </Pressable>
          ))}
        </View>

        <T v="title" className="mt-group">
          Objectif quotidien
        </T>
        <View className="mt-item flex-row flex-wrap gap-stack">
          {GOALS.map((g) => (
            <Pressable
              key={g.xp}
              accessibilityRole="button"
              accessibilityState={{ selected: p.dailyGoal === g.xp }}
              onPress={() => {
                tick();
                updateProgress({ dailyGoal: g.xp });
              }}
              className={`min-h-[52px] min-w-[47%] flex-1 justify-center rounded-control border-2 px-inset ${p.dailyGoal === g.xp ? "border-primary bg-primary/10" : "border-transparent bg-secondary"}`}
            >
              <T v="label">{g.label}</T>
              <T v="caption">{g.xp} XP par jour</T>
            </Pressable>
          ))}
        </View>

        <View className="mt-group">
          <Toggle label="Écoute des mots" detail="Voix française, une approximation du fon" value={p.soundEnabled} onChange={(v) => updateProgress({ soundEnabled: v })} />
        </View>

        <PrimaryButton className="mt-pause" tone="quiet" label="Remettre ma progression à zéro" onPress={reset} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function Stat({ value, label }: { value: number | string; label: string }) {
  return (
    <View className="flex-1">
      <T v="title" style={{ fontVariant: ["tabular-nums"] }}>
        {value}
      </T>
      <T v="caption">{label}</T>
    </View>
  );
}
