// s03 "Amount three" (frames 1-12): amounts 1 and 2 brisk (coin 1 reads the cell one back; coin 3 is too big: stop),
// then the one cell at full pace, amount 3: coin 1 reads dp[2] (amber arc, the coin on it): 2 + 1 = 3, kept; coin 3
// reads dp[0]: 0 + 1 = 1; keep the smaller: dp[3] = 1; coin 4 is too big: stop. Rule card in the Stage's words, the
// trace's 'amounts solved' counter, the formula from the frame's vars at the bottom.
import { camRig, tag, hud, text } from "./lib.js";
import { setup, fort } from "./fort.js";
import { row, formula, ax, E, ramp, win } from "./run.js";
import { fAt, ruleCard, counterCard, line1 } from "./hudkit.js";
import D from "./data.js";

export const solvedCard = (P, fr) => counterCard(P, D.gaugeLabel, String(fr.filled), { of: D.gaugeMax, color: fr.filled === D.gaugeMax ? P.foundInk : P.ink, edge: fr.filled === D.gaugeMax ? P.found : P.rule });
export default function create(ctx) {
  const { W, P, c, brow, back, DUR, mood } = setup(ctx, { backZ: -18 });
  const F = fort(W);
  const R = row(W);
  const rule = tag(W, "", { size: 44 }), cnt = tag(W, "", { size: 44 }), form = tag(W, "", { size: 44 });
  const KEYS = [[0, 1], ...[2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((k) => [c("f" + k), k])];
  const T = { f8: c("f8", 10) };
  const cam = camRig([
    { t: 0, pos: [1.0, 3.0, 13.2], look: [1.0, 1.0, 0] },
    { t: 0.1, pos: [-1.6, 3.0, 11.6], look: [-1.6, 1.3, 0], d: 2.4 },
    { t: T.f8 - 1.2, pos: [-0.9, 3.1, 11.0], look: [-0.9, 1.4, 0], d: 2.2 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    mood({ sun: 0.5, dusk: 0.2, aperture: 0.0007, bloom: 0.4 });
    back.set(t, { glow: 0, cloudFade: 0.8 });
    F.set(t, { stairs: false, towerFade: 0, torches: 0.25 });
    const { f, since } = fAt(t, KEYS), fr = D.frames[f];
    R.set(t, f, since, {});
    text(rule, ruleCard(P, D.anchors[fr.at]));
    hud(rule, 960, 110, win(t, 0.2, 1e9, 0.3), { ax: -50 });
    text(cnt, solvedCard(P, fr));
    hud(cnt, 1700, 300, win(t, 0.3, 1e9, 0.3), { ax: -50, ay: -50 });
    text(form, line1(P, formula(P, fr), { edge: P.coral }));
    hud(form, 960, 960, win(t, c("f2") - 0.2, 1e9, 0.3), { ax: -50, ay: -50 });
    void ax; void E; void ramp;
  }
  return { W, frame };
}
