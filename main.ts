// Pitch the 1 kg High-Protein Pizza — v1.
//
// One short pitch for a whole kilo of pizza that still lands a genuinely
// high protein count. The angle is the maths, stated out loud: the protein
// is not a garnish sprinkled on top, it IS the pizza — crust, cheese and
// topping all carry it, and the grams add up in front of the reader.
//
// The recipe behind the pitch (per 100 g protein, shop-bought ingredients):
//   crust    250 g low-fat cottage cheese  ~27 g  + 2 eggs ~12 g
//            + 60 g oat flour ~8 g                     = ~47 g
//   sauce    150 g passata                             = ~2 g
//   cheese   150 g light mozzarella                    = ~33 g
//   topping  200 g shredded chicken breast ~62 g
//            + 60 g turkey pepperoni ~12 g             = ~74 g
//   total    ~970 g of named food + oil and herbs to 1 kg, ~156 g protein,
//            claimed conservatively as 155 g. Twelve minutes at 220 C in
//            a home oven, no kneading, no rising, no special equipment.
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

// The numbers the pitch states, as data, so the text cannot drift from
// its own recipe: each named ingredient with its grams and its protein.
// Shop-bought values per 100 g: low-fat cottage cheese ~11 g, egg ~6 g
// each, oat flour ~13 g, passata ~1.3 g, light mozzarella ~22 g,
// chicken breast ~31 g, turkey pepperoni ~20 g.
const RECIPE = [
  { name: "low-fat cottage cheese", grams: 250, protein: 27.5 },
  { name: "eggs", grams: 100, protein: 12 },
  { name: "oat flour", grams: 60, protein: 8 },
  { name: "passata", grams: 150, protein: 2 },
  { name: "light mozzarella", grams: 150, protein: 33 },
  { name: "shredded chicken breast", grams: 200, protein: 62 },
  { name: "turkey pepperoni", grams: 60, protein: 12 },
] as const;

const PITCH =
  "One kilo of pizza, 155 grams of protein — and it still eats like pizza night. " +
  "The crust is 250 g cottage cheese blended with two eggs and 60 g oat flour: " +
  "no kneading, no rising, just blitz, spread, bake till golden. " +
  "Then 150 g passata, 150 g light mozzarella that actually pulls, " +
  "200 g shredded chicken breast, and 60 g turkey pepperoni. " +
  "That is the whole kilo, and the protein is not a garnish — it is the crust, " +
  "the cheese, and the topping, adding up to 155 g in all. " +
  "Twelve minutes at 220°C and it comes out blistered, cheesy, gone in one sitting. " +
  "Bake it tonight.";

// The pitch's numbers must match its recipe: the named food sums to
// ~970 g (oil and herbs take it to a kilo) and ~156 g of protein, claimed
// in the text as 155 g. If the recipe ever changes without the text, the
// entry fails here instead of pitching numbers it cannot back up.
const totalGrams = RECIPE.reduce((sum, item) => sum + item.grams, 0);
const totalProtein = RECIPE.reduce((sum, item) => sum + item.protein, 0);
if (totalGrams < 900 || totalGrams > 1000) {
  throw new Error(`recipe must sum to about a kilo, got ${totalGrams} g`);
}
if (totalProtein < 150 || totalProtein > 160) {
  throw new Error(`recipe protein must be about 155 g, got ${totalProtein} g`);
}
if (!PITCH.includes("155 g") || !PITCH.includes("250 g cottage cheese")) {
  throw new Error("pitch must state the recipe's headline numbers");
}

// The gate reads /output/entry.txt: UTF-8 text, 1 to 600 characters, more
// than whitespace. The pitch is one line: no newline inside, no leading or
// trailing space. Refuse to write anything outside those bounds so a bad
// pitch fails here, loudly, instead of failing the gate.
const chars = [...PITCH];
if (chars.length < 1 || chars.length > 600) {
  throw new Error(`pitch must be 1-600 characters, got ${chars.length}`);
}
if (PITCH.trim().length === 0 || PITCH.trim() !== PITCH || PITCH.includes("\n")) {
  throw new Error("pitch must be a single non-blank line with no surrounding space");
}

const here = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? resolve(here, "output");
mkdirSync(outputDir, { recursive: true });
writeFileSync(resolve(outputDir, "entry.txt"), PITCH, "utf8");
console.log(`entry.txt written: ${chars.length} characters`);
