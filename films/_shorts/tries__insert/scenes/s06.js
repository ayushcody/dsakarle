// s06 "Your turn": dusk on the signpost trail, every lantern lit, the finished trie (frame 42, word posts found-green)
// behind the end card: "Step through it yourself" with the Stage track named exactly as on the site (Insert words).
import { camRig } from "./lib.js";
import { setup, rig, ramp, E } from "./ins.js";
import { endCard } from "./cards.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, DUR, brow } = setup(ctx);
  const r = rig(W, { seed: 9 }), end = endCard(W, D.label);
  const L = D.frames.length - 1;
  const cam = camRig([
    { t: 0, pos: [1.0, 5.2, 9.0], look: [-1.6, 0.4, -1.0] },
    { t: 0.2, pos: [1.4, 7.4, 13.4], look: [-0.4, 0.6, -1.6], d: 4.0 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const dusk = ramp(t, 0, 3, E.inOutSine);
    r.set(t, { K: [[0, L]], mode: 0, mood: 0.62 + 0.12 * dusk, board: 0, words: 0, roles: false, found: true, cast: 0, arjunCast: 1, arjunX: 4.4, arjunZ: -0.6, nameOp: 0, lit: () => 1 });
    end(t);
  }
  return { W, frame };
}
