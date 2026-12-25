// s09 "The other tracks": Jump game (data/jump/trace.json): stepping stones 3 2 1 0 4 in the courtyard, the amber reach
// window stretches to 3 and stops; Tara hops to index 3 and index 4 turns red: false. Merge intervals
// (data/merge/trace.json): the five intervals sort by start; 1–3 + 2–6 become 1–6, 8–10 stays, 15–18 + 17–20 become 15–20.
import { E, ramp, win, lerp, clamp, camRig, studio, eyebrow, tile, frame as wframe, pill, pin, tara as mkTara } from "./lib.js";
import { cinematic } from "./cine.js";
import { fort, lane, stone, dust, dropY, card2, mono, cap, moodOf } from "./world.js";
import D from "./data.js";

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }), { fogNear: 40, fogFar: 160 });
  const P = W.P, cue = info.cues, DUR = info.dur, c = (k, d) => cue[k] ?? d;
  const brow = eyebrow(W, info.index, info.title, "Greedy");
  const ft = fort(W, { z: -12 });
  const J = D.other.jump, Mg = D.other.merge;
  // jump game
  const JX = (i) => -7 + (i - 2) * 1.55;
  const jt = J.nums.map((v) => tile(W, String(v), { w: 1.2, h: 0.5, d: 1.2, size: 72 }));
  const idx = J.nums.map((_, i) => pill(W, String(i), { font: "mono", size: 44, weight: 700, color: P.ink3 }));
  const win_ = wframe(W, { color: P.amber });
  const tara = mkTara(W, { lantern: false });
  // merge intervals
  const parse = (s) => s.split("–").map(Number);
  const L = lane(W, { h0: 0, h1: 20, HW: 0.6, cx: 8.5, z: 0, every: 5 });
  const hourOn = [0, 5, 15, 20];
  const given = Mg.given.map(parse), sorted = Mg.sorted.map(parse), merged = Mg.merged.map(parse);
  const src = given.map(() => stone(W, { size: 40 })), out = merged.map(() => stone(W, { size: 44 })), dd = merged.map(() => dust(W));
  const top = card2(W), res = card2(W);
  const tTracks = c("tracks", 1.5), tReach = c("reach", 5), tNums = c("nums", 8), tStuck = c("stuck", 11), tOut = c("out", 13);
  const tMerge = c("merge", 16), tStart = c("start", 18), tStretch = c("stretch", 20), tFive = c("five", 23), tR = [c("m0", 25), c("m1", 26.5), c("m2", 28)];
  const groupOf = (iv) => merged.findIndex((m) => iv[0] >= m[0] && iv[1] <= m[1]);
  const rowY = (r) => L.top + 0.9 + r * 0.55;
  const cam = camRig([
    { t: 0, pos: [-6.4, 4.2, 10.6], look: [-6.8, 0.8, 0] },
    { t: 0.1, pos: [-7.0, 4.0, 10.0], look: [-7.0, 0.8, 0], d: 5 },
    { t: tMerge - 0.6, pos: [8.5, 4.8, 16.0], look: [8.5, 1.9, 0], d: 5.3 },
  ]);

  function frame_(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const lamp = moodOf(W, 0.62);
    ft.set(t, { lamp });
    // jump game: reach 0 -> 3 (index 0 jumps 3), then 1, 2, 3 change nothing; index 4 is past reach
    const reach = t >= tNums + 0.4 ? J.reach : 0, rk = ramp(t, tNums + 0.4, 0.8, E.outBack);
    const hopI = clamp(Math.floor((t - tNums - 1.0) / 0.55), 0, J.reach), stuck = t >= tStuck;
    J.nums.forEach((v, i) => {
      const role = i === J.stuck && stuck ? P.error : i <= hopI && t >= tNums + 1.0 ? P.amber : null;
      jt[i].set({ x: JX(i), y: 0, z: 0, fade: ramp(t, 0.1 + 0.1 * i, 0.4), tint: role ?? (theme === "dark" ? "#E9DFC9" : "#F1E8D4"), tintK: 1, color: role === P.error ? "#FFFFFF" : "#1C1917", refDist: 10 });
      pin(W, idx[i], [JX(i), 0.02, 1.35], ramp(t, 0.4, 0.4) * (1 - ramp(t, tMerge, 0.4)), { refDist: 10 });
    });
    const wx1 = lerp(JX(0), JX(J.reach), t >= tNums + 0.4 ? rk : 0);
    win_.set({ x0: JX(0) - 0.72, x1: wx1 + 0.72, z: 0, h: 0.9, d: 1.5, fade: win(t, tReach, tMerge, 0.3) });
    const hx = t < tNums + 1.0 ? JX(0) : JX(hopI) + (t < tStuck ? 0 : 0);
    const hp = (t - tNums - 1.0) / 0.55 - Math.floor((t - tNums - 1.0) / 0.55);
    tara.set({ x: hx, y: 0.5, z: 0.1, scale: 1.25, fade: 1 - ramp(t, tMerge - 0.4, 0.4), glow: lamp, refDist: 9, nameOp: 0,
      hop: t >= tNums + 1.0 && hopI < J.reach ? 0.5 * Math.sin(Math.PI * hp) : stuck ? 0.05 * Math.abs(Math.sin(t * 9)) * win(t, tStuck, tStuck + 0.8, 0.1) : 0 });
    // merge: sort by start, then stretch while the next overlaps
    const sk = ramp(t, tStart, 1.0, E.inOut);
    given.forEach((iv, i) => {
      const a = i, b = sorted.findIndex((s) => s[0] === iv[0] && s[1] === iv[1]), g = groupOf(iv);
      const landed = t >= tR[g] + 0.45;
      const role = landed ? "gone" : t >= tStretch && (g === 0 || g === 2) ? "cmp" : "wait";
      src[i].set({ L, s: iv[0], e: iv[1], y: rowY(lerp(a, b, sk)), z: -0.2, role, fade: ramp(t, tMerge - 0.2 + 0.1 * i, 0.4) * (landed ? 0.6 : 1), refDist: 12, h: 0.36, labelOp: landed ? 0 : 1 });
    });
    merged.forEach((m, k) => {
      const on = t >= tR[k], y = dropY(t, tR[k], rowY(4) + 0.8, L.top);
      out[k].set({ L, s: m[0], e: m[1], y, z: 0, role: "keep", fade: on ? 1 : 0, refDist: 12, h: 0.42 });
      dd[k].set({ x: (L.X(m[0]) + L.X(m[1])) / 2, y: L.top, k: (t - tR[k] - 0.45) / 0.8, r: 1.6, sx: 1.4 });
    });
    L.set(t, { open: null, fade: ramp(t, tMerge - 0.4, 0.5), refDist: 12, hours: hourOn });
    // HUD
    if (t < tMerge - 0.3) top.set(`<div style="font-size:52px;font-weight:650">jump game · ${mono("reach", P.amberInk, 56)} = ${mono(String(reach), P.ink, 60)}</div>`, 960, 160, win(t, tTracks, tMerge - 0.4, 0.3), { edge: P.amber });
    else top.set(`<div style="font-size:52px;font-weight:650">merge intervals · sort by ${mono("start", P.coralInk, 56)}</div>`, 960, 160, ramp(t, tMerge, 0.3), { edge: P.coral });
    if (t < tMerge - 0.3) res.set(`<div style="font-size:52px;font-weight:700;color:${P.error}">index ${mono(String(J.last), P.error, 58)} &gt; reach ${mono(String(J.reach), P.error, 58)}</div><div style="margin-top:6px">${mono("false", P.error, 72)}</div>`, 1650, 420, win(t, tOut, tMerge - 0.4, 0.3), { edge: P.error });
    else res.set(`<div style="font-size:52px;font-weight:700;color:${P.foundInk}">${mono(String(given.length), P.foundInk, 58)} intervals → ${mono(String(merged.length), P.foundInk, 58)}</div>`, 960, 905, ramp(t, tFive, 0.3), { edge: P.found });
  }
  return { W, frame: frame_ };
}
