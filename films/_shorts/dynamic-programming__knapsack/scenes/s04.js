// s04 "Row by row" (frames 5-25): the whole shelf, fast-forwarded with a step counter: item one's row of 3s, item two's
// 4, 4 and 7, item three's copies and 5. The trace's predict on frame 24 (take-or-skip on dp[3][5]: skip keeps 7, take
// gives 5), its options from the trace, replaces the rule card, held 2.5 s; the answer, frame 25: skipping wins, 7.
import { camRig, tag, hud, text } from "./lib.js";
import { setup, fort, mono } from "./fort.js";
import { shelf, formula, cx, cy, E, ramp, win } from "./run.js";
import { fAt, ruleCard, ffCard, line1, predictCard } from "./hudkit.js";
import { filledCard } from "./s03.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, c, brow, back, DUR, mood } = setup(ctx, { backZ: -18 });
  const F = fort(W);
  const S = shelf(W);
  const rule = tag(W, "", { size: 44 }), cnt = tag(W, "", { size: 44 }), step = tag(W, "", { size: 44 }), form = tag(W, "", { size: 44 }), pred = tag(W, "", { size: 44 });
  const KEYS = [[0, 4], ...Array.from({ length: 21 }, (_, k) => k + 5).map((k) => [c("f" + k), k])];
  const T = { f24: c("f24", 12), p24: c("p24", 14), f25: c("f25", 18) };
  const pr = D.predicts.find((p) => p.frame === 24), [pi, pw] = D.frames[24].cell;
  const opt = (o, on) => `<span style="display:inline-block;margin:0 10px;padding:2px 20px;border-radius:12px;border:3px solid ${on ? P.found : P.rule};opacity:${t0on(on)}">${o}</span>`;
  let ansNow = false; const t0on = (on) => (ansNow && !on ? 0.3 : 1);
  const cam = camRig([
    { t: 0, pos: [cx(1.4), cy(0.5) + 0.2, 9.6], look: [cx(1.4), cy(0.5) + 0.35, 0] },
    { t: 0.1, pos: [cx(2.5), 3.4, 12.6], look: [cx(2.5), 3.0, 0], d: 2.6 },
    { t: T.f24 - 0.3, pos: [cx(2.9), 4.2, 15.5], look: [cx(2.9), 3.95, 0], d: 2.4 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    mood({ sun: 0.45, dusk: 0.28, aperture: 0.0007, bloom: 0.4 });
    back.set(t, { glow: 0, cloudFade: 0.8 });
    F.set(t, { stairs: false, towerFade: 0, torches: 0.35 });
    const { f, since } = fAt(t, KEYS), fr = D.frames[f];
    S.set(t, f, since, { refDist: 11, pillOp: f === 24 ? 1 : 0, capOp: 0 });
    text(rule, ruleCard(P, D.anchors[fr.at === "look" || fr.at === "pick" ? "pick" : fr.at]));
    hud(rule, 960, 110, win(t, 0, T.p24 - 0.3, 0.3), { ax: -50 });
    ansNow = t >= T.f25;
    text(pred, predictCard(P, `${mono(`dp[${pi}][${pw}]`, P.coralInk, 60)}: skip or take?<div style="margin-top:8px">${pr.options.map((o) => opt(o, false)).join("")}</div>`,
      `<div>${pr.options.map((o) => opt(o, o === pr.answer)).join("")}</div>`, ansNow));
    hud(pred, 960, 90, win(t, T.p24 - 0.1, 1e9, 0.35), { ax: -50, scale: 0.96 + 0.04 * ramp(t, T.p24 - 0.1, 0.5, E.outBack) });
    text(cnt, filledCard(P, fr));
    hud(cnt, 1700, 300, win(t, 0, 1e9, 0.3), { ax: -50, ay: -50 });
    text(step, ffCard(P, fr.i, D.frames.length - 1));
    hud(step, 960, 980, win(t, 0.2, T.f24 - 0.3, 0.3), { ax: -50, ay: -50 });
    text(form, line1(P, formula(P, fr), { edge: ansNow ? P.found : P.coral }));
    hud(form, 960, 980, win(t, T.f24, 1e9, 0.3), { ax: -50, ay: -50 });
  }
  return { W, frame };
}
