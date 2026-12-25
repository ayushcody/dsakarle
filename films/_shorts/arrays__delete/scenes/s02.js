// s02 "Slide them left" (frame 0): lockers 0-4 become the Stage's row 7 3 9 4 1, i (teal) on index 1 with the 3 marked
// red (discarded); the three rules appear as they are named, in the Stage's words (anchors init / shift / clear).
import { camRig } from "./lib.js";
import { setup, rig, rowCam, member, line1, counter, RZ, E, ramp, win, lerp, hud, text, tag } from "./arr.js";
import D from "./data.js";

const W_ = [570, 720, 570];
const RULES = [["r1", "init"], ["r2", "shift"], ["r3", "clear"]];
export default function create(ctx) {
  const { W, P, DUR, brow, c, cor } = setup(ctx);
  const r = rig(W), F0 = D.frames[0], G = F0.gauge;
  const tara = member(W, "Tara", null);
  const gauge = tag(W, "", { size: 40 });
  const chips = RULES.map(() => tag(W, "", { size: 40 }));
  const cam = camRig([
    { t: 0, pos: [2.0, 2.2, 9.0], look: [2.0, 1.2, 0.4] },
    { t: c("pic", 1) - 0.2, ...rowCam(1), d: 3.2 },
    { t: c("r1", 7) - 0.3, ...rowCam(1.03, 0, { ly: 0.25 }), d: 2.6 },
  ]);
  const vt = ["v0", "v1", "v2", "v3", "v4"];
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.35, aperture: 0.0012, bloom: 0.4 });
    const sh = ramp(t, c("pic"), 1.0), del = ramp(t, c("del"), 0.5);
    cor.set(t, { camX: 2, clock: 21, labels: { from: 0, to: 9, op: 1 - sh, refDist: 6 } });
    r.set(t, 0, {
      ptrOp: del, ann: false, nameOp: ramp(t, c("v0") - 0.4, 0.5), idxOp: ramp(t, c("v4"), 0.5),
      slotFade: [...Array(5)].map((_, i) => ramp(t, c("pic") + 0.2 + i * 0.08, 0.5, E.outBack)),
      tweak: (v, d, slot) => { const k = ramp(t, c(vt[slot]) - 0.15, 0.5, E.outBack); return { ...d, lift: lerp(1.2, 0, k), fade: k, tintK: (d.tintK ?? 0) * del, tint: del > 0 ? d.tint : undefined }; },
    });
    tara.set({ x: -1.85, z: RZ + 0.3, pillDz: 0.7, face: 1, scale: 1.3, refDist: 10, nameOp: 1, fade: ramp(t, c("pic"), 0.6) });
    text(gauge, counter(P, G.label, `${G.value} / ${G.max}`));
    hud(gauge, 1700, 330, win(t, c("r1"), 1e9, 0.3), { ax: -50, ay: -50 });
    RULES.forEach(([cueName, anchor], i) => {
      text(chips[i], line1(P, `<span style="font-family:'JetBrains Mono',monospace;color:${P.coralInk}">${i + 1}</span>&nbsp; ${D.anchors[anchor]}`, { size: 44, edge: P.coral, bw: 3, style: `width:${W_[i]}px;white-space:normal;padding:10px 16px` }));
      const k = ramp(t, c(cueName) - 0.1, 0.45, E.out);
      hud(chips[i], [300, 960, 1620][i], 1030, k, { ax: -50, ay: -100, scale: 0.96 + 0.04 * k });
    });
  }
  return { W, frame };
}
