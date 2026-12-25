// s04 "The long climb" (frames 10-18). 6 lands under 5 and stays (10-12, brisk). The SIGNATURE (13-18): 2 lands at
// index 4, the bottom of the tree; the camera cranes up with it as it swaps past 5 (14-15) and then past 3 (16-17); each
// cord it climbs lights found-green behind it, and a 'climbed' pill rides beside it (from the trace's swap frames:
// D.climbs); at the root (18) it pulses, settled.
import { camRig, pill, pin, text } from "./lib.js";
import { setup, world, rig, bp, bl, fposAt, ramp, win, clamp, E } from "./push.js";
import { hudRun } from "./run.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c, bd } = setup(ctx);
  const set = world(W, bd);
  const r = rig(W), h = hudRun(W);
  const climbs = D.climbs[String(D.frames[13].vars.value)]; // the swap frames of the value pushed on frame 13 (the 2)
  const pC = pill(W, "", { size: 46, weight: 700, color: P.foundInk, style: `border:3px solid ${P.found}` });
  const cam = camRig([
    { t: 0, pos: bp(1.0, -0.6), look: bl(1.0, 0.15) },
    { t: 0.2, pos: bp(0.4, -0.4), look: bl(0.4, 0), d: Math.max(2.5, c("f13", 5) - 0.6) },
    { t: c("f14", 6) - 0.3, pos: [0.3, 2.8, 13.0], look: [0.2, 2.85, 0], d: 1.4, e: E.inOut },
    { t: c("f15", 8) - 0.2, pos: [0.3, 3.2, 13.4], look: [0.2, 3.2, 0], d: 1.8, e: E.inOut },
    { t: c("f17", 10) - 0.2, pos: [0.3, 3.7, 14.0], look: [0.25, 3.6, 0], d: 1.8, e: E.inOut },
  ]);
  const K = [[0, 9], ...[10, 11, 12, 13, 14, 15, 16, 17, 18].map((k) => [c("f" + k), k])];
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    set(t, { sun: 0.48 });
    const fp = fposAt(t, K, 0.6);
    // the climbed cords light found-green once each swap has happened (child index of each swap = the slot left behind)
    const cordTint = {};
    climbs.forEach((fi) => { const a = D.frames[fi - 1].vars.i; if (fp >= fi - 0.1) cordTint[a] = P.found; });
    const atRoot = ramp(t, c("f18", 1e9), 0.5);
    const tint = {}; if (fp >= 17.9) tint[0] = P.found;
    r.set(t, fp, { nameOp: 0, cordTint, tint, lift: { 0: 0.18 * Math.sin(Math.PI * clamp((t - c("f18", 1e9)) / 0.6)) } });
    const f = D.frames[Math.round(fp)];
    // the 'climbed' pill rides beside the 2 from its first swap on
    const n = climbs.filter((fi) => fp >= fi - 0.5).length;
    const v = D.frames[13].vars.value, idx = D.frames[Math.min(18, Math.round(fp))].cells.indexOf(v);
    const pos = r.H.TP(Math.max(0, idx));
    text(pC, `climbed ${n}`);
    pin(W, pC, [pos[0] + 0.7, pos[1] + 0.55, 0.3], win(t, c("f15", 1e9) - 0.2, c("f18", 1e9) + 2.2, 0.3), { refDist: 12, ax: 0 });
    h(t, f, { ruleOp: Math.max(win(t, 0.2, c("f14") - 0.3, 0.3), ramp(t, c("f18") + 0.2, 0.3)), cntOp: 1 });
  }
  return { W, frame };
}
