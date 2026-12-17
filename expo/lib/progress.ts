import { createStore } from "./store";

// Même forme et même clé que sur le site (src/lib/progress.ts), pour pouvoir réunir les deux progressions par compte.
const KEY = "kwabo:progress:v2";
const HEART_REGEN_MS = 30 * 60 * 1000;
export const MAX_HEARTS = 5;
export const HEART_REFILL_COST = 350;

export type Progress = {
  xp: number;
  hearts: number;
  streak: number;
  lastDay: string | null;
  completed: string[];
  gems: number;
  dailyGoal: number;
  language: string;
  onboarded: boolean;
  reason: string;
  startLevel: "beginner" | "some" | "intermediate";
  avatar: string;
  username: string;
  lastHeartLostAt: number | null;
  weeklyXp: number;
  weekKey: string;
  achievements: string[];
  soundEnabled: boolean;
  unlimitedHearts: boolean;
  /** XP gagnés aujourd'hui (remis à zéro chaque jour). */
  todayXp: number;
  todayKey: string;
};

export const DEFAULT: Progress = {
  xp: 0,
  hearts: MAX_HEARTS,
  streak: 0,
  lastDay: null,
  completed: [],
  gems: 500,
  dailyGoal: 30,
  language: "fon",
  onboarded: false,
  reason: "",
  startLevel: "beginner",
  avatar: "🧑🏾",
  username: "Apprenant",
  lastHeartLostAt: null,
  weeklyXp: 0,
  weekKey: "",
  achievements: [],
  soundEnabled: true,
  unlimitedHearts: false,
  todayXp: 0,
  todayKey: "",
};

const dayKey = (t = Date.now()) => new Date(t).toISOString().slice(0, 10);

function weekKeyOf(d = new Date()): string {
  const onejan = new Date(d.getFullYear(), 0, 1);
  const week = Math.ceil(((d.getTime() - onejan.getTime()) / 86400000 + onejan.getDay() + 1) / 7);
  return `${d.getFullYear()}-W${week}`;
}

/** Remet à jour ce qui dépend de l'heure : cœurs régénérés, XP du jour et de la semaine. */
function settle(p: Progress): Progress {
  let next = p;
  if (next.weekKey !== weekKeyOf()) next = { ...next, weeklyXp: 0, weekKey: weekKeyOf() };
  if (next.todayKey !== dayKey()) next = { ...next, todayXp: 0, todayKey: dayKey() };
  if (next.hearts < MAX_HEARTS && next.lastHeartLostAt) {
    const elapsed = Date.now() - next.lastHeartLostAt;
    const regen = Math.floor(elapsed / HEART_REGEN_MS);
    if (regen > 0) {
      const hearts = Math.min(MAX_HEARTS, next.hearts + regen);
      next = { ...next, hearts, lastHeartLostAt: hearts >= MAX_HEARTS ? null : Date.now() - (elapsed - regen * HEART_REGEN_MS) };
    }
  }
  return next;
}

const store = createStore<Progress>(KEY, DEFAULT, (raw) => settle({ ...DEFAULT, ...(raw as Partial<Progress>) }));

export const hydrateProgress = () => store.hydrate();
export const useProgress = () => store.use();
export const getProgress = () => store.get();

/** À appeler quand un écran revient au premier plan. */
export function refreshProgress() {
  const cur = store.get();
  const next = settle(cur);
  if (next !== cur) store.set(next);
}

export function minutesUntilNextHeart(p: Progress): number {
  if (p.hearts >= MAX_HEARTS || !p.lastHeartLostAt) return 0;
  const elapsed = Date.now() - p.lastHeartLostAt;
  return Math.ceil((HEART_REGEN_MS - (elapsed % HEART_REGEN_MS)) / 60000);
}

export function updateProgress(patch: Partial<Progress>) {
  store.set({ ...store.get(), ...patch });
}

export function completeLesson(lessonId: string, xpGained: number, perfect: boolean) {
  const cur = settle(store.get());
  const today = dayKey();
  let streak = cur.streak;
  if (cur.lastDay !== today) streak = cur.lastDay === dayKey(Date.now() - 86400000) ? streak + 1 : 1;
  store.set({
    ...cur,
    xp: cur.xp + xpGained,
    weeklyXp: cur.weeklyXp + xpGained,
    todayXp: cur.todayXp + xpGained,
    streak,
    lastDay: today,
    gems: cur.gems + (perfect ? 10 : 5),
    completed: cur.completed.includes(lessonId) ? cur.completed : [...cur.completed, lessonId],
  });
}

export function loseHeart() {
  const cur = store.get();
  if (cur.unlimitedHearts) return;
  store.set({
    ...cur,
    hearts: Math.max(0, cur.hearts - 1),
    lastHeartLostAt: cur.hearts >= MAX_HEARTS ? Date.now() : (cur.lastHeartLostAt ?? Date.now()),
  });
}

export function refillHearts(): boolean {
  const cur = store.get();
  if (cur.gems < HEART_REFILL_COST) return false;
  store.set({ ...cur, hearts: MAX_HEARTS, lastHeartLostAt: null, gems: cur.gems - HEART_REFILL_COST });
  return true;
}

export function resetProgress() {
  store.set({ ...DEFAULT, onboarded: true, username: store.get().username, avatar: store.get().avatar });
}
