// s05 "Name it": the lit stairs flatten into the site's picture (shape: a grid labelled dp): a row of 11 cells with
// indexes 0 to 10 on top, the values from code/examples.json "dp". dp[i] = ways to reach stair i (a subproblem).
// dp[0] and dp[1] turn found green: the base cases (stand still, one step). Then the transition docks at the bottom,
// and the cell in focus (coral) reads the two cells behind it (amber, compare), with arcs, as on the lesson page.
import { E, ramp, win, lerp, clamp, camRig, tag, hud, pin, pill, text, line } from "./lib.js";
import { setup, fort, box, cap, mono, stairX, N, FACE_Z, ROW_H } from "./fort.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, c, brow, back, DUR, mood, dark } = setup(ctx);
  const F = fort(W);
  const def = tag(W, "", { size: 44 }), form = tag(W, "", { size: 44 });
  const dpLab = pill(W, `<span style="font-family:'JetBrains Mono',monospace">dp</span>`, { size: 52, weight: 700, color: P.ink });
  const sub = pill(W, "subproblem", { size: 46, weight: 650, color: P.coralInk, style: `border:3px solid ${P.coral}` });
  const baseP = pill(W, "base cases", { size: 46, weight: 650, color: P.foundInk, style: `border:3px solid ${P.found}` });
  const still = pill(W, "stand still", { font: "hand", size: 54, weight: 500, color: P.ink2 }), one = pill(W, "one step", { font: "hand", size: 54, weight: 500, color: P.ink2 });
  const FC = 5;  // the demo cell: dp[5] reads dp[4] and dp[3]
  const arcPts = (a, b, h) => { const pts = []; for (let k = 0; k <= 14; k++) { const u = k / 14; pts.push([lerp(stairX(a), stairX(b), u), ROW_H + 0.12 + Math.sin(Math.PI * u) * h, FACE_Z - 0.1]); } return pts; };
  const a1 = line(W, arcPts(FC - 1, FC, 0.45), { color: P.amber, r: 0.045 }), a2 = line(W, arcPts(FC - 2, FC, 0.8), { color: P.amber, r: 0.045 });
  const T = { names: c("names", 1), flat: c("flat", 3), dp: c("dp", 5.5), cell: c("cell", 7.5), sub: c("sub", 10.5), first: c("first", 13.5), base: c("base", 15), still: c("still", 17.5), single: c("single", 20),
    every: c("every", 24), trans: c("trans", 26.5), formula: c("formula", 28.5), page: c("page", 33), focus: c("focus", 35), behind: c("behind", 37) };
  const cam = camRig([
    { t: 0, pos: [0.3, 3.0, 13.6], look: [0.3, 2.5, 0] },
    { t: T.flat - 0.2, pos: [-0.5, 2.4, 12.4], look: [-0.5, 1.0, 0], d: 2.4 },
    { t: T.first - 0.3, pos: [-2.4, 2.2, 8.2], look: [-2.6, 1.0, 0], d: 2.0 },
    { t: T.every - 0.3, pos: [-0.5, 2.4, 12.4], look: [-0.5, 1.0, 0], d: 2.0 },
    { t: T.page - 0.3, pos: [-0.5, 2.4, 12.4], look: [-0.5, 1.0, 0], d: 2.0 },
  ]);

  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    mood({ sun: 0.45, dusk: 0.2, aperture: 0.0008, bloom: 0.4 });
    back.set(t, { glow: dark ? 0.6 : 0, cloudFade: 0.6 });
    const flat = ramp(t, T.flat, 2.0, E.inOut);
    const baseOn = t >= T.base, focOn = t >= T.focus;
    const tint = [], tintK = [], edge = [], col = [];
    for (let i = 0; i <= N; i++) {
      let r = null, k = 0;
      if (baseOn && i <= 1 && !focOn) { r = P.found; k = 0.45; }
      if (t >= T.sub && t < T.first && i === 7) { r = P.coral; k = 0.4; }
      if (focOn && i === FC) { r = P.coral; k = 0.4; }
      if (focOn && (i === FC - 1 || i === FC - 2)) { r = P.amber; k = 0.35; }
      tint.push(r); tintK.push(k);
      edge.push(r ?? P.edge); col.push(r === P.coral ? P.coralInk : r === P.amber ? P.amberInk : r === P.found ? P.foundInk : P.ink);
    }
    F.set(t, { flat, towerFade: 1 - ramp(t, T.flat, 1.2), vals: D.dp, lit: D.dp.map(() => 0.5 * (1 - flat)), tint, tintK, plaqueEdge: edge, plaqueColor: col,
      idxOp: ramp(t, T.dp, 0.6), refDist: lerp(13, 10.5, flat), plaquePx: Math.round(lerp(76, 84, flat)), plaqueW: Math.round(lerp(96, 104, flat)), torches: dark ? 1 : 0.25 });
    pin(W, dpLab, [stairX(0) - 0.95, ROW_H * 0.55, FACE_Z], ramp(t, T.dp, 0.5), { refDist: 10.5 });
    pin(W, sub, [stairX(7), -0.35, FACE_Z + 0.4], win(t, T.sub, T.first - 0.2, 0.3), { refDist: 10.5 });
    pin(W, baseP, [(stairX(0) + stairX(1)) / 2 + 1.2, -0.4, FACE_Z + 0.4], win(t, T.base, T.still - 0.2, 0.3), { refDist: 9 });
    pin(W, still, [stairX(0) - 0.15, -0.35, FACE_Z + 0.4], win(t, T.still, T.every, 0.3), { refDist: 9 });
    pin(W, one, [stairX(1) + 0.35, -0.75, FACE_Z + 0.4], win(t, T.single, T.every, 0.3), { refDist: 9 });
    // the definition (top) and the transition (bottom)
    text(def, box(P, `${mono("dp[i]", P.coralInk, 60)} <span style="font-size:52px;font-weight:650;color:${P.ink}">= ways to reach stair ${mono("i", P.coralInk, 60)}</span>`));
    hud(def, 960, 140, win(t, T.cell, T.every - 0.2, 0.35), { ax: -50, ay: 0 });
    const vals = focOn ? `${mono(`dp[${FC}]`, P.coralInk, 64)} ${mono("=", P.ink2, 64)} ${mono(D.dp[FC - 1], P.amberInk, 64)} ${mono("+", P.ink2, 64)} ${mono(D.dp[FC - 2], P.amberInk, 64)} ${mono("=", P.ink2, 64)} ${mono(D.dp[FC], P.ink, 72)}`
      : `${mono("dp[i]", P.coralInk, 64)} ${mono("=", P.ink2, 64)} ${mono("dp[i − 1]", P.amberInk, 64)} ${mono("+", P.ink2, 64)} ${mono("dp[i − 2]", P.amberInk, 64)}`;
    text(form, box(P, `${cap("the transition", P.ink3, 30)}${vals}`, { edge: P.coral, bw: 3 }));
    hud(form, 960, 140, win(t, T.trans, 1e9, 0.35), { ax: -50, ay: 0, scale: lerp(0.94, 1, ramp(t, T.trans, 0.5, E.outBack)) });
    a1.draw(ramp(t, T.behind - 0.4, 0.6), win(t, T.focus, 1e9, 0.3));
    a2.draw(ramp(t, T.behind - 0.1, 0.6), win(t, T.focus, 1e9, 0.3));
  }
  return { W, frame };
}
