import { EXERCISES as X, EQUIPMENT, ITEMS, WARM, onRings } from "./exercises.js";
import { POSES } from "./poses.js";
import { draw, PALETTES } from "./figure.js";
import { TEXT, SOURCES } from "./text.js";
import { AREAS, areas } from "./areas.js";
import { GOALS, TIMES, WEEKS, blank, usable, kept, plan, done, week, nextDay, record, answer, notch, gear, change, nextKg, top, kit, again, clean, ZONES, zoneOf, single, skip, unskip, skipped, complement, balance, calendar, move } from "./model.js";

const $ = q => document.querySelector(q), all = q => [...document.querySelectorAll(q)], root = document.documentElement;
const KEY = "limber", MOVES = ["legs", "push", "pull", "core", "cardio", "mobility"];
const load = text => { try { return clean(JSON.parse(text), X, ITEMS); } catch { return null; } };
const read = () => { try { return localStorage[KEY]; } catch { return ""; } };

let S = load(read()) || blank();
// What is on screen. None of it is stored.
let view = "", step = 0, editing = "", fresh = false, day = null, shown = null, open = null, family = null, filter = "all", find = "";
let chart = null, sure = false, example = null, picking = null, pending = null, installer = null, warm = 0, last = null;
// The filters of the list of exercises, and what it was before a grouped change.
let byZone = [], byItem = [], before = null;
// The session of the day being prepared: its zones and its length.
let box = null;
let T, L;
const setLanguage = () => {
  L = S.lang || (navigator.language || "").slice(0, 2).toLowerCase(); if (!TEXT[L]) L = "en";
  T = TEXT[L]; root.lang = L; document.title = T.title;
};
setLanguage();
if (!read()) S.seed = Math.random().toString(36).slice(2, 8) || "a";

/* pieces of page */
// With rings and no straps, the shared exercises speak of rings.
const words = id => { const e = X.by[id]; return (e.ring && onRings(S.q) ? e.ring : e)[L]; };
const name = id => words(id).name;
const fix = html => html.replaceAll("'", "’");
const still = matchMedia("(prefers-reduced-motion: reduce)");
const fig = (id, k = "") => `<svg class="f" viewBox="0 -14 120 112" data-e="${id}" data-k="${k}" role="img" aria-label="${name(id)}"></svg>`;
// Without motion, both ends of the movement are shown side by side.
const big = id => still.matches ? `<div class="pair">${fig(id, 0)}${fig(id, 1)}</div>` : fig(id);
const btn = (a, t, c = "", x = "") => `<button type="button" data-a="${a}" class="${c}" ${x}>${t}</button>`;
const pressed = v => `aria-pressed="${!!v}"`;
const option = (a, t, sub, on, round) => btn(a, `<span><b>${t}</b>${sub ? `<small>${sub}</small>` : ""}</span><u class="${round ? "o" : ""}" aria-hidden="true">${on ? "✓" : ""}</u>`, "op", pressed(on));
const num = n => L === "fr" ? String(n).replace(".", ",") : String(n);
// "1 minute", but "2 minutes".
const unit = (n, word) => n === 1 || n === 0 && L === "fr" ? word.replace(/s$/, "") : word;
const clockText = n => `${Math.floor(n / 60)}:${String(n % 60).padStart(2, "0")}`;
const amount = (r, u) => u === "r" ? `${r}\u00a0${T.reps}` : r < 120 ? `${r}\u00a0${T.sec}` : `${Math.floor(r / 60)}\u00a0${T.min}${r % 60 ? " " + r % 60 : ""}`;
const doseText = o => (o.n > 1 ? `${o.n} × ` : "") + amount(o.r, o.u) + (X.by[o.id].side ? ` ${T.each}` : "");
const kgOf = id => S.kg[id] ?? X.by[id].kg;
const loadText = id => X.by[id].kg ? `, ${num(kgOf(id))}\u00a0kg` : "";
const gearName = id => T.items[gear(X.by[id], S.q)];
// The weight is a button wherever a session is listed: it opens the sheet of the exercise.
const loadPill = o => X.by[o.id].kg ? btn(`see:${o.id}:${o.g}`, `${gearName(o.id)}${T.colon} <b>${num(kgOf(o.id))}\u00a0kg</b>`, "sec pill", `aria-label="${T.setLoad}${T.colon} ${gearName(o.id)}, ${num(kgOf(o.id))} kg"`) : "";
// What to take out before the session. Nothing is said when it needs nothing.
const kitText = list => {
  const all = kit(S, list, X).map(({ item, kg }) => T.items[item] + (kg.length ? ` (${kg.map(num).join(T.and)}\u00a0kg)` : ""));
  return all.length ? `<p class="kit"><b>${T.kit}${T.colon}</b> ${all.join(", ")}</p>` : "";
};
// What a week does with the equipment: how many exercises use each item, and what stays out.
const gearText = days => {
  if (!S.q.length) return "";
  const n = {}; days.forEach(s => s.list.forEach(o => kit(S, [o], X).forEach(({ item }) => n[item] = (n[item] || 0) + 1)));
  const used = S.q.filter(x => n[x]).sort((a, b) => n[b] - n[a]), out = S.q.filter(x => !n[x] && !EQUIPMENT.home.includes(x));
  return `<p class="mut">${used.length ? `${T.gearUsed}${T.colon} ${used.map(x => `${T.items[x]} (${n[x]})`).join(", ")}. ` : ""}${out.length ? `${T.gearOut}${T.colon} ${out.map(x => T.items[x]).join(", ")}.` : ""}</p>`;
};
// The extra sessions still to come, and the exercises of one of them.
const extras = () => S.extra.filter(x => x.at >= iso()).sort((a, b) => a.at < b.at ? -1 : 1);
const extraAt = at => S.extra.find(x => x.at === at);
const extraList = x => single(S, x.z, x.t, Math.min(week(S), WEEKS), X, x.k);
const dayOf = at => (new Date(at + "T12:00").getDay() + 6) % 7;
// English days keep their capital.
const dayName = at => at === iso() ? T.todayWord : L === "fr" ? T.days[dayOf(at)].toLowerCase() : T.days[dayOf(at)];
const extraCard = x => {
  const l = extraList(x);
  return `<div class="card col"><h3>${T.free}, ${dayName(x.at)}</h3><p class="mut">${lower(x.z).replace(/^./, c => c.toUpperCase())}. ${l ? T.about(l.list.length, l.min) + "." : T.nothing}</p>${l ? kitText(l.list) : ""}<div class="ch">${l ? btn("extrago:" + x.at, T.start, x.at === iso() ? "go" : "sec") : ""}${btn("free:" + x.at, T.change, "sec")}${btn("extradel:" + x.at, T.drop2, "lk")}</div></div>`;
};
const setupText = s => s.setup ? ` ${T.setup(s.setup / 60)}` : "";
const loadRow = (id, own = "") => `<div class="ln" id="load"><span><b>${gearName(id)}</b><br><small>${X.by[id].vest ? T.vestText : T.loadText}</small></span><span class="tag">${btn("kg:-1" + own, "−", "sec rd", `aria-label="${T.lessLoad}"`)} <b>${num(kgOf(id))} kg</b> ${btn("kg:1" + own, "+", "sec rd", `aria-label="${T.moreLoad}"`)}</span></div>`;
const logText = r => r.reps.map(x => r.u === "s" && x >= 120 ? clockText(x) : x).join(" · ") + (r.u === "r" ? ` ${T.reps}` : r.reps.some(x => x >= 120) ? "" : ` ${T.sec}`) + (r.kg ? `, ${num(r.kg)}\u00a0kg` : "");
const line = (a, b, tight) => `<div class="ln"${tight ? ' style="padding:7px 0"' : ""}><span>${a}</span><span class="mut" style="text-align:right">${b}</span></div>`;
const heart = id => S.fav.includes(id) ? ` <span class="fav" role="img" aria-label="${T.liked}">♥</span>` : "";
const favBtn = id => btn("fav:" + id, `${S.fav.includes(id) ? "♥" : "♡"} ${T.like}`, "sec", pressed(S.fav.includes(id)));
const row = (o, d) => {
  const menu = open === d + o.key;
  return `<div class="ex">${btn(`see:${o.id}:${o.g}`, fig(o.id), "pic", `aria-label="${T.see}${T.colon} ${name(o.id)}"`)}<div><b>${name(o.id)}${heart(o.id)}</b><small>${doseText(o)}</small></div>
  ${btn("menu:" + d + o.key, "···", "mn", `aria-expanded="${menu}" aria-label="${T.options(name(o.id))}"`)}${loadPill(o)}
  ${menu ? `<div class="ch">${o.key[0] === "+" ? "" : btn(`swap:${o.key}:${o.id}`, T.swap, "sec")}${favBtn(o.id)}${btn(`remove:${d}:${o.key}`, T.remove, "sec")}${btn("never:" + o.id, T.never, "sec")}</div>` : ""}</div>`;
};
const missing = p => p.missing.length ? `<p class="mut">${T.missing(p.missing.map(m => T.moves[m].toLowerCase()).join(", "))}</p>` : "";
const touched = d => S.add[d]?.length || [...Object.keys(S.sw), ...Object.keys(S.del)].some(k => k.startsWith(d + "-"));
const tools = d => `<div class="ch" style="margin-top:14px">${btn("add:" + d, "+ " + T.add, "sec")}${touched(d) ? btn("reset:" + d, T.reset, "lk") : ""}</div>`;
const plain = t => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const matches = e => (filter === "all" || e.move === filter) && plain(name(e.id) + " " + [...e.muscles].map(m => T.muscles[m]).join(" ")).includes(plain(find.trim()));
const chips = act => `<div class="ch">${["all", ...MOVES].map(m => btn(`${act}:${m}`, m === "all" ? T.all : T.moves[m], "", pressed(filter === m))).join("")}</div>`;
// An exercise left out must stay in the list, or nobody could bring it back.
const choices = () => X.list.filter(e => usable(S, e) && (e.level <= S.l || S.off.includes(e.id)));
const keptCount = () => { const c = choices(); return T.kept(c.filter(e => !S.off.includes(e.id)).length, c.length); };

