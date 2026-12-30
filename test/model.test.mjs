import test from "node:test";
import assert from "node:assert/strict";
import { EXERCISES as X, ITEMS, EQUIPMENT, WARM } from "../site/exercises.js";
import { GOALS, TIMES, WEEKS, RULES, blank, plan, dose, done, week, nextDay, record, answer, change, CHANGE, again, clean, kept, usable, ZONES, zoneOf, single, skip, unskip, skipped, complement, balance, calendar, move } from "../site/model.js";

const make = o => ({ ...blank(), ok: true, g: ["R"], l: 1, d: [0, 2, 4], t: 30, ...o });
const log = (S, w, d) => record(S, { c: S.c, w, d, at: "2026-01-05", min: 30, r: [{ id: "squat", u: "r", reps: [10, 10], kg: null, ch: null }] });
const subsets = GOALS.flatMap((g, i) => [[g], [g, GOALS[(i + 1) % 5]]]).concat([[...GOALS]]);
const kits = [[], ["ch", "tb"], ["db", "bn", "pb"], ["bk"], ITEMS];

test("same answers, same programme", () => {
  const S = make({ g: ["F", "S"], q: ["db"] });
  assert.deepEqual(plan(S, 3, X), plan(structuredClone(S), 3, X));
});

test("sessions fit the length asked, use only what is allowed, never repeat an exercise", () => {
  for (const g of subsets) for (const l of [1, 2, 3]) for (const t of TIMES) for (const q of kits) {
    const S = make({ g, l, t, q });
    for (const w of [1, 4, 8]) for (const s of plan(S, w, X).days) {
      const what = `${g} level ${l} ${t} min [${q.length}] week ${w}: ${s.min} min, ${s.list.length} exercises`;
      assert.ok(s.list.length > 0, what);
      assert.ok(s.min >= t * .6 && s.min <= t * 1.35 + 2, what);
      assert.equal(new Set(s.list.map(o => o.id)).size, s.list.length, what);
      for (const o of s.list) { assert.ok(usable(S, X.by[o.id]), o.id); assert.ok(X.by[o.id].level <= l, o.id); assert.ok(o.n >= 1 && o.r >= 1 && o.rest >= 0); }
    }
  }
});

test("the list of a session is the same all along the 8 weeks", () => {
  const S = make({ g: ["M", "E"], l: 2, d: [1, 4], q: ["db"] }), ids = w => plan(S, w, X).days.map(s => s.list.map(o => o.id));
  for (let w = 2; w <= WEEKS; w++) assert.deepEqual(ids(w), ids(1));
  S.adj = Object.fromEntries(X.list.map(e => [e.id, 4]));
  assert.deepEqual(ids(5), ids(1));
});

test("every goal chosen gets its share", () => {
  for (const g of subsets.filter(x => x.length > 1)) {
    const n = {}; plan(make({ g, l: 2, d: [0, 1, 3, 5], t: 45 }), 1, X).days.forEach(s => s.list.forEach(o => n[o.g] = (n[o.g] || 0) + 1));
    assert.deepEqual(Object.keys(n).sort(), [...g].sort());
    assert.ok(Math.max(...Object.values(n)) - Math.min(...Object.values(n)) <= 6, JSON.stringify(n));
  }
});

test("an unchecked exercise never comes back", () => {
  const S = make({ l: 3, q: ITEMS, g: ["M"] }), first = plan(S, 1, X).days[0].list[0].id;
  S.off = [first]; assert.ok(plan(S, 1, X).days.every(s => s.list.every(o => o.id !== first)));
});

test("a movement with no exercise left is named, and replaced", () => {
  const S = make(); S.off = X.list.filter(e => e.move === "pull").map(e => e.id);
  const p = plan(S, 1, X); assert.deepEqual(p.missing, ["pull"]); assert.ok(p.days.every(s => s.list.length > 2));
});

test("one exercise kept is enough", () => {
  const S = make({ t: 60 }); S.off = X.list.map(e => e.id).filter(x => x !== "squat");
  assert.ok(plan(S, 1, X).days.every(s => s.list.length === 1));
});

