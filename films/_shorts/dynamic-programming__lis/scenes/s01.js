// s01 "Six stones" (frame 0): afternoon at the hill fort. Six sandstone pillars stand by the wall, each as tall as the
// number carved on it (the Stage's preset a: 10 9 2 5 3 7). The climb's rules land as they are spoken: left to right,
// only ever up, skipping allowed. Tara asks for the longest climb.
import { camRig } from "./lib.js";
import { setup, rig, px, ph, E, ramp, win, line1, tag, hud, text } from "./climb.js";
import { speakHop } from "./cards.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c, world, ta, ar } = setup(ctx);
  const r = rig(W, { ta, ar });
  const rules = tag(W, "", { size: 40 });
  const cam = camRig([
    { t: 0, pos: [-5.2, 1.7, 10.6], look: [-0.5, 1.9, 0.4] },
    { t: 0.1, pos: [-3.6, 2.3, 12.0], look: [0.2, 1.9, 0.6], d: Math.max(3, c("climbs", 6) - 0.4) },
    { t: c("climbs", 6) - 0.2, pos: [0, 3.2, 14.0], look: [0, 1.9, 0.8], d: 3.2 },
  ]);
  const RL = [["left to right", c("climbs")], ["only ever up", c("up")], ["skip any", c("skip")]];
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    world(t, { sun: 0.32 });
    r.set(t, 0, { dpK: 0, ptrOp: 0, lblOp: 0, aOp: 1,
      glow: (i) => Math.max(0, Math.sin(Math.PI * Math.min(1, Math.max(0, (t - c("nums") - i * 0.42) / 0.6)))),
      ta: { face: 1, hop: speakHop(t, c("tq")), nameOp: win(t, 0.6, 1e9, 0.4) }, ar: { face: -1, nameOp: win(t, 0.9, 1e9, 0.4) } });
    text(rules, line1(P, RL.map(([w, t0]) => `<span style="display:inline-block;margin:0 12px;opacity:${ramp(t, t0 - 0.1, 0.3).toFixed(2)}">${w}</span>`).join(`<span style="color:${P.ink3}">·</span>`), { size: 54 }));
    hud(rules, 960, 1012, win(t, c("climbs") - 0.2, 1e9, 0.3), { ax: -50, ay: -100 });
  }
  return { W, frame };
}