// The equipment that filters the list: nothing, or an item the person owns.
const items = () => ["none", ...S.q].filter(x => choices().some(e => holds(e, x)));
const holds = (e, x) => x === "none" ? !e.need.length : e.need.flat().includes(x);
// How much an exercise works the areas chosen. The most demanding come first.
const PARTS = Object.fromEntries(X.list.map(e => [e.id, areas(e)]));
const effort = e => Math.max(0, ...byZone.map(a => PARTS[e.id][a] || 0));
const partText = e => [[2, T.much], [1, T.little]].map(([n, t]) => [t, AREAS.filter(a => PARTS[e.id][a] === n).map(a => T.areas[a].toLowerCase()).join(", ")]).filter(x => x[1]).map(x => x[0] + T.colon + " " + x[1]).join("<br>");
const listed = () => choices().filter(e => (!byZone.length || effort(e)) && (!byItem.length || byItem.some(x => holds(e, x))) && matches(e)).sort((a, b) => effort(b) - effort(a));
const checks = () => listed().map(e => `<div class="ex pickable ${S.off.includes(e.id) ? "off" : ""}">${btn("see:" + e.id, fig(e.id), "pic", `aria-label="${T.see}${T.colon} ${name(e.id)}"`)}
  <label for="c-${e.id}" style="cursor:pointer"><b>${name(e.id)}</b><small>${partText(e)}</small></label>${btn("fav:" + e.id, S.fav.includes(e.id) ? "♥" : "♡", "hb", `${pressed(S.fav.includes(e.id))} aria-label="${T.like}${T.colon} ${name(e.id)}"`)}<input type="checkbox" id="c-${e.id}" data-c="${e.id}" ${S.off.includes(e.id) ? "" : "checked"}></div>`).join("");
// What can be done at once to the exercises shown.
const bulk = () => {
  const l = listed(), all = l.length === choices().length, on = l.some(e => !S.off.includes(e.id)), off = l.some(e => S.off.includes(e.id));
  return `<b aria-live="polite">${l.length ? T.shown(l.length) : T.nothing}</b><div class="ch">${l.length && !all ? btn("bulk:only", T.keepThese, "sec") : ""}${on ? btn("bulk:off", all ? T.dropAll : T.dropThese, "sec") : ""}${off ? btn("bulk:on", all ? T.keepAll : T.backThese, "sec") : ""}${before ? btn("bulk:undo", T.undo, "lk") : ""}</div>`;
};
const filters = (act, title, list, text, on) => `<div><small>${title}</small><div class="ch ${list.length > 8 ? "many" : ""}" role="group" aria-label="${title}">${list.map(x => btn(`${act}:${x}`, text(x), "", pressed(on.includes(x)))).join("")}</div></div>`;
const relist = () => { $("#kept").textContent = keptCount(); $("#bulk").innerHTML = fix(bulk()); $("#checks").innerHTML = fix(checks()); watch(); };
const unfilter = () => { byZone = []; byItem = []; before = null; filter = "all"; find = ""; };

const lower = list => list.map(z => T.zones[z].toLowerCase()).join(", ");
const QUIZ = [
  { ok: () => S.g.length, body: () => `<div class="ops">${GOALS.map(k => option("g:" + k, ...T.goals[k], S.g.includes(k))).join("")}</div>`, sum: () => S.g.map(g => T.goals[g][0]).join(", ") },
  { ok: () => S.l, body: () => `<div class="ops">${T.levels.map((x, i) => option("l:" + (i + 1), ...x, S.l === i + 1, 1)).join("")}</div>`, sum: () => T.levels[S.l - 1][0] },
  { ok: () => S.d.length, body: () => `<div class="d7">${T.days.map((x, i) => btn("d:" + i, `${x.slice(0, 3)}<b>${S.d.includes(i) ? "✓" : ""}</b>`, "", `${pressed(S.d.includes(i))} aria-label="${x}"`)).join("")}</div><h3>${T.length}</h3><div class="ch">${TIMES.map(x => btn("t:" + x, `${x} ${T.min}`, "", pressed(S.t === x))).join("")}</div>`,
    sum: () => S.d.map(d => T.days[d].slice(0, 3)).join(", ") + `, ${S.t} ${T.min}` },
  { ok: () => 1, body: () => `<div class="ops">${Object.entries(EQUIPMENT).map(([k, list]) => {
    const own = list.filter(x => S.q.includes(x)), on = family === k;
    return `<div class="fam">${btn("fam:" + k, `<span><b>${T.groups[k]}</b><small>${own.length ? own.map(x => T.items[x]).join(", ") : list.slice(0, 3).map(x => T.items[x]).join(", ") + "…"}</small></span><span aria-hidden="true">${on ? "−" : "+"}</span>`, "op", `aria-expanded="${on}"`)}${on ? `<div class="ch">${list.map(x => btn("q:" + x, T.items[x], "", pressed(S.q.includes(x)))).join("")}</div>` : ""}</div>`;
  }).join("")}</div>`, sum: () => S.q.length ? S.q.map(x => T.items[x]).join(", ") : T.none },
  { ok: () => kept(S, X).length, body: () => `<p><b id="kept" aria-live="polite">${keptCount()}</b></p><input type="search" id="find" value="${find.replace(/[&"<]/g, "")}" placeholder="${T.search}" aria-label="${T.search}">
    ${filters("byzone", T.zone, AREAS, a => T.areas[a], byZone)}${items().length > 1 ? filters("byitem", T.q[3][3], items(), x => x === "none" ? T.bare : T.items[x], byItem) : ""}
    <div class="bulk" id="bulk">${bulk()}</div><div id="checks">${checks()}</div>`, sum: keptCount },
];

