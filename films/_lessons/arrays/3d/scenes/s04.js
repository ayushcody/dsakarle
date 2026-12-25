// s04 "Name it: an array": the first five lockers become the site's picture (content/topics/arrays.json shape):
// nums = 7 3 9 4 1, indexes 0-4, addresses 1000, 1004, ... 1016 (base 1000, 4 bytes each), with the page's own callouts:
// "index: which box", "address: where it sits", "same-size boxes, no gaps".
import { E, ramp, win, lerp, clamp, camRig, studio, eyebrow, tag, hud, pin, text, pill } from "./lib.js";
import { cinematic } from "./cine.js";
import { corridor, arrayRow, card2, mono, cap, LW } from "./world.js";
import D from "./data.js";

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }), { fogNear: 16, fogFar: 70 });
  const P = W.P, cue = info.cues, DUR = info.dur, c = (k, d) => cue[k] ?? d;
  const brow = eyebrow(W, info.index, info.title, "Arrays");
  const cor = corridor(W, { n: 60 });
  const RZ = 5.4, row = arrayRow(W, { cx: 2 * LW, z: RZ, name: "nums" });
  const title = card2(W);
  const callIdx = pill(W, "index: which box", { color: P.ink }), callAdr = pill(W, "address: where it sits", { color: P.ink }), callGap = pill(W, "same-size boxes, no gaps", { color: P.ink });
  const N = D.nums.length;

  const cam = camRig([
    { t: 0, pos: [2.2, 2.0, 7.2], look: [2.0, 1.3, 0.4] },
    { t: c("shrink", 4) - 0.2, pos: [2.0, 2.9, 12.6], look: [2.0, 0.35, RZ], d: 2.4 },
    { t: c("address", 18) - 0.3, pos: [1.6, 3.1, 12.2], look: [1.8, 0.6, RZ], d: 2.0 },
    { t: c("nogaps", 30) - 0.3, pos: [2.6, 2.5, 11.6], look: [2.4, 0.4, RZ], d: 2.0 },
  ]);

  function frame_(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const sh = ramp(t, c("shrink", 4), 1.2);
    W.mood({ sun: 0.2, aperture: lerp(0.0006, 0.0022, sh), bloom: 0.3 });
    // lockers 0..4 glow briefly as "five boxes" are picked, then the picture rises in front of them
    cor.set(t, { camX: 2, clock: 2, heroes: [], labels: { from: 0, to: 9, op: 1 - sh, refDist: 6 } });
    const vt = [c("v0", 8), c("v1", 9), c("v2", 9.6), c("v3", 10.2), c("v4", 10.8)];
    const vals = D.nums.map((v, i) => {
      const k = ramp(t, vt[i] - 0.15, 0.5, E.outBack);
      return { v, x: i, lift: lerp(1.2, 0, k), fade: k };
    });
    row.set(t, {
      n: N, fade: sh, vals, refDist: 8,
      slotFade: [0, 1, 2, 3, 4].map((i) => ramp(t, c("shrink", 4) + 0.2 + i * 0.1, 0.5, E.outBack)),
      idxOp: ramp(t, c("index", 13), 0.5), idxHeadOp: ramp(t, c("index", 13) + 0.4, 0.5),
      addrs: D.addrs, addrOp: 1, addrOf: (i) => ramp(t, c("address", 18) + 0.9 + i * 0.35, 0.4),
      nameOp: ramp(t, c("element", 7), 0.5),
      hot: t >= c("index", 13) && t < c("address", 18) ? 3 : undefined,
      addrHot: t >= c("address", 18) && t < c("nogaps", 30) ? 1 : undefined,
    });
    // the name, docked top centre
    title.set(`<span style="font-family:Fraunces,Georgia,serif;font-size:96px;font-weight:600;color:${P.ink}">an array</span>`, 960, 190,
      win(t, c("array", 0.6), c("element", 7) - 0.2, 0.4), { pad: "8px 44px", scale: lerp(0.94, 1, ramp(t, c("array", 0.6), 0.6, E.outBack)) });
    // the page's callouts, one at a time, each on the box it names
    pin(W, callIdx, [row.X(3, N), -0.05, RZ + 1.75], win(t, c("index", 13) + 0.3, c("address", 18) - 0.2, 0.3), { refDist: 8 });
    pin(W, callAdr, [row.X(1, N), 2.05, RZ], win(t, c("address", 18) + 0.3, c("nogaps", 30) - 0.2, 0.3), { refDist: 8 });
    pin(W, callGap, [row.X(2, N), -0.05, RZ + 1.75], win(t, c("nogaps", 30), 1e9, 0.3), { refDist: 8 });
  }
  return { W, frame: frame_ };
}
