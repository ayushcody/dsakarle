// s04 "One subtraction" (frames 7-10): Arjun asks sum(2..4): l and r land, the coral window; prefix[5] and prefix[2]
// lift amber (frame 7); 12 − 2 = 10, the stretch turns found-green (frame 8). The trace's predict on frame 8
// (which-cells: "To get sum(0..1), which two prefix cells do we subtract?", its three options) replaces the rule card,
// held 2.5 s; the answer (frames 9-10): prefix[2] − prefix[0] = 2 − 0 = 2.
import { camRig } from "./lib.js";
import { setup, rig, track, hudRun, X, RUN, RUN2, CX, tag, hud, text, ramp, win } from "./rs.js";
import { speakHop } from "./cards.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c, world } = setup(ctx);
  const r = rig(W), h = hudRun(W);
  const pred = tag(W, "", { size: 40 });
  const Q = D.predicts.find((p) => p.frame === 8);
  const tr = track([[0, 6], ...[7, 8, 9, 10].map((n) => [c("f" + n), n])]);
  const cam = camRig([
    { t: 0, ...RUN },
    { t: 0.2, ...RUN2, d: Math.max(2.4, c("f8") - 0.4) },
    { t: c("f8") + 0.3, pos: [CX, 8.0, 12.9], look: [CX, 0, -0.9], d: 2.4 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.35, aperture: 0.0011, bloom: 0.4 }); world(t);
    const s = tr(t);
    r.set(t, s, { refDist: 15, arjunHop: speakHop(t, c("f7"), 0.25) });
    const pz = c("p8"), ans = t >= c("f9") - 0.1;
    h(t, s.f, { ruleOp: win(t, 0, pz - 0.3, 0.3), cntOp: 1 - win(t, pz - 0.3, c("f10") - 0.1, 0.3), ansT: s.f.vars.answer !== null ? s.tf : -9 });
    const opt = (o) => { const good = o === Q.answer; return `<span style="display:inline-block;margin:8px 10px 0;padding:2px 20px;border-radius:14px;border:3px solid ${ans ? (good ? P.found : P.rule) : P.rule};background:${ans && good ? P.found : P.raised};font-family:'JetBrains Mono',monospace;font-size:44px;font-weight:700;color:${ans ? (good ? "#FFFFFF" : P.ink3) : P.ink}">${ans && good ? "✓ " : ""}${o}</span>`; };
    text(pred, `<div style="background:${P.raised};border:3px solid ${ans ? P.found : P.coral};border-radius:18px;padding:12px 30px 16px;box-shadow:0 18px 50px rgba(0,0,0,.18);text-align:center">
      <div style="font-size:32px;font-weight:650;letter-spacing:0.08em;text-transform:uppercase;color:${ans ? P.foundInk : P.coralInk}">${ans ? "✓ Answer" : "Pause · what happens next?"}</div>
      <div style="font-size:46px;font-weight:650;color:${P.ink};margin-top:2px">${Q.prompt.replace(/sum\(0\.\.1\)/, `<span style="font-family:'JetBrains Mono',monospace;color:${P.coralInk}">sum(0..1)</span>`)}</div>
      <div>${Q.options.slice(0, 2).map(opt).join("")}</div><div>${Q.options.slice(2).map(opt).join("")}</div></div>`);
    hud(pred, 880, 118, win(t, pz - 0.2, 1e9, 0.35), { ax: -50, scale: 0.96 + 0.04 * ramp(t, pz - 0.2, 0.4) });
  }
  return { W, frame };
}
