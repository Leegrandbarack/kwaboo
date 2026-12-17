import { router } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Ayi } from "@/components/Ayi";
import { Icon } from "@/components/Icon";
import { PrimaryButton } from "@/components/PrimaryButton";
import { SpeakButton } from "@/components/SpeakButton";
import { T } from "@/components/T";
import { Input } from "@/components/ui/Input";
import type { Exercise } from "@/lib/curriculum";
import { impact, success, tick } from "@/lib/haptics";
import { readable } from "@/lib/layout";
import { adaptExercises, correctText, isCorrect, isReady, questionText, xpFor } from "@/lib/learning-rules";
import { keyboardScrollProps } from "@/lib/motion";
import { completeLesson, HEART_REFILL_COST, loseHeart, minutesUntilNextHeart, refillHearts, useProgress } from "@/lib/progress";
import { getSkill, recordAttempt } from "@/lib/review";
import { space, useThemeColors } from "@/lib/theme";

type Props = {
  lessonId: string;
  lessonTitle: string;
  exercises: Exercise[];
  /** Séance d'entraînement : XP réduit, ne compte pas comme leçon du parcours. */
  practice?: boolean;
};

export function ExercisePlayer({ lessonId, lessonTitle, exercises, practice = false }: Props) {
  const insets = useSafeAreaInsets();
  const colors = useThemeColors();
  const progress = useProgress();
  // L'ordre est adapté au niveau de l'élève une fois, à l'ouverture de la séance.
  const [queue, setQueue] = useState<Exercise[]>(() => adaptExercises(exercises, getSkill()));
  const [idx, setIdx] = useState(0);
  const [solved, setSolved] = useState(0);
  const [answer, setAnswer] = useState<unknown>(null);
  const [checked, setChecked] = useState(false);
  const [correct, setCorrect] = useState(false);
  const [mistakes, setMistakes] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [done, setDone] = useState(false);

  const total = exercises.length;
  const ex = queue[idx];
  const id = practice ? "practice" : lessonId;

  if (done) {
    return (
      <View className="flex-1 items-center justify-center bg-[#0f7a36] px-margin" style={{ paddingTop: insets.top, paddingBottom: insets.bottom + space.inset }}>
        <Ayi size={160} mood="cheer" />
        <T v="display" className="mt-inset text-white">
          Awanou !
        </T>
        <T v="body" className="mt-stack text-center text-white">
          Tu as terminé « {lessonTitle} ».
        </T>
        <View className="mt-group flex-row gap-group">
          <DoneFigure value={`+${xpFor(mistakes, practice)}`} label="XP" />
          <DoneFigure value={`${Math.round((total / (total + mistakes)) * 100)} %`} label="Précision" />
          <DoneFigure value={mistakes === 0 ? "+10" : "+5"} label="Gemmes" />
        </View>
        <PrimaryButton className="mt-pause self-stretch" style={readable} tone="onColor" label="Continuer" onPress={() => router.back()} />
      </View>
    );
  }

  if (!ex || (progress.hearts <= 0 && !progress.unlimitedHearts)) {
    const canRefill = progress.gems >= HEART_REFILL_COST;
    return (
      <View className="flex-1 items-center justify-center bg-background px-margin" style={{ paddingTop: insets.top, paddingBottom: insets.bottom + space.inset }}>
        <Ayi size={140} mood="sad" />
        <T v="display" className="mt-inset text-center">
          Plus de cœurs
        </T>
        <T v="body" className="mt-stack text-center text-muted-foreground">
          Un cœur revient dans {minutesUntilNextHeart(progress)} min. Tu as {progress.gems} gemmes.
        </T>
        <PrimaryButton
          className="mt-group self-stretch"
          style={readable}
          disabled={!canRefill}
          label={canRefill ? `Recharger pour ${HEART_REFILL_COST} gemmes` : `Il faut ${HEART_REFILL_COST} gemmes pour recharger`}
          onPress={() => refillHearts()}
        />
        <PrimaryButton className="mt-stack self-stretch" style={readable} tone="quiet" label="Revenir plus tard" onPress={() => router.back()} />
      </View>
    );
  }

  function check() {
    if (!ex) return;
    const ok = isCorrect(ex, answer);
    setChecked(true);
    setCorrect(ok);
    recordAttempt({ question: questionText(ex), answer: correctText(ex), lessonId: id, lessonTitle, exercise: ex }, ok);
    if (ok) {
      success();
      setSolved((n) => n + 1);
    } else {
      impact();
      setMistakes((m) => m + 1);
      loseHeart();
      // Reprise des erreurs : la question revient en fin de séance.
      setQueue((q) => [...q, ex]);
    }
  }

  function next() {
    setChecked(false);
    setAnswer(null);
    setShowHint(false);
    if (idx + 1 >= queue.length) {
      completeLesson(id, xpFor(mistakes, practice), mistakes === 0);
      success();
      setDone(true);
    } else {
      setIdx(idx + 1);
    }
  }

  const hint = (ex.type === "choice" || ex.type === "write") && !checked ? ex.hint : undefined;
  const ready = isReady(ex, answer);

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <View className="flex-1 bg-background" style={{ paddingTop: insets.top }}>
        <View className="min-h-[52px] flex-row items-center gap-stack px-item" style={readable}>
          <Pressable accessibilityRole="button" accessibilityLabel="Quitter la séance" onPress={() => router.back()} className="h-[44px] w-[44px] items-center justify-center rounded-full active:bg-secondary">
            <Icon name="xmark" size={20} color={colors.mutedForeground} />
          </Pressable>
          <View className="h-[12px] flex-1 overflow-hidden rounded-full bg-secondary" accessibilityRole="progressbar" accessibilityValue={{ now: solved, min: 0, max: total }}>
            <View className="h-full rounded-full bg-primary" style={{ width: `${total ? (solved / total) * 100 : 0}%` }} />
          </View>
          <View className="min-w-[44px] flex-row items-center justify-end gap-inline pr-stack">
            <Icon name="heart.fill" size={20} color={colors.coral} />
            <T v="strong" className="text-coral">
              {progress.unlimitedHearts ? "∞" : progress.hearts}
            </T>
          </View>
        </View>

        <ScrollView
          className="flex-1"
          contentContainerStyle={{ ...readable, paddingHorizontal: space.margin, paddingTop: space.inset, paddingBottom: space.group }}
          keyboardShouldPersistTaps="handled"
          {...keyboardScrollProps}
        >
          <T v="caption">{ex.prompt}</T>
          <Body key={idx} ex={ex} answer={answer} setAnswer={setAnswer} disabled={checked} />
          {hint ? (
            <Pressable accessibilityRole="button" onPress={() => setShowHint((s) => !s)} className="mt-inset min-h-[44px] flex-row items-center gap-stack self-start active:opacity-60">
              <Icon name="lightbulb" size={18} color={colors.mutedForeground} />
              <T v="label" className="text-muted-foreground">
                {showHint ? "Cacher l'indice" : "Indice d'AYI"}
              </T>
            </Pressable>
          ) : null}
          {hint && showHint ? (
            <View className="mt-stack flex-row items-end gap-item">
              <Ayi size={64} mood="thinking" />
              <View className="flex-1 rounded-card bg-secondary p-inset">
                <T v="body">{hint}</T>
              </View>
            </View>
          ) : null}
        </ScrollView>

        <View className={checked ? (correct ? "bg-primary/15" : "bg-destructive/10") : ""} style={{ paddingBottom: insets.bottom + space.inset, paddingTop: space.inset }}>
          <View className="px-margin" style={readable}>
            {checked ? (
              <View className="mb-item">
                <T v="strong" className={correct ? "text-primary" : "text-destructive"}>
                  {correct ? "Awanou ! Bravo !" : "Pas tout à fait…"}
                </T>
                {correct ? null : <T v="body">Bonne réponse : {correctText(ex)}</T>}
              </View>
            ) : null}
            {checked ? (
              <PrimaryButton tone={correct ? "primary" : "destructive"} label="Continuer" onPress={next} />
            ) : (
              <PrimaryButton disabled={!ready} label="Vérifier" onPress={check} />
            )}
          </View>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

function DoneFigure({ value, label }: { value: string; label: string }) {
  return (
    <View className="items-center">
      <T v="title" className="text-white">
        {value}
      </T>
      <T v="caption" className="text-white">
        {label}
      </T>
    </View>
  );
}

type BodyProps = { ex: Exercise; answer: unknown; setAnswer: (v: unknown) => void; disabled: boolean };

function Body({ ex, answer, setAnswer, disabled }: BodyProps) {
  const pick = { answer, setAnswer, disabled };
  switch (ex.type) {
    case "choice":
      return (
        <>
          <T v="display" className="mb-margin mt-stack">
            {ex.question}
          </T>
          <Choices options={ex.options} {...pick} />
        </>
      );
    case "translate":
      return (
        <>
          <T v="strong" className="mt-stack">
            Traduis {ex.to === "fon" ? "en fon" : "en français"}
          </T>
          <T v="display" className="mb-margin mt-stack">
            {ex.from}
          </T>
          <Choices options={ex.choices} {...pick} />
        </>
      );
    case "listen":
      return (
        <>
          <T v="title" className="mt-stack">
            {ex.question}
          </T>
          <View className="my-margin items-center">
            <SpeakButton text={ex.audioText} large />
          </View>
          <Choices options={ex.options} {...pick} />
        </>
      );
    case "write":
      return (
        <>
          <T v="title" className="mb-margin mt-stack">
            {ex.question}
          </T>
          <Input
            className="min-h-[56px] font-strong text-[22px]"
            editable={!disabled}
            value={typeof answer === "string" ? answer : ""}
            onChangeText={setAnswer}
            placeholder="Écris ta réponse"
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="off"
            accessibilityLabel="Ta réponse"
          />
        </>
      );
    case "fill":
      return (
        <>
          <T v="title" className="mt-stack">
            {ex.sentence}
          </T>
          {ex.translation ? <T v="body" className="mt-inline text-muted-foreground">« {ex.translation} »</T> : null}
          <View className="mt-margin">
            <Choices options={ex.options} {...pick} />
          </View>
        </>
      );
    case "image":
      return (
        <>
          <T v="title" className="mb-margin mt-stack">
            {ex.question}
          </T>
          <Choices options={ex.options.map((o) => o.label)} labels={ex.options.map((o) => `${o.emoji}  ${o.label}`)} {...pick} />
        </>
      );
    case "order":
      return <Order ex={ex} {...pick} />;
    case "match":
      return <Match ex={ex} {...pick} />;
  }
}

function OptionButton({ label, selected, dimmed, disabled, onPress }: { label: string; selected?: boolean; dimmed?: boolean; disabled?: boolean; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: !!selected, disabled: !!disabled }}
      disabled={disabled}
      onPress={() => {
        tick();
        onPress();
      }}
      className={`min-h-[52px] justify-center rounded-control border-2 px-inset py-stack ${selected ? "border-primary bg-primary/10" : "border-border bg-card active:bg-secondary"} ${dimmed ? "opacity-40" : ""}`}
    >
      <T v="strong" className={selected ? "text-primary" : ""}>
        {label}
      </T>
    </Pressable>
  );
}

