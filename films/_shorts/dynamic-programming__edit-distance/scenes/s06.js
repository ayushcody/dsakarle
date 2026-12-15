// s06 "Your turn": dusk at the fort, the finished board behind the end card (frame 32): "Step through it yourself" with
// the Stage track named exactly as on the site (Edit distance: insert, delete or replace); the re-carved sign in front.
import { camRig } from "./lib.js";
import { setup, rig, E, ramp } from "./table.js";
import { WIDE } from "./s02.js";
import { sign, SIGN } from "./sign.js";
import { EDITS } from "./s05.js";
import { endCard } from "./cards.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, DUR, brow, world, ta, ar } = setup(ctx);
  const r = rig(W, { ta, ar }), end = endCard(W, D.label), sg = sign(W);
  const cam = camRig([
    { t: 0, ...WIDE },
    { t: 0.2, pos: [WIDE.pos[0] + 1.2, WIDE.pos[1] + 0.6, WIDE.pos[2] + 2.4], look: WIDE.look, d: 3.6 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const dusk = ramp(t, 0, 3, E.inOutSine);
    world(t, { sun: 0.55 + 0.2 * dusk, dusk: 0.2 + 0.5 * dusk, torches: 0.2 + 0.7 * dusk, glow: 0.4 * dusk });
    sg.set(t, { edits: EDITS([-100, -100, -100]), settle: -50, green: 1, refDist: 9 });
    r.set(t, D.frames.length - 1, { refDist: 14, ta: { face: 1, nameOp: 0 }, ar: { face: -1, nameOp: 0 } });
    end(t);
  }
  return { W, frame };
}