test("change, remove and add touch one session only", () => {
  const S = make({ d: [0, 3] }), before = plan(S, 1, X).days, [a, b] = before[0].list, other = kept(S, X).find(e => !before[0].list.some(o => o.id === e.id));
  S.sw[a.key] = other.id; S.del[b.key] = 1; S.add[0] = ["cobra"];
  const after = plan(S, 1, X).days, ids = after[0].list.map(o => o.id);
  assert.ok(ids.includes(other.id) && !ids.includes(a.id) && ids.includes("cobra"));
  assert.ok(!after[0].list.some(o => o.key === b.key));
  assert.equal(after[1].list.length, before[1].list.length);
});

test("doses follow the rules, and rise with the weeks", () => {
  const S = make({ l: 2 }), e = X.by.squat;
  for (const g of "RFME") { const o = dose(S, e, g, 1); assert.equal(o.n, RULES[g].sets); assert.equal(o.r, RULES[g].reps[0]); assert.equal(o.rest, RULES[g].rest); }
  assert.equal(dose(S, e, "M", 8).r, dose(S, e, "M", 1).r + 3);
  assert.ok(dose(S, e, "M", 8).r <= RULES.M.reps[1]);
  assert.equal(dose({ ...S, l: 1 }, e, "F", 1).n, 2); assert.equal(dose({ ...S, l: 3 }, e, "F", 1).n, 4);
});

test("easy adds, hard removes, right changes nothing", () => {
  const S = make({ l: 2 }), e = X.by.squat, o = { g: "R" }, r = () => dose(S, e, "R", 3).r, start = r();
  assert.equal(answer(S, e, o, 3, 0, X), null); assert.equal(r(), start);
  assert.deepEqual(answer(S, e, o, 3, 1, X), { k: "reps", v: 1 }); assert.equal(r(), start + 1);
  answer(S, e, o, 3, -1, X); answer(S, e, o, 3, -1, X); assert.equal(r(), start - 1);
});

test("at the top of the range the weight goes up, and the repetitions start again", () => {
  const S = make({ l: 2, q: ["db"] }), e = X.by.goblet, o = { g: "M" }; let c;
  for (let i = 0; i < 20 && c?.k !== "kg"; i++) c = answer(S, e, o, 5, 1, X);
  assert.equal(c.k, "kg"); assert.ok(S.kg.goblet > e.kg && S.kg.goblet <= e.kg * 1.1);
  assert.equal(dose(S, e, "M", 5).r, RULES.M.reps[0]);
  for (let i = 0; i < 50; i++) answer(S, e, o, 5, -1, X);
  assert.ok(S.kg.goblet >= 0 && dose(S, e, "M", 5).r >= 1);
});

test("without weight, easy at the top brings a harder version, and hard brings the first one back", () => {
  const S = make(), d = plan(S, 1, X).days.find(s => s.list.some(o => X.by[o.id].harder && !X.by[o.id].kg && usable(S, X.by[X.by[o.id].harder]))), o = d.list.find(x => X.by[x.id].harder && !X.by[x.id].kg && usable(S, X.by[X.by[x.id].harder])), e = X.by[o.id];
  let c; for (let i = 0; i < 30 && c?.k !== "up"; i++) c = answer(S, e, o, 1, 1, X);
  assert.equal(c.v, e.harder);
  assert.ok(plan(S, 1, X).days.some(s => s.list.some(x => x.id === e.harder)));
  for (let i = 0; i < 30 && c?.k !== "down"; i++) c = answer(S, X.by[e.harder], o, 1, -1, X);
  assert.deepEqual(c, { k: "down", v: e.id }); assert.deepEqual(S.up, {});
});

test("a week ends when all its sessions are done, in any order", () => {
  const S = make(); assert.equal(week(S), 1);
  log(S, 1, 4); assert.equal(nextDay(S, 1), 0); log(S, 1, 0); assert.equal(week(S), 1); log(S, 1, 2); assert.equal(week(S), 2);
  assert.ok(done(S, 1, 4)); assert.ok(!done(S, 2, 4));
});

