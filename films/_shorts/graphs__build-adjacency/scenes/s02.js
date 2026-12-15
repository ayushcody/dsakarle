// s02 "One list per node" (frame 0): the houses sink away and the villages are the Stage's nodes; the roads fade to the
// Stage's "not stored yet" look as edges; the neighbour-lists card docks right with five empty rows on "empty list";
// the Stage's four rules land as named, in its own words (anchors init, read, forward, back).
import { setup, member, camRig, ramp, win, E, D, dock, cardHtml, cap, mono, clamp } from "./gk.js";
import { pic, signposts, MID } from "./adj.js";

const RULES = [["init", "init"], ["read", "read"], ["fwd", "forward"], ["back", "back"]];
export default function create(ctx) {
  const { W, P, DUR, c, brow, bd } = setup(ctx, { seed: 12 });
  const X = pic(W), S = signposts(W), tara = member(W, "Tara"), rules = dock(W);
  const cam = camRig([
    { t: 0, pos: [MID[0] - 1.6, 6.4, 12.0], look: [MID[0] - 1.0, 0.8, 0.2] },
    { t: 0.2, pos: [MID[0] + 2.4, 12.2, 12.0], look: [MID[0] + 2.4, 0, -1.5], d: 3.4 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.6, aperture: 0.0003, bloom: 0.45 }); bd.set(t, { cloudFade: 0.7 });
    const m = ramp(t, c("stage"), 1.0, E.inOut), ed = ramp(t, c("edges"), 0.8);
    X.set(t, 0, { world: 1 - ed, houses: m > 0.5 ? 0 : 1, glow: 0.12, badgeOp: ramp(t, c("init"), 0.5), listOp: ramp(t, c("init") + 0.3, 0.5),
      node: (n) => { if (t < c("nodes") + 1.2) D.nodes.forEach((v) => (n[v.i] = { halo: win(t, c("nodes"), c("nodes") + 1.0, 0.3), haloColor: P.coral })); } });
    S.forEach((s) => s.set({ fade: 1 - ramp(t, c("stage") - 0.2, 0.6) }));
    tara.set({ x: MID[0] - 4.6, z: 3.0, face: 1, nameOp: 1 - ramp(t, 0.4, 0.4), fade: 1 - ramp(t, 0.6, 0.6) });
    const ks = RULES.map(([cue]) => ramp(t, c(cue) - 0.1, 0.45, E.out));
    rules.set(cardHtml(P, `${cap(P, "the Stage's rules")}${RULES.map(([, a], i) => `<div style="font-size:42px;font-weight:650;color:${P.ink};margin-top:8px;white-space:nowrap;opacity:${ks[i].toFixed(3)};transform:translateY(${(10 * (1 - ks[i])).toFixed(1)}px)">${mono(String(i + 1), P.coralInk, 42)}&nbsp; ${D.anchors[a]}</div>`).join("")}`, { align: "left", edge: P.coral, bw: 3, pad: "14px 30px" }),
      60, 125, clamp(ks[0] * 2), { ax: 0, ay: 0 });
  }
  return { W, frame };
}
