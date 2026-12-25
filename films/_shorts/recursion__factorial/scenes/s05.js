// s05 "n calls, n deep" (frame 11): the call tree, all returned (found-green, with the trace's values); "4 calls · 4
// notes deep" (the tree's boxes and the trace's gauge maximum). On "For fact of n" a growth picture rises on the empty
// crate: a pile of notes for fact(1) .. fact(n), each one note taller (stack depth = n, one call per note): a straight
// line. Cost card: O(n) time · O(n) stack space (the lesson's own text, see data.js costNote).
import { camRig, tag, hud, text, pill, pin } from "./lib.js";
import { setup, world, rig, hudRun, ramp, win, E, clamp, lerp, mono, SX, SZ, CRATE, N } from "./fct.js";
import { note } from "./fair.js";
import { line1 } from "./cards.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c, mood, back } = setup(ctx);
  const set = world(W, mood, back);
  const r = rig(W), h = hudRun(W);
  const top = tag(W, "", { size: 40 }), cost = tag(W, "", { size: 40 });
  // the growth picture: pile k (fact(k)) is k notes tall
  const GX = (k) => SX - 0.86 + (k - 1) * 0.58, NH = 0.2;
  const piles = [...Array(N)].map((_, k) => [...Array(k + 1)].map(() => note(W, "", { w: 0.46, h: NH - 0.02, d: 0.8, size: 40 })));
  const lbl = [...Array(N)].map((_, k) => pill(W, mono(String(k + 1)), { size: 44, weight: 700, color: P.ink2, style: "padding:2px 12px" }));
  const nlab = pill(W, `stack depth for ${mono("fact(n)")}`, { size: 44, weight: 650, color: P.ink2 });
  const cam = camRig([
    { t: 0, pos: [0.0, 1.85, 8.8], look: [0.0, 1.3, 1.0] },
    { t: 0.2, pos: [0.2, 1.85, 9.0], look: [0.2, 1.3, 1.0], d: Math.max(3, c("n", 4)) },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    set(t, { sun: 0.3 });
    r.set(t, D.frames.length - 1, { nameOp: 0, cast: 1, taraOp: 0, arjunOp: 1 - ramp(t, c("n") - 0.5, 0.5), lblSOp: 1 - ramp(t, c("n") - 0.3, 0.3), green: N - 1, chipOp: 1 - ramp(t, c("n") - 0.4, 0.4), chipBig: 1 });
    const f = D.frames[D.frames.length - 1];
    h(t, f, { ruleOp: 0, cntOp: 0 });
    // growth picture
    piles.forEach((pile, k) => pile.forEach((nt, j) => {
      const at = c("n") + 0.15 + k * 0.35 + j * 0.08, kk = ramp(t, at, 0.45, E.outBack);
      nt.set({ x: GX(k + 1), y: CRATE + j * NH + (1 - kk) * 0.5, z: SZ, fade: clamp(kk * 1.5), strip: j === k ? P.coral : P.ink3, refDist: 8 });
    }));
    lbl.forEach((el, k) => pin(W, el, [GX(k + 1), CRATE - 0.06, SZ + 0.62], ramp(t, c("n") + 0.2 + k * 0.35, 0.4), { refDist: 8, ay: 0 }));
    pin(W, nlab, [SX, CRATE + N * NH + 0.4, SZ], ramp(t, c("n") + 1.4, 0.4), { refDist: 8, ay: -100 });
    text(top, line1(P, `${mono(String(D.calls), P.coralInk)} calls <span style="color:${P.ink3}">·</span> ${mono(String(D.maxDepth), P.coralInk)} notes deep`, { size: 60, edge: P.coral, bw: 3 }));
    hud(top, 1850, 118, win(t, c("four") - 0.2, 1e9, 0.35), { ax: -100 });
    text(cost, line1(P, `${mono(D.time, P.foundInk)} time <span style="color:${P.ink3}">·</span> ${mono(D.space, P.foundInk)} stack space`, { size: 60, edge: P.found, bw: 3 }));
    hud(cost, 960, 1010, win(t, c("time") - 0.15, 1e9, 0.35), { ax: -50, ay: -100 });
  }
  return { W, frame };
}