test("a new training day does not send anyone back to week 1", () => {
  const S = make(); for (const w of [1, 2, 3]) S.d.forEach(d => log(S, w, d)); log(S, 4, 0);
  S.d = [0, 2, 4, 5]; assert.equal(week(S), 4);
  log(S, 4, 2); log(S, 4, 4); log(S, 4, 5); assert.equal(week(S), 5);
  S.d = [0, 1, 2, 4, 5]; assert.equal(week(S), 5, "a finished week stays closed");
});

test("eight more weeks keep the progress and the log, and change exercises", () => {
  const S = make({ l: 2, d: [0, 2, 4] }); for (let w = 1; w <= WEEKS; w++) S.d.forEach(d => log(S, w, d));
  assert.equal(week(S), 9); const old = plan(S, 8, X).days, r = dose(S, X.by.squat, "R", 8).r, n = S.log.length;
  again(S); assert.equal(week(S), 1); assert.equal(S.log.length, n); assert.equal(dose(S, X.by.squat, "R", 1).r, r);
  assert.notDeepEqual(plan(S, 1, X).days.map(s => s.list.map(o => o.id)), old.map(s => s.list.map(o => o.id)));
});

test("a saved log comes back whole", () => {
  const S = make({ q: ["db"], off: ["plank"], kg: { goblet: 9.5 }, adj: { squat: -2 }, theme: "night", lang: "en", seed: "abc" }); log(S, 1, 0);
  const s = plan(S, 1, X).days[1]; S.cur = { w: 1, d: s.d, L: s.list.map(({ id, g, key, n, r, u, rest }) => ({ id, g, key, n, r, u, rest })), x: 1, s: 1, n: 9, p: "rest", ms: 1000, r: [] };
  assert.deepEqual(clean(JSON.parse(JSON.stringify(S)), X, ITEMS), S);
});

test("a damaged or hostile file cannot get in", () => {
  for (const bad of [null, 3, "x", [], {}, { v: 2 }]) assert.equal(clean(bad, X, ITEMS), null);
  const S = clean({ v: 1, ok: true, g: ["R", "<b>"], l: 99, d: [0, 9, "1"], t: 7, q: ["db", "<img>"], off: ["__proto__", "squat"], sw: { "0-1": "<script>", x: "squat" }, add: { 0: ["nope", "squat"], 8: ["squat"] }, adj: { squat: 1e9, constructor: 1 }, kg: { goblet: "9" }, log: [{ c: 1, w: 1, d: 0, at: "<img src=x>", r: [] }, { c: 1, w: 1, d: 0, at: "2026-01-01", min: -4, r: [{ id: "squat", reps: ["<b>", 5], ch: { k: "up", v: "<b>" } }, null] }, null], cur: { d: 0, L: [{}], p: "set" }, theme: "<b>", lang: "xx" }, X, ITEMS);
  assert.ok(!JSON.stringify(S).includes("<")); assert.deepEqual([S.g, S.l, S.d, S.t, S.q, S.off, S.cur, S.log.length], [["R"], 3, [0], 30, ["db"], ["squat"], null, 1]);
  plan(S, 1, X);
});

test("the weighted vest goes from 1 to 20 kg, by whole kilos", () => {
  const S = make({ l: 3, q: ["vs", "pb"] }), o = { g: "F" };
  for (const e of X.list.filter(x => x.need.flat().includes("vs"))) {
    assert.ok(e.vest && e.kg >= 1, e.id);
    let c; for (let i = 0; i < 20 && c?.k !== "kg"; i++) c = answer(S, e, o, 1, 1, X);
    assert.deepEqual(c, { k: "kg", v: 1 }, e.id);
    for (let i = 0; i < 400; i++) answer(S, e, o, 1, 1, X); assert.equal(S.kg[e.id], 20);
    for (let i = 0; i < 400; i++) answer(S, e, o, 1, -1, X); assert.equal(S.kg[e.id], 1);
  }
  assert.equal(clean({ v: 1, kg: { vestsquat: 80 } }, X, ITEMS).kg.vestsquat, 20);
});

