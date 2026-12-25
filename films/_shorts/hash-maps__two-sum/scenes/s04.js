// s04 "Is it seen?" (frames 7-14): frames 7-12 fast-forwarded ("▸▸ step N of 16": 2 needs 7, 4 needs 5, both stored);
// frame 13: at 6, need 3, the trace's predict on frame 13 held 2.5 s as a Yes/No card from the trace; the answer
// (frame 14): 3 sits in bucket 3, stored from index 1.
import { tag, hud, text, camRig } from "./lib.js";
import { setup, rig, track, hudRun, LAST } from "./ts.js";
import { stepPill, win, ramp } from "./cards.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, field, bd, c } = setup(ctx);
  const r = rig(W), h = hudRun(W);
  const pred = tag(W, "", { size: 40 });
  const Q = D.predicts.find((p) => p.frame === 13);
  const tr = track([[0, 6], ...[7, 8, 9, 10, 11, 12, 13, 14].map((n) => [c(`f${n}`), n])]);
  const cam = camRig([
    { t: 0, pos: [-1.9, 3.1, 17.8], look: [-1.9, 2.3, 0.3] },
    { t: c("f13", 6) - 0.3, pos: [-1.6, 3.1, 17.4], look: [-1.6, 2.3, 0.3], d: 2.4 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.18, aperture: 0.0005, bloom: 0.42 }); bd.set(t, { cloudFade: 0.75 }); field.set({ dim: 0.35 });
    const s = tr(t);
    r.set(t, s);
    const pz = c("p13"), ans = t >= c("f14") - 0.1, ff = t < c("f13") - 0.2;
    h(t, s.f, { ruleOp: win(t, 0, pz - 0.3, 0.3), 
      bottom: ff ? stepPill(P, s.fi, LAST) : undefined });
    const opt = (o) => { const good = o === Q.answer; return `<span style="display:inline-block;margin:6px 12px 0;padding:6px 28px;border-radius:14px;border:3px solid ${ans ? (good ? P.found : P.error) : P.rule};color:${ans ? (good ? P.foundInk : P.error) : P.ink};${ans && !good ? "text-decoration:line-through;" : ""}">${ans ? (good ? "✓ " : "✗ ") : ""}${o}</span>`; };
    text(pred, `<div style="background:${P.raised};border:3px solid ${ans ? P.found : P.coral};border-radius:18px;padding:14px 40px;box-shadow:0 18px 50px rgba(0,0,0,.18);text-align:center;white-space:normal;max-width:1150px">
      <div style="font-size:34px;font-weight:650;letter-spacing:0.08em;text-transform:uppercase;color:${ans ? P.foundInk : P.coralInk}">${ans ? "✓ Answer" : "Pause · what happens next?"}</div>
      <div style="font-size:50px;font-weight:650;color:${P.ink};margin-top:4px">${Q.prompt}</div><div style="font-size:46px;font-weight:650">${Q.options.map(opt).join("")}</div>
      ${ans ? `<div style="font-size:40px;color:${P.ink2};margin-top:6px">${Q.why}</div>` : ""}</div>`);
    hud(pred, 960, 100, win(t, pz - 0.2, 1e9, 0.35), { ax: -50, scale: 0.96 + 0.04 * ramp(t, pz - 0.2, 0.4) });
  }
  return { W, frame };
}
