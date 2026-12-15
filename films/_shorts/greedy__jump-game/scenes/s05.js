// s05 "Every jump lands short" (frame 10) — SIGNATURE: side-on at stone height, every jump the first four stones allow
// is drawn as a glowing amber arc, one by one (0 → 3, 1 → 3, 2 → 3; 3's jump of zero is a pulse in place): every arc
// lands on stone 3 or before it. Then the gap from 3 to 4 lights red ("4 > 3") and stone 4 is red: false.
import { setup, member, costHtml, lineHtml, dock, mono, camRig, ramp, win, lerp, talk, bump, pill, pin, E } from "./tk.js";
import { rig, arcs, JX, TOP, NUMS } from "./run.js";
import { tile } from "./lib.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c, mood } = setup(ctx);
  const R = rig(W), AR = arcs(W);
  const tara = member(W, "Tara");
  const res = dock(W), cost = dock(W);
  const gap = tile(W, null, { w: 1, h: 0.08, d: 0.5 });
  const gapTag = pill(W, "4 &gt; 3", { font: "mono", size: 50, weight: 700, color: "#fff", style: `background:${P.error}` });
  const lands = NUMS.map((v, i) => pill(W, `${i} + ${v} = ${i + v}`, { font: "mono", size: 40, weight: 700, color: P.amberInk, style: `border:3px solid ${P.amber}` }));
  const T = [0.6, 1.9, 3.2, 4.4], tGap = 5.4;          // arc i starts at T[i]
  const cam = camRig([
    { t: 0, pos: [-0.6, 2.4, 14.6], look: [-0.4, 1.9, 0] },
    { t: 0.1, pos: [0.8, 2.8, 15.0], look: [0.6, 1.8, 0], d: tGap + 0.6 },
    { t: tGap + 1.4, pos: [-0.4, 4.8, 13.6], look: [-0.4, 1.2, -0.4], d: 2.2 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    mood(t, lerp(0.68, 0.8, ramp(t, 0, 8, E.inOutSine)));
    R.set(t, D.frames.length - 1, { winOp: 0.5 });
    AR.set(t, [0, 1, 2].map((i) => [i, ramp(t, T[i], 0.9, E.inOut)]));
    NUMS.forEach((v, i) => {
      if (i > 3) return pin(W, lands[i], [0, 0, 0], 0);
      const j = i + v;
      pin(W, lands[i], [(JX(i) + JX(j)) / 2, j === i ? TOP + 2.0 : 0.5 * (TOP + 0.1) + 0.5 * (TOP + 0.9 + 0.75 * (j - i)) + 0.45, 0], win(t, T[i] + 0.7, i < 3 ? T[i + 1] + 0.5 : tGap + 1.2, 0.25), { refDist: 11 });
    });
    const k = ramp(t, tGap, 0.6, E.out);
    gap.set({ x: lerp(JX(3), JX(4), 0.5), y: TOP - 0.05, z: 0, fade: k, tint: P.error, tintK: 1, scale: 1 + 0.1 * bump(t, tGap + 0.6, 0.6) });
    gap.group?.scale?.set?.(0.9 * (JX(4) - JX(3) - 1.7) + 0.0001, 1, 1);
    pin(W, gapTag, [lerp(JX(3), JX(4), 0.5), TOP + 0.6, 0.2], k, { refDist: 11 });
    res.set(lineHtml(P, `${mono("false", P.error, 64)} <span style="color:${P.ink2}">· reach stops at</span> ${mono("3", P.amberInk, 60)}`, P.error), 960, 130, win(t, tGap + 0.4, 1e9, 0.35), { ay: 0 });
    cost.set(costHtml(P), 1880, 300, win(t, Math.max(c("one"), tGap + 0.8), 1e9, 0.35), { ay: 0, ax: -100 });
    tara.set({ x: JX(1) - 0.75, z: 3.2, face: 1, fade: ramp(t, c("tara") - 1.2, 0.5), nameOp: win(t, c("tara") - 0.6, 1e9, 0.3), hop: talk(t, c("tara"), DUR) });
  }
  return { W, frame };
}
