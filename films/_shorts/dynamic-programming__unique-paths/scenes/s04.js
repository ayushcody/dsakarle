// s04 "Row by row" (frames 4-13): back to the whole courtyard, fast-forwarded with a step counter: each stone's look
// (above and left, amber, arcs) and fill: 3, 4, then 3, 6. Then the trace's predict on frame 12 ("What goes in
// dp[2][3]?"; above 4 and left 6 on screen) replaces the rule card, held 2.5 s; the answer, frame 13: 10 pops in.
import { camRig, tag, hud, text } from "./lib.js";
import { setup, mono, ctX, ctZ } from "./fort.js";
import { grid, E, ramp, win } from "./run.js";
import { fAt, ruleCard, ffCard, line1, predictCard } from "./hudkit.js";
import { formula, filledCard } from "./s03.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, c, brow, back, DUR, mood } = setup(ctx);
  const G = grid(W);
  const rule = tag(W, "", { size: 44 }), cnt = tag(W, "", { size: 44 }), step = tag(W, "", { size: 44 }), form = tag(W, "", { size: 44 }), pred = tag(W, "", { size: 44 });
  const KEYS = [[0, 3], ...[4, 5, 6, 7, 8, 9, 10, 11, 12, 13].map((k) => [c("f" + k), k])];
  const T = { f12: c("f12", 9), p12: c("p12", 11), f13: c("f13", 15) };
  const F12 = D.frames[12], F13 = D.frames[13];
  const cam = camRig([
    { t: 0, pos: [ctX(0.5), 6.2, ctZ(1) + 5.0], look: [ctX(0.5), 0, ctZ(0.55)] },
    { t: 0.1, pos: [0.2, 10.4, 8.8], look: [0.2, 0, -0.7], d: 2.6 },
    { t: T.f12 - 0.2, pos: [ctX(1.9), 9.4, ctZ(2) + 6.6], look: [ctX(1.8), 0, ctZ(1.1)], d: 2.4 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    mood({ sun: 0.55, dusk: 0.28, aperture: 0.0008, bloom: 0.4 });
    back.set(t, { glow: 0, cloudFade: 0.6 });
    const { f, since } = fAt(t, KEYS), fr = D.frames[f];
    G.set(t, f, since, { refDist: 9.5 });
    text(rule, ruleCard(P, D.anchors.fill));
    hud(rule, 960, 110, win(t, 0, T.p12 - 0.3, 0.3), { ax: -50 });
    const ansOn = t >= T.f13, [r, cc] = F12.cell;
    text(pred, predictCard(P, `What goes in ${mono(`dp[${r}][${cc}]`, P.coralInk, 60)}?`,
      `${mono(`dp[${r}][${cc}]`, P.foundInk, 60)} ${mono("=", P.ink3, 56)} ${mono(F13.rows[r][cc], P.foundInk, 76)}`, ansOn));
    hud(pred, 960, 110, win(t, T.p12 - 0.1, 1e9, 0.35), { ax: -50, scale: 0.96 + 0.04 * ramp(t, T.p12 - 0.1, 0.5, E.outBack) });
    text(cnt, filledCard(P, fr));
    hud(cnt, 1700, 300, win(t, 0, 1e9, 0.3), { ax: -50, ay: -50 });
    text(step, ffCard(P, fr.i, D.frames.length - 1));
    hud(step, 960, 960, win(t, 0.2, T.f12 - 0.3, 0.3), { ax: -50, ay: -50 });
    text(form, line1(P, formula(P, fr), { edge: ansOn ? P.found : P.coral }));
    hud(form, 960, 960, win(t, T.f12, 1e9, 0.3), { ax: -50, ay: -50 });
  }
  return { W, frame };
}
