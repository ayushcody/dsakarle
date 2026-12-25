// s11 "A quiet clinic": late evening, windows warm, the benches nearly empty, the door lamp glowing. Three recap lines
// and both tool cards in Tara's satchel. Self-test (data.js selftest): a nine-card heap array, index 3 in coral; "where are
// the children of index 3?" After the held pause, arcs land on cells 7 and 8 (found green): 2 x 3 + 1 = 7, 2 x 3 + 2 = 8.
// End card: "Step through it yourself", Stage track "Push (sift up)".
import { E, ramp, win, lerp, clamp, camRig, tag, hud, text, tara as mkTara, arjun as mkArjun } from "./lib.js";
import { setup, room, shelf, bench, person, heapView, tools, counters, docked, cardHtml } from "./clinic.js";
import D from "./data.js";

const LINES = [["l1", "Every parent ≤ its children: best on top"], ["l2", "Push climbs up, pop sinks down"], ["l3", "The tree is just an array"]];
const ST = D.selftest;

export default function create(ctx) {
  const { W, P, DUR, c, brow, bd } = setup(ctx, { seed: 41 });
  const theme = ctx.theme;
  const rm = room(W), sh = shelf(W, { w: 11 });
  const bn = bench(W, { w: 5 }), pp = [person(W, 1), person(W, 4)];
  const H = heapView(W, 9, { gap: 1.12, w: 0.95, h: 0.95, size: 72, ay: 1.0 });
  const T = mkTara(W, { lantern: true }), A = mkArjun(W, { lantern: false });
  const tl = tools(W);
  const lines = LINES.map(([, s], i) => tag(W, `<span style="font-family:'JetBrains Mono',monospace;color:${P.coral};margin-right:22px">${i + 1}</span>${s}`, { size: 50, weight: 600, color: P.ink, style: `background:${theme === "dark" ? "rgba(18,17,16,.8)" : "rgba(250,250,249,.9)"};padding:8px 22px;border-radius:14px` }));
  const q = docked(W), eq = docked(W);
  const end = tag(W, "", { size: 40 });
  const mark = tag(W, `<span style="font-family:Fraunces,Georgia,serif;font-weight:600;font-size:44px;color:${P.ink}">DSA <span style="color:${P.coral}">Karle</span></span>`, { size: 40 });

  const test = c("test", 20), ans = c("ans", 28), turn = c("turn", 36);
  const cam = camRig([
    { t: 0, pos: [-2.0, 3.4, 13.6], look: [-1.6, 2.0, -0.5] },
    { t: 0.1, pos: [-1.2, 3.6, 13.8], look: [-1.0, 2.0, -0.5], d: test },
    { t: test - 0.5, pos: [0, 3.4, 10.8], look: [0, 1.6, 0.6], d: 2.2 },
    { t: turn - 0.6, pos: [0, 4.0, 12.4], look: [0, 1.8, 0.4], d: 2.4 },
  ]);

  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const eve = ramp(t, 0.1, 6, E.inOutSine);
    W.mood({ sun: lerp(0.8, 1, eve), storm: 0.25 * eve, aperture: 0.0005, bloom: 0.55 }); bd.set(t, { cloudFade: 0.5, dark: 0.2 * eve });
    rm.set({ z: -3, glow: 0.7 + 0.3 * eve, door: 0.35 });
    sh.set({ z: 0.7, y: 0.25 });
    bn.set({ x: -6.8, z: -1.2 }); pp.forEach((p, i) => p.set({ x: -7.8 + i * 1.9, y: 0.5, z: -1.15, face: 1, scale: 1.2, fade: 1, refDist: 12 }));
    // recap
    LINES.forEach(([k], i) => hud(lines[i], 96, 150 + i * 92, win(t, c(k, 1e9), test - 0.4, 0.4)));
    tl(t, [-10, -10], { always: true, op: 1 - ramp(t, turn, 0.4) });
    // self-test
    const k = ramp(t, ans, 0.8, E.out), done = t >= c("eight", ans + 3);
    const tint = { 3: P.coral };
    if (t >= c("seven", ans + 1.5)) tint[7] = P.found;
    if (done) tint[8] = P.found;
    H.set({ cells: ST.heap, tree: 0, arr: 1, tint, ashow: ST.heap.map((_, i) => clamp(ramp(t, 0.2 + i * 0.06, 0.5, E.outBack))), refDist: 11,
      arcs: t >= ans ? [[3, 7, P.found, k], [3, 8, P.found, ramp(t, ans + 0.3, 0.8, E.out)]] : [], idxOp: 1 });
    q(cardHtml(P, `<div style="font-size:30px;font-weight:600;letter-spacing:0.1em;text-transform:uppercase;color:${P.ink3}">self-test</div><div style="font-size:56px;font-weight:650;color:${P.ink}">Children of index <span style="color:${P.coralInk}">3</span>?</div><div style="font-size:44px;color:${t >= ans ? P.foundInk : P.coralInk}">${t >= ans ? "indexes 7 and 8" : `<span style="opacity:${win(t, c("pause", 1e9), ans, 0.3).toFixed(2)}">pause and work it out</span>`}</div>`, { edge: t >= ans ? P.found : P.coral }), 960, 110, win(t, test, turn - 0.3, 0.4));
    eq(cardHtml(P, `<div style="font-family:'JetBrains Mono',monospace;font-size:56px;font-weight:700;color:${P.ink}">2×3+1 = <span style="color:${P.foundInk}">7</span> &nbsp; 2×3+2 = <span style="color:${done ? P.foundInk : P.ink3}">8</span></div>`, { edge: P.found }), 960, 860, win(t, c("seven", ans + 1.5), turn - 0.3, 0.4));
    T.set({ x: -5.9, z: 1.9, face: 1, scale: 1.5, fade: 1, glow: eve, refDist: 10, hop: 0.12 * Math.max(0, Math.sin((t - test) * 7)) * win(t, test, test + 1.4, 0.2) });
    A.set({ x: 5.9, z: 1.9, face: -1, scale: 1.5, fade: 1, refDist: 10 });
    // end card
    const endK = ramp(t, turn, 0.7);
    text(end, `<div style="text-align:center;background:${theme === "dark" ? "rgba(18,17,16,.86)" : "rgba(250,250,249,.9)"};padding:40px 90px;border-radius:28px;box-shadow:0 24px 70px rgba(0,0,0,.22)"><div style="font-size:112px;font-weight:700;letter-spacing:-0.03em;color:${P.coralInk}">Your turn.</div>
      <div style="font-size:52px;color:${P.ink};margin-top:10px">Step through it yourself</div>
      <div style="display:inline-block;margin-top:26px;background:${P.raised};border:3px solid ${P.teal};border-radius:16px;padding:12px 34px;font-size:46px;font-weight:650;color:${P.ink}">Stage track: <span style="color:${P.teal}">Push (sift up)</span></div></div>`);
    hud(end, 960, 500, endK, { ax: -50, ay: -50, scale: lerp(0.94, 1, ramp(t, turn, 0.7, E.out)) });
    hud(mark, 1824, 1010, endK, { ax: -100, ay: -100 });
  }
  return { W, frame };
}
