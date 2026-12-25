// s09 "Three traps": three stations, each failing in error red, then fixed in found green.
// (1) Stamping late: an open 6 x 6 field; stamping on pop lets cells be queued again and again (per-cell counts are
//     computed here and must total traps.pushLate = 61); stamping on queue: traps.pushEarly = 36.
// (2) Weighted roads: Village to Fort. BFS takes the one road (traps.bfsKm = 10 km); Dijkstra takes Village, Mill,
//     Well, Fort (traps.dijkstraKm = 6 km).
// (3) Recursion depth: a long corridor; the recursive DFS's plates tower to traps.recReached calls (limit
//     traps.limit = 1000) and topple: RecursionError. With its own stack, the string reaches all traps.corridor = 5000.
import * as THREE from "three";
import { E, ramp, win, lerp, clamp, camRig, pin, pill, tile, tag } from "./lib.js";
import { setup, meadow, plot, cord, string, counters, docked, cardHtml, paper, dark, arc } from "./valley.js";
import { house } from "./cine.js";
import D from "./data.js";

const TP = D.traps, OPEN = ["......", "......", "......", "......", "......", "......"];
const DIRS = [[-1, 0], [0, 1], [1, 0], [0, -1]];
// BFS that stamps on pop: how many times each cell joins the queue
const late = {}; let lateTotal = 0; const lateOrder = [];
{ const done = new Set(), q = ["0,0"]; late["0,0"] = 1; lateTotal = 1;
  while (q.length) { const u = q.shift(); if (done.has(u)) continue; done.add(u); lateOrder.push(u); const [r, c] = u.split(",").map(Number);
    for (const [dr, dc] of DIRS) { const a = r + dr, b = c + dc, k = `${a},${b}`; if (a < 0 || a > 5 || b < 0 || b > 5 || done.has(k)) continue; q.push(k); late[k] = (late[k] ?? 0) + 1; lateTotal++; } } }
if (lateTotal !== TP.pushLate) throw new Error(`late total ${lateTotal} != ${TP.pushLate}`);
const fmt = (n) => n.toLocaleString("en-US");
const S1 = -11, S2 = 0, S3 = 11;
const PLACES = { Village: [-4.0, 1.2], Fort: [4.0, 1.2], Mill: [-1.9, -2.2], Well: [1.9, -2.2] };

