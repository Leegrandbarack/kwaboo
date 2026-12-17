# Project architecture rules

- Keep the learning journey split between a route-level progress summary and a dedicated path component so curriculum content and progress UI can evolve independently.- The phone app lives in `expo/` (Expo Router + NativeWind) beside the TanStack Start web app, which stays its backend; why: one Kwabo with shared accounts and progress.
- Lesson content has one source, `src/lib/{curriculum,alphabet,dictionary}.ts`; `expo/lib` copies are generated with `bun scripts/sync-shared.ts` and never edited by hand; why: web and phone must teach the same lessons.
- Phone learning rules stay pure in `expo/lib/learning-rules.ts` (tested with `bun test`), storage in `expo/lib/{progress,review}.ts` using the web's storage keys and shapes; why: local progress must merge into an account later.
- Phone text uses the Andika font; why: it contains the Fon letters (ɖ, ɛ, ɔ) that other faces replace with fallback glyphs.
