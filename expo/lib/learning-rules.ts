import type { Exercise } from "./curriculum";

/**
 * Règles d'apprentissage de Kwabo, sans stockage : les mêmes que sur le site
 * (src/lib/learning.ts et src/lib/review.ts).
 */

export const DAY = 86400000;
/** Intervalle (en jours) avant la prochaine révision, selon la force 0 → 5. */
export const INTERVALS = [0, 1, 2, 4, 7, 14];
export const PERF_WINDOW = 30;

export type ReviewItem = {
  id: string;
  question: string;
  answer: string;
  lessonId: string;
  lessonTitle: string;
  mastery: number;
  dueAt: number;
  misses: number;
  createdAt: number;
  exercise?: Exercise;
  lastSeen?: number;
};

export type AttemptInput = { question: string; answer: string; lessonId: string; lessonTitle: string; exercise?: Exercise };

/** Minuscule, sans espaces superflus, sans accents français simples ni ponctuation. */
export function normalizeAnswer(s: string): string {
  return s
    .toLowerCase()
    .trim()
    .replace(/[àâä]/g, "a")
    .replace(/[èêë]/g, "e")
    .replace(/[îï]/g, "i")
    .replace(/[ôö]/g, "o")
    .replace(/[ùûü]/g, "u")
    .replace(/[.,!?;:«»"']/g, "")
    .replace(/\s+/g, " ");
}

/** Taux de réussite récent (0 → 1). 0,7 par défaut pour un nouvel élève. */
export function skillOf(perf: boolean[]): number {
  if (perf.length < 5) return 0.7;
  return perf.filter(Boolean).length / perf.length;
}

const EASY = new Set(["choice", "match", "image", "translate"]);
const HARD = new Set(["write", "listen", "order", "fill"]);

/** Mélange léger + ajustement de l'aide selon le niveau de l'élève. */
export function adaptExercises(exs: Exercise[], skill: number, random: () => number = Math.random): Exercise[] {
  const list = [...exs];
  for (let i = 0; i < list.length - 1; i += 2) {
    if (random() < 0.5) [list[i], list[i + 1]] = [list[i + 1]!, list[i]!];
  }
  if (skill >= 0.85) {
    const noHint = list.map((e) => ("hint" in e ? ({ ...e, hint: undefined } as Exercise) : e));
    const half = Math.ceil(noHint.length / 2);
    const sortHalf = (part: Exercise[]) => [...part].sort((a, b) => Number(HARD.has(b.type)) - Number(HARD.has(a.type)));
    return [...sortHalf(noHint.slice(0, half)), ...sortHalf(noHint.slice(half))];
  }
  if (skill < 0.6) return [...list].sort((a, b) => Number(EASY.has(b.type)) - Number(EASY.has(a.type)));
  return list;
}

/** Force actuelle, diminuée d'un point par intervalle dépassé sans révision. */
export function currentStrength(it: ReviewItem, now: number): number {
  const overdue = now - it.dueAt;
  if (overdue <= 0) return it.mastery;
  const step = Math.max(1, INTERVALS[it.mastery] ?? 1) * DAY;
  return Math.max(0, it.mastery - Math.floor(overdue / step));
}

/** Nouvelle liste après une tentative : la force monte si juste, baisse si faux. */
export function applyAttempt(items: ReviewItem[], input: AttemptInput, ok: boolean, now: number): ReviewItem[] {
  const id = `${input.lessonId}::${input.question}`.slice(0, 160);
  const prev = items.find((i) => i.id === id);
  const mastery = prev ? (ok ? Math.min(5, currentStrength(prev, now) + 1) : Math.max(0, currentStrength(prev, now) - 1)) : ok ? 1 : 0;
  const next: ReviewItem = {
    id,
    question: input.question,
    answer: input.answer,
    lessonId: input.lessonId,
    lessonTitle: input.lessonTitle,
    createdAt: prev?.createdAt ?? now,
    misses: (prev?.misses ?? 0) + (ok ? 0 : 1),
    mastery,
    lastSeen: now,
    dueAt: prev || ok ? (ok ? now + (INTERVALS[mastery] ?? 14) * DAY : now) : now,
    exercise: input.exercise ?? prev?.exercise,
  };
  return prev ? items.map((i) => (i.id === id ? next : i)) : [...items, next];
}

/** Éléments à revoir en priorité : échus ou faibles, du plus fragile au plus solide. */
export function practiceItems(items: ReviewItem[], now: number, limit = 10): ReviewItem[] {
  return items
    .filter((i) => i.exercise && (i.dueAt <= now || currentStrength(i, now) < 3))
    .sort((a, b) => currentStrength(a, now) - currentStrength(b, now) || a.dueAt - b.dueAt)
    .slice(0, limit);
}

export function isReady(ex: Exercise, ans: unknown): boolean {
  if (ans == null) return false;
  if (ex.type === "write") return typeof ans === "string" && ans.trim().length > 0;
  if (ex.type === "order") return Array.isArray(ans) && ans.length === ex.words.length;
  if (ex.type === "match") return typeof ans === "object" && Object.keys(ans as object).length === ex.pairs.length;
  return typeof ans === "string";
}

export function isCorrect(ex: Exercise, ans: unknown): boolean {
  if (ex.type === "write") {
    const a = normalizeAnswer(String(ans));
    return [ex.answer, ...(ex.accept ?? [])].some((ok) => normalizeAnswer(ok) === a);
  }
  if (ex.type === "order") return Array.isArray(ans) && ans.join(" ") === ex.answer.join(" ");
  if (ex.type === "match") {
    const a = ans as Record<string, string>;
    return ex.pairs.every((p) => a[p.fr] === p.fon);
  }
  return ans === ex.answer;
}

export function questionText(ex: Exercise): string {
  switch (ex.type) {
    case "translate":
      return ex.from;
    case "order":
      return ex.french;
    case "match":
      return ex.pairs.map((p) => p.fr).join(", ");
    case "listen":
      return `${ex.question} (${ex.audioText})`;
    case "fill":
      return ex.sentence;
    default:
      return ex.question;
  }
}

export function correctText(ex: Exercise): string {
  if (ex.type === "order") return ex.answer.join(" ");
  if (ex.type === "match") return ex.pairs.map((p) => `${p.fr} = ${p.fon}`).join(", ");
  return ex.answer;
}

/** XP d'une séance : leçon 20 − 2 par erreur (min. 5), entraînement 10 − 1 par erreur (min. 3). */
export function xpFor(mistakes: number, practice: boolean): number {
  return practice ? Math.max(3, 10 - mistakes) : Math.max(5, 20 - mistakes * 2);
}
