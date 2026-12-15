// s03 "The first closer" (frames 1-5): the three openers fly from their tiles onto the pile one by one (frames 1-3);
// Arjun (i) steps along the string, Tara (top) stays beside the pile. The trace's predict on frame 3 (push-or-pop):
// "Next: ). Do we push it, or pop the top?", options Push / Pop, held through the gap; then the answer: ) is compared
// with ( on top (frame 4) and they match, so ( lifts off (frame 5) and both tiles turn found-green.
import { camRig } from "./lib.js";
import { setup, fposAt, keysFor, frameAt, predictCard, E, ramp, win, tag, hud, text, clamp } from "./stk.js";
import { rigOf, rowOf, tara, arjun, hudOf, arjunX, TARA, BASE, ZR, BEHIND, SX, SZ } from "./br.js";
import D from "./data.js";

export const popTint = (P) => (id, slot, fr, kind) => (fr.at === "pop" && !fr.stack.ids.includes(id) ? [P.found, 0.12, P.found, P.foundInk] : null);
export default function create(ctx) {
  const { W, P, DUR, brow, c, world } = setup(ctx);
  const r = rigOf(W), row = rowOf(W), ta = tara(W), ar = arjun(W), H = hudOf(W);
  const pred = tag(W, "", { size: 40 });
  const q = D.predicts.find((p) => p.frame === 3);
  const body = q.prompt.replace("The next character is ", "Next: <span style=\"font-family:'JetBrains Mono',monospace;color:" + P.coralInk + "\">").replace(". Do", "</span>. Do");
  const cam = camRig([
    { t: 0, pos: BASE.pos, look: BASE.look },
    { t: 0.3, pos: [-0.6, 5.4, 18.0], look: [-0.8, 1.6, ZR], d: Math.max(3, c("p3", 9) - 0.5) },
    { t: c("f5", 14) + 0.8, pos: BASE.pos, look: BASE.look, d: 3.0 },
  ]);
  const K = keysFor(c, 0, 1, 5);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    world(t, { sun: 0.4 });
    const fp = fposAt(t, K, 0.8);
    const f = frameAt(fp);
    r.set(t, fp, { tintOf: popTint(P), idxOp: 0.7 });
    row.set(t, fp);
    const [ax, ah] = arjunX(fp);
    ar.set({ x: ax, z: ZR - BEHIND, y: ah, scale: 1.55, face: 1 });
    ta.set({ x: TARA.x, z: TARA.z, scale: 1.55, face: -1 });
    const ans = t >= c("f4");
    H.rule(f, win(t, c("f1") - 0.3, c("p3") - 0.3, 0.3) + win(t, c("f5") + 2.0, 1e9, 0.3));
    text(pred, predictCard(P, q, ans, body));
    hud(pred, 900, 100, win(t, c("p3") - 0.2, c("f5") + 2.0, 0.35), { ax: -50, scale: 0.97 + 0.03 * ramp(t, c("p3") - 0.2, 0.4, E.outBack) });
    H.counter(f, ramp(t, c("f1") - 0.2, 0.4), { scale: 1 + 0.05 * Math.sin(Math.PI * clamp((t - c("f5")) / 0.4)) });
    void SX; void SZ;
  }
  return { W, frame };
}
