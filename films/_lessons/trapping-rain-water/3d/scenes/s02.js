// s02 "Tool 1: numbers as a skyline": the array 0 1 0 2 1 0 1 3 2 1 2 1 types out, each number lifts into a
// pillar of that height, indices 0–11 on the floor, a unit cube for scale.
import { E, ramp, win, lerp, clamp, camRig, studio, eyebrow, tag, hud, pin, text, tile, walker } from "./lib.js";
import { skyline } from "./sky.js";
import { cinematic, backdrop, cloud, splashes, sunDisc, water2 } from "./cine.js";
import D from "./data.js";

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }));
  const P = W.P, cue = info.cues, DUR = info.dur;
  const brow = eyebrow(W, info.index, info.title, "Trapping rain water");
  const sky = skyline(W, D.H);
  const strip = tag(W, "", { size: 40 });
  const unit = tile(W, null, { w: 0.97, h: sky.U, d: 0.97 });
  const unitL = tag(W, "1 × 1", { font: "hand", size: 54, color: P.coralInk });
  const bd = backdrop(W);
  const tara = walker(W, P.teal, { name: "Tara" });
  const seven = tag(W, `index 7 → height 3`, { font: "mono", size: 40, weight: 700, color: P.coralInk });
  const lbl = tag(W, `<span style="font-family:'JetBrains Mono',monospace">height[i]</span>`, { size: 40, weight: 600, color: P.ink2 });

  const cam = camRig([
    { t: 0, pos: [0, 2.6, 13], look: [0, 1.4, 0] },
    { t: (cue.raise ?? 8) - 0.3, pos: [-2.5, 4.6, 12.5], look: [0, 1.0, 0], d: 4 },
    { t: (cue.unit ?? 20) - 0.6, pos: [3.8, 3.8, 11.5], look: [2.6, 0.9, 0], d: 3 },
  ]);

  function frame_(t) {
    const c = cam(t); W.look(c.pos, c.look, t);
    brow(t, DUR);
    W.mood({ aperture: 0.0007 }); bd.set(t);
    tara.set({ x: sky.X(1), z: 2.6, fade: ramp(t, 0.2, 0.6) * (1 - ramp(t, cue.raise ?? 1e9, 0.6)), glow: 1, refDist: 11 });
    // numbers type out while they're read, spread from "Zero, one" to "Raise each"
    const a = cue.nums ?? 1, b = (cue.raise ?? a + 6) - 0.4;
    const shown = D.H.map((_, i) => ramp(t, a + (i / 12) * (b - a), 0.25));
    const lift = D.H.map((_, i) => ramp(t, (cue.raise ?? 1e9) + 0.6 + i * 0.12, 0.8, E.outBack));
    const cells = D.H.map((h, i) => `<span style="display:inline-block;width:72px;text-align:center;opacity:${(shown[i] * (1 - lift[i])).toFixed(3)};transform:translateY(${(-40 * lift[i]).toFixed(1)}px)">${h}</span>`).join("");
    text(strip, `<div style="background:${P.raised};border:2px solid ${P.rule};border-radius:14px;padding:14px 26px;font-family:'JetBrains Mono',monospace;font-size:56px;font-weight:700;color:${P.ink}"><span style="color:${P.ink3};font-size:56px">[</span>${cells}<span style="color:${P.ink3}">]</span></div>`);
    hud(strip, 960, 190, win(t, 0.3, (cue.raise ?? 1e9) + 2.6, 0.4), { ax: -50, ay: -50 });
    sky.set(t, { color: D.H.map((_, i) => (i === 7 && t >= (cue.seven ?? 1e9) ? P.coral : undefined)), rise: lift.map((v, i) => Math.max(0.0001, v) * ramp(t, 0.2 + i * 0.05, 0.4)), idxOp: ramp(t, cue.index ?? 1e9, 0.5), valOp: lift.map ? Math.min(...lift) * (1 - ramp(t, cue.index ?? 1e9, 0.5)) : 0 });
    pin(W, lbl, [sky.X(0) - 0.2, 3.0, 0], win(t, (cue.raise ?? 1e9) + 2.4, cue.index ?? 1e9, 0.4), { refDist: 13, ax: 0 });
    // the tallest tower, index 7, lifts and glows
    const sk = win(t, cue.seven ?? 1e9, 1e9, 0.5);
    pin(W, seven, [sky.X(7), 3 * sky.U + 0.95, 0], sk, { refDist: 12 });
    // (unit cube kept for an optional cue)
    const uk = ramp(t, cue.unit ?? 1e9, 0.6, E.outBack);
    unit.set({ x: sky.X(11) + 1.7, z: 0.4, y: lerp(2.5, 0, uk), fade: uk, tint: P.coral, tintK: 0.55 });
    pin(W, unitL, [sky.X(11) + 1.7, sky.U + 0.55, 0.4], ramp(t, (cue.unit ?? 1e9) + 0.4, 0.4), { refDist: 11 });
  }
  return { W, frame: frame_ };
}
