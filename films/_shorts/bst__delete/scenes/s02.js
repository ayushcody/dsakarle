// s02 "Borrow the next one" (frame 0): the doors shrink into the Stage's node tiles; Arjun (curr) and Tara (parent) step
// in; the Stage's rules land one at a time as named, in its own words (anchors case, successor, copy, relink).
import { setup, moodOf, camRig, E, ramp, win, dock } from "./bk.js";
import { run } from "./run.js";
import D from "./data.js";

const RULES = [["count", "case"], ["succ", "successor"], ["copy", "copy"], ["cut", "relink"]];
export default function create(ctx) {
  const { W, P, DUR, brow, c, gd } = setup(ctx);
  const X = run(W), chip = RULES.map(() => dock(W));
  const cam = camRig([
    { t: 0, pos: [-2.6, 7.4, 16.5], look: [-2.2, 1.2, -1.4] },
    { t: 0.3, pos: [2.6, 16.6, 13.6], look: [2.6, 0, -2.2], d: 3.4 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    gd.set(t, { lantern: moodOf(W, 0.5), pool: 0.8 });
    X.set(t, 0, { node: ramp(t, c("stage"), 1.4, E.inOut), ptrs: ramp(t, c("walk"), 0.5), cardOp: 0 });
    RULES.forEach(([cueName, anchor], i) => {
      const a = D.anchors[anchor], k = a.search(/: |; /), name = k > 0 ? a.slice(0, k) : a, code = k > 0 ? a.slice(k + 2) : "";
      const html = `<div style="background:${P.raised};border:3px solid ${P.coral};border-radius:18px;padding:12px 30px;box-shadow:0 14px 40px rgba(0,0,0,.16);text-align:center"><div style="font-size:48px;font-weight:650;color:${P.ink};white-space:nowrap"><span style="font-family:'JetBrains Mono',monospace;color:${P.coralInk}">${i + 1}</span>&nbsp; ${name}</div>${code ? `<div style="font-family:'JetBrains Mono',monospace;font-size:36px;color:${P.coralInk};margin-top:4px;white-space:nowrap">${code}</div>` : ""}</div>`;
      const next = RULES[i + 1] ? c(RULES[i + 1][0]) : 1e9;
      chip[i].set(html, 960, 130, win(t, c(cueName) - 0.1, next - 0.15, 0.25), { ay: 0 });
    });
  }
  return { W, frame };
}
