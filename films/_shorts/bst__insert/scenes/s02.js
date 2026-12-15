// s02 "Walk, then hang" (frame 0): the doors shrink into the Stage's node tiles, the new node 7 floats beside the root;
// Arjun (curr) and Tara (parent) step in; the Stage's rules land as named, in its own words (anchors init, left, right, link).
import { setup, moodOf, camRig, E, ramp, tag, text, hud } from "./bk.js";
import { run } from "./run.js";
import D from "./data.js";

const RULES = [["mk", "init"], ["small", "left"], ["big", "right"], ["hang", "link"]];
export default function create(ctx) {
  const { W, P, DUR, brow, c, gd } = setup(ctx);
  const X = run(W);
  const chips = RULES.map(() => tag(W, "", { size: 40 }));
  const cam = camRig([
    { t: 0, pos: [2.0, 6.2, 16.5], look: [1.4, 1.4, -0.6] },
    { t: 0.3, pos: [0.6, 16.4, 12.6], look: [0.6, 0, -2.4], d: 3.4 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    gd.set(t, { lantern: moodOf(W, 0.5), pool: 0.8 });
    X.set(t, 0, { node: ramp(t, c("stage"), 1.4, E.inOut), ptrs: ramp(t, c("walk"), 0.5), cardOp: 0 });
    RULES.forEach(([cueName, anchor], i) => {
      const a = D.anchors[anchor], k = a.search(/: |; /), name = k > 0 ? a.slice(0, k) : a, code = k > 0 ? a.slice(k + 2) : "";
      text(chips[i], `<div style="background:${P.raised};border:3px solid ${P.coral};border-radius:16px;padding:8px 20px;box-shadow:0 14px 40px rgba(0,0,0,.16);font-size:40px;text-align:left;font-weight:650;color:${P.ink}">
        <span style="font-family:'JetBrains Mono',monospace;color:${P.coralInk}">${i + 1}</span>&nbsp; ${name}${code ? `<div style="font-family:'JetBrains Mono',monospace;font-size:32px;color:${P.ink2};margin-top:2px">${code}</div>` : ""}</div>`);
      const kk = ramp(t, c(cueName) - 0.1, 0.45, E.out);
      hud(chips[i], i % 2 ? 975 : 945, 215 + Math.floor(i / 2) * 125, kk, { ax: i % 2 ? 0 : -100, ay: -50, scale: 0.96 + 0.04 * kk });
    });
  }
  return { W, frame };
}
