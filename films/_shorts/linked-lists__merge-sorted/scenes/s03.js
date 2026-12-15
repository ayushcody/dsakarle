// s03 "Zipping" (frames 1-15). Full pace first: compare 1 vs 2 (1), carriage 1 rolls onto the main line behind the
// dummy and a moves on to 3 while B rolls up a slot (2), tail slides onto 1 (3). Then B's turn: 3 vs 2 (4), 2 rolls up
// from B (5), tail follows (6). Then fast-forward with a step counter: 3, 4 and 5 join, and a runs off the end (7-15).
import { tag, hud, text, camRig } from "./lib.js";
import { fair, line1, counter, mono } from "./fair.js";
import { setup, rig, fposAt, ruleParts, win, E } from "./merge.js";
import D from "./data.js";

export const ruleCard = (P, at) => {
  const [name, sub] = ruleParts(at);
  return line1(P, `${name}${sub ? `<div style="font-family:'JetBrains Mono',monospace;font-size:44px;color:${P.coralInk};margin-top:4px">${sub}</div>` : ""}`, { size: 50, edge: P.coral });
};
export const mergedCard = (P, f) => {
  const g = f.gauge, done = g.value === g.max;
  return counter(P, "merged", `${g.value} <span style="font-size:52px;color:${P.ink3}">/ ${g.max}</span>`, { size: 76, color: done ? P.foundInk : P.coralInk, edge: done ? P.found : P.coral });
};
export const stepLine = (P, f) => line1(P, `<span style="color:${P.coralInk}">▸▸</span> step ${mono(String(f.i))} <span style="color:${P.ink3}">of</span> ${mono(String(D.frames.length - 1))}`, { size: 48 });

export default function create(ctx) {
  const { W, P, DUR, brow, c } = setup(ctx);
  const fr = fair(W, { z: -10, tents: 5 });
  const r = rig(W);
  const rule = tag(W, "", { size: 40 }), cnt = tag(W, "", { size: 40 }), step = tag(W, "", { size: 40 });
  const cam = camRig([
    { t: 0, pos: [-3.4, 11.5, 16.8], look: [-3.4, 0.0, -0.8] },
    { t: 0.3, pos: [-3.8, 11.8, 17.0], look: [-3.8, 0.0, -0.8], d: c("f3", 8) },
    { t: c("f4", 10) - 0.4, pos: [-2.2, 11.8, 17.0], look: [-2.2, 0.0, -0.8], d: 4.0 },
    { t: c("faster", 16) - 0.6, pos: [0.4, 13.0, 19.0], look: [0.4, 0.0, -1.0], d: 5.0 },
  ]);
  const K = [[0, 0], ...Array.from({ length: 15 }, (_, i) => [`f${i + 1}`, i + 1])];
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.7, storm: 0.09, aperture: 0.0005, bloom: 0.45 }); fr.set(t, { glow: 0.42, dark: 0.1 });
    const fp = fposAt(t, K.map(([k, v]) => [typeof k === "string" ? c(k) : k, v]), 0.55);
    r.set(t, fp);
    const f = D.frames[Math.round(fp)];
    text(rule, ruleCard(P, f.at === "init" ? "compare" : f.at));
    hud(rule, 960, 118, win(t, c("f1") - 0.3, 1e9, 0.3), { ax: -50 });
    text(cnt, mergedCard(P, f));
    hud(cnt, 1700, 330, win(t, 0.1, 1e9, 0.3), { ax: -50, ay: -50 });
    text(step, stepLine(P, f));
    hud(step, 960, 1010, win(t, c("faster") - 0.1, 1e9, 0.3), { ax: -50, ay: -100 });
    void E;
  }
  return { W, frame };
}
