// s07 "Lockers vs links": the same insert twice. Back row: lockers 10 20 30 40 → 25 into locker 2, 40 and 30 slide
// (2 moves; 10,000 lockers: 9,998, code/examples.json) → O(n). Front row: the train, 25 hooks onto 30, 20 onto 25:
// 2 link writes, nothing moves → O(1). The catch: reaching position 999 is 999 hops for the list, 1 jump for an array.
import { tag, hud, pin, text, camRig, E, ramp, win, lerp, clamp, tile } from "./lib.js";
import { node, arrow, nullStop, track, lockerRow, fair, counter, line1, mono } from "./fair.js";
import { setup, member, hopAt } from "./film.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c } = setup(ctx);
  const I = D.insert, V = I.values, K = D.kth;
  const LZ = -5.4, GAP = 1.6, LX0 = -5.0, LX = (i) => LX0 + i * GAP;
  const fr = fair(W, { z: -10, tents: 4 });
  const row = lockerRow(W, 7, { x0: LX0, gap: GAP, z: LZ });
  const cargo = V.map(() => tile(W, "", { w: 1.05, h: 1.05, d: 0.8, size: 72 }));
  const lnew = tile(W, String(I.value), { w: 1.05, h: 1.05, d: 0.8, size: 72 });
  const XS = [-6.6, -3.9, 0.4, 3.15], SZ = 2.1, SXN = -1.75, TZ = 0.4;
  const NEXTRA = 16, XE = (j) => 3.15 + (j + 1) * 2.75;
  const trk = track(W), sid = track(W, { n: 22 });
  const nodes = V.map((_, i) => node(W, { roof: [P.coral, P.amber, P.teal, P.indigo][i] }));
  const extra = [...Array(NEXTRA)].map(() => node(W, { roof: P.amber }));
  const xArr = [...Array(NEXTRA)].map(() => arrow(W));
  const nn = node(W, { roof: P.coral });
  const arrows = V.map(() => arrow(W)), na = arrow(W);
  const nul = nullStop(W);
  const arjun = member(W, "Arjun", "curr");
  const jump = arrow(W, { r: 0.07 });
  const mv = tag(W, "", { size: 40 }), lw = tag(W, "", { size: 40 }), top = tag(W, "", { size: 40 });
  const big = (s, col) => `<span style="font-family:'JetBrains Mono',monospace;font-size:64px;font-weight:700;color:${col}">${s}</span>`;
  const onTag = tag(W, big("O(n)", P.error), { size: 40, style: `background:${P.raised};padding:4px 22px;border-radius:14px;border:3px solid ${P.error}` });
  const o1Tag = tag(W, big("O(1)", P.foundInk), { size: 40, style: `background:${P.raised};padding:4px 22px;border-radius:14px;border:3px solid ${P.found}` });

  const cam = camRig([
    { t: 0, pos: [-1.0, 10.5, 16.5], look: [-1.0, 0.2, -2.4] },
    { t: 0.3, pos: [-0.8, 10.0, 15.5], look: [-0.8, 0.3, -2.4], d: 3 },
    { t: c("lockers", 3) - 0.2, pos: [0.0, 5.8, 4.8], look: [0.0, 1.0, LZ], d: 2.0 },
    { t: c("ten", 9) - 0.3, pos: [-3.0, 6.2, 5.0], look: [10, 0.8, LZ - 1], d: 3.65 },
    { t: c("list", 15) - 0.3, pos: [-1.2, 5.6, 16.2], look: [-1.2, 1.7, TZ + 0.6], d: 2.91 },
    { t: c("catch", 24) - 0.2, pos: [-1.0, 5.2, 13.6], look: [-1.0, 1.3, TZ], d: 2.2 },
    { t: c("wins", 32) - 0.3, cut: true, pos: [-1.0, 10.0, 15.5], look: [-1.0, 0.3, -2.4] }, // a cut: easing back along the lockers ran 50 units/s
  ]);

  function frame(t) {
    // the catch: the camera rides along with Arjun as he hops toward position 999 (lockers left behind)
    const H0 = c("reach", 1e9), hk = clamp((t - H0 - 0.3) / Math.max(1, c("jumps", H0 + 4) - H0 - 0.6));
    const stops = [...XS, ...extra.slice(0, NEXTRA - 8).map((_, j) => XE(j))], pos = hk * (stops.length - 1);
    const a0 = Math.floor(pos), f = pos - a0, h = hopAt(stops[Math.min(a0, stops.length - 1)], stops[Math.min(a0 + 1, stops.length - 1)], f, 0.6);
    const xl = lerp(stops[Math.min(a0, stops.length - 1)], stops[Math.min(a0 + 1, stops.length - 1)], f);
    // the camera glides along at a steady pace while Arjun hops ahead of it and back (it used to jerk along with every hop
    // at up to 9 units/s, sweeping the track's sleepers past at 43 px a frame); a cut back to the overview at "wins"
    const A = 0.12, u = hk, s = u < A ? u * u / (2 * A * (1 - A)) : u > 1 - A ? 1 - (1 - u) ** 2 / (2 * A * (1 - A)) : (u - A / 2) / (1 - A);
    const ride = t < c("wins", 1e9) - 0.3 ? (stops[stops.length - 1] + 1.0) * s : 0;
    const cm = cam(t); cm.pos.x += ride; cm.look.x += ride;
    W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ aperture: 0.0005, bloom: 0.42, sun: W.theme === "dark" ? 0 : 0.25 }); fr.set(t, {});
    // ---- lockers: 40 → 4, 30 → 3, 25 drops into 2
    const L0 = c("lockers", 3);
    row.set({ count: 7 });
    const s40 = ramp(t, L0 + 0.8, 0.5), s30 = ramp(t, L0 + 1.4, 0.5), dn = ramp(t, L0 + 2.0, 0.6, E.outBack);
    const lpos = [LX(0), LX(1), lerp(LX(2), LX(3), s30), lerp(LX(3), LX(4), s40)];
    const plain = W.theme === "dark" ? "#7C746A" : "#E2DCD2";
    V.forEach((v, i) => { const hot = (i === 2 && s30 > 0 && s30 < 1) || (i === 3 && s40 > 0 && s40 < 1); cargo[i].set({ x: lpos[i], z: LZ + 0.1, y: 0.1, text: String(v), tint: hot ? P.coral : plain, tintK: hot ? 0.45 : 1, lift: hot ? 0.2 : 0, refDist: 11 }); });
    lnew.set({ x: LX(2), z: LZ + 0.1, y: lerp(2.6, 0.1, dn), fade: ramp(t, L0 + 0.2, 0.4), tint: P.changed, tintK: 0.7, refDist: 11 });
    const bigK = t >= c("ten", 1e9);
    const nMoves = bigK ? I.big_shifts.toLocaleString("en-US") : t >= L0 + 1.6 ? "2" : t >= L0 + 1.0 ? "1" : "0";
    text(mv, counter(P, bigK ? "locker moves · 10,000" : "locker moves", nMoves + (t >= c("on", 1e9) ? ` <span style="font-size:52px">O(n)</span>` : ""), { color: bigK ? P.error : P.ink, edge: bigK ? P.error : P.rule, size: 72 }));
    hud(mv, 1640, 250, win(t, L0, c("catch", 1e9) - 0.2, 0.3), { ax: -50, ay: -50 });
    // ---- the train: 25 hooks onto 30, then 20 swings onto 25
    trk.set({ x0: -14, x1: XE(NEXTRA - 1) + 2, z: TZ }); sid.set({ x0: -4.6, x1: 1.0, z: TZ + SZ });
    const T0 = c("list", 15), nk = ramp(t, T0 + 0.6, 0.9), sw = ramp(t, T0 + 1.6, 1.4, E.inOut);
    V.forEach((v, i) => nodes[i].set({ x: XS[i], z: TZ, car: 1, value: v, refDist: 11 }));
    nn.set({ x: SXN, z: TZ + SZ, car: 1, value: I.value, tint: P.changed, tintK: 0.6, edge: P.amber, refDist: 11 });
    extra.forEach((e, j) => e.set({ x: XE(j), z: TZ, car: 1, value: "", labelOp: 0, fade: ramp(t, c("catch", 1e9) + 0.1 * j, 0.4) }));
    const b20 = nodes[2].in().map((v, k) => lerp(v, nn.in()[k], sw));
    arrows[0].set({ a: nodes[0].out(), b: nodes[1].in(), bend: 0.2 });
    arrows[1].set({ a: nodes[1].out(), b: b20, bend: 0.25 + Math.sin(Math.PI * sw) * 0.9, color: sw > 0 && sw < 1 ? P.coral : sw >= 1 ? P.found : P.ink2 });
    arrows[2].set({ a: nodes[2].out(), b: nodes[3].in(), bend: 0.2 });
    const ce = ramp(t, c("catch", 1e9), 0.3);
    nul.set({ x: XE(0) - 0.4, z: TZ, car: 1, fade: 1 - ce, labelOp: 0.9, refDist: 11 });
    arrows[3].set({ a: nodes[3].out(), b: ce > 0 ? extra[0].in() : nul.in(), bend: 0.2 });
    xArr.forEach((a, j) => a.set({ a: extra[j].out(), b: j < NEXTRA - 1 ? extra[j + 1].in() : [XE(j) + 2, 0.86, TZ], bend: 0.2, fade: ramp(t, c("catch", 1e9) + 0.1 * j, 0.4) }));
    na.set({ a: nn.out(), b: nodes[2].in(), bend: 0.35, k: nk, color: nk > 0 && nk < 1 ? P.coral : P.found });
    const nl = t >= T0 + 2.2 ? 2 : t >= T0 + 1.2 ? 1 : 0;
    text(lw, counter(P, "link writes", String(nl) + (t >= c("o1", 1e9) ? ` <span style="font-size:52px">O(1)</span>` : ""), { color: P.foundInk, edge: P.found, size: 72 }));
    hud(lw, 1640, 800, win(t, T0, c("catch", 1e9) - 0.2, 0.3), { ax: -50, ay: -50 });
    // ---- the catch: walk to position 999 (hops) vs jump (array)
    arjun.set({ x: h.x, y: h.y, z: TZ, fade: win(t, H0 - 0.3, c("wins", 1e9), 0.3), nameOp: 1 - ramp(t, H0 + 1.2, 0.4) * (1 - ramp(t, c("jumps", 1e9), 0.4)) });
    const hops = t < H0 ? 0 : Math.min(K.list_hops, Math.round(K.list_hops * hk));
    const jk = ramp(t, c("jumps", 1e9), 0.5, E.out);
    jump.set({ a: [LX(0), 2.6, LZ], b: [LX(6), 2.6, LZ], bend: 2.2, k: jk, color: P.found, fade: 0 });
    text(top, line1(P, `reach position ${mono(K.k, P.coralInk)}`, { size: 52 }));
    hud(top, 960, 150, win(t, c("reach", 1e9) - 0.2, 1e9, 0.3), { ax: -50 });
    if (t >= c("catch", 1e9)) {
      text(mv, counter(P, "list hops", String(hops), { color: hops >= K.list_hops ? P.error : P.ink, edge: hops >= K.list_hops ? P.error : P.rule, size: 72 }));
      hud(mv, 1640, 250, win(t, c("reach", 1e9), 1e9, 0.3), { ax: -50, ay: -50 });
      text(lw, counter(P, "array jumps", String(K.array_steps), { color: P.foundInk, edge: P.found, size: 72 }));
      hud(lw, 1640, 800, win(t, c("jumps", 1e9), 1e9, 0.3), { ax: -50, ay: -50 });
    }
  }
  return { W, frame };
}
