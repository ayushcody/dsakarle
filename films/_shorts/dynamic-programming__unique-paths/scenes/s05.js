// s05 "Ten routes" (frame 14, done), the SIGNATURE: the answer stone turns found-green; the camera rises to look
// straight down on the courtyard and the ten routes (D.routes, enumerated for real in make_data.py, count asserted =
// the trace's 10) draw themselves one by one from the gate stone to the well, each its own thread, a counter ticking
// 1..10; then Arjun walks the first of them to the well. Cost card: O(m · n) time and space (the lesson template).
import { camRig, tag, hud, text, line } from "./lib.js";
import { setup, cast, lantern, mono, ctX, ctZ } from "./fort.js";
import { grid, E, ramp, win, lerp, clamp } from "./run.js";
import { counterCard, costCard } from "./hudkit.js";
import D from "./data.js";

const WELL = [ctX(3) + 2.05, ctZ(2) + 0.3];
export default function create(ctx) {
  const { W, P, c, brow, back, DUR, mood } = setup(ctx);
  const G = grid(W);
  const { ta, ar } = cast(W); lantern(ta, false); lantern(ar, false);
  const cnt = tag(W, "", { size: 44 }), cost = tag(W, "", { size: 44 });
  const n = D.routes.length;
  const pts = (rt, k) => { const o = (k - (n - 1) / 2) * 0.085; const p = rt.map(([r, cc]) => [ctX(cc) + o, 0.34 + k * 0.004, ctZ(r) + o]); p.push([WELL[0] - 0.7, 0.34, WELL[1] + o * 0.5]); return p; };
  const lines = D.routes.map((rt, k) => line(W, pts(rt, k), { color: k % 2 ? P.indigo : P.teal, r: 0.05, seg: 200 }));
  const T = { f14: c("f14", 1), all: c("all", 3), each: c("each", 9), tara: c("tara", 14) };
  const DR = 0.42, t0 = T.all + 0.1, tDone = t0 + n * DR;
  const walk = D.routes[0];
  const cam = camRig([
    { t: 0, pos: [ctX(1.9), 9.4, ctZ(2) + 6.6], look: [ctX(1.8), 0, ctZ(1.1)] },
    { t: 0.3, pos: [0.9, 13.2, 3.2], look: [0.9, 0, -0.2], d: Math.max(2.4, T.all - 0.4) },
    { t: T.each, pos: [1.2, 10.4, 9.4], look: [1.0, 0, -0.4], d: 3.0 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    mood({ sun: 0.55, dusk: 0.35, aperture: 0.0008, bloom: 0.42 });
    back.set(t, { glow: 0.1, cloudFade: 0.6 });
    G.set(t, D.frames.length - 1, 1, { refDist: 10.5 });
    const shown = clamp(Math.floor((t - t0) / DR) + 1, 0, n);
    lines.forEach((l, k) => { const tk = t0 + k * DR; l.draw(ramp(t, tk, DR * 1.3, E.inOut), t >= tk ? (t < tDone ? 1 : 0.85) : 0); });
    // Arjun walks the first route after the threads are drawn
    const wk = ramp(t, T.each + 0.4, 4.5, E.inOut) * walk.length;
    const seg = Math.min(walk.length - 1, Math.floor(wk)), u = wk - seg;
    const a = walk[Math.min(seg, walk.length - 1)], b = seg + 1 < walk.length ? walk[seg + 1] : null;
    let x = ctX(a[1]), z = ctZ(a[0]);
    if (b) { x = lerp(x, ctX(b[1]), u); z = lerp(z, ctZ(b[0]), u); } else { const v = clamp(wk - (walk.length - 1)); x = lerp(x, WELL[0] - 0.8, v); z = lerp(z, WELL[1] - 0.2, v); }
    ar.set({ x, y: 0.16, z: z - 0.25, scale: 1.45, face: 1, refDist: 10, nameOp: 1, hop: 0.06 * Math.abs(Math.sin(wk * Math.PI * 2)) });
    ta.set({ x: WELL[0], y: 0, z: WELL[1] - 1.25, scale: 1.45, face: -1, refDist: 10, nameOp: 1, hop: t > T.tara && t < T.tara + 0.6 ? Math.sin(Math.PI * (t - T.tara) / 0.6) * 0.25 : 0 });
    text(cnt, counterCard(P, "routes", String(shown), { of: D.result, color: shown === D.result ? P.foundInk : P.ink, edge: shown === D.result ? P.found : P.rule }));
    hud(cnt, 1700, 300, win(t, t0 - 0.2, 1e9, 0.3), { ax: -50, ay: -50 });
    text(cost, costCard(P, D.time, D.space));
    hud(cost, 960, 110, win(t, T.each, 1e9, 0.35), { ax: -50 });
    void mono;
  }
  return { W, frame };
}
