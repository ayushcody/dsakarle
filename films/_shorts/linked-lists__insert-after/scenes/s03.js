// s03 "Walk there" (frames 1-3): walk (frame 1): Arjun hops once, 10 -> 20, hops to position 1: 1 / 1 (the trace's
// gauge). create (frame 2): the new node 25 is lowered onto the siding, "not linked in yet" (the trace's annotation).
// The trace's predict on frame 2 (link-order: "node.next = curr.next" / "curr.next = node"), held 2.5 s; the answer
// (frame 3, link-new): 25's link draws on to 30.
import { tag, hud, text, camRig } from "./lib.js";
import { fair, line1, counter } from "./fair.js";
import { setup, rig, fposAt, ruleParts, ramp, win, clamp } from "./ins.js";
import D from "./data.js";

export const ruleCard = (P, at) => {
  const [name, sub] = ruleParts(at);
  return line1(P, `${name}${sub ? `<div style="font-family:'JetBrains Mono',monospace;font-size:44px;color:${P.coralInk};margin-top:4px">${sub}</div>` : ""}`, { size: 50, edge: P.coral });
};
export const codeOf = (at) => ({ "link-new": "node.next = curr.next", "link-curr": "curr.next = node" })[at];

export default function create(ctx) {
  const { W, P, DUR, brow, c } = setup(ctx);
  const fr = fair(W, { z: -8, tents: 5 });
  const r = rig(W);
  const rule = tag(W, "", { size: 40 }), hops = tag(W, "", { size: 40 }), pred = tag(W, "", { size: 40 });
  const cam = camRig([
    { t: 0, pos: [-0.2, 5.8, 17.8], look: [0.0, 0.6, 0.6] },
    { t: 0.2, pos: [-2.4, 4.6, 14.4], look: [-2.4, 1.2, 0.6], d: c("f2", 4) },
    { t: c("f2", 6) - 0.3, pos: [-0.8, 5.0, 14.8], look: [-0.4, 1.0, 1.2], d: 2.6 },
    { t: c("p2", 12) - 0.3, pos: [-0.2, 6.6, 15.8], look: [0.0, 1.9, 1.0], d: 2.6 },
    { t: c("f3", 16) - 0.2, pos: [0.4, 5.4, 14.6], look: [0.4, 1.0, 1.2], d: 2.6 },
  ]);
  const q = D.frames[2].predict;
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.9, storm: 0.04, aperture: 0.0007, bloom: 0.42 }); fr.set(t, { glow: 0.05, dark: 0.02 });
    const fp = fposAt(t, [[0, 0], [c("f1"), 1], [c("f2"), 2], [c("f3"), 3]], 0.9);
    r.set(t, fp, { taraName: 1 - ramp(t, c("f2") - 0.4, 0.4) });
    const f = D.frames[Math.round(fp)];
    text(rule, ruleCard(P, f.at === "init" ? "walk" : f.at));
    hud(rule, 960, 120, win(t, c("f1") - 0.2, c("p2") - 0.3, 0.3) + win(t, c("f3") + 0.6, 1e9, 0.3), { ax: -50 });
    const g = f.gauge;
    text(hops, counter(P, g.label, `${g.value} / ${g.max}`, { size: 76, color: g.value === g.max ? P.coralInk : P.ink, edge: g.value === g.max ? P.coral : P.rule }));
    hud(hops, 1700, 300, win(t, 0.2, c("p2") - 0.3, 0.3), { ax: -50, ay: -50, scale: 1 + 0.08 * Math.sin(Math.PI * clamp((t - c("f1") - 0.6) / 0.4)) });
    // predict: frame 2's question, held through the pause, then answered on frame 3
    const ans = ramp(t, c("f3"), 0.4);
    const opt = (s, ok) => `<div style="margin-top:10px;font-family:'JetBrains Mono',monospace;font-size:46px;font-weight:700;padding:6px 20px;border-radius:12px;border:3px solid ${ans > 0.5 && ok ? P.found : P.rule};color:${ans > 0.5 ? (ok ? P.foundInk : P.ink3) : P.ink}">${ans > 0.5 && ok ? "✓ " : ""}${s}</div>`;
    text(pred, `<div style="background:${P.raised};border:3px solid ${ans > 0.5 ? P.found : P.coral};border-radius:18px;padding:16px 36px;box-shadow:0 18px 50px rgba(0,0,0,.18);text-align:center">
      <div style="font-size:32px;font-weight:650;letter-spacing:0.08em;text-transform:uppercase;color:${ans > 0.5 ? P.foundInk : P.coralInk}">${ans > 0.5 ? "Answer" : "Pause · what happens next?"}</div>
      <div style="font-size:52px;font-weight:650;color:${P.ink};margin-top:6px">Which link do we set first?</div>${q.options.map((o) => opt(o, o === q.answer)).join("")}</div>`);
    hud(pred, 960, 132, win(t, c("p2") - 0.2, c("f3") + 0.6, 0.35), { ax: -50 });
  }
  return { W, frame };
}
