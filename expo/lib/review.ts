import { applyAttempt, type AttemptInput, PERF_WINDOW, practiceItems, type ReviewItem, skillOf } from "./learning-rules";
import { createStore } from "./store";

// Mêmes clés que sur le site (src/lib/review.ts, src/lib/learning.ts).
const review = createStore<ReviewItem[]>("kwabo:review:v1", [], (raw) => (Array.isArray(raw) ? (raw as ReviewItem[]) : []));
const perf = createStore<boolean[]>("kwabo:perf:v1", [], (raw) => (Array.isArray(raw) ? (raw as boolean[]) : []));

export const hydrateReview = () => Promise.all([review.hydrate(), perf.hydrate()]);
export const useReviewItems = () => review.use();
export const getSkill = () => skillOf(perf.get());

/** Enregistre une réponse : révision espacée de l'élément + suivi de la réussite récente. */
export function recordAttempt(input: AttemptInput, ok: boolean) {
  review.set(applyAttempt(review.get(), input, ok, Date.now()));
  perf.set([...perf.get(), ok].slice(-PERF_WINDOW));
}

export const practiceNow = (limit = 10) => practiceItems(review.get(), Date.now(), limit);

export function clearReview() {
  review.set([]);
  perf.set([]);
}
