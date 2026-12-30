// The programme: which exercises, how many sets, and how it moves on.
// Pure functions only: no page, no storage. The tests call them directly.

export const GOALS = ["R", "F", "M", "E", "S"]; // fitness, strength, muscle, endurance, mobility
export const TIMES = [10, 20, 30, 45, 60];
export const WEEKS = 8;
export const WARMUP = 180;

// Order of movements for each goal, then sets, repetition range and rest.
// Sources: see "How the programme is made" in text.js.
export const RULES = {
  R: { moves: ["legs", "push", "pull", "cardio", "core"], sets: 2, reps: [10, 15], rest: 60 },
  F: { moves: ["legs", "pull", "push", "core"], sets: 3, reps: [4, 8], rest: 150 },
  M: { moves: ["push", "legs", "pull", "legs", "core"], sets: 3, reps: [8, 12], rest: 75 },
  E: { moves: ["cardio", "legs", "core", "cardio", "push", "pull"], sets: 2, reps: [15, 25], rest: 45 },
  S: { moves: ["mobility", "core", "mobility", "mobility", "legs"], sets: 2, reps: [8, 12], rest: 15 },
};
// The equipment that serves each goal. A chair or a step helps, but does not guide the choice.
// Loads for strength; loads, bands and suspension for muscle; cardio machines for endurance.
const SUITS = {
  R: ["db", "kb", "bb", "pk", "wb", "vs", "lb", "mn", "ss", "rg", "pb", "bl", "md", "jr", "bk", "tm", "rw", "el"],
  F: ["db", "kb", "bb", "ez", "pk", "vs", "an", "ss", "rg", "pb", "pr", "aw"],
  M: ["db", "kb", "bb", "ez", "pk", "wb", "vs", "an", "lb", "mn", "ss", "rg", "pb", "pr", "aw"],
  E: ["bk", "tm", "rw", "el", "jr", "kb", "md", "sp", "lb", "mn"],
  S: ["fr", "tw", "lb", "bl"],
};
const HOLD = [20, 60], STRETCH = [30, 60], BLOCK = [300, 900];
// Short sessions: fewer sets and less rest, to keep several exercises.
const SHORT = { 10: { sets: 2, rest: 60 }, 20: { sets: 3, rest: 90 } };
const ORDER = { legs: 0, push: 0, pull: 0, core: 1, cardio: 2, mobility: 3 };

const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const hash = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return (h >>> 0) / 4294967296; };

export const blank = () => ({
  v: 1, ok: false, g: [], l: 0, d: [], t: 30, q: [], off: [], sw: {}, del: {}, add: {},
  fav: [], mv: {}, skip: {}, extra: [], backup: "",
  adj: {}, kg: {}, up: {}, log: [], c: 1, seed: "a", cur: null, theme: "auto", lang: "", sound: true, voice: true,
});

export const usable = (S, e) => e.need.every(any => any.some(x => S.q.includes(x)));
export const possible = (S, X) => X.list.filter(e => usable(S, e) && e.level <= (S.l || 1));

// The parts of a training. A body zone is the list of its muscles.
const BODY = { legs: "qghca", chest: "p", shoulders: "d", back: "bl", arms: "rif", core: "oxj" };
export const ZONES = [...Object.keys(BODY), "cardio", "mobility"];
export const zoneOf = e => e.move === "cardio" || e.move === "mobility" ? e.move : ZONES.find(z => BODY[z]?.includes(e.muscles[0]));
const works = (e, z) => zoneOf(e) === z || [...BODY[z] || ""].some(m => e.muscles.includes(m));
export const kept = (S, X) => possible(S, X).filter(e => !S.off.includes(e.id));

const range = (e, g) => {
  if (e.block) return { lo: BLOCK[0], hi: BLOCK[1], step: 30, u: "s" };
  if (e.timed) { const [lo, hi] = e.move === "mobility" ? STRETCH : HOLD; return { lo, hi, step: 5, u: "s" }; }
  const [lo, hi] = RULES[e.move === "mobility" ? "S" : g].reps;
  return { lo, hi, step: 1, u: "r" };
};
const bounds = R => [R.u === "r" ? -Math.min(3, R.lo - 3) : -Math.floor((R.lo - 10) / R.step), Math.floor((R.hi - R.lo) / R.step)];
const weekly = w => Math.floor((w - 1) / 2);
const rank = (S, e, g, w) => { const [a, b] = bounds(range(e, g)); return clamp(weekly(w) + (S.adj[e.id] || 0), a, b); };

