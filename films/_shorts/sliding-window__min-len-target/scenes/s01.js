// s01 (frame 0), the problem in the world: inside the lesson film's cut-away carriage; the trace's cells ride on numbered
// trees that glide past the coral-rimmed window, one tree at a time. Tara asks (s01b). Shared by the three Sliding Window shorts.
import { tag, hud, text, camRig } from "./lib.js";
import { setup, cabin, shiftOf, stepK, CAMZ, N } from "./sw.js";
import { line1, mono, speakHop, ramp, win, E, lerp, clamp } from "./cards.js";
import D from "./data.js";

// the question, in the track's own terms (k, target or letters from the preset)
const ASK = (P) => (D.k ? `the biggest sum of ${mono(String(D.k), P.coralInk)} in a row?` : D.target ? `the shortest stretch with sum ${mono(`≥ ${D.target}`, P.coralInk)}?` : `the longest stretch with ${mono("no repeats", P.coralInk)}?`);
export default function create(ctx) {
  const { W, P, DUR, brow, c } = setup(ctx);
  const cb = cabin(W);
  const ask = tag(W, "", { size: 40 });
  const t1 = c("tara", 8);
  const cam = camRig([
    { t: 0, pos: [-3.6, 3.0, 7.6], look: [-0.6, 2.0, -1.6] },
    { t: 0.2, pos: [-2.0, 2.8, 6.8], look: [-0.3, 2.1, -1.6], d: Math.max(2.5, c("which", 5) - 0.8) },
    { t: c("which", 5) - 0.4, pos: [0, 2.45, CAMZ + 0.4], look: [0, 2.3, -3], d: 2.6 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.5, aperture: 0.0004, bloom: 0.4 });
    const k = stepK(t, -1, N - 3, 1.9, c("three", 1) - 1.6);
    cb.set(t, { shift: shiftOf(k), rimOp: ramp(t, c("three", 1) - 0.2, 0.6), labels: ramp(t, c("number", 3) - 0.2, 0.5), taraHop: speakHop(t, t1, 0.12) });
    text(ask, line1(P, ASK(P), { size: 52, edge: P.coral }));
    hud(ask, 960, 110, win(t, c("which", 5), 1e9, 0.35), { ax: -50 });
  }
  return { W, frame };
}
