// s05 "Smallest on top" (frames 19-24): fast-forward with the step counter: 4 lands under 8 (19), compares (20), swaps up
// (21), compares with 2 (22) and stops (23); done (24). The trace's result row in found-green at the bottom, root 2 green;
// cost from the Heaps lesson template (see code/make_data.py); Arjun's line.
import { tag, hud, text, camRig } from "./lib.js";
import { setup, world, rig, bp, bl, fposAt, ramp, win } from "./push.js";
import { hudRun } from "./run.js";
import { line1, mono, speakHop } from "./cards.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c, bd } = setup(ctx);
  const set = world(W, bd);
  const r = rig(W), h = hudRun(W);
  const res = tag(W, "", { size: 40 }), cost = tag(W, "", { size: 40 });
  const cam = camRig([
    { t: 0, pos: [0.3, 3.7, 14.0], look: [0.25, 3.6, 0] },
    { t: 0.1, pos: bp(0.2, -0.2), look: bl(0.2, 0), d: 2.6 },
    { t: c("f24", 10) + 0.2, pos: bp(0, 1.4, 0.1), look: bl(0, -0.15), d: 2.6 },
  ]);
  const K = [[0, 18], ...[19, 20, 21, 22, 23, 24].map((k) => [c("f" + k), k])];
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const glow = ramp(t, c("f24"), 2.0);
    set(t, { sun: 0.5 + 0.1 * glow, glow: 0.35 + 0.25 * glow });
    const fp = fposAt(t, K, 0.42);
    const done = ramp(t, c("f24") + 0.2, 0.5);
    r.set(t, fp, { nameOp: 0, arjunHop: speakHop(t, c("arjun", 1e9)), ptrOp: 1 - done });
    const f = D.frames[Math.round(fp)];
    h(t, f, { ruleOp: win(t, 0.2, c("cost") - 0.4, 0.3), cntOp: 1, stepOp: win(t, 0, c("f24") + 0.8, 0.3) });
    text(res, line1(P, `heap&nbsp; ${mono(D.result.join("&nbsp; "), P.foundInk)}`, { size: 76, edge: P.found, bw: 3 }));
    hud(res, 960, 1062, ramp(t, c("f24") + 1.0, 0.4), { ax: -50, ay: -100 });
    text(cost, line1(P, `${mono(D.time, P.coralInk)} time <span style="color:${P.ink3}">·</span> ${mono(D.space, P.coralInk)} extra space`, { size: 54 }));
    hud(cost, 960, 110, win(t, c("cost") - 0.1, 1e9, 0.35), { ax: -50 });
  }
  return { W, frame };
}
