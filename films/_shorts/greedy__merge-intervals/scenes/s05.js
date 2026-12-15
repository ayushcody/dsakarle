// s05 "Three blocks" (frame 11) — SIGNATURE: the camera cranes up to look down on the lane. The five sorted watches lie
// in rota rows behind it; an amber sweep line runs from 0 to 20, and as it reaches each watch's start the stone slides
// forward into the lane; overlapping stones pile together and, once the sweep passes their end, fuse into one green block
// (1–3 + 2–6 → 1–6; 15–18 + 17–20 → 15–20) while 8–10 settles alone. The two gaps are named. Then result, cost, Arjun.
import { setup, member, costHtml, lineHtml, dock, mono, camRig, ramp, win, clamp, lerp, talk, bump, pill, pin, E } from "./tk.js";
import { rig, LZ, parse } from "./run.js";
import { stone } from "./world.js";
import { tile } from "./lib.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c, mood } = setup(ctx);
  const R = rig(W), L = R.L;
  const tara = member(W, "Tara"), arjun = member(W, "Arjun");
  const res = dock(W), cost = dock(W);
  const last = D.frames[D.frames.length - 1];
  const SORTED = last.parts[0].cells.map(parse), MERGED = last.parts[1].cells.map(parse);
  const group = (iv) => MERGED.findIndex((m) => iv[0] >= m[0] && iv[1] <= m[1]);
  const st = SORTED.map(() => stone(W, { size: 38 }));
  const sweep = tile(W, null, { w: 0.14, h: 0.5, d: 8.4 });
  const gaps = MERGED.slice(1).map((m, k) => [MERGED[k][1], m[0]]);
  const gapTags = gaps.map(([a, b]) => pill(W, `gap ${a}–${b}`, { font: "mono", size: 40, weight: 700, color: P.amberInk, style: `border:3px solid ${P.amber}` }));
  const t0 = 0.8, t1 = 7.6, hAt = (t) => lerp(-0.4, 20.4, ramp(t, t0, t1 - t0)), tAt = (h) => t0 + (t1 - t0) * ((h + 0.4) / 20.8);
  const rowZ = (r) => LZ + 1.6 + r * 0.9;
  const cam = camRig([
    { t: 0, pos: [0.0, 6.0, 16.4], look: [0.0, 1.4, -0.8] },
    { t: 0.1, pos: [0.0, 15.5, 6.2], look: [0.0, 0.0, -1.2], d: 2.4 },
    { t: t1 + 0.3, pos: [0.4, 6.4, 14.6], look: [0.4, 1.4, -2.0], d: 2.4 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    mood(t, 0.84);
    const h = hAt(t);
    const fuse = MERGED.map((m) => ramp(t, tAt(m[1]) + 0.25, 0.4));
    R.set(t, D.frames.length - 1, { rowOp: 1 - ramp(t, 0, 0.6), srcOp: 0, blocks: MERGED.map((m, k) => [m[0], m[1], fuse[k]]) });
    SORTED.forEach((iv, r) => {
      const k = E.inOut(ramp(t, tAt(iv[0]), 0.6)), g = group(iv);
      st[r].set({ L, s: iv[0], e: iv[1], y: lerp(0.02, L.top + 0.42 * (r % 2), k) + 0.6 * Math.sin(Math.PI * k), z: lerp(rowZ(r), LZ, k), role: k > 0.98 ? "cmp" : "wait", fade: (1 - fuse[g]) * ramp(t, 0.2, 0.4), refDist: 14, h: 0.36, labelOp: 1 });
    });
    sweep.set({ x: L.X(Math.max(0, Math.min(20, h))), y: 0, z: LZ + 2.4, fade: win(t, t0, t1 + 0.2, 0.3), tint: P.amber, tintK: 1 });
    gaps.forEach(([a, b], k) => pin(W, gapTags[k], [L.X((a + b) / 2), L.top + 0.05, LZ - 1.2], win(t, tAt(b), t1 + 0.6, 0.3), { refDist: 14 }));
    res.set(lineHtml(P, `${mono("5", P.ink, 60)} → ${mono("3", P.foundInk, 60)} <span style="color:${P.ink2}">·</span> ${mono(MERGED.map((m) => `${m[0]}–${m[1]}`).join(" · "), P.foundInk, 56)}`, P.found), 960, 130, win(t, t1 + 0.2, 1e9, 0.35), { ay: 0 });
    cost.set(costHtml(P), 1880, 300, win(t, Math.max(c("sort", t1), t1 + 2.4), 1e9, 0.35), { ay: 0, ax: -100 });
    tara.set({ x: -7.4, z: 0.4, face: 1, nameOp: 0, fade: 1 - win(t, 0.2, t1 + 0.6, 0.3) });
    arjun.set({ x: 7.0, z: 0.6, face: -1, fade: ramp(t, c("arjun") - 1.2, 0.5), nameOp: win(t, c("arjun") - 0.6, 1e9, 0.3), hop: talk(t, c("arjun"), DUR) });
    void bump; void clamp;
  }
  return { W, frame };
}
