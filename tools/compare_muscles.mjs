// Compares our main muscles with free-exercise-db (public domain).
// Usage: node tools/compare_muscles.mjs exercises.json
import { readFileSync } from "node:fs";
import { EXERCISES } from "../site/exercises.js";

const NAMES = { q: ["quadriceps"], g: ["glutes", "abductors"], h: ["hamstrings"], c: ["calves"], a: ["adductors"], p: ["chest"], d: ["shoulders"], r: ["triceps"], b: ["lats", "middle back", "traps"], i: ["biceps"], f: ["forearms"], l: ["lower back"], o: ["abdominals"], x: ["abdominals"], n: ["neck"], j: ["quadriceps"], v: [] };
const words = s => new Set(s.toLowerCase().replace(/[^a-z0-9 ]/g, " ").replaceAll("push up", "pushup").replaceAll("pull up", "pullup").replaceAll("sit up", "situp").split(/ +/).map(w => w.replace(/s$/, "")).filter(w => w && !["with", "the", "a", "on", "dumbbell", "barbell", "bodyweight", "loaded"].includes(w)));
const db = JSON.parse(readFileSync(process.argv[2], "utf8")).map(e => ({ ...e, w: words(e.name) }));
let same = 0, other = 0;
for (const e of EXERCISES.list) {
  const w = words(e.en.name), m = db.find(x => x.w.size === w.size && [...w].every(y => x.w.has(y)));
  if (!m) continue;
  const ours = [...e.muscles].flatMap(k => NAMES[k]);
  if (m.primaryMuscles.some(x => ours.includes(x))) same++;
  else { other++; console.log(`${e.en.name}: ours ${ours.join(", ")}; theirs ${m.primaryMuscles.join(", ")} (${m.name})`); }
}
console.log(`${same} agree, ${other} differ, ${EXERCISES.list.length - same - other} without a match`);
