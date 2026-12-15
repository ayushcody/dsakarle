// s05 "The longest climb" (frames 31-34), the SIGNATURE: the biggest dp is 3, on 7 (31); the walk-back steps to a smaller
// stone with one less: 3 (32), then 2 (33), each pillar and dp tile found-green. Then the climb itself: the camera drops
// low at the front-left and Tara hops onto 2, over the taller 5 onto 3, and up onto 7, each pillar glowing as she lands,
// the camera rising with her (34, done). Cost card: looks back for 6 stones (code/examples.json), O(n²) time, O(n) space.
import { camRig, tag, hud, text } from "./lib.js";
import { setup, rig, hudRun, WIDE, fposAt, cueKeys, px, ph, PZ, TARA0, ramp, win, lerp, clamp, E, mono, line1 } from "./climb.js";
import D from "./data.js";

/** Tara's climb: walk to the foot of the first stone of the run, then hop from stone to stone of the run (vars.seq). */
const RUN = D.frames.at(-1).seq.map((v) => D.ex.a.indexOf(v));
export function climbAt(t, t0, o = {}) {
  const pts = [{ x: TARA0.x, y: 0, z: TARA0.z }, { x: px(RUN[0]) - 0.1, y: 0, z: PZ + 1.05 }, ...RUN.map((i) => ({ x: px(i), y: ph(i) + 0.07, z: PZ }))];
  const durs = [1.1, ...RUN.map(() => o.hop ?? 0.62)], starts = [t0 - 1.3];
  for (let k = 1; k < durs.length; k++) starts.push(t0 + (k - 1) * (o.gap ?? 0.78));
  let p = { ...pts[0] }, landed = -1;
  for (let k = 0; k < durs.length; k++) {
    const u = clamp((t - starts[k]) / durs[k]);
    if (u <= 0) break;
    const a = pts[k], b = pts[k + 1], e = E.inOut(u);
    const peak = k === 0 ? 0 : Math.max(0.5, Math.max(...D.ex.a.map((_, i) => (px(i) > Math.min(a.x, b.x) + 0.1 && px(i) < Math.max(a.x, b.x) - 0.1 ? ph(i) : 0))) - Math.max(a.y, b.y) + 0.7);
    p = { x: lerp(a.x, b.x, e), y: lerp(a.y, b.y, e) + (k === 0 ? 0 : Math.sin(Math.PI * u) * peak), z: lerp(a.z, b.z, e) };
    if (u >= 1 && k > 0) landed = k - 1;
  }
  return { ...p, landed, starts };
}
export default function create(ctx) {
  const { W, P, DUR, brow, c, world, ta, ar } = setup(ctx);
  const r = rig(W, { ta, ar }), h = hudRun(W);
  const res = tag(W, "", { size: 40 }), cost = tag(W, "", { size: 40 });
  const t34 = c("f34", 8);
  const cam = camRig([
    { t: 0, ...WIDE },
    { t: t34 - 1.9, pos: [-6.2, 1.5, 9.6], look: [0.5, 1.8, 0.5], d: 1.7 },
    { t: t34 + 0.2, pos: [-2.6, 4.6, 11.2], look: [1.4, 2.2, 0.5], d: 2.4 },
    { t: c("cost", 12) - 0.5, pos: [0.6, 3.5, 13.8], look: [0.6, 2.1, 0.8], d: 2.4 },
  ]);
  const K = [[0, 30], ...cueKeys(c, 31, 34).slice(1)];
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    world(t, { sun: 0.5, dusk: 0.2 });
    const fp = fposAt(t, K, 0.5);
    const cl = climbAt(t, t34 + 0.1);
    const landT = (i) => { const k = RUN.indexOf(i); return k < 0 ? 1e9 : cl.starts[k + 1] + 0.62; };
    r.set(t, fp, { ptrOp: 1 - ramp(t, t34 - 2.2, 0.5), glow: (i) => Math.max(0, Math.sin(Math.PI * clamp((t - landT(i)) / 0.8))),
      ta: { x: cl.x, y: cl.y, z: cl.z, face: 1, nameOp: 1 - ramp(t, t34 - 1.4, 0.4), hop: 0 }, ar: { face: -1, nameOp: 1 } });
    const f = D.frames[Math.round(fp)];
    h(t, f, { ruleOp: win(t, c("f31") - 0.3, t34 - 1.9, 0.3), cntOp: win(t, 0, t34 - 1.9, 0.3) });
    const seq = f.seq ?? [];
    text(res, line1(P, `<span style="color:${P.ink2}">climb</span>&nbsp; ${seq.map((v) => mono(v, P.foundInk)).join(` <span style="color:${P.ink3}">→</span> `)}${f.at === "done" ? `<span style="color:${P.ink3}">&nbsp;·&nbsp;</span>length ${mono(D.result, P.foundInk)}` : ""}`, { size: 56, edge: P.found, bw: 3 }));
    hud(res, 960, 1012, win(t, c("f31") + 0.2, 1e9, 0.3), { ax: -50, ay: -100 });
    const lk = D.ex.looks, l100 = D.ex.looks100;
    text(cost, line1(P, `${mono(lk.n, P.ink)} stones → ${mono(lk.count, P.ink)} looks <span style="color:${P.ink3}">·</span> ${mono(l100.n, P.ink)} → ${mono(l100.count.toLocaleString("en-US"), P.error)}<span style="color:${P.ink3}">&nbsp;·&nbsp;</span>time ${mono(D.time, P.coralInk)}<span style="color:${P.ink3}">&nbsp;·&nbsp;</span>space ${mono(D.space, P.coralInk)}`, { size: 46 }));
    hud(cost, 960, 118, win(t, c("cost") - 0.1, 1e9, 0.35), { ax: -50 });
  }
  return { W, frame };
}
