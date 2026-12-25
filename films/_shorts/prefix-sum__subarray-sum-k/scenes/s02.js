// s02 "A running sum" (frame 0): the camera rises; the slabs are the site's nums row (indexes, "nums"); Tara steps in
// front of index 0 with her lantern (running 0); the seen map docks top right with the trace's start entry 0 → 1 on
// "zero seen once" (anchor init); the Stage's three rules (add / check / store) stack on the rule card as named.
import { camRig } from "./lib.js";
import { setup, rig, track, X, RUN, mapCard, tag, hud, text, E, ramp, win } from "./ss.js";
import D from "./data.js";

const RULES = [["r1", "add"], ["r2", "check"], ["r3", "store"]];
export default function create(ctx) {
  const { W, P, DUR, brow, c, world } = setup(ctx);
  const r = rig(W), tr = track([[0, 0]]);
  const card = tag(W, "", { size: 40 }), map = tag(W, "", { size: 40 });
  const cam = camRig([
    { t: 0, pos: [X + 0.4, 4.0, 14.6], look: [X + 0.4, 0.6, 1.6] },
    { t: 0.2, ...RUN, d: Math.max(3.2, c("zero", 4) - 0.4) },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.45, aperture: 0.0011, bloom: 0.4 }); world(t);

    r.set(t, tr(t), { noPtr: true, idxOp: ramp(t, 0.4, 0.6), labelOp: ramp(t, 0.4, 0.6), names: 1 });
    text(map, mapCard(P, D.frames[0]));
    hud(map, 1890, 118, win(t, c("zero") - 0.1, 1e9, 0.35), { ax: -100, scale: 0.94 + 0.06 * ramp(t, c("zero") - 0.1, 0.4) });
    const n = RULES.filter(([k]) => t >= c(k) - 0.1).length;
    const html = RULES.map(([k, at], i) => {
      const op = ramp(t, c(k) - 0.1, 0.4);
      return op <= 0 ? "" : `<div style="opacity:${op.toFixed(2)};margin:${i ? 8 : 0}px 0 0;font-size:46px;font-weight:650;color:${i === n - 1 ? P.ink : P.ink2}"><span style="font-family:'JetBrains Mono',monospace;color:${P.coralInk};margin-right:14px">${i + 1}</span>${D.anchors[at]}</div>`;
    }).join("");
    text(card, `<div style="background:${P.raised};border:3px solid ${P.coral};border-radius:18px;padding:12px 36px 14px;box-shadow:0 14px 40px rgba(0,0,0,.16);text-align:left">${html}</div>`);
    hud(card, 860, 118, n ? win(t, c("r1") - 0.2, 1e9, 0.3) : 0, { ax: -50 });
  }
  return { W, frame };
}
