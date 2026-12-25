// s01 "Take it or leave it" (frame 0): the fort store room: the empty shelf behind, three crates on the floor with
// their weight and value (the trace's row labels), Tara with her satchel ("satchel holds weight 5", W from the trace),
// Arjun beside the crates. On Arjun's line the heaviest crate (heaviest-first, run for real in make_data.py) lifts
// off the floor, chosen, and the card reads "heaviest first: value 5".
import { camRig, tag, hud, text } from "./lib.js";
import { setup, fort, cast, lantern, satchel, mono } from "./fort.js";
import { shelf, crates, E, ramp, win, lerp } from "./run.js";
import { line1 } from "./hudkit.js";
import D from "./data.js";

export const CR = [[5.4, 2.0], [6.5, 2.1], [7.8, 2.0]], TARA = [4.2, 2.4], ARJ = [9.1, 2.3], TARA5 = [4.95, 1.7], ARJ5 = [8.5, 2.3];
export default function create(ctx) {
  const { W, P, c, brow, back, DUR, mood } = setup(ctx, { backZ: -18 });
  const F = fort(W);
  const S = shelf(W), K = crates(W), bag = satchel(W);
  const { ta, ar } = cast(W); lantern(ta, false); lantern(ar, false);
  const card = tag(W, "", { size: 44 }), gcard = tag(W, "", { size: 44 });
  const T = { items: c("items", 3), arj: c("arj", 9), heavy: c("heavy", 9.3) };
  const cam = camRig([
    { t: 0, pos: [6.6, 3.3, 11.2], look: [6.4, 1.2, 1.6] },
    { t: 0.1, pos: [6.8, 2.9, 9.8], look: [6.6, 1.1, 1.8], d: T.arj },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    mood({ sun: 0.45, dusk: 0.2, aperture: 0.0007, bloom: 0.4 });
    back.set(t, { glow: 0, cloudFade: 0.8 });
    F.set(t, { stairs: false, towerFade: 0, torches: 0.35 });
    S.set(t, 0, 0, { idxOp: 0 });
    const g = D.greedy[0], up = ramp(t, T.heavy, 1.0, E.inOut);
    D.wt.forEach((_, k) => {
      const [x, z] = CR[k];
      if (k === g) K.set(k, { x: x - 0.15 * up, y: 0.75 * up + 0.08 * Math.sin(t * 3) * up, z, labelOp: win(t, T.items + 0.4 * k, 1e9, 0.3) });
      else K.set(k, { x, z, labelOp: win(t, T.items + 0.4 * k, 1e9, 0.3) });
    });
    ta.set({ x: TARA[0], y: 0, z: TARA[1], scale: 1.5, face: 1, refDist: 10, nameOp: 1 });
    bag.set({ x: TARA[0] + 0.32, y: 0.45, z: TARA[1] + 0.2, scale: 1.4, open: up });
    const hop = t > T.arj && t < T.arj + 0.6 ? Math.sin(Math.PI * (t - T.arj) / 0.6) * 0.25 : 0;
    ar.set({ x: ARJ[0], y: hop, z: ARJ[1], scale: 1.5, face: -1, refDist: 10, nameOp: 1 });
    text(card, line1(P, `satchel holds weight ${mono(D.W, P.coralInk, 72)}`, { size: 52 }));
    hud(card, 960, 110, win(t, 0.2, T.heavy + 1.0, 0.35), { ax: -50 });
    text(gcard, line1(P, `heaviest first: value ${mono(D.greedyValue, P.coralInk, 72)}`, { size: 52 }));
    hud(gcard, 960, 110, win(t, T.heavy + 1.1, 1e9, 0.35), { ax: -50 });
  }
  return { W, frame };
}