// What carries the weight of an exercise: the vest, or the first item the person owns.
const LOADS = ["db", "kb", "bb", "ez", "wb", "pk"];
export const gear = (e, owned) => {
  if (e.vest) return "vs";
  const kinds = (e.need.find(q => q.some(x => LOADS.includes(x))) || []).filter(x => LOADS.includes(x));
  return kinds.find(x => owned.includes(x)) || kinds[0];
};
// Everything a session needs, in the order of use, with the weights of each load.
export function kit(S, list, X) {
  const out = new Map();
  for (const { id } of list) {
    const e = X.by[id], load = e.kg ? gear(e, S.q) : "";
    const used = e.need.map(any => any.includes(load) ? load : any.find(x => S.q.includes(x)) || any[0]);
    for (const x of used) {
      if (!out.has(x)) out.set(x, new Set());
      if (x === load) out.get(x).add(S.kg[id] ?? e.kg);
    }
  }
  return [...out].map(([item, kg]) => ({ item, kg: [...kg].sort((a, b) => a - b) }));
}
export const CHANGE = 60;
// Seconds to prepare the weight of exercise i: the same item was loaded differently
// earlier in the session, or the vest has to be put on.
export function change(S, list, i, X, kgAt) {
  const e = X.by[list[i].id];
  if (!e.kg) return 0;
  const item = gear(e, S.q);
  for (let j = i - 1; j >= 0; j--) {
    const p = X.by[list[j].id], kg = kgAt(j);
    if (p.kg && kg != null && gear(p, S.q) === item) return kg === kgAt(i) ? 0 : CHANGE;
  }
  return e.vest ? CHANGE : 0;
}

// Sets, repetitions or seconds, and rest, for one exercise in one week.
export function dose(S, e, g, w) {
  const R = range(e, g), rule = RULES[e.move === "mobility" ? "S" : g];
  const cap = SHORT[S.t] || { sets: 9, rest: 999 };
  const n = e.block ? 1 : Math.min(cap.sets, Math.max(2, rule.sets + (g === "S" ? 0 : S.l === 3 ? 1 : S.l === 1 ? -1 : 0)));
  return { n, r: R.lo + rank(S, e, g, w) * R.step, u: R.u, rest: e.block ? 60 : Math.min(cap.rest, rule.rest) };
}
const seconds = (e, o) => o.n * ((o.u === "s" ? o.r : o.r * 3.5) * (e.side ? 2 : 1) + o.rest);
// The length must not move with the answers, or sessions would gain and lose exercises.
const base = (S, e, g) => dose({ l: S.l, t: S.t, adj: {} }, e, g, 4);

export function session(S, w, L, X) {
  const list = L.map(x => {
    const o = { ...x, ...dose(S, X.by[x.id], x.g, w) };
    return { ...o, n: Math.min(o.n, x.max || o.n) };
  });
  const setup = list.reduce((a, _, i) => a + change(S, list, i, X, j => S.kg[list[j].id] ?? X.by[list[j].id].kg), 0);
  return { list, setup, min: Math.round((WARMUP + setup + list.reduce((a, o) => a + seconds(X.by[o.id], o), 0)) / 60) };
}

