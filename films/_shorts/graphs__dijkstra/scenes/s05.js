// s05 "Cheapest routes" (frames 11-26), the SIGNATURE: fast-forward frames 11-25 with the step counter, finish on 26:
// dist 0 3 1 8 9 14, the trace's route roads green. Then golden hour: the camera cranes up over the valley; from the
// source a lantern bead runs along each green road, timed by the trace's distances (one road length = one unit of time),
// and each village blooms with its final cost the moment the light reaches it; the roads no cheapest route uses sink
// into the grass. Cost card (the site's own code). Tara's line.
import { setup, member, talk, camRig, win, ramp, clamp, lerp, E, dock, ruleHtml, stepHtml, costHtml, lineHtml, mono, bead, G, D, LAST, ek } from "./gk.js";
import { pic, frameAt, POS } from "./dj.js";

const DIST = LAST.dist, SRC = D.input.src;
const TREE = D.edges.filter((e) => LAST.er[ek(e)] === "found").map((e) => (DIST[e.a] <= DIST[e.b] ? { ...e, from: e.a, to: e.b } : { ...e, from: e.b, to: e.a }));
const UNUSED = D.edges.filter((e) => LAST.er[ek(e)] !== "found").map(ek);

export default function create(ctx) {
  const { W, P, DUR, c, brow, bd } = setup(ctx, { seed: 31 });
  const X = pic(W), tara = member(W, "Tara"), rule = dock(W), step = dock(W), cost = dock(W), res = dock(W);
  const beads = TREE.map(() => bead(W, P.amber));
  const t11 = c("f11"), K = [[0, 10], ...[...Array(15)].map((_, j) => [c("f" + (11 + j)), 11 + j]), [c("f26"), 26]];
  const tg = c("green", 8), U = 3.6 / Math.max(...DIST); // seconds per unit of road length
  const lit = (i) => tg + 0.4 + DIST[i] * U;
  const one = D.nodes.find((n) => n.i === D.edges[0].b).i, [ox, oz] = POS[one];
  const cam = camRig([
    { t: 0, pos: [-1.2, 10.6, 14.4], look: [-1.2, 0, -0.4] },
    { t: 0.3, pos: [0, 11.6, 15.8], look: [0, 0, -0.5], d: 3 },
    { t: tg - 0.3, pos: [0, 17.0, 8.0], look: [0, 0, -1.4], d: 3.0 },
    { t: c("tara", 18) - 0.5, pos: [ox - 1.0, 9.0, oz + 10.6], look: [ox - 0.6, 0.4, oz + 0.4], d: 2.6 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const gold = ramp(t, tg - 0.3, 3, E.inOut);
    W.mood({ sun: 0.5 + 0.45 * gold, aperture: 0.0004, bloom: 0.45 + 0.2 * gold }); bd.set(t, { cloudFade: 0.7 });
    const { k } = frameAt(t, K);
    const sig = t >= tg - 0.1;
    const F = X.set(t, k, { rowOp: 1 - ramp(t, tg - 0.3, 0.5), glow: 0.1 + 0.5 * gold, badgeOp: 1,
      edge: (e) => { if (sig) { UNUSED.forEach((u) => (e[u] = { fade: 1 - 0.8 * ramp(t, tg, 1.2), weightOp: 1 - ramp(t, tg, 0.6) })); TREE.forEach((r) => (e[ek(r)] = { color: P.found, glow: 0.2 + 0.4 * ramp(t, lit(r.to) - 0.2, 0.5), weightOp: 1 })); } },
      node: (n) => { if (sig) D.nodes.forEach((v) => { const b = ramp(t, lit(v.i), 0.5, E.outBack); n[v.i] = { tint: P.found, tintK: lerp(0.35, 0.85, b), halo: b * (1 - 0.5 * ramp(t, lit(v.i) + 0.6, 0.6)), haloColor: P.found, lift: 0.25 * Math.sin(Math.PI * clamp((t - lit(v.i)) / 0.5)) }; }); } });
    TREE.forEach((r, j) => { const t0 = lit(r.from), t1 = lit(r.to), u = clamp((t - t0) / (t1 - t0)), on = sig && t >= t0 && t <= t1 + 0.25 ? 1 : 0, road = X.gv.roads[ek(r)];
      beads[j].set(on ? road.at(r.from === r.a ? u : 1 - u) : null, on); });
    rule.set(ruleHtml(P, F.at), 960, 120, win(t, 0.2, t11 - 0.2, 0.3), { ay: 0 });
    step.set(stepHtml(P, k), 960, 120, win(t, t11 - 0.1, c("f26") + 0.1, 0.3), { ay: 0 });
    res.set(lineHtml(P, `cheapest from ${mono(String(SRC), P.ink, 60)}: <span style="color:${P.foundInk}">green roads</span>`, P.found), 960, 120, win(t, c("f26") + 0.2, c("cost") - 0.2, 0.35), { ay: 0 });
    cost.set(costHtml(P), 960, 120, win(t, c("cost"), 1e9, 0.35), { ay: 0 });
    tara.set({ x: ox - 1.8, z: oz + 1.4, face: 1, scale: 1.4, fade: ramp(t, c("tara") - 1.4, 0.5), nameOp: win(t, c("tara") - 0.8, 1e9, 0.3), hop: talk(t, c("tara"), DUR) });
  }
  return { W, frame };
}
