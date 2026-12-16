// s02 "What you need first": the lesson's one prerequisite (arrays, content/curriculum.json) as two tools.
// Index: a callback to the locker corridor (three lockers 0, 1, 2 rise, then become the shelf's index digits 0-6).
// Sorted: the gifts' tops trace a staircase; the left end is the cheapest, the right end the priciest.
// Both tool cards drop into Tara's satchel (bottom left) and come back in the recap.
import { E, ramp, win, lerp, clamp, camRig, tile, pill, pin, line, tara as mkTara } from "./lib.js";
import { setup, stall, gifts, X, CH, CZ, FRONT, giftH, toolCards, hudCard, mono } from "./market.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, c, brow, back, DUR } = setup(ctx);
  const st = stall(W), gf = gifts(W, D.nums);
  const tara = mkTara(W, { lantern: false });
  const tools = toolCards(W), top = hudCard(W);
  const lockers = [0, 1, 2].map((k) => tile(W, String(k), { w: 0.9, h: 1.9, d: 0.5, size: 64 }));
  const stair = line(W, D.nums.map((p, i) => [X(i), CH + giftH(p) + 0.06, CZ + 0.36]), { r: 0.045, color: P.coral, seg: 120 });
  const cheap = pill(W, "cheapest", { size: 46, color: P.teal }), dear = pill(W, "priciest", { size: 46, color: P.indigo });
  const cam = camRig([
    { t: 0, pos: [-4.6, 2.2, 8.4], look: [-3.0, 1.0, 0.8] },
    { t: 0.1, pos: [-3.8, 2.0, 8.0], look: [-2.4, 1.0, 0.8], d: c("shelf", 6) },
    { t: c("shelf", 6) - 0.3, pos: [0, 2.4, 10.4], look: [0, 0.9, 0.4], d: 2.2 },
    { t: c("sorted", 16) - 0.3, pos: [0, 3.2, 11.6], look: [0, 1.5, 0], d: 2.2 },
  ]);
  const idx0 = c("index0", 8), idx6 = c("index6", 11);
  const tIdxTool = c("index6", 11) + 1.2, tSortTool = c("secret", 26);

  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.12, aperture: 0.0006, bloom: 0.32 });
    back.set(t, {}); st.set(t);
    // the index digits arrive one by one, after the locker callback
    gf.set(t, {
      idxOp: 1, each: (i) => ({ tagOp: 1, dim: 0, ...(t >= c("cheapEnd", 22) && i !== 0 && i !== 6 ? { dim: 0.35 * ramp(t, c("cheapEnd", 22), 0.4) } : {}) }),
    });
    // hide index digits until named: draw over with per-digit op through each()
    gf.items.forEach((it, i) => { const k = ramp(t, lerp(idx0, idx6, i / 6), 0.35, E.outBack); it.idx.style.opacity = String(clamp(k)); it.idx.style.transform += ` scale(${lerp(1.5, 1, k).toFixed(3)})`; });
    // locker callback: three lockers rise beside the stall, then sink away
    const lk = win(t, c("lockers", 2), c("shelf", 6), 0.5);
    lockers.forEach((L, k) => L.set({ x: X(k), z: 1.9, fade: lk * ramp(t, c("lockers", 2) + 0.15 * k, 0.4), lift: (1 - lk) * -0.4, tint: P.indigo, tintK: 0.35, refDist: 8 }));
    top.set(`<div style="font-size:50px;font-weight:650;color:${P.ink}">Remember the lockers? ${mono("0, 1, 2…", P.coralInk, 54)}</div>`, 960, 175, win(t, c("lockers", 2), c("shelf", 6), 0.3));
    tara.set({ x: X(0) - 1.6, z: 1.5, scale: 1.3, fade: 1, refDist: 9, nameOp: 1 });
    // sorted: the staircase over the gifts, the two ends named
    stair.draw(ramp(t, c("stair", 19), 1.6, E.inOut), win(t, c("sorted", 16), 1e9, 0.4));
    pin(W, cheap, [X(0), CH + giftH(D.nums[0]) + 1.0, CZ], ramp(t, c("cheapEnd", 22), 0.4, E.outBack), { refDist: 11 });
    pin(W, dear, [X(6), CH + giftH(D.nums[6]) + 1.0, CZ], ramp(t, c("dearEnd", 24), 0.4, E.outBack), { refDist: 11 });
    tools(t, [tIdxTool, tSortTool], { cy: 300, hold: 2.4 });
  }
  return { W, frame };
}