test("changing the weight takes time, and only when it changes", () => {
  const S = make({ l: 3, q: ["vs", "db"] }), L = ["vestsquat", "plank", "vestlunge", "vestpush", "goblet"].map(id => ({ id, g: "F" })), kg = j => X.by[L[j].id].kg;
  assert.deepEqual(L.map((_, i) => change(S, L, i, X, kg)), [CHANGE, 0, 0, CHANGE, 0]);
  assert.equal(change(S, L, 2, X, j => j === 0 ? null : kg(j)), CHANGE, "the first one was skipped: the vest is not on");
  S.kg.vestlunge = 9; const a = plan(S, 1, X).days, all = a.flatMap(s => s.list.map(o => o.id));
  assert.ok(a.some(s => s.setup > 0), all.join());
  S.kg.vestsquat = 15; assert.deepEqual(plan(S, 1, X).days.flatMap(s => s.list.map(o => o.id)), all, "the weight does not change the list");
});

test("a new programme can start before the eight weeks end, and keeps the log and the level", () => {
  const S = make({ l: 2 }); for (const w of [1, 2]) S.d.forEach(d => log(S, w, d)); log(S, 3, 0);
  S.kg.goblet = 12; S.add[0] = ["cobra"]; const r = dose(S, X.by.squat, "R", 3).r, n = S.log.length;
  again(S); assert.equal(week(S), 1); assert.equal(S.log.length, n); assert.equal(S.kg.goblet, 12); assert.deepEqual(S.add, {});
  assert.equal(dose(S, X.by.squat, "R", 1).r, r);
});

const lists = S => plan(S, 1, X).days.flatMap(d => d.list.map(o => X.by[o.id]));
test("every exercise belongs to one zone", () => { for (const e of X.list) assert.ok(ZONES.includes(zoneOf(e)), e.id); });

test("a favourite comes more often, and never twice in a session", () => {
  const S = make({ l: 2, d: [0, 1, 2, 3], t: 45 }), rare = X.list.filter(e => kept(S, X).includes(e) && e.goals.includes("R") && !lists(S).includes(e)).slice(0, 8);
  for (const e of rare) assert.ok(lists({ ...S, fav: [e.id] }).filter(x => x === e).length >= 1, e.id);
  // Liking an exercise keeps it in its session. The length can still push one out, rarely.
  let n = 0, lost = 0;
  for (const g of [["R"], ["F", "M"], ["E"], ["S"]]) for (const l of [1, 2, 3]) { const P = make({ l, g, t: 45 }); plan(P, 1, X).days.forEach((s, i) => s.list.forEach(o => { n++; if (!plan({ ...P, fav: [o.id] }, 1, X).days[i].list.some(x => x.id === o.id)) lost++; })); }
  assert.ok(lost <= n / 100, `${lost} of ${n}`);
});

test("a session of the day changes nothing in the programme", () => {
  const S = make({ l: 2 }), before = structuredClone(S);
  for (const z of ZONES) for (const t of TIMES) { const s = single(S, [z], t, 1, X); assert.ok(s.list.length && s.min <= t * 1.35 + 2, `${z} ${t}`); if (["legs", "core", "cardio", "mobility"].includes(z)) assert.ok(s.list.every(o => zoneOf(X.by[o.id]) === z), z); if (t === 30) assert.ok(s.min >= 18, `${z}: ${s.min} min`); }
  assert.deepEqual(S, before); assert.equal(single(S, [], 30, 1, X), null);
  const list = plan(S, 1, X); record(S, { c: 1, w: 1, d: 0, free: true, at: "2026-01-05", min: 9, r: [] });
  assert.equal(done(S, 1, 0), undefined); assert.equal(week(S), 1); assert.deepEqual(plan(S, 1, X), list);
});

