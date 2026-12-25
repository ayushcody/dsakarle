// s02 "A table of bags" (frames 0-1): the camera turns to the shelf; its rows are labelled with the items (the
// trace's row labels) and its columns with capacity 0-5; the Stage's rules land as named (init, base); on "Row zero
// and column zero" the first row and column fill with 0, found-green (frame 1).
import { camRig, tag, hud, text } from "./lib.js";
import { setup, fort, cast, lantern, satchel } from "./fort.js";
import { shelf, crates, E, ramp, win } from "./run.js";
import { chip } from "./hudkit.js";
import { CR, TARA, ARJ } from "./s01.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, c, brow, back, DUR, mood } = setup(ctx, { backZ: -18 });
  const F = fort(W);
  const S = shelf(W), K = crates(W), bag = satchel(W);
  const { ta, ar } = cast(W); lantern(ta, false); lantern(ar, false);
  const chips = [tag(W, "", { size: 40 }), tag(W, "", { size: 40 })];
  const T = { table: c("table", 3), dp: c("dp", 4), base: c("f1", 9) };
  const cam = camRig([
    { t: 0, pos: [6.8, 2.9, 9.8], look: [6.6, 1.1, 1.8] },
    { t: 0.1, pos: [1.4, 3.3, 13.0], look: [1.2, 2.85, 0], d: Math.max(2.4, T.table) },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    mood({ sun: 0.45, dusk: 0.22, aperture: 0.0007, bloom: 0.4 });
    back.set(t, { glow: 0, cloudFade: 0.8 });
    F.set(t, { stairs: false, towerFade: 0, torches: 0.35 });
    const f = t >= T.base ? 1 : 0;
    S.set(t, f, t - T.base, { idxOp: ramp(t, T.dp, 0.6) });
    D.wt.forEach((_, k) => K.set(k, { x: CR[k][0], z: CR[k][1], labelOp: 0 }));
    ta.set({ x: TARA[0], y: 0, z: TARA[1], scale: 1.5, face: -1, refDist: 10, nameOp: 0 });
    bag.set({ x: TARA[0] - 0.32, y: 0.45, z: TARA[1] + 0.2, scale: 1.4 });
    ar.set({ x: ARJ[0], y: 0, z: ARJ[1], scale: 1.5, face: -1, refDist: 10, nameOp: 0 });
    [["init", T.table + 0.3], ["base", T.base]].forEach(([k, t0], i) => {
      text(chips[i], chip(P, i + 1, D.anchors[k], 720));
      const kk = ramp(t, t0, 0.45, E.out);
      hud(chips[i], 960 + (i - 0.5) * 760, 1055, kk, { ax: -50, ay: -100, scale: 0.96 + 0.04 * kk });
    });
  }
  return { W, frame };
}
