// s04 "Faster" (frames 6-12): fast-forward with a step counter. ] is compared with [ on top and pops it (6-7); } with {
// (8-9); a new ( is pushed (10), ) is compared with it (11) and pops it (12). Each matched pair turns found-green.
import { camRig } from "./lib.js";
import { setup, fposAt, keysFor, frameAt, stepCard, win, tag, hud, text, F } from "./stk.js";
import { rigOf, rowOf, tara, arjun, hudOf, arjunX, TARA, BASE, ZR, BEHIND } from "./br.js";
import { popTint } from "./s03.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c, world } = setup(ctx);
  const r = rigOf(W), row = rowOf(W), ta = tara(W), ar = arjun(W), H = hudOf(W);
  const step = tag(W, "", { size: 40 });
  const cam = camRig([
    { t: 0, pos: BASE.pos, look: BASE.look },
    { t: 0.2, pos: [-0.9, 5.8, 20.6], look: [-0.9, 1.6, ZR], d: Math.max(3, c("f12", 12)) },
  ]);
  const K = keysFor(c, 5, 6, 12);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    world(t, { sun: 0.48 });
    const fp = fposAt(t, K, 0.55);
    const f = frameAt(fp);
    r.set(t, fp, { tintOf: popTint(P), idxOp: 0.7 });
    row.set(t, fp);
    const [ax, ah] = arjunX(fp);
    ar.set({ x: ax, z: ZR - BEHIND, y: ah, scale: 1.55, face: 1 });
    ta.set({ x: TARA.x, z: TARA.z, scale: 1.55, face: -1 });
    H.rule(f, 1);
    H.counter(f, 1);
    text(step, stepCard(P, f.i, F.length - 1));
    hud(step, 960, 1010, win(t, c("f6") - 0.3, 1e9, 0.3), { ax: -50, ay: -100 });
  }
  return { W, frame };
}
