import { router } from "expo-router";
import { useState } from "react";
import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Ayi } from "@/components/Ayi";
import { ExercisePlayer } from "@/components/exercises/ExercisePlayer";
import { PrimaryButton } from "@/components/PrimaryButton";
import { T } from "@/components/T";
import type { Exercise } from "@/lib/curriculum";
import { readable } from "@/lib/layout";
import { practiceNow } from "@/lib/review";
import { space } from "@/lib/theme";

export default function Practice() {
  const insets = useSafeAreaInsets();
  // La séance est fixée à l'ouverture : les réponses données pendant la séance ne la modifient pas.
  const [exercises] = useState<Exercise[]>(() => practiceNow(10).flatMap((i) => (i.exercise ? [i.exercise] : [])));

  if (exercises.length === 0) {
    return (
      <View className="flex-1 items-center justify-center bg-background px-margin" style={{ paddingTop: insets.top, paddingBottom: insets.bottom + space.inset }}>
        <Ayi size={120} />
        <T v="title" className="mt-inset text-center">
          Rien à revoir pour l&apos;instant
        </T>
        <T v="body" className="mt-stack text-center text-muted-foreground">
          Termine une leçon : les éléments à renforcer apparaîtront ici.
        </T>
        <PrimaryButton className="mt-group self-stretch" style={readable} label="Retour" onPress={() => router.back()} />
      </View>
    );
  }
  return <ExercisePlayer lessonId="practice" lessonTitle="Entraînement" exercises={exercises} practice />;
}
