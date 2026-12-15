// s05 "Again and again" (frames 13-31): fast-forward with the step counter: 3 sinks, 7 lifts off to the back; then 5, 4
// and 3, each lifting off the top and dropping to the back; done (31). A found-green wave along the trace's result;
// cost from the Heaps lesson (see code/make_data.py); Arjun's line.
import { tag, hud, text, camRig } from "./lib.js";
import { setup, world, rig, fposAt, ramp, win, clamp } from "./hp.js";
import { hudRun } from "./run.js";
import { line1, mono, speakHop } from "./cards.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c } = setup(ctx);
  const set = world(W, { seed: 14 });
  const r = rig(W), h = hudRun(W);
  const res = tag(W, "", { size: 40 }), cost = tag(W, "", { size: 40 });
  const cam = camRig([
    { t: 0, pos: [0, 3.5, 13.2], look: [0, 2.95, 0] },
    { t: 0.2, pos: [0, 3.3, 12.6], look: [0, 2.85, 0], d: Math.max(3, c("f31", 10)) },
    { t: c("f31", 10) + 0.2, pos: [0, 3.3, 14.6], look: [0, 2.3, 0], d: 2.6 },
  ]);
  const K = [[0, 12], ...Array.from({ length: 19 }, (_, n) => [c("f" + (13 + n)), 13 + n])];
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const glow = ramp(t, c("f31"), 2.0);
    set(t, { sun: 0.24 + 0.2 * glow, glow: 0.3 * glow });
    const fp = fposAt(t, K, 0.36);
    const green = t < c("f31") + 0.3 ? -1 : clamp((t - c("f31") - 0.3) / 0.14, 0, D.n);
    r.set(t, fp, { green, cast: ramp(t, c("f31"), 0.6), arjunHop: speakHop(t, c("arjun", 1e9)) });
    const f = D.frames[Math.round(fp)];
    h(t, f, { ruleOp: win(t, 0.2, c("f31") + 1.2, 0.3), cntOp: win(t, 0, c("cost") - 0.3, 0.3), stepOp: win(t, 0, c("f31") + 0.6, 0.3) });
    text(res, line1(P, mono(D.result.join(" "), P.foundInk), { size: 76, edge: P.found, bw: 3 }));
    hud(res, 960, 1000, ramp(t, c("f31") + 1.4, 0.4), { ax: -50, ay: -100 });
    text(cost, line1(P, `${mono(D.time, P.coralInk)} time <span style="color:${P.ink3}">·</span> ${mono(D.space, P.coralInk)} extra space`, { size: 54 }));
    hud(cost, 960, 120, win(t, c("cost") - 0.1, 1e9, 0.35), { ax: -50 });
  }
  return { W, frame };
}
