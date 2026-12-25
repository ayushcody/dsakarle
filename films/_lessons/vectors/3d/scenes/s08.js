// s08 "The other track: pop back" (data/pop/trace.json via code/examples.json pop): 9 numbers in 16 slots.
// Pops only lower the size pointer; the popped values stay in their slots, greyed (past the end). At size 4 = 16 / 4
// the Stage's version shrinks: a new array of 8, 4 amber copy arcs (7 3 9 4), the old block fades. One more pop -> 3.
import { E, ramp, win, lerp, clamp, camRig, studio, eyebrow, tag, hud, pin, text, pill, tile, pointer } from "./lib.js";
import { cinematic, backdrop } from "./cine.js";
import { lift } from "./flats.js";
import { arrayRow, arc } from "./flats.js";
import { counters, docked, cardHtml } from "./hudbits.js";
import D from "./data.js";

const G = 0.92, X0 = -6.9, ZB = -2.0, ZF = 1.2;
const X = (i) => X0 + i * G;

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }));
  const P = W.P, cue = info.cues, DUR = info.dur, c = (k, d = 1e9) => cue[k] ?? d;
  const brow = eyebrow(W, info.index, info.title, "Dynamic arrays");
  const bd = backdrop(W, { seed: 38 });
  const old = arrayRow(W, 16, { gap: G, w: 0.84, h: 0.84, size: 76, idxSize: 40 });
  const neu = arrayRow(W, 8, { gap: G, w: 0.84, h: 0.84, size: 76, idxSize: 40 });
  const fly = tile(W, "", { w: 0.8, h: 0.8, d: 0.4, size: 72, weight: 700 });
  const ptr = pointer(W, "size", P.teal, { flat: true, size: 46 });
  const quarter = pill(W, "size 4 = 16 ÷ 4: shrink", { size: 48, color: P.coralInk, font: "mono" });
  const cnt = counters(W), card = docked(W);
  const NUMS = D.pop.nums;

  const p0 = c("lowers", 3), pq = c("quarter", 9);
  const POPS = [0, 1, 2, 3, 4].map((k) => lerp(p0 + 0.3, pq - 0.6, k / 4)); // pops 1-5 (size 9 -> 4)
  const SH = c("copying", 13) - 0.4, COPY = (j) => SH + 0.6 + j * 0.45, SWAP = COPY(3) + 0.9, LAST = Math.max(SWAP + 0.8, c("own", 20) - 1.2);

  const cam = camRig([
    { t: 0, pos: [-2.2, 5.0, 12.5], look: [-2.2, 0.3, 0.2] },
    { t: 0.1, pos: [-1.6, 5.2, 12.8], look: [-1.8, 0.3, 0.2], d: pq },
    { t: SH - 0.5, pos: [-3.6, 6.4, 11.4], look: [-3.6, 0.0, 0.0], d: 2 },
  ]);

  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.45, aperture: 0.0004, bloom: 0.4 }); lift(W); bd.set(t, { cloudFade: 0.7 });
    const popped = POPS.filter((pt) => t >= pt).length, swapped = t >= SWAP, last = t >= LAST;
    const size = swapped ? (last ? 3 : 4) : 9 - popped, cap = swapped ? 8 : 16;
    const copies = [0, 1, 2, 3].filter((j) => t >= COPY(j) + 0.6).length;
    const intro = ramp(t, 0.05, 0.5, E.outBack);
    const oldFade = 1 - ramp(t, SWAP, 0.6);
    old.set({ x0: X0, z: lerp(ZF, ZB, ramp(t, SH, 0.6)), cells: [...NUMS, ...Array(7).fill(null)], show: [...Array(16)].map(() => intro * oldFade),
      ghost: [...Array(16)].map((_, i) => (i >= size && !swapped ? 1 : 0)), refDist: 11, idxOp: oldFade });
    const nk = ramp(t, SH, 0.6, E.outBack);
    neu.set({ x0: X0, z: ZF, cells: [...NUMS.slice(0, copies), ...Array(8 - copies).fill(null)].map((v, i) => (last && i === 3 ? 4 : v)), show: [...Array(8)].map(() => nk),
      ghost: [...Array(8)].map((_, i) => (last && i === 3 ? 1 : 0)), refDist: 11 });
    const j = [0, 1, 2, 3].find((q) => t >= COPY(q) && t < COPY(q) + 0.6);
    if (j !== undefined) { const k = (t - COPY(j)) / 0.6, p = arc([X(j), 0.05, ZB], [X(j), 0.05, ZF], E.inOut(k), 1.1); fly.set({ x: p[0], y: p[1], z: p[2], fade: 1, tint: P.amber, tintK: 0.6, text: String(NUMS[j]), refDist: 10 }); }
    else fly.set({ fade: 0 });
    ptr.set({ x: X(size), z: ZF + 1.5, fade: intro, refDist: 11 });
    pin(W, quarter, [X(5), 2.6, ZF], win(t, pq, SWAP, 0.4), { refDist: 11 });
    cnt([["size", size, P.teal], ["capacity", cap, P.ink], ["copies", copies, P.amberInk]], intro, { vsize: 72 });
    card(cardHtml(P, `<div style="font-size:54px;font-weight:650;color:${P.ink}">Pop back has its own track</div>`, { edge: P.teal }), 960, 1010, win(t, c("own", 1e9) - 0.1, 1e9, 0.4), { ay: -100 });
  }
  return { W, frame };
}
