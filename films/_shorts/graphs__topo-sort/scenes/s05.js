// s05 "Every arrow points forward" (frames 11-20), the SIGNATURE: fast-forward frames 11-19 with the step counter (2 frees 4,
// then 3, 4, 5 come out), finish on 20: the order 0 1 2 3 4 5 in found-green. Then the six villages lift and slide into
// one straight line in that order while the old roads fade; the camera swings square to the line and the seven one-way
// roads redraw as arcs that all point left to right, turning green one after another. Cost card (lesson template).
// Tara's line.
import { setup, member, talk, camRig, win, ramp, clamp, lerp, E, dock, ruleHtml, stepHtml, costHtml, lineHtml, mono, graphView, village, G, D, LAST, ek } from "./gk.js";
import { pic, frameAt, POS } from "./tp.js";

const ORDER = LAST.vars.order;
const LX = (k) => (k - (ORDER.length - 1) / 2) * 2.9, LZ = 0.8;
const LPOS = Object.fromEntries(ORDER.map((v, k) => [v, [LX(k), LZ]]));
const RANK = Object.fromEntries(ORDER.map((v, k) => [v, k]));
// arcs: one-hop roads straight, longer ones bowed (alternating sides) so no road runs through a village
const BEND = {}; let side = -1;
G.edges.forEach((e) => { const gap = RANK[e.b] - RANK[e.a]; if (gap > 1) { BEND[ek(e)] = side * (0.9 + 0.7 * (gap - 1)); side = -side; } });

export default function create(ctx) {
  const { W, P, DUR, c, brow, bd } = setup(ctx, { seed: 21 });
  const X = pic(W), tara = member(W, "Tara"), rule = dock(W), step = dock(W), cost = dock(W), res = dock(W), pill2 = dock(W);
  const LG = graphView(W, { directed: true, nodes: D.nodes, edges: G.edges }, { pos: LPOS, houses: 0, bend: BEND });
  const movers = D.nodes.map((n, k) => village(W, { label: n.label, houses: 2, seed: k }));
  const t11 = c("f11"), K = [[0, 10], ...[...Array(9)].map((_, j) => [c("f" + (11 + j)), 11 + j]), [c("f20"), 20]];
  const tl = c("line", 8), tSlide = tl - 0.2, tDraw = tl + 1.6;
  const cam = camRig([
    { t: 0, pos: [1.2, 10.8, 15.0], look: [1.2, 0, -0.4] },
    { t: 0.3, pos: [0, 11.4, 15.6], look: [0, 0, -0.5], d: 3 },
    { t: tSlide, pos: [0, 14.0, 10.0], look: [0, 0, 0.6], d: 2.6 },
    { t: c("tara", 18) - 0.5, pos: [-1.6, 12.0, 10.6], look: [-1.2, 0, 1.0], d: 2.6 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const gold = ramp(t, c("f20"), 3, E.inOut);
    W.mood({ sun: 0.5 + 0.4 * gold, aperture: 0.0004, bloom: 0.45 + 0.15 * gold }); bd.set(t, { cloudFade: 0.7 });
    const { k, since } = frameAt(t, K);
    const sl = ramp(t, tSlide, 1.6, E.inOut), moving = t >= tSlide;
    const F = X.set(t, k, since, { rowsOp: 1 - ramp(t, tSlide - 0.2, 0.5), lockOp: 1 - ramp(t, tSlide - 0.4, 0.4), badgeOp: 1 - ramp(t, tSlide - 0.4, 0.4), glow: 0.1 + 0.4 * gold,
      node: (n) => { if (moving) D.nodes.forEach((v) => (n[v.i] = { fade: 0 })); },
      edge: (e) => { if (moving) G.edges.forEach((g) => (e[ek(g)] = { color: P.found, glow: 0.2, fade: 0.8 * (1 - ramp(t, tSlide, 0.6)) })); } });
    // the movers: the same villages, lifted and slid into the line in the order
    D.nodes.forEach((n, j) => {
      const a = POS[n.i], b = LPOS[n.i], u = clamp((sl - 0.08 * RANK[n.i]) / 0.6);
      const e2 = E.inOut(u);
      movers[j].set({ x: lerp(a[0], b[0], e2), z: lerp(a[1], b[1], e2), lift: 0.6 * Math.sin(Math.PI * u), fade: moving ? 1 : 0, houses: 0, tint: P.found, tintK: 0.85, halo: 0.7, haloColor: P.found, glow: 0.3, t, refDist: 13 });
    });
    const ed = {}; G.edges.forEach((g, j) => { const d0 = tDraw + 0.35 * j; ed[ek(g)] = { p: ramp(t, d0, 0.8, E.inOut), color: t > d0 + 0.8 ? P.found : P.coral, glow: 0.25 }; });
    LG.set({ fade: moving ? 1 : 0, node: Object.fromEntries(D.nodes.map((n) => [n.i, { fade: 0 }])), edge: ed, t, refDist: 13 });
    rule.set(ruleHtml(P, F.at), 960, 120, win(t, 0.2, t11 - 0.2, 0.3), { ay: 0 });
    step.set(stepHtml(P, k), 960, 120, win(t, t11 - 0.1, c("f20") + 0.1, 0.3), { ay: 0 });
    res.set(lineHtml(P, `order&nbsp; ${mono(ORDER.join(" "), P.foundInk, 64)}`, P.found), 960, 120, win(t, c("f20") + 0.2, tDraw + 0.4, 0.35), { ay: 0 });
    pill2.set(lineHtml(P, `every arrow points <span style="color:${P.foundInk}">forward →</span>`, P.found), 960, 1040, win(t, tDraw + 0.35 * G.edges.length, 1e9, 0.35), { ay: -100 });
    cost.set(costHtml(P), 960, 120, win(t, c("cost"), 1e9, 0.35), { ay: 0 });
    tara.set({ x: LX(0) - 1.8, z: LZ + 2.2, face: 1, scale: 1.4, fade: ramp(t, c("tara") - 1.4, 0.5), nameOp: win(t, c("tara") - 0.8, 1e9, 0.3), hop: talk(t, c("tara"), DUR) });
  }
  return { W, frame };
}
