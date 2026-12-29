// Draws one person in a pose. Bones keep their length: the elbows and the
// knees are computed from where the hands and the feet are.
import { POSES } from "./poses.js";
import { gear as gearOf } from "./model.js";
import { onRings } from "./exercises.js";

export const PALETTES = {
  night: { skin: "#f2b797", skin2: "#c98a7c", hair: "#2a1736", top: "#fff3e8", leg: "#2b2a63", leg2: "#1d1c48", shoe: "#ffffff", gear: "#241a3f", gear2: "#6b4a78", ground: "#2a173640" },
  light: { skin: "#e2a37f", skin2: "#c08362", hair: "#2b1d1a", top: "#2159e8", leg: "#1b2d49", leg2: "#4a5d7d", shoe: "#ffffff", gear: "#66778f", gear2: "#a5b3c7", ground: "#1220331f" },
};
const f1 = n => n.toFixed(1), at = p => f1(p[0]) + " " + f1(p[1]);
const dot = (p, r, c) => `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${r}" fill="${c}"/>`;
const line = (a, b, w, c) => `<path d="M${at(a)}L${at(b)}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" fill="none"/>`;
const box = (x, y, w, h, c, r = 2) => `<rect x="${f1(x)}" y="${f1(y)}" width="${w}" height="${f1(h)}" rx="${r}" fill="${c}"/>`;
const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
const limb = (a, b, ra, rb, c) => {
  const x = b[0] - a[0], y = b[1] - a[1], d = Math.hypot(x, y) || 1, n = [-y / d, x / d], q = (p, r) => at([p[0] + n[0] * r, p[1] + n[1] * r]);
  return `<path d="M${q(a, ra)}L${q(b, rb)}L${q(b, -rb)}L${q(a, -ra)}Z" fill="${c}"/>` + dot(a, ra, c) + dot(b, rb, c);
};
// Two bones of length l from a towards b; s chooses the side of the joint.
const joint = (a, b, l, s, front) => {
  let x = b[0] - a[0], y = b[1] - a[1], d = Math.hypot(x, y) || .01; x /= d; y /= d; d = Math.min(d, 2 * l - .05);
  // Seen from the front, a nearly straight limb must look straight.
  const h = Math.sqrt(l * l - d * d / 4) * (front ? Math.min(1, (2 * l - d) / (l * .14)) : 1);
  return [[a[0] + x * d / 2 - y * h * s, a[1] + y * d / 2 + x * h * s], [a[0] + x * d, a[1] + y * d]];
};
const REST = [1, 1, 0, 0];
const full = (p, front) => p.length > 11 ? [...p, ...(front ? REST : [-1, 1, 0, 0]).slice(p.length - 11)] : [...p, ...(front ? REST : [-1, 1, 0, 0])];

