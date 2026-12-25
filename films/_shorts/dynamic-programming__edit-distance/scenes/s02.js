// s02 "The table" (frames 0-1): the letters fly from the sign (horse, down the board's side) and from the target (ros,
// across its top) onto the slate board (the Stage's edit-distance grid, rowLabels / colLabels). Row 0 and column 0 count
// up (frame 1, the base). The Stage's three rules (trace anchors base / match / edit) appear as they are named.
import { camRig, tag, hud, text } from "./lib.js";
import { setup, rig, view, fposAt, E, ramp, win, lerp, R, C } from "./table.js";
import { sign, targetP, blockP, SIGN } from "./sign.js";
import D from "./data.js";

const RULES = ["base", "match", "edit"];
export const WIDE = view(-1, -1, R - 1, C - 1, { fill: 0.6, up: 0.06 });
const LIST = view(-1, -1, R - 1, C - 1, { fill: 0.54, up: 0.09 });
export default function create(ctx) {
  const { W, P, DUR, brow, c, world, ta, ar } = setup(ctx);
  const r = rig(W, { ta, ar }), sg = sign(W);
  const list = tag(W, "", { size: 40 });
  const cam = camRig([
    { t: 0, pos: [0, 2.6, SIGN.z + 9.4], look: [0, 1.4, SIGN.z - 2.2] },
    { t: 0.2, ...LIST, d: Math.max(2.8, c("top", 2) + 1.4) },
  ]);
  const ruleT = { base: c("f1"), match: c("same"), edit: c("diff") };
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    world(t, { sun: 0.34, torches: 0 });
    sg.set(t, { op: 1, refDist: 9 });
    const fly = (kind, k) => ramp(t, (kind === "row" ? c("side") : c("top")) - 0.3 + (k - 1) * 0.2, 1.1, E.inOut);
    r.set(t, fposAt(t, [[0, 0], [c("f1"), 1]], 0.6), {
      boardK: ramp(t, c("side") - 0.6, 1.4, E.out),
      hdrPos: (kind, k) => { const u = fly(kind, k); return u >= 1 ? null : lerpP(kind === "row" ? blockP(k - 1) : targetP(k), r.home(kind, k), u); },
      hdrOp: (kind, k) => (kind === "row" ? ramp(t, c("side") - 0.3 + (k - 1) * 0.2, 0.2) : 1),
      refDist: 14, ta: { face: 1, nameOp: 1 }, ar: { face: -1, nameOp: 1 },
    });
    const shown = RULES.map((a) => ramp(t, ruleT[a] - 0.1, 0.4, E.out));
    text(list, `<div style="background:${P.raised};border:3px solid ${P.coral};border-radius:18px;padding:12px 34px;box-shadow:0 14px 40px rgba(0,0,0,.16);text-align:left">${RULES.map((a, i) => (shown[i] > 0.01 ?
      `<div style="font-size:44px;font-weight:650;color:${P.ink};margin-top:${i ? 4 : 0}px;opacity:${shown[i].toFixed(2)}"><span style="font-family:'JetBrains Mono',monospace;color:${a === "match" ? P.foundInk : P.coralInk}">${i + 1}</span>&nbsp; ${D.anchors[a]}</div>` : "")).join("")}</div>`);
    hud(list, 960, 112, shown[0], { ax: -50, scale: 0.97 + 0.03 * shown[0] });
  }
  return { W, frame };
}
const lerpP = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u) + Math.sin(Math.PI * u) * 0.8, lerp(a[2], b[2], u)];
