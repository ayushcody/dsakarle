// s07 "Every route, or one ripple": left, 'try every route': first the Stage grid's routes from S to E drawn one by one
// (enumerated here; there are race.traceRoutes = 4), then an open 6 x 6 field where routes scribble on and the counter
// lands on race.routes["6x6"] = 1,262,816 (code). Right, 'BFS': the same 6 x 6 field floods ring by ring, counter
// 'cells visited' to race.bfsCells = 36. Then O(R·C) and O(V + E) dock at the bottom.
import { E, ramp, win, lerp, clamp, camRig, pin, pill } from "./lib.js";
import { setup, meadow, plot, stageGrid, string, counters, docked, cardHtml, dark } from "./valley.js";
import D from "./data.js";

const OPEN = ["......", "......", "......", "......", "......", "......"];
const DIRS = [[-1, 0], [0, 1], [1, 0], [0, -1]];
/** Simple routes from s to e on a grid ('#' walls), in DFS order; stops after max. */
function routes(rows, s, e, max) {
  const R = rows.length, C = rows[0].length, out = [], seen = new Set(), path = [];
  const go = (r, c) => {
    if (out.length >= max) return;
    const k = `${r},${c}`; seen.add(k); path.push(k);
    if (r === e[0] && c === e[1]) out.push([...path]);
    else for (const [dr, dc] of DIRS) { const a = r + dr, b = c + dc; if (a >= 0 && a < R && b >= 0 && b < C && rows[a][b] !== "#" && !seen.has(`${a},${b}`)) go(a, b); }
    seen.delete(k); path.pop();
  };
  go(s[0], s[1]);
  return out;
}
const TR = routes(D.bfs.rows, [0, 0], [2, 3], 99);
if (TR.length !== D.race.traceRoutes) throw new Error("route count differs from code/examples.json");
const BIG = routes(OPEN, [0, 0], [5, 5], 40);
const fmt = (n) => n.toLocaleString("en-US");

