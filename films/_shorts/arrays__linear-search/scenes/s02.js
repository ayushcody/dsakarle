// s02 "Look, then compare" (frame 0): lockers 0-4 become the Stage's row 7 3 9 4 1; the target (4) docks top right;
// Tara hops onto box 0: she plays i. The three rules appear as they are named, in the Stage's words (next / compare / done).
import { camRig } from "./lib.js";
import { setup, rig, rowCam, member, line1, counter, TOP, RZ, E, ramp, win, lerp, hud, text, tag } from "./arr.js";
import D from "./data.js";

const W_ = [570, 600, 690];
const RULES = [["r1", "next"], ["r2", "compare"], ["r3", "done"]];
export default function create(ctx) {
  const { W, P, DUR, brow, c, cor } = setup(ctx);
  const r = rig(W), F0 = D.frames[0];
  const tara = member(W, "Tara", "i");
  const tgt = tag(W, "", { size: 40 });
  const chips = RULES.map(() => tag(W, "", { size: 40 }));
  const cam = camRig([
    { t: 0, pos: [2.0, 2.2, 9.0], look: [2.0, 1.2, 0.4] },
    { t: c("pic", 1) - 0.2, ...rowCam(1.02, 0, { ly: 0.75 }), d: 3.2 },
    { t: c("r1", 9) - 0.3, ...rowCam(1.05, 0, { ly: 1.05 }), d: 2.6 },
  ]);
  const vt = ["v0", "v1", "v2", "v3", "v4"];
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.35, aperture: 0.0012, bloom: 0.4 });
    const sh = ramp(t, c("pic"), 1.0), on = ramp(t, c("plays"), 0.5);
    cor.set(t, { camX: 2, clock: 11, labels: { from: 0, to: 9, op: 1 - sh, refDist: 6 } });
    r.set(t, 0, {
      ptrOp: 0, ann: false, nameOp: ramp(t, c("v0") - 0.4, 0.5), idxOp: ramp(t, c("v4"), 0.5),
      slotFade: [...Array(5)].map((_, i) => ramp(t, c("pic") + 0.2 + i * 0.08, 0.5, E.outBack)),
      tweak: (v, d, slot) => { const k = ramp(t, c(vt[slot]) - 0.15, 0.5, E.outBack); return { ...d, lift: lerp(1.2, 0, k), fade: k, tintK: (d.tintK ?? 0) * on, tint: on > 0 ? d.tint : undefined }; },
    });
    // Tara walks in from the left and hops up onto box 0 as i
    const k = ramp(t, c("plays") - 0.6, 1.0, E.inOut);
    tara.set({ x: lerp(-1.9, 0, k), y: lerp(0, TOP, k) + Math.sin(Math.PI * k) * 0.8, z: lerp(RZ + 0.4, RZ, k), face: 1, scale: 1.2, refDist: 10, pillDz: 1.65 - 0.75 * (1 - k), nameOp: ramp(t, c("plays"), 0.4), fade: ramp(t, c("pic"), 0.6) });
    text(tgt, counter(P, "target", String(F0.vars.target), { color: P.coralInk, edge: P.coral }));
    hud(tgt, 1700, 330, win(t, c("target") - 0.1, 1e9, 0.3), { ax: -50, ay: -50 });
    RULES.forEach(([cueName, anchor], i) => {
      text(chips[i], line1(P, `<span style="font-family:'JetBrains Mono',monospace;color:${P.coralInk}">${i + 1}</span>&nbsp; ${D.anchors[anchor]}`, { size: 44, edge: P.coral, bw: 3, style: `width:${W_[i]}px;white-space:normal;padding:10px 16px` }));
      const kk = ramp(t, c(cueName) - 0.1, 0.45, E.out);
      hud(chips[i], [305, 910, 1565][i], 1030, kk, { ax: -50, ay: -100, scale: 0.96 + 0.04 * kk });
    });
  }
  return { W, frame };
}
