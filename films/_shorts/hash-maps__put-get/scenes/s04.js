// s04 "Collision" (frames 5-10): put 17 c hashes to bucket 2, where 12 lives (frame 5); the trace's predict on frame 5
// (collision), held 2.5 s, as a two-option card from the trace; the answer: compare 12 with 17 (frame 6), 17:c chains after it
// (frame 7). Then put 12 d: bucket 2 (frame 8), same key (frame 9), a becomes d (frame 10, the tile pops amber).
import { tag, hud, text, camRig } from "./lib.js";
import { setup, rig, track } from "./hm.js";
import { hudRun } from "./hud.js";
import { win, ramp } from "./cards.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, field, bd, c } = setup(ctx);
  const r = rig(W), h = hudRun(W);
  const pred = tag(W, "", { size: 40 });
  const Q = D.predicts.find((p) => p.frame === 5);
  const tr = track([[0, 4], [c("f5"), 5], [c("f6"), 6], [c("f7"), 7], [c("f8"), 8], [c("f9"), 9], [c("f10"), 10]]);
  const cam = camRig([
    { t: 0, pos: [1.0, 3.4, 18.0], look: [1.0, 2.6, 0] },
    { t: c("f5", 1) - 0.2, pos: [1.8, 3.3, 16.0], look: [1.8, 2.8, 0], d: 2.6 },
    { t: c("f8", 14) - 0.3, pos: [1.4, 3.4, 17.0], look: [1.4, 2.7, 0], d: 2.6 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.18, aperture: 0.0005, bloom: 0.42 }); bd.set(t, { cloudFade: 0.75 }); field.set({ dim: 0.35 });
    const s = tr(t);
    r.set(t, s);
    const pz = c("p5"), ans = t >= c("f6") - 0.1;
    h(t, s.f, { ruleOp: win(t, 0.2, pz - 0.3, 0.3) + win(t, c("f8") - 0.2, 1e9, 0.3), opOp: 1, cntOp: 1 - win(t, pz - 0.3, c("f8") - 0.3, 0.3) });
    const opt = (o) => { const good = o === Q.answer; return `<span style="display:inline-block;margin:6px 12px 0;padding:6px 24px;border-radius:14px;border:3px solid ${ans ? (good ? P.found : P.error) : P.rule};color:${ans ? (good ? P.foundInk : P.error) : P.ink};${ans && !good ? "text-decoration:line-through;" : ""}">${ans ? (good ? "✓ " : "✗ ") : ""}${o}</span>`; };
    text(pred, `<div style="background:${P.raised};border:3px solid ${ans ? P.found : P.coral};border-radius:18px;padding:14px 40px;box-shadow:0 18px 50px rgba(0,0,0,.18);text-align:center;white-space:normal;max-width:1150px">
      <div style="font-size:34px;font-weight:650;letter-spacing:0.08em;text-transform:uppercase;color:${ans ? P.foundInk : P.coralInk}">${ans ? "✓ Answer" : "Pause · what happens next?"}</div>
      <div style="font-size:48px;font-weight:650;color:${P.ink};margin-top:4px">${Q.prompt}</div><div style="font-size:46px;font-weight:650">${Q.options.map(opt).join("")}</div></div>`);
    hud(pred, 960, 100, win(t, pz - 0.2, c("f8") - 0.3, 0.35), { ax: -50, scale: 0.96 + 0.04 * ramp(t, pz - 0.2, 0.4) });
  }
  return { W, frame };
}
