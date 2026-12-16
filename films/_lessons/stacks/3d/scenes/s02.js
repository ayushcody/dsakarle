// s02 "What you need first": one tool, the array (curriculum prereq: arrays; callback to the locker corridor film).
// Six same-sized lockers in a row with indexes 0..5 stand up on their end (index 0 at the bottom); 4, 9, 2 fill
// boxes 0..2 (the shape picture's items), size = 3, so the top is index 2. The walls of the stack appear, and the
// Arrays tool card drops into Tara's satchel.
import { E, ramp, win, lerp, clamp, camRig, studio, eyebrow, tag, hud, pin, text, pill, card, tara } from "./lib.js";
import { cinematic, backdrop } from "./cine.js";
import { canteen, satchel, noLantern } from "./world.js";
import { stackPic, paperTile } from "./stackpic.js";
import D from "./data.js";

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }));
  const P = W.P, cue = info.cues, DUR = info.dur, c = (k, d) => cue[k] ?? d;
  const brow = eyebrow(W, info.index, info.title, "Stacks");
  const bd = backdrop(W, { z: -9 });
  const cant = canteen(W);
  const SX = 0.6, SZ = 4.4, N = 6, ITEMS = D.shape.items;
  const sp = stackPic(W, { cap: N, x: SX, z: SZ, w: 1.9, h: 0.56, gap: 0.08 });
  const lockers = [...Array(N)].map(() => paperTile(W, "", { w: 1.9, h: 0.56, d: 1.0, size: 72 }));
  const rowIdx = [...Array(N)].map((_, i) => tag(W, String(i), { font: "mono", size: 52, weight: 700, color: P.ink2 }));
  const ta = noLantern(tara(W)), bag = satchel(W);
  const remember = pill(W, "remember the lockers?", { font: "hand", size: 56, weight: 500, color: P.ink2 });
  const size = tag(W, "", { size: 40 });
  const tool = card(W, { edge: P.coral });
  const toolL = tag(W, `<span style="font-family:'JetBrains Mono',monospace;color:${P.coral};margin-right:14px">tool</span>Arrays`, { size: 52, weight: 650, color: P.ink });

  const T = { arr: c("array", 2), lock: c("lockers", 4), idx: c("index", 7), stand: c("stand", 11), bottom: c("bottom", 13), count: c("count", 15),
    three: c("three", 17), top: c("top", 19), stack: c("stack", 22) };
  const rowX = (i) => SX + (i - (N - 1) / 2) * 2.0;
  const cam = camRig([
    { t: 0, pos: [-1.4, 3.4, 17.5], look: [0.0, 1.0, SZ] },
    { t: 0.3, pos: [-0.6, 4.2, 18.6], look: [0.4, 0.8, SZ], d: Math.max(1, T.stand - 0.6) },
    { t: T.stand - 0.2, pos: [-0.4, 3.0, 13.8], look: [0.2, 2.0, SZ], d: 2.6 },
    { t: T.stack - 0.4, pos: [-1.0, 2.9, 13.4], look: [-0.2, 1.8, SZ], d: 2 },
  ]);

  function frame_(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.3, aperture: 0.0022, bloom: 0.4 });
    bd.set(t, { dark: 0, glow: 0 });
    cant.set(t, { glow: 0.12, laptop: 0 });
    // the locker row slides in, one locker at a time; then it stands up on its end
    const up = ramp(t, T.stand, 1.8, E.inOut);
    for (let i = 0; i < N; i++) {
      const k = ramp(t, T.lock - 0.6 + i * 0.12, 0.5, E.outBack);
      const ui = ramp(t, T.stand + i * 0.12, 1.2, E.inOut);
      const [x1, y1] = sp.at(i);
      const x = lerp(rowX(i), x1, ui), y = lerp(0, y1 - sp.h / 2, ui) + Math.sin(Math.PI * ui) * 0.5;
      const filled = i < ITEMS.length && t >= T.three - 0.2 + i * 0.25;
      const isTop = i === ITEMS.length - 1 && t >= T.top;
      const dim = t >= T.stack ? (isTop ? 0 : 0.45) : 0;
      lockers[i].set({ x, y, z: SZ, rz: Math.sin(Math.PI * ui) * 0.15 * (i % 2 ? 1 : -1), fade: k * (1 - dim), lift: (1 - k) * 0.8,
        text: filled ? String(ITEMS[i]) : "", tintK: 0, edge: isTop ? P.coral : P.edge, color: isTop ? P.coralInk : P.ink, refDist: 11,
        scale: 1 + (filled ? 0.06 * Math.sin(Math.PI * clamp((t - T.three + 0.2 - i * 0.25) / 0.35)) : 0) });
      pin(W, rowIdx[i], [rowX(i), 0.02, SZ + 0.85], win(t, T.idx + i * 0.1, T.stand, 0.3), { refDist: 11 });
    }
    sp.set({ fade: 1, wallOp: ramp(t, T.stack, 0.8), ghostOp: 0, n: 3, top: t >= T.top ? 2 : -1, topOp: ramp(t, T.top, 0.4), idxOp: ramp(t, T.stand + 1.2, 0.5), refDist: 11 });
    pin(W, remember, [rowX(0) - 0.2, 2.0, SZ], win(t, T.lock, T.stand - 0.3, 0.3), { refDist: 11, ax: 0 });

    // size counter (right column)
    const n = t < T.three ? 0 : 3;
    text(size, `<div style="text-align:center;background:${P.raised};border:2px solid ${P.rule};border-radius:16px;padding:12px 34px;box-shadow:0 18px 50px rgba(0,0,0,.16)"><div style="font-size:30px;font-weight:650;letter-spacing:0.08em;text-transform:uppercase;color:${P.ink3}">boxes full</div><div style="font-family:'JetBrains Mono',monospace;font-size:88px;font-weight:700;color:${P.ink}">${n}</div><div style="font-size:48px;font-weight:700;color:${P.coralInk};opacity:${ramp(t, T.top, 0.4).toFixed(2)}">top = index ${n - 1 < 0 ? 0 : n - 1}</div></div>`);
    hud(size, 1690, 400, win(t, T.count, 1e9, 0.4), { ax: -50, ay: -50 });

    // Tara with her satchel; the tool card drops in
    const tx = SX - 3.6;
    ta.set({ x: tx, z: SZ + 0.4, scale: 1.7, fade: 1, glow: 0, refDist: 11 });
    bag.set({ x: tx + 0.35, y: 0.55, z: SZ + 0.62, fade: 1, scale: 1.4, open: win(t, T.stack + 0.5, T.stack + 2.8, 0.3) });
    const fly = ramp(t, T.stack + 0.9, 1.2, E.inOut), show = win(t, T.arr, 1e9, 0.4) * (1 - ramp(t, T.stack + 2.0, 0.2));
    const cx = lerp(tx + 0.2, tx + 0.35, fly), cy = lerp(3.4, 0.7, fly) + Math.sin(Math.PI * fly) * 0.5, cz = SZ + 0.7;
    tool.set({ x: cx, y: cy, z: cz, w: lerp(2.9, 0.4, fly), h: lerp(0.9, 0.12, fly), d: 0.06, ry: 0, fade: show });
    pin(W, toolL, [cx, cy, cz + 0.05], show * (1 - fly), { refDist: 11, scale: lerp(1, 0.3, fly) });
  }
  return { W, frame: frame_ };
}
