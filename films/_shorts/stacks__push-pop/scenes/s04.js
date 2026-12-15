// s04 "One pop too many" (frames 6-11): peek (frame 6): 3 lifts a little and settles, "just a look" (the trace's own
// annotation); then fast-forward with a step counter: push 1 (7-8), pop 1 (9), pop 3 (10), the stack is empty. One more
// pop (frame 11, underflow): the walls flash error-red, the counter shows no top and "nothing to pop".
import { camRig } from "./lib.js";
import { setup, fposAt, keysFor, frameAt, stepCard, E, ramp, win, tag, hud, text, pin, pill, clamp, F } from "./stk.js";
import { rigOf, taraOf, hudOf, TARA, BASE, SX, SZ } from "./pp.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c, world } = setup(ctx);
  const r = rigOf(W), tara = taraOf(W), H = hudOf(W);
  const step = tag(W, "", { size: 40 });
  const look = pill(W, F[6].stack.note[0], { font: "hand", size: 56, weight: 500, color: P.coralInk });
  const under = pill(W, "nothing to pop", { size: 46, color: P.error, style: `border:2px solid ${P.error}` });
  const cam = camRig([
    { t: 0, pos: BASE.pos, look: BASE.look },
    { t: 0.2, pos: [1.4, 3.3, 13.4], look: [1.1, 1.3, SZ], d: Math.max(2, c("f11", 12) - 0.5) },
    { t: c("f11", 12) - 0.2, pos: [1.2, 2.9, 12.6], look: [1.0, 1.0, SZ], d: 2.0 },
  ]);
  const K = keysFor(c, 5, 6, 11);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    world(t, { sun: 0.48 });
    const fp = fposAt(t, K, t > c("f7") - 0.1 && t < c("f11") - 0.1 ? 0.5 : 0.7);
    const f = frameAt(fp);
    const peekK = Math.sin(Math.PI * clamp((t - c("f6") - 0.2) / 1.6));
    const red = win(t, c("f11") + 0.45, 1e9, 0.15);
    // the peek: the top slab rises a little and settles
    r.set(t, fp, { wall: red > 0.5 ? P.error : undefined, liftOf: (id, kind, fr) => (fr.i === 6 && kind === "slot" ? 0.3 * Math.max(0, peekK) : 0) });
    pin(W, look, [SX + 1.75, r.sp.at(0)[1] + 0.85, SZ + 0.5], win(t, c("f6") + 0.3, c("f7") - 0.2, 0.3), { refDist: 12, ax: 0 });
    pin(W, under, [SX + 1.7, r.sp.at(1)[1], SZ + 0.6], win(t, c("under"), 1e9, 0.3), { refDist: 12, ax: 0 });
    tara.set({ x: TARA.x, z: TARA.z, scale: 1.55, nameOp: 0, face: 1, hop: 0.06 * Math.max(0, Math.sin(Math.PI * clamp((t - c("f11") - 0.45) / 0.4))) });
    H.rule(f, 1);
    H.counter(f, 1, { scale: 1 + 0.05 * Math.sin(Math.PI * clamp((t - c("f11") - 0.4) / 0.4)) });
    text(step, stepCard(P, f.i, F.length - 1));
    hud(step, 960, 1010, win(t, c("f7") - 0.2, c("f11") - 0.3, 0.3), { ax: -50, ay: -100 });
  }
  return { W, frame };
}
