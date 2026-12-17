import { router } from "expo-router";
import type { ReactElement } from "react";
import { Pressable, SectionList, View, type ViewStyle } from "react-native";

import { Icon } from "@/components/Icon";
import { T } from "@/components/T";
import { useToast } from "@/components/ui/Toast";
import { pathLessons, sections, unitLessons } from "@/lib/curriculum";
import { impact } from "@/lib/haptics";
import { useProgress } from "@/lib/progress";
import { useThemeColors } from "@/lib/theme";

type PathLesson = ReturnType<typeof unitLessons>[number];

const path = sections.flatMap((level) =>
  level.units.map((unit, i) => ({ key: unit.id, level: i === 0 ? level.title : undefined, unit, data: unitLessons(unit) })),
);

/** Le chemin des leçons : niveaux, unités, puis une ligne par leçon avec son état. */
export function LearningPath({ header, contentContainerStyle }: { header: ReactElement; contentContainerStyle: ViewStyle }) {
  const p = useProgress();
  const colors = useThemeColors();
  const toast = useToast();
  const currentId = pathLessons.find((l) => !p.completed.includes(l.id))?.id;

  function open(lesson: PathLesson, locked: boolean) {
    if (locked) {
      impact();
      toast.show({ message: "Termine d'abord la leçon précédente." });
      return;
    }
    router.push({ pathname: "/lesson/[id]", params: { id: lesson.id } });
  }

  return (
    <SectionList
      className="flex-1 bg-background"
      contentContainerStyle={contentContainerStyle}
      sections={path}
      keyExtractor={(l) => l.id}
      stickySectionHeadersEnabled={false}
      ListHeaderComponent={header}
      renderSectionHeader={({ section }) => {
        const done = section.data.filter((l) => p.completed.includes(l.id)).length;
        return (
          <View className="mt-group pb-stack">
            {section.level ? (
              <T v="title" className="mb-item text-primary">
                {section.level}
              </T>
            ) : null}
            <View className="flex-row items-baseline gap-stack">
              <T v="strong" className="flex-1">
                {section.unit.title}
              </T>
              <T v="caption">
                {done} / {section.data.length}
              </T>
            </View>
            <T v="caption">{section.unit.objective}</T>
          </View>
        );
      }}
      renderItem={({ item, index, section }) => {
        const done = p.completed.includes(item.id);
        const current = item.id === currentId;
        const locked = !done && !current;
        const state = done ? "Terminée" : current ? (item.exercises.length ? "À faire maintenant" : "Bientôt disponible") : "Verrouillée";
        return (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`${item.title}. ${state}`}
            onPress={() => open(item, locked)}
            className="min-h-[64px] flex-row items-center gap-item active:opacity-60"
          >
            <View className={`h-[44px] w-[44px] items-center justify-center rounded-full ${done ? "bg-primary" : current ? "bg-gold" : "bg-secondary"}`}>
              <Icon
                name={done ? "checkmark" : current ? "play.fill" : "lock.fill"}
                size={done || current ? 20 : 16}
                color={done ? colors.primaryForeground : current ? colors.goldForeground : colors.mutedForeground}
              />
            </View>
            <View className={`flex-1 justify-center self-stretch py-stack ${index < section.data.length - 1 ? "border-b-hairline border-border" : ""}`}>
              <T v="label" className={locked ? "text-muted-foreground" : ""}>
                {item.title}
              </T>
              <T v="caption" className={current ? "text-primary" : ""}>
                {current ? state : item.objective}
              </T>
            </View>
          </Pressable>
        );
      }}
    />
  );
}
