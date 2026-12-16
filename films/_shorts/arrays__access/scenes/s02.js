// s02 "Start and size" (frame 0): lockers 0-4 become the Stage's picture, nums = 7 3 9 4 1 with indexes 0-4. The init
// rule (the Stage's words) with the start address over box 0 and the box size; then the three rules as they are named
// (anchors check / address / read). Only the start address is shown: 1012 is the predict's answer.
import { camRig } from "./lib.js";
import { setup, rig, rowCam, line1, ruleCard, BX, RZ, E, ramp, win, lerp, hud, text, tag, pin, pill } from "./arr.js";
import D from "./data.js";

const W_ = [570, 720, 570];
const RULES = [["r1", "check"], ["r2", "address"], ["r3", "read"]];
export default function create(ctx) {
  const { W, P, DUR, brow, c, cor } = setup(ctx);
  const r = rig(W);
  const init = tag(W, "", { size: 40 }), size = pill(W, `each box: ${D.size} bytes`, { size: 44, color: P.ink2 });
  const chips = RULES.map(() => tag(W, "", { size: 40 }));
  const cam = camRig([
    { t: 0, pos: [2.0, 2.1, 8.2], look: [2.0, 1.25, 0.4] },
    { t: c("array", 1) - 0.2, ...rowCam(1), d: 3.0 },
    { t: c("rules", 12) - 0.3, ...rowCam(1.04, 0, { ly: 0.75 }), d: 2.4 },
  ]);
  const vt = ["v0", "v1", "v2", "v3", "v4"];
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.35, aperture: 0.0012, bloom: 0.4 });
    const sh = ramp(t, c("array"), 1.0);
    cor.set(t, { camX: 2, clock: 41, labels: { from: 0, to: 9, op: 1 - sh, refDist: 6 } });
    r.set(t, 0, {
      ptrOp: 0, ann: false, nameOp: ramp(t, c("v0") - 0.4, 0.5), idxOp: ramp(t, c("idx"), 0.5), idxHeadOp: ramp(t, c("idx") + 0.3, 0.5),
      slotFade: [...Array(5)].map((_, i) => ramp(t, c("array") + 0.2 + i * 0.1, 0.5, E.outBack)),
      tweak: (v, d, slot) => { const k = ramp(t, c(vt[slot]) - 0.15, 0.5, E.outBack); return { ...d, lift: lerp(1.2, 0, k), fade: k }; },
      addrOp: 1, addrOf: (i) => (i === 0 ? ramp(t, c("start"), 0.4) : 0), addrHot: t >= c("start") && t < c("rules") ? 0 : undefined,
    });
    pin(W, size, [BX(2), 1.85, RZ], win(t, c("bytes"), c("rules") - 0.2, 0.3), { refDist: 9, minPx: 44 });
    text(init, ruleCard(P, "init", { style: "max-width:1560px;white-space:nowrap" }));
    hud(init, 960, 120, win(t, c("knows") - 0.1, c("rules") - 0.2, 0.3), { ax: -50 });
    RULES.forEach(([cueName, anchor], i) => {
      const a = D.anchors[anchor], j = a.indexOf(": ");
      const body = j > 0 ? `${a.slice(0, j)}<div style="font-family:'JetBrains Mono',monospace;font-size:44px;color:${P.ink2}">${a.slice(j + 2)}</div>` : a;
      text(chips[i], line1(P, `<span style="font-family:'JetBrains Mono',monospace;color:${P.coralInk}">${i + 1}</span>&nbsp; ${body}`, { size: 44, edge: P.coral, bw: 3, style: `width:${W_[i]}px;white-space:normal;padding:10px 16px` }));
      const k = ramp(t, c(cueName) - 0.1, 0.45, E.out);
      hud(chips[i], [300, 960, 1620][i], 1030, k, { ax: -50, ay: -100, scale: 0.96 + 0.04 * k });
    });
  }
  return { W, frame };
}
