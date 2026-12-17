import AsyncStorage from "@react-native-async-storage/async-storage";
import { useSyncExternalStore } from "react";

/** Petit état conservé sur l'appareil : lecture synchrone en mémoire, écriture en arrière-plan. */
export function createStore<T>(key: string, initial: T, revive: (raw: unknown) => T) {
  let state = initial;
  const listeners = new Set<() => void>();
  const subscribe = (l: () => void) => {
    listeners.add(l);
    return () => {
      listeners.delete(l);
    };
  };
  const get = () => state;
  return {
    get,
    set(next: T) {
      state = next;
      listeners.forEach((l) => l());
      AsyncStorage.setItem(key, JSON.stringify(next)).catch(() => {});
    },
    async hydrate() {
      try {
        const raw = await AsyncStorage.getItem(key);
        if (raw) state = revive(JSON.parse(raw));
      } catch {
        // Données illisibles : on repart des valeurs par défaut.
      }
      listeners.forEach((l) => l());
    },
    use: () => useSyncExternalStore(subscribe, get, get),
  };
}
