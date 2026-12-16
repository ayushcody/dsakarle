// s05 "Watch it run: BFS": the Stage's bfs-grid track, all 37 frames (data/bfs-grid/trace.json via data.js bfs.frames),
// on S..# / .#.. / ...E. Distances stamp into the cells; the popped cell is coral (cur); the neighbour being checked is
// ringed (indigo, or red for a wall / already stamped); queued cells (frontier) are indigo; a new stamp flashes amber.
// The queue row below slides: new cells fly in at the back, the front flies up to its cell when popped.
// Predict pause on frame 23 (queue 2,1 · 1,3 · 2,2, answer 2,1). Done: E = 5, the shortest path lights green (frame 36).
import { E, ramp, win, lerp, clamp, camRig, pin, pill, tara as mkTara, arjun as mkArjun } from "./lib.js";
import { setup, meadow, stageGrid, queueRow, outline, counters, docked, cardHtml, cap, dark } from "./valley.js";
import D from "./data.js";

const F = D.bfs.frames;
const KEYS = Object.keys(D.bfs.dist);

export default function create(ctx) {
  const { W, P, DUR, c, brow, bd } = setup(ctx, { seed: 25 });
  const mw = meadow(W, { laneZ: 7.5 });
  const G = stageGrid(W, D.bfs.rows, { cs: 1.75, cx: 0, cz: -1.3, size: 70 });
  const Q = queueRow(W, { n: 3, gap: 1.9, cx: 0.6, z: 3.1, keys: KEYS });
  const chk = outline(W);
  const T = mkTara(W, { lantern: false }), A = mkArjun(W, { lantern: false });
  const cnt = counters(W), why = docked(W), q = docked(W), res = docked(W);

  const FT = [c("stamp", 2), c("pop", 4), c("right", 7), c("below", 9),
    c("oldest", 11), c("gets2", 12.5), c("wall", 13.5), c("stamped", 14.5), c("belowS", 16), c("belowS", 16) + 0.7, c("belowS", 16) + 1.3, c("under", 18),
    c("keeps", 20), c("keeps", 20) + 0.9, c("top3", 22), c("top3", 22) + 0.7, c("bottom", 23.5), c("bottom", 23.5) + 0.7, c("beside", 25), c("middle", 26.5), c("middle", 26.5) + 0.7, c("fours", 28), c("fours", 28) + 0.7, c("fours", 28) + 1.4,
    c("ans", 34), c("fifo", 36), c("fifo", 36) + 0.5, c("every", 37), c("foursPop", 39), c("foursPop", 39) + 0.5, c("five", 40), c("five", 40) + 0.5, c("five", 40) + 1.0, c("five", 40) + 1.4, c("five", 40) + 1.8, c("five", 40) + 2.2,
    c("comes", 46)];
  const fAt = (t) => { let f = 0; FT.forEach((ft, i) => { if (t >= ft) f = i; }); return f; };

  const cam = camRig([
    { t: 0, pos: [0, 11.8, 13.0], look: [0, 0, -1.0] },
    { t: 0.1, pos: [0, 11.5, 12.6], look: [0, 0, -0.95], d: 8 },
    { t: c("lights", 48) - 0.5, pos: [0, 11.6, 11.6], look: [0, 0, -1.4], d: 2.2 },
  ]);

  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: dark(W) ? 0.75 : 0.5, aperture: 0.0004, bloom: 0.42 }); bd.set(t, { cloudFade: 0.6 });
    mw.set({});
    const f = fAt(t), fr = F[f], pf = f > 0 ? F[f - 1] : fr, since = t - FT[f];
    const ROLE = { focus: P.coral, compare: P.indigo, changed: P.amber, found: P.found, visited: dark(W) ? "#9C9488" : "#C9C0B0" };
    const tint = {};
    Object.entries(fr.marks).forEach(([k, r]) => { if (r !== "discarded") tint[k] = ROLE[r] ?? null; });
    const lit = f === F.length - 1 ? ramp(t, c("lights", 48), 0.5) : 0;
    if (f === F.length - 1) Object.entries(fr.marks).forEach(([k, r]) => { tint[k] = r === "found" && lit > 0.5 ? P.found : ROLE.visited; });
    const lift = {}; if (fr.at === "discover" && fr.ptr.next) lift[fr.ptr.next] = 0.5 * Math.sin(Math.PI * clamp(since / 0.5));
    const vals = fr.rows.map((row) => row.map((v) => (v === null ? null : v)));
    if (f === F.length - 1) vals[2][3] = D.bfs.result; // the end shows its distance
    G.set({ vals, tint, lift, refDist: 14, show: Object.fromEntries(KEYS.map((k) => [k, ramp(t, 0.05, 0.4)])),
      rings: fr.ptr.cur ? [{ key: fr.ptr.cur, color: P.coral }] : [] });
    // the neighbour being checked
    const nx = fr.ptr.next;
    if (nx) {
      const [r, cc] = nx.split(",").map(Number), bad = fr.at === "skip";
      chk.set({ x: G.X(cc), z: G.Z(r), w: G.cs * 0.98, d: G.cs * 0.98, y: bad && D.bfs.rows[r][cc] === "#" ? 0.92 : 0.38, fade: ramp(t, FT[f], 0.15), color: bad ? P.error : P.indigo });
    } else chk.set({ fade: 0 });
    // the queue: joins fly in from their cell, the popped front flies up to its cell
    const from = {}, leave = {};
    KEYS.forEach((k) => { const p = G.pos(k); from[k] = [p[0], 0.5, p[2]]; leave[k] = [p[0], 0.5, p[2]]; });
    const qt = {}; fr.queue.forEach((k) => (qt[k] = P.indigo));
    if (fr.at === "discover" && fr.ptr.next) qt[fr.ptr.next] = P.amber;
    if (f === 23 || f === 24) { const pk = ramp(t, c("ans", 34), 0.3); if (pk > 0) qt["2,1"] = P.found; }
    Q.set({ items: fr.queue, prev: pf.queue, p: f === 0 ? ramp(t, FT[0], 0.6) : since / 0.6, from, leave, tint: qt, refDist: 14, ptrOp: 1 });
    // the docked step line (top), from the frame
    const dv = (k) => { const [r, cc] = k.split(",").map(Number); return fr.rows[r][cc]; };
    let line = "";
    if (fr.at === "init") line = `S gets 0 · queue it`;
    else if (fr.at === "pop") line = `pop <b>${fr.ptr.cur}</b> · distance ${fr.vars.dist}`;
    else if (fr.at === "discover") line = `<b>${nx}</b> is new: stamp <span style="color:${P.amberInk}">${dv(nx)}</span>, queue it`;
    else if (fr.at === "skip") line = D.bfs.rows[+nx[0]][+nx[2]] === "#" ? `<b>${nx}</b> is a wall: skip` : `<b>${nx}</b> already stamped: skip`;
    else if (fr.at === "done") line = `pop E · distance <span style="color:${P.foundInk}">${D.bfs.result}</span>`;
    const pk = win(t, c("pause", 30) - 0.1, c("ans", 34) + 1.4, 0.3), ans = ramp(t, c("ans", 34), 0.4);
    why(cardHtml(P, `<div style="font-family:'JetBrains Mono',monospace;font-size:52px;font-weight:600;color:${P.ink}">${line}</div>`, { pad: "10px 32px" }), 960, 128, pk < 0.05 && f < F.length - 1 ? ramp(t, 0.3, 0.3) : 0);
    const opt = (s, good) => `<span style="font-family:'JetBrains Mono',monospace;font-size:52px;font-weight:700;margin:0 16px;color:${ans > 0.5 ? (good ? P.foundInk : P.ink3) : P.indigo}">${s}</span>`;
    q(cardHtml(P, `<div style="font-size:56px;font-weight:700;color:${P.coralInk}">Pause. Which cell comes out next?</div><div style="margin-top:6px">${fr.queue.length === 3 || f === 23 ? F[23].queue.map((k) => opt(k, k === D.bfs.predict.answer)).join("") : ""}</div>${ans > 0.5 ? `<div style="font-size:46px;font-weight:600;color:${P.foundInk}">2,1 joined first: first in, first out</div>` : ""}`, { edge: ans > 0.5 ? P.found : P.coral, bw: 3 }), 960, 128, pk);
    res(cardHtml(P, `<div style="font-size:58px;font-weight:700;color:${P.foundInk}">E = ${D.bfs.result}: the shortest path</div>`, { edge: P.found, bw: 3 }), 960, 128, f === F.length - 1 ? ramp(t, c("comes", 46), 0.4) : 0);
    cnt([["cells reached", `${fr.reached}`, f === F.length - 1 ? P.foundInk : P.ink]], ramp(t, 0.3, 0.4), { y: 330, vsize: 76, minW: 260, edge: f === F.length - 1 ? P.found : P.rule });
    // the cast
    const hop = 0.14 * Math.max(0, Math.sin((t - c("steps", 44)) * 7)) * win(t, c("steps", 44) - 0.3, c("steps", 44) + 1.2, 0.2);
    T.set({ x: -5.4, z: 1.0, face: 1, scale: 1.5, fade: 1, refDist: 11, hop });
    A.set({ x: 5.4, z: 1.0, face: -1, scale: 1.5, fade: 1, refDist: 11 });
  }
  return { W, frame };
}
