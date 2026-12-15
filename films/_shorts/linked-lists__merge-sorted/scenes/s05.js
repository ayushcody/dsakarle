// s05 "One sorted train" (frame 18, done), the SIGNATURE, "the zip": a cut to rail height just behind where the dummy
// stood, looking straight down the finished main line between the two empty side tracks. On "Return dummy" the dummy
// fades (the trace drops it) and head lands on 1; on "one, two, three" a found-green wave runs away from us
// 1 -> 6 -> null while the camera rises and swings round to the side. The trace's result; time and space from the
// lesson's worked example for this problem; as the camera rises the boxes turn back into carriages and their roofs show the
// zip: teal, indigo, teal, indigo, teal, indigo.
import { tag, hud, text, camRig } from "./lib.js";
import { fair, line1, mono } from "./fair.js";
import { setup, rig, X0, slot, E, ramp, win, clamp } from "./merge.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c } = setup(ctx);
  const fr = fair(W, { z: -10, tents: 5 });
  const r = rig(W);
  const res = tag(W, "", { size: 40 }), cost = tag(W, "", { size: 40 });
  const cam = camRig([
    { t: 0, pos: [-11.2, 2.3, 9.2], look: [-1.6, 0.9, -0.6] },
    { t: 0.1, pos: [-11.0, 2.3, 9.0], look: [-1.4, 0.9, -0.6], d: c("reads", 3) - 0.1 },
    { t: c("reads", 3), pos: [-6.4, 2.4, 9.0], look: [3.2, 0.9, -0.6], d: 3.8, e: E.inOut },
    { t: c("reads", 3) + 3.9, pos: [0.8, 11.0, 18.2], look: [0.6, 0.0, -0.9], d: 5.0, e: E.inOut },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.66, storm: 0.1, aperture: 0.0004, bloom: 0.46 }); fr.set(t, { glow: 0.6, dark: 0.12 });
    const wave = t < c("reads") ? -1 : clamp((t - c("reads")) / 0.6, 0, 6.5);
    const rise = ramp(t, c("reads") + 3.9, 5.0, E.inOut);
    const car = ramp(t, c("reads") + 4.6, 1.8, E.inOut);
    const tt = c("arjun"), hop = t > tt && t < tt + 0.6 ? Math.sin(Math.PI * (t - tt) / 0.6) * 0.35 : 0;
    r.set(t, 17 + ramp(t, c("f18"), 1.4, (x) => x), { wave, car, cmpOp: 0, arjunHop: hop, labelScale: 1.0 + 0.5 * rise, headRef: 8 + 4 * rise, nameOp: 0, signOp: rise, rowNullLabelOp: rise });
    text(res, line1(P, mono(D.result.join(" → "), P.foundInk), { size: 72, edge: P.found }));
    hud(res, 960, 1010, win(t, c("reads") + 2.2, 1e9, 0.4), { ax: -50, ay: -100 });
    text(cost, line1(P, `${mono(D.time, P.coralInk)} time <span style="color:${P.ink3}">·</span> ${mono(D.space, P.coralInk)} space`, { size: 54 }));
    hud(cost, 1844, 150, win(t, c("cost") - 0.1, 1e9, 0.35), { ax: -100 });
  }
  return { W, frame };
}
