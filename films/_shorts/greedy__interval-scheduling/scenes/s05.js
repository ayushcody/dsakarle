// s05 "Three meetings" (frame 11, done) — SIGNATURE: a low dolly along the day lane at stone height. The three kept
// meetings sit end to end in green; the amber last-end post rides along the lane from 1 to 4, and as it passes each seam
// where one meeting ends as the next starts (2, then 3) the seam flashes amber: touching is fine. The dropped 1–3 hangs
// grey above them. Then the camera rises: result (removed 1, kept 3 of 4), the cost card and Arjun's line.
import { setup, member, costHtml, lineHtml, dock, mono, camRig, ramp, win, clamp, lerp, talk, bump, pill, pin, E } from "./tk.js";
import { rig, LZ } from "./run.js";
import { tile } from "./lib.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c, mood } = setup(ctx);
  const R = rig(W), L = R.L;
  const tara = member(W, "Tara"), arjun = member(W, "Arjun");
  const res = dock(W), cost = dock(W);
  const post = tile(W, null, { w: 0.16, h: 1.5, d: L.D + 0.3 });
  const postTag = pill(W, "last end", { font: "mono", size: 40, weight: 700, color: P.amberInk, style: `border:3px solid ${P.amber}` });
  const seams = [2, 3].map(() => tile(W, null, { w: 0.22, h: 0.5, d: L.D + 0.1 }));
  const seamTags = [2, 3].map(() => pill(W, "touching", { size: 38, weight: 650, color: P.amberInk, style: `border:3px solid ${P.amber}` }));
  const kept = D.frames[D.frames.length - 1].parts[0].cells.filter((_, i) => D.frames[D.frames.length - 1].parts[0].marks[String(i)] === "found");
  const t0 = 0.8, tEnd = 5.6;                       // the post rides 1 → 4 over [t0, tEnd]
  const hAt = (t) => lerp(1, 4, E.inOutSine(ramp(t, t0, tEnd - t0)));
  const tSeam = (h) => t0 + (tEnd - t0) * ((h - 1) / 3);
  const cam = camRig([
    { t: 0, pos: [-6.2, 2.3, 5.2], look: [-1.2, 0.5, LZ] },
    { t: 0.1, pos: [5.0, 2.5, 4.8], look: [1.4, 0.5, LZ], d: tEnd + 0.4 },
    { t: tEnd + 0.6, pos: [0.6, 5.0, 12.8], look: [0.4, 1.2, -1.2], d: 2.6 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    mood(t, lerp(0.5, 0.7, ramp(t, 0, 6, E.inOutSine)));
    R.set(t, D.frames.length - 1, { rowOp: 0 });
    const h = hAt(t), x = L.X(h);
    post.set({ x, y: L.top, z: LZ, fade: win(t, 0.3, 1e9, 0.3), tint: P.amber, tintK: 1 });
    pin(W, postTag, [x, L.top + 1.7, LZ], win(t, 0.4, tEnd - 0.1, 0.3), { refDist: 12 });
    [2, 3].forEach((sh, j) => {
      const k = bump(t, tSeam(sh), 0.9), glow = ramp(t, tSeam(sh) - 0.1, 0.3);
      seams[j].set({ x: L.X(sh), y: L.top + 0.02, z: LZ, fade: glow, tint: P.amber, tintK: 1, scale: 1 + 0.25 * k });
      pin(W, seamTags[j], [L.X(sh), L.top + 1.25 + 0.2 * k, LZ], win(t, tSeam(sh), tEnd + 0.3, 0.3), { refDist: 12 });
    });
    res.set(lineHtml(P, `removed ${mono(String(D.result), P.coralInk, 64)} <span style="color:${P.ink2}">· kept ${mono(String(kept.length), P.foundInk, 60)} of 4</span>`, P.found), 960, 130, win(t, Math.max(c("three", tEnd), tEnd + 0.4), 1e9, 0.35), { ay: 0 });
    cost.set(costHtml(P), 1880, 300, win(t, Math.max(c("sort"), tEnd + 0.8), 1e9, 0.35), { ay: 0, ax: -100 });
    tara.set({ x: -5.4, z: 0.2, face: 1, nameOp: 0, fade: ramp(t, tEnd, 0.5) });
    arjun.set({ x: 5.4, z: 0.4, face: -1, fade: ramp(t, c("arjun") - 1.2, 0.5), nameOp: win(t, c("arjun") - 0.6, 1e9, 0.3), hop: talk(t, c("arjun"), DUR) });
    void clamp;
  }
  return { W, frame };
}