const sample = () => {
  const list = [];
  for (let w = 1; w < 5; w++) plan(S, w, X).days.forEach((s, i) => list.push({ c: 1, w, d: s.d, at: "", min: s.min - (w * 3 + i * 2) % 4, r: s.list.map((o, j) => ({ id: o.id, u: o.u, kg: X.by[o.id].kg ? kgOf(o.id) + (w > 2 ? X.by[o.id].vest ? 1 : .5 : 0) : null, ch: null, reps: Array.from({ length: o.n }, (_, k) => o.r + (o.u === "s" ? 0 : (w >> 1) - (k + j) % 2)) })) }));
  return list;
};
const bars = list => { const top = Math.max(1, ...list.map(x => x.v)); return list.map(x => `<div class="rw"><span>${T.wk(x.w)}</span><i style="width:${x.v / top * 100}%"></i><b class="tag">${x.t}</b></div>`).join(""); };
const sets = x => x.r.reduce((n, r) => n + r.reps.length, 0), sum = (list, f) => list.reduce((n, x) => n + f(x), 0);
const totals = x => `<div class="st"><div><b>${x.min}</b>${unit(x.min, T.minutes)}</div><div><b>${x.r.length}</b>${unit(x.r.length, T.exercises)}</div><div><b>${sets(x)}</b>${unit(sets(x), T.sets)}</div></div>`;
// The day of today, plus some days, where the person is.
const iso = (plus = 0) => { const t = new Date(); t.setDate(t.getDate() + plus); return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, "0")}-${String(t.getDate()).padStart(2, "0")}`; };
const weekday = () => (new Date().getDay() + 6) % 7;
const date = at => at ? new Date(at + "T12:00").toLocaleDateString(L, { day: "numeric", month: "long", year: "numeric" }) : "";

const balanceCard = (w, past) => {
  const all = balance(S, w, X), top = Math.max(1, ...ZONES.map(z => all[z].all));
  const none = past ? [] : ZONES.filter(z => !all[z].all && choices().some(e => zoneOf(e) === z && !S.off.includes(e.id)));
  return `<div class="card bal"><h3>${T.balance}</h3><p class="mut">${T.balanceText}</p>${ZONES.map(z => { const { done: n, all: m } = all[z]; return `<div class="rw"><span>${T.zones[z]}</span><i aria-hidden="true" style="width:${m / top * 100}%"><u style="width:${m ? n / m * 100 : 0}%"></u></i><b class="tag">${m ? `${n} / ${m}` : "0"}</b></div>`; }).join("")}${none.length ? `<p style="margin:10px 0">${T.forgotten(lower(none))}</p>${btn("edit:4", T.setZones, "sec")}` : ""}</div>`;
};
// The log lives in this browser only: once a month, propose to export it.
const nudge = () => {
  const from = S.backup || S.log[0]?.at;
  return S.log.length > 2 && from <= iso(-30) ? `<div class="card col"><p>${T.nudge}</p><div class="ch">${btn("export", T.export, "sec")}${btn("later", T.later, "lk")}</div></div>` : "";
};

const VIEWS = {
  hello: () => `<div class="two"><div class="col"><h1 tabindex="-1">${T.hello}</h1><p>${T.helloText}</p><ol class="how">${T.how.map(x => `<li><div><h3>${x[0]}</h3><p class="mut">${x[1]}</p></div></li>`).join("")}</ol><div class="ch">${btn("begin", T.create, "go")}${btn("import", T.importHave, "lk")}</div><p class="mut">${T.pain}</p></div><div class="stage">${big("reverselunge")}</div></div>`,

  quiz: () => {
    const q = T.q[step];
    return `<div class="q card col">${editing && !fresh ? "" : `<div class="bar"><i style="width:${(step + 1) * 20}%"></i></div>`}<div><p class="mut">${editing && !fresh ? T.editing : T.step(step + 1)}</p><h2 tabindex="-1">${q[0]}</h2><p class="mut" style="margin-top:6px">${q[1]}</p></div>${QUIZ[step].body()}
    <div class="foot">${btn("back", editing && (!fresh || !step) ? T.cancel : T.back, "lk")}${btn("next", editing && !fresh ? T.save : step === 4 ? T.create : T.next, "go")}</div></div>`;
  },

  ready: () => {
    const p = plan(S, 1, X);
    return `<div class="col"><div><h1 tabindex="-1">${T.ready}</h1><p style="margin-top:8px">${T.readyText(S.d.length)}</p>${fresh ? `<p class="mut" style="margin-top:8px">${T.freshText}</p>` : ""}</div>${gearText(p.days)}${missing(p)}<div class="week">${p.days.map(s => `<div class="card"><h3>${T.days[s.d]}</h3><small>${T.about(s.list.length, s.min)}</small><div style="margin-top:8px">${s.list.map(o => row(o, s.d)).join("")}</div>${tools(s.d)}</div>`).join("")}</div>
    <div class="ch">${btn("keep", T.keep, "go")}${btn("redo", T.redo, "lk")}</div></div>`;
  },

  today: () => {
    const w = week(S);
    if (w > WEEKS) return `<div class="q card col"><h1 tabindex="-1">${T.finished}</h1><p>${T.finishedText}</p>${btn("again", T.again, "go")}${btn("free", T.free, "sec")}${btn("stats", T.seeStats, "lk")}</div>`;
    const p = plan(S, w, X), next = nextDay(S, w), cal = calendar(S, w), slot = x => S.d.find(d => cal[d] === x), now = slot(weekday()), n = S.d.filter(d => done(S, w, d)).length;
    const free = S.cur?.free;
    // The extra session of today comes first, the others after the programme.
    const more = today => extras().filter(x => (x.at === iso()) === today && !(free && S.cur.at === x.at)).map(extraCard).join("");
    if (!S.d.includes(day)) day = S.cur && !free && S.cur.w === w ? S.cur.d : now !== undefined && !done(S, w, now) && !skipped(S, w, now) ? now : next;
    const s = p.days.find(x => x.d === day), log = done(S, w, day), off = skipped(S, w, day), paused = !free && S.cur?.d === day && S.cur.w === w, list = paused ? S.cur.L : s.list;
    return `<div class="col"><div class="ln" style="padding:0"><h2 tabindex="-1">${T.week(w)}</h2><span class="mut">${T.count(n, S.d.length)}</span></div>
    ${nudge()}${free ? `<div class="card col"><h3>${T.freePaused}</h3><p class="mut">${S.cur.L.map(o => name(o.id)).join(", ")}</p><div class="ch">${btn("resume", T.resume, "go")}${btn("drop", T.drop, "lk")}</div></div>` : ""}${more(true)}
    <div class="d7">${T.days.map((x, i) => {
      const at = iso(i - weekday()), ahead = i >= weekday(), has = ahead && extraAt(at);
      const d = slot(i), on = d !== undefined, ok = on && done(S, w, d), no = on && skipped(S, w, d), label = `${x.slice(0, 3)}<b>${on ? ok ? "✓" : no ? "×" : "•" : has ? "•" : ahead ? "+" : "–"}</b>`;
      return on ? btn("day:" + d, label, ok ? "ok" : "", `${pressed(day === d)} aria-label="${x}, ${ok ? T.doneDay : no ? T.skippedDay : T.planned}"`) : ahead ? btn("free:" + at, label, has ? "" : "no", `aria-label="${x}, ${has ? T.free : T.rest + ", " + T.addFree}"`) : btn("rest:" + i, label, "no", `aria-label="${x}, ${T.rest}"`);
    }).join("")}</div>
    <div class="two"><div class="col"><div class="stage hero"><div><h2>${T.days[cal[day]]}</h2><p>${log ? T.wasDone(log.min) : off ? T.wasSkipped : `${T.about(list.length, s.min)}.${setupText(s)} ${day === now ? T.isToday : day === next ? T.anyDay : ""}`}</p>${log || off ? "" : kitText(list)}
    ${log ? btn("day:" + next, T.seeNext, "go") : off ? btn("unskip:" + w + "-" + day, T.unskip, "go") : btn("play", paused ? T.resume : T.start, "go")}${paused ? btn("restart", T.restart, "lk", 'style="color:inherit"') : ""}</div>${fig((log ? log.r : list)[0]?.id ?? "squat")}</div>
    <div class="ch">${btn("free", T.free, "sec")}${log || off ? "" : btn("moving", T.move, "sec") + btn("skipday", T.skipDay, "sec")}</div></div>
    <div class="card"><h3>${log ? T.didList : T.list}</h3>${log ? log.r.map(r => line(name(r.id), logText(r))).join("") : paused ? list.map(o => line(name(o.id), doseText(o) + loadText(o.id))).join("") : missing(p) + list.map(o => row(o, day)).join("") + tools(day)}</div></div>${more(false)}</div>`;
  },

  prog: () => {
    const now = week(S), w = Math.min(shown || now, WEEKS), p = plan(S, w, X), cal = calendar(S, w), logs = S.log.filter(x => x.c === S.c && x.w === w).sort((a, b) => a.d - b.d);
    const card = x => ({ d: x.on ?? x.d, log: x });
    // A session can come back as long as no later week has been started.
    const back = !S.log.some(x => x.c === S.c && !x.free && x.w > w), offs = S.d.filter(d => skipped(S, w, d)).map(d => ({ d: cal[d], key: d, off: true, back }));
    const cards = (w < now ? [...logs.map(card), ...offs] : [...p.days.filter(s => !skipped(S, w, s.d)).map(s => ({ ...s, d: cal[s.d], log: done(S, w, s.d) })), ...offs, ...logs.filter(x => x.free || !S.d.includes(x.d)).map(card)]).sort((a, b) => a.d - b.d);
    return `<div class="col"><div class="ln" style="padding:0"><div><h2 tabindex="-1">${T.prog}</h2><p class="mut">${T.progText}</p></div>${btn("print", T.print, "sec")}</div>${w < now ? "" : gearText(p.days)}
    <div class="wk">${Array.from({ length: WEEKS }, (_, i) => i + 1).map(x => btn("wk:" + x, `<span>${T.weekShort(x)}</span><small>${x < now ? "✓" : `${S.d.filter(d => done(S, x, d)).length}/${S.d.length}`}</small>`, "", `${pressed(w === x)} aria-label="${T.weekWord} ${x}"`)).join("")}</div>
    <div class="two"><div class="col">${cards.map(s => `<div class="card"><h3>${T.days[s.d]}${s.log?.free ? `, ${T.free.toLowerCase()}` : ""}${s.log ? T.isDone : s.off ? `, ${T.skippedDay2}` : ""}</h3>${s.off ? `<div class="ch">${s.back ? btn("unskip:" + w + "-" + s.key, T.unskip, "sec") : ""}</div>` : ""}<small>${s.off ? "" : s.log ? `${s.log.min} ${T.min}` : `${T.about(s.list.length, s.min)}.${setupText(s)}`}</small>${s.log ? s.log.r.map(r => line(name(r.id), logText(r), 1)).join("") : s.off ? "" : s.list.map(o => line(name(o.id) + (X.by[o.id].kg ? `<br>${loadPill(o)}` : ""), doseText(o), 1)).join("")}</div>`).join("") || `<div class="card">${T.noLog}</div>`}</div>
    <div class="col">${balanceCard(w, w < now)}<div class="card"><h3>${T.answers}</h3><p class="mut">${T.answersText}</p>${QUIZ.map((q, i) => btn("edit:" + i, `<span><b>${T.q[i][3]}</b><small>${q.sum()}</small></span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`, "nx", `aria-label="${T.change}${T.colon} ${T.q[i][3]}, ${q.sum()}"`)).join("")}<div class="again"><p class="mut">${T.freshWhy}</p>${btn("fresh", T.fresh, "sec")}</div></div></div></div></div>`;
  },

  stats: () => {
    const log = example || S.log, key = x => (x.c - 1) * WEEKS + x.w;
    // Weeks are counted as they were lived: a programme left at week 3 leaves no gap.
    const lived = [...new Set(log.map(key))].sort((a, b) => a - b), at = x => lived.indexOf(key(x)) + 1;
    if (!log.length) return `<div class="q card col"><h2 tabindex="-1">${T.empty}</h2><p>${T.emptyText}</p>${btn("today", T.seeSession, "go")}${btn("example", T.demo, "lk")}</div>`;
    const weeks = {}; log.forEach(x => weeks[at(x)] = (weeks[at(x)] || 0) + x.min);
    const ids = [...new Set(log.flatMap(x => x.r.map(r => r.id)))].sort((a, b) => name(a).localeCompare(name(b), L));
    if (!ids.includes(chart)) { const n = id => log.reduce((a, x) => a + x.r.filter(r => r.id === id).length, 0); chart = [...ids].sort((a, b) => n(b) - n(a))[0]; }
    const best = {};
    log.forEach(x => x.r.filter(r => r.id === chart && r.reps.length).forEach(r => { const n = Math.max(...r.reps), v = r.kg ? r.kg + n / 1000 : n, k = at(x); if (!best[k] || v > best[k].v) best[k] = { w: k, v, t: amount(n, r.u) + (r.kg ? ` · ${num(r.kg)}\u00a0kg` : "") }; }));
    return `<div class="col"><h2 tabindex="-1">${T.stats}</h2>${example ? `<div class="card ln"><span>${T.demoOn}</span>${btn("example", T.undemo, "sec")}</div>` : ""}
    <div class="card st"><div><b>${log.length}</b>${unit(log.length, T.sessions)}</div><div><b>${sum(log, x => x.min)}</b>${unit(sum(log, x => x.min), T.minutes)}</div><div><b>${sum(log, sets)}</b>${unit(sum(log, sets), T.sets)}</div></div>
    <div class="two"><div class="card"><h3>${T.perWeek}</h3>${bars(Object.entries(weeks).map(([w, v]) => ({ w, v, t: v })))}</div>
    <div class="card best"><h3>${T.best}</h3><select id="chart" aria-label="${T.exercise}" style="margin:10px 0">${ids.map(i => `<option value="${i}" ${i === chart ? "selected" : ""}>${name(i)}</option>`).join("")}</select>${bars(Object.values(best))}</div></div>
    <div class="card"><h3>${T.history}</h3>${[...log].reverse().map(x => `<details><summary><b>${T.weekWord} ${at(x)}, ${T.days[x.on ?? x.d].toLowerCase()}</b> <small>${[x.free ? T.free.toLowerCase() : "", date(x.at), `${x.r.length} ${unit(x.r.length, T.exercises)}`, `${x.min} ${T.min}`].filter(Boolean).join(", ")}</small></summary>${x.r.map(r => line(name(r.id), logText(r), 1)).join("")}</details>`).join("")}</div></div>`;
  },

  set: () => `<div class="q col"><h2 tabindex="-1">${T.settings}</h2>
    <div class="card col"><h3>${T.colours}</h3><div class="ops">${Object.entries(T.themes).map(([k, x]) => option("theme:" + k, ...x, S.theme === k, 1)).join("")}</div></div>
    <div class="card col"><h3>${T.language}</h3><div class="ch">${btn("speak:fr", "Français", "", pressed(L === "fr"))}${btn("speak:en", "English", "", pressed(L === "en"))}</div></div>
    <div class="card"><div class="ops">${option("sound", T.sound, T.soundText, S.sound)}${option("voice", T.voice, T.voiceText, S.voice)}</div></div>
    <div class="card col"><h3>${T.data}</h3><p class="mut">${T.dataText}</p><div class="ch">${btn("export", T.export, "sec")}${btn("import", T.import, "sec")}</div><div class="again"><p class="mut">${T.freshWhy}</p>${btn("fresh", T.fresh, "sec")}</div><div class="again"><p class="mut">${T.wipeWhy}</p>${btn("wipe", sure ? T.wipeSure : T.wipe, "lk")}</div></div>
    <div class="card col"><h3>${T.install}</h3><p class="mut">${T.installText}</p>${installer ? `<div>${btn("install", T.installGo, "sec")}</div>` : ""}</div>
    <div class="card">${btn("rules", `<span><b>${T.howLink}</b></span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`, "nx")}</div>
    <p class="mut">${T.pain}</p></div>`,

  rules: () => `<div class="q card txt"><h2 tabindex="-1">${T.howLink}</h2>${T.rules}<h3>${T.sources}</h3><ol class="src">${SOURCES.map(x => `<li><a href="${x[1]}" rel="noopener noreferrer" target="_blank" lang="en">${x[0]}</a></li>`).join("")}</ol><p class="mut">${T.sourceNote}</p><p class="mut">${T.pain}</p><div>${btn("set", T.back, "sec")}</div></div>`,

  play: () => {
    const c = S.cur, o = c.L[c.x], e = X.by[o.id], total = c.L.length;
    const frame = (id, body, extra = "") => `<div class="col"><div class="bar"><i style="width:${(c.p === "warm" ? 0 : c.x + (c.p === "feel" ? 1 : c.s / o.n)) / total * 100}%"></i></div><div class="two"><div class="stage">${big(id)}</div><div class="card col">${body}</div></div><div class="ch">${btn("pause", T.quit, "lk")}${extra}</div></div>`;
    if (c.p === "warm") { const m = WARM[warm]; return frame(m, `<div><p class="mut">${T.warmup}, ${warm + 1} / ${WARM.length}</p><h2 tabindex="-1">${name(m)}</h2></div><p>${words(m).cues[0]}</p><div class="num" id="clock">0:30</div>${warm + 1 < WARM.length ? `<p class="mut">${T.then}${T.colon} ${name(WARM[warm + 1])}</p>` : ""}${kitText(c.L)}<div class="ch">${btn("warmed", warm + 1 < WARM.length ? T.nextMove : T.next, "go")}${warm + 1 < WARM.length ? btn("skipwarm", T.ready2, "lk") : ""}</div>`); }
    if (c.p === "rest") {
      const more = c.s > 0 && c.s < o.n, setup = more ? 0 : setupOf(c);
      return frame(o.id, `<div><p class="mut">${T.rest[0].toUpperCase() + T.rest.slice(1)}</p><h2 tabindex="-1">${setup ? T.prepare(gearName(o.id)) : T.breathe}</h2></div><div class="num" id="clock"></div><p>${T.then}${T.colon} <b>${name(o.id)}</b>, ${more ? T.setOf(c.s + 1, o.n).toLowerCase() : doseText(o)}</p>${setup ? `<p class="mut">${T.setupIn}</p>` : ""}${!more && e.kg ? loadRow(o.id) : ""}<div class="ch">${btn("rested", T.skip, "go")}${btn("plus", T.plus, "sec")}</div>`);
    }
    if (c.p === "feel") return frame(o.id, `<div><p class="mut">${T.finishedEx(name(o.id))}</p><h2 tabindex="-1">${T.feel}</h2></div><div class="ops">${["1", "0", "-1"].map(v => btn("feel:" + v, `<span><b>${T.feels[v][0]}</b><small>${T.feels[v][1]}</small></span>`, "op")).join("")}</div>`);
    const timed = o.u === "s", long = c.n >= 120;
    return frame(o.id, `<div><p class="mut">${T.exOf(c.x + 1, total)}</p><h2 tabindex="-1">${name(o.id)}</h2></div><ol class="cues">${words(o.id).cues.map(t => `<li>${t}</li>`).join("")}</ol>
    ${o.n > 1 ? `<div><p style="margin-bottom:8px">${T.setOf(c.s + 1, o.n)}</p><div class="sets">${Array.from({ length: o.n }, (_, i) => `<i class="${i < c.s ? "f" : i === c.s ? "n" : ""}"></i>`).join("")}</div></div>` : ""}
    <div class="rep">${btn("rep:-1", "−", "", `aria-label="${T.less}"`)}<div><div class="num" id="clock">${timed && long ? clockText(c.n) : c.n}</div><span class="mut" id="unit">${timed ? long ? T.minWord : T.secWord : T.repsWord}${e.side ? " " + T.eachWord : ""}</span></div>${btn("rep:1", "+", "", `aria-label="${T.more}"`)}</div>
    ${e.kg ? loadRow(o.id) : ""}
    ${timed ? btn("hold", T.go(amount(c.n, "s")), "go act") : btn("did", T.didSet, "go act")}`, btn("skipex", T.skipEx, "lk"));
  },

  end: () => {
    const changed = last.r.filter(r => r.ch);
    return `<div class="q card col"><h1 tabindex="-1">${T.end}</h1>${totals(last)}<div><h3>${T.changes}</h3>${changed.length ? changed.map(r => line(name(r.id), `<b>${T.change1(r.ch, X.by[r.ch.v] ? name(r.ch.v) : "")}${r.ch.k === "kg" ? `, ${T.soLoad} ${num(kgOf(r.id))}\u00a0kg` : ""}</b>`)).join("") : `<p class="mut">${T.noChange}</p>`}</div>${btn("today", T.goOn, "go")}${btn("stats", T.seeStats, "lk")}</div>`;
  },
};

/* drawing the characters: only those on screen move */
const onScreen = new Set();
const paint = (v, k) => { const id = v.dataset.e; v.innerHTML = draw(X.by[id], v.dataset.k !== "" ? +v.dataset.k : k, PALETTES[root.dataset.m], S.q); };
const phase = (id, t) => { const n = POSES[X.by[id].pose].frames.length; const k = (1 - Math.cos(t / (650 * (1 + (n - 2) * .55)))) / 2; return n > 2 ? k : k * k * (3 - 2 * k); };
const watcher = new IntersectionObserver(list => list.forEach(e => { if (e.isIntersecting) { if (!e.target.innerHTML) paint(e.target, .75); onScreen.add(e.target); } else onScreen.delete(e.target); }), { rootMargin: "80px" });
const watch = () => {
  for (const v of onScreen) if (!v.isConnected) { onScreen.delete(v); watcher.unobserve(v); }
  all("svg.f").forEach(v => { if (v.innerHTML) return; const r = v.getBoundingClientRect(); if (r.bottom > 0 && r.top < innerHeight) paint(v, .75); watcher.observe(v); });
};
let drawn = 0;
requestAnimationFrame(function frame(t) {
  if (t - drawn > 32 && !still.matches) { drawn = t; onScreen.forEach(v => paint(v, phase(v.dataset.e, t))); }
  requestAnimationFrame(frame);
});

/* storage, messages, sound */
let warned = false, mirror = false, toastTimer;
const toast = t => { $("#toast").textContent = fix(t); clearTimeout(toastTimer); toastTimer = setTimeout(() => $("#toast").textContent = "", 4500); };
const save = () => {
  if (editing || mirror) return;
  try { localStorage[KEY] = JSON.stringify(S); } catch { if (!warned) { warned = true; toast(T.cantSave); } }
};
let audio;
const wake = () => { if (S.sound && window.AudioContext) { audio ??= new AudioContext(); if (audio.state === "suspended") audio.resume(); } };
const beep = (hz = 880, long = .18) => {
  if (!S.sound) return;
  navigator.vibrate?.(long > .2 ? [200, 80, 200] : 120);
  if (audio?.state !== "running") return;
  const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime;
  o.frequency.value = hz; g.gain.setValueAtTime(.25, t); g.gain.exponentialRampToValueAtTime(.001, t + long); o.connect(g).connect(audio.destination); o.start(t); o.stop(t + long);
};
// The voice of the device says what comes next. Only a voice that works on the device
// itself: some browsers send the text to a server for the others.
const speech = window.speechSynthesis;
const VOICES = /thomas|am[ée]lie|audrey|marie|samantha|daniel|karen/i;
const ownVoice = () => {
  const own = speech?.getVoices().filter(v => v.localService && v.lang.slice(0, 2).toLowerCase() === L) || [];
  return own.find(v => v.default) || own.find(v => VOICES.test(v.name)) || own[0];
};
ownVoice(); // the first call only asks for the list
let saying = null, said = "";
const hush = () => { if (saying) speech.cancel(); saying = null; };
const say = text => {
  const voice = S.voice && ownVoice(); if (!voice) return false;
  hush(); saying = new SpeechSynthesisUtterance(fix(text)); saying.voice = voice; saying.lang = voice.lang; speech.speak(saying);
  return true;
};
const spoken = (r, u) => u === "r" ? `${r} ${unit(r, T.repsWord)}` : [r >= 120 && `${Math.floor(r / 60)} ${T.minWord}`, (r < 120 || r % 60) && `${r < 120 ? r : r % 60} ${unit(r < 120 ? r : r % 60, T.secWord)}`].filter(Boolean).join(" ");
const spokenKit = (list, title) => { const all = kit(S, list, X).map(({ item, kg }) => T.items[item] + (kg.length ? `, ${kg.map(num).join(T.and)} ${T.kilos}` : "")); return all.length ? ` ${title}: ${all.join(". ")}.` : ""; };
const spokenEx = o => `${name(o.id)}. ${o.n > 1 ? T.setsOf(o.n) + " " : ""}${spoken(o.r, o.u)}${X.by[o.id].side ? ", " + T.eachWord : ""}.${spokenKit([o], T.gearWord)}`;
// Said once at each step: drawing the page again must not repeat it.
const announce = () => {
  const c = S.cur, o = c.L[c.x], id = `${c.x}/${c.s}`, now = `${c.p} ${c.p === "warm" ? warm : id}`;
  if (now === said) return;
  const heard = said === "rest " + id; said = now;
  if (c.p === "warm") return say((warm ? "" : T.warmup + ". ") + name(WARM[warm]) + "." + (warm ? "" : spokenKit(c.L, T.kit)));
  if (c.p === "feel") return say(T.feel);
  if (c.p === "rest") return say(c.s ? T.breathe + "." : `${T.then}: ${spokenEx(o)}`);
  if (!c.s && !heard) return say(spokenEx(o));
  say(`${o.n > 1 ? T.setOf(c.s + 1, o.n) + ". " : name(o.id) + ". "}${spoken(c.n, o.u)}.`);
};
let lock = null;
const keepAwake = async on => {
  try { if (on && !lock && document.visibilityState === "visible") { lock = await navigator.wakeLock?.request("screen"); lock?.addEventListener("release", () => lock = null); } else if (!on && lock) { await lock.release(); lock = null; } } catch { lock = null; }
};

/* time */
let timer = 0, endAt = 0, holding = null, seenAt = 0;
const spend = () => { const now = Date.now(); if (view === "play" && S.cur && seenAt) S.cur.ms += Math.min(now - seenAt, 6e5); seenAt = view === "play" ? now : 0; };
const countdown = (seconds, then, plainNumber) => {
  clearInterval(timer); endAt = Date.now() + seconds * 1000; let before = null;
  const tick = () => {
    const n = Math.max(0, Math.ceil((endAt - Date.now()) / 1000)), el = $("#clock");
    if (el && n !== before) el.textContent = plainNumber && seconds < 120 ? n : clockText(n);
    if (n !== before && n > 0 && n < 4 && before !== null) beep(520, .09);
    before = n; if (n === 0) { clearInterval(timer); then(); }
  };
  timer = setInterval(tick, 200); tick();
};

/* moving around */
function show(v, top) {
  clearInterval(timer); holding = null; spend();
  if (v) { if (v !== view && view) history.pushState({ v }, ""); view = v; open = null; sure = false; $("#toast").textContent = ""; }
  spend(); setLanguage(); window.setTheme(S.theme);
  const a = document.activeElement?.dataset?.a, id = document.activeElement?.id, bar = S.ok && !["quiz", "play", "ready", "hello"].includes(view);
  $("#nav").hidden = !bar; $("#nav").setAttribute("aria-label", T.pages);
  $("#nav").innerHTML = fix(Object.entries(T.nav).map(([k, t]) => btn(k, t, "", view === k || k === "set" && view === "rules" ? 'aria-current="page"' : "")).join(""));
  $("#lang").hidden = S.ok; $("#lang").textContent = T.other; $("#lang").lang = T.otherCode;
  document.body.className = view === "play" ? "playing" : "";
  const slid = v ? [] : all("#app [role=group]").map(x => x.scrollLeft);
  $("#app").innerHTML = fix(VIEWS[view]()); if (!v) all("#app [role=group]").forEach((x, i) => x.scrollLeft = slid[i] || 0); watch(); save(); keepAwake(view === "play");
  if (v || top) { scrollTo(0, 0); $("main h1, main h2")?.focus({ preventScroll: true }); }
  else (id && document.getElementById(id) || a && all("[data-a]").find(b => b.dataset.a === a))?.focus({ preventScroll: true });
  if (view === "play") announce(); else { said = ""; hush(); }
  if (view === "play" && S.cur.p === "warm") countdown(30, () => { beep(); ACTIONS.warmed(); });
  if (view === "play" && S.cur.p === "rest") countdown(restOf(S.cur), () => { beep(1040, .35); ACTIONS.rested(); });
}
const dialog = html => { $("#dialog").innerHTML = fix(html); if (!$("#dialog").open) $("#dialog").showModal(); $("#dialog").scrollTop = 0; watch(); };
const shut = () => $("#dialog").close();
const climb = (id, g) => {
  const e = X.by[id], { r, u } = top(e, g), kg = nextKg(S, e, 1);
  return kg > kgOf(id) ? T.climb(u === "s" ? amount(r, "s") : `${r} ${T.repsWord}`, `${num(kg)}\u00a0kg`) : T.climbed;
};
const options = () => {
  const s = plan(S, Math.min(week(S), WEEKS), X).days.find(x => x.d === picking.d), used = s.list.map(o => o.id);
  return kept(S, X).filter(e => !used.includes(e.id) && matches(e)).map(e => btn("take:" + e.id, `<span class="pic">${fig(e.id)}</span><span><b>${name(e.id)}${heart(e.id)}</b><small>${[...e.muscles].map(m => T.muscles[m]).join(", ")}</small></span><span></span>`, "ex pickrow")).join("") || `<p>${T.nothing}</p>`;
};
const pick = () => dialog(`<div class="dl-top"><div><h3 id="dialog-title">${picking.id ? T.pickSwap(name(picking.id)) : T.pick}</h3>${btn("close", T.close, "sec")}</div>${chips("pickfilter")}<input type="search" id="pickfind" placeholder="${T.search}" aria-label="${T.search}"></div><div class="dl-list" id="picks">${options()}</div>`);
// The two choices of the Today page. The dialog is drawn again at each touch.
const zoneChips = () => `<div class="ch">${ZONES.map(z => btn("bz:" + z, T.zones[z], "", pressed(box.z.includes(z)))).join("")}</div>`;
const numbers = (list, text) => `<div class="ch">${list.map(n => btn("bn:" + n, text(n), "", pressed(box.n === n))).join("")}</div>`;
const BOXES = {
  free: () => {
    const s = extraList({ z: box.z, t: box.n, k: box.salt }), now = box.at === iso(), cal = calendar(S, Math.min(week(S), WEEKS));
    const days = T.days.map((_, i) => iso(i)).map((at, i) => { const d = (weekday() + i) % 7, taken = S.d.some(x => cal[x] === d); return `<option value="${at}" ${at === box.at ? "selected" : ""}>${i ? T.days[d] : T.todayWord[0].toUpperCase() + T.todayWord.slice(1)}${taken ? `, ${T.planned}` : ""}</option>`; });
    box.s = s;
    return `<h2 id="dialog-title">${T.free}</h2><p class="mut">${T.freeText}</p><label class="daysel"><b>${T.dayWord}</b><select id="boxday">${days.join("")}</select></label><div><h3>${T.zone}</h3>${box.auto ? `<p class="mut">${T.autoZones}</p>` : ""}</div>${zoneChips()}<h3>${T.length}</h3>${numbers(TIMES, n => `${n} ${T.min}`)}
    <div aria-live="polite">${!box.z.length ? `<p>${T.pickZone}</p>` : !s ? `<p>${T.nothing}</p>` : `<p><b>${T.about(s.list.length, s.min)}.</b>${setupText(s)}${s.min < box.n * .7 ? " " + T.short : ""}</p>${kitText(s.list)}`}</div>
    ${S.cur && now ? `<p class="mut">${T.replacesPaused}</p>` : ""}<div class="ch">${s ? now ? btn("freego", T.start, "go") : btn("freeadd", T.addTo(dayName(box.at)), "go") : ""}${btn("close", T.close, "lk")}</div>${s ? `<div>${s.list.map(o => line(name(o.id), doseText(o) + loadText(o.id), 1)).join("")}</div>` : ""}`;
  },
  move: () => {
    const w = week(S), cal = calendar(S, w);
    return `<h2 id="dialog-title">${T.moveTitle(T.days[cal[day]].toLowerCase())}</h2><p class="mut">${T.moveText}</p><div class="ops">${T.days.map((x, i) => {
      const d = S.d.find(k => cal[k] === i);
      return d === day || d !== undefined && done(S, w, d) ? "" : btn("moveto:" + i, `<span><b>${x}</b><small>${[i === weekday() ? T.todayWord : "", d !== undefined ? T.swapDay : ""].filter(Boolean).join(", ")}</small></span>`, "op");
    }).join("")}</div><div>${btn("close", T.cancel, "lk")}</div>`;
  },
};
const drawBox = () => { const a = document.activeElement?.dataset?.a; dialog(`<div class="dl">${BOXES[box.k]()}</div>`); if (a) all("#dialog [data-a]").find(b => b.dataset.a === a)?.focus({ preventScroll: true }); };
const openBox = (k, at = iso()) => {
  const x = extraAt(at);
  box = { k, at, n: x?.t ?? Math.min(S.t, 20), z: x?.z ?? [], salt: x?.k ?? S.log.length, auto: !x };
  if (k === "free" && !x) propose();
  drawBox();
};
const propose = () => box.z = complement(S, Math.min(week(S), WEEKS), X, dayOf(box.at));
const startFree = (list, at) => { wake(); warm = 0; S.cur = { w: Math.min(week(S), WEEKS), d: weekday(), free: true, ...(at && { at }), L: list, x: 0, s: 0, n: list[0].r, p: "warm", ms: 0, r: [] }; show("play"); };
const toggle = (list, v) => list.includes(v) ? list.filter(x => x !== v) : [...list, v];
const snapshot = () => JSON.stringify(S);
const stopEditing = () => { if (editing) { S = JSON.parse(editing); editing = ""; fresh = false; } };

/* a session, step by step */
// The weight really used counts, not the one planned for next time.
const setupOf = c => change(S, c.L, c.x, X, j => j === c.x ? kgOf(c.L[j].id) : c.r[j]?.kg);
const restOf = c => (c.s || c.r[c.x - 1] ? c.L[c.x].rest : 0) + (c.s ? 0 : setupOf(c));
const setDone = n => {
  const c = S.cur, o = c.L[c.x];
  c.r[c.x] ??= { id: o.id, u: o.u, reps: [], kg: null, ch: null };
  c.r[c.x].reps.push(n); if (X.by[o.id].kg) c.r[c.x].kg = kgOf(o.id);
  c.s++; c.p = c.s < o.n ? "rest" : "feel"; c.n = o.r; show("", true);
};
const following = () => {
  const c = S.cur;
  if (c.x + 1 < c.L.length) { c.x++; c.s = 0; c.n = c.L[c.x].r; c.p = restOf(c) ? "rest" : "set"; return show("", true); }
  finish();
};
const finish = () => {
  const c = S.cur, r = c.r.filter(x => x?.reps.length), real = calendar(S, c.w)[c.d]; spend();
  S.cur = null; day = null; view = "end";
  if (!r.length) { view = "play"; show("today"); return toast(T.skipped); }
  last = { c: S.c, w: c.w, d: c.d, at: iso(), ...(c.free ? { free: true } : real !== undefined && real !== c.d && { on: real }), min: Math.max(1, Math.round(c.ms / 6e4)), r };
  if (c.at) S.extra = S.extra.filter(x => x.at !== c.at);
  record(S, last); show("", true);
};
const hold = () => {
  const c = S.cur, both = X.by[c.L[c.x].id].side, n = c.n; let side = 1;
  const label = t => { $("#unit").textContent = fix(t); };
  const run = () => { holding = { n, side }; label(both ? `${side} / 2` : T.secWord); beep(1040, .35); countdown(n, () => { beep(1040, .35); if (both && side === 1) { side = 2; holding = { n, side, wait: true }; label(T.switch); say(T.switch); countdown(5, run, true); } else setDone(n); }, true); };
  holding = { n, side, wait: true };
  all(".rep button").forEach(b => b.disabled = true);
  const b = $("[data-a=hold]"); b.textContent = T.stop; b.dataset.a = "stop";
  label(T.getReady); countdown(5, run, true);
};

const ACTIONS = {
  today() { day = null; example = null; show("today"); }, prog() { shown = null; show("prog"); }, stats() { show("stats"); }, set() { show("set"); }, rules() { show("rules"); },
  lang() { S.lang = T.otherCode; show(); }, speak(v) { S.lang = v; show(); }, theme(v) { S.theme = v; show(); }, sound() { S.sound = !S.sound; wake(); show(); if (S.sound) beep(); },
  begin() { step = 0; unfilter(); show("quiz"); },
  g(v) { S.g = GOALS.filter(g => toggle(S.g, v).includes(g)); show(); }, l(v) { S.l = +v; show(); }, d(v) { S.d = toggle(S.d, +v).sort(); show(); }, t(v) { S.t = +v; show(); },
  fam(v) { family = family === v ? null : v; show(); }, q(v) { S.q = ITEMS.filter(x => toggle(S.q, v).includes(x)); show(); },
  byzone(z) { byZone = toggle(byZone, z); show(); }, byitem(x) { byItem = toggle(byItem, x); show(); },
  bulk(v) {
    const ids = listed().map(e => e.id), old = S.off;
    if (v === "undo") S.off = before;
    else if (v === "off") S.off = [...new Set([...S.off, ...ids])];
    else S.off = [...S.off, ...(v === "only" ? choices().map(e => e.id).filter(x => !S.off.includes(x)) : [])].filter(x => !ids.includes(x));
    before = v === "undo" ? null : old; show(); ($("[data-a='bulk:undo']") || $("#bulk button"))?.focus({ preventScroll: true });
  },
  fav(id) { S.fav = toggle(S.fav, id); const on = $("#dialog").open; show(); if (on) { const b = $(`#dialog [data-a="fav:${id}"]`); b.outerHTML = fix(favBtn(id)); $(`#dialog [data-a="fav:${id}"]`).focus(); } },
  free(at) { openBox("free", at || undefined); }, moving() { openBox("move"); },
  bz(z) { box.auto = false; box.z = toggle(box.z, z); drawBox(); }, bn(n) { box.n = +n; drawBox(); },
  freego() { const { list } = box.s, at = extraAt(box.at)?.at; shut(); startFree(list, at); },
  // One extra session a day. Those of the past are forgotten.
  freeadd() { S.extra = [...extras().filter(x => x.at !== box.at), { at: box.at, z: box.z, t: box.n, k: box.salt }]; shut(); show(); toast(T.added(dayName(box.at))); },
  extrago(at) { if (S.cur?.r.length && !sure) { sure = true; return toast(T.pausedLost); } startFree(extraList(extraAt(at)).list, at); },
  extradel(at) { S.extra = S.extra.filter(x => x.at !== at); show(); },
  voice() { S.voice = !S.voice; show(); if (!S.voice) return hush(); if (!say(T.voiceOn)) toast(T.noVoice); },
  resume() { wake(); warm = 0; show("play"); }, drop() { S.cur = null; show(); },
  moveto(x) { move(S, week(S), day, +x); shut(); show(); },
  skipday() {
    const w = week(S), mine = S.cur && !S.cur.free && S.cur.d === day && S.cur.w === w;
    if (mine && S.cur.r.length && !sure) { sure = true; return toast(T.pausedLost); }
    if (mine) S.cur = null;
    skip(S, w, day); day = null; show("", true); toast(T.skipDone);
  },
  unskip(k) { const [w, d] = k.split("-"); unskip(S, +w, +d); day = +d; show(); },
  later() { S.backup = iso(); show(); },
  next() {
    if (!QUIZ[step].ok()) return toast(T.q[step][2]);
    if (!editing || fresh) { unfilter(); if (step < 4) { step++; return show("quiz", true); } return show("ready"); }
    if (!kept(S, X).length) return toast(T.lastOne);
    const old = JSON.parse(editing), same = k => JSON.stringify(old[k]) === JSON.stringify(S[k]);
    // The changes made by hand belong to the old sessions.
    if (!["g", "l", "d", "t"].every(same)) { S.sw = {}; S.del = {}; }
    if (!same("d")) S.mv = {};
    if (S.cur && !S.cur.free && !S.d.includes(S.cur.d)) S.cur = null;
    editing = ""; show("prog"); toast(T.updated);
  },
  back() { unfilter(); if (editing && (!fresh || !step)) { stopEditing(); return show("prog"); } if (!step) return show("hello"); step--; show("quiz", true); },
  edit(i) { editing = snapshot(); step = +i; unfilter(); family = null; show("quiz"); },
  // Nothing is saved before « keep »: leaving earlier brings the old programme back.
  fresh() { editing = snapshot(); fresh = true; again(S); step = 0; unfilter(); family = null; show("quiz"); },
  keep() { editing = ""; fresh = false; S.ok = true; day = null; navigator.storage?.persist?.(); show("today"); }, redo() { step = 0; show("quiz"); },
  menu(k) { open = open === k ? null : k; show(); },
  see(a) { const [id, g = S.g[0] || "R"] = a.split(":"), e = X.by[id]; dialog(`<div class="dl"><div class="stage">${big(id)}</div><h2 id="dialog-title">${name(id)}</h2>${e.kg ? `<div>${loadRow(id, `:${id}:${g}`)}<p class="mut" id="climb">${climb(id, g)}</p></div>` : ""}<p class="mut">${T.moves[e.move]}${T.colon} ${[...e.muscles].map(m => T.muscles[m]).join(", ")}</p><ol class="cues">${words(id).cues.map(t => `<li>${t}</li>`).join("")}</ol><div class="ch">${btn("close", T.close, "go")}${favBtn(id)}</div></div>`); },
  close() { shut(); },
  swap(v) { const [key, id] = v.split(":"); picking = { key, id, d: +key[0] }; filter = X.by[id].move; find = ""; pick(); },
  add(d) { picking = { d: +d }; filter = "all"; find = ""; pick(); },
  pickfilter(v) { filter = v; all("#dialog .ch button").forEach(b => b.setAttribute("aria-pressed", b.dataset.a === "pickfilter:" + v)); $("#picks").innerHTML = fix(options()); watch(); },
  take(id) { if (picking.key) S.sw[picking.key] = id; else S.add[picking.d] = [...(S.add[picking.d] || []), id]; filter = "all"; find = ""; open = null; shut(); show(); },
  remove(v) {
    const [d, key] = v.split(":");
    if (plan(S, Math.min(week(S), WEEKS), X).days.find(x => x.d === +d).list.length < 2) return toast(T.lastOne);
    if (key[0] === "+") S.add[d] = S.add[d].filter(x => `+${d}-${x}` !== key); else S.del[key] = 1;
    open = null; show();
  },
  reset(d) { for (const m of [S.sw, S.del]) for (const k of Object.keys(m)) if (k.startsWith(d + "-")) delete m[k]; delete S.add[d]; open = null; show(); },
  never(id) { if (kept(S, X).filter(e => e.id !== id).length < 1) return toast(T.lastOne); S.off.push(id); open = null; show(); toast(T.neverDone(name(id))); },
  day(d) { day = +d; open = null; show(); }, rest(d) { toast(`${T.days[d]}${T.colon} ${T.rest}.`); }, wk(w) { shown = +w; show(); },
  play() {
    wake(); warm = 0; const w = week(S);
    if (!(S.cur && !S.cur.free && S.cur.d === day && S.cur.w === w)) {
      // Another session is paused: a second touch replaces it.
      if (S.cur?.r.length && !sure) { sure = true; return toast(T.pausedLost); }
      const { list } = plan(S, w, X).days.find(x => x.d === day); S.cur = { w, d: day, L: list, x: 0, s: 0, n: list[0].r, p: "warm", ms: 0, r: [] }; }
    show("play");
  },
  restart() { S.cur = null; ACTIONS.play(); }, pause() { show("today"); toast(T.paused); },
  warmed() { if (++warm < WARM.length) return show("", true); ACTIONS.skipwarm(); }, skipwarm() { S.cur.p = restOf(S.cur) ? "rest" : "set"; show("", true); },
  rep(v) { const c = S.cur, o = c.L[c.x]; c.n = Math.max(1, c.n + v * (o.u === "r" ? 1 : X.by[o.id].block ? 30 : 5)); show(); },
  // From a session, or from the sheet of an exercise.
  kg(a) {
    const [v, own, g] = a.split(":"), id = own || S.cur.L[S.cur.x].id, k = kgOf(id);
    S.kg[id] = notch(X.by[id], k, +v, k < 10 || k === 10 && v < 0 ? .5 : k < 40 ? 1 : 2.5);
    // Drawing the rest screen again would restart its timer.
    if (view === "play" && S.cur.p === "rest") { $("#load").outerHTML = fix(loadRow(id)); all("#load [data-a]").find(b => b.dataset.a === "kg:" + a)?.focus(); return save(); }
    show();
    if (own) { $("#climb").textContent = fix(climb(id, g)); $("#dialog #load").outerHTML = fix(loadRow(id, `:${id}:${g}`)); all("#dialog [data-a]").find(b => b.dataset.a === "kg:" + a)?.focus(); }
  },
  did() { wake(); setDone(S.cur.n); }, hold() { wake(); hold(); },
  stop() {
    const h = holding, left = Math.max(0, Math.ceil((endAt - Date.now()) / 1000)); clearInterval(timer);
    if (h.side === 1 && h.wait) return show();
    // With two sides, what counts is what both sides did.
    setDone(Math.max(1, h.wait ? Math.round(h.n / 2) : h.n - left));
  },
  rested() { S.cur.p = "set"; show("", true); }, plus() { endAt += 15e3; },
  skipex() { following(); },
  feel(v) { const c = S.cur, o = c.L[c.x]; c.r[c.x].ch = answer(S, X.by[o.id], o, c.w, +v, X); following(); },
  again() { again(S); day = null; show("today"); }, example() { example = example ? null : sample(); chart = null; show("stats"); },
  export() { S.backup = iso(); const a = document.createElement("a"), url = URL.createObjectURL(new Blob([JSON.stringify(S, null, 1)], { type: "application/json" })); a.href = url; a.download = `limber-${new Date().toISOString().slice(0, 10)}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1e4); show(); },
  import() { $("#file").value = ""; $("#file").click(); },
  replace() { const keep = { theme: S.theme, lang: S.lang, sound: S.sound }; S = { ...pending, ...keep }; pending = null; example = null; day = null; if ($("#dialog").open) shut(); show(S.ok ? "today" : "hello"); toast(T.imported); },
  wipe() { if (!sure) { sure = true; return show(); } S = { ...blank(), theme: S.theme, lang: S.lang, seed: Math.random().toString(36).slice(2, 8) || "a" }; example = null; day = null; step = 0; show("hello"); },
  async install() { await installer.prompt(); installer = null; show(); },
  print() {
    const weeks = Array.from({ length: WEEKS }, (_, i) => plan(S, i + 1, X));
    $("#print").innerHTML = fix(`<h1>${T.printed}</h1><p>${QUIZ.slice(0, 4).map(q => q.sum()).join(" · ")}</p>${weeks[0].days.map((s, i) => `<section><h2>${T.days[s.d]}</h2><table><tr><th>${T.exercise}</th>${weeks.map((_, w) => `<th>${T.weekShort(w + 1)}</th>`).join("")}</tr>${s.list.map((o, j) => `<tr><td>${name(o.id)}${X.by[o.id].side ? ` (${T.each})` : ""}${loadText(o.id)}</td>${weeks.map(p => { const q = p.days[i].list[j]; return `<td>${q.n > 1 ? q.n + " × " : ""}${q.u === "r" ? q.r : amount(q.r, q.u)}</td>`; }).join("")}</tr>`).join("")}</table></section>`).join("")}<p>${T.pain}</p>`);
    window.print();
  },
};

/* events */
addEventListener("click", e => {
  if (e.target === $("#dialog")) return shut();
  const b = e.target.closest("[data-a]"); if (!b) return;
  const [k, ...v] = b.dataset.a.split(":"); spend(); ACTIONS[k](v.join(":"));
});
addEventListener("change", e => {
  const t = e.target;
  if (t.dataset.c) { S.off = toggle(S.off, t.dataset.c); before = null; t.closest(".ex").classList.toggle("off", !t.checked); $("#kept").textContent = keptCount(); $("#bulk").innerHTML = fix(bulk()); save(); }
  if (t.id === "boxday") { box.at = t.value; const x = extraAt(box.at); if (x) Object.assign(box, { z: x.z, n: x.t, salt: x.k, auto: false }); else if (box.auto) propose(); drawBox(); $("#boxday").focus(); }
  if (t.id === "chart") { chart = t.value; show(); }
  if (t.id === "file" && t.files[0]) t.files[0].text().then(text => {
    pending = t.files[0].size < 2e7 ? load(text) : null;
    if (!pending) return toast(T.badFile);
    if (!S.ok) return ACTIONS.replace();
    dialog(`<div class="dl"><h2 id="dialog-title">${T.replace}</h2><p>${T.replaceText}</p><div class="ch">${btn("replace", T.replaceYes, "go")}${btn("close", T.cancel, "lk")}</div></div>`);
  });
});
addEventListener("input", e => {
  if (e.target.id === "find") { find = e.target.value; relist(); }
  if (e.target.id === "pickfind") { find = e.target.value; $("#picks").innerHTML = fix(options()); watch(); }
});
$("#dialog").addEventListener("close", () => { $("#dialog").innerHTML = ""; if (view !== "quiz") { filter = "all"; find = ""; } });
addEventListener("popstate", e => {
  if ($("#dialog").open) shut();
  stopEditing();
  const v = e.state?.v; view = ""; show(S.ok ? ["prog", "stats", "set", "rules"].includes(v) ? v : "today" : v === "quiz" || v === "ready" && QUIZ.every(q => q.ok()) ? v : "hello");
});
// Another tab saved something: follow it, unless a session or an edit is under way here.
// Following must not save, or two tabs could answer each other without end.
addEventListener("storage", e => { if (e.key !== KEY || editing || view === "play") return; S = load(e.newValue) || blank(); if (["today", "prog", "stats", "set"].includes(view)) { mirror = true; try { show(S.ok ? "" : "hello"); } finally { mirror = false; } } });
addEventListener("beforeinstallprompt", e => { e.preventDefault(); installer = e; if (view === "set") show(); });
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") { if (view === "play") keepAwake(true); } else if (S.cur && view === "play") { spend(); save(); } });
if ("serviceWorker" in navigator && isSecureContext) navigator.serviceWorker.register("sw.js").catch(() => {});

show(S.ok ? "today" : "hello");
history.replaceState({ v: view }, "");
