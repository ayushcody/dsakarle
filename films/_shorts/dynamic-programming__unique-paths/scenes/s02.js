// s02 "Edges first" (frames 0-1): the camera rises over the courtyard; row and column indexes appear along the edges
// with the table's definition (the Stage's init rule); on "The first row" the top row and left column fill with 1,
// found-green (frame 1, the Stage's base rule). Arjun and Tara step aside.
import { camRig, tag, hud, text } from "./lib.js";
import { setup, cast, lantern, ctX, ctZ } from "./fort.js";
import { grid, E, ramp, win } from "./run.js";
import { chip } from "./hudkit.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, c, brow, back, DUR, mood } = setup(ctx);
  const G = grid(W);
  const { ta, ar } = cast(W); lantern(ta, false); lantern(ar, false);
  const chips = [tag(W, "", { size: 40 }), tag(W, "", { size: 40 })];
  const T = { table: c("table", 0.6), dp: c("dp", 2.5), base: c("f1", 6) };
  const cam = camRig([
    { t: 0, pos: [-1.6, 5.6, 6.4], look: [-1.8, 0.2, -1.6] },
    { t: 0.1, pos: [0.2, 10.6, 8.4], look: [0.2, 0, -0.9], d: 3.0 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    mood({ sun: 0.55, dusk: 0.22, aperture: 0.0008, bloom: 0.4 });
    back.set(t, { glow: 0, cloudFade: 0.6 });
    const f = t >= T.base ? 1 : 0;
    G.set(t, f, t - T.base, { idxOp: ramp(t, T.dp, 0.6) });
    ar.set({ x: ctX(0) - 1.0, y: 0.0, z: ctZ(0) - 1.6, scale: 1.45, face: 1, refDist: 9, nameOp: 0, fade: 1 - ramp(t, 0.3, 0.6) });
    ta.set({ x: ctX(3) + 2.05, y: 0, z: ctZ(2) - 0.95, scale: 1.45, face: -1, refDist: 9, nameOp: 0 });
    [["init", T.table + 0.3], ["base", T.base]].forEach(([k, t0], i) => {
      text(chips[i], chip(P, i + 1, D.anchors[k], 700));
      const kk = ramp(t, t0, 0.45, E.out);
      hud(chips[i], 960 + (i - 0.5) * 740, 120, kk, { ax: -50, ay: 0, scale: 0.96 + 0.04 * kk });
    });
  }
  return { W, frame };
}