function Choices({ options, labels, answer, setAnswer, disabled }: { options: string[]; labels?: string[]; answer: unknown; setAnswer: (v: unknown) => void; disabled: boolean }) {
  return (
    <View className="gap-stack">
      {options.map((o, i) => (
        <OptionButton key={o} label={labels?.[i] ?? o} selected={answer === o} disabled={disabled} onPress={() => setAnswer(o)} />
      ))}
    </View>
  );
}

function shuffled<T>(list: T[]): T[] {
  const r = [...list];
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [r[i], r[j]] = [r[j]!, r[i]!];
  }
  return r;
}

function Order({ ex, answer, setAnswer, disabled }: BodyProps & { ex: Extract<Exercise, { type: "order" }> }) {
  const picked = Array.isArray(answer) ? (answer as string[]) : [];
  const words = useMemo(() => shuffled(ex.words), [ex.words]);
  const left = [...picked];
  const available = words.filter((w) => {
    const i = left.indexOf(w);
    if (i < 0) return true;
    left.splice(i, 1);
    return false;
  });
  return (
    <>
      <T v="strong" className="mt-stack">
        Reconstruis la phrase
      </T>
      <T v="body" className="mt-inline text-muted-foreground">
        « {ex.french} »
      </T>
      <View className="mt-inset min-h-[72px] flex-row flex-wrap gap-stack rounded-card bg-secondary p-stack">
        {picked.map((w, i) => (
          <OptionButton key={`${w}-${i}`} label={w} disabled={disabled} onPress={() => setAnswer(picked.filter((_, j) => j !== i))} />
        ))}
      </View>
      <View className="mt-margin flex-row flex-wrap gap-stack">
        {available.map((w, i) => (
          <OptionButton key={`${w}-${i}`} label={w} disabled={disabled} onPress={() => setAnswer([...picked, w])} />
        ))}
      </View>
    </>
  );
}

