// s01 "Four words, one trail" (frame 0): midday at the trailhead of Arjun's signpost trail. One lone root post (the
// trace's frame 0: just the root); the preset's four words drop in as tiles; on Tara's "start the same" the first
// letter c of cat, car and card lights coral.
import { camRig } from "./lib.js";
import { setup, rig, E, ramp, clamp } from "./ins.js";
import { speakHop } from "./cards.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, DUR, brow, c } = setup(ctx);
  const r = rig(W, { seed: 9 });
  const cam = camRig([
    { t: 0, pos: [0.6, 4.6, 10.6], look: [-1.8, 0.7, -1.6] },
    { t: 0.1, pos: [-0.2, 5.4, 11.6], look: [-1.8, 0.6, -1.4], d: Math.max(4, c("tara", 8)) },
  ]);
  const tw = D.words.map((_, i) => c("w" + i, 0.4 + i * 0.35));
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const same = c("same", 1e9);
    r.set(t, { mode: 0, mood: 0.3, board: 0, roles: false, cast: 1, ptrOp: 0, taraX: -2.6, taraZ: 1.6, arjunX: 2.4, arjunZ: -2.0,
      wordShow: (i) => ramp(t, tw[i] - 0.25, 0.3),
      wordY: (i) => (1 - E.outBack(clamp((t - tw[i] + 0.25) / 0.5))) * 2.2,
      hiFirst: (i) => (D.words[i][0] === D.words[0][0] ? ramp(t, same, 0.4) : 0),
      show: (id) => (id === "t-" ? ramp(t, 0.05, 0.5, E.outBack) : 1),
      lit: (id) => (id === "t-" ? 0.6 + 0.3 * Math.sin(t * 2) : 0),
      taraHop: speakHop(t, c("tara", 1e9)) });
  }
  return { W, frame };
}