// Every session of one week. Same answers, same result. With zones, only those are worked.
export function plan(S, w, X, zones = []) {
  const all = kept(S, X), only = zones.length > 0, next = {}, seen = {}, turns = {}, missing = new Set();
  const pool = only ? all.filter(e => zones.includes(zoneOf(e))) : all;
  // Some zones have few exercises: those where the zone helps complete the session.
  const wide = only ? all.filter(e => zones.some(z => works(e, z))) : pool;
  let spin = 0;
  const items = Object.fromEntries(all.map(e => [e.id, kit(S, [e], X).map(x => x.item)]));
  // An exercise that uses equipment made for the goal goes first. The items take turns.
  const suited = (e, g) => {
    const l = items[e.id].filter(x => SUITS[g].includes(x)); if (!l.length) return 0;
    const used = x => turns[x] || 0, own = S.q.filter(x => SUITS[g].includes(x) && all.some(k => items[k.id].includes(x)));
    return (e.main ? 40 : 14) - Math.min(12, 3 * (Math.min(...l.map(used)) - Math.min(...own.map(used))));
  };
  const days = S.d.map((d, i) => {
    const picks = [], used = new Set(), worked = new Set();
    let left = S.t * 60 - WARMUP, last = "", filled = 0, failed = 0, spare = null;
    for (let j = 0; j < 30 && wide.some(e => !used.has(e.id)) && S.g.length; j++) {
      const g = S.g[(i + j) % S.g.length], { moves } = RULES[g];
      const turn = () => moves[(next[g] = (next[g] ?? -1) + 1) % moves.length];
      let c = [];
      for (let k = 0; k < zones.length && !c.length; k++) { const z = zones[spin++ % zones.length]; c = pool.filter(e => zoneOf(e) === z && !used.has(e.id)); }
      if (!c.length && only) c = wide.filter(e => !used.has(e.id));
      if (!c.length) {
        let move = turn();
        if (move === last && move !== "mobility") move = turn();
        if (!pool.some(e => e.move === move)) missing.add(move);
        c = pool.filter(e => e.move === move && !used.has(e.id));
      }
      if (!c.length) c = pool.filter(e => !used.has(e.id));
      const liked = e => S.fav.includes(e.id);
      const score = e => (seen[e.id] || 0) * (liked(e) ? 10 : e.block ? 30 : 100) - (liked(e) ? 70 : 0) - (e.goals.includes(g) ? 30 : 0) - (e.main ? 14 : 0)
        - suited(e, g) - e.level * 5 + (worked.has(e.move + e.muscles[0]) ? 16 : 0) + hash(S.seed + S.c + e.id) * 12;
      const scored = c.map(e => [score(e), e]).sort((a, b) => a[0] - b[0]);
      const key = `${d}-${j}`;
      let e = scored[0][1];
      const o = base(S, e, g);
      // Counted from the starting weights, for the same reason.
      const trail = [...picks, { id: e.id }], swap = change(S, trail, trail.length - 1, X, i => X.by[trail[i].id].kg);
      let time = seconds(e, o) + swap, max;
      if (time > left + 45 && filled) {
        if (e.block) { used.add(e.id); continue; }
        max = Math.floor((left + 45 - swap) / ((time - swap) / o.n));
        if (max < 2) { if (++failed > 3) break; used.add(e.id); continue; }
        time = swap + (time - swap) / o.n * max;
      }
      filled++;
      // A harder version replaces the exercise once it has become easy.
      for (let k = 0; k < 5 && S.up[e.id]; k++) {
        const h = X.by[S.up[e.id]];
        if (!h || !usable(S, h) || S.off.includes(h.id) || used.has(h.id)) break;
        e = h;
      }
      const chosen = X.by[S.sw[key]];
      if (chosen && usable(S, chosen) && !S.off.includes(chosen.id) && !used.has(chosen.id)) { used.add(e.id); e = chosen; }
      used.add(e.id); seen[e.id] = (seen[e.id] || 0) + 1; worked.add(e.move + e.muscles[0]);
      for (const x of items[e.id] || []) turns[x] = (turns[x] || 0) + 1;
      left -= time; last = e.move;
      const pick = { id: e.id, g, key, ...(max && { max }) };
      spare ??= pick;
      if (!S.del[key]) picks.push(pick);
    }
    // What was removed by hand must not empty a session that has changed since.
    if (!picks.length && spare) picks.push(spare);
    picks.sort((a, b) => ORDER[X.by[a.id].move] - ORDER[X.by[b.id].move]);
    (S.add[d] || []).forEach(id => {
      if (X.by[id] && usable(S, X.by[id]) && !S.off.includes(id) && !picks.some(p => p.id === id)) picks.push({ id, g: S.g[0], key: `+${d}-${id}` });
    });
    return { d, ...session(S, w, picks, X) };
  });
  return { days, missing: [...missing] };
}

// One session outside the programme, for some zones only.
// A session planned for later keeps its salt, or each log would change its exercises.
export function single(S, zones, t, w, X, salt = S.log.length) {
  const one = { ...S, t, d: [0], sw: {}, del: {}, add: {}, seed: S.seed + salt };
  return kept(S, X).some(e => zones.includes(zoneOf(e))) ? plan(one, w, X, zones).days[0] : null;
}

