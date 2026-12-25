// s05 "Paving the valley" (frames 16-22), the SIGNATURE: 2-3 considered and skipped (16-18), 4-5 taken (19-21), done at
// n - 1 = 5 edges, total 13 (22). Then golden hour and a low glide along the valley floor: the five taken tracks are
// paved one after another in the trace's sorted order, a thick bright surface rolling from end to end, while the total
// meter counts up by each weight (1, 3, 5, 8, 13); the cycle tracks and the one never needed sink into the grass.
// Cost card (the site's own code). Tara's line.
import { setup, member, talk, camRig, win, ramp, clamp, E, dock, ruleHtml, stepHtml, costHtml, D, LAST, ek } from "./gk.js";
import { pic, frameAt, POS, SORTED, keyOf } from "./kr.js";

const TAKEN = SORTED.map(keyOf).filter((k) => LAST.er[k] === "found");
const W8 = Object.fromEntries(D.edges.map((e) => [ek(e), e.w]));
const NOT = D.edges.map(ek).filter((k) => LAST.er[k] !== "found");

export default function create(ctx) {
  const { W, P, DUR, c, brow, bd } = setup(ctx, { seed: 51 });
  const X = pic(W), tara = member(W, "Tara"), rule = dock(W), step = dock(W), cost = dock(W);
  const K = [[0, 15], ...[16, 17, 18, 19, 20, 21, 22].map((f) => [c("f" + f), f])];
  const tg = c("pave", 10), ON = (j) => tg + 0.6 + 0.85 * j, DUR1 = 0.75, tEnd = ON(TAKEN.length - 1) + DUR1;
  const [tx, tz] = POS[0];
  const cam = camRig([
    { t: 0, pos: [-1.0, 11.2, 14.8], look: [-1.0, 0, 1.2] },
    { t: 0.3, pos: [0.6, 11.6, 15.2], look: [0.6, 0, 1.2], d: 3 },
    { t: tg - 0.4, pos: [-6.0, 4.4, 9.6], look: [-2.4, 0.2, -0.4], d: 2.6 },
    { t: tg + 2.2, pos: [5.6, 4.6, 9.4], look: [2.4, 0.2, -0.6], d: Math.max(3, tEnd - tg - 1.8) },
    { t: c("tara", 20) - 0.6, pos: [tx + 2.4, 7.4, tz + 9.8], look: [tx + 2.8, 0.4, tz - 0.4], d: 2.6 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const gold = ramp(t, tg - 0.4, 3, E.inOut);
    W.mood({ sun: 0.5 + 0.45 * gold, aperture: 0.0004, bloom: 0.45 + 0.2 * gold }); bd.set(t, { cloudFade: 0.7 });
    const { k } = frameAt(t, K), sig = t >= tg;
    const paved = {}; let total = 0;
    TAKEN.forEach((key, j) => { const u = clamp((t - ON(j)) / DUR1); paved[key] = sig ? E.inOut(u) : 0; if (sig && u >= 1) total += W8[key]; });
    const F = X.set(t, k, { chipOp: 1 - ramp(t, tg - 0.4, 0.5), cntOp: 1, glow: 0.1 + 0.5 * gold, paved, total: sig ? total : undefined,
      edge: (e) => { if (sig) { NOT.forEach((key) => (e[key] = { fade: 1 - 0.85 * ramp(t, tg, 1.2), weightOp: 1 - ramp(t, tg, 0.6) })); TAKEN.forEach((key) => (e[key] = { ...(e[key] || {}), weightOp: 1 })); } },
      node: (n) => { if (sig) D.nodes.forEach((v) => (n[v.i] = { tint: P.found, tintK: 0.3 + 0.5 * ramp(t, tEnd, 0.6), halo: 0.7 * ramp(t, tEnd, 0.6), haloColor: P.found })); } });
    step.set(stepHtml(P, k), 960, 120, win(t, 0.1, c("f22") - 0.1, 0.3), { ay: 0 });
    rule.set(ruleHtml(P, F.at), 960, 120, win(t, c("f22") - 0.1, c("cost") - 0.2, 0.3), { ay: 0 });
    cost.set(costHtml(P), 960, 120, win(t, c("cost"), 1e9, 0.35), { ay: 0 });
    tara.set({ x: tx + 0.2, z: tz + 2.2, face: 1, scale: 1.3, fade: ramp(t, c("tara") - 1.4, 0.5), nameOp: win(t, c("tara") - 0.8, 1e9, 0.3), hop: talk(t, c("tara"), DUR) });
  }
  return { W, frame };
}
