// s05 "The new head" (frames 13-14), the SIGNATURE: curr is null, the loop stops (13); prev is the new head (14).
// The camera glides round to the four end; a found-green wave runs down the turned arrows 4 -> 3 -> 2 -> 1 -> null;
// the trace's result 4 3 2 1 lands at the bottom; time and space from the lesson template. On Arjun's line the boxes
// turn back into carriages, every one still on its own mark: carriages moved 0.
import { tag, hud, pin, text, camRig, pill } from "./lib.js";
import { fair, line1, counter, mono } from "./fair.js";
import { setup, rig, X, TOPY, E, ramp, win, clamp } from "./rev.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c } = setup(ctx);
  const fr = fair(W, { z: -8, tents: 5 });
  const r = rig(W);
  const res = tag(W, "", { size: 40 }), cost = tag(W, "", { size: 40 }), moved = tag(W, "", { size: 40 });
  const head = pill(W, `<span style="font-family:'JetBrains Mono',monospace">head</span>`, { size: 46, weight: 700, color: "#fff", style: `background:${P.teal};border:3px solid ${P.teal}` });
  const cam = camRig([
    { t: 0, pos: [1.6, 5.0, 15.8], look: [1.8, 1.0, 0] },
    { t: c("f14", 3) - 0.4, pos: [8.6, 4.4, 12.6], look: [0.8, 1.2, 0], d: 3.6, e: E.inOut },
    { t: c("same", 12) - 0.3, pos: [7.4, 4.8, 13.8], look: [0.4, 1.1, 0], d: 2.6 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const glow = ramp(t, c("reads"), 2.0);
    W.mood({ sun: 0.6, storm: 0.14, aperture: 0.0006, bloom: 0.48 + 0.1 * glow }); fr.set(t, { glow: 0.5 + 0.4 * glow, dark: 0.18 });
    const car = ramp(t, c("same") + 0.1, 1.1, E.inOut);
    const wave = t < c("reads") ? -1 : clamp((t - c("reads")) / 0.45, 0, 4.2);
    const arj = 1 - 0.75 * ramp(t, c("f14"), 0.5);
    const tt = c("same"), hop = t > tt && t < tt + 0.6 ? Math.sin(Math.PI * (t - tt) / 0.6) * 0.3 : 0;
    r.set(t, 12 + ramp(t, c("f13"), 0.5), { car, wave, arjunOp: Math.max(arj, ramp(t, c("same") - 0.4, 0.4)), arjunHop: hop, flagOp: 0 });
    pin(W, head, [X(3) + 0.15, TOPY + 2.55, 0], ramp(t, c("f14") + 0.2, 0.4), { refDist: 12, minPx: 44 });
    text(res, line1(P, mono(D.result.join(" → "), P.foundInk), { size: 72, edge: P.found }));
    hud(res, 960, 930, win(t, c("reads") + 1.4, 1e9, 0.4), { ax: -50, ay: -50 });
    text(cost, line1(P, `${mono(D.time, P.coralInk)} time <span style="color:${P.ink3}">·</span> ${mono(D.space, P.coralInk)} space`, { size: 54 }));
    hud(cost, 76, 150, win(t, c("visit") - 0.1, c("same") - 0.2, 0.35));
    text(moved, counter(P, "carriages moved", "0", { size: 80, color: P.foundInk, edge: P.found }));
    hud(moved, 76, 150, win(t, c("same") + 0.3, 1e9, 0.35));
  }
  return { W, frame };
}
