// s09 "Three traps": each fails in error red, then is fixed in found green (data.js traps).
// (1) LeetCode pairs [1,0] [2,0] [3,1] [3,2] (Course Schedule II): arrows drawn a -> b give the order 3 1 2 0 (red,
//     'backwards'); flipped to b -> a they give 0 1 2 3 (green). (2) A two-way road stored once: node 3's list holds only
//     4 (red); stored from both ends: 1, 2, 4 (green). (3) Seven courses, course 6 has no rules: built from the pairs only,
//     6 of 7 come out and a false 'cycle?' flashes red; with a list for every node, 7 of 7 (green).
import { E, ramp, win, lerp, clamp, camRig, pin, pill } from "./lib.js";
import { setup, graphView, layout, docked, cardHtml, cap, counters, row } from "./valley.js";
import D from "./data.js";

const TR = D.traps;
const N4 = [{ i: 0, label: "0", col: 0, row: 1 }, { i: 1, label: "1", col: 1, row: 0 }, { i: 2, label: "2", col: 1, row: 2 }, { i: 3, label: "3", col: 2, row: 1 }];
const X1 = -16, X2 = 0, X3 = 16;

export default function create(ctx) {
  const { W, P, DUR, c, brow, bd } = setup(ctx, { seed: 91 });
  const wrong = graphView(W, { directed: true, nodes: N4, edges: TR.pairs.map(([a, b]) => ({ a, b })) }, { sx: 2.6, sz: 1.6, cx: X1 + 1.6, houses: 0 });
  const right = graphView(W, { directed: true, nodes: N4, edges: TR.pairs.map(([a, b]) => ({ a: b, b: a })) }, { sx: 2.6, sz: 1.6, cx: X1 + 1.6, houses: 0 });
  const S = D.shape, sp = layout(S, { sx: 1.6, sz: 1.8, cx: X2 - 2.0 });
  const shp = graphView(W, S, { pos: sp, houses: 0 });
  const G7 = { directed: true, nodes: [...D.layout.order, { i: 6, label: "6", col: 4.5, row: 2.4 }], edges: D.order.edges.map(([a, b]) => ({ a, b })) };
  const g7 = graphView(W, G7, { sx: 2.3, sz: 1.7, cx: X3, houses: 0 });
  const pairs = docked(W), ord = row(W, "order"), list3 = docked(W), cnt = counters(W), head = docked(W);

  const t2 = c("second", 14), t3 = c("third", 21);
  const cam = camRig([
    { t: 0, pos: [X1 + 0.6, 7.4, 9.4], look: [X1 + 0.6, 0, -1.6] },
    { cut: true, t: t2 - 0.5, pos: [X2, 7.4, 9.4], look: [X2, 0, -1.6]},
    { cut: true, t: t3 - 0.5, pos: [X3 + 1.4, 8.4, 11.2], look: [X3 + 1.4, 0, -1.2]},
  ]);

  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.3, aperture: 0.0003, bloom: 0.4 }); bd.set(t, { cloudFade: 0.6 });
    const z0 = t < t2 + 0.5 ? 1 : 0, z1 = t > t2 - 1 && t < t3 + 0.5 ? 1 : 0, z2 = t > t3 - 1 ? 1 : 0;
    // trap 1
    const fix1 = ramp(t, c("forget", 9) + 1.9, 0.6);
    const bad1 = win(t, c("arrow", 6), c("forget", 9) + 1.9, 0.4);
    wrong.set({ fade: z0 * (1 - fix1) * ramp(t, 0.1, 0.4), edge: Object.fromEntries(TR.pairs.map(([a, b]) => [`${a}-${b}`, bad1 > 0.01 ? { color: P.error, glow: 0.3 * bad1 } : {}])), t, refDist: 11 });
    right.set({ fade: z0 * fix1, edge: Object.fromEntries(TR.pairs.map(([a, b]) => [`${b}-${a}`, { color: P.found, glow: 0.3 }])), node: Object.fromEntries(TR.right.map((v) => [v, { tint: P.found, tintK: 0.5 }])), t, refDist: 11 });
    const pc = (s) => `<span style="font-family:'JetBrains Mono',monospace">[${s.join(",")}]</span>`;
    pairs(cardHtml(P, `${cap(P, "LeetCode pairs [a, b]: take b first")}<div style="font-size:52px;font-weight:650;color:${P.ink};margin-top:4px">${TR.pairs.map(pc).join(" ")}</div>`, { edge: P.coral }), 960, 96, z0 * win(t, c("pair", 2), t2 - 0.4, 0.3));
    const ordShown = fix1 > 0.5 ? TR.right : TR.wrong;
    ord(ordShown, 960, 1040, z0 * win(t, c("forget", 9), t2 - 0.4, 0.3), { cap: 4, hi: Object.fromEntries(ordShown.map((_, i) => [i, fix1 > 0.5 ? P.found : P.error])), label: fix1 > 0.5 ? "flipped: order" : "not flipped: backwards", capColor: fix1 > 0.5 ? P.foundInk : P.error, edge: fix1 > 0.5 ? P.found : P.error });
    // trap 2
    const fix2 = ramp(t, c("back2", 17) + 1.6, 0.5);
    const node2 = { 3: { tint: fix2 > 0.5 ? P.found : P.error, tintK: 0.6, halo: 1, haloColor: fix2 > 0.5 ? P.found : P.error } };
    const edge2 = {}; S.edges.forEach((e) => { if (e.a === 3 || e.b === 3) edge2[`${e.a}-${e.b}`] = { color: fix2 > 0.5 ? P.found : e.b === 3 ? P.error : undefined, glow: 0.25 }; });
    shp.set({ fade: z1 * ramp(t, t2 - 0.6, 0.4), node: node2, edge: edge2, t, refDist: 11 });
    const l3 = fix2 > 0.5 ? TR.both3 : TR.once3, col = fix2 > 0.5 ? P.found : P.error;
    list3(cardHtml(P, `${cap(P, fix2 > 0.5 ? "stored from both ends" : "stored once", col)}<div style="display:flex;gap:10px;align-items:center;margin-top:6px"><div style="font-family:'JetBrains Mono',monospace;font-size:56px;font-weight:700;color:${P.ink3};width:60px">3</div>${l3.map((v) => `<div style="width:76px;height:76px;border-radius:12px;display:flex;align-items:center;justify-content:center;font-family:'JetBrains Mono',monospace;font-size:54px;font-weight:700;background:${col};color:#fff">${v}</div>`).join("")}</div>${fix2 > 0.5 ? "" : `<div style="font-size:44px;font-weight:600;color:${P.error};margin-top:6px">3 can't find 1 or 2</div>`}`, { edge: col, bw: 3, align: "left", pad: "14px 30px" }), 1860, 260, z1 * win(t, c("once2", 15), t3 - 0.4, 0.3), { ax: -100 });
    // trap 3
    const fix3 = ramp(t, c("lonely", 27) + 1.8, 0.5);
    const n7 = {}; if (fix3 < 0.5) n7[6] = { fade: 0.12 + 0.08 * Math.sin(t * 5) }; else n7[6] = { tint: P.found, tintK: 0.6, halo: 1, haloColor: P.found };
    if (fix3 > 0.5) D.order.result.forEach((v) => (n7[v] = { tint: P.found, tintK: 0.4 }));
    g7.set({ fade: z2 * ramp(t, t3 - 0.6, 0.4), node: n7, t, refDist: 12 });
    const out = fix3 > 0.5 ? TR.lonely.fixed.length : TR.lonely.missing;
    cnt([["courses out", `${out} of ${TR.lonely.n}`, fix3 > 0.5 ? P.foundInk : P.error], ...(fix3 > 0.5 ? [] : [["looks like", "cycle?", P.error]])], z2 * win(t, c("norules", 22), DUR + 1, 0.3), { y: 130, vsize: 64, minW: 320, edge: fix3 > 0.5 ? P.found : P.error });
    head(cardHtml(P, `<div style="font-size:52px;font-weight:650;color:${P.ink}">${["1 · flip the pair", "2 · two-way needs both lists", "3 · every node gets a list"][t < t2 ? 0 : t < t3 ? 1 : 2]}</div>`, { pad: "10px 30px" }), 960, 96, (t < t2 ? 0 : 1) * ramp(t, t2, 0.3));
  }
  return { W, frame };
}
