// s04 "Which coin?" (frames 13-30): amounts 4 and 5 fast-forwarded with a step counter (coin 4 alone makes 4: one coin;
// 5 keeps 2). The trace's predict on frame 24 ("To make 6, which coin goes last?", its options as coins) replaces the
// rule card, held 2.5 s; then amount 6 at a steady pace: coin 1 gives 3, coin 3 reads dp[3] = 1: 2, coin 4 gives 3.
import { camRig, tag, hud, text } from "./lib.js";
import { setup, fort, mono } from "./fort.js";
import { row, formula, coinHtml, E, ramp, win } from "./run.js";
import { fAt, ruleCard, ffCard, line1, predictCard } from "./hudkit.js";
import { solvedCard } from "./s03.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, c, brow, back, DUR, mood } = setup(ctx, { backZ: -18 });
  const F = fort(W);
  const R = row(W);
  const rule = tag(W, "", { size: 44 }), cnt = tag(W, "", { size: 44 }), step = tag(W, "", { size: 44 }), form = tag(W, "", { size: 44 }), pred = tag(W, "", { size: 44 });
  const KEYS = [[0, 12], ...Array.from({ length: 18 }, (_, k) => k + 13).map((k) => [c("f" + k), k])];
  const T = { f24: c("f24", 8), p24: c("p24", 9), ans: c("ans", 13), f30: c("f30", 20) };
  const pr = D.predicts.find((p) => p.frame === 24);
  const coinOf = (s) => Number(String(s).replace(/\D/g, ""));
  const cam = camRig([
    { t: 0, pos: [-0.9, 3.1, 11.0], look: [-0.9, 1.4, 0] },
    { t: 0.1, pos: [0.3, 3.1, 13.0], look: [0.3, 1.3, 0], d: 2.4 },
    { t: T.f24 - 0.4, pos: [1.2, 3.2, 12.2], look: [1.2, 1.5, 0], d: 2.4 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    mood({ sun: 0.5, dusk: 0.25, aperture: 0.0007, bloom: 0.4 });
    back.set(t, { glow: 0, cloudFade: 0.8 });
    F.set(t, { stairs: false, towerFade: 0, torches: 0.25 });
    const { f, since } = fAt(t, KEYS), fr = D.frames[f];
    R.set(t, f, since, {});
    text(rule, ruleCard(P, D.anchors[fr.at]));
    hud(rule, 960, 110, win(t, 0, T.p24 - 0.3, 0.3) + win(t, T.ans + 2.2, 1e9, 0.3), { ax: -50 });
    const ansOn = t >= T.ans;
    const opts = pr.options.map((o) => { const v = coinOf(o), right = o === pr.answer; return `<span style="display:inline-block;margin:0 10px;opacity:${ansOn && !right ? 0.3 : 1}">${coinHtml(v, { s: 80, px: 48 })}</span>`; }).join("");
    text(pred, predictCard(P, `Make ${mono(D.amount, P.coralInk, 60)}: which coin goes last?<div style="display:flex;justify-content:center;margin-top:10px">${opts}</div>`,
      `coin ${mono(coinOf(pr.answer), P.foundInk, 72)} <div style="display:flex;justify-content:center;margin-top:10px">${opts}</div>`, ansOn));
    hud(pred, 960, 90, win(t, T.p24 - 0.1, T.ans + 2.0, 0.35), { ax: -50, scale: 0.96 + 0.04 * ramp(t, T.p24 - 0.1, 0.5, E.outBack) });
    text(cnt, solvedCard(P, fr));
    hud(cnt, 1700, 300, win(t, 0, 1e9, 0.3), { ax: -50, ay: -50 });
    text(step, ffCard(P, fr.i, D.frames.length - 1));
    hud(step, 960, 960, win(t, 0.2, T.f24 - 0.3, 0.3), { ax: -50, ay: -50 });
    text(form, line1(P, formula(P, fr), { edge: P.coral }));
    hud(form, 960, 960, win(t, T.f24, 1e9, 0.3), { ax: -50, ay: -50 });
  }
  return { W, frame };
}
