// s05 "Every road, twice" (frames 7-16), the SIGNATURE: fast-forward frames 7-15 with the step counter (edges 1-3, 2-3,
// 3-4, two entries each), done on 16 (5 edges stored, 10 entries). Then the picture folds back into the valley at golden
// hour and the camera glides low along the roads: two lantern beads leave both ends of every road at once and cross in
// the middle (one entry from each end); as they land, each village's signpost fills with its list from the trace.
// Cost card (O(V + E) time and space). Tara reads village 3's signpost.
import { setup, member, talk, camRig, fposAt, ffKeys, win, ramp, clamp, E, dock, ruleHtml, stepHtml, costHtml, lineHtml, mono, bead, G, D, LAST, ek } from "./gk.js";
import { pic, signposts, POS, MID } from "./adj.js";

export default function create(ctx) {
  const { W, P, DUR, c, brow, bd } = setup(ctx, { seed: 12 });
  const X = pic(W), S = signposts(W), tara = member(W, "Tara"), rule = dock(W), step = dock(W), cost = dock(W), res = dock(W);
  const beads = G.edges.flatMap(() => [bead(W, P.amber), bead(W, P.amber)]);
  const t7 = c("f7"), FF = ffKeys(7, 15, t7, t7 + 8 * 0.45);
  const tw = c("twice", 6), fold = ramp; // the fold starts on "every road is stored once from each end"
  const t3 = D.nodes[3].i, [x3, z3] = POS[t3];
  const cam = camRig([
    { t: 0, pos: [MID[0] + 2.4, 12.0, 11.8], look: [MID[0] + 2.4, 0, -1.4] },
    { t: tw - 0.4, pos: [MID[0] - 4.2, 6.8, 11.0], look: [MID[0] + 0.4, 0.4, -0.2], d: 3.2 },
    { t: tw + 3.0, pos: [MID[0] + 3.4, 6.6, 11.2], look: [MID[0] + 0.2, 0.4, -0.4], d: 5.0 },
    { t: c("tara", 20) - 0.6, pos: [x3 + 0.6, 6.4, z3 + 10.4], look: [x3 - 0.2, 0.6, z3 + 1.4], d: 2.6 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const gold = ramp(t, tw - 0.4, 3, E.inOut);
    W.mood({ sun: 0.55 + 0.4 * gold, aperture: 0.0004, bloom: 0.45 + 0.15 * gold }); bd.set(t, { cloudFade: 0.7 });
    const fp = fposAt(t, [[0, 6], ...FF, [c("f16"), 16]], 0.3);
    const w = fold(t, tw - 0.2, 1.4, E.inOut);
    const F = X.set(t, fp, { world: w, houses: w > 0.5 ? 1 : 0, glow: 0.1 + 0.4 * gold, listOp: 1 - ramp(t, tw - 0.2, 0.6) });
    rule.set(ruleHtml(P, F.at), 900, 130, win(t, 0.2, c("f16") - 0.1, 0.3), { ay: 0 });
    step.set(stepHtml(P, F.i), 900, 1040, win(t, t7 - 0.1, c("f16") + 0.2, 0.3), { ay: -100 });
    res.set(lineHtml(P, `${mono(String(LAST.vars.stored), P.ink, 64)} edges <span style="color:${P.ink3}">→</span> ${mono(String(LAST.vars.entries), P.foundInk, 64)} entries`, P.found), 960, 1040, win(t, c("f16") + 0.3, 1e9, 0.35), { ay: -100 });
    cost.set(costHtml(P), 960, 130, win(t, c("cost"), 1e9, 0.35), { ay: 0 });
    // the beads: both ends of every road at once, staggered road by road; a signpost fills when its last bead lands
    const land = {};
    G.edges.forEach((e, k) => {
      const t0 = tw + 0.6 + 0.55 * k, u = ramp(t, t0, 1.3, E.inOut), on = win(t, t0, t0 + 1.5, 0.2), r = X.gv.roads[ek(e)];
      beads[2 * k].set(on > 0.01 ? r.at(u) : null, on); beads[2 * k + 1].set(on > 0.01 ? r.at(1 - u) : null, on);
      land[e.a] = Math.max(land[e.a] ?? 0, t0 + 1.3); land[e.b] = Math.max(land[e.b] ?? 0, t0 + 1.3);
    });
    S.forEach((s, k) => {
      const i = D.nodes[k].i, tl = land[i], pop = ramp(t, tl, 0.5, E.outBack), hot = i === t3 ? win(t, c("tara"), 1e9, 0.4) : 0;
      s.set({ fade: w, labelOp: ramp(t, tl, 0.3), pop, glow: hot, hot, label: `→ ${LAST.lists[i].join(" ")}` });
    });
    tara.set({ x: x3 - 1.3, z: z3 + 1.7, face: 1, scale: 1.4, fade: ramp(t, c("tara") - 1.4, 0.5), nameOp: win(t, c("tara") - 0.8, 1e9, 0.3), hop: talk(t, c("tara"), DUR) });
    void clamp;
  }
  return { W, frame };
}
