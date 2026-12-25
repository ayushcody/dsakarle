// s02 "What you need first": two tools (curriculum.json prereqs: arrays, two-pointers). Auntie's first 12 hours
// (code/examples.json hours) rise as a row of locker tiles with indexes from 0 (the arrays film's locker corridor);
// a ghost "… 23" ends the day. Two pointers walk towards each other (the two-pointers film's market stall), then reset
// and walk the same way, left to right. Each tool card drops into Tara's satchel.
import { E, ramp, win, lerp, clamp, camRig, studio, eyebrow, tag, hud, pin, text, tile, pointer, card, note, tara } from "./lib.js";
import { cinematic } from "./cine.js";
import { scenery, track, satchel, panel, tint as tnt } from "./rail.js";
import D from "./data.js";

const TOOLS = ["Array", "Two pointers"];

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }), { fogNear: 40, fogFar: 160 });
  const P = W.P, cue = info.cues, DUR = info.dur;
  const c = (k, d) => cue[k] ?? d;
  const brow = eyebrow(W, info.index, info.title);
  const NV = D.hours.slice(0, 12), GAP = 1.15, X = (i) => (i - 5.5) * GAP - 2.2;
  const scen = scenery(W, { n: 34, z0: -8, z1: -26, poles: 0, seed: 17 });
  const rails = track(W, { z: -4.4 });
  const tiles = NV.map((v) => tile(W, String(v), { w: 1.0, h: 1.5, d: 0.8, size: 64 }));
  const idx = NV.map((_, i) => tag(W, String(i), { font: "mono", size: 44, weight: 600, color: P.ink3 }));
  const more = note(W, "… to hour 23", { size: 60, color: P.ink2 });
  const L = pointer(W, "left", P.teal, { size: 50 }), R = pointer(W, "right", P.indigo, { size: 50 });
  const back = note(W, "never steps back", { size: 60, color: P.coralInk });
  const bag = satchel(W);
  const T = tara(W, { lantern: false });
  const cards = TOOLS.map(() => card(W, { edge: P.coral }));
  const cardL = TOOLS.map((s, i) => tag(W, `<span style="font-family:'JetBrains Mono',monospace;color:${P.coral};margin-right:14px">${i + 1}</span>${s}`, { size: 48, weight: 650, color: P.ink }));
  const head = tag(W, "", { size: 40 });
  const BX = 6.4, BZ = 3.6;

  const cam = camRig([
    { t: 0, pos: [0.4, 6.6, 21.5], look: [0.4, 1.3, 0] },
    { t: 0.3, pos: [0.6, 6.2, 20.5], look: [0.6, 1.3, 0], d: 5 },
    { t: c("two", 20) - 0.6, pos: [0.2, 6.0, 20.0], look: [0.2, 1.4, 0], d: 2.6 },
    { t: c("same", 28) - 0.6, pos: [-3.4, 4.8, 14.6], look: [-3.6, 1.2, 0], d: 2.6 },
    { t: c("never", 30) + 0.3, pos: [0.6, 6.0, 19.5], look: [0.8, 1.3, 0], d: 1.6 },
  ]);
  // pointer paths: towards each other (callback), then together, left to right
  const tw = c("towards", 22), sw = c("same", 28);
  const pos = (t) => {
    if (t < sw - 0.3) { const k = ramp(t, tw, 2.6, E.inOut); return [lerp(0, 4, k), lerp(11, 7, k)]; }
    const steps = Math.floor(clamp((t - sw - 0.4) / 0.9, 0, 4)), fr = ramp((t - sw - 0.4) % 0.9 + 0, 0, 0.45, E.outBack);
    const st = Math.min(4, steps) + (steps < 4 && t > sw + 0.4 ? fr : 0);
    return [st, 2 + st];
  };

  function frame_(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.25, aperture: 0.0004, bloom: 0.4 });
    scen.set(0, {}); rails.set({});
    const rise = (i) => ramp(t, c("array", 3) + 0.1 * i, 0.7, E.outBack);
    NV.forEach((_, i) => {
      const [li, ri] = t >= sw - 0.3 ? pos(t) : [-9, -9];
      const inW = t >= sw - 0.3 && i >= Math.round(li) && i <= Math.round(ri);
      tiles[i].set({ x: X(i), y: lerp(-1.8, 0, rise(i)), fade: clamp(rise(i) * 1.4), ...tnt(W, inW ? P.coral : null, 0.25), refDist: 13 });
      pin(W, idx[i], [X(i), 0.02, 1.0], ramp(t, c("index", 6) + 0.12 * i, 0.4), { refDist: 13 });
    });
    pin(W, more, [X(11) + 0.9, 1.9, -0.2], win(t, c("day", 10), c("two", 20) - 0.2, 0.4), { ax: 0 });
    const pk = win(t, c("two", 20) + 0.4, DUR - 0.4, 0.4);
    const [li, ri] = pos(t);
    L.set({ x: X(li), z: -0.8, h: 2.7, fade: pk, refDist: 13 });
    R.set({ x: X(ri), z: -0.8, h: 2.7, fade: pk, refDist: 13 });
    pin(W, back, [X(0) - 0.6, 3.6, 0], win(t, c("never", 1e9), DUR - 0.4, 0.4), { ax: -50 });
    text(head, panel(P, `<span style="font-size:48px;font-weight:650;color:${P.ink}">${t < c("two", 20) ? "Tool 1 · an array: boxes side by side" : t < sw - 0.3 ? "Tool 2 · two pointers on one array" : "Today: both walk <span style='color:" + P.coralInk + "'>the same way</span>"}</span>`));
    hud(head, 960, 140, win(t, c("array", 3) - 0.2, DUR - 0.5, 0.4), { ax: -50, ay: 0 });
    // Tara and her satchel; the two tool cards drop in
    T.set({ x: BX - 1.5, z: BZ, scale: 1.8, fade: ramp(t, 0.2, 0.6) * (1 - ramp(t, sw - 0.8, 0.5) * (1 - ramp(t, c("never", 30) + 0.4, 0.5))), refDist: 13 });
    bag.set({ x: BX, z: BZ, s: 1.1, open: ramp(t, c("array", 3), 0.6) * (1 - ramp(t, DUR - 1.4, 0.6)), ry: -0.25, fade: ramp(t, 0.2, 0.6) * (1 - ramp(t, sw - 0.8, 0.5) * (1 - ramp(t, c("never", 30) + 0.2, 0.5))) });
    const m = bag.mouth();
    const drops = [c("day", 10) + 1.4, c("never", 30) + 1.6];
    TOOLS.forEach((_, i) => {
      const show = ramp(t, i === 0 ? c("array", 3) : c("two", 20), 0.6, E.outBack), drop = ramp(t, drops[i], 1.0, E.in);
      const x = lerp(BX + 0.2, m[0], drop), y = lerp(4.4 - i * 0.0, m[1] + 0.1, drop), z = lerp(BZ + 0.6, m[2], drop);
      cards[i].set({ x, y, z, w: 2.9, h: 0.9, d: 0.08, rx: lerp(-0.25, -1.2, drop), fade: show * (1 - ramp(t, drops[i] + 0.8, 0.25)) });
      pin(W, cardL[i], [x, y, z + 0.1], show * (1 - ramp(t, drops[i] + 0.4, 0.3)), { refDist: 13 });
    });
  }
  return { W, frame: frame_ };
}
