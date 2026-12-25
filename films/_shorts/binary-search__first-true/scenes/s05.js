// s05 "The boundary" (frames 7-10), the SIGNATURE: mid lands on index 1 (7); 3 < 5 rings coral (8); skip it: lo = 2
// meets hi = 2 (9); the first 5 rises found-green (10). Then the camera pushes in on the gap between index 1 and 2:
// over every tile a "no" or "yes" (is it at least the target? computed from the preset, D.ge) drops in left to right,
// and a found-green gate rises in the gap: the boundary. Cost from the lesson's worked example (Search Insert Position).
import { camRig, pill, pin, bar } from "./lib.js";
import { setup, rig, fposAt, F, N, RZ, ruleCard, counter, codeLine, line1, mono, talk, win, ramp, clamp, lerp, tag, hud, text, E } from "./bs.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c, world } = setup(ctx);
  const r = rig(W, { arjunDx: 2.8 });
  const X = r.X;
  const rule = tag(W, "", { size: 40 }), cnt = tag(W, "", { size: 40 }), res = tag(W, "", { size: 40 }), cost = tag(W, "", { size: 40 }), code = tag(W, "", { size: 40 });
  const yn = D.ge.map((y) => pill(W, y ? "yes" : "no", { size: 44, weight: 700, color: y ? P.foundInk : P.ink3, style: `border:3px solid ${y ? P.found : P.rule}` }));
  const gate = bar(W, { w: 0.1, d: 0.9, color: P.found });
  const K = [[0, 6], [c("f7"), 7], [c("f8"), 8], [c("f9"), 9], [c("f10"), 10]];
  const tFirst = c("first", 9), tCost = c("halves", 11), tArj = c("arjun", 14);
  const gx = (X(D.found - 1) + X(D.found)) / 2;
  const cam = camRig([
    { t: 0, pos: [-0.8, 6.0, 16.0], look: [-0.8, 0.3, 2.6] },
    { t: 0.2, pos: [-1.2, 5.6, 15.2], look: [-1.2, 0.3, 2.6], d: c("f9", 5) },
    { t: c("f10", 6) - 0.2, pos: [gx + 1.4, 3.8, RZ + 10.4], look: [gx + 1.4, 0.9, RZ], d: Math.max(3.6, tCost - c("f10", 6) + 0.6), e: E.inOut },
    { t: tArj - 0.4, pos: [gx + 1.8, 4.2, RZ + 11.8], look: [gx + 1.8, 0.8, RZ], d: 3.0 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    world(t, 0.5 + 0.15 * ramp(t, c("f10"), 2), { top: `FIRST ≥ ${D.target}`, big: "" });
    const fp = fposAt(t, K, 0.7);
    r.set(t, fp, { nameOp: 0, taraAt: { fade: 1 - ramp(t, c("f10") + 0.4, 0.8) }, arjunAt: { y: talk(t, tArj) } });
    const k = Math.min(10, Math.round(fp)), f = F[k];
    // the yes / no strip, left to right, then the gate in the gap
    yn.forEach((el, i) => pin(W, el, [X(i), 1.75, RZ], ramp(t, tFirst + 0.1 + 0.11 * i, 0.3), { refDist: 11, minPx: 44 }));
    const gk = ramp(t, tFirst + 0.1 + 0.11 * N, 0.8, E.outBack);
    gate.set({ x: gx, y: 0, z: RZ, h: 2.3 * gk, fade: clamp(gk * 3), color: P.found });
    text(rule, ruleCard(P, f.at));
    hud(rule, 960, 110, win(t, 0, tCost - 0.4, 0.3), { ax: -50 });
    text(cost, line1(P, `${mono(D.time, P.coralInk)} time <span style="color:${P.ink3}">·</span> ${mono(D.space, P.coralInk)} space`, { size: 56 }));
    hud(cost, 960, 110, win(t, tCost - 0.1, 1e9, 0.35), { ax: -50 });
    text(cnt, counter(P, [["target", String(D.target), P.coralInk], [D.gaugeLabel.toLowerCase(), String(f.gauge)]], { edge: k >= 10 ? P.found : P.rule }));
    hud(cnt, 1860, 150, 1, { ax: -100 });
    text(code, codeLine(P, f));
    hud(code, 960, 950, 1 - ramp(t, c("f10"), 0.3), { ax: -50, ay: -50 });
    text(res, line1(P, `first ${mono(`≥ ${D.target}`, P.coralInk)} at index ${mono(String(D.result), P.foundInk)}`, { size: 64, weight: 700, edge: P.found, bw: 3 }));
    hud(res, 960, 950, win(t, c("f10") + 0.1, 1e9, 0.35), { ax: -50, ay: -50 });
  }
  return { W, frame };
}
