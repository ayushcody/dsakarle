// s02 "Count the locks" (frame 0): the houses sink away (nodes and arrows); padlocks drop onto each gate, one per arrow in,
// with the page's badges 'in 0'..'in 2' on "indegree"; the Stage's five rules land as named, in its own words.
import { setup, member, camRig, ramp, E, D, dock, cardHtml, cap, mono, clamp } from "./gk.js";
import { pic } from "./tp.js";

const RULES = [["indeg", "indegree"], ["seed", "seed"], ["pop", "pop"], ["drop", "drop"], ["ready", "ready"]];
export default function create(ctx) {
  const { W, P, DUR, c, brow, bd } = setup(ctx, { seed: 21 });
  const X = pic(W), tara = member(W, "Tara"), rules = dock(W);
  const cam = camRig([
    { t: 0, pos: [-3.0, 7.4, 14.2], look: [-2.6, 0.6, 0.2] },
    { t: 0.2, pos: [0.6, 12.4, 14.6], look: [0.6, 0, -2.4], d: 3.4 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.6, aperture: 0.0003, bloom: 0.45 }); bd.set(t, { cloudFade: 0.7 });
    const m = ramp(t, c("stage"), 1.0, E.inOut);
    X.set(t, 0, 9, { world: 1, houses: m > 0.5 ? 0 : 1, glow: 0.12, lockOp: ramp(t, c("lock"), 0.5), badgeOp: ramp(t, c("indeg") + 0.4, 0.5), rowsOp: 0,
      node: (n) => { if (t > c("indeg") && t < c("seed")) n[4] = { halo: 1, haloColor: P.amber }; } });
    // badges: the page's 'in N' from frame 0, on "its indegree"
    tara.set({ x: -5.6, z: 4.4, face: 1, nameOp: 1 - ramp(t, 0.4, 0.4), fade: 1 - ramp(t, 0.6, 0.6) });
    const ks = RULES.map(([cue]) => ramp(t, c(cue) - 0.1, 0.45, E.out));
    rules.set(cardHtml(P, `${cap(P, "the Stage's rules")}${RULES.filter((_, i) => ks[i] > 0.01).map(([, a], i) => `<div style="font-size:40px;font-weight:650;color:${P.ink};margin-top:6px;white-space:nowrap;opacity:${ks[i].toFixed(3)}">${mono(String(i + 1), P.coralInk, 40)}&nbsp; ${D.anchors[a]}</div>`).join("")}`, { align: "left", edge: P.coral, bw: 3, pad: "12px 28px" }),
      60, 120, clamp(ks[0] * 2), { ax: 0, ay: 0 });
  }
  return { W, frame };
}
