// s02 "The train window": the mental model (lesson.json mentalModel: a train window over a passing landscape),
// then the picture (lesson.json shape: the window over 1 5 1 in 2 1 5 1 3 2, add at right, drop at left).
import { THREE, E, ramp, bump, win, lerp, clamp, rng, camRig, studio, eyebrow, tag, hud, pin, text, tile, frame, pointer, note, tree, card } from "./lib.js";

const NUMS = [2, 1, 5, 1, 3, 2], X = (i) => (i - 2.5) * 1.28;

export default function create({ canvas, overlay, theme, info }) {
  const W = studio({ canvas, overlay, theme }, { fogNear: 16, fogFar: 40 });
  const P = W.P, cue = info.cues, D = info.dur;
  const brow = eyebrow(W, info.index, info.title);

  // ---- the train window: an upright frame, a sill, and a landscape rolling right → left behind it
  const pane = frame(W, { r: 0.14 });
  const sill = card(W, {});
  const R = rng(11), TREES = [];
  for (let i = 0; i < 26; i++) TREES.push({ x0: -12 + i * 1.9 + R() * 0.6, z: -2.2 - R() * 3.2, s: 0.75 + R() * 0.55, col: R() < 0.5 ? P.teal : P.found });
  const trees = TREES.map((T) => tree(W, { s: T.s, color: T.col }));
  const V = 1.05;                        // landscape speed (units/s) once the train rolls
  const WX0 = -3.2, WX1 = 3.2;           // window edges
  const plus = tag(W, "+ new", { font: "hand", size: 64, color: P.foundInk }), minus = tag(W, "− old", { font: "hand", size: 64, color: P.error });
  const middle = note(W, "the middle: never looked at again", { size: 54, color: P.ink2 });
  const rule = tag(W, `<span style="color:${P.found}">+</span> what entered &nbsp; <span style="color:${P.error}">−</span> what left`, { font: "mono", size: 56, weight: 600, color: P.ink });

  // ---- the picture
  const tiles = NUMS.map((n) => tile(W, String(n)));
  const idx = NUMS.map((_, i) => tag(W, String(i), { font: "mono", size: 30, color: P.ink3 }));
  const lay = frame(W);
  const left = pointer(W, "left", P.teal, { flat: true }), right = pointer(W, "right", P.indigo);
  const fwdL = tag(W, "→", { font: "mono", size: 64, weight: 700, color: P.teal }), fwdR = tag(W, "→", { font: "mono", size: 64, weight: 700, color: P.indigo });
  const fwd = note(W, "both only move forward", { size: 56, color: P.ink2 });
  const winNote = note(W, "the window", { size: 60, color: P.coralInk });

  const PIC = 40; // the picture sits further along the floor
  const cam = camRig([
    { t: 0, pos: [0, 2.6, 11.5], look: [0, 2.1, -2] },
    { t: cue.slice - 0.5, pos: [0.6, 2.9, 10.2], look: [0, 2, -2], d: 4 },
    { t: cue.never - 0.5, pos: [0, 3.4, 12.6], look: [0, 1.9, -2], d: 3 },
    { t: cue.array - 0.6, pos: [PIC - 1.5, 4.6, 12.2], look: [PIC, 1.3, 0], d: 2.6 },
    { t: cue.ptrs - 0.5, pos: [PIC + 1.2, 4.8, 12.8], look: [PIC + 0.2, 1.2, 0], d: 3.5 },
  ]);

  function frame_(t) {
    const c = cam(t); W.look(c.pos, c.look);
    brow(t, D);
    const trainK = win(t, 0, cue.array ?? 1e9, 0.6);
    const roll = Math.max(0, t - (cue.rolls ?? 1e9));      // the train starts rolling when the voice says so
    const shift = roll * V;

    pane.set({ x0: WX0, x1: WX1, y: 1.0, h: 2.8, z: 2.4, d: 0.2, glass: 0.025, fade: trainK * ramp(t, 0.2, 0.7) });
    sill.set({ x: 0, y: 0.95, z: 2.75, w: WX1 - WX0 + 0.6, h: 0.14, d: 0.7, fade: trainK * ramp(t, 0.2, 0.7) });

    let plusAt = null, minusAt = null;
    TREES.forEach((T, i) => {
      const x = T.x0 - shift, inView = x > WX0 - 0.3 && x < WX1 + 0.3;
      const k = ramp(t, 0.3 + (i % 9) * 0.05, 0.7, E.outBack);
      trees[i].set({ x, z: T.z, scale: k, fade: trainK * (inView ? 1 : 0.28) });
      // the tree crossing the front edge (right) and the one crossing the back edge (left)
      if (t > (cue.front ?? 1e9) && Math.abs(x - WX1) < 0.9) plusAt = [x, 2.1 * T.s + 0.35, T.z];
      if (t > (cue.front ?? 1e9) && Math.abs(x - WX0) < 0.9) minusAt = [x, 2.1 * T.s + 0.35, T.z];
    });
    pin(W, plus, plusAt ?? [WX1, 3, -3], plusAt ? trainK : 0, { refDist: 15 });
    pin(W, minus, minusAt ?? [WX0, 3, -3], minusAt ? trainK : 0, { refDist: 15 });
    pin(W, middle, [0, 0.45, 3.4], win(t, cue.never ?? 1e9, cue.recompute ?? 1e9, 0.4) * trainK, { refDist: 11 });
    hud(rule, 960, 975, win(t, cue.when ?? 1e9, cue.array ?? 1e9, 0.4), { ax: -50, ay: -50 });

    // ---- the picture: tiles rise, the frame lies over 1 5 1 (indices 1–3)
    const pk = (i) => ramp(t, (cue.array ?? 1e9) + 0.2 + i * 0.12, 0.7, E.outBack);
    const lk = ramp(t, cue.here ?? 1e9, 0.6);
    NUMS.forEach((n, i) => {
      const inW = i >= 1 && i <= 3;
      tiles[i].set({ x: PIC + X(i), y: lerp(-1.4, 0, pk(i)), fade: pk(i), tint: P.coral, tintK: inW ? 0.08 * lk : 0, edge: inW && lk > 0.5 ? P.coral : P.edge });
      pin(W, idx[i], [PIC + X(i), -0.02, 0.95], pk(i) * 0.9, { refDist: 12 });
    });
    lay.set({ x0: PIC + X(1) - 0.62, x1: PIC + X(3) + 0.62, h: 1.42, d: 1.05, fade: lk, y: lerp(1.6, 0, ramp(t, cue.here ?? 1e9, 0.8, E.out)) });
    pin(W, winNote, [PIC + X(2), 2.15, 0.4], win(t, (cue.here ?? 1e9) + 0.3, cue.ptrs ?? 1e9), { refDist: 12 });
    const rk = ramp(t, cue.rightP ?? 1e9, 0.5), lfk = ramp(t, cue.leftP ?? 1e9, 0.5);
    const glide = ramp(t, cue.fwd ?? 1e9, 1.6, E.inOutSine) * 0; // pointers stay; arrows show the direction
    right.set({ x: PIC + X(3) + glide, z: -1.25, h: 2.6, fade: rk });
    left.set({ x: PIC + X(1) + glide, z: 1.5, fade: lfk });
    const fk = ramp(t, cue.fwd ?? 1e9, 0.5), nudge = 0.25 * Math.sin(clamp((t - (cue.fwd ?? 1e9)) / 1.2) * Math.PI * 2);
    pin(W, fwdR, [PIC + X(3) + 0.75 + nudge, 3.45, -1.25], fk, { refDist: 12 });
    pin(W, fwdL, [PIC + X(1) + 0.75 + nudge, 0.1, 2.15], fk, { refDist: 12 });
    pin(W, fwd, [PIC + X(4.6), 0.05, 2.2], win(t, (cue.fwd ?? 1e9) + 0.4, 1e9), { refDist: 12 });
  }
  return { W, frame: frame_ };
}
