// s10 "Spot it": two trays at the valley crossroads. 'reach for it' (found green) takes the lesson's examples
// (data.js spot.use: Course Schedule, Course Schedule II, Find the Town Judge); 'not this' (error red) takes the lesson's
// recognise.notWhen cases: 'one parent each: a tree', 'only look up by key: a hash map', 'count islands: BFS & DFS'.
import { E, ramp, win, lerp, clamp, camRig, pin, bar, tag, hud, text, tara as mkTara, arjun as mkArjun } from "./lib.js";
import { setup, graphView, layout, dark } from "./valley.js";
import D from "./data.js";

const NOT = ["one parent each: a tree", "only look up by key: hash map", "count islands: BFS &amp; DFS"];

export default function create(ctx) {
  const { W, P, DUR, c, brow, bd } = setup(ctx, { seed: 101 });
  const G = { directed: true, nodes: D.layout.order, edges: D.order.edges.map(([a, b]) => ({ a, b })) };
  const gv = graphView(W, G, { pos: layout(G, { cz: -4.5 }), houses: 2 });
  const panels = [P.found, P.error].map((col) => tag(W, `<div style="width:720px;height:560px;border-radius:24px;background:${W.P.ink === "#F5F5F4" ? "rgba(27,26,24,.9)" : "rgba(255,255,255,.9)"};border:3px solid ${col}"></div>`, { size: 40 }));
  const heads = [["reach for it", P.found], ["not this", P.error]].map(([s, col]) => tag(W, `<div style="font-size:44px;font-weight:700;letter-spacing:0.06em;text-transform:uppercase;color:#fff;background:${col};padding:8px 26px;border-radius:14px">${s}</div>`, { size: 40 }));
  const mk = (s, col) => tag(W, `<div style="background:${P.raised};border:3px solid ${col};border-radius:16px;padding:10px 22px;font-size:44px;font-weight:650;color:${P.ink};box-shadow:0 12px 34px rgba(0,0,0,.18)">${s}</div>`, { size: 40 });
  const use = D.spot.use.map((s) => mk(s, P.found)), not = NOT.map((s) => mk(s, P.error));
  const T = mkTara(W, { lantern: false }), A = mkArjun(W, { lantern: false });
  const cam = camRig([
    { t: 0, pos: [0, 5.6, 11.6], look: [0, 0.6, -1.0] },
    { t: 0.1, pos: [0, 5.4, 11.0], look: [0, 0.6, -1.0], d: 10 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.45, aperture: 0.0004, bloom: 0.45 }); bd.set(t, { cloudFade: 0.7 });
    gv.set({ houses: 1, glow: 0.2, t, refDist: 14, fade: 0.35 });
    panels.forEach((el, i) => hud(el, i ? 1420 : 500, 150, ramp(t, (i ? c("tree", 9) : c("cs", 2)) - 0.5, 0.4), { ax: -50, ay: 0 }));
    hud(heads[0], 500, 180, ramp(t, c("cs", 2) - 0.5, 0.4), { ax: -50 }); hud(heads[1], 1420, 180, ramp(t, c("tree", 9) - 0.5, 0.4), { ax: -50 });
    const ut = [c("cs", 2), c("cs2", 3.5), c("judge", 5)], nt = [c("tree", 9), c("key", 12), c("islands", 15)];
    use.forEach((el, i) => { const k = ramp(t, ut[i] - 0.1, 0.55, E.outBack); hud(el, 500, lerp(250 + i * 120, 300 + i * 120, clamp(k)), clamp(k * 3), { ax: -50, scale: lerp(0.9, 1, clamp(k)) }); });
    not.forEach((el, i) => { const k = ramp(t, nt[i] - 0.1, 0.55, E.outBack); hud(el, 1420, lerp(250 + i * 120, 300 + i * 120, clamp(k)), clamp(k * 3), { ax: -50, scale: lerp(0.9, 1, clamp(k)) }); });
    T.set({ x: -6.6, z: 2.6, face: 1, scale: 1.5, fade: 1, refDist: 10 });
    A.set({ x: 6.6, z: 2.6, face: -1, scale: 1.5, fade: 1, refDist: 10 });
  }
  return { W, frame };
}
