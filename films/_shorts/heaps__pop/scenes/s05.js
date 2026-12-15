// s05 "Again, faster" (frames 9-18): fast-forward with the step counter. 3 (now the root) goes through the door (9-10),
// 9 jumps to the root and sinks below 4 (11-13), then below 5 (14-16), and stops (17). Done (18): the popped values (the
// trace's result 2 3) in found-green at the bottom, the path 9 sank down glows green; cost from the Heaps lesson template;
// Arjun's line.
import { tag, hud, text, camRig } from "./lib.js";
import { setup, world, rig, bp, bl, fposAt, ramp, win, clamp, E } from "./pop.js";
import { hudRun } from "./run.js";
import { line1, mono, speakHop } from "./cards.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c, bd } = setup(ctx);
  const set = world(W, bd);
  const r = rig(W), h = hudRun(W);
  const res = tag(W, "", { size: 40 }), cost = tag(W, "", { size: 40 });
  const fly = c("fly", 2), f10 = c("f10", 4), FD = 0.62;
  const path = D.frames.filter((f) => f.i > 9 && f.at === "swap").map((f) => f.vars.i); // the slots the 9 sank into
  const cam = camRig([
    { t: 0, pos: bp(1.2, -0.4), look: bl(1.2, -0.05) },
    { t: 0.1, pos: bp(1.0), look: bl(1.6, -0.2), d: Math.max(1.2, fly - 0.3) },
    { t: c("f11", 6) - 0.6, pos: bp(), look: bl(), d: 2.4 },
    { t: c("f18", 12) + 0.2, pos: bp(0, 2.0), look: bl(0, -0.1), d: 2.6 },
  ]);
  const K = [[0, 8], [c("f9"), 9]];
  const K2 = [[0, 10], ...[11, 12, 13, 14, 15, 16, 17, 18].map((k) => [c("f" + k), k])];
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const glow = ramp(t, c("f18"), 2.0);
    set(t, { sun: 0.6 + 0.1 * glow, glow: 0.45 + 0.2 * glow, door: Math.max(0.3, win(t, c("f9") - 0.2, f10 + 0.6, 0.4)), sign: 1 });
    let fp = fposAt(t, K, 0.45);
    if (t >= fly) fp = 9 + (t < f10 ? FD * E.inOut(clamp((t - fly) / (f10 - fly))) : FD + (1 - FD) * clamp((t - f10) / 0.6));
    if (t >= f10 + 0.6) fp = fposAt(t, K2, 0.42);
    const done = ramp(t, c("f18") + 0.3, 0.5);
    const cordTint = {}; if (done > 0) path.forEach((i) => (cordTint[i] = P.found));
    r.set(t, fp, { flyD: FD, nameOp: 0, arjunHop: speakHop(t, c("arjun", 1e9)), cordTint, ptrOp: 1 - done });
    const k = fp < 10 ? (fp >= 9 + FD ? 10 : Math.floor(fp + 0.01)) : Math.round(fp);
    const f = D.frames[k];
    h(t, f, { ruleOp: win(t, 0.2, c("cost") - 0.4, 0.3), cntOp: 1, stepOp: win(t, 0, c("f18") + 0.8, 0.3),
      size: fp < 9 + FD + (1 - FD) * 0.5 ? D.frames[9].size : f.size });
    const popped = D.frames[LASTI].vars.popped;
    text(res, line1(P, `popped&nbsp; ${mono(popped.join("&nbsp; "), P.foundInk)} <span style="color:${P.ink3};font-size:40px">smallest first</span>`, { size: 76, edge: P.found, bw: 3 }));
    hud(res, 960, 1062, ramp(t, c("f18") + 1.0, 0.4), { ax: -50, ay: -100 });
    text(cost, line1(P, `${mono(D.time, P.coralInk)} time <span style="color:${P.ink3}">·</span> ${mono(D.space, P.coralInk)} extra space`, { size: 54 }));
    hud(cost, 960, 110, win(t, c("cost") - 0.1, 1e9, 0.35), { ax: -50 });
  }
  return { W, frame };
}
const LASTI = D.frames.length - 1;
