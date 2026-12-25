// s05 "The last merge" (frames 37-47), the SIGNATURE: the last merge as a zip. The camera glides down to a low
// three-quarter angle along the buffer while the papers leave the two sorted halves in turn (teal from the left half
// 2 4 5 7, indigo from the right half 1 2 3 6; which half each came from is the trace's own i/j move) and lock into the
// buffer one slot after another, one per number said; the run rises back into nums (copy, 46); done (47): a found-green
// wave along the trace's result. Cost from the lesson template; '3 levels' from the trace's split sizes 8, 4, 2.
import { tag, hud, text, camRig } from "./lib.js";
import { setup, world, rig, fposAt, E, ramp, win, clamp } from "./mrg.js";
import { hudRun } from "./run.js";
import { counter, line1, mono, speakHop } from "./cards.js";
import D from "./data.js";

// which half each buffer slot of the last merge came from (the trace's moves on frames 38-45)
const LEFT = {};
for (let k = 38; k <= 45; k++) for (const [src, slot] of D.frames[k].moves) LEFT[slot] = src <= D.frames[k].vars.mid;
export default function create(ctx) {
  const { W, P, DUR, brow, c } = setup(ctx);
  const set = world(W, { seed: 14 });
  const r = rig(W), h = hudRun(W);
  const res = tag(W, "", { size: 40 }), cost = tag(W, "", { size: 40 }), lv = tag(W, "", { size: 40 });
  const cam = camRig([
    { t: 0, pos: [0.2, 5.8, 14.4], look: [0.2, 0.55, 1.3] },
    { t: c("zips", 1.5) - 0.6, pos: [5.4, 2.6, 10.2], look: [-0.6, 0.55, 2.2], d: 4.6, e: E.inOut },
    { t: c("f47", 12) - 0.4, pos: [0.0, 4.6, 13.6], look: [0.0, 0.8, 1.0], d: 3.0 },
  ]);
  const K = [[0, 36], ...Array.from({ length: 11 }, (_, n) => [c("f" + (37 + n)), 37 + n])];
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const glow = ramp(t, c("f47"), 2.0);
    set(t, { sun: 0.24 + 0.2 * glow, glow: 0.3 * glow });
    const fp = fposAt(t, K, 0.42);
    const green = t < c("f47") ? -1 : clamp((t - c("f47") - 0.2) / 0.16, 0, D.n);
    r.set(t, fp, { green, sigTint: (i, v, left) => ((left ?? LEFT[i]) ? P.teal : P.indigo), arjunHop: speakHop(t, c("arjun", 1e9)), cast: ramp(t, c("f47") + 1.0, 0.6), ptrOp: 1 - ramp(t, c("zips") - 0.4, 0.4) });
    const f = D.frames[Math.round(fp)];
    h(t, f, { ruleOp: win(t, 0.2, c("f47") - 0.3, 0.3), cntOp: win(t, 0, c("f47") + 0.2, 0.3) });
    text(res, line1(P, mono(D.result.join(" "), P.foundInk), { size: 76, edge: P.found, bw: 3 }));
    hud(res, 960, 1000, ramp(t, c("f47") + 1.6, 0.4), { ax: -50, ay: -100 });
    text(cost, line1(P, `${mono(D.time, P.coralInk)} time <span style="color:${P.ink3}">·</span> ${mono(D.space, P.coralInk)} space`, { size: 54 }));
    hud(cost, 960, 120, win(t, c("visit") - 0.1, 1e9, 0.35), { ax: -50 });
    text(lv, counter(P, "levels", String(D.levels), { size: 80, color: P.foundInk, edge: P.found }));
    hud(lv, 1850, 120, ramp(t, c("f47") + 0.2, 0.35), { ax: -100 });
  }
  return { W, frame };
}