test("a session moves to another day, and two sessions change places", () => {
  const S = make({}); assert.deepEqual(calendar(S, 1), { 0: 0, 2: 2, 4: 4 });
  assert.ok(move(S, 1, 0, 1)); assert.deepEqual(calendar(S, 1), { 0: 1, 2: 2, 4: 4 });
  assert.ok(move(S, 1, 0, 4)); assert.deepEqual(calendar(S, 1), { 0: 4, 2: 2, 4: 1 }); assert.equal(nextDay(S, 1), 4);
  assert.deepEqual(calendar(S, 2), { 0: 0, 2: 2, 4: 4 });
  log(S, 1, 2); assert.equal(move(S, 1, 0, 2), false); assert.equal(move(S, 1, 2, 6), false);
  const T = clean(JSON.parse(JSON.stringify(S)), X, ITEMS); assert.deepEqual(T.mv, S.mv);
  T.d = [0, 1, 2, 3, 4, 5, 6]; assert.equal(new Set(Object.values(calendar(T, 1))).size, 7);
});

test("the balance counts sets once, done or planned", () => {
  const S = make({}), all = () => Object.values(balance(S, 1, X)).reduce((a, x) => a + x.all, 0), n = plan(S, 1, X).days.map(d => d.list.reduce((a, o) => a + o.n, 0));
  assert.equal(all(), n[0] + n[1] + n[2]); log(S, 1, 0); assert.equal(all(), 2 + n[1] + n[2]); assert.equal(balance(S, 1, X).legs.done, 2);
});

test("new settings read from a file are checked, and old zones become unticked exercises", () => {
  const S = clean({ ...make({}), fav: ["squat", "no"], mv: { "1-0": 3, "9-0": 1, "1-1": 8 }, backup: "<b>", log: [{ c: 1, w: 1, d: 0, on: 9, free: "yes", at: "2026-01-01", min: 1, r: [] }] }, X, ITEMS);
  assert.deepEqual([S.fav, S.mv, S.backup, S.log[0].on, S.log[0].free, S.off], [["squat"], { "1-0": 3 }, "", undefined, undefined, []]);
  const old = clean({ ...make({}), zone: { shoulders: 0, legs: 2, moon: 0 }, hurt: { back: "2027-01-01" } }, X, ITEMS);
  assert.deepEqual(old.off, X.list.filter(e => zoneOf(e) === "shoulders").map(e => e.id)); assert.ok(!("zone" in old) && !("hurt" in old));
});

test("kit: what a session needs, once each, with its weights", async () => {
  const { kit } = await import("../site/model.js"), { EXERCISES: X } = await import("../site/exercises.js");
  const ids = X.list.filter(e => e.kg && !e.vest && e.need.length === 1 && e.need[0].includes("db")).slice(0, 2).map(e => e.id), o = l => l.map(id => ({ id }));
  const S = { q: ["ch", "db", "vs", "rg"], kg: { [ids[0]]: 12, [ids[1]]: 8 } };
  assert.deepEqual(kit(S, o(["squat", "plank"]), X), []);
  assert.deepEqual(kit(S, o([...ids, ids[0]]), X), [{ item: "db", kg: [8, 12] }]);
  assert.deepEqual(kit(S, o(["vestsquat"]), X).map(x => x.item), ["vs"]);
  assert.deepEqual(kit(S, o(["straprow", "chairdip"]), X), [{ item: "rg", kg: [] }, { item: "ch", kg: [] }]);
  for (const e of X.list) {
    const own = e.need.map(any => any.at(-1)), got = kit({ q: own, kg: {} }, o([e.id]), X);
    assert.deepEqual(new Set(got.map(x => x.item)), new Set(own), e.id);
    assert.equal(got.some(x => x.kg.length), !!e.kg, e.id);
  }
});

test("complement: an extra session spares the main muscles of the days around", () => {
  for (const d of [[0, 2, 4], [0, 1, 2, 3, 4, 5, 6], [3]]) for (const t of TIMES) for (const g of [["R"], ["F", "M"], ["S"]]) {
    const S = make({ d, t, g }), cal = calendar(S, 1), days = plan(S, 1, X).days;
    for (let on = 0; on < 7; on++) {
      const z = complement(S, 1, X, on), near = days.filter(s => [0, 1, 6].includes((cal[s.d] - on + 7) % 7)).flatMap(s => s.list.map(o => zoneOf(X.by[o.id])));
      assert.ok(z.length >= 1 && z.length <= 3, `${d} ${on} ${z}`);
      for (const x of z) assert.ok(x === "mobility" || x === "cardio" || !near.includes(x), `${d} ${on} ${x}`);
      assert.ok(single(S, z, 20, 1, X).list.length);
    }
  }
});

