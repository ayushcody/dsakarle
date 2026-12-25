// s02 "A waiting line" (frame 0): the crew steps aside; the lanterns lower into the Stage's tree (links, null stubs);
// the bench appears with the queue's first tag, 3 (the trace's init). The loop's four rules land as named, in the
// Stage's words (anchors level, pop, visit, push).
import { crew } from "./world.js";
import { setup, member, moodOf, camRig, E, ramp, tag, text, hud } from "./tk.js";
import { run } from "./run.js";
import D from "./data.js";

const RULES = [["size", "level"], ["front", "pop"], ["write", "visit"], ["back", "push"]];
export default function create(ctx) {
  const { W, P, DUR, brow, c, fo } = setup(ctx);
  const R = run(W);
  const tara = member(W, "Tara");
  const people = crew(W, D.layout.map((n) => n.v));
  const spot = D.layout.map((n, i) => { const p = R.r.T.pos(i); return [p[0] * 0.85, -1.2 + n.d * 2.2]; });
  const chips = RULES.map(() => tag(W, "", { size: 40 }));
  const cam = camRig([
    { t: 0, pos: [-2.4, 4.2, 15.6], look: [-2.0, 1.8, 1.2] },
    { t: 0.3, pos: [-1.6, 4.0, 16.6], look: [-1.6, 2.5, 0.6], d: 3.4 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    moodOf(W, 0.3);
    fo.set(t, {});
    const m = ramp(t, c("stage", 0.5), 1.2, E.inOut), b = ramp(t, c("queue"), 0.6);
    R.set(t, 0, { lantern: 1 - m, ptr: 0, posOf: (i) => { const p = R.r.T.pos(i), k = 1 - m; return [p[0], p[1] + 2.0 * k, p[2] - 2.4 * k]; }, nullOp: ramp(t, c("stage") + 1, 0.6) * 0.8, linkK: (i) => ramp(t, c("stage") + 0.8 + 0.15 * D.layout[i].d, 0.6),
      lit: () => 0, benchOp: b, pillOp: 0, rowsOp: 0, sizeOp: 0 });
    people.forEach((p, i) => p.set({ x: spot[i][0] + 9 * ramp(t, 0.3 + 0.1 * i, 1.6, E.inOut) * (spot[i][0] > -1.2 ? 1 : -1), z: spot[i][1], scale: 1.6, face: spot[i][0] > -1.2 ? 1 : -1, fade: 1 - ramp(t, 1.2 + 0.1 * i, 0.6), refDist: 12 }));
    tara.set({ x: -7.4, z: 1.2, face: 1, nameOp: 1 - ramp(t, 1.0, 0.4) });
    RULES.forEach(([cueName, anchor], i) => {
      const a = D.anchors[anchor], k = a.indexOf(": "), name = k > 0 ? a.slice(0, k) : a, code = k > 0 ? a.slice(k + 2) : "";
      text(chips[i], `<div style="background:${P.raised};border:3px solid ${P.coral};border-radius:16px;padding:8px 22px;box-shadow:0 14px 40px rgba(0,0,0,.16);font-size:44px;text-align:left;font-weight:650;color:${P.ink}">
        <span style="font-family:'JetBrains Mono',monospace;color:${P.coralInk}">${i + 1}</span>&nbsp; ${name}${code ? `<div style="font-family:'JetBrains Mono',monospace;font-size:36px;color:${P.ink2};margin-top:2px">${code}</div>` : ""}</div>`);
      const kk = ramp(t, c(cueName) - 0.1, 0.45, E.out);
      hud(chips[i], i % 2 ? 920 : 900, 872 + Math.floor(i / 2) * 128, kk, { ax: i % 2 ? 0 : -100, ay: -50, scale: 0.96 + 0.04 * kk });
    });
  }
  return { W, frame };
}