function Match({ ex, answer, setAnswer, disabled }: BodyProps & { ex: Extract<Exercise, { type: "match" }> }) {
  const matches = (answer ?? {}) as Record<string, string>;
  const [active, setActive] = useState<string | null>(null);
  const right = useMemo(() => shuffled(ex.pairs.map((p) => p.fon)), [ex.pairs]);
  const used = Object.values(matches);
  useEffect(() => setActive(null), [ex]);

  function pickLeft(fr: string) {
    if (matches[fr]) {
      const rest = { ...matches };
      delete rest[fr];
      setAnswer(rest);
      setActive(null);
    } else setActive(fr);
  }

  return (
    <>
      <T v="strong" className="mb-inset mt-stack">
        Touche un élément à gauche, puis sa paire à droite
      </T>
      <View className="flex-row gap-item">
        <View className="flex-1 gap-stack">
          {ex.pairs.map((p) => (
            <OptionButton
              key={p.fr}
              label={matches[p.fr] ? `${p.fr} → ${matches[p.fr]}` : p.fr}
              selected={active === p.fr || !!matches[p.fr]}
              disabled={disabled}
              onPress={() => pickLeft(p.fr)}
            />
          ))}
        </View>
        <View className="flex-1 gap-stack">
          {right.map((fon) => (
            <OptionButton
              key={fon}
              label={fon}
              dimmed={used.includes(fon)}
              disabled={disabled || used.includes(fon) || !active}
              onPress={() => {
                if (!active) return;
                setAnswer({ ...matches, [active]: fon });
                setActive(null);
              }}
            />
          ))}
        </View>
      </View>
    </>
  );
}