test("extra sessions: kept by the log, cleaned, and stable", () => {
  const S = make({}); S.extra = [{ at: "2026-12-30", z: ["arms", "mobility"], t: 20, k: 3 }];
  assert.deepEqual(clean(JSON.parse(JSON.stringify(S)), X, ITEMS).extra, S.extra);
  const bad = clean({ ...S, voice: false, extra: [null, 4, { at: "x", z: ["arms"] }, { at: "2026-12-30", z: ["<b>", "arms"], t: 7, k: "a" }, { at: "2026-12-30", z: ["legs"] }, { at: "2026-12-31", z: [] }] }, X, ITEMS);
  assert.deepEqual(bad.extra, [{ at: "2026-12-30", z: ["arms"], t: 20, k: 0 }]); assert.equal(bad.voice, false);
  const one = () => single(S, ["core"], 20, 1, X, 3).list.map(o => o.id), was = one();
  record(S, { c: 1, w: 1, d: 1, free: true, at: "2026-12-29", min: 5, r: [] }); assert.deepEqual(one(), was);
});

test("equipment: what serves the goal is used, and every item takes its turn", () => {
  const share = (g, q, ok) => { let n = 0, all = 0; for (const l of [1, 2, 3]) for (const seed of "abcd") for (const s of plan(make({ g: [g], q, l, seed }), 1, X).days) for (const o of s.list) { all++; if (X.by[o.id].need.some(a => a.some(x => ok.includes(x)))) n++; } return n / all; };
  for (const [g, q, min] of [["R", ["db"], .5], ["R", ["db", "vs", "rg"], .55], ["F", ["db"], .75], ["M", ["db"], .75], ["M", ["lb"], .5], ["E", ["kb"], .4]]) assert.ok(share(g, q, q) >= min, `${g} ${q} ${share(g, q, q)}`);
  for (const seed of "abcd") { const list = plan(make({ q: ["db", "vs", "rg"], l: 2, seed }), 1, X).days.flatMap(s => s.list.flatMap(o => X.by[o.id].need.flat())); for (const x of ["db", "vs", "rg"]) assert.ok(list.includes(x), `${seed} ${x}`); }
  assert.ok(plan(make({ g: ["E"], q: ["bk"] }), 1, X).days.some(s => s.list.some(o => X.by[o.id].need.flat().includes("bk"))));
});

test("skip: a session skipped lets the week move on, is not logged, and can come back", () => {
  const S = make({}); skip(S, 1, 0);
  assert.equal(nextDay(S, 1), 2); assert.equal(week(S), 1); assert.ok(skipped(S, 1, 0)); assert.equal(S.log.length, 0);
  const all = balance(S, 1, X), was = balance(make({}), 1, X), n = b => ZONES.reduce((t, z) => t + b[z].all, 0); assert.ok(n(all) < n(was));
  log(S, 1, 2); log(S, 1, 4); assert.equal(week(S), 2);
  for (const d of S.d) skip(S, 2, d); assert.equal(week(S), 3);
  S.d = [0, 1, 2, 4]; assert.equal(week(S), 3, "a day added later does not reopen a week"); S.d = [0, 2, 4];
  assert.deepEqual(clean(JSON.parse(JSON.stringify(S)), X, ITEMS).skip, S.skip);
  unskip(S, 2, 4); assert.equal(week(S), 2); assert.equal(nextDay(S, 2), 4);
  for (let w = 2; w <= WEEKS; w++) for (const d of S.d) skip(S, w, d);
  assert.equal(week(S), WEEKS + 1);
  again(S); assert.deepEqual(S.skip, {}); assert.equal(week(S), 1);
  assert.deepEqual(clean({ ...make({}), skip: { "9-0": 1, "1-9": 1, x: 1, "1-2": 1 } }, X, ITEMS).skip, { "1-2": 1 });
});
