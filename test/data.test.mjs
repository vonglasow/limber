import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { EXERCISES as X, ITEMS, WARM } from "../site/exercises.js";
import { POSES } from "../site/poses.js";
import { draw, PALETTES } from "../site/figure.js";
import { TEXT } from "../site/text.js";
import { AREAS, JOINTS, areas } from "../site/areas.js";
import { GOALS } from "../site/model.js";

test("each exercise is complete in both languages", () => {
  assert.ok(X.list.length >= 250); assert.equal(new Set(X.list.map(e => e.id)).size, X.list.length);
  for (const e of X.list) {
    assert.ok([1, 2, 3].includes(e.level) && e.goals && [...e.goals].every(g => GOALS.includes(g)), e.id);
    assert.ok(e.muscles && [...e.muscles].every(m => TEXT.fr.muscles[m] && TEXT.en.muscles[m]), e.id);
    assert.ok(e.need.flat().every(x => ITEMS.includes(x)) && POSES[e.pose], e.id);
    assert.ok(!e.harder || X.by[e.harder] && e.harder !== e.id, e.id);
    for (const l of ["fr", "en"]) { assert.ok(e[l].name, e.id); assert.equal(e[l].cues.length, 3, e.id); assert.ok(e[l].cues.every(c => c.length > 5 && c.length < 100), e.id); }
  }
  for (const l of ["fr", "en"]) assert.equal(new Set(X.list.map(e => e[l].name)).size, X.list.length);
});

test("each piece of equipment is used, and body weight alone covers every movement", () => {
  for (const x of ITEMS) { assert.ok(X.list.some(e => e.need.flat().includes(x)), x); assert.ok(TEXT.fr.items[x] && TEXT.en.items[x], x); }
  for (const m of ["legs", "push", "pull", "core", "cardio", "mobility"]) assert.ok(X.list.filter(e => e.move === m && !e.need.length && e.level === 1).length >= 4, m);
});

test("each exercise can be drawn, at any moment and with any equipment", () => {
  for (const e of X.list) for (const k of [0, .3, .5, .8, 1]) for (const own of [[], e.need.flat()]) { const s = draw(e, k, PALETTES.night, own); assert.ok(s.length > 500 && !/NaN|undefined/.test(s), `${e.id} ${k}`); }
  assert.ok(WARM.every(x => X.by[x] && !X.by[x].need.length));
});

test("both languages have the same words", () => {
  const shape = o => typeof o !== "object" ? typeof o : Array.isArray(o) ? o.map(shape) : Object.fromEntries(Object.keys(o).sort().map(k => [k, shape(o[k])]));
  assert.deepEqual(shape(TEXT.fr), shape(TEXT.en));
});

test("the offline copy holds every file of the site", () => {
  const site = new URL("../site/", import.meta.url), sw = readFileSync(new URL("sw.js", site), "utf8");
  for (const f of [...readdirSync(site), ...readdirSync(new URL("icons/", site)).map(x => "icons/" + x)]) if (!["sw.js", "index.html", "icons", ".DS_Store"].includes(f)) assert.ok(sw.includes(`"${f}"`), f);
});

test("every script of the page is a valid module", async () => {
  const { execFileSync } = await import("node:child_process"), site = new URL("../site/", import.meta.url);
  for (const f of ["app.js", "areas.js", "model.js", "exercises.js", "poses.js", "figure.js", "text.js"]) execFileSync(process.execPath, ["--input-type=module", "--check"], { input: readFileSync(new URL(f, site)) });
});

test("rings take the place of straps, in the words too", () => {
  const shared = X.list.filter(e => e.need.flat().includes("ss")); assert.ok(shared.length >= 10);
  for (const e of shared) { assert.ok(e.ring, e.id); for (const l of ["fr", "en"]) assert.ok(!/sangle|poignée|strap|handle/i.test(e.ring[l].name + e.ring[l].cues.join(" ")), e.id); }
  for (const l of ["fr", "en"]) assert.equal(new Set(X.list.map(e => (e.ring || e)[l].name)).size, X.list.length);
});

test("areas: every name in the lists exists, once, and every area has exercises", () => {
  for (const [j, l] of Object.entries(JOINTS)) {
    const names = l.join(" ").split(" "); assert.equal(new Set(names).size, names.length, `${j}: ${names.filter((x, i) => names.indexOf(x) !== i)}`);
    for (const x of names) assert.ok(x[0] === "#" ? X.by[x.slice(1)] : X.list.some(e => e.pose === x), `${j}: ${x}`);
  }
  for (const a of AREAS) for (const l of ["fr", "en"]) assert.ok(TEXT[l].areas[a], a);
  for (const a of AREAS) assert.ok(X.list.filter(e => areas(e)[a] && !e.need.length && e.level === 1).length >= 4, a);
  for (const e of X.list) assert.ok(Object.values(areas(e)).includes(2), e.id);
  const at = (id, a) => areas(X.by[id])[a] || 0;
  assert.deepEqual([at("pistol", "knees"), at("squat", "knees"), at("vestsquat", "knees"), at("bridge", "knees")], [2, 1, 2, 0]);
  assert.deepEqual([at("jumprope", "ankles"), at("calfraise", "ankles"), at("pushup", "wrists"), at("kneepush", "wrists"), at("plank", "wrists")], [2, 2, 2, 1, 0]);
});
