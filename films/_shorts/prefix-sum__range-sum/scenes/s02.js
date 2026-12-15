// s02 "Totals once" (frame 0): the camera cranes up from the road; the slabs are the site's nums row (indexes, "nums");
// the prefix row (one cell longer, shifted half a cell) rises in front; prefix[0] = 0 on "a zero in front" (frame 0,
// init). The Stage's three rules (trace anchors init / build / query) dock on the rule card as they are named.
import { camRig } from "./lib.js";
import { setup, rig, track, X, RUN, tag, hud, text, mono, E, ramp, win } from "./rs.js";
import D from "./data.js";

const RULES = [["r1", "init"], ["r2", "build"], ["r3", "query"]];
export default function create(ctx) {
  const { W, P, DUR, brow, c, world } = setup(ctx);
  const r = rig(W), tr = track([[0, 0]]);
  const card = tag(W, "", { size: 40 });
  const T = { row: c("row", 2), r1: c("r1", 4) };
  const cam = camRig([
    { t: 0, pos: [X - 0.35, 3.8, 15.2], look: [X - 0.35, 0.6, 1.4] },
    { t: 0.2, ...RUN, d: Math.max(3.2, T.r1 - 0.4) },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.5, aperture: 0.0011, bloom: 0.4 }); world(t);
    r.set(t, tr(t), {
      noPtr: true, refDist: 15,
      idxOp: ramp(t, 0.4, 0.6), labelOp: ramp(t, 0.4, 0.6), labPOp: ramp(t, T.row + 0.2, 0.4), tickOp: ramp(t, T.row + 0.6, 0.8) * 0.8,
      preFade: (i) => ramp(t, T.row - 0.2 + i * 0.1, 0.45, E.outBack),
      preText: (i) => (i === 0 && t >= c("zero") ? "0" : ""),
      preRole: (i) => (i === 0 && win(t, c("zero") - 0.1, c("r2") - 0.2, 0.2) > 0.5 ? "changed" : null),
    });
    // prefix[0] shows its 0 from "a zero in front" (the rig shows frame 0's cells; earlier the cell is only an outline)
    // the rule card: the three rules stack as they are named; the newest is coral
    const n = RULES.filter(([k]) => t >= c(k) - 0.1).length;
    const html = RULES.map(([k, at], i) => {
      const a = D.anchors[at], isCode = a.includes("="), op = ramp(t, c(k) - 0.1, 0.4);
      return op <= 0 ? "" : `<div style="opacity:${op.toFixed(2)};margin:${i ? 8 : 0}px 0 0;font-size:46px;font-weight:650;color:${i === n - 1 ? P.ink : P.ink2}"><span style="font-family:'JetBrains Mono',monospace;color:${P.coralInk};margin-right:14px">${i + 1}</span><span style="${isCode ? `font-family:'JetBrains Mono',monospace;color:${i === n - 1 ? P.coralInk : P.ink2}` : ""}">${a}</span></div>`;
    }).join("");
    text(card, `<div style="background:${P.raised};border:3px solid ${P.coral};border-radius:18px;padding:12px 36px 14px;box-shadow:0 14px 40px rgba(0,0,0,.16);text-align:left">${html}</div>`);
    hud(card, 960, 118, n ? win(t, c("r1") - 0.2, 1e9, 0.3) : 0, { ax: -50 });
    void mono;
  }
  return { W, frame };
}
