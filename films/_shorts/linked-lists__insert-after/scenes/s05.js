// s05 "The new train" (frame 5, done): the camera comes down from above to a three-quarter view; 25 is found-green
// (the trace's "found" mark); on "Follow the arrows" a green wave runs the route and the trace's result
// 10 -> 20 -> 25 -> 30 -> 40 lands; time and space from the lesson template; then the boxes turn back into carriages.
import { tag, hud, text, camRig } from "./lib.js";
import { fair, line1, mono } from "./fair.js";
import { setup, rig, E, ramp, win, clamp } from "./ins.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c } = setup(ctx);
  const fr = fair(W, { z: -8, tents: 5 });
  const r = rig(W);
  const res = tag(W, "", { size: 40 }), cost = tag(W, "", { size: 40 });
  const cam = camRig([
    { t: 0, pos: [0.2, 16.8, 5.6], look: [0.2, 0, 1.0] },
    { t: 0.2, pos: [2.0, 6.4, 16.6], look: [0.6, 1.0, 1.0], d: 6.5, e: E.inOut },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.88, storm: 0.05, aperture: 0.0005, bloom: 0.44 }); fr.set(t, { glow: 0.1, dark: 0.03 });
    const wave = t < c("follow") + 0.6 ? -1 : clamp((t - c("follow") - 0.6) / 0.42, 0, 5.2);
    const car = ramp(t, c("space") + 0.6, 1.2, E.inOut);
    r.set(t, 4 + ramp(t, c("f5"), 0.5), { wave, car, taraName: 0 });
    text(res, line1(P, mono(D.result.join(" → "), P.foundInk), { size: 72, edge: P.found }));
    hud(res, 960, 930, win(t, c("forty") + 0.2, 1e9, 0.4), { ax: -50, ay: -50 });
    text(cost, line1(P, `${mono(D.time, P.coralInk)} time <span style="color:${P.ink3}">·</span> ${mono(D.space, P.coralInk)} space`, { size: 54 }));
    hud(cost, 76, 150, win(t, c("walking") - 0.1, 1e9, 0.35));
  }
  return { W, frame };
}
