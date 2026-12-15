// s05 "A shorter train" (frame 7, done), the SIGNATURE: a cut to a low camera at rail height in the gap where 30
// stood, looking up through the arch of 20's new link (20 -> 40); 30 sits behind it, off the line. On "The list reads"
// a found-green wave runs 10 -> 20 -> over the arch -> 40 -> null while the camera rises to show the shorter train;
// the dummy fades (the trace marks it discarded), the head pill sits on 10; the trace's result 10 -> 20 -> 40; time and
// space from the lesson template; on Arjun's line the boxes turn back into carriages.
import { tag, hud, pin, text, camRig, pill } from "./lib.js";
import { fair, line1, mono } from "./fair.js";
import { setup, rig, X, TOPY, OUTZ, E, ramp, win, clamp, lerp } from "./del.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c } = setup(ctx);
  const fr = fair(W, { z: -8, tents: 5 });
  const r = rig(W);
  const res = tag(W, "", { size: 40 }), cost = tag(W, "", { size: 40 });
  const head = pill(W, `<span style="font-family:'JetBrains Mono',monospace">head</span>`, { size: 46, weight: 700, color: "#fff", style: `background:${P.teal};border:3px solid ${P.teal}` });
  const gx = X("n2");
  const cam = camRig([
    { t: 0, pos: [gx + 0.3, 1.1, 11.2], look: [gx, 1.6, -1.2] },
    { t: 0.1, pos: [gx, 1.15, 10.4], look: [gx, 1.65, -1.2], d: c("reads", 4) - 0.1 },
    { t: c("reads", 4), pos: [0.8, 5.0, 16.0], look: [0.6, 1.1, -0.4], d: 5.0, e: E.inOut },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.68, storm: 0.1, aperture: 0.0004, bloom: 0.46 }); fr.set(t, { glow: 0.45, dark: 0.1 });
    const wave = t < c("reads") + 0.3 ? -1 : clamp((t - c("reads") - 0.3) / 0.45, 0, 3.2);
    const car = ramp(t, c("arjun") + 0.1, 1.1, E.inOut);
    const tt = c("arjun"), hop = t > tt && t < tt + 0.6 ? Math.sin(Math.PI * (t - tt) / 0.6) * 0.35 : 0;
    // done drops curr: Arjun hops down off 30 onto the grass, then 30 fades out of the picture (the trace drops it)
    const dk = ramp(t, c("f7") + 0.3, 0.8, E.inOut), g = X("n2");
    r.set(t, 6 + ramp(t, c("f7") + 1.0, 1.6, (x) => x), { wave, car,
      arjunAt: { x: lerp(g + 0.15, g + 0.6, dk), y: lerp(TOPY, 0, dk) + Math.sin(Math.PI * dk) * 0.9 + hop, z: lerp(OUTZ, OUTZ - 1.4, dk), face: 1, nameOp: 1 - ramp(t, c("f7") + 1.0, 0.5) } });
    pin(W, head, [X("n0"), TOPY + 2.35, 0], ramp(t, Math.max(c("head") + 0.2, c("reads") + 2.6), 0.4), { refDist: 12, minPx: 44 });
    text(res, line1(P, mono(D.result.join(" → "), P.foundInk), { size: 72, edge: P.found }));
    hud(res, 960, 930, win(t, c("reads") + 1.6, 1e9, 0.4), { ax: -50, ay: -50 });
    text(cost, line1(P, `${mono(D.time, P.coralInk)} time <span style="color:${P.ink3}">·</span> ${mono(D.space, P.coralInk)} space`, { size: 54 }));
    hud(cost, 1844, 150, win(t, c("walk") - 0.1, 1e9, 0.35), { ax: -100 });
  }
  return { W, frame };
}