export default function create(ctx) {
  const { W, P, DUR, c, brow, bd } = setup(ctx, { seed: 41 });
  const mw = meadow(W, { laneZ: 6.4 });
  const G = stageGrid(W, D.bfs.rows, { cs: 1.25, cx: -4.0, cz: -0.6, size: 56 });
  const L = plot(W, OPEN, { kind: "maze", cx: -4.0, cz: -0.4, cs: 0.95, size: 44 });
  const Rf = plot(W, OPEN, { kind: "field", cx: 4.0, cz: -0.4, cs: 0.95, size: 44 });
  const sR = string(W, { color: P.coral }), sB = string(W, { color: P.error });
  const cntL = counters(W), cntR = counters(W), big = docked(W), head = docked(W);
  const hL = pill(W, "try every route", { size: 48, color: P.error }), hR = pill(W, "BFS: one ripple", { size: 48, color: P.waterInk });

  // BFS distances on the open field (computed here, as on the site)
  const fd = { "0,0": 0 }; { const q = ["0,0"]; while (q.length) { const u = q.shift(), [r, cc] = u.split(",").map(Number); for (const [dr, dc] of DIRS) { const a = r + dr, b = cc + dc, k = `${a},${b}`; if (a >= 0 && a < 6 && b >= 0 && b < 6 && !(k in fd)) { fd[k] = fd[u] + 1; q.push(k); } } } }
  if (Object.keys(fd).length !== D.race.bfsCells) throw new Error("cell count differs");
  const maxD = Math.max(...Object.values(fd));

  const cam = camRig([
    { t: 0, pos: [-4.0, 8.6, 8.4], look: [-4.0, 0, -0.8] },
    { t: 0.1, pos: [-4.0, 8.4, 8.0], look: [-4.0, 0, -0.8], d: 4 },
    { t: c("open", 7) - 0.3, pos: [0, 12.0, 12.6], look: [0, 0, -0.2], d: 2.2 },
  ]);

  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: dark(W) ? 0.85 : 0.7, aperture: 0.0004, bloom: 0.45 }); bd.set(t, { cloudFade: 0.5, glow: 0.4 });
    mw.set({});
    const op = c("open", 7), gOut = ramp(t, op - 0.2, 0.6);
    const vals = D.bfs.rows.map((r) => [...r].map((ch) => (ch === "." ? null : ch)));
    G.set({ vals, fade: 1 - gOut, refDist: 12, digits: 0 });
    // the four routes, one after another
    const t4 = c("four", 4.5), per = Math.max(0.5, (op - 0.4 - t4) / TR.length);
    const ri = clamp(Math.floor((t - t4) / per), 0, TR.length - 1), rk = clamp((t - t4 - ri * per) / (per * 0.8));
    const gp = (key, Y) => { const [r, cc] = key.split(",").map(Number); return [G.X(cc), Y, G.Z(r)]; };
    const route = TR[ri], n = Math.max(2, Math.ceil(rk * route.length));
    sR.set(route.slice(0, n).map((k) => gp(k, 0.5)), { fade: t >= t4 && t < op ? 1 - gOut : 0, r: 0.1 });
    // the open field: routes scribble on (left), the ripple floods (right)
    const fin = ramp(t, op, 0.6);
    const big0 = c("million", 9);
    const bi = clamp(Math.floor((t - op) / 0.12), 0, BIG.length - 1);
    const lp = (key, Y) => { const [r, cc] = key.split(",").map(Number); return [L.X(cc), Y, L.Z(r)]; };
    sB.set(BIG[bi].map((k) => lp(k, 0.35)), { fade: fin, r: 0.07 });
    L.set(t, { fade: fin, refDist: 14 });
    const t0 = c("care", 13), tO = c("rc", 18) - 0.5;
    const arrive = {}; Object.entries(fd).forEach(([k, d]) => (arrive[k] = t0 + (d / maxD) * (tO - t0)));
    Rf.set(t, { fade: fin, arrive, labels: {}, refDist: 14 });
    const nRoutes = t < t4 ? 0 : t < op ? Math.min(TR.length, ri + 1) : Math.round(D.race.routes["6x6"] * Math.pow(clamp((t - op) / Math.max(0.6, big0 - op + 0.3)), 3));
    cntL([["routes tried", fmt(nRoutes), t >= big0 ? P.error : P.ink]], ramp(t, t4, 0.4), { x: 60, y: 120, ax: 0, vsize: 72, minW: 320, edge: t >= big0 ? P.error : P.rule });
    const vis = Object.values(arrive).filter((a) => t >= a).length;
    cntR([["cells visited", String(vis), vis === D.race.bfsCells ? P.foundInk : P.ink]], ramp(t, t0 - 0.3, 0.4), { x: 1860, y: 120, vsize: 72, minW: 300, edge: vis === D.race.bfsCells ? P.found : P.rule });
    pin(W, hL, [-4.0, 0.4, -0.4 - 3.5], fin, { refDist: 14 });
    pin(W, hR, [4.0, 0.4, -0.4 - 3.5], fin * ramp(t, t0 - 0.4, 0.4), { refDist: 14 });
    head(cardHtml(P, `<div style="font-size:52px;font-weight:650;color:${P.ink}">Try every route, keep the shortest?</div>`, { edge: P.coral, bw: 3 }), 960, 128, win(t, c("why", 0.5), op - 0.3, 0.4));
    big(cardHtml(P, `<div style="font-family:'JetBrains Mono',monospace;font-size:60px;font-weight:700;color:${P.ink}">O(R·C) <span style="font-family:Inter,sans-serif;font-size:44px;color:${P.ink3}">grid</span> &nbsp; <span style="opacity:${ramp(t, c("ve", 20), 0.4).toFixed(2)}">O(V + E) <span style="font-family:Inter,sans-serif;font-size:44px;color:${P.ink3}">graph</span></span></div><div style="font-size:46px;color:${P.ink2};opacity:${ramp(t, c("double", 22), 0.4).toFixed(2)}">double the field, about double the work</div>`, { edge: P.found, bw: 3 }), 960, 860, win(t, c("rc", 18), DUR + 1, 0.4));
  }
  return { W, frame };
}