// Sets of a week by zone, counted on the main muscle: done, and still planned.
export function balance(S, w, X) {
  const out = Object.fromEntries(ZONES.map(z => [z, { done: 0, all: 0 }]));
  const count = (id, n, was) => { const o = out[zoneOf(X.by[id])]; o.all += n; if (was) o.done += n; };
  S.log.filter(x => x.c === S.c && x.w === w).forEach(x => x.r.forEach(r => count(r.id, r.reps.length, true)));
  if (w >= week(S)) plan(S, w, X).days.forEach(s => { if (!closed(S, w, s.d)) s.list.forEach(o => count(o.id, o.n)); });
  return out;
}

// The zones that complete the programme on one day of the week. Never a muscle worked as
// the main one that day, the day before or the day after; then those the week works least.
export function complement(S, w, X, on) {
  const all = balance(S, w, X), cal = calendar(S, w), close = x => [0, 1, 6].includes((x - on + 7) % 7);
  const near = [
    ...plan(S, w, X).days.filter(s => close(cal[s.d]) && !skipped(S, w, s.d)).flatMap(s => (done(S, w, s.d)?.r || s.list).map(o => o.id)),
    ...S.log.filter(x => x.free && x.c === S.c && x.w === w && close(x.d)).flatMap(x => x.r.map(r => r.id)),
  ].map(id => X.by[id]);
  const some = kept(S, X), order = l => l.filter(z => some.some(e => zoneOf(e) === z)).sort((a, b) => rate[a] - rate[b]);
  const rate = Object.fromEntries(ZONES.map(z => [z, all[z].all + near.filter(e => works(e, z)).length]));
  const body = order(Object.keys(BODY).filter(z => !near.some(e => zoneOf(e) === z))).slice(0, 2);
  const calm = order(["mobility", "cardio"]);
  const out = [...body, ...calm.slice(0, 3 - Math.max(1, body.length))];
  return ZONES.filter(z => out.includes(z));
}

// A session keeps the name of its day in the programme. This gives the day it is
// done on: { programme day: real day }, one session a day at most.
export function calendar(S, w) {
  const out = {}, free = x => !Object.values(out).includes(x);
  const put = (d, x) => { while (!free(x)) x = (x + 1) % 7; out[d] = x; };
  S.d.forEach(d => { const x = done(S, w, d); if (x) put(d, x.on ?? d); });
  S.d.forEach(d => { if (!(d in out)) put(d, S.mv[`${w}-${d}`] ?? d); });
  return out;
}
// Moves a session to another day. If that day has one to do, the two change places.
export function move(S, w, d, to) {
  const cal = calendar(S, w), other = S.d.find(x => x !== d && cal[x] === to);
  if (done(S, w, d) || other !== undefined && done(S, w, other)) return false;
  // Every day is written down, or one move could push another session.
  if (other !== undefined) cal[other] = cal[d];
  cal[d] = to;
  for (const x of S.d) if (!done(S, w, x)) S.mv[`${w}-${x}`] = cal[x];
  return true;
}

// A session outside the programme never counts as one of its days.
export const done = (S, w, d) => S.log.find(x => !x.free && x.c === S.c && x.w === w && x.d === d);
// A session skipped is not logged, but it no longer holds its week back.
export const skipped = (S, w, d) => !done(S, w, d) && !!S.skip[`${w}-${d}`];
const closed = (S, w, d) => !!(done(S, w, d) || S.skip[`${w}-${d}`]);
const allClosed = (S, w) => S.d.every(d => closed(S, w, d));
// Like the mark of record(), « end » keeps the week closed if a day is added afterwards.
export function skip(S, w, d) { S.skip[`${w}-${d}`] = 1; if (allClosed(S, w)) S.skip[`${w}-end`] = 1; }
export function unskip(S, w, d) { delete S.skip[`${w}-${d}`]; delete S.skip[`${w}-end`]; }
// The week moves on only when all its sessions are done or skipped. It starts from the last
// week logged, so a day added later does not send anyone back to week 1.
export const week = S => {
  const w = Math.max(1, ...S.log.filter(x => x.c === S.c && !x.free).map(x => x.w));
  const over = w => S.log.some(x => x.c === S.c && x.w === w && x.end) || !!S.skip[`${w}-end`] || allClosed(S, w);
  let n = w; while (n <= WEEKS && over(n)) n++;
  return n;
};
// Logs a session, and marks the one that ends its week: the week stays closed,
// even if a day is added afterwards.
export function record(S, x) {
  S.log.push(x);
  if (!x.free && allClosed(S, x.w)) x.end = true;
}
export const nextDay = (S, w) => { const cal = calendar(S, w); return S.d.filter(d => !closed(S, w, d)).sort((a, b) => cal[a] - cal[b])[0]; };

