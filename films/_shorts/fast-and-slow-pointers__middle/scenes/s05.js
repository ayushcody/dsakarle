// s05 "Exactly halfway" (frame 6, done), the SIGNATURE: slow is returned: 3, found-green (the trace's mark), and the
// station master's flag plants on it. The camera drops to a low dolly from the gate back along the row while two arcs
// spring from the head: a teal one to slow's stone ("slow: 2 steps") and an indigo one twice as long to fast's
// ("fast: 4 steps"); the counts are links from the head in the trace (data.js). Time and space from the lesson's worked
// example "Middle of the Linked List". Arjun's line.
import { setup, rig, X, TOPY, ruleCard, costCard, mono, hopAt, tag, hud, pin, text, camRig, arrow, E, ramp, win, clamp, lerp } from "./fs.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c, world } = setup(ctx);
  const r = rig(W);
  const LF = D.frames[D.frames.length - 1], S = LF.slow, Fi = LF.fast;
  const rule = tag(W, "", { size: 40 }), cost = tag(W, "", { size: 40 });
  const arcS = arrow(W, { color: P.teal, r: 0.07, glow: 0.3 }), arcF = arrow(W, { color: P.indigo, r: 0.07, glow: 0.3 });
  const lab = (col) => tag(W, "", { size: 46, weight: 700, color: col, style: `background:${P.raised};border:3px solid ${col};padding:4px 18px;border-radius:12px` });
  const labS = lab(P.teal), labF = lab(P.indigo);
  const flag = tag(W, `<span style="font-family:'JetBrains Mono',monospace">middle</span>`, { size: 46, weight: 700, color: "#fff", style: `background:${P.found};border:3px solid ${P.found};padding:4px 18px;border-radius:12px` });
  const pole = arrow(W, { color: P.found, r: 0.035, hl: 0.01, hr: 0.01 });
  const Y = TOPY + 1.9;
  const cam = camRig([
    { t: 0, pos: [X(3) + 1.0, 6.4, 16.4], look: [X(3) + 1.0, -0.1, -0.8] },
    { t: c("ran", 3) - 1.8, pos: [X(2) + 3.0, 3.0, 18.0], look: [X(2) + 0.8, 2.6, -0.6], d: 3.0, e: E.inOutSine },
    { t: c("ran", 3) + 1.4, pos: [X(2) - 1.4, 2.8, 18.0], look: [X(2) - 0.2, 2.6, -0.6], d: 5.0, e: E.inOutSine },
    { t: c("arjun", 14) - 0.8, pos: [X(2), 6.4, 17.6], look: [X(2), 1.0, -0.8], d: 3.0 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    world(t, { sun: 0.6, storm: 0.03, haze: 0.28, glow: 0.3 });
    r.set(t, 5 + ramp(t, c("f6"), 0.4), { nameOp: 1 - win(t, c("ran") - 1.0, c("arjun") - 0.6, 0.4), arjunHop: hopAt(t, c("arjun")) });
    // the flag on the middle stone
    const fk = ramp(t, c("f6") + 0.5, 0.6, E.outBack);
    pole.set({ a: [X(S) + 0.55, TOPY, -0.3], b: [X(S) + 0.55, TOPY + 1.6 * fk, -0.3], bend: 0, k: 1, fade: fk > 0.01 ? 1 : 0 });
    pin(W, flag, [X(S) + 0.55, TOPY + 1.75 * fk + 0.25, -0.3], ramp(t, c("f6") + 0.6, 0.4) * (1 - win(t, c("ran") - 0.4, c("ret2") - 0.2, 0.3)), { refDist: 12, ax: 0, minPx: 46 });
    // the two arcs from the head: slow's and fast's whole runs
    const ka = ramp(t, c("ran"), 1.0, E.inOut), kb = ramp(t, c("ran") + 0.5, 1.4, E.inOut);
    const ao = win(t, c("ran") - 0.1, c("arjun") - 0.6, 0.4);
    arcS.set({ a: [X(0), Y, 0], b: [X(S), Y, 0], bend: 1.1, k: ka, fade: ao });
    arcF.set({ a: [X(0), Y + 0.1, 0.2], b: [X(Fi), Y + 0.1, 0.2], bend: 2.3, k: kb, fade: ao });
    text(labS, `slow: ${mono(D.slowLinks)} steps`); text(labF, `fast: ${mono(D.fastLinks)} steps`);
    pin(W, labS, [lerp(X(0), X(S), 0.5), Y + 0.55 + 0.25, 0], ao * ramp(t, c("ran") + 0.6, 0.4), { refDist: 11, minPx: 46 });
    pin(W, labF, [lerp(X(0), X(Fi), 0.5), Y + 1.15 + 0.5, 0.2], ao * ramp(t, c("ran") + 1.3, 0.4), { refDist: 11, minPx: 46 });
    text(rule, ruleCard(P, "done"));
    hud(rule, 960, 120, win(t, c("f6") - 0.2, c("ran") - 0.4, 0.3), { ax: -50 });
    text(cost, costCard(P));
    hud(cost, 1860, 120, win(t, c("cost") - 0.1, 1e9, 0.35), { ax: -100 });
    void clamp;
  }
  return { W, frame };
}
