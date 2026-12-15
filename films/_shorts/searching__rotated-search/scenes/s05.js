// s05 "Found it" (frames 11-13), the SIGNATURE: lo, hi and mid all on 4 (11); 2 = 2 (12); the tile turns found-green
// (13). Then the tiles lift off the ground into a ring in the air, each sliding to its place in sorted order (its rank
// in the preset, D.rank): read clockwise from the top it is the sorted list, the found value green, and a coral seam
// where the largest meets the smallest (the one cut, D.drop). Cost from the lesson template; Arjun's line.
import { camRig, pill, pin, bar } from "./lib.js";
import { setup, rig, fposAt, F, N, talk, win, ramp, clamp, lerp, tag, hud, text, E } from "./ss.js";
import { ruleCard, counter, codeLine, line1, mono } from "./hud.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c, world } = setup(ctx);
  const r = rig(W);
  const X = r.X;
  const rule = tag(W, "", { size: 40 }), cnt = tag(W, "", { size: 40 }), code = tag(W, "", { size: 40 }), res = tag(W, "", { size: 40 }), cost = tag(W, "", { size: 40 });
  const seam = bar(W, { w: 0.09, d: 0.12, color: P.coral });
  const cut = pill(W, "the cut", { size: 46, weight: 700, color: P.coralInk, style: `border:3px solid ${P.coral}` });
  const K = [[0, 10], [c("f11"), 11], [c("f12"), 12], [c("f13"), 13]];
  const tRing = c("f13", 6) + 0.9, tCost = c("halves", 9), tArj = c("arjun", 12);
  const RC = [0, 2.3], R = 1.7, ang = (slot) => (slot / N) * Math.PI * 2;
  const ringAt = (slot) => [RC[0] + R * Math.sin(ang(slot)), RC[1] + R * Math.cos(ang(slot)) - 0.5, 0]; // bottom tile at y 0
  const cam = camRig([
    { t: 0, pos: [X(4) - 0.4, 4.2, 12.4], look: [X(4) - 0.4, 0.7, 0.9] },
    { t: 0.2, pos: [X(4), 3.6, 10.8], look: [X(4), 0.7, 0.6], d: Math.max(2.5, tRing - 0.6) },
    { t: tRing - 0.2, pos: [0, 2.6, 15.0], look: [0, 2.3, 0], d: 3.6, e: E.inOut },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    world(t, { sun: 0.16 + 0.1 * ramp(t, tRing, 2), glow: 0.3 * ramp(t, tRing, 2) });
    const fp = fposAt(t, K, 0.7);
    const kOf = (i) => ramp(t, tRing + 0.07 * D.rank[i], 1.3, E.inOut);
    r.set(t, fp, {
      nameOp: 0, role: (i, ro) => (ro === "discarded" && kOf(i) > 0.5 ? null : ro), idxOp: 1 - ramp(t, tRing - 0.3, 0.4), ptrOp: 1 - ramp(t, tRing - 0.3, 0.4),
      place: (i, p) => { const q = ringAt(D.rank[i]), k = kOf(i); return [lerp(p[0], q[0], k), lerp(p[1], q[1], k) + 0.25 * Math.sin(Math.PI * k), lerp(p[2], q[2], k)]; },
      arjunAt: { y: talk(t, tArj) },
    });
    // the seam: between the largest (slot N-1) and the smallest (slot 0), where the list was cut
    const sk = ramp(t, tRing + 1.4, 0.5), sa = ang(N - 0.5);
    seam.set({ x: RC[0] + (R + 0.05) * Math.sin(sa), y: RC[1] + R * Math.cos(sa) - 0.5 - 0.55, z: 0, h: 1.1, fade: sk, color: P.coral });
    pin(W, cut, [RC[0] + R * Math.sin(sa) - 0.2, RC[1] + R * Math.cos(sa) - 0.5 + 0.95, 0.2], sk, { refDist: 13, minPx: 44, ax: -100 });
    const k = Math.min(13, Math.round(fp)), f = F[k];
    text(rule, ruleCard(P, f.at));
    hud(rule, 960, 110, win(t, 0, tCost - 0.4, 0.3), { ax: -50 });
    text(cost, line1(P, `${mono(D.time, P.coralInk)} time <span style="color:${P.ink3}">·</span> ${mono(D.space, P.coralInk)} space`, { size: 56 }));
    hud(cost, 960, 110, win(t, tCost - 0.1, 1e9, 0.35), { ax: -50 });
    text(cnt, counter(P, [["target", String(D.target), P.coralInk], ["rounds", String(f.rounds)]], { edge: k >= 13 ? P.found : P.rule }));
    hud(cnt, 1860, 150, 1, { ax: -100 });
    text(code, codeLine(P, f));
    hud(code, 960, 950, 1 - ramp(t, c("f13"), 0.3), { ax: -50, ay: -50 });
    text(res, line1(P, `found ${mono(String(D.target), P.foundInk)} at index ${mono(String(D.result), P.foundInk)} <span style="color:${P.ink3}">·</span> ${mono(String(D.rounds), P.foundInk)} rounds`, { size: 64, weight: 700, edge: P.found, bw: 3 }));
    hud(res, 960, 950, win(t, c("f13") + 0.1, 1e9, 0.35), { ax: -50, ay: -50 });
  }
  return { W, frame };
}
