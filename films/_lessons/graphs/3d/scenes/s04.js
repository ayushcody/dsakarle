// s04 "Name it: nodes and edges": the valley morphs into the lesson page's picture (data.js shape, from the topic's
// shape scene): five nodes 0-4 and five edges, 'deg' badges, node 3 in coral ('degree 3: three neighbours'),
// 'an edge: one road' on edge 0-1. Then 'the same graph as lists' docks on the right (row i: the neighbours of node i),
// row 3 in coral ('3's list: 1, 2, 4'), and the space line 'space: O(V + E)'.
import { E, ramp, win, lerp, clamp, camRig, pin, pill, tag, text } from "./lib.js";
import { setup, graphView, layout, docked, cardHtml, cap } from "./valley.js";
import D from "./data.js";

const S = D.shape;

export default function create(ctx) {
  const { W, P, DUR, c, brow, bd, mead } = setup(ctx, { seed: 41 });
  const pos = layout(S, { sx: 1.75, sz: 2.2, cx: -2.6, cz: 0.2 });
  const gv = graphView(W, S, { pos, houses: 2, badgeDx: 0.95 });
  const pNode = pill(W, "node", { size: 48, color: P.ink });
  const pEdge = pill(W, "an edge: one road", { size: 48, color: P.ink });
  const pDeg = pill(W, "degree 3: three neighbours", { size: 48, color: P.coralInk });
  const lists = docked(W), formula = docked(W);

  const cam = camRig([
    { t: 0, pos: [-2.6, 6.4, 11.6], look: [-2.6, 0.2, 0.2] },
    { t: 0.1, pos: [-2.6, 9.0, 9.6], look: [-2.6, 0, 0.4], d: 3.5 },
    { t: c("lists", 14) - 0.4, pos: [-0.2, 9.4, 10.6], look: [-0.2, 0, 0.6], d: 2.0 },
  ]);

  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.3, aperture: 0.0003, bloom: 0.4 }); bd.set(t, { cloudFade: 0.6 });
    // the morph: houses sink away, roads become the page's lines, badges appear
    const m = ramp(t, c("picture", 0.4), 1.6, E.inOut);
    const node = {}, edge = {};
    const n3 = win(t, c("three", 8), DUR + 1, 0.3);
    node[3] = { tint: P.coral, tintK: 0.75 * n3, halo: n3 };
    const nd = win(t, c("node", 2), c("edge", 4.5), 0.3);
    if (nd > 0.01) node[0] = { halo: nd, haloColor: P.indigo };
    const ed = win(t, c("edge", 4.5), c("three", 8), 0.3);
    edge["0-1"] = { color: ed > 0.01 ? P.coral : undefined, glow: 0.3 * ed };
    S.edges.forEach((e) => { if (e.a === 3 || e.b === 3) edge[`${e.a}-${e.b}`] = { color: n3 > 0.01 && t > c("three", 8) ? P.coral : edge[`${e.a}-${e.b}`]?.color, glow: 0.25 * n3 }; });
    const badge = {}; Object.entries(S.badges).forEach(([i, s]) => (badge[i] = s));
    gv.set({ node, edge, badge, badgeOp: ramp(t, c("degree", 10) - 0.4, 0.4), badgeColor: { 3: P.coralInk }, houses: 1 - m, glow: 0, t, refDist: 12 });
    const [x0, z0] = pos[0], [x1, z1] = pos[1], [x3, z3] = pos[3];
    pin(W, pNode, [x0, 0.5, z0 + 1.35], nd, { refDist: 11 });
    pin(W, pEdge, [(x0 + x1) / 2 - 0.5, 0.5, (z0 + z1) / 2 - 0.7], ed, { refDist: 11 });
    pin(W, pDeg, [x3, 0.5, z3 - 1.45], win(t, c("degree", 10), c("lists", 14), 0.3), { refDist: 11 });
    // the same graph as lists, docked right
    const lk = ramp(t, c("lists", 14), 0.5, E.outBack), r3 = win(t, c("reads", 17), DUR + 1, 0.3);
    const rowHtml = (i, l) => {
      const hot = i === 3 && r3 > 0.5;
      return `<div style="display:flex;align-items:center;gap:10px;margin-top:${i ? 8 : 0}px;padding:4px 8px;border-radius:12px;background:${hot ? P.coralWash : "transparent"}">
        <div style="width:64px;font-family:'JetBrains Mono',monospace;font-size:52px;font-weight:700;color:${hot ? P.coralInk : P.ink3}">${i}</div>
        ${l.map((v) => `<div style="width:72px;height:72px;border-radius:12px;display:flex;align-items:center;justify-content:center;font-family:'JetBrains Mono',monospace;font-size:52px;font-weight:700;color:${P.ink};background:${P.raised};border:2px solid ${hot ? P.coral : P.edge}">${v}</div>`).join("")}</div>`;
    };
    lists(cardHtml(P, `${cap(P, "neighbour lists")}<div style="margin-top:8px">${S.lists.map((l, i) => rowHtml(i, l)).join("")}</div>`, { align: "left", pad: "14px 26px" }), 1880, 150, clamp(lk), { ax: -100, scale: lerp(0.92, 1, clamp(lk)) });
    formula(cardHtml(P, `<div style="font-size:54px;font-weight:650;color:${P.ink}">space: <span style="font-family:'JetBrains Mono',monospace;color:${P.coralInk}">O(V + E)</span></div>`, { edge: P.coral, bw: 3 }), 960, 1040, win(t, c("space", 22), DUR + 1, 0.4), { ay: -100 });
  }
  return { W, frame };
}
