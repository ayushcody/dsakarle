// s04 "Faster" (frames 4-19): the same rule up the row, fast-forwarded with a step counter: each cell's look (the two
// it reads, amber, with arcs) and fill (the sum pops in): 3, 5, 8, 13, 21, 34, 55. Then the trace's predict on frame 18
// ("What goes in dp[10]?"; dp[9] = 55 and dp[8] = 34 are on screen) replaces the rule card, held 2.5 s; the answer,
// frame 19: 89 pops into the top cell.
import { camRig, tag, hud, text } from "./lib.js";
import { setup, mono } from "./fort.js";
import { row, E, ramp, win, clamp } from "./run.js";
import { fAt, ruleCard, ffCard, line1, predictCard } from "./hudkit.js";
import { formula, filledCard } from "./s03.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, c, brow, back, DUR, mood } = setup(ctx);
  const R = row(W);
  const rule = tag(W, "", { size: 44 }), cnt = tag(W, "", { size: 44 }), step = tag(W, "", { size: 44 }), form = tag(W, "", { size: 44 }), pred = tag(W, "", { size: 44 });
  const KEYS = [[0, 3], ...[4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19].map((k) => [c("f" + k), k])];
  const T = { p18: c("p18", 30), f18: c("f18", 28), f19: c("f19", 34) };
  const pr = D.predicts.find((p) => p.frame === 18), F18 = D.frames[18], F19 = D.frames[19];
  const cam = camRig([
    { t: 0, pos: [-0.5, 2.45, 12.6], look: [-0.5, 1.0, 0] },
    { t: 0.2, pos: [0.3, 2.45, 12.4], look: [0.3, 1.0, 0], d: T.f18 - 0.6 },
    { t: T.f18 - 0.2, pos: [2.2, 2.3, 10.4], look: [2.4, 1.0, 0], d: 2.4 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    mood({ sun: 0.5, dusk: 0.2, aperture: 0.0008, bloom: 0.4 });
    back.set(t, { glow: 0, cloudFade: 0.6 });
    const { f, since } = fAt(t, KEYS), fr = D.frames[f];
    R.set(t, f, since, { flat: 1 });
    text(rule, ruleCard(P, D.anchors.fill));
    hud(rule, 960, 110, win(t, 0, T.p18 - 0.3, 0.3), { ax: -50 });
    const ansOn = t >= T.f19;
    text(pred, predictCard(P, `What goes in ${mono(`dp[${F18.cell[1]}]`, P.coralInk, 60)}?`,
      `${mono(`dp[${F19.cell[1]}]`, P.foundInk, 60)} ${mono("=", P.ink3, 56)} ${mono(F19.rows[0][F19.cell[1]], P.foundInk, 76)}`, ansOn));
    hud(pred, 960, 110, win(t, T.p18 - 0.1, 1e9, 0.35), { ax: -50, scale: 0.96 + 0.04 * ramp(t, T.p18 - 0.1, 0.5, E.outBack) });
    void pr;
    text(cnt, filledCard(P, fr));
    hud(cnt, 1700, 300, win(t, 0, 1e9, 0.3), { ax: -50, ay: -50 });
    text(step, ffCard(P, fr.i, D.frames.length - 1));
    hud(step, 960, 930, win(t, 0.2, T.f18 - 0.3, 0.3), { ax: -50, ay: -50 });
    text(form, line1(P, formula(P, fr), { edge: ansOn ? P.found : P.coral }));
    hud(form, 960, 930, win(t, T.f18, 1e9, 0.3), { ax: -50, ay: -50 });
    void clamp;
  }
  return { W, frame };
}
