// s03 "Roads between villages" (the idea, in the world). SIGNATURE part 1: roads draw themselves across the valley
// between the six villages (data.js world): two-way roads, one-way roads with arrowheads, a toll road ('costs more'),
// and a loop that a teal bead runs round. Arjun asks; the one-way road 1 -> 4 glows coral, '1 before 4'. The click
// sentence docks at the bottom; village 1's signpost shows its list (1: 0, 3, 4).
import { E, ramp, win, lerp, clamp, camRig, pin, pill, arjun as mkArjun, tara as mkTara } from "./lib.js";
import { setup, graphView, layout, docked, cardHtml, cap, bead } from "./valley.js";
import D from "./data.js";

const G = { directed: false, nodes: D.layout.order, edges: D.world.edges.map((e) => ({ ...e, w: e.a === D.world.toll[0] && e.b === D.world.toll[1] ? "costs more" : undefined })) };

export default function create(ctx) {
  const { W, P, DUR, c, brow, bd } = setup(ctx, { seed: 33 });
  const pos = layout(G);
  const gv = graphView(W, G, { pos, houses: 2 });
  const A = mkArjun(W, { lantern: false }), T = mkTara(W, { lantern: false });
  const ring = bead(W, P.teal);
  const pBefore = pill(W, `1 <span style="color:${P.coralInk}">before</span> 4`, { size: 50, color: P.ink });
  const pTree = pill(W, "no top village", { size: 46, color: P.ink2 });
  const sign = pill(W, "", { size: 50, font: "mono", color: P.ink, style: `border:3px solid ${P.indigo}` });
  const click = docked(W), click2 = docked(W);

  const two = [["0-1", "both", 0], ["0-2", "both", 0.25], ["3-5", "both", 0.5]];
  const one = [["1-3", "oneway", 0], ["1-4", "oneway", 0.25], ["4-5", "oneway", 0.5]];
  const loopKeys = D.world.loop.map(([a, b]) => `${a}-${b}`);
  const cam = camRig([
    { t: 0, pos: [0, 7.0, 12.8], look: [0, 0.2, -0.4] },
    { t: 0.1, pos: [0, 8.6, 12.6], look: [0, 0, -0.2], d: 7 },
    { t: c("arjun", 18) - 0.4, pos: [0.2, 7.0, 10.6], look: [0.0, 0.2, 0.2], d: 2.0 },
    { t: c("idea", 27) - 0.4, pos: [0, 9.6, 13.4], look: [0, 0, 0.6], d: 2.2 },
  ]);

  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.35, aperture: 0.0004, bloom: 0.45 }); bd.set(t, { cloudFade: 0.8 });
    const edge = {};
    two.forEach(([k, cue, d]) => (edge[k] = { p: ramp(t, c(cue, 2) + d, 1.1, E.inOut) }));
    one.forEach(([k, cue, d]) => (edge[k] = { p: ramp(t, c(cue, 5) + d, 1.1, E.inOut) }));
    const tk = `${D.world.toll[0]}-${D.world.toll[1]}`;
    edge[tk] = { p: ramp(t, c("cost", 7), 1.1), color: P.amber, glow: 0.15, weightOp: win(t, c("cost", 7) + 0.9, c("tree", 10), 0.3) };
    // the loop glows teal while the bead runs round it
    const lp = win(t, c("loop", 12), c("arjun", 18) - 0.3, 0.4);
    loopKeys.forEach((k) => { if (lp > 0.01) edge[k] = { ...edge[k], color: P.teal, glow: 0.25 * lp }; });
    // 1 -> 4 is the rule: coral from Arjun's line to the end of "one comes before four"
    const rule = win(t, c("oneroad", 20), c("idea", 27), 0.3);
    if (rule > 0.01) edge["1-4"] = { ...edge["1-4"], color: P.coral, glow: 0.3 * rule };
    const node = {};
    if (rule > 0.01) { node[1] = { tint: P.coral, tintK: 0.6 * rule, halo: rule }; node[4] = { tint: P.coral, tintK: 0.6 * rule, halo: rule }; }
    const lst = win(t, c("list", 35), DUR + 1, 0.4);
    if (lst > 0.01) node[1] = { tint: P.indigo, tintK: 0.6 * lst, halo: lst, haloColor: P.indigo };
    gv.set({ edge, node, houses: 1, glow: 0.2, t, refDist: 13 });
    // bead around the loop 0 -> 1 -> 4 -> 2 -> 0
    if (lp > 0.01) {
      const seq = [["0-1", 0], ["1-4", 0], ["2-4", 1], ["0-2", 1]]; // [road, reversed]
      const u = ((t - c("loop", 12)) * 0.55) % 1, q = Math.floor(u * 4), k = u * 4 - q, [rk, rev] = seq[q];
      ring.set(gv.roads[rk].at(rev ? 1 - k : k), lp);
    } else ring.set(null);
    const [x1, z1] = pos[1], [x4, z4] = pos[4];
    pin(W, pBefore, [(x1 + x4) / 2 + 1.4, 0.5, (z1 + z4) / 2 - 0.4], win(t, c("before", 24), c("idea", 27), 0.3), { refDist: 11 });
    pin(W, pTree, [0, 0.6, -3.9], win(t, c("tree", 10), c("loop", 12) + 0.6, 0.3), { refDist: 12 });
    sign.innerHTML = `1 <span style="color:${P.ink3}">→</span> ${D.world.lists[1].join(", ")}`;
    pin(W, sign, [x1, 1.3, z1 - 0.9], lst, { refDist: 10 });
    click(cardHtml(P, `${cap(P, "the idea")}<div style="font-size:54px;font-weight:650;color:${P.ink}">A graph: things + the <span style="color:${P.coralInk}">links</span> between them</div>`, { edge: P.coral, bw: 3 }), 960, 1040, win(t, c("idea", 27), c("store", 33) + 0.2, 0.4), { ay: -100 });
    const cs = win(t, c("store", 33) + 0.2, DUR + 1, 0.4);
    click2(cardHtml(P, `<div style="font-size:54px;font-weight:650;color:${P.ink}">One <span style="color:${P.indigo}">list</span> per node</div>`, { edge: P.indigo, bw: 3 }), 960, 1040, cs, { ay: -100 });
    // Arjun at the crossroads between 1 and 4; Tara watches from the left
    A.set({ x: lerp(x1, x4, 0.5) - 1.9, z: (z1 + z4) / 2 + 1.0, face: 1, scale: 1.45, fade: ramp(t, c("arjun", 18) - 1.2, 0.5), refDist: 10, hop: 0.08 * Math.max(0, Math.sin((t - c("arjun", 18)) * 6)) * win(t, c("arjun", 18), c("arjun", 18) + 1, 0.2) });
    T.set({ x: -7.6, z: 2.6, face: 1, scale: 1.45, fade: 1, refDist: 11 });
  }
  return { W, frame };
}
