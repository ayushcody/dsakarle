// s01 "Down one branch first" (frame 0): dusk in the forest clearing, lantern-festival night. Six unlit lanterns hang from
// the festival tree's bough (the trace's tree 7, 2, 9, 5, 1, 4); Tara at the left wants to write every one down. On
// "each branch" a coral ring runs down the left branch, 7 -> 2 -> 5. Tara asks her line (s01b).
import { setup, rig, member, talk, lineHtml, card2, mono, moodOf, camRig, E, ramp, win, clamp, LAY, IDX } from "./tk.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c, fo } = setup(ctx);
  const r = rig(W);
  const tara = member(W, "Tara");
  const top = card2(W);
  const branch = [D.layout[0], ...[1, 3].map((i) => D.layout[i])].map((n) => IDX[String(n.v)]); // root, its left, its left: the left branch
  const cam = camRig([
    { t: 0, pos: [1.0, 5.8, 20.5], look: [-0.8, 4.8, -1.0] },
    { t: 0.2, pos: [-0.2, 5.0, 18.2], look: [-1.0, 4.2, -0.6], d: c("tara", 9) },
    { t: c("tara", 9) - 0.2, pos: [-2.4, 3.8, 15.6], look: [-2.2, 3.4, 0.4], d: 2.6 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    moodOf(W, 0.12);
    fo.set(t, {});
    const tb = c("branch");
    const on = (k) => ramp(t, tb + 0.45 * k, 0.35);
    r.set(t, 0, { lantern: 1, ptr: 0, roleOf: (F, i) => { const k = branch.indexOf(i); return k >= 0 && on(k) > 0.5 && t < c("tara") ? "focus" : null; },
      lit: (F, i) => { const k = branch.indexOf(i); return k >= 0 ? 0.6 * on(k) * (1 - ramp(t, c("tara"), 0.5)) : 0; }, labelOp: () => ramp(t, 0.3, 0.6) });
    const tt = c("tara");
    tara.set({ x: -5.0, z: 1.4, face: 1, hop: talk(t, tt, DUR), nameOp: ramp(t, 0.6, 0.5) });
    top.set(`<div style="font-size:52px;font-weight:650">write every lantern, ${mono("one branch at a time", P.coralInk, 54)}</div>`, 960, 175, win(t, c("finish"), 1e9, 0.35), { edge: P.coral });
    void E; void clamp; void LAY;
  }
  return { W, frame };
}
