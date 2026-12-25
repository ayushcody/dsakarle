// s05 "Four safe queens" (frames 63-65), the SIGNATURE: row 3 col 2 is safe (63); the base case (64). On "no two attack"
// the camera glides down to a low angle across the board while each queen in turn sends her attack lines (row, column,
// both diagonals) to the board's edge, touching no other queen; then all four turn found-green with green rings.
// Tara reads the answer (65: cols [1, 3, 0, 2]). Cost card: squares tried vs one-per-row boards (examples.json), space O(n).
import { tag, hud, text, camRig } from "./lib.js";
import { setup, world, rig, hudRun, fposAt, ramp, win, mono, line1, E } from "./qns.js";
import { CAMB } from "./s02.js";
import { speakHop } from "./cards.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c, mood, back } = setup(ctx);
  const set = world(W, mood, back);
  const r = rig(W), h = hudRun(W);
  const cost = tag(W, "", { size: 40 });
  const nt = c("noTwo", 4);
  const cam = camRig([
    { t: 0, pos: [0.0, 7.9, 10.6], look: [0, 0.1, -0.1] },
    { t: Math.max(0.2, nt - 1.2), pos: [-5.6, 3.0, 7.0], look: [0.3, 0.2, 0.4], d: 3.4, e: E.inOut },
    { t: nt + 2.2, pos: [0.0, 7.4, 10.2], look: [0, 0.1, -0.1], d: 2.6 },
  ]);
  const K = [[0, 62], [c("f63"), 63], [c("f64"), 64], [c("f65"), 65]];
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const glow = ramp(t, nt + 2.1, 1.5);
    set(t, { sun: 0.4 + 0.15 * glow });
    const fp = fposAt(t, K, 0.4);
    const green = ramp(t, nt + 2.1, 0.6);
    r.set(t, fp, { allGreen: green, sweep: (q) => ramp(t, nt + 0.1 + q * 0.45, 0.7, E.out), lineOp: (q) => win(t, nt + 0.1 + q * 0.45, nt + 2.3, 0.3),
      taraHop: speakHop(t, c("f65")), ptrOp: 1, cast: 1 - win(t, nt - 1.4, nt + 2.0, 0.4), nameOp: 1 - win(t, nt - 1.4, nt + 3.2, 0.4), lblOp: 1 - win(t, nt - 1.4, nt + 3.6, 0.4) });
    const f = D.frames[Math.round(fp)];
    h(t, f, { ruleOp: win(t, 0, c("cost") - 0.3, 0.3), cntOp: win(t, 0, c("cost") - 0.3, 0.3) });
    const ex = D.ex["4"];
    text(cost, line1(P, `tried ${mono(ex.tried, P.foundInk)} squares <span style="color:${P.ink3}">· not all</span> ${mono(ex.boards, P.error)} boards <span style="color:${P.ink3}">·</span> space ${mono(D.space, P.coralInk)}`, { size: 50 }));
    hud(cost, 960, 124, win(t, c("cost") - 0.1, 1e9, 0.35), { ax: -50 });
  }
  return { W, frame };
}