export function draw(ex, k, P, owned = []) {
  const pose = POSES[ex.pose], F = pose.frames, front = pose.front, n = F.length - 1;
  const seg = Math.min(n - 1, Math.floor(k * n)), t = k * n - seg;
  const A = full(F[seg], front), B = full(F[seg + 1], front), p = A.map((v, i) => v + (B[i] - v) * t), rad = Math.PI / 180;
  const H = [p[0], p[1]], u = [Math.sin(p[2] * rad), -Math.cos(p[2] * rad)], N = [H[0] + 27 * u[0], H[1] + 27 * u[1]];
  const a = (p[2] + p[13]) * rad, v = [Math.sin(a), -Math.cos(a)], w = [-v[1], v[0]], head = (i, j) => [N[0] + v[0] * i + w[0] * j, N[1] + v[1] * i + w[1] * j];
  const gear = Object.fromEntries((pose.set + " " + ex.prop).split(" ").filter(Boolean).map(x => { const [q, z] = x.split(":"); return [q, z ? z.split(",").map(Number) : []]; }));
  const off = (o, d) => [o[0] - u[1] * d, o[1] + u[0] * d];
  const SL = front ? off(N, -6) : N, SR = front ? off(N, 6) : N, HL = front ? off(H, -3.2) : H, HR = front ? off(H, 3.2) : H;
  const [EL, WL] = joint(SL, [p[3], p[4]], 14.2, p[12], front), [ER, WR] = joint(SR, [p[5], p[6]], 14.2, front ? -p[12] : p[12], front);
  const [KL, FL] = joint(HL, [p[7], p[8]], 19, p[11], front), [KR, FR] = joint(HR, [p[9], p[10]], 19, front && !gear.same ? -p[11] : p[11], front);

  const leg = (h, K, f, far, sgn) => {
    const x = (f[0] - K[0]) / 19, y = (f[1] - K[1]) / 19, c = far ? P.leg2 : P.leg;
    let toe = front ? [sgn * .55, .1] : y > .5 ? [1, 0] : [y, -x];
    if (gear.tip) toe = [.9, .75 * k]; if (gear.heel) toe = [1, -.7 * k];
    let s = limb(f, [f[0] + toe[0] * 5.5, f[1] + toe[1] * 5.5], 2.7, 2, P.shoe) + limb(h, K, 5.4, 3.9, c) + limb(K, f, 3.8, 2.4, c);
    if (gear.ankle) s += limb(mix(K, f, .8), mix(K, f, .92), 4, 3.8, P.gear);
    return s;
  };
  const arm = (s, E, W, far) => { const c = far ? P.skin2 : P.skin; return limb(s, E, 3, 2.4, c) + limb(E, W, 2.4, 1.8, c) + dot(W, 2.4, c) + (far ? "" : limb(s, mix(s, E, .45), 3.7, 3.3, P.top)); };
  const M = [(H[0] + N[0]) / 2 - u[1] * p[14] * .6, (H[1] + N[1]) / 2 + u[0] * p[14] * .6];

  // Equipment: behind the body (b), then in front of it (g).
  let b = "", g = "";
  const G = P.gear, G2 = P.gear2, mid = mix(WL, WR, .5);
  if (gear.wall) b += box(gear.wall[0], -10, 4, 103, G, 1);
  if (gear.mat) b += box(4, 91.5, 112, 3, G2, 1.5);
  if (gear.box) { const [x, y, z] = gear.box; b += box(x, y, z, 93 - y, G); }
  if (gear.chair) { const [x, y] = gear.chair, q = gear.chair[2] ?? 26; b += box(x, y, q, 4, G) + line([x + 3, y + 3], [x + 2, 92], 2.6, G) + line([x + q - 3, y + 3], [x + q - 2, 92], 2.6, G) + (gear.chair[3] ? "" : line([x + 1.5, y + 2], [x - 2, y - 26], 2.8, G)); }
  if (gear.bench) { const [x, y, z] = gear.bench; b += box(x, y, z, 5, G) + line([x + 8, y + 4], [x + 8, 92], 3, G) + line([x + z - 8, y + 4], [x + z - 8, 92], 3, G); }
  if (gear.table) b += box(6, 47, 46, 4, G) + line([10, 50], [10, 92], 3.4, G);
  if (gear.bar) b += front ? line([22, -5], [98, -5], 3, G) : line([44, -5], [86, -5], 3, G);
  if (gear.dip) b += line([44, 48], [82, 48], 3.4, G) + line([50, 48], [50, 92], 3, G) + line([76, 48], [76, 92], 3, G);
  if (gear.rack) b += line([30, -4], [30, 92], 3.4, G2) + line([30, 26], [38, 26], 3, G2);
  if (gear.ball) { const [x, y, r] = gear.ball; b += dot([x, y], r, G2); }
  if (gear.ballfoot) b += dot([(FL[0] + FR[0]) / 2, 81.5], 11, G2);
  if (gear.ballhand) b += dot([mid[0], 81.5], 11, G2);
  if (gear.ballback) b += dot([H[0] - 14, H[1] - 8], 9, G2);
  if (gear.roller) b += dot(gear.roller, 6, G2) + dot(gear.roller, 2.4, G);
  if (gear.pack) { const c = off(M, front ? 0 : -8.5); b += limb(mix(c, H, .25), mix(c, N, .35), 6.2, 5.4, G); }
  if (gear.bike) b += line([48, 48], [58, 76], 3.4, G) + line([58, 76], [82, 66], 3.4, G) + line([82, 66], [80, 40], 3.4, G) + line([42, 47], [54, 47], 5, G) + `<circle cx="86" cy="76" r="14" fill="none" stroke="${G}" stroke-width="3"/>` + line([40, 91], [96, 91], 3.4, G) + line([58, 76], [50, 91], 3.4, G) + line(FL, [60, 75], 2, G2) + line(FR, [60, 75], 2, G2);
  if (gear.tread) b += limb([20, gear.tread[0] ? 93 : 92], [98, gear.tread[0] ? 84 : 92], 2.6, 2.6, G) + line([98, 88], [94, 34], 3.4, G) + line([94, 40], [84, 42], 3.4, G);
  if (gear.rower) b += line([20, 84], [92, 88], 3.4, G) + line([24, 84], [24, 92], 3, G) + line([92, 88], [92, 92], 3, G) + dot([95, 76], 11, G) + line(H, [H[0], 85], 8, G) + line(WR, [92, 68], 1.6, G);
  if (gear.elliptic) b += dot([26, 78], 12, G2) + line([26, 78], FL, 3, G2) + line([26, 78], FR, 3, G) + line([90, 92], [84, 26], 3.4, G) + line([14, 92], [98, 92], 3.4, G) + line(WR, [88, 66], 2.4, G);
  const rings = gear.ring || ex.need.some(any => any.includes("rg")) && (onRings(owned) || !ex.ring);
  const hoop = q => `<circle cx="${f1(q[0])}" cy="${f1(q[1])}" r="4.6" fill="none" stroke="${G}" stroke-width="2"/>`;
  if (rings && (gear.ring || gear.strap)) { b += hoop(WL); g += hoop(WR); }
  if (rings && gear.strapfoot) g += hoop(FL) + (gear.strapfoot[2] ? "" : hoop(FR));
  const cord = (from, to, c = G) => line(from, to, 1.8, c);
  if (gear.anchor) { b += box(gear.anchor[0] - 1.5, -8, 3, 101, G2, 1); b += cord(gear.anchor, WL) + cord(gear.anchor, WR); }
  if (gear.strap) { b += cord(gear.strap, WL) + cord(gear.strap, WR); if (!rings) g += line(WR, [WR[0], WR[1] + .1], 4.5, G); }
  if (gear.ring) b += cord([WL[0], -14], WL) + cord([WR[0], -14], WR);
  if (gear.strapfoot) b += cord(gear.strapfoot, FL) + (gear.strapfoot[2] ? "" : cord(gear.strapfoot, FR));
  if (gear.underfoot) b += cord(FL, WL) + cord(FR, WR);
  if (gear.barfoot) b += cord([62, -5], FR);
  if (gear.hands) g += line(WL, WR, gear.hands[0] || 2, G);
  if (gear.handfoot) g += line(WR, FR, 2.2, G);
  if (gear.slide) b += limb([FR[0] - 5, 92.5], [FR[0] + 8, 92.5], 1.6, 1.6, G);
  if (gear.knees) g += line(KL, [KR[0] + .1, KR[1]], front ? 4 : 5, G2);
  if (gear.ankles) g += line(mix(KL, FL, .8), mix(KR, FR, .8), 3.4, G2);
  if (gear.wheel) g += `<circle cx="${f1(WR[0])}" cy="86" r="5" fill="none" stroke="${G}" stroke-width="3"/>`;
  if (gear.grips) g += line([WL[0] - 4, 91], [WL[0] + 4, 91], 2.6, G) + line([WR[0] - 4, 91], [WR[0] + 4, 91], 2.6, G);
  if (gear.med) g += dot([mid[0] + (front ? 0 : 3), mid[1] + (gear.med[0] ?? 0)], 6, G);
  if (gear.rope) { const y = 40 + 56 * Math.cos(k * Math.PI), c = `fill="none" stroke="${G}" stroke-width="1.6"`; b += `<path d="M${at(WL)}Q60 ${f1(y * 1.5 - 8)} ${at(WR)}" ${c}/>`; }
  const plate = q => dot(q, 8.5, G) + dot(q, 2, G2);
  if (gear.back) { const q = mix(N, off(N, -4), 1); g += front ? line([N[0] - 32, N[1]], [N[0] + 32, N[1]], 2.4, G) : plate(q); }
  if (gear.hip) g += plate([H[0] + u[1] * 0, H[1] - 8]);
  const item = (W, kind, one) => {
    if (kind === "bb") return front ? "" : plate(W);
    if (kind === "ez") return front ? "" : dot(W, 6, G) + dot(W, 1.8, G2);
    if (kind === "kb") return dot([W[0], W[1] + 6.5], 5.4, G) + `<path d="M${at([W[0] - 3, W[1] + 3])}Q${at([W[0], W[1] - 3])} ${at([W[0] + 3, W[1] + 3])}" fill="none" stroke="${G}" stroke-width="2"/>`;
    if (kind === "wb") return box(W[0] - 2.6, W[1] - 5, 5.2, 11, G, 2) + box(W[0] - 1.2, W[1] - 7.5, 2.4, 3, G2, 1);
    if (kind === "pk") return one ? box(W[0] - 6, W[1] - 1, 12, 13, G, 4) : "";
    return front ? box(W[0] - 2.4, W[1] - 4, 4.8, 8, G, 1.4) : line([W[0] - 5, W[1]], [W[0] + 5, W[1]], 2.2, G) + box(W[0] - 8, W[1] - 4, 4, 8, G, 1.3) + box(W[0] + 4, W[1] - 4, 4, 8, G, 1.3);
  };
  if (gear.load || gear.one) {
    const kind = gearOf(ex, owned) || "db";
    const wide = front && (kind === "bb" || kind === "ez");
    if (wide) g += line([mid[0] - 34, mid[1]], [mid[0] + 34, mid[1]], 2.4, G) + box(mid[0] - 36, mid[1] - 8, 4, 16, G, 1.5) + box(mid[0] + 32, mid[1] - 8, 4, 16, G, 1.5);
    else if (gear.one || kind === "pk") g += item(gear.one ? WR : mid, kind, true);
    else { b += front ? "" : item(WL, kind); g += (front ? item(WL, kind) : "") + item(WR, kind); }
  }

  const xs = [H[0], N[0], FL[0], FR[0]], lo = Math.min(...xs), hi = Math.max(...xs), hover = Math.max(0, 80 - Math.max(FL[1], FR[1], H[1], WL[1]));
  const shade = `<ellipse cx="${f1((lo + hi) / 2)}" cy="93" rx="${f1(Math.max(6, (hi - lo) / 2 + 12 - hover * .2))}" ry="2.6" fill="${P.ground}"/>`;
  const vest = gear.vest ? limb(mix(H, N, .35), mix(H, N, .85), front ? 8 : 6.6, front ? 8.4 : 6.8, G) : "";
  const neck = limb(N, head(8, 0), 2.5, 2.4, P.skin);
  if (front) {
    const torso = `<path d="M${at(off(H, -5.6))}L${at(off(N, -7))}L${at(off(N, 7))}L${at(off(H, 5.6))}Z" fill="${P.top}" stroke="${P.top}" stroke-width="5" stroke-linejoin="round"/>`;
    return shade + b + leg(HL, KL, FL, 0, -1) + leg(HR, KR, FR, 0, 1) + neck + limb(HL, HR, 5.6, 5.6, P.leg) + torso + vest + dot(head(19, 0), 2.9, P.hair) + dot(head(12.6, 0), 6.3, P.hair) + dot(head(11, 0), 5, P.skin) + arm(SL, EL, WL) + arm(SR, ER, WR) + g;
  }
  return shade + b + arm(N, EL, WL, 1) + leg(H, KL, FL, 1) + leg(H, KR, FR) + neck + dot(H, 5.6, P.leg) + limb(mix(H, M, .3), M, 5.4, 5.2, P.top) + limb(M, N, 5.2, 5.6, P.top) + vest
    + dot(head(13.4, -6.2), 2.7, P.hair) + dot(head(12.4, -.9), 6.2, P.hair) + dot(head(11.2, 1.3), 4.9, P.skin) + g + arm(N, ER, WR);
}
