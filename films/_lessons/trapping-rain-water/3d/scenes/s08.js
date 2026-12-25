// s08 "Traps", three vignettes on the example skyline, each wrong in red, then right in green:
//  1 max instead of min: column 5 filled to max(2, 3) = 3 overflows the left wall (height 2) → min gives 2
//  2 forgetting the height: column 4 counted as min(2, 3) = 2 through its stone → 2 − 1 = 1
//  3 moving the taller side: the right walker (on the 3) settles column 6 with its lantern 3 → 2 blocks, but the
//    left side only holds 2, so the top block has nothing to hold it → the real answer is 1
import { E, ramp, win, lerp, clamp, camRig, studio, eyebrow, tag, hud, pin, text, water, walker } from "./lib.js";
import { skyline } from "./sky.js";
import { cinematic, backdrop, cloud, splashes, sunDisc, water2 } from "./cine.js";
import D from "./data.js";

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }));
  const P = W.P, cue = info.cues, DUR = info.dur;
  const brow = eyebrow(W, info.index, info.title, "Trapping rain water");
  const sky = skyline(W, D.H), U = sky.U;
  const bad = [water(W, { color: P.error }), water(W, { color: P.error }), water(W, { color: P.error })];
  const good = [water(W), water(W), water(W)];
  const spill = water(W, { color: P.error });
  const heads = [1, 2, 3].map((k) => tag(W, "", { size: 40 }));
  const verdict = [0, 1, 2].map(() => tag(W, "", { font: "mono", size: 44, weight: 700 }));
  const wR = walker(W, P.indigo, { name: "Arjun" }), wL = walker(W, P.teal, { name: "Tara" });
  const bd = backdrop(W);

  const cam = camRig([
    { t: 0, pos: [0, 4.0, 13], look: [0, 1.3, 0] },
    { t: (cue.first ?? 2) - 0.3, pos: [-0.2, 3.2, 9.5], look: [0, 1.2, 0], d: 2.4 },
    { t: (cue.third ?? 14) - 0.3, pos: [0.8, 3.4, 9.8], look: [0.6, 1.4, 0], d: 2.4 },
  ]);
  const head = (n, s, k) => `<div style="background:${P.raised};border:2px solid ${P.rule};border-radius:14px;padding:12px 28px"><span style="font-family:'JetBrains Mono',monospace;font-size:44px;font-weight:700;color:${P.error};margin-right:14px">${n}</span><span style="font-size:46px;font-weight:600;color:${P.ink}">${s}</span></div>`;

  function frame_(t) {
    const c = cam(t); W.look(c.pos, c.look, t);
    brow(t, DUR);
    W.mood({ storm: 0.3, aperture: 0.0016, bloom: 0.5 }); bd.set(t, { dark: 0.3, glow: 0.4 });
    const c1 = cue.first ?? 1e9, c2 = cue.second ?? 1e9, c3 = cue.third ?? 1e9;
    const fix1 = (cue.everyTime ?? c1 + 3) + 1.2, fix2 = (cue.stone ?? c2 + 3) + 1.0, fix3 = (cue.wrong ?? c3 + 4) + 0.6;
    const in1 = win(t, c1, c2 - 0.2, 0.4), in2 = win(t, c2, c3 - 0.2, 0.4), in3 = win(t, c3, 1e9, 0.4);
    // base water stays except in the column under study
    const base = D.water.map((w, i) => (in1 > 0.01 && i === 5) || (in2 > 0.01 && i === 4) || (in3 > 0.01 && i === 6) ? 0 : w);
    sky.set(t, { rise: 1, water: base, idxOp: 0.7, dim: D.H.map((_, i) => 0.6 * Math.max(in1 * (i === 5 || i === 3 || i === 7 ? 0 : 1), in2 * (i === 4 || i === 3 || i === 7 ? 0 : 1), in3 * (i === 6 || i === 3 || i === 7 ? 0 : 1))) });

    // 1: max → overflow
    const r1 = ramp(t, c1 + 0.5, 1.2) * (1 - ramp(t, fix1, 0.5)), g1 = ramp(t, fix1, 0.8);
    bad[0].set({ x: sky.X(5), y: 0, h: 3 * U * r1, w: 1, d: 1.18, fade: in1 });
    spill.set({ x: sky.X(3) - 0.05, y: 2 * U, h: U * ramp(t, (cue.spills ?? c1 + 2) - 0.2, 0.5) * (1 - ramp(t, fix1, 0.5)), w: 1.0, d: 1.18, fade: in1 * 0.8 });
    good[0].set({ x: sky.X(5), y: 0, h: 2 * U * g1, w: 1, d: 1.18, fade: in1 });
    text(heads[0], head(1, "max instead of min"));
    hud(heads[0], 960, 160, in1, { ax: -50, ay: 0 });
    text(verdict[0], t < fix1 ? `<span style="color:${P.error}">max(2, 3) = 3 ✕ spills</span>` : `<span style="color:${P.foundInk}">min(2, 3) = 2 ✓</span>`);
    hud(verdict[0], 960, 265, win(t, c1 + 1.2, c2 - 0.2, 0.3), { ax: -50, ay: 0 });

    // 2: counting stone as water
    const r2 = ramp(t, c2 + 0.6, 1.0) * (1 - ramp(t, fix2, 0.5)), g2 = ramp(t, fix2, 0.8);
    bad[1].set({ x: sky.X(4), y: 0, h: 2 * U * r2, w: 1.06, d: 1.36, fade: in2, op: 0.55 });
    good[1].set({ x: sky.X(4), y: U, h: U * g2, w: 1, d: 1.18, fade: in2 });
    text(heads[1], head(2, "forgetting the pillar's own height"));
    hud(heads[1], 960, 160, in2, { ax: -50, ay: 0 });
    text(verdict[1], t < fix2 ? `<span style="color:${P.error}">min(2, 3) = 2 ✕ counts stone</span>` : `<span style="color:${P.foundInk}">2 − 1 = 1 ✓</span>`);
    hud(verdict[1], 960, 265, win(t, c2 + 1.2, c3 - 0.2, 0.3), { ax: -50, ay: 0 });

    // 3: the taller side moves: the right walker on the 3 (index 7) jumps to 6 and fills to its lantern, 3
    const jump = ramp(t, c3 + 0.8, 0.6);
    const g3 = ramp(t, fix3, 0.8);
    wR.set({ x: lerp(sky.X(7), sky.X(6), jump), y: lerp(3 * U, U, jump) + Math.sin(Math.PI * jump) * 0.5, z: 0.15, face: -1, fade: in3 * (1 - g3), value: 3, glow: 1, refDist: 11 });
    wL.set({ x: sky.X(3), y: 2 * U, z: 0.15, fade: in3, value: 2, glow: g3, refDist: 11 });
    const r3 = ramp(t, c3 + 1.4, 1.0) * (1 - ramp(t, fix3, 0.5));
    good[2].set({ x: sky.X(6), y: U, h: U * Math.max(r3, g3), w: 1, d: 1.18, fade: in3 });
    bad[2].set({ x: sky.X(6), y: 2 * U + 0.06, h: U * r3, w: 1, d: 1.18, fade: in3 });
    text(heads[2], head(3, "moving the walker on the taller pillar"));
    hud(heads[2], 960, 160, in3, { ax: -50, ay: 0 });
    text(verdict[2], t < fix3 ? `<span style="color:${P.error}">nothing holds this ✕</span>` : `<span style="color:${P.foundInk}">left side decides: 2 − 1 = 1 ✓</span>`);
    hud(verdict[2], 960, 265, win(t, c3 + 2.2, 1e9, 0.3), { ax: -50, ay: 0 });
  }
  return { W, frame: frame_ };
}
