// s04 "Tool 3: the shorter wall wins": a tank between walls 5 and 3 (code/examples.json bucket). Water pours in,
// rises to 3 and spills over the right wall: level = min(5, 3) = 3. Then it widens into Container With Most Water.
import { E, ramp, win, lerp, clamp, camRig, studio, eyebrow, tag, hud, pin, text, bar, line, note, rain } from "./lib.js";
import D from "./data.js";
import { cinematic, backdrop, cloud, splashes, sunDisc, water2 } from "./cine.js";

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }));
  const P = W.P, cue = info.cues, DUR = info.dur;
  const brow = eyebrow(W, info.index, info.title, "Trapping rain water");
  const U = 0.62, [HL, HR] = D.bucket;
  const wl = bar(W, { w: 0.6, d: 1.6 }), wr = bar(W, { w: 0.6, d: 1.6 });
  const pool = water2(W), pour = water2(W), sheet = water2(W), spill = water2(W);
  const bd = backdrop(W);
  const cl = cloud(W, 17, { n: 12 });
  const drops = rain(W, { n: 260, seed: 4 });
  const spl = splashes(W, 30, 9);
  const vL = tag(W, String(HL), { font: "mono", size: 52, weight: 700, color: P.ink2 }), vR = tag(W, String(HR), { font: "mono", size: 52, weight: 700, color: P.ink2 });
  const levelLine = line(W, [[-3, 0, 0.9], [3, 0, 0.9]], { color: P.coral, r: 0.03 });
  const formula = tag(W, "", { size: 40 });
  const wide = line(W, [[-4.5, 0.15, 1.3], [4.5, 0.15, 1.3]], { color: P.ink3, r: 0.025 });
  const wideL = tag(W, "width", { size: 34, color: P.ink3 });
  const cwm = tag(W, "Container With Most Water", { size: 46, weight: 600, color: P.ink });
  const pocket = tag(W, "", { size: 40 });

  const cam = camRig([
    { t: 0, pos: [-2.5, 3.4, 12.5], look: [0, 1.4, 0] },
    { t: 0.5, pos: [1.5, 3.6, 12.0], look: [0.4, 1.3, 0], d: 9 },
    { t: (cue.container ?? 30) - 0.4, pos: [0, 4.6, 14], look: [0, 1.4, 0], d: 2.6 },
  ]);

  function frame_(t) {
    const c = cam(t); W.look(c.pos, c.look, t);
    brow(t, DUR);
    const pourOn = win(t, (cue.pour ?? 1e9) - 0.4, cue.shorter ?? 1e9, 0.6);
    W.mood({ storm: 0.25 + 0.35 * pourOn, aperture: 0.0012 }); bd.set(t, { dark: 0.3 });
    cl.set({ x: -0.3 + Math.sin(t * 0.4) * 0.3, y: 5.6, z: -0.2, s: 0.75, dark: 0.2 + 0.6 * pourOn, fade: ramp(t, 0.3, 1.5) });
    const widen = ramp(t, cue.container ?? 1e9, 1.4);
    const xL = lerp(-1.9, -4.5, widen), xR = lerp(1.9, 4.5, widen);
    const k = ramp(t, 0.2, 0.8, E.outBack);
    const isR = t >= (cue.spills ?? 1e9);
    wl.set({ x: xL, h: HL * U * k, fade: k, color: P.stone, edge: P.stoneEdge });
    wr.set({ x: xR, h: HR * U * k, fade: k, color: ramp(t, cue.spills ?? 1e9, 0.3) > 0.5 ? P.coral : P.stone, edge: P.stoneEdge });
    pin(W, vL, [xL, HL * U + 0.45, 0], k, { refDist: 10 });
    pin(W, vR, [xR, HR * U + 0.45, 0], k, { refDist: 10 });
    // pour: level rises from "Pour water in" to "spills over"
    const p0 = cue.pour ?? 1e9, p1 = cue.spills ?? p0 + 4;
    const lvl = HR * U * ramp(t, p0 + 0.4, p1 - p0 - 0.2, E.inOutSine);
    const pourK = win(t, p0, (cue.tallWall ?? p1 + 3), 0.3);
    pool.set({ x: (xL + xR) / 2, y: 0, h: lvl, w: xR - xL - 0.6, d: 1.45, fade: 1, t, wave: 1 + 2 * pourOn });
    drops.set(t, { fade: pourOn, x0: -1.4, x1: 0.8, z0: -0.6, z1: 0.6, top: 5.2, speed: 9, surf: () => lvl });
    spl.set(t, { fade: pourOn, x0: -1.4, x1: 0.8, z0: -0.5, z1: 0.5, surf: () => lvl });
    pour.set({ x: -0.3, y: lvl, h: Math.max(0, 5.0 - lvl), w: 0.12, d: 0.12, fade: pourK * (1 - widen) * 0.6, op: 0.5, t });
    // the spill: a sheet over the right wall, then a spreading floor puddle
    const sp = ramp(t, cue.spills ?? 1e9, 0.5) * (1 - widen);
    sheet.set({ x: xR + 0.38, y: 0, h: HR * U, w: 0.08, d: 1.3, fade: sp * pourK, op: 0.55 });
    spill.set({ x: xR + 0.35 + 1.4 * ramp(t, cue.spills ?? 1e9, 3), y: 0, h: 0.03, w: 0.1 + 2.8 * ramp(t, cue.spills ?? 1e9, 3), d: 1.8, fade: sp, op: 0.35 });
    levelLine.mesh.position.set(0, lvl, 0); levelLine.mesh.scale.set((xR - xL + 0.7) / 6, 1, 1); levelLine.mesh.position.x = (xL + xR) / 2;
    levelLine.draw(1, ramp(t, cue.spills ?? 1e9, 0.4) * (1 - widen));
    text(formula, `<div style="background:${P.raised};border:2px solid ${P.rule};border-radius:16px;padding:18px 34px;font-family:'JetBrains Mono',monospace;font-size:58px;font-weight:700;color:${P.ink}">level = <span style="color:${P.coralInk}">min</span>(${HL}, ${HR}) = <span style="color:${P.waterInk}">${HR}</span>
      <div style="font-family:Inter;font-size:34px;font-weight:500;color:${P.ink2};margin-top:6px;opacity:${ramp(t, cue.notMax ?? 1e9, 0.4).toFixed(2)}"><s style="color:${P.error}">max(${HL}, ${HR}) = ${HL}</s>&nbsp; would spill</div></div>`);
    hud(formula, 1824, 150, win(t, cue.shorter ?? 1e9, cue.container ?? 1e9, 0.4), { ax: -100, ay: 0 });

    // Container With Most Water
    wide.draw(ramp(t, (cue.container ?? 1e9) + 0.8, 0.8), win(t, cue.container ?? 1e9, cue.pocket ?? 1e9));
    pin(W, wideL, [0, 0.15, 1.9], win(t, (cue.container ?? 1e9) + 1.2, cue.pocket ?? 1e9), { refDist: 13 });
    hud(cwm, 960, 170, win(t, cue.container ?? 1e9, cue.pocket ?? 1e9, 0.4), { ax: -50, ay: -50 });
    text(pocket, `<div style="text-align:center;background:${P.raised};border:2px solid ${P.coral};border-radius:16px;padding:18px 40px"><div style="font-size:26px;font-weight:600;letter-spacing:0.08em;text-transform:uppercase;color:${P.ink3}">tool 3</div><div style="font-size:60px;font-weight:700;color:${P.coralInk}">The shorter wall wins</div></div>`);
    hud(pocket, 960, 250, win(t, cue.pocket ?? 1e9, 1e9, 0.4), { ax: -50, ay: 0, scale: lerp(0.92, 1, ramp(t, cue.pocket ?? 1e9, 0.5, E.outBack)) });
  }
  return { W, frame: frame_ };
}
