// s01 "The wrong sign" (frame 0): afternoon at the fort. The stone sign, five sandstone letter blocks, spells horse (word a,
// Tara's, teal); the target ros (word b, Arjun's, indigo) floats above it. The three tools appear as they are named:
// insert, delete, replace (the Stage track's own words). Then Arjun's dare.
import { camRig, tag, hud, text, pill, pin } from "./lib.js";
import { setup, rig, E, ramp, win, lerp } from "./table.js";
import { sign, targetP, SIGN } from "./sign.js";
import { speakHop, line1 } from "./cards.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c, world, ta, ar } = setup(ctx);
  const r = rig(W, { ta, ar }), sg = sign(W);
  const want = pill(W, "should spell", { size: 44, weight: 650, color: P.ink2 });
  const tools = tag(W, "", { size: 40 });
  const cam = camRig([
    { t: 0, pos: [-0.4, 1.7, SIGN.z + 7.2], look: [-0.2, 1.15, SIGN.z - 0.4] },
    { t: 0.1, pos: [0.2, 1.9, SIGN.z + 8.0], look: [0, 1.2, SIGN.z - 0.6], d: Math.max(2.5, c("ar", 6) - 0.4) },
    { t: c("ar", 6) - 0.3, pos: [0, 2.6, SIGN.z + 9.4], look: [0, 1.4, SIGN.z - 2.2], d: 3.0 },
  ]);
  const TL = [["insert", c("ins")], ["delete", c("del")], ["replace", c("rep")]];
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    world(t, { sun: 0.3, torches: 0 });
    sg.set(t, { op: 1, refDist: 9 });
    r.set(t, 0, { boardK: 0, refDist: 9,
      hdrPos: (kind, k) => (kind === "col" ? targetP(k) : [0, -5, 0]),
      hdrOp: (kind, k) => (kind === "col" ? win(t, c("ros") - 0.1 + (k - 1) * 0.15, 1e9, 0.3) : 0),
      hdrHi: (kind) => (kind === "col" ? P.indigo : null),
      ta: { x: -2.9, z: SIGN.z - 0.2, face: 1, nameOp: win(t, 0.5, 1e9, 0.4), refDist: 9 },
      ar: { x: 2.9, z: SIGN.z - 0.2, face: -1, hop: speakHop(t, c("ar")), nameOp: win(t, 0.8, 1e9, 0.4), refDist: 9 } });
    const tp = targetP(1);
    pin(W, want, [tp[0] - 0.62, tp[1], tp[2]], win(t, c("ros") - 0.3, 1e9, 0.3), { refDist: 9, ax: -100 });
    text(tools, line1(P, TL.map(([w, t0]) => `<span style="display:inline-block;margin:0 14px;opacity:${ramp(t, t0 - 0.1, 0.3).toFixed(2)};color:${P.ink}">${w}</span>`).join(`<span style="color:${P.ink3}">·</span>`), { size: 54 }));
    hud(tools, 960, 1012, win(t, c("ins") - 0.2, c("ar") + 1.2, 0.3), { ax: -50, ay: -100 });
  }
  return { W, frame };
}
