// s02 "What you need first" (curriculum prereqs: arrays; plus the running total, a callback to Trapping Rain Water's
// "tallest so far" lantern). The first six day slabs line up as an array with indexes 0..5 ("day 1 = index 0"); the
// Array card drops into Tara's satchel. Then a short rain shower (the rain village) while Tara walks the row with her
// lantern; its plate shows the running total 6, 13, 18, 26, 35, 41 (code/examples.json run6). The Running total card
// drops into the satchel.
import { E, ramp, win, lerp, clamp, camRig, studio, eyebrow, tag, hud, pin, text, pill, tara, rain } from "./lib.js";
import { cinematic, backdrop } from "./cine.js";
import { road, paperTile, satchel, toolCard } from "./world.js";
import D from "./data.js";

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }));
  const P = W.P, cue = info.cues, DUR = info.dur, c = (k, d) => cue[k] ?? d;
  const brow = eyebrow(W, info.index, info.title, "Prefix sum");
  const bd = backdrop(W, { z: -9 });
  const rd = road(W);
  const NS = 6, PITCH = 1.25, sx = (i) => (i - (NS - 1) / 2) * PITCH, SZ = 0.9;
  const slabs = D.days.slice(0, NS).map((v) => paperTile(W, String(v), { w: 1.08, h: 0.55, d: 0.9, size: 72 }));
  const idx = [...Array(NS)].map((_, i) => tag(W, String(i), { font: "mono", size: 48, weight: 700, color: P.ink2 }));
  const dayP = pill(W, `day 1 <span style="color:${P.ink3}">→</span> <span style="font-family:'JetBrains Mono',monospace;color:${P.coralInk}">index 0</span>`, { size: 46, style: `border:2px solid ${P.coral}` });
  const ta = tara(W);
  const bag = satchel(W);
  const cArr = toolCard(W, "Array", "index from 0", P.teal), cRun = toolCard(W, "Running total", "6, 13, 18, …", P.amber);
  const rn = rain(W, { n: 360, seed: 5 });
  const runP = pill(W, "", { font: "mono", size: 72, weight: 700, color: P.ink, style: `border:3px solid ${P.amber};padding:2px 22px` });
  const T = { two: c("two", 1.5), array: c("array", 4), side: c("side", 7), index: c("index", 9), zero: c("zero", 10.5), day1: c("day1", 14),
    second: c("second", 19), rain: c("rain", 22), sum: c("sum", 26), walk: c("walk", 28), every: c("everything", 33) };
  const cam = camRig([
    { t: 0, pos: [-0.6, 3.6, 11.6], look: [-0.6, 0.7, 0.8] },
    { t: 0.1, pos: [-0.7, 3.4, 10.9], look: [-0.7, 0.7, 0.8], d: Math.max(2, T.second - 0.5) },
    { t: T.rain - 0.3, pos: [-1.0, 3.1, 11.4], look: [-1.0, 1.0, 1.0], d: 2 },
    { t: T.walk - 0.2, pos: [0.4, 3.1, 9.6], look: [0.4, 0.9, 0.9], d: 2.2 },
  ]);
  const stepT = (T.every - T.walk + 0.3) / NS;

  function frame_(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const wet = win(t, T.rain - 0.2, T.sum + 0.6, 0.8);
    W.mood({ sun: 0.45 * (1 - wet), storm: 0.55 * wet, aperture: 0.0018, bloom: 0.45 });
    bd.set(t, { dark: wet * 0.6, glow: wet * 0.6 });
    rd.set({});
    rn.set(t, { fade: wet, x0: -7, x1: 7, z0: -2, z1: 4, top: 8 });
    // the slabs line up as an array
    const walkK = clamp((t - T.walk) / stepT);
    const at = t >= T.walk ? Math.min(NS - 1, Math.floor((t - T.walk) / stepT)) : -1;
    slabs.forEach((s, i) => {
      const up = ramp(t, 0.15 + i * 0.08, 0.5, E.outBack);
      const hot = (i === 0 && win(t, T.day1, T.second, 0.3) > 0) || i === at;
      s.set({ x: sx(i), z: SZ, fade: Math.min(1, up * 2), scale: lerp(0.6, 1, clamp(up)), tint: i === at ? P.amber : P.coral, tintK: hot ? 0.35 : 0, edge: hot ? (i === at ? P.amber : P.coral) : P.edge, lift: i === at ? 0.1 * Math.sin(Math.PI * clamp(((t - T.walk) % stepT) / stepT)) : 0, refDist: 9.5 });
      pin(W, idx[i], [sx(i), 0.02, SZ + 0.78], ramp(t, T.index + i * 0.08, 0.3), { refDist: 9.5 });
    });
    pin(W, dayP, [sx(0), 1.55, SZ], win(t, T.day1, T.second - 0.2, 0.3), { refDist: 9.5, ax: -20 });
    // Tara: stands left of the row, then walks behind it with her lantern carrying the running total
    const tx = t < T.walk ? sx(0) - 1.2 : lerp(sx(0) - 1.2, sx(NS - 1) + 0.25, E.inOut(clamp((t - T.walk + 0.2) / (stepT * NS))));
    const xr = t < T.walk ? tx : sx(Math.max(0, at)) - 0.05;
    const x = t < T.walk ? tx : lerp(xr, xr, 0) ;
    const lantern = t >= T.rain - 0.3;
    ta.group.children[2].visible = ta.group.children[3].visible = ta.group.children[ta.group.children.length - 1].visible = lantern;
    const run = at >= 0 ? D.run6[at] : null;
    ta.set({ x: t < T.walk ? tx : x, z: t < T.walk ? 2.2 : -0.35, scale: 1.55, glow: lantern ? 0.6 + 0.4 * wet : 0, refDist: 8, nameOp: win(t, 0.3, T.walk), hop: t >= T.walk ? Math.abs(Math.sin((t - T.walk) * 7)) * 0.05 * (t < T.every ? 1 : 0) : 0 });
    pin(W, runP, [(t < T.walk ? tx : x) + 0.5, 2.25, t < T.walk ? 2.2 : -0.35], run === null ? 0 : win(t, T.walk, 1e9, 0.25), { refDist: 9.5 });
    text(runP, run === null ? "" : `<span style="font-size:30px;font-family:Inter;letter-spacing:.08em;color:${P.ink3}">TOTAL </span>${run}`);
    // satchel on Tara's hip
    const bx = (t < T.walk ? tx : x) - 0.32, bz = (t < T.walk ? 2.2 : -0.35) + 0.12;
    bag.set({ x: bx, y: 0.45, z: bz, scale: 1.4, open: Math.max(win(t, T.day1 + 1.2, T.day1 + 3.2, 0.3), win(t, T.every + 0.9, T.every + 2.9, 0.3)) });
    // tool cards: appear above the row, then drop into the satchel
    const card = (el, t0, t1) => {
      const k = ramp(t, t1, 1.0, E.inOut), bp = bag.pos();
      const p = [lerp(sx(NS - 2), bp[0], k), lerp(2.6, bp[1], k), lerp(SZ, bp[2], k)];
      pin(W, el, p, win(t, t0, t1 + 0.95, 0.3), { refDist: 11.5, scale: lerp(1, 0.2, k), minPx: 0 });
    };
    card(cArr, T.side, T.day1 + 1.4); card(cRun, T.walk + 0.6, T.every + 1.1);
  }
  return { W, frame: frame_ };
}
