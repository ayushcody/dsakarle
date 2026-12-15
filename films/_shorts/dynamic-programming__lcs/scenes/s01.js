// s01 "Two banners" (frame 0): golden afternoon at the hill fort. Two cloth banners hang on the fort wall: Tara's word
// (teal band) A B C B and Arjun's (indigo band) B C A B, each standing under their own. On Tara's line "A then B" the
// letters A and B ring coral in both banners (code/examples.json demo: a common subsequence, checked for real).
import { camRig } from "./lib.js";
import { setup, rig, E, ramp, win } from "./table.js";
import { banners, banLetter, BAN } from "./banners.js";
import { speakHop } from "./cards.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c, world, ta, ar } = setup(ctx);
  const r = rig(W, { ta, ar }), bn = banners(W);
  const demo = D.ex.demo;
  const cam = camRig([
    { t: 0, pos: [-2.0, 3.0, 9.0], look: [-2.2, 3.0, -0.8] },
    { t: 0.1, pos: [-1.4, 3.0, 10.4], look: [-1.6, 2.8, -0.8], d: Math.max(2, c("arjun", 4) - 0.6) },
    { t: c("arjun", 4) - 0.4, pos: [0, 3.1, 13.4], look: [0, 2.6, -0.8], d: 3.2 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    world(t, { sun: 0.35, torches: 0 });
    bn.set(t);
    const hiOn = (kind, k) => {
      const lst = kind === "row" ? demo.inA : demo.inB;
      if (lst.includes(k - 1) && t >= c("tl") - 0.1) return P.coral;
      // each word is lit while it is read out
      const rd = kind === "row" ? win(t, c("tara") - 0.1, c("arjun") - 0.3, 0.2) : win(t, c("arjun") - 0.1, c("which") - 0.3, 0.2);
      return rd > 0.5 ? (kind === "row" ? P.teal : P.indigo) : null;
    };
    const show = (kind, k) => win(t, (kind === "row" ? 0.3 : 0.7) + (k - 1) * 0.15, 1e9, 0.3);
    r.set(t, 0, { boardK: 0, hdrPos: (kind, k) => banLetter(kind, k), hdrHi: hiOn, hdrOp: show, refDist: 11,
      ta: { x: BAN.x.row, z: 1.1, face: 1, hop: speakHop(t, c("tl")), nameOp: win(t, 0.6, 1e9, 0.4) },
      ar: { x: BAN.x.col, z: 1.1, face: -1, nameOp: win(t, 0.9, 1e9, 0.4) } });
  }
  return { W, frame };
}
