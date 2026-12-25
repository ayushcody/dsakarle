// s11 "The map is done": golden dusk, lanterns lit in all six villages, every road drawn; the order 0 1 2 3 4 5 lights
// found green village by village. Three recap lines dock top right, both tool cards sit in the satchel. Tara's self-test
// (data.js selftest, Course Schedule II): four courses with arrows 0->1, 0->2, 1->3, 2->3 and locks 0 1 1 2; held pause;
// the answer 0 1 2 3, then 0 2 1 3 too. End card: 'Step through it yourself: Course order'.
import { E, ramp, win, lerp, clamp, camRig, pin, pill, tag, hud, text, tara as mkTara, arjun as mkArjun } from "./lib.js";
import { setup, graphView, layout, docked, cardHtml, cap, tools, row } from "./valley.js";
import D from "./data.js";

const G = { directed: true, nodes: D.layout.order, edges: D.order.edges.map(([a, b]) => ({ a, b })) };
const N4 = [{ i: 0, label: "0", col: 0, row: 1 }, { i: 1, label: "1", col: 1, row: 0 }, { i: 2, label: "2", col: 1, row: 2 }, { i: 3, label: "3", col: 2, row: 1 }];
const ST = D.selftest;

export default function create(ctx) {
  const { W, P, DUR, c, brow, bd } = setup(ctx, { seed: 111 });
  const gv = graphView(W, G, { pos: layout(G), houses: 2 });
  const st = graphView(W, { directed: true, nodes: N4, edges: ST.edges.map(([a, b]) => ({ a, b })) }, { sx: 2.8, sz: 1.8, cx: 14, houses: 0, locks: true });
  const recap = docked(W), q = docked(W), r1 = row(W, "order"), r2 = row(W, "also valid"), end = docked(W);
  const T = mkTara(W, { lantern: false }), A = mkArjun(W, { lantern: false });
  const tl = tools(W);

  const test = c("tara", 22), ans = c("ans", 30);
  const cam = camRig([
    { t: 0, pos: [-0.5, 8.8, 13.4], look: [-0.5, 0, -1.0] },
    { t: 0.1, pos: [-0.5, 9.2, 13.8], look: [-0.5, 0, -1.0], d: 10 },
    { t: test - 0.6, pos: [14, 7.2, 9.4], look: [14, 0, -1.2], d: 4.39 },
    { t: c("now", 38) - 0.4, pos: [7, 11.5, 17.0], look: [7, 0, -2.0], d: 2.4 },
  ]);
  const LINES = ["nodes + edges, one list per node", "no locks? take it, erase its roads", "all out = an order; else a cycle"];
  const lt = () => [c("l1", 2), c("l2", 6), c("l3", 11)];

  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const dusk = ramp(t, 0, 12, E.inOut);
    W.mood({ sun: lerp(0.5, 0.95, dusk), aperture: 0.0004, bloom: 0.6 }); bd.set(t, { cloudFade: 0.7 });
    const node = {}; D.order.result.forEach((v, i) => { const k = ramp(t, c("l2", 6) + i * 0.45, 0.4); if (k > 0) node[v] = { tint: P.found, tintK: 0.55 * k }; });
    const edge = {}; G.edges.forEach((e) => (edge[`${e.a}-${e.b}`] = t > c("l3", 11) ? { color: P.found, glow: 0.2 } : {}));
    gv.set({ node, edge, houses: 1, glow: 0.4 + 0.6 * dusk, t, refDist: 13 });
    const L = lt();
    recap(cardHtml(P, `${cap(P, "recap")}${LINES.map((s, i) => `<div style="font-size:46px;font-weight:650;color:${P.ink};margin-top:6px;opacity:${(i ? ramp(t, L[i], 0.4) : 1).toFixed(2)}">${s}</div>`).join("")}`, { align: "left", pad: "14px 30px" }), 1860, 110, win(t, L[0], test - 0.6, 0.3), { ax: -100 });
    tl(t, [0, 0], { always: true, op: win(t, 0.2, test - 0.8, 0.3) });
    // the self-test: four courses, locks 0 1 1 2
    const sf = win(t, test - 0.8, c("now", 38) - 0.2, 0.4);
    const sn = {}; if (t > ans) ST.orders[0].forEach((v) => (sn[v] = { tint: P.found, tintK: 0.55 }));
    st.set({ fade: sf, node: sn, badge: Object.fromEntries(ST.indeg.map((d, i) => [i, `in ${d}`])), lock: Object.fromEntries(ST.indeg.map((d, i) => [i, t > ans ? 0 : d])), t, refDist: 11 });
    q(cardHtml(P, `<div style="font-size:54px;font-weight:700;color:${P.coralInk}">Your turn: what's the order?</div>`, { edge: P.coral, bw: 3 }), 960, 96, win(t, c("what", 27), ans, 0.3));
    r1(t > ans ? ST.orders[0] : [], 640, 1040, win(t, ans - 0.2, c("now", 38) - 0.2, 0.3), { cap: 4, hi: Object.fromEntries(ST.orders[0].map((_, i) => [i, P.found])), edge: P.found });
    r2(t > c("too", 32) ? ST.orders[1] : [], 1280, 1040, win(t, c("too", 32) - 0.2, c("now", 38) - 0.2, 0.3), { cap: 4, hi: Object.fromEntries(ST.orders[1].map((_, i) => [i, P.found])), edge: P.found });
    // the end card
    end(cardHtml(P, `${cap(P, "your turn")}<div style="font-size:72px;font-weight:700;color:${P.ink};margin-top:4px">Step through it yourself</div><div style="display:inline-block;margin-top:14px;font-size:50px;font-weight:650;color:#fff;background:${P.coral};padding:10px 34px;border-radius:999px">Course order ▸</div>`, { edge: P.coral, bw: 3, pad: "26px 60px" }), 960, 330, win(t, c("now", 38), DUR + 1, 0.5));
    const hop = 0.13 * Math.max(0, Math.sin((t - test) * 7)) * win(t, test, test + 1.3, 0.2);
    T.set({ x: t > test - 1 ? 9.0 : -6.2, z: t > test - 1 ? 0.2 : 3.0, face: 1, scale: 1.5, fade: 1, refDist: 10, hop });
    A.set({ x: 7.4, z: 3.0, face: -1, scale: 1.5, fade: t > test - 1 ? 0 : 1, refDist: 11 });
  }
  return { W, frame };
}
