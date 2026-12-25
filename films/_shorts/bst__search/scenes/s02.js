// s02 "Higher or lower" (frame 0): the doors shrink into the Stage's node tiles; a teal pad under the left subtree
// ("smaller") and an indigo pad under the right ("bigger") as they are named; the Stage's rules land as named, in its
// own words (anchors init, compare, left, right).
import { setup, member, moodOf, camRig, E, ramp, tag, text, hud, pad, BY } from "./bk.js";
import { run } from "./run.js";
import D from "./data.js";

const RULES = [["start", "init"], ["cmp", "compare"], ["small", "left"], ["big", "right"]];
export default function create(ctx) {
  const { W, P, DUR, brow, c, gd } = setup(ctx);
  const X = run(W), tara = member(W, "Tara");
  const chips = RULES.map(() => tag(W, "", { size: 40 }));
  const L = pad(W, P.teal), Rr = pad(W, P.indigo);
  const root = D.layout.find((n) => n.p === null), sp = X.R.spot;
  const xs = (pred) => D.layout.filter(pred).map((n) => sp(n.id));
  const box = (ps) => ({ x0: Math.min(...ps.map((p) => p[0])) - 0.75, x1: Math.max(...ps.map((p) => p[0])) + 0.75, z0: Math.min(...ps.map((p) => p[1])) - 0.75, z1: Math.max(...ps.map((p) => p[1])) + 0.75 });
  const lb = box(xs((n) => n.v < root.v)), rb = box(xs((n) => n.v > root.v));
  const cam = camRig([
    { t: 0, pos: [-2.4, 5.6, 14.5], look: [-1.4, 1.4, -0.6] },
    { t: 0.3, pos: [0.6, 17.4, 13.0], look: [0.6, 0, -2.6], d: 3.4 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    gd.set(t, { lantern: moodOf(W, 0.5), pool: 0.8 });
    X.set(t, 0, { node: ramp(t, c("stage"), 1.4, E.inOut), ptrs: 0, cardOp: 0, roleOf: (F, id) => (id === root.id && t >= c("root") && t < c("start") ? "cmp" : "live") });
    L.set({ ...lb, fade: ramp(t, c("smaller"), 0.5) * (1 - ramp(t, c("start"), 0.5)) });
    Rr.set({ ...rb, fade: ramp(t, c("bigger"), 0.5) * (1 - ramp(t, c("start"), 0.5)) });
    tara.set({ x: -9.0, z: 3.6, face: 1, nameOp: 0, fade: 1 - ramp(t, 0.6, 0.5) });
    RULES.forEach(([cueName, anchor], i) => {
      const a = D.anchors[anchor], k = a.search(/: /), name = k > 0 ? a.slice(0, k) : a, code = k > 0 ? a.slice(k + 2) : "";
      text(chips[i], `<div style="background:${P.raised};border:3px solid ${P.coral};border-radius:16px;padding:10px 22px;box-shadow:0 14px 40px rgba(0,0,0,.16);font-size:42px;text-align:left;font-weight:650;color:${P.ink}">
        <span style="font-family:'JetBrains Mono',monospace;color:${P.coralInk}">${i + 1}</span>&nbsp; ${name}${code ? `<div style="font-family:'JetBrains Mono',monospace;font-size:34px;color:${P.ink2};margin-top:2px">${code}</div>` : ""}</div>`);
      const kk = ramp(t, c(cueName) - 0.1, 0.45, E.out);
      hud(chips[i], i % 2 ? 975 : 945, 215 + Math.floor(i / 2) * 125, kk, { ax: i % 2 ? 0 : -100, ay: -50, scale: 0.96 + 0.04 * kk });
    });
    void BY;
  }
  return { W, frame };
}
