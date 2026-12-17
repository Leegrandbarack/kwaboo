import { useMemo, useState } from "react";
import { FlatList, KeyboardAvoidingView, Platform, Pressable, View } from "react-native";

import { Icon } from "@/components/Icon";
import { SpeakButton } from "@/components/SpeakButton";
import { T } from "@/components/T";
import { Input } from "@/components/ui/Input";
import { dictionary, searchDictionary } from "@/lib/dictionary";
import { tick } from "@/lib/haptics";
import { keyboardScrollProps } from "@/lib/motion";
import { useTabScreenPadding } from "@/lib/screen";
import { useThemeColors } from "@/lib/theme";

export default function Translate() {
  const [query, setQuery] = useState("");
  const [fonFirst, setFonFirst] = useState(true);
  const results = useMemo(() => searchDictionary(query), [query]);
  const colors = useThemeColors();
  const padding = useTabScreenPadding();

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <FlatList
        className="flex-1 bg-background"
        contentContainerStyle={padding}
        data={results}
        keyExtractor={(e) => `${e.fon}|${e.fr}`}
        keyboardShouldPersistTaps="handled"
        {...keyboardScrollProps}
        ListHeaderComponent={
          <View className="pb-item">
            <T v="display">Traduction</T>
            <T v="caption" className="mt-inline">
              {dictionary.length} mots et sons tirés des leçons
            </T>
            <View className="mt-inset flex-row items-center gap-stack">
              <Input
                className="flex-1 font-ui"
                value={query}
                onChangeText={setQuery}
                placeholder={fonFirst ? "Chercher en fon" : "Chercher en français"}
                autoCapitalize="none"
                autoCorrect={false}
                returnKeyType="search"
                accessibilityLabel="Chercher un mot"
              />
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={fonFirst ? "Afficher le français en premier" : "Afficher le fon en premier"}
                onPress={() => {
                  tick();
                  setFonFirst((v) => !v);
                }}
                className="min-h-[44px] flex-row items-center gap-inline rounded-control bg-secondary px-item active:opacity-70"
              >
                <T v="label">{fonFirst ? "Fɔn" : "Fr"}</T>
                <Icon name="arrow.right" size={14} color={colors.primary} />
                <T v="label">{fonFirst ? "Fr" : "Fɔn"}</T>
              </Pressable>
            </View>
          </View>
        }
        ListEmptyComponent={
          <View className="items-center pt-group">
            <T v="strong">Aucun résultat</T>
            <T v="caption" className="mt-inline text-center">
              Essaie un autre mot. Le dictionnaire grandit avec les leçons.
            </T>
          </View>
        }
        renderItem={({ item, index }) => (
          <View className={`min-h-[64px] flex-row items-center gap-item ${index < results.length - 1 ? "border-b-hairline border-border" : ""}`}>
            <View className="flex-1 py-stack">
              <T v="strong">{fonFirst ? item.fon : item.fr}</T>
              <T v="caption">{fonFirst ? item.fr : item.fon}</T>
            </View>
            <SpeakButton text={item.fon} />
          </View>
        )}
      />
    </KeyboardAvoidingView>
  );
}
