import { expect, test } from "bun:test";

import { applyAttempt, currentStrength, DAY, isCorrect, normalizeAnswer, practiceItems, xpFor } from "./learning-rules";

const input = { question: "Ɔ ?", answer: "ɔ", lessonId: "l1", lessonTitle: "Alphabet" };

test("une bonne réponse repousse la révision de 1, 2, 4, 7 puis 14 jours", () => {
  let items = applyAttempt([], input, true, 0);
  const gaps = [items[0]!.dueAt / DAY];
  for (let i = 0; i < 4; i++) {
    const now = items[0]!.dueAt;
    items = applyAttempt(items, input, true, now);
    gaps.push((items[0]!.dueAt - now) / DAY);
  }
  expect(gaps).toEqual([1, 2, 4, 7, 14]);
});

test("une erreur fait revenir l'élément tout de suite et baisse sa force", () => {
  const ok = applyAttempt(applyAttempt([], input, true, 0), input, true, DAY);
  const ko = applyAttempt(ok, input, false, DAY);
  expect(ko[0]!.mastery).toBe(1);
  expect(ko[0]!.dueAt).toBe(DAY);
  expect(ko[0]!.misses).toBe(1);
});

test("la force baisse avec le temps sans révision", () => {
  const item = applyAttempt(applyAttempt([], input, true, 0), input, true, DAY)[0]!;
  expect(currentStrength(item, item.dueAt)).toBe(2);
  expect(currentStrength(item, item.dueAt + 2 * DAY)).toBe(1);
});

test("l'entraînement ne propose que les éléments rejouables, fragiles ou échus", () => {
  const exercise = { type: "write" as const, prompt: "", question: "Ɔ ?", answer: "ɔ" };
  const items = applyAttempt(applyAttempt([], { ...input, exercise }, false, 0), { ...input, question: "sans exercice" }, false, 0);
  expect(practiceItems(items, 0).map((i) => i.question)).toEqual(["Ɔ ?"]);
});

test("l'écriture accepte majuscules, espaces et variantes prévues", () => {
  const ex = { type: "write" as const, prompt: "", question: "", answer: "ɔ", accept: ["Ɔ"] };
  expect(isCorrect(ex, "  Ɔ ")).toBe(true);
  expect(isCorrect(ex, "o")).toBe(false);
  expect(normalizeAnswer(" À  Demain ")).toBe("a demain");
});

test("XP : leçon 20 − 2 par erreur (min. 5), entraînement 10 − 1 (min. 3)", () => {
  expect([xpFor(0, false), xpFor(3, false), xpFor(20, false)]).toEqual([20, 14, 5]);
  expect([xpFor(0, true), xpFor(4, true), xpFor(20, true)]).toEqual([10, 6, 3]);
});
