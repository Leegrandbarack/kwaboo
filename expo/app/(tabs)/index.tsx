import { Redirect, router, useFocusEffect } from "expo-router";
import { useCallback } from "react";
import { Pressable, ScrollView, View } from "react-native";

import { Ayi } from "@/components/Ayi";
import { Icon } from "@/components/Icon";
import { PrimaryButton } from "@/components/PrimaryButton";
import { T } from "@/components/T";
import { fonAlphabet } from "@/lib/alphabet";
import { pathLessons } from "@/lib/curriculum";
import { tick } from "@/lib/haptics";
import { practiceItems } from "@/lib/learning-rules";
import { refreshProgress, useProgress } from "@/lib/progress";
import { useReviewItems } from "@/lib/review";
import { useTabScreenPadding } from "@/lib/screen";
import { speak } from "@/lib/speak";
import { useThemeColors } from "@/lib/theme";

const fonSounds = fonAlphabet.filter((l) => l.special || l.nasal);

export default function Home() {
  const p = useProgress();
  const review = useReviewItems();
  const colors = useThemeColors();
  const padding = useTabScreenPadding();
  useFocusEffect(useCallback(() => refreshProgress(), []));

  if (!p.onboarded) return <Redirect href="/onboarding" />;

  const next = pathLessons.find((l) => !p.completed.includes(l.id));
  const position = next ? pathLessons.indexOf(next) + 1 : pathLessons.length;
  const hasContent = !!next && next.exercises.length > 0;
  const toReview = practiceItems(review, Date.now()).length;
  const goalPct = Math.min(100, Math.round((p.todayXp / p.dailyGoal) * 100));

  return (
    <ScrollView className="flex-1 bg-background" contentContainerStyle={padding}>
      <View className="flex-row items-center justify-between">
        <T v="label" className="flex-1 text-muted-foreground">
          Kwabo, {p.username}
        </T>
        <View className="flex-row items-center gap-inline" accessibilityLabel={`${p.unlimitedHearts ? "Cœurs illimités" : `${p.hearts} cœurs`}`}>
          <Icon name="heart.fill" size={20} color={colors.coral} />
          <T v="strong" className="text-coral">
            {p.unlimitedHearts ? "∞" : p.hearts}
          </T>
        </View>
      </View>

      <View className="mt-group flex-row items-end gap-item">
        <View className="flex-1">
          <T v="caption">{next ? `Leçon ${position} sur ${pathLessons.length}` : "Parcours terminé"}</T>
          <T v="display" className="mt-inline">
            {next ? next.title : "Tu as tout terminé"}
          </T>
          <T v="body" className="mt-stack text-muted-foreground">
            {!next ? "Reviens t'entraîner pour garder tes acquis." : hasContent ? next.objective : "Cette leçon arrive bientôt."}
          </T>
        </View>
        <Ayi size={104} mood={hasContent ? "happy" : "thinking"} />
      </View>

      {hasContent && next ? (
        <PrimaryButton
          className="mt-margin"
          label={p.completed.length === 0 ? "Commencer la leçon" : "Continuer"}
          onPress={() => router.push({ pathname: "/lesson/[id]", params: { id: next.id } })}
        />
      ) : (
        <PrimaryButton
          className="mt-margin"
          label={toReview > 0 ? "S'entraîner" : "Voir le parcours"}
          onPress={() => router.push(toReview > 0 ? "/practice" : "/learn")}
        />
      )}

      <View className="mt-group">
        <View className="flex-row items-baseline justify-between">
          <T v="label">Objectif du jour</T>
          <T v="label" className="text-muted-foreground" style={{ fontVariant: ["tabular-nums"] }}>
            {p.todayXp} / {p.dailyGoal} XP
          </T>
        </View>
        <View className="mt-stack h-[10px] overflow-hidden rounded-full bg-secondary" accessibilityRole="progressbar" accessibilityValue={{ now: goalPct, min: 0, max: 100 }}>
          <View className="h-full rounded-full bg-gold" style={{ width: `${goalPct}%` }} />
        </View>
      </View>

      <View className="mt-group flex-row">
        <Figure icon="flame.fill" color={colors.coral} value={p.streak} label={p.streak > 1 ? "jours de série" : "jour de série"} />
        <Figure icon="bolt.fill" color={colors.primary} value={p.xp} label="XP au total" />
        <Figure icon="sparkles" color={colors.foreground} value={p.gems} label="gemmes" />
      </View>

      <T v="title" className="mt-pause">
        Les sons du fon
      </T>
      <T v="caption" className="mt-inline">
        Touche une lettre pour l&apos;entendre.
      </T>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} className="-mx-margin mt-item" contentContainerClassName="gap-stack px-margin">
        {fonSounds.map((l) => (
          <Pressable
            key={l.upper}
            accessibilityRole="button"
            accessibilityLabel={`Lettre ${l.upper}, se prononce ${l.say}`}
            onPress={() => {
              tick();
              speak(l.say);
            }}
            className="min-h-[96px] w-[76px] items-center justify-center rounded-card border-hairline border-border bg-card active:bg-secondary"
          >
            <T v="title" className={l.nasal ? "text-primary" : "text-coral"}>
              {l.upper}
            </T>
            <T v="caption" className="mt-inline">
              {l.say}
            </T>
          </Pressable>
        ))}
      </ScrollView>

      <Pressable
        accessibilityRole="button"
        disabled={toReview === 0}
        onPress={() => router.push("/practice")}
        className="mt-group min-h-[64px] flex-row items-center gap-item rounded-card bg-secondary px-inset active:opacity-70"
      >
        <Icon name="arrow.triangle.2.circlepath" color={toReview > 0 ? colors.primary : colors.mutedForeground} />
        <View className="flex-1">
          <T v="label">S&apos;entraîner</T>
          <T v="caption">{toReview > 0 ? `${toReview} ${toReview > 1 ? "éléments" : "élément"} à revoir` : "Rien à revoir pour l'instant"}</T>
        </View>
        {toReview > 0 ? <Icon name="chevron.right" size={16} color={colors.mutedForeground} /> : null}
      </Pressable>
    </ScrollView>
  );
}

function Figure({ icon, color, value, label }: { icon: "flame.fill" | "bolt.fill" | "sparkles"; color: string; value: number; label: string }) {
  return (
    <View className="flex-1">
      <View className="flex-row items-center gap-inline">
        <Icon name={icon} size={18} color={color} />
        <T v="title" style={{ fontVariant: ["tabular-nums"] }}>
          {value}
        </T>
      </View>
      <T v="caption">{label}</T>
    </View>
  );
}
