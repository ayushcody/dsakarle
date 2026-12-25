// s05 "After the drop" (frames 7-10), the SIGNATURE: mid on 4 (7); 0 < 1 rings coral (8); hi = mid = 4 meets lo (9);
// 0 turns found-green (10). Then each tile climbs onto a column as tall as its value: a staircase up, a cliff, then up
// again. A coral seam marks the cliff (between D.drop - 1 and D.drop) and the found 0 sits at its foot. Cost from the
// lesson's worked example; Tara's line.
import { camRig, pill, pin, bar } from "./lib.js";
import { setup, rig, fposAt, F, N, talk, win, ramp, clamp, lerp, tag, hud, text, E } from "./ss.js";
import { ruleCard, counter, codeLine, line1, mono } from "./hud.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c, world } = setup(ctx);
  const r = rig(W, { cmpFocus: true });
  const X = r.X;
  const rule = tag(W, "", { size: 40 }), cnt = tag(W, "", { size: 40 }), code = tag(W, "", { size: 40 }), res = tag(W, "", { size: 40 }), cost = tag(W, "", { size: 40 });
  const cols = D.nums.map(() => bar(W, { w: 0.6, d: 0.6, color: P.raised }));
  const seam = bar(W, { w: 0.08, d: 0.12, color: P.coral });
  const drop = pill(W, "the drop", { size: 46, weight: 700, color: P.coralInk, style: `border:3px solid ${P.coral}` });
  const K = [[0, 6], [c("f7"), 7], [c("f8"), 8], [c("f9"), 9], [c("f10"), 10]];
  const tUp = c("f10", 8) + 0.9, tCost = c("rounds", 10), tTara = c("tara", 13);
  const H = (i) => 0.25 + 0.3 * D.nums[i], HMAX = H(D.nums.indexOf(Math.max(...D.nums)));
  const cam = camRig([
    { t: 0, pos: [X(4.5) - 0.4, 4.2, 12.4], look: [X(4.5) - 0.4, 0.7, 0.9] },
    { t: 0.2, pos: [X(4.5), 3.8, 11.4], look: [X(4.5), 0.7, 0.7], d: Math.max(2.5, tUp - 0.6) },
    { t: tUp - 0.2, pos: [0, 2.4, 14.2], look: [0, 1.9, 0], d: 3.6, e: E.inOut },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    world(t, { sun: 0.16 + 0.1 * ramp(t, tUp, 2), glow: 0.3 * ramp(t, tUp, 2) });
    const fp = fposAt(t, K, 0.7);
    const kOf = (i) => ramp(t, tUp + 0.12 * i, 1.2, E.inOut);
    const ys = [];
    r.set(t, fp, {
      nameOp: 0, role: (i, ro) => (ro === "discarded" && kOf(i) > 0.5 ? null : ro),
      idxOp: 1 - ramp(t, tUp - 0.3, 0.4), ptrOp: 1 - ramp(t, tUp - 0.3, 0.4),
      place: (i, p) => { const k = kOf(i), y = lerp(p[1], H(i), k); ys[i] = [p[0], y, p[2], k]; return [p[0], y, p[2]]; },
      taraAt: { y: talk(t, tTara) },
    });
    cols.forEach((b, i) => { const q = ys[i]; if (!q) return b.set({ fade: 0, h: 0.001 }); b.set({ x: q[0], y: 0, z: q[2], h: Math.max(0.001, q[1]), fade: clamp(q[3] * 3) }); });
    const sk = ramp(t, tUp + 0.12 * N + 1.0, 0.5);
    const sx = ys[D.drop] && ys[D.drop - 1] ? (ys[D.drop][0] + ys[D.drop - 1][0]) / 2 : X(D.drop - 0.5);
    seam.set({ x: sx, y: 0, z: 0, h: HMAX + 0.3, fade: sk, color: P.coral });
    pin(W, drop, [sx + 0.2, HMAX + 0.25, 0.3], sk, { refDist: 13, minPx: 44, dx: 70 });
    const k = Math.min(10, Math.round(fp)), f = F[k];
    text(rule, ruleCard(P, f.at));
    hud(rule, 960, 110, win(t, 0, tCost - 0.4, 0.3), { ax: -50 });
    text(cost, line1(P, `${mono(D.time, P.coralInk)} time <span style="color:${P.ink3}">·</span> ${mono(D.space, P.coralInk)} space`, { size: 56 }));
    hud(cost, 960, 110, win(t, tCost - 0.1, 1e9, 0.35), { ax: -50 });
    text(cnt, counter(P, [["nums[hi]", String(D.nums[f.vars.hi]), P.indigo], ["rounds", String(f.rounds)]], { edge: k >= 10 ? P.found : P.rule }));
    hud(cnt, 1860, 150, 1, { ax: -100 });
    text(code, codeLine(P, f));
    hud(code, 960, 950, 1 - ramp(t, c("f10"), 0.3), { ax: -50, ay: -50 });
    text(res, line1(P, `minimum ${mono(String(D.nums[D.found]), P.foundInk)} at index ${mono(String(D.found), P.foundInk)} <span style="color:${P.ink3}">·</span> ${mono(String(D.rounds), P.foundInk)} rounds`, { size: 64, weight: 700, edge: P.found, bw: 3 }));
    hud(res, 960, 950, win(t, c("f10") + 0.1, 1e9, 0.35), { ax: -50, ay: -50 });
  }
  return { W, frame };
}
