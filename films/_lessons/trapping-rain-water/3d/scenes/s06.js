// s06 "One column": column 5 (height 0). Lantern beams find the tallest on each side: 2 (index 3) and 3 (index 7).
// The shorter wins → level 2; minus its height 0 → 2 blocks. Then every column fills: 0 0 1 0 1 2 1 0 0 1 0 0 = 6.
import { E, ramp, win, lerp, clamp, camRig, studio, eyebrow, tag, hud, pin, text, beam, line, plate, walker } from "./lib.js";
import { skyline } from "./sky.js";
import { cinematic, backdrop, cloud, splashes, sunDisc, water2 } from "./cine.js";
import D from "./data.js";

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }));
  const P = W.P, cue = info.cues, DUR = info.dur;
  const brow = eyebrow(W, info.index, info.title, "Trapping rain water");
  const sky = skyline(W, D.H);
  const C = 5, LI = 3, RI = 7, U = sky.U;           // column 5; tallest left at index 3 (2), right at index 7 (3)
  const bL = beam(W, P.teal), bR = beam(W, P.indigo);
  const tL = tag(W, "tallest on the left: 2", { size: 38, weight: 700, color: P.teal, style: `background:${theme === "dark" ? "rgba(18,17,16,.75)" : "rgba(250,250,249,.88)"};padding:4px 14px;border-radius:10px` }), tR = tag(W, "tallest on the right: 3", { size: 38, weight: 700, color: P.indigo, style: `background:${theme === "dark" ? "rgba(18,17,16,.75)" : "rgba(250,250,249,.88)"};padding:4px 14px;border-radius:10px` });
  const lvl = line(W, [[0, 0, 0.7], [1, 0, 0.7]], { color: P.coral, r: 0.035 });
  const lvlT = tag(W, "level = min(2, 3) = 2", { font: "mono", size: 40, weight: 700, color: P.coralInk });
  const formula = tag(W, "", { size: 40 });
  const total = plate(W, "total water", { valueSize: 80 });
  const bd = backdrop(W);
  const tara = walker(W, P.teal, { name: "Tara" });
  const spl = splashes(W, 24, 31);
  const here = tag(W, "▼", { size: 50, color: P.coral });

  const cam = camRig([
    { t: 0, pos: [0, 4.2, 13.5], look: [0, 1.2, 0] },
    { t: (cue.one ?? 6) - 0.5, pos: [sky.X(C), 3.0, 10.5], look: [sky.X(C), 1.1, 0], d: 2.6 },
    { t: (cue.every ?? 40) - 0.6, pos: [0.8, 5.0, 14.5], look: [0.4, 1.4, 0], d: 2.6 },
  ]);

  const focusAp = (t) => (t > (cue.one ?? 1e9) && t < (cue.every ?? 1e9) ? 0.0022 : 0.0008);
  function frame_(t) {
    const c = cam(t); W.look(c.pos, c.look, t);
    brow(t, DUR);
    W.mood({ storm: 0.2, aperture: focusAp(t), bloom: 0.55 }); bd.set(t, { dark: 0.2, glow: 0.3 });
    tara.set({ x: sky.X(C), z: 1.7, fade: win(t, (cue.one ?? 1e9) - 0.4, cue.every ?? 1e9, 0.5), glow: 1, value: undefined, refDist: 10 });
    const focus = win(t, cue.one ?? 1e9, cue.every ?? 1e9, 0.6);
    const lk = ramp(t, cue.lookL ?? 1e9, 1.0, E.out), rk = ramp(t, cue.lookR ?? 1e9, 1.0, E.out);
    const dim = D.H.map((_, i) => (i === C ? 0 : i === LI ? 1 - lk : i === RI ? 1 - rk : 1) * focus);
    const color = D.H.map((_, i) => (i === LI && lk > 0.9 && focus > 0.1 ? P.teal : i === RI && rk > 0.9 && focus > 0.1 ? P.indigo : undefined));
    // water: column 5 fills to 2 at "Two minus zero", then every column to its real level
    const w5 = 2 * ramp(t, cue.minus ?? 1e9, 1.2, E.inOutSine);
    const all = D.water.map((w, i) => (i === C ? Math.max(w5, w * ramp(t, cue.every ?? 1e9, 1)) : w * ramp(t, (cue.every ?? 1e9) + 0.2 * i, 1.0, E.inOutSine)));
    const wlOp = D.water.map((_, i) => (i === C ? ramp(t, cue.minus ?? 1e9, 0.6) : ramp(t, (cue.every ?? 1e9) + 0.2 * i + 0.6, 0.4)));
    sky.set(t, { rise: 1, water: all, dim, color, idxOp: focus, wlOp });
    spl.set(t, { fade: win(t, cue.minus ?? 1e9, (cue.minus ?? 1e9) + 1.6, 0.3), x0: sky.X(C) - 0.4, x1: sky.X(C) + 0.4, z0: -0.4, z1: 0.4, surf: () => w5 * U });
    // beams sweep out from column 5 at lantern height and land on the tallest pillar on each side
    const y0 = 0.42;
    bL.set({ x0: sky.X(C), x1: lerp(sky.X(C), sky.X(LI) + 0.5, lk), y: y0, z: 0.8, fade: win(t, cue.lookL ?? 1e9, cue.every ?? 1e9, 0.3) });
    bR.set({ x0: sky.X(C), x1: lerp(sky.X(C), sky.X(RI) - 0.5, rk), y: y0, z: 0.8, fade: win(t, cue.lookR ?? 1e9, cue.every ?? 1e9, 0.3) });
    pin(W, tL, [sky.X(LI), 2 * U + 0.55, 0], win(t, (cue.lookL ?? 1e9) + 0.8, cue.minus ?? 1e9, 0.3), { refDist: 10 });
    pin(W, tR, [sky.X(RI), 3 * U + 0.55, 0], win(t, (cue.lookR ?? 1e9) + 0.8, cue.minus ?? 1e9, 0.3), { refDist: 10 });
    pin(W, here, [sky.X(C), 0.75, 0.9], win(t, (cue.one ?? 1e9) + 0.3, cue.lookL ?? 1e9, 0.3), { refDist: 10 });
    // the ghost tank level between the two walls
    const lv = ramp(t, cue.level ?? 1e9, 0.7);
    lvl.mesh.position.set(sky.X(LI) + 0.5, 2 * U, 0); lvl.mesh.scale.set(sky.X(RI) - sky.X(LI) - 1, 1, 1);
    lvl.draw(lv, win(t, cue.level ?? 1e9, cue.every ?? 1e9, 0.4));
    hud(lvlT, 960, 900, win(t, (cue.level ?? 1e9) + 0.3, cue.formula ?? 1e9, 0.4), { ax: -50, ay: 0, scale: 1.3 });
    // the formula assembles as it's said
    const part = (k, s) => `<span style="opacity:${(0.18 + 0.82 * ramp(t, k ?? 1e9, 0.4)).toFixed(2)}">${s}</span>`;
    text(formula, `<div style="background:${P.raised};border:2px solid ${P.rule};border-radius:16px;padding:16px 32px;font-family:'JetBrains Mono',monospace;font-size:50px;font-weight:700;color:${P.ink}">water[i] = ${part(cue.shorterOf, `<span style="color:${P.coralInk}">min</span>(`)}${part(cue.shorterOf, `<span style="color:${P.teal}">maxLeft</span>`)}${part(cue.tallestRight, `, <span style="color:${P.indigo}">maxRight</span>)`)} ${part(cue.minusH, `− height[i]`)}</div>`);
    hud(formula, 960, 905, win(t, cue.formula ?? 1e9, 1e9, 0.4), { ax: -50, ay: 0 });
    // total
    const sum = all.reduce((a, b) => a + b, 0), done = t >= (cue.six ?? 1e9);
    total.set({ x: 4.6, y: 3.6, z: -1.5, value: done ? 6 : Math.floor(sum + 1e-6), valueColor: done ? P.foundInk : P.waterInk, accent: done ? P.found : undefined, fade: ramp(t, cue.every ?? 1e9, 0.5), refDist: 14, pop: 1 + 0.25 * Math.sin(Math.PI * clamp((t - (cue.six ?? 1e9)) / 0.5)) });
  }
  return { W, frame: frame_ };
}
