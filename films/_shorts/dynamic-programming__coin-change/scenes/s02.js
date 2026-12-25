// s02 "A cell for every amount" (frames 0-1): the row of seven sandstone blocks fades up in front of the wall, one
// per amount 0..6, every plaque ∞ (frame 0); the Stage's rules land as named (init, base); on "dp of zero is zero" the
// first cell becomes 0, found-green (frame 1).
import { camRig, tag, hud, text } from "./lib.js";
import { setup, fort, cast, lantern } from "./fort.js";
import { row, ax, E, ramp, win } from "./run.js";
import { chip } from "./hudkit.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, c, brow, back, DUR, mood } = setup(ctx, { backZ: -18 });
  const F = fort(W);
  const R = row(W);
  const { ta, ar } = cast(W); ar.set({ fade: 0 }); lantern(ta, false);
  const chips = [tag(W, "", { size: 40 }), tag(W, "", { size: 40 })];
  const T = { table: c("table", 3), dp: c("dp", 4), base: c("f1", 9) };
  const cam = camRig([
    { t: 0, pos: [2.6, 2.8, 10.8], look: [2.8, 1.3, 0] },
    { t: 0.1, pos: [1.0, 3.0, 13.2], look: [1.0, 1.0, 0], d: T.table },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    mood({ sun: 0.5, dusk: 0.18, aperture: 0.0007, bloom: 0.4 });
    back.set(t, { glow: 0, cloudFade: 0.8 });
    F.set(t, { stairs: false, towerFade: 0, torches: 0.25 });
    const up = ramp(t, T.table, 0.9), f = t >= T.base ? 1 : 0;
    R.set(t, f, t - T.base, { fade: up, idxOp: up, dpOp: ramp(t, T.dp, 0.5), plaqueOp: ramp(t, T.dp, 0.5) });
    ta.set({ x: ax(0) - 2.2, y: 0, z: 1.0, scale: 1.5, face: 1, refDist: 10, nameOp: 0, fade: 1 });
    [["init", T.table + 0.3], ["base", T.base]].forEach(([k, t0], i) => {
      text(chips[i], chip(P, i + 1, D.anchors[k], 700));
      const kk = ramp(t, t0, 0.45, E.out);
      hud(chips[i], 960 + (i - 0.5) * 740, 1010, kk, { ax: -50, ay: -100, scale: 0.96 + 0.04 * kk });
    });
  }
  return { W, frame };
}
