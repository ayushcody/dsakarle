// s11 "Recap and your turn": golden late afternoon; the bell rings and Tara is already at locker 7,342. Three recap lines.
// Self-test from the access preset (base 1000, 4 bytes): where does index 4 live? Held pause, then 1000 + 4 x 4 = 1016,
// holding 1 (code/examples.json selftest). End card: "Your turn", handing over to the Stage's Access track.
import { E, ramp, win, lerp, clamp, camRig, studio, eyebrow, tag, hud, pin, text, pointer, tara as mkTara } from "./lib.js";
import { cinematic, cloudField, sunDisc } from "./cine.js";
import { corridor, arrayRow, card2, mono, cap, LW, follow } from "./world.js";
import D from "./data.js";

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }), { fogNear: 18, fogFar: 90 });
  const P = W.P, cue = info.cues, DUR = info.dur, c = (k, d) => cue[k] ?? d;
  const brow = eyebrow(W, info.index, info.title, "Arrays");
  const G = D.corridor.goal, ST = D.selftest, N = D.nums.length;
  const cor = corridor(W, { n: D.corridor.n });
  const fol = follow(W); fol(G);
  const clouds = cloudField(W, 6, 4), sun = sunDisc(W);
  const RZ = 5.6, row = arrayRow(W, { cx: G + 2, z: RZ, name: "nums" });
  const bx = (i) => row.X(i, N);
  const ptr = pointer(W, "i = 4", P.coral, { flat: true, size: 44 });
  const tara = mkTara(W);
  const recap = card2(W), test = card2(W), formula = card2(W), endc = card2(W);

  const tTest = c("test", 22), tAns = c("ans", 34), tTurn = c("turn", 40);
  const cam = camRig([
    { t: 0, pos: [G + 1.4, 1.8, 6.4], look: [G + 0.2, 1.3, 0.4] },
    { t: 0.3, pos: [G + 2.2, 2.4, 9.2], look: [G + 0.8, 1.3, 0.6], d: 4 },
    { t: tTest - 0.6, pos: [G + 2.0, 3.0, 13.0], look: [G + 2.0, 0.45, RZ], d: 2.2 },
    { t: tTurn - 0.4, pos: [G + 2.0, 3.0, 15.0], look: [G + 2.0, 0.9, RZ], d: 3 },
  ]);

  function frame_(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: theme === "dark" ? 0.5 : 0.9, aperture: 0.0012, bloom: 0.55 });
    sun.set({ k: theme === "dark" ? 0 : 0.8, x: G + 40, y: 7, z: -90 });
    clouds.set(t, { fade: 0.8, y: 11, x0: G - 30, x1: G + 40, z0: -30, z1: -14, wind: 0.25, scale: 1.4, dark: 0.15 });
    const ring = Math.sin(t * 14) * 0.5 * Math.exp(-Math.max(0, t - 0.2) * 1.2) * (t > 0.2 ? 1 : 0);
    cor.set(t, { camX: G, clock: 0, bell: ring, lantern: theme === "dark" ? 1 : 0.5, heroes: [{ k: G, open: 1, glow: 1 }],
      labels: { from: G - 4, to: G + 5, refDist: 9, hot: [G], op: 1 - ramp(t, tTest - 0.6, 0.6) } });
    const tk = ramp(t, tTest - 0.8, 1.0);
    tara.set({ x: lerp(G - 0.9, bx(0) - 2.2, tk), z: lerp(1.5, RZ + 0.4, tk), fade: 1, glow: 0.8, scale: 1.25, refDist: 9, nameOp: win(t, 0.4, c("l1", 8), 0.3) + win(t, tTest - 0.2, c("pause", 30), 0.3),
      hop: 0.1 * Math.abs(Math.sin(t * 6)) * win(t, 0.2, 2.2, 0.3) });
    // recap: three lines, docked bottom, one at a time on the narrator's words
    const lines = [["l1", "Same-size boxes, side by side, from 0"], ["l2", `address = ${mono("start + index × size", P.coralInk, 46)}`], ["l3", "insert or delete in the middle shifts"]];
    recap.set(lines.map(([k, s], i) => `<div style="font-size:46px;font-weight:650;color:${P.ink};text-align:left;padding:6px 0;opacity:${ramp(t, c(k, 8 + 4 * i), 0.4).toFixed(2)}">${mono(String(i + 1), P.coral, 46)}&nbsp; ${s}</div>`).join(""),
      960, 150, win(t, c("l1", 8) - 0.2, tTest - 0.5, 0.4), { pad: "18px 40px", ay: 0 });

    // self-test: the row returns; base 1000 shown; index 4's address is the question
    const rk = ramp(t, tTest - 0.6, 0.8), answered = t >= tAns;
    row.set(t, { n: N, refDist: 9, fade: rk * (1 - ramp(t, tTurn + 0.6, 0.6)), idxOp: 1, nameOp: 1, addrs: D.addrs.map((a, i) => (i === ST.i ? (answered ? a : "?") : a)), addrOp: 1,
      addrOf: (i) => (i === 0 ? 1 : i === ST.i ? ramp(t, c("where", 27), 0.3) : 0), addrHot: ST.i,
      vals: D.nums.map((v, i) => ({ v, x: i, lift: i === ST.i ? 0.35 * ramp(t, c("holds", 37), 0.5, E.outBack) : 0, tint: i === ST.i && t >= c("holds", 37) ? P.found : undefined, tintK: 0.5, color: i === ST.i && t >= c("holds", 37) ? P.foundInk : undefined })),
      hot: ST.i });
    ptr.set({ x: bx(ST.i), z: RZ + 1.75, fade: rk * (1 - ramp(t, tTurn + 0.6, 0.6)), refDist: 9 });
    const hold = clamp((t - c("pauseEnd", 31.5)) / Math.max(0.5, tAns - c("pauseEnd", 31.5)));
    const ringSvg = `<svg width="56" height="56" viewBox="0 0 56 56" style="vertical-align:middle;margin-right:14px"><circle cx="28" cy="28" r="22" stroke="${P.rule}" stroke-width="6" fill="none"/><circle cx="28" cy="28" r="22" stroke="${P.coral}" stroke-width="6" fill="none" stroke-dasharray="138.2" stroke-dashoffset="${(138.2 * (1 - hold)).toFixed(1)}" transform="rotate(-90 28 28)"/></svg>`;
    test.set(`<div style="font-size:50px;font-weight:700;color:${P.ink}">${t >= c("pause", 30) && !answered ? ringSvg : ""}start ${mono("1000", P.ink, 56)}, ${mono("4", P.ink, 56)} bytes each. Index ${mono("4", P.coralInk, 56)}?</div>`,
      960, 175, win(t, tTest, tTurn - 0.3, 0.3), { edge: answered ? P.found : P.coral });
    formula.set(`<div>${mono("1000", P.ink, 72)} ${mono("+", P.ink3, 72)} ${mono("4", P.coralInk, 72)} ${mono("×", P.ink3, 72)} ${mono("4", P.ink, 72)} ${mono("= " + ST.addr, P.foundInk, 72)}</div>`,
      960, 880, win(t, tAns, tTurn - 0.3, 0.3), { edge: P.found });
    // end card: your turn, on the Access track
    endc.set(`<div style="font-family:Fraunces,Georgia,serif;font-size:104px;font-weight:600;color:${P.ink};line-height:1.05">Your turn</div>
      <div style="font-size:46px;color:${P.ink2};margin:10px 0 22px">Step through it yourself</div>
      <div style="display:inline-block;padding:16px 40px;border-radius:999px;background:${P.coral};color:#fff;font-size:46px;font-weight:700">▶ Access track</div>`,
      960, 540, win(t, tTurn, 1e9, 0.5), { pad: "40px 80px", scale: lerp(0.94, 1, ramp(t, tTurn, 0.7, E.outBack)) });
  }
  return { W, frame: frame_ };
}
