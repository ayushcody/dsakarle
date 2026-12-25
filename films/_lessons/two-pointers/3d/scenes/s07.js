// s07 "The other tracks": one vivid shot per other Stage track.
// Same direction (data/same-direction/trace.json): [0,0,1,1,1,2,2,3,3,4]; slow (teal) keeps, fast (indigo) reads ahead;
// each write copies a new number to slow's slot; the unique prefix turns green: 5.
// Container (data/container/trace.json): walls [1,8,6,2,5,4,8,3,7]; the shorter wall steps in; best 49 (walls 8 and 7).
import { E, THREE, ramp, win, lerp, clamp, bump, camRig, bar, pin, pill, tag, text } from "./lib.js";
import { water2 } from "./cine.js";
import { setup, stall, numRow, marker, CH, hudCard, counters, mono } from "./market.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, c, brow, back, DUR, dark } = setup(ctx);
  const st = stall(W);
  // --- same direction: 10 tiles on the counter
  const dd = D.dedupe.nums, GAPd = 1.08;
  const row = numRow(W, dd, { gap: GAPd, w: 0.86, h: 0.86, size: 64 });
  const slow = marker(W, "slow", P.teal), fast = marker(W, "fast", P.indigo);
  const top = hudCard(W), cnt = counters(W);
  // --- container: walls in front of the stall, on the ground
  const H = D.container.h, CX = -0.9, WG = 0.92, U = 0.32, WZ = 3.6;
  const WX = (i) => CX + (i - (H.length - 1) / 2) * WG;
  const walls = H.map(() => bar(W, { w: 0.42, d: 0.8 }));
  const hl = H.map((h) => tag(W, String(h), { font: "mono", size: 46, weight: 700, color: P.ink2 }));
  const wat = water2(W);
  const kL = marker(W, "left", P.teal), kR = marker(W, "right", P.indigo);
  const area = hudCard(W);

  const t0 = c("same", 1), tB = c("container", 16);
  const writes = D.dedupe.writes;                    // slow 1..4 get 1, 2, 3, 4
  const tW = (k) => lerp(c("slow", 7), c("five", 12) - 0.6, (k + 1) / (writes.length + 0.5));
  const walk = D.container.walk;                     // measure frames: (0,8) 8, (1,8) 49, ...
  const tK = (k) => lerp(c("widest", 18), c("best", 24) - 0.4, k / (walk.length - 1));
  const cam = camRig([
    { t: 0, pos: [0, 3.0, 11.6], look: [0, 1.2, 0] },
    { t: tB - 0.6, pos: [-0.6, 3.1, 15.6], look: [-0.6, 1.35, WZ], d: 2.0 },
    { t: c("trw", 28) - 0.3, pos: [-0.5, 3.0, 15.0], look: [-0.5, 1.35, WZ], d: 3 },
  ]);

  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.14, aperture: 0.0005, bloom: 0.3 });
    back.set(t, {}); st.set(t);
    const A = 1 - ramp(t, tB - 0.6, 0.6), Bk = ramp(t, tB - 0.3, 0.6);
    // ---- same direction
    const nw = writes.filter((_, k) => t >= tW(k)).length;
    const slowAt = nw, done = t >= c("five", 12);
    const fastAt = Math.min(dd.length - 1, 1 + Math.floor(clamp((t - c("slow", 7)) / (c("five", 12) - 0.6 - c("slow", 7))) * (dd.length - 1)));
    const cells = dd.slice(); writes.slice(0, nw).forEach((w) => (cells[w.slow] = w.v));
    row.set({
      fade: A * ramp(t, 0, 0.4),
      each: (i) => ({ text: String(cells[i]), tint: i <= slowAt && (done || i <= slowAt) ? P.found : i > slowAt && done ? (dark ? "#3A3633" : "#8F8984") : undefined, tintK: i <= slowAt ? 0.55 : 0.5, color: done && i > slowAt ? P.ink3 : P.ink, lift: 0.3 * bump(t, writes[i - 1] ? tW(i - 1) : -9, 0.5) }),
      idxOp: 1,
    });
    const Xd = (i) => (i - (dd.length - 1) / 2) * GAPd;
    slow.set({ x: Xd(slowAt), y: CH + 0.98, fade: A * ramp(t, c("front", 3), 0.4), t });
    fast.set({ x: Xd(fastAt), y: CH + 0.98, fade: A * ramp(t, c("front", 3), 0.4) * (1 - ramp(t, c("five", 12), 0.4)), t });
    top.set(`<div style="font-size:52px;font-weight:650;color:${P.ink}">${done ? `${mono("5", P.foundInk, 60)} unique, in place` : "same direction"}</div>`, 960, 175, win(t, t0, tB - 0.6, 0.3), { edge: done ? P.found : P.rule });
    // ---- container
    const kk = walk.filter((_, k) => t >= tK(k)).length - 1, cur = walk[Math.max(0, kk)];
    const best = walk.slice(0, kk + 1).reduce((m, w) => Math.max(m, w.area), 0);
    const met = t >= c("best", 24);
    walls.forEach((w, i) => {
      const inPlay = i >= cur.l && i <= cur.r, pair = met ? (i === 1 || i === 8) : (i === cur.l || i === cur.r);
      w.set({ x: WX(i), z: WZ, h: H[i] * U * ramp(t, tB + 0.05 * i, 0.6, E.outBack), fade: Bk * (inPlay || met ? 1 : 0.35), color: pair ? (met ? P.found : i === cur.l ? P.teal : P.indigo) : P.stone, edge: P.stoneEdge });
      pin(W, hl[i], [WX(i), H[i] * U + 0.4, WZ], Bk * (inPlay || met ? 1 : 0.4), { refDist: 12 });
    });
    const wl = met ? 1 : cur.l, wr = met ? 8 : cur.r, lvl = Math.min(H[wl], H[wr]) * U;
    wat.set({ x: (WX(wl) + WX(wr)) / 2, y: 0, h: lvl * ramp(t, tB + 0.8, 0.8), w: WX(wr) - WX(wl) - 0.42, d: 0.7, z: WZ, op: 0.5, fade: Bk * ramp(t, c("widest", 18), 0.5), t });
    kL.set({ x: WX(wl), y: H[wl] * U + 0.75, z: WZ, fade: Bk * ramp(t, c("widest", 18), 0.4) * (1 - ramp(t, c("best", 24) - 0.3, 0.3)), t });
    kR.set({ x: WX(wr), y: H[wr] * U + 0.75, z: WZ, fade: Bk * ramp(t, c("widest", 18), 0.4) * (1 - ramp(t, c("best", 24) - 0.3, 0.3)), t });
    cnt([["water", String(met ? 49 : cur.area), met ? P.foundInk : P.ink], ["best", String(met ? 49 : best), met ? P.foundInk : P.amberInk]], win(t, c("widest", 18), 1e9, 0.3), { y: 300, vsize: 76 });
    area.set(`<div style="font-size:52px;font-weight:650;color:${P.ink}">${t >= c("trw", 28) ? `same walk as <span style="color:${P.water}">Trapping Rain Water</span>` : t >= c("shorter", 21) ? "the shorter wall steps in" : "Container With Most Water"}</div>`, 960, 175, win(t, tB, 1e9, 0.3));
  }
  return { W, frame };
}
