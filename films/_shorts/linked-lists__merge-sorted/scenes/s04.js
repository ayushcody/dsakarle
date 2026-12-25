// s04 "The leftover" (frames 16-17). Frame 16 (stop): a is null, so the loop stops; "a = null" by A's null stop. The
// trace's predict on frame 16 (leftover-list), held 2.5 s; the answer (frame 17, leftover): from list B, carriage 6
// rolls onto the main line behind 5 in one move, 5 -> 6 written coral.
import { tag, hud, pin, text, camRig, pill } from "./lib.js";
import { fair, line1, mono } from "./fair.js";
import { setup, rig, fposAt, ramp, win, MIDY } from "./merge.js";
import { ruleCard, mergedCard } from "./s03.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c } = setup(ctx);
  const fr = fair(W, { z: -10, tents: 5 });
  const r = rig(W);
  const rule = tag(W, "", { size: 40 }), cnt = tag(W, "", { size: 40 }), pred = tag(W, "", { size: 40 });
  const anull = pill(W, `${mono("a")} = ${mono("null")}`, { size: 48, weight: 700, color: P.teal, style: `border:3px solid ${P.teal}` });
  const cam = camRig([
    { t: 0, pos: [1.6, 12.4, 18.0], look: [1.6, 0.0, -0.9] },
    { t: 0.3, pos: [3.0, 11.6, 16.6], look: [3.0, 0.0, -0.8], d: c("p16", 5) },
    { t: c("f17", 9) - 0.6, pos: [3.6, 11.4, 16.4], look: [3.6, 0.0, -0.8], d: 3.0 },
  ]);
  const pq = D.frames[16].predict;
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.68, storm: 0.1, aperture: 0.0005, bloom: 0.46 }); fr.set(t, { glow: 0.5, dark: 0.12 });
    const fp = fposAt(t, [[0, 15], [c("f16"), 16]], 0.6);
    r.set(t, fp < 15.99 ? fp : 16 + ramp(t, c("f17") + 0.2, 1.6, (x) => x));
    const f = D.frames[Math.round(fp < 15.99 ? fp : 16 + (t > c("f17") + 1 ? 1 : 0))];
    text(rule, ruleCard(P, f.at));
    hud(rule, 960, 118, win(t, 0.1, c("p16") - 0.3, 0.3) + win(t, c("f17") + 3.2, 1e9, 0.3), { ax: -50 });
    text(cnt, mergedCard(P, f));
    hud(cnt, 1700, 330, win(t, 0.1, 1e9, 0.3), { ax: -50, ay: -50 });
    const na = r.cur.nA;
    pin(W, anull, [na[0] + 0.75, MIDY, na[2]], win(t, c("f16") + 0.2, c("f17") + 0.4, 0.3), { refDist: 12, minPx: 48, ax: 0 });
    // predict: frame 16's question, held through the pause, then answered on frame 17
    const ans = ramp(t, c("f17"), 0.4);
    text(pred, `<div style="background:${P.raised};border:3px solid ${ans > 0.5 ? P.found : P.coral};border-radius:18px;padding:16px 36px;box-shadow:0 18px 50px rgba(0,0,0,.18);text-align:center">
      <div style="font-size:32px;font-weight:650;letter-spacing:0.08em;text-transform:uppercase;color:${ans > 0.5 ? P.foundInk : P.coralInk}">${ans > 0.5 ? "Answer" : "Pause · what happens next?"}</div>
      <div style="font-size:52px;font-weight:650;color:${P.ink};margin-top:6px">${ans > 0.5 ? `${pq.answer} <span style="font-size:40px;color:${P.ink2}">(${mono(D.values[D.B[2]])} hangs on)</span>` : "Which list still has nodes?"}</div></div>`);
    hud(pred, 960, 118, win(t, c("p16") - 0.2, c("f17") + 3.0, 0.35), { ax: -50 });
  }
  return { W, frame };
}
