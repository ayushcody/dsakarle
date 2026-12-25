// s01 "How deep?" (frame 0): lantern night. The five lanterns hang on strings within strings from the festival tree (the
// trace's tree 3; 9, 20; 15, 7); on "how deep" a coral plumb line drops beside them from the top lantern to the lowest
// ones. Tara at the left; Arjun at the right says his line (s01b).
import { setup, rig, member, talk, card2, mono, moodOf, camRig, E, ramp, win, TREE } from "./tk.js";
import { line } from "./lib.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c, fo } = setup(ctx);
  const r = rig(W);
  const tara = member(W, "Tara"), arjun = member(W, "Arjun");
  const top = card2(W);
  const deep = Math.max(...D.layout.map((n) => n.d));
  const yTop = r.pos(0)[1], yBot = yTop - deep * TREE.dy, px = TREE.cx - TREE.span / 2 - 0.9;
  const plumb = line(W, [[px, yTop + 0.2, 0.2], [px, yBot - 0.2, 0.2]], { color: P.coral, r: 0.06 });
  const cam = camRig([
    { t: 0, pos: [1.0, 5.8, 20.5], look: [-0.8, 4.6, -1.0] },
    { t: 0.2, pos: [-0.2, 4.8, 18.4], look: [-1.0, 3.9, -0.4], d: c("arjun", 8) },
    { t: c("arjun", 8) - 0.2, pos: [0.6, 3.9, 17.2], look: [0.2, 3.1, 0.4], d: 2.4 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    moodOf(W, 0.12);
    fo.set(t, {});
    r.set(t, 0, { lantern: 1, ptr: 0, roleOf: () => null, lit: () => 0, labelOp: () => ramp(t, 0.3, 0.6) });
    plumb.draw(ramp(t, c("deep"), 1.2, E.inOut), 1 - ramp(t, DUR - 0.6, 0.5));
    tara.set({ x: -6.6, z: 1.8, face: 1, nameOp: ramp(t, 0.6, 0.5) * (1 - ramp(t, c("arjun") - 0.4, 0.4)) });
    arjun.set({ x: 4.0, z: 1.8, face: -1, fade: ramp(t, c("arjun") - 1.2, 0.5), nameOp: win(t, c("arjun") - 0.4, 1e9, 0.3), hop: talk(t, c("arjun"), DUR) });
    top.set(`<div style="font-size:52px;font-weight:650">the most lanterns on ${mono("one path", P.coralInk, 54)}, top to bottom</div>`, 960, 175, win(t, c("most"), 1e9, 0.35), { edge: P.coral });
  }
  return { W, frame };
}
