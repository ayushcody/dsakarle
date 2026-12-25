// s04 "Climbing back" (frames 9-11), the SIGNATURE: the predict's answer (frame 9: fact(2) returns 2 × 1 = 2), then
// fact(3) returns 3 × 2 = 6 (10) and fact(4) returns 4 × 6 = 24 (11). Each note tears off and the found-green answer
// chip drops onto the note below it, growing 1 -> 2 -> 6 -> 24, while the camera glides down to a low angle beside the
// pile; on 24 the last note turns green and the chip lands big on the empty crate. Arjun answers Tara's question.
import { camRig } from "./lib.js";
import { setup, world, rig, hudRun, fposAt, ramp, win, E, mono, SX } from "./fct.js";
import { speakHop } from "./cards.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c, mood, back } = setup(ctx);
  const set = world(W, mood, back);
  const r = rig(W), h = hudRun(W);
  const cam = camRig([
    { t: 0, pos: [0.0, 1.8, 8.5], look: [0.0, 1.3, 1.0] },
    { t: c("f9", 3) - 0.6, pos: [1.7, 0.95, 8.3], look: [0.1, 1.05, 1.0], d: 3.2, e: E.inOut },
    { t: c("f11", 8) + 0.3, pos: [1.4, 0.7, 8.0], look: [0.0, 0.95, 1.0], d: 2.2 },
    { t: c("arjun", 11) - 0.9, pos: [0.0, 1.85, 9.0], look: [0.0, 1.3, 1.0], d: 3.0 },
  ]);
  const K = [[0, 8], [c("f9"), 9], [c("f10"), 10], [c("f11"), 11]];
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    set(t, { sun: 0.26 });
    const fp = fposAt(t, K, 1.1);
    const g = ramp(t, c("tf") - 0.1, 0.5);
    r.set(t, fp, { nameOp: 0, cast: 1, taraOp: 0, arjunOp: ramp(t, c("arjun") - 1.2, 0.6), arjunHop: speakHop(t, c("arjun")), chipBig: ramp(t, c("empty"), 0.8, E.out), lastGreen: g });
    const f = D.frames[Math.round(fp)];
    h(t, f, { ruleOp: win(t, c("f10") - 0.3, c("tf"), 0.3), cntOp: 1,
      predict: { frame: 8, op: win(t, 0, c("f10") - 0.3, 0.3), answered: t > c("f9") - 0.1 },
      low: { html: `${mono(`fact(${D.n})`, P.ink)} = ${mono(String(D.result), P.foundInk)}`, edge: P.found, op: ramp(t, c("empty") + 0.2, 0.4) } });
  }
  return { W, frame };
}
