// s04 "Name it: grid and queue": the flooded field shrinks and morphs into the Stage's grid (data/bfs-grid preset:
// S..# / .#.. / ...E), labelled with the lesson page's words: start S, end E, walls (never entered), distances
// written in each cell. Then the lesson's shape picture, which is trace frame 11: popped cell 1,0 (coral, "popped:
// being expanded now"), frontier 0,2 and 2,0 (indigo, "frontier: waiting in queue"), the queue 0,2 · 2,0 with front
// and back. Docked: "dist table = visited set", "blank = not seen yet".
import { E, ramp, win, lerp, clamp, camRig, pin, pill, tara as mkTara, arjun as mkArjun } from "./lib.js";
import { setup, meadow, plot, stageGrid, queueRow, docked, cardHtml, dark } from "./valley.js";
import D from "./data.js";

const SH = D.bfs.frames[11]; // the lesson's shape picture: S 1 2 # / 1 # . . / 2 . . E, cur 1,0, queue 0,2 2,0
const KEYS = Object.keys(D.bfs.dist);

export default function create(ctx) {
  const { W, P, DUR, c, brow, bd } = setup(ctx, { seed: 27 });
  const mw = meadow(W, { laneZ: 7.5 });
  const field = plot(W, D.field.rows, { kind: "field", cx: 0, cz: -1.0, cs: 1.15, size: 50 });
  const G = stageGrid(W, D.bfs.rows, { cs: 1.75, cx: 0, cz: -1.3, size: 70 });
  const Q = queueRow(W, { n: 3, gap: 1.9, cx: 0.6, z: 3.1, keys: KEYS });
  const pS = pill(W, "start", { size: 46, color: P.coralInk }), pE = pill(W, "end", { size: 46, color: P.foundInk });
  const pW = pill(W, "walls are never entered", { size: 46, color: P.ink });
  const pPop = pill(W, "popped: being expanded now", { size: 46, color: P.coralInk }), pFr = pill(W, "frontier: waiting in queue", { size: 46, color: P.indigo });
  const vis = docked(W), say = docked(W);
  const T = mkTara(W, {}), A = mkArjun(W, {});

  const cam = camRig([
    { t: 0, pos: [0, 11.6, 10.0], look: [0, 0, -1.2] },
    { t: 0.1, pos: [0.3, 10.2, 10.8], look: [0.3, 0, -0.2], d: 3.0 },
  ]);

  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: dark(W) ? 0.7 : 0.45, aperture: 0.0004, bloom: 0.42 }); bd.set(t, { cloudFade: 0.6 });
    mw.set({});
    // the morph: the field drains away as the grid rises in its place
    const m = ramp(t, c("grid", 2) - 0.6, 1.4);
    const arrive = {}; KEYS.forEach(() => {}); Object.keys(D.field.dist).forEach((k) => (arrive[k] = -10));
    field.set(t, { fade: 1 - m, arrive, labels: D.field.dist, refDist: 16 });
    const show = Object.fromEntries(KEYS.map((k) => [k, ramp(t, c("grid", 2) - 0.2, 0.6, E.outBack)]));
    // values: the bare preset first, then the lesson's picture (trace frame 11) on "distance"
    const dk = t >= c("dist", 11);
    const vals = dk ? SH.rows : D.bfs.rows.map((r) => [...r].map((ch) => (ch === "." ? null : ch)));
    const tint = {};
    if (t >= c("frontier", 14)) { tint["0,2"] = P.indigo; tint["2,0"] = P.indigo; }
    if (t >= c("popped", 19)) tint["1,0"] = P.coral;
    if (t >= c("visited", 21)) { tint["0,0"] = dark(W) ? "#9C9488" : "#C9C0B0"; tint["0,1"] = tint["0,0"]; }
    const lift = {}; ["0,1", "1,0", "0,2", "2,0"].forEach((k, i) => (lift[k] = 0.35 * Math.sin(Math.PI * clamp((t - c("dist", 11) - i * 0.15) / 0.5))));
    const walls = { "0,3": 1, "1,1": 1 };
    G.set({ vals, tint, lift, show, refDist: 14, wallFade: 1, rings: t >= c("popped", 19) ? [{ key: "1,0", color: P.coral }] : t >= c("walls", 7) && t < c("dist", 11) ? [{ key: "1,1", color: P.error }, { key: "0,3", color: P.error }] : [] });
    // the queue appears on "queue": the frontier cells fly down into it
    const qk = ramp(t, c("queue", 15.5), 0.9);
    const from = {}; KEYS.forEach((k) => { const p = G.pos(k); from[k] = [p[0], 0.5, p[2]]; });
    Q.set({ items: t >= c("queue", 15.5) ? SH.queue : [], prev: [], p: qk, from, tint: { "0,2": P.indigo, "2,0": P.indigo }, refDist: 14, fade: ramp(t, c("queue", 15.5) - 0.4, 0.4), ptrOp: ramp(t, c("front", 17), 0.4) });
    // the page's words
    pin(W, pS, [G.X(0), 0.6, G.Z(0) - 1.25], win(t, c("S", 4), c("frontier", 14), 0.3), { refDist: 14 });
    pin(W, pE, [G.X(3), 0.6, G.Z(2) + 1.2], win(t, c("E", 5.5), c("frontier", 14), 0.3), { refDist: 14 });
    pin(W, pW, [G.X(1) + 0.5, 1.2, G.Z(1) + 0.2], win(t, c("walls", 7), c("dist", 11) + 1.6, 0.3), { refDist: 14 });
    pin(W, pFr, [G.X(2) + 1.0, 0.8, G.Z(0) - 1.2], win(t, c("frontier", 14), c("popped", 19) - 0.2, 0.3), { refDist: 14 });
    pin(W, pPop, [G.X(0) - 0.4, 0.9, G.Z(1) + 0.15], win(t, c("popped", 19), c("visited", 21) - 0.2, 0.3), { refDist: 14, ax: -15 });
    T.set({ x: -5.2, z: 1.2, face: 1, scale: 1.5, fade: ramp(t, 0.5, 0.5), refDist: 11 }); A.set({ x: 5.6, z: 1.2, face: -1, scale: 1.5, fade: ramp(t, 0.7, 0.5), refDist: 11 });
    say(cardHtml(P, `<div style="font-size:52px;font-weight:650;color:${P.ink}">Each cell: its distance from <span style="color:${P.coralInk}">S</span></div>`), 960, 128, win(t, c("dist", 11), c("frontier", 14) - 0.3, 0.4));
    vis(cardHtml(P, `<div style="font-size:52px;font-weight:650;color:${P.ink}">distance table = <span style="color:${P.coralInk}">visited set</span></div><div style="font-size:46px;color:${P.ink2};opacity:${ramp(t, c("blank", 23), 0.4).toFixed(2)}">blank cell = not seen yet</div>`, { edge: P.coral, bw: 3 }), 960, 128, win(t, c("visited", 21), DUR + 1, 0.4));
  }
  return { W, frame };
}
