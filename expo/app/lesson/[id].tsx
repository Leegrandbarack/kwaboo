import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { FlatList, Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Ayi } from "@/components/Ayi";
import { ExercisePlayer } from "@/components/exercises/ExercisePlayer";
import { Icon } from "@/components/Icon";
import { PrimaryButton } from "@/components/PrimaryButton";
import { SpeakButton } from "@/components/SpeakButton";
import { T } from "@/components/T";
import { fonAlphabet } from "@/lib/alphabet";
import { getLesson } from "@/lib/curriculum";
import { readable } from "@/lib/layout";
import { space } from "@/lib/theme";

export default function LessonScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const found = getLesson(id);
  const [started, setStarted] = useState(false);

  if (!found || found.lesson.exercises.length === 0) {
    return (
      <View className="flex-1 items-center justify-center bg-background px-margin" style={{ paddingTop: insets.top, paddingBottom: insets.bottom + space.inset }}>
        <Ayi size={120} mood="thinking" />
        <T v="title" className="mt-inset text-center">
          {found ? found.lesson.title : "Leçon introuvable"}
        </T>
        <T v="body" className="mt-stack text-center text-muted-foreground">
          Le contenu de cette leçon arrive bientôt.
        </T>
        <PrimaryButton className="mt-group self-stretch" style={readable} label="Retour au parcours" onPress={() => router.back()} />
      </View>
    );
  }

  const { lesson } = found;
  if (lesson.id !== "l1" || started) return <ExercisePlayer lessonId={lesson.id} lessonTitle={lesson.title} exercises={lesson.exercises} />;

  return (
    <View className="flex-1 bg-background">
      <FlatList
        data={fonAlphabet}
        keyExtractor={(l) => l.upper}
        contentContainerStyle={{ ...readable, paddingHorizontal: space.margin, paddingTop: insets.top + space.stack, paddingBottom: space.group }}
        ListHeaderComponent={
          <View className="pb-inset">
            <Pressable accessibilityRole="button" accessibilityLabel="Retour" onPress={() => router.back()} className="-ml-stack h-[44px] w-[44px] items-center justify-center rounded-full active:bg-secondary">
              <Icon name="chevron.left" size={20} />
            </Pressable>
            <T v="display" className="mt-stack">
              {lesson.title}
            </T>
            <T v="body" className="mt-stack text-muted-foreground">
              Écoute chaque lettre, puis on s&apos;entraîne. En rouge : les sons propres au fon. En vert : les voyelles nasales.
            </T>
          </View>
        }
        renderItem={({ item, index }) => (
          <View className={`min-h-[56px] flex-row items-center gap-item ${index < fonAlphabet.length - 1 ? "border-b-hairline border-border" : ""}`}>
            <T v="title" className={`w-[64px] ${item.special ? "text-coral" : item.nasal ? "text-primary" : ""}`}>
              {item.upper}
            </T>
            <T v="body" className="flex-1">
              {item.say}
            </T>
            <SpeakButton text={item.say} />
          </View>
        )}
      />
      <View className="border-t-hairline border-border bg-background px-margin pt-item" style={{ paddingBottom: insets.bottom + space.inset }}>
        <PrimaryButton style={readable} label="Commencer" onPress={() => setStarted(true)} />
      </View>
    </View>
  );
}
