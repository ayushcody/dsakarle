// s01 "Routes to the well" (frame 0): inside the fort, the courtyard of 3 x 4 flagstones; Arjun on the top-left stone,
// the well past the bottom-right one, Tara beside it. Card "3 rows × 4 columns" (m, n from the trace); on Arjun's line
// the "right →" and "down ↓" pills, then the question "routes to the well = ?".
import { camRig, tag, hud, pin, pill, text } from "./lib.js";
import { setup, cast, lantern, mono, ctX, ctZ } from "./fort.js";
import { grid, E, ramp, win } from "./run.js";
import { line1 } from "./hudkit.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, c, brow, back, DUR, mood } = setup(ctx);
  const G = grid(W);
  const { ta, ar } = cast(W); lantern(ta, false); lantern(ar, false);
  const card = tag(W, "", { size: 44 }), q = tag(W, "", { size: 44 });
  const rt = pill(W, "right →", { size: 48, weight: 700, color: P.indigo, style: `border:3px solid ${P.indigo}` }), dn = pill(W, "down ↓", { size: 48, weight: 700, color: P.indigo, style: `border:3px solid ${P.indigo}` });
  const T = { arjun: c("arjun", 2.5), well: c("well", 6), ar: c("ar", 9.5), right: c("right", 10.5), down: c("down", 11), how: c("how", 12) };
  const cam = camRig([
    { t: 0, pos: [-1.2, 6.4, 11.6], look: [-0.4, 0.2, -0.8] },
    { t: 0.1, pos: [0.2, 8.0, 10.6], look: [0.2, 0.0, -0.4], d: T.ar - 0.3 },
    { t: T.ar - 0.2, pos: [-1.6, 5.6, 6.4], look: [-1.8, 0.2, -1.6], d: 2.4 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    mood({ sun: 0.55, dusk: 0.2, aperture: 0.0008, bloom: 0.4 });
    back.set(t, { glow: 0, cloudFade: 0.6 });
    G.set(t, 0, 0, { idxOp: 0 });
    const hop = 0.18 * Math.max(0, Math.sin((t - T.ar) * 7)) * win(t, T.ar, T.how, 0.2);
    ar.set({ x: ctX(0), y: 0.16, z: ctZ(0) - 0.3, scale: 1.45, face: 1, hop, refDist: 8, nameOp: 1 });
    ta.set({ x: ctX(3) + 2.05, y: 0, z: ctZ(2) - 0.95, scale: 1.45, face: -1, refDist: 8, nameOp: win(t, T.well, 1e9, 0.4) });
    pin(W, rt, [ctX(0) + 1.15, 1.6, ctZ(0) - 0.2], win(t, T.right, 1e9, 0.3), { refDist: 7, ax: 0 });
    pin(W, dn, [ctX(0) + 0.35, 0.5, ctZ(0) + 1.45], win(t, T.down, 1e9, 0.3), { refDist: 7, ax: 0 });
    text(card, line1(P, `${mono(D.m, P.coralInk, 72)} rows <span style="color:${P.ink3}">×</span> ${mono(D.n, P.coralInk, 72)} columns`, { size: 52 }));
    hud(card, 960, 110, win(t, 0.2, T.how - 0.1, 0.35), { ax: -50 });
    text(q, line1(P, `routes to the well ${mono("=", P.ink3, 64)} ${mono("?", P.coralInk, 80)}`, { size: 54, edge: P.coral }));
    hud(q, 960, 110, win(t, T.how, 1e9, 0.35), { ax: -50, scale: 0.96 + 0.04 * ramp(t, T.how, 0.5, E.outBack) });
  }
  return { W, frame };
}
