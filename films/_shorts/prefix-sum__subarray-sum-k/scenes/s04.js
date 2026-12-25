// s04 "Seen twice" (frames 10-17): fast-forward with "▸▸ step N of 19" (0.6 s a frame): add 1 (running 4), need 1 not seen,
// store 4; add -2 (running 2), need -1 seen once: count 2, stretch 2..4; store 2 (seen twice now). Then add 3 (running 5,
// frame 16) and the trace's predict on frame 16 ("Running sum 5, k = 3: is 2 in the map?" Yes / No) in the rule card's
// place, held 2.5 s; the answer (frame 17): Yes, 2 seen twice, +2, count 4, the stretches 5..5 and 1..5.
import { camRig } from "./lib.js";
import { setup, rig, track, hudRun, LAST, RUN, X, tag, hud, text, ramp, win } from "./ss.js";
import { stepPill, ffKeys, speakHop } from "./cards.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c, world } = setup(ctx);
  const r = rig(W), h = hudRun(W);
  const pred = tag(W, "", { size: 40 });
  const Q = D.predicts.find((p) => p.frame === 16);
  const tr = track([[0, 9], ...[10, 11, 12, 13, 14, 15, 16, 17].map((n) => [c("f" + n), n])]);
  const cam = camRig([
    { t: 0, ...RUN },
    { t: 0.2, pos: [X + 0.6, 7.6, 12.4], look: [X + 0.6, 0, 1.2], d: Math.max(3, c("f16") - 0.6) },
    { t: c("f16") - 0.2, pos: [X + 0.6, 7.4, 12.4], look: [X + 0.6, 0, 0.9], d: 2.4 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.35, aperture: 0.0011, bloom: 0.4 }); world(t);
    const s = tr(t);
    r.set(t, s, { taraHop: speakHop(t, c("f17"), 0.25) });
    const pz = c("p16"), ans = t >= c("f17") - 0.1, ff = t >= c("ff") - 0.1 && t < c("f16") - 0.2;
    h(t, s.f, { ruleOp: win(t, 0, pz - 0.3, 0.3), bottom: ff ? stepPill(P, s.fi, LAST) : undefined });
    const opt = (o) => { const good = o === Q.answer; return `<span style="display:inline-block;margin:8px 12px 0;padding:4px 30px;border-radius:14px;border:3px solid ${ans ? (good ? P.found : P.rule) : P.rule};background:${ans && good ? P.found : P.raised};font-size:48px;font-weight:700;color:${ans ? (good ? "#FFFFFF" : P.ink3) : P.ink}">${ans && good ? "✓ " : ""}${o}</span>`; };
    text(pred, `<div style="background:${P.raised};border:3px solid ${ans ? P.found : P.coral};border-radius:18px;padding:12px 34px 16px;box-shadow:0 18px 50px rgba(0,0,0,.18);text-align:center">
      <div style="font-size:32px;font-weight:650;letter-spacing:0.08em;text-transform:uppercase;color:${ans ? P.foundInk : P.coralInk}">${ans ? "✓ Answer · seen twice" : "Pause · what happens next?"}</div>
      <div style="font-size:50px;font-weight:650;color:${P.ink};margin-top:2px">${Q.prompt}</div>
      <div>${Q.options.map(opt).join("")}</div></div>`);
    hud(pred, 860, 118, win(t, pz - 0.2, 1e9, 0.35), { ax: -50, scale: 0.96 + 0.04 * ramp(t, pz - 0.2, 0.4) });
    void ffKeys;
  }
  return { W, frame };
}