export default function create(ctx) {
  const { W, P, DUR, c, brow, bd } = setup(ctx, { seed: 47 });
  const mw = meadow(W, { laneZ: 6.8, w: 90 });
  // station 1
  const fld = plot(W, OPEN, { kind: "field", cx: S1, cz: -0.4, cs: 0.95, size: 44 });
  // station 2
  const hs = Object.keys(PLACES).map((n, i) => house(W, { roof: [P.coral, P.amber, "#8C6A56", "#9A7B4F"][i] }));
  const names = Object.keys(PLACES).map((n) => pill(W, n, { size: 46, color: P.ink }));
  const roads = TP.roads.map(() => cord(W, { color: dark(W) ? "#B9A88A" : "#8C7A66" }));
  const kms = TP.roads.map(([, , w]) => pill(W, `${w} km`, { size: 44, color: P.ink2 }));
  const sBfs = string(W, { color: P.error }), sDij = string(W, { color: P.found });
  // station 3: the corridor and the tower of call plates
  const NC = 34, corr = [...Array(NC)].map(() => tile(W, null, { w: 0.9, h: 0.12, d: 0.9 }));
  const hedges = [...Array(NC * 2)].map(() => tile(W, null, { w: 0.4, h: 0.8, d: 0.9 }));
  const NP = 26, pmat = new THREE.MeshStandardMaterial({ color: new THREE.Color(dark(W) ? "#D8D2C8" : "#BFB9B0"), roughness: 0.4, transparent: true });
  const tower = new THREE.Group(); W.scene.add(tower);
  const pls = [...Array(NP)].map((_, i) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.55, 0.12, 36), pmat); m.position.y = 0.06 + i * 0.15; m.castShadow = true; tower.add(m); return m; });
  const sRec = string(W, { color: P.amber }), sIt = string(W, { color: P.found });
  const cnt = counters(W), card1 = docked(W), card2 = docked(W), head = docked(W);

  const cam = camRig([
    { t: 0, pos: [S1, 9.4, 9.0], look: [S1, 0, -0.6] },
    { t: 0.1, pos: [S1, 9.2, 8.6], look: [S1, 0, -0.6], d: 6 },
    { t: c("second", 16) - 0.5, pos: [S2, 9.4, 9.6], look: [S2, 0, -0.4], d: 3.73 },
    { t: c("third", 31) - 0.5, pos: [S3 + 1.8, 6.2, 9.4], look: [S3, 1.6, -4.0], d: 3.5 },
  ]);

  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: dark(W) ? 0.85 : 0.75, aperture: 0.0004, bloom: 0.45 }); bd.set(t, { cloudFade: 0.5, glow: 0.5, cx: 0 });
    mw.set({});
    // ---- 1. stamp when you queue, not when you pop
    const tL = c("late", 4), tFix = c("instead", 9);
    const arrive = {}; lateOrder.forEach((k, i) => (arrive[k] = tL + i * Math.max(0.06, (tFix - 0.6 - tL) / lateOrder.length)));
    const fix = ramp(t, tFix, 0.4);
    const labels = {}, tint = {};
    Object.entries(late).forEach(([k, n]) => { if (n > 1 && t >= arrive[k]) { labels[k] = `×${n}`; } });
    fld.set(t, { arrive: t < tL ? {} : arrive, labels: fix > 0.5 ? {} : labels, refDist: 13 });
    const qn = t < tL ? 0 : Math.min(TP.pushLate, Math.round(lerp(1, TP.pushLate, clamp((t - tL) / (tFix - 0.6 - tL)))));
    const st1 = t < c("second", 16) - 0.5;
    cnt(st1 ? (fix > 0.5 ? [["stamp on pop", String(TP.pushLate), P.error], ["stamp on queue", String(TP.pushEarly), P.foundInk]] : [["queue joins", String(qn), t >= tL ? P.error : P.ink]])
      : t < c("third", 31) - 0.5 ? [["BFS: roads", "1 · " + TP.bfsKm + " km", P.error], ...(t >= c("dijkstra", 26) ? [["Dijkstra", "3 · " + TP.dijkstraKm + " km", P.foundInk]] : [])]
      : [["calls deep", t >= c("own", 38) ? "own stack" : fmt(Math.round(lerp(1, TP.recReached, clamp((t - c("out", 32)) / Math.max(0.6, c("error", 35) - c("out", 32)))))), t >= c("error", 35) && t < c("own", 38) ? P.error : P.ink], ...(t >= c("own", 38) ? [["cells reached", fmt(Math.round(lerp(1, TP.iterReached, clamp((t - c("own", 38)) / 1.6)))), P.foundInk]] : [])],
      ramp(t, 0.3, 0.4), { y: 300, vsize: 64, minW: 320 });
    card1(cardHtml(P, `<div style="font-size:52px;font-weight:650;color:${P.ink}">Stamp when you <span style="color:${P.foundInk}">queue</span>, not when you <span style="color:${P.error}">pop</span></div>`, { edge: P.coral, bw: 3 }), 960, 128, win(t, c("queue", 1.5), c("second", 16) - 0.5, 0.4));
    // ---- 2. BFS counts steps, not kilometres
    const PX = (n) => [S2 + PLACES[n][0], PLACES[n][1]];
    Object.keys(PLACES).forEach((n, i) => { const [x, z] = PX(n); hs[i].set({ x, z: z - 0.4, s: 1.1, fade: 1 }); pin(W, names[i], [x, 0.2, z + 0.9], win(t, c("second", 16) - 0.6, c("third", 31) - 0.5, 0.3), { refDist: 13 }); });
    TP.roads.forEach(([a, b], e) => { const A = PX(a), B = PX(b); roads[e].set([A[0], 0.08, A[1]], [B[0], 0.08, B[1]], { h: 0, r: 0.12, fade: 1 }); pin(W, kms[e], [(A[0] + B[0]) / 2, 0.3, (A[1] + B[1]) / 2 + (a === "Village" && b === "Fort" ? 0.55 : -0.1)], win(t, c("km", 17.5), c("third", 31) - 0.5, 0.3), { refDist: 13 }); });
    const route = (list, k) => { const pts = list.map((n) => { const [x, z] = PX(n); return [x, 0.3, z]; }); const L = pts.length - 1, f = k * L, i = Math.min(L - 1, Math.floor(f)), r = f - i; const out = pts.slice(0, i + 1); out.push([lerp(pts[i][0], pts[i + 1][0], r), 0.3, lerp(pts[i][2], pts[i + 1][2], r)]); return out; };
    sBfs.set(route(TP.bfsRoute, ramp(t, c("long", 21), 1.0)), { fade: t >= c("long", 21) && t < c("third", 31) - 0.5 ? 1 : 0, r: 0.1 });
    sDij.set(route(TP.dijkstraRoute, ramp(t, c("short", 23), 1.4)), { fade: t >= c("short", 23) && t < c("third", 31) - 0.5 ? 1 : 0, r: 0.1 });
    card2(cardHtml(P, `<div style="font-size:52px;font-weight:650;color:${P.ink}">BFS counts <span style="color:${P.error}">roads</span>, not kilometres</div><div style="font-size:46px;color:${P.foundInk};opacity:${ramp(t, c("heap", 28), 0.4).toFixed(2)}">lengths? Dijkstra: the queue becomes a heap</div>`, { edge: P.coral, bw: 3 }), 960, 128, win(t, c("km", 17.5), c("third", 31) - 0.5, 0.4));
    // ---- 3. recursion depth on a long corridor
    const cz0 = 2.6, dz = 1.0;
    corr.forEach((m, i) => m.set({ x: S3, y: 0, z: cz0 - i * dz, tint: dark(W) ? "#9A8B76" : "#D8CBB0", tintK: 1 }));
    hedges.forEach((m, i) => { const j = i >> 1; m.set({ x: S3 + (i % 2 ? 0.7 : -0.7), y: 0, z: cz0 - j * dz, tint: dark(W) ? "#3F7A55" : "#4F8A5B", tintK: 1 }); });
    const go = ramp(t, c("out", 32), Math.max(0.6, c("error", 35) - c("out", 32)), E.linear);
    const recPts = [[S3, 0.4, cz0], [S3, 0.4, cz0 - go * (NC - 6) * dz]];
    const err = t >= c("error", 35) && t < c("own", 38);
    sRec.set(recPts, { fade: t >= c("out", 32) && t < c("own", 38) ? 1 : 0, r: 0.08, color: err ? P.error : P.amber });
    const nOn = Math.round(go * NP), topple = ramp(t, c("error", 35) + 0.2, 0.9, E.in);
    tower.position.set(S3 + 2.6, 0, -0.5); tower.rotation.z = -1.3 * topple; tower.visible = t >= c("third", 31) - 0.5;
    pls.forEach((m, i) => (m.visible = i < nOn && t < c("own", 38)));
    pmat.color.set(err ? (dark(W) ? "#F07171" : "#D97A7A") : (dark(W) ? "#D8D2C8" : "#BFB9B0"));
    const it = ramp(t, c("own", 38), 1.6, E.inOut);
    sIt.set([[S3, 0.4, cz0], [S3, 0.4, cz0 - it * (NC - 1) * dz]], { fade: t >= c("own", 38) ? 1 : 0, r: 0.08 });
    head(cardHtml(P, err || t < c("own", 38) ? `<div style="font-size:52px;font-weight:650;color:${err ? P.error : P.ink}">${err ? "RecursionError: about " + fmt(TP.limit) + " calls deep" : "Recursive DFS on a long corridor"}</div>` : `<div style="font-size:52px;font-weight:650;color:${P.foundInk}">Your own stack: all ${fmt(TP.corridor)} cells</div>`, { edge: err ? P.error : t >= c("own", 38) ? P.found : P.coral, bw: 3 }), 960, 128, win(t, c("third", 31), DUR + 1, 0.4));
  }
  return { W, frame };
}
