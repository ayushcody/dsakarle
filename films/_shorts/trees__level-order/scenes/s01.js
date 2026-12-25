// s01 "Row by row" (frame 0): photo time at the lantern festival. The crew stands in the chart's shape under the hanging
// lanterns (the trace's tree 3; 9, 20; 15, 7): the head at the back, her helpers, then theirs; row pills appear on
// "the head", "her helpers", "theirs"; strings draw from each person to their own helpers. Tara (s01b) at the left.
import { setup, rig, member, talk, dock, lineHtml, mono, moodOf, camRig, E, ramp, win, pill, pin, TREE } from "./tk.js";
import { line } from "./lib.js";
import { crew } from "./world.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c, fo } = setup(ctx);
  const r = rig(W);
  const tara = member(W, "Tara");
  const L = D.layout, people = crew(W, L.map((n) => n.v));
  // each person stands under their lantern, deeper rows nearer the camera
  const spot = L.map((n, i) => { const p = r.pos(i); return [p[0] * 0.85, -1.2 + n.d * 2.2]; });
  const strings = L.map((n, i) => (n.parent === null ? null : line(W, [[spot[n.parent][0], 0.06, spot[n.parent][1]], [(spot[n.parent][0] + spot[i][0]) / 2, 0.1, (spot[n.parent][1] + spot[i][1]) / 2], [spot[i][0], 0.06, spot[i][1]]], { color: P.amber, r: 0.05 })));
  const rowP = L.map((n) => pill(W, `row ${n.d + 1}`, { size: 44, color: n.d === 0 ? P.coralInk : P.ink2 }));
  const top = dock(W);
  const cam = camRig([
    { t: 0, pos: [1.2, 5.2, 19.0], look: [-0.8, 3.2, -0.6] },
    { t: 0.2, pos: [0.2, 4.8, 16.8], look: [-1.0, 2.6, 0.2], d: c("tara", 9) },
    { t: c("tara", 9) - 0.2, pos: [-2.4, 4.2, 15.6], look: [-2.0, 1.8, 1.2], d: 2.6 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    moodOf(W, 0.2);
    fo.set(t, {});
    r.set(t, 0, { lantern: 1, ptr: 0, posOf: (i) => { const p = r.T.pos(i); return [p[0], p[1] + 2.0, p[2] - 2.4]; }, roleOf: () => null, lit: (F, i) => { const k = [c("head"), c("helpers"), c("theirs")][L[i].d]; return t >= k && t < c("tara") ? 1 : 0.15; }, labelOp: () => 0 });
    const tr = [c("head"), c("helpers"), c("theirs")];
    people.forEach((p, i) => {
      const d = L[i].d, hot = t >= tr[d] && t < tr[d] + 1.4; // the named row hops
      p.set({ x: spot[i][0], z: spot[i][1], scale: 1.6, face: spot[i][0] > TREE.cx ? -1 : 1, fade: 1, refDist: 12, hop: hot ? 0.12 * Math.abs(Math.sin((t - tr[d]) * 6)) : 0 });
      const first = L.findIndex((m) => m.d === d) === i; // one pill per row, left of its first person
      pin(W, rowP[i], [spot[i][0] - 1.0, 1.0, spot[i][1]], 0 * (first ? 1 : 0), { refDist: 12, ax: -100 });
    });
    strings.forEach((s, i) => s && s.draw(ramp(t, c("tara") + 0.1 * i, 0.7, E.inOut), 1));
    tara.set({ x: -5.6, z: 3.0, face: 1, hop: talk(t, c("tara"), DUR), nameOp: ramp(t, 0.6, 0.5) });
    top.set(lineHtml(P, `call the crew ${mono("row by row", P.coralInk, 56)}`, P.coral), 960, 175, win(t, c("rbr"), 1e9, 0.35));
  }
  return { W, frame };
}
