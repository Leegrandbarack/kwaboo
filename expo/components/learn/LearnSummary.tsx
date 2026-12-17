import { router } from "expo-router";
import { View } from "react-native";

import { PrimaryButton } from "@/components/PrimaryButton";
import { T } from "@/components/T";
import { pathLessons } from "@/lib/curriculum";
import { practiceItems } from "@/lib/learning-rules";
import { useProgress } from "@/lib/progress";
import { useReviewItems } from "@/lib/review";

/** Résumé de progression de l'écran Apprendre ; le chemin des leçons vit dans LearningPath. */
export function LearnSummary() {
  const p = useProgress();
  const toReview = practiceItems(useReviewItems(), Date.now()).length;
  const done = pathLessons.filter((l) => p.completed.includes(l.id)).length;
  const pct = Math.round((done / pathLessons.length) * 100);
  return (
    <View>
      <T v="display">Apprendre</T>
      <View className="mt-item flex-row items-baseline justify-between">
        <T v="label">Niveau {Math.floor(p.xp / 100) + 1}</T>
        <T v="label" className="text-muted-foreground">
          {done} / {pathLessons.length} leçons
        </T>
      </View>
      <View className="mt-stack h-[10px] overflow-hidden rounded-full bg-secondary" accessibilityRole="progressbar" accessibilityValue={{ now: pct, min: 0, max: 100 }}>
        <View className="h-full rounded-full bg-primary" style={{ width: `${pct}%` }} />
      </View>
      <PrimaryButton
        className="mt-inset"
        tone="quiet"
        disabled={toReview === 0}
        label={toReview > 0 ? `S'entraîner · ${toReview} à revoir` : "Rien à revoir pour l'instant"}
        onPress={() => router.push("/practice")}
      />
    </View>
  );
}
