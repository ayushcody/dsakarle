// s02 "What you need first": the locker corridor from the Arrays film. 8 same-width lockers bolted side by side
// (indexes 0-7); a coral tape runs 3 widths from the door to locker 3; the corridor is fixed: a ghost 9th locker
// bumps into the wall of the next classroom (error red). The tool card "Array: fixed size, side by side" drops into
// Tara's satchel (bottom left), where it stays for the recap.
import { E, ramp, win, lerp, clamp, camRig, studio, eyebrow, tag, hud, pin, text, pill, tile, bar, beam, tara as mkTara } from "./lib.js";
import { cinematic, backdrop } from "./cine.js";
import { lift } from "./flats.js";
import { toolCard } from "./hudbits.js";

const N = 8, LW = 1.0, LX = (i) => -4.2 + i * LW; // locker centres

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }));
  const P = W.P, cue = info.cues, DUR = info.dur, c = (k, d = 1e9) => cue[k] ?? d;
  const brow = eyebrow(W, info.index, info.title, "Dynamic arrays");
  const bd = backdrop(W, { seed: 32 });
  const lockers = [...Array(N)].map((_, i) => tile(W, String(i), { w: LW * 0.96, h: 2.1, d: 0.7, size: 60, weight: 700 }));
  const back = bar(W, { w: N * LW + 0.6, d: 0.2 });
  const wallR = bar(W, { w: 0.5, d: 1.6 });
  const wallL = pill(W, "next classroom", { size: 46, color: P.error });
  const ghost = tile(W, "8?", { w: LW * 0.96, h: 2.1, d: 0.7, size: 60, weight: 700, color: P.error });
  const tape = beam(W, P.coral, { r: 0.045 });
  const tapeL = pill(W, "3 widths", { size: 50, color: P.coralInk, font: "mono" });
  const fixedL = pill(W, "8 lockers, fixed", { size: 48, color: P.ink });
  const doorM = bar(W, { w: 0.9, d: 0.2 });
  const T = mkTara(W);
  const card = toolCard(W, theme);

  const cam = camRig([
    { t: 0, pos: [-4.0, 2.8, 10.5], look: [-1.6, 1.1, 0] },
    { t: 0.1, pos: [-3.4, 2.9, 10.8], look: [-1.2, 1.1, 0], d: c("jump", 6) },
    { t: c("jump", 6) - 0.3, pos: [-3.4, 2.0, 6.4], look: [-3.0, 0.9, 0.6], d: 2 },
    { t: c("fixed", 14) - 0.4, pos: [0.6, 3.2, 10.5], look: [0.2, 1.2, 0], d: 2.4 },
    { t: c("bolt", 20) - 0.5, pos: [3.2, 2.6, 7.4], look: [3.4, 1.2, 0], d: 2.2 },
    { t: c("tool", 26) - 0.4, pos: [-1.0, 3.2, 10.8], look: [-0.8, 1.1, 0], d: 2.4 },
  ]);

  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.25, aperture: 0.0006, bloom: 0.45 }); lift(W); bd.set(t, { cloudFade: 0.7 });
    back.set({ x: (LX(0) + LX(N - 1)) / 2, z: -0.55, h: 2.6, color: theme === "dark" ? "#3E3833" : "#E2D6C2" });
    doorM.set({ x: LX(0) - 1.05, z: 0, h: 2.3, color: theme === "dark" ? "#2A2420" : "#8C6A56" });
    // the lockers bolt in one after another at the start (something moves at once), then fill up
    const full = ramp(t, c("full", 1e9), 1.2);
    lockers.forEach((L, i) => {
      const k = ramp(t, 0.1 + i * 0.12, 0.5, E.outBack);
      const is3 = t >= c("jump", 1e9) && t < c("fixed", 1e9) + 0.5 && i === 3;
      const filled = clamp(full * N - i);
      L.set({ x: LX(i), z: 0, fade: clamp(k), lift: (1 - k) * 1.2, tint: is3 ? P.coral : filled > 0.5 ? P.amber : (theme === "dark" ? "#5B6B7A" : "#9FB0C0"), tintK: is3 ? 0.6 : filled > 0.5 ? 0.6 : 0.9, refDist: 9 });
    });
    // the tape measure: from the door, three widths, to locker 3
    const tk = ramp(t, c("walk", 1e9), 1.2, E.inOut);
    tape.set({ x0: LX(0) - LW / 2, x1: LX(0) - LW / 2 + 3 * LW * tk, y: 0.06, z: 0.75, fade: win(t, c("walk", 1e9), c("fixed", 1e9), 0.3) });
    pin(W, tapeL, [LX(1), 0.1, 1.35], win(t, c("walk", 1e9) + 0.8, c("fixed", 1e9), 0.3), { refDist: 9 });
    pin(W, fixedL, [(LX(0) + LX(N - 1)) / 2, 2.75, 0], win(t, c("fixed", 1e9), c("bolt", 1e9) - 0.6, 0.4), { refDist: 11 });
    // the wall beyond belongs to the next classroom; a ninth locker can't fit
    const wk = ramp(t, c("fixed", 1e9) - 0.2, 0.6);
    wallR.set({ x: LX(N - 1) + LW / 2 + 0.3, z: 0, h: 2.6, fade: wk, color: theme === "dark" ? "#6B3A2E" : "#A9553A" });
    pin(W, wallL, [LX(N - 1) + LW / 2 + 0.3, 3.0, 0.3], win(t, c("wall", 1e9) - 0.3, c("tool", 1e9), 0.4), { refDist: 9 });
    const gk = ramp(t, c("bolt", 1e9), 0.7, E.out), bump = Math.sin(Math.PI * clamp((t - c("bolt", 1e9) - 0.7) / 0.35)) * 0.12;
    ghost.set({ x: LX(N - 1) + LW / 2 + 0.3, z: lerp(2.6, 1.15, gk) + bump, fade: 0.55 * win(t, c("bolt", 1e9), c("tool", 1e9), 0.4), tint: P.error, tintK: 0.5, refDist: 9 });
    T.set({ x: LX(0) - 1.6, z: 1.3, face: 1, fade: 1, glow: 0.5, refDist: 9, nameOp: 1 });
    card(t, c("tool", 1e9));
  }
  return { W, frame };
}
