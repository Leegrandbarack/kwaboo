// Copie le contenu pédagogique du site vers l'application mobile (source de vérité : src/lib).
// Lancer après chaque changement de leçon : bun scripts/sync-shared.ts
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const root = join(import.meta.dir, "..");
const header = "// GÉNÉRÉ par scripts/sync-shared.ts depuis src/lib — ne pas modifier ici.\n";
for (const file of ["curriculum.ts", "alphabet.ts", "dictionary.ts"]) {
  writeFileSync(join(root, "expo/lib", file), header + readFileSync(join(root, "src/lib", file), "utf8"));
  console.log(`copié ${file}`);
}