// The weight one notch up or down. A weighted vest goes from 1 to 20 kg, by whole kilos.
export const VEST = [1, 20];
export const notch = (e, kg, v, step) => e.vest ? clamp(Math.round(kg) + v, ...VEST) : clamp(kg + v * step, 0, 999);

// What the next step up or down would weigh: about 5 %, or 1 kg for the vest.
export function nextKg(S, e, v) {
  const kg = S.kg[e.id] ?? e.kg;
  return notch(e, kg, v, Math.max(.5, Math.round(kg * .05 * 2) / 2));
}
// The top of the range, where "easy" raises the weight.
export const top = (e, g) => { const { hi, u } = range(e, g); return { r: hi, u }; };

// The answer after an exercise: 1 easy, 0 fine, -1 hard. Returns what changes.
export function answer(S, e, o, w, v, X) {
  if (!v) return null;
  const R = range(e, o.g), [a, b] = bounds(R), now = rank(S, e, o.g, w), to = clamp(now + v, a, b);
  if (to !== now) { S.adj[e.id] = to - weekly(w); return { k: R.u === "s" ? "time" : "reps", v: v * R.step }; }
  if (e.kg) {
    const kg = S.kg[e.id] ?? e.kg, n = nextKg(S, e, v);
    if (n === kg) return null;
    S.kg[e.id] = n;
    if (v > 0) S.adj[e.id] = -weekly(w);
    return { k: "kg", v: n - kg };
  }
  const base = v < 0 && Object.keys(S.up).find(id => S.up[id] === e.id);
  if (base) { delete S.up[base]; return { k: "down", v: base }; }
  const h = v > 0 && X.by[e.harder];
  if (h && usable(S, h) && !S.off.includes(h.id)) { S.up[e.id] = h.id; return { k: "up", v: h.id }; }
  return null;
}

// Back to week 1, after eight weeks or before: the level reached becomes the starting
// point, and the log stays.
export function again(S) {
  const reached = weekly(Math.min(week(S), WEEKS));
  for (const id of new Set(S.log.filter(x => x.c === S.c).flatMap(x => x.r.map(r => r.id)))) S.adj[id] = (S.adj[id] || 0) + reached;
  S.c++; S.sw = {}; S.del = {}; S.add = {}; S.mv = {}; S.skip = {}; S.extra = []; S.cur = null;
}

