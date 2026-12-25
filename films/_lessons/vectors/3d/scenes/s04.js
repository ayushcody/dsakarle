// s04 "Name it": the 8-room flat, just after the move with 4 people, morphs into the lesson page's picture (topic
// "shape", code/examples.json shape): data = 7 3 9 4 _ _ _ _, size 4 (teal pointer under index 4), capacity 8.
// Words match the page: "data", "size = 4", "capacity = 8", "next push lands here".
import { E, ramp, win, lerp, clamp, camRig, studio, eyebrow, tag, hud, pin, text, pill, pointer, beam } from "./lib.js";
import { cinematic, backdrop } from "./cine.js";
import { lift } from "./flats.js";
import { flat, person, arrayRow, RW, RD, FAMILY } from "./flats.js";
import D from "./data.js";

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }));
  const P = W.P, cue = info.cues, DUR = info.dur, c = (k, d = 1e9) => cue[k] ?? d;
  const brow = eyebrow(W, info.index, info.title, "Dynamic arrays");
  const bd = backdrop(W, { seed: 33 });
  const X0 = -6, home = flat(W, 8), hx = (i) => X0 + (i + 0.5) * RW;
  const ppl = ["teal", "indigo", 0, 1].map((k) => person(W, typeof k === "number" ? FAMILY[k] : P[k]));
  const arr = arrayRow(W, 8, { gap: RW, w: 1.25, h: 1.25, size: 92 });
  const dataL = pill(W, `<span style="font-family:'JetBrains Mono',monospace">data</span>`, { size: 52, color: P.ink });
  const bSize = beam(W, P.teal, { r: 0.04 }), bCap = beam(W, P.ink2, { r: 0.03 });
  const sizeL = pill(W, `size = 4`, { size: 54, color: P.teal, font: "mono" });
  const capL = pill(W, `capacity = 8`, { size: 54, color: P.ink2, font: "mono" });
  const ptr = pointer(W, "size", P.teal, { flat: true, size: 48 });
  const next = tag(W, "next push lands here", { font: "hand", size: 64, color: P.coralInk });
  const name = tag(W, "", { size: 40 });

  const cam = camRig([
    { t: 0, pos: [1.5, 3.0, 13.5], look: [0, 1.0, 0] },
    { t: 0.2, pos: [0.6, 3.6, 14.2], look: [0, 0.9, 0], d: c("lesson", 3) + 1 },
    { t: c("data", 5) - 0.4, pos: [-0.6, 4.8, 12.4], look: [-0.6, 0.9, 0.6], d: 2.6 },
    { t: c("next", 20) - 0.4, pos: [1.6, 4.6, 10.6], look: [0.9, 0.4, 0.8], d: 2.2 },
    { t: c("dyn", 26) - 0.6, pos: [0.3, 4.6, 12.2], look: [0.3, 1.0, 0.6], d: 2.6 },
  ]);

  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.15, aperture: 0.0004, bloom: 0.4 }); lift(W); bd.set(t, { fade: 1, cloudFade: 0.8 });
    // the morph: the walls sink into the floor while the slots and value tiles rise in their place
    const m = ramp(t, c("lesson", 2), 1.6, E.inOut);
    home.set({ x0: X0, z: 0, occ: [1, 1, 1, 1, 0, 0, 0, 0], glow: 0.3, rise: 1 - m, fade: 1 - ramp(t, c("lesson", 2) + 1.3, 0.4) });
    ppl.forEach((p, i) => { const k = ramp(t, c("values", 8) + i * 0.35 - 0.6, 0.5); p.set({ x: hx(i), z: lerp(RD / 2 + 0.45, 0.2, k), y: k * 0.6, scale: 1 - k, fade: 1 - k, face: i % 2 ? -1 : 1 }); });
    const show = D.shape.cells.map((_, i) => ramp(t, c("lesson", 2) + 0.9 + i * 0.08, 0.5));
    const vals = D.shape.cells.map((v, i) => (v !== null && t >= c("values", 8) + i * 0.35 - 0.2 ? v : null));
    const lifts = D.shape.cells.map((v, i) => (v === null ? 0 : 0.6 * (1 - ramp(t, c("values", 8) + i * 0.35 - 0.2, 0.6, E.outBack)))); // not "lift": that shadowed lift(W) above and threw on every frame
    arr.set({ x0: hx(0), z: 0.3, cells: vals, show, lift: lifts, idxOp: ramp(t, c("data", 6), 0.5), tint: vals.map((v) => (v === null ? null : null)) });
    pin(W, dataL, [hx(0) - 1.35, 0.7, 0.3], win(t, c("data", 1e9), c("next", 1e9), 0.4), { refDist: 13 });
    // size: the used part (teal), capacity: the whole block
    const sk = ramp(t, c("size", 1e9), 0.6), ck = ramp(t, c("cap", 1e9), 0.6), y = 1.75;
    bSize.set({ x0: hx(0) - 0.6, x1: lerp(hx(0) - 0.6, hx(3) + 0.6, sk), y, z: 0.3, fade: sk });
    pin(W, sizeL, [(hx(0) + hx(3)) / 2, y + 0.55, 0.3], sk, { refDist: 12 });
    bCap.set({ x0: hx(0) - 0.6, x1: lerp(hx(0) - 0.6, hx(7) + 0.6, ck), y: y + 0.95, z: 0.3, fade: ck });
    pin(W, capL, [(hx(4) + hx(7)) / 2, y + 1.45, 0.3], ck, { refDist: 12 });
    // the next push lands at index size = 4
    const nk = ramp(t, c("next", 1e9), 0.6, E.outBack);
    ptr.set({ x: hx(4), z: lerp(2.6, 1.55, nk), fade: clamp(nk), refDist: 12 });
    pin(W, next, [hx(5) + 0.2, 0.05, 2.35], ramp(t, c("next", 1e9) + 0.4, 0.5), { refDist: 11, ax: 0 });
    // the name
    text(name, `<div style="text-align:center;background:${P.raised};border:2px solid ${P.rule};border-radius:18px;padding:14px 36px;box-shadow:0 18px 50px rgba(0,0,0,.16)"><div style="font-family:Fraunces,Georgia,serif;font-size:72px;font-weight:600;color:${P.ink}">dynamic array</div><div style="font-size:44px;color:${P.ink2};margin-top:4px;opacity:${ramp(t, c("vector", 1e9), 0.4).toFixed(2)}"><span style="font-family:'JetBrains Mono',monospace">vector</span> in C++ · <span style="font-family:'JetBrains Mono',monospace">list</span> in Python</div></div>`);
    hud(name, 960, 1030, win(t, c("dyn", 1e9), 1e9, 0.5), { ax: -50, ay: -100 });
  }
  return { W, frame };
}
