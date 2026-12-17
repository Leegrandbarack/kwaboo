import { router } from "expo-router";
import { useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Ayi } from "@/components/Ayi";
import { Icon } from "@/components/Icon";
import { PrimaryButton } from "@/components/PrimaryButton";
import { T } from "@/components/T";
import { Input } from "@/components/ui/Input";
import { tick } from "@/lib/haptics";
import { readable } from "@/lib/layout";
import { keyboardScrollProps } from "@/lib/motion";
import { type Progress, updateProgress } from "@/lib/progress";
import { space } from "@/lib/theme";

const REASONS = [
  { id: "culture", label: "Culture et racines" },
  { id: "family", label: "Famille et proches" },
  { id: "travel", label: "Voyage au Bénin" },
  { id: "work", label: "Travail" },
  { id: "fun", label: "Pour le plaisir" },
];
const LEVELS: { id: Progress["startLevel"]; label: string; sub: string }[] = [
  { id: "beginner", label: "Débutant", sub: "Je pars de zéro" },
  { id: "some", label: "Quelques mots", sub: "Je connais des bases" },
  { id: "intermediate", label: "Intermédiaire", sub: "Je veux progresser" },
];
const GOALS = [
  { xp: 10, label: "Décontracté", sub: "5 min par jour" },
  { xp: 20, label: "Régulier", sub: "10 min par jour" },
  { xp: 30, label: "Sérieux", sub: "15 min par jour" },
  { xp: 60, label: "Intense", sub: "30 min par jour" },
];
const TITLES = ["Pourquoi apprends-tu le fon ?", "Quel est ton niveau ?", "Choisis ton objectif quotidien", "Comment t'appelles-tu ?"];

export default function Onboarding() {
  const insets = useSafeAreaInsets();
  const [step, setStep] = useState(0);
  const [reason, setReason] = useState("culture");
  const [level, setLevel] = useState<Progress["startLevel"]>("beginner");
  const [goal, setGoal] = useState(30);
  const [name, setName] = useState("");
  const last = step === TITLES.length - 1;

  function next() {
    if (!last) return setStep(step + 1);
    updateProgress({ reason, startLevel: level, dailyGoal: goal, username: name.trim() || "Apprenant", onboarded: true, language: "fon" });
    router.replace("/");
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <View className="flex-1 bg-background" style={{ paddingTop: insets.top + space.stack, paddingBottom: insets.bottom + space.inset }}>
        <View className="min-h-[44px] flex-row items-center gap-stack px-margin" style={readable}>
          {step > 0 ? (
            <Pressable accessibilityRole="button" accessibilityLabel="Étape précédente" onPress={() => setStep(step - 1)} className="h-[44px] w-[44px] items-center justify-center rounded-full active:bg-secondary">
              <Icon name="chevron.left" size={20} />
            </Pressable>
          ) : null}
          <View className="h-[10px] flex-1 overflow-hidden rounded-full bg-secondary">
            <View className="h-full rounded-full bg-primary" style={{ width: `${((step + 1) / TITLES.length) * 100}%` }} />
          </View>
        </View>

        <ScrollView className="flex-1" contentContainerStyle={{ ...readable, paddingHorizontal: space.margin, paddingTop: space.group }} keyboardShouldPersistTaps="handled" {...keyboardScrollProps}>
          <View className="flex-row items-end gap-item">
            <Ayi size={84} />
            <T v="title" className="flex-1 pb-stack">
              {TITLES[step]}
            </T>
          </View>
          <View className="mt-group gap-stack">
            {step === 0 ? REASONS.map((r) => <Option key={r.id} label={r.label} selected={reason === r.id} onPress={() => setReason(r.id)} />) : null}
            {step === 1 ? LEVELS.map((l) => <Option key={l.id} label={l.label} sub={l.sub} selected={level === l.id} onPress={() => setLevel(l.id)} />) : null}
            {step === 2 ? GOALS.map((g) => <Option key={g.xp} label={g.label} sub={`${g.sub} · ${g.xp} XP`} selected={goal === g.xp} onPress={() => setGoal(g.xp)} />) : null}
            {step === 3 ? (
              <>
                <Input
                  className="min-h-[56px] text-center font-strong text-[22px]"
                  value={name}
                  onChangeText={setName}
                  placeholder="Ton prénom"
                  maxLength={20}
                  autoComplete="given-name"
                  textContentType="givenName"
                  returnKeyType="done"
                  onSubmitEditing={next}
                  accessibilityLabel="Ton prénom"
                />
                <T v="caption" className="text-center">
                  AYI t&apos;appellera par ce prénom.
                </T>
              </>
            ) : null}
          </View>
        </ScrollView>

        <View className="px-margin" style={readable}>
          <PrimaryButton label={last ? "Commencer l'aventure" : "Continuer"} onPress={next} />
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

function Option({ label, sub, selected, onPress }: { label: string; sub?: string; selected: boolean; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={() => {
        tick();
        onPress();
      }}
      className={`min-h-[56px] justify-center rounded-control border-2 px-inset py-stack ${selected ? "border-primary bg-primary/10" : "border-transparent bg-secondary"}`}
    >
      <T v="strong">{label}</T>
      {sub ? <T v="caption">{sub}</T> : null}
    </Pressable>
  );
}
