// s05 "Build the lists": the Stage's lists track (data.js lists.frames, from data/lists/trace.json, 17 frames) on the
// lesson's five-node graph. Edge 0-1 glows coral, 1 drops into row 0, then 0 into row 1 ('both ways'); then the rest at
// speed. Counters 'edges stored' and 'list entries' climb to 5 and 10. Row 3 ends 1, 2, 4.
import { E, ramp, win, lerp, clamp, camRig, pin, pill } from "./lib.js";
import { setup, graphView, layout, docked, cardHtml, cap, counters } from "./valley.js";
import { frameAt } from "./run.js";
import D from "./data.js";

const F = D.lists.frames, S = D.shape;

export default function create(ctx) {
  const { W, P, DUR, c, brow, bd } = setup(ctx, { seed: 51 });
  const pos = layout(S, { sx: 1.75, sz: 2.2, cx: -2.6, cz: 0.2 });
  const gv = graphView(W, S, { pos, houses: 2 });
  const lists = docked(W), cnt = counters(W), step = docked(W);
  const pBoth = pill(W, "both ways", { size: 50, color: P.coralInk });

  const fast0 = c("every", 16), fast1 = c("five", 21);
  const FT = [0.2, c("first", 5), c("into0", 7), c("into1", 11)];
  for (let i = 4; i < 16; i++) FT.push(lerp(fast0, fast1 - 0.3, (i - 4) / 12));
  FT.push(fast1);
  const cam = camRig([
    { t: 0, pos: [-0.4, 9.6, 10.8], look: [-0.4, 0, -0.2] },
    { t: 0.1, pos: [-0.4, 9.2, 10.4], look: [-0.4, 0, -0.2], d: 6 },
    { t: c("first", 5) - 0.3, pos: [-2.2, 7.6, 8.6], look: [-2.0, 0, -0.6], d: 1.8 },
    { t: fast0 - 0.3, pos: [-0.4, 9.6, 10.8], look: [-0.4, 0, -0.2], d: 2.0 },
  ]);

  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.3, aperture: 0.0003, bloom: 0.4 }); bd.set(t, { cloudFade: 0.6 });
    const f = frameAt(FT, t), fr = F[f], pf = f ? F[f - 1] : fr;
    const edge = {}, node = {};
    S.edges.forEach((e) => { const k = `${e.a}-${e.b}`, r = fr.roles[k]; edge[k] = r === "discarded" ? { fade: 0.3 } : r === "focus" ? { color: P.coral, glow: 0.35 } : {}; });
    if (fr.edge) { const [a, b] = fr.edge.split("-").map(Number); node[a] = { tint: P.coral, tintK: 0.5 }; node[b] = { tint: P.coral, tintK: 0.5 }; }
    gv.set({ edge, node, houses: 0, t, refDist: 12 });
    // the neighbour lists, docked right; the newest entry pops in coral
    const rowHtml = (i, l) => {
      const added = l.length > (pf.lists[i]?.length ?? 0) && f > 0;
      return `<div style="display:flex;align-items:center;gap:10px;margin-top:${i ? 8 : 0}px;min-height:76px">
        <div style="width:64px;font-family:'JetBrains Mono',monospace;font-size:52px;font-weight:700;color:${P.ink3}">${i}</div>
        ${l.map((v, j) => { const hot = added && j === l.length - 1; return `<div style="width:72px;height:72px;border-radius:12px;display:flex;align-items:center;justify-content:center;font-family:'JetBrains Mono',monospace;font-size:52px;font-weight:700;color:${hot ? "#fff" : P.ink};background:${hot ? P.coral : P.raised};border:2px solid ${hot ? P.coral : P.edge}">${v}</div>`; }).join("")}</div>`;
    };
    lists(cardHtml(P, `${cap(P, "neighbour lists")}<div style="margin-top:8px">${fr.lists.map((l, i) => rowHtml(i, l)).join("")}</div>`, { align: "left", pad: "14px 26px" }), 1880, 290, ramp(t, 0.2, 0.4), { ax: -100 });
    const done = f === F.length - 1;
    cnt([["edges stored", fr.stored, done ? P.foundInk : P.ink], ["list entries", fr.entries, done ? P.foundInk : P.ink]], ramp(t, 0.3, 0.4), { x: 70, y: 130, ax: 0, vsize: 68, minW: 300, edge: done ? P.found : P.rule });
    const line = fr.edge ? `edge <span style="color:${P.coralInk}">${fr.edge}</span>` : done ? `${fr.stored} edges → ${fr.entries} entries` : "every list starts empty";
    step(cardHtml(P, `<div style="font-family:'JetBrains Mono',monospace;font-size:54px;font-weight:650;color:${done ? P.foundInk : P.ink}">${line}</div>`, { edge: done ? P.found : P.rule, pad: "10px 32px" }), 960, 1040, ramp(t, 0.4, 0.3), { ay: -100 });
    const [x0, z0] = pos[0], [x1, z1] = pos[1];
    pin(W, pBoth, [(x0 + x1) / 2 - 0.6, 0.6, (z0 + z1) / 2 - 0.8], win(t, c("both", 10), fast0, 0.3), { refDist: 10 });
  }
  return { W, frame };
}