// Anything read from storage or from a file goes through here first.
export function clean(raw, X, equipment) {
  const S = blank();
  if (!raw || typeof raw !== "object" || raw.v !== 1) return null;
  const list = (v, ok) => Array.isArray(v) ? [...new Set(v.filter(ok))] : [];
  const num = (v, a, b, or) => typeof v === "number" && Number.isFinite(v) ? clamp(v, a, b) : or;
  const int = (v, a, b, or) => Math.round(num(v, a, b, or));
  const known = id => typeof id === "string" && Object.hasOwn(X.by, id);
  const map = (v, key, val) => Object.fromEntries(Object.entries(v && typeof v === "object" ? v : {}).filter(([k]) => key(k)).map(([k, x]) => [k, val(x)]).filter(([, x]) => x !== undefined));
  const day = d => Number.isInteger(d) && d >= 0 && d < 7, slot = k => /^[0-6]-\d{1,2}$/.test(k);
  const change = c => !c || typeof c !== "object" ? null : ["up", "down"].includes(c.k) ? (known(c.v) ? { k: c.k, v: c.v } : null)
    : ["reps", "time", "kg"].includes(c.k) && Number.isFinite(c.v) ? { k: c.k, v: c.v } : null;
  const result = r => r && known(r.id) ? { id: r.id, u: r.u === "s" ? "s" : "r", reps: (Array.isArray(r.reps) ? r.reps : []).slice(0, 20).map(x => int(x, 0, 9999, 0)), kg: r.kg == null ? null : num(r.kg, 0, 999, 0), ch: change(r.ch) } : null;
  S.g = list(raw.g, x => GOALS.includes(x)); S.l = int(raw.l, 0, 3, 0); S.d = list(raw.d, day).sort();
  S.t = TIMES.includes(raw.t) ? raw.t : 30; S.q = list(raw.q, x => equipment.includes(x)); S.off = list(raw.off, known);
  S.sw = map(raw.sw, slot, x => known(x) ? x : undefined); S.del = map(raw.del, slot, x => x ? 1 : undefined);
  S.add = map(raw.add, k => /^[0-6]$/.test(k), x => list(x, known));
  S.adj = map(raw.adj, known, x => int(x, -30, 30, 0)); S.kg = map(raw.kg, known, x => num(x, 0, 999, 0));
  for (const id of Object.keys(S.kg)) if (X.by[id].vest) S.kg[id] = clamp(Math.round(S.kg[id]), ...VEST);
  const date = x => typeof x === "string" && /^\d{4}-\d\d-\d\d$/.test(x) && !Number.isNaN(Date.parse(x));
  // A first version had a setting for each zone: what it left out becomes unticked.
  for (const [z, v] of Object.entries(raw.zone && typeof raw.zone === "object" ? raw.zone : {})) if (v === 0 && ZONES.includes(z)) S.off = [...new Set([...S.off, ...X.list.filter(e => zoneOf(e) === z || raw.strict === true && works(e, z)).map(e => e.id)])];
  S.fav = list(raw.fav, known); S.backup = date(raw.backup) ? raw.backup : "";
  S.mv = map(raw.mv, k => /^[1-8]-[0-6]$/.test(k), x => day(x) ? x : undefined);
  S.skip = map(raw.skip, k => /^[1-8]-([0-6]|end)$/.test(k), x => x ? 1 : undefined);
  S.extra = (Array.isArray(raw.extra) ? raw.extra : []).filter((x, i, l) => x && date(x.at) && l.findIndex(y => y?.at === x.at) === i).slice(0, 14)
    .map(x => ({ at: x.at, z: list(x.z, z => ZONES.includes(z)), t: TIMES.includes(x.t) ? x.t : 20, k: int(x.k, 0, 9999, 0) })).filter(x => x.z.length);
  S.up = map(raw.up, known, x => known(x) ? x : undefined);
  S.c = int(raw.c, 1, 999, 1); S.seed = /^[a-z0-9]{1,12}$/.test(raw.seed) ? raw.seed : "a";
  S.theme = ["auto", "light", "night"].includes(raw.theme) ? raw.theme : "auto";
  S.lang = ["fr", "en"].includes(raw.lang) ? raw.lang : ""; S.sound = raw.sound !== false; S.voice = raw.voice !== false;
  S.log = (Array.isArray(raw.log) ? raw.log : []).slice(-5000).map(x => x && day(x.d) && /^\d{4}-\d\d-\d\d$/.test(x.at) ? {
    c: int(x.c, 1, 999, 1), w: int(x.w, 1, WEEKS, 1), d: x.d, at: x.at, min: int(x.min, 0, 600, 0), ...(x.end === true && { end: true }), ...(x.free === true && { free: true }), ...(day(x.on) && { on: x.on }), r: (Array.isArray(x.r) ? x.r : []).slice(0, 60).map(result).filter(Boolean),
  } : null).filter(Boolean);
  S.ok = !!(raw.ok && S.g.length && S.l && S.d.length && kept(S, X).length);
  const c = raw.cur;
  if (S.ok && c && (S.d.includes(c.d) || c.free === true && day(c.d)) && Array.isArray(c.L) && ["warm", "set", "rest", "feel"].includes(c.p)) {
    const L = c.L.slice(0, 60).map(o => o && known(o.id) && GOALS.includes(o.g) ? { id: o.id, g: o.g, key: String(o.key).slice(0, 60), n: int(o.n, 1, 20, 2), r: int(o.r, 1, 9999, 10), u: o.u === "s" ? "s" : "r", rest: int(o.rest, 0, 600, 60) } : null);
    if (L.length && L.every(Boolean)) {
      const x = int(c.x, 0, L.length - 1, 0), s = int(c.s, 0, L[x].n, 0);
      S.cur = { w: int(c.w, 1, WEEKS, 1), d: c.d, ...(c.free === true && { free: true }), ...(c.free === true && date(c.at) && { at: c.at }), L, x, s, n: int(c.n, 1, 9999, L[x].r), p: c.p === "set" && s >= L[x].n ? "feel" : c.p,
        ms: int(c.ms, 0, 36e6, 0), r: (Array.isArray(c.r) ? c.r : []).slice(0, 60).map(result) };
    }
  }
  return S;
}
