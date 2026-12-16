// s06 "Insert: everything slides": the Stage's insert track (data/insert/trace.json). 7 slots, 5 in use.
// Arjun wants 8 at index 2. Boxes are bolted, so numbers move instead, from the back: 1 (4->5), 4 (3->4), 9 (2->3);
// then 8 is written at index 2. Three numbers moved. Pointers: i (teal, ptrA), j (indigo, ptrB), as on the Stage.
import { E, ramp, win, lerp, clamp, camRig, studio, eyebrow, tag, hud, pin, text, pill, pointer, keyed, stepped, tara as mkTara, arjun as mkArjun } from "./lib.js";
import { cinematic } from "./cine.js";
import { corridor, arrayRow, card2, mono, cap, LW } from "./world.js";
import D from "./data.js";

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }), { fogNear: 16, fogFar: 70 });
  const P = W.P, cue = info.cues, DUR = info.dur, c = (k, d) => cue[k] ?? d;
  const brow = eyebrow(W, info.index, info.title, "Arrays");
  const cor = corridor(W, { n: 60 });
  const IN = D.insert, NS = IN.cap, AT = IN.at;
  const RZ = 5.4, row = arrayRow(W, { cx: 3 * LW, z: RZ, name: "nums" });
  const bx = (i) => row.X(i, NS);
  const pi = pointer(W, "i", P.teal, { flat: true, size: 44 }), pj = pointer(W, "j", P.indigo, { flat: true, size: 44 });
  const tara = mkTara(W), arjun = mkArjun(W);
  const gauge = card2(W, { size: 40 }), moved = card2(W, { size: 40 }), why = card2(W), note = pill(W, "3 numbers to move", { color: P.coralInk });

  // the three shifts and the write, on the narrator's words
  const tM = [c("m1", 30), c("m2", 33), c("m3", 36)], tW = c("write", 40);
  const cam = camRig([
    { t: 0, pos: [4.4, 3.4, 14.6], look: [4.4, 0.4, RZ] },
    { t: c("room", 4) - 0.3, pos: [3.0, 3.2, 13.2], look: [3.0, 0.35, RZ], d: 2.0 },
    { t: c("tara", 20) - 0.3, pos: [1.2, 2.6, 12.0], look: [1.4, 0.5, RZ + 0.3], d: 1.4 },
    { t: c("last", 23) - 0.2, pos: [3.6, 2.9, 12.4], look: [3.6, 0.35, RZ], d: 1.8 },
    { t: tW - 0.4, pos: [3.3, 3.0, 13.4], look: [3.4, 0.4, RZ], d: 1.6 },
    { t: c("three", 44) - 0.2, pos: [3.0, 3.2, 13.2], look: [3.0, 0.35, RZ], d: 2.0 },
  ]);

  function frame_(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.08, aperture: 0.0016, bloom: 0.3 });
    cor.set(t, { camX: 3, clock: 18 });
    // value positions: start at their slots; each shift slides one number right, from the back
    const pos = IN.before.map((_, i) => i);
    IN.moves.forEach((m, k) => { pos[m.from] = lerp(m.from, m.to, ramp(t, tM[k], 0.7, E.outBack)); });
    const lifted = (i) => IN.moves.reduce((a, m, k) => a + (m.from === i ? 0.5 * Math.sin(Math.PI * clamp((t - tM[k]) / 0.7)) : 0), 0);
    const shaking = win(t, c("nogap", 10), c("nogap", 10) + 0.9, 0.15) * Math.sin(t * 40) * 0.04;
    const toMove = t >= c("onwards", 13) && t < tM[0];
    const vals = IN.before.map((v, i) => ({ v, x: pos[i] + (i >= AT ? shaking : 0), lift: lifted(i), tint: toMove && i >= AT ? P.coral : undefined, tintK: 0.3 }));
    // 8 arrives with Arjun, then is written into the gap
    const wk = ramp(t, tW, 0.8, E.outBack);
    vals.push({ v: IN.value, x: lerp(NS + 0.9, AT, wk), lift: lerp(1.6, 0, wk) + 0.25 * Math.sin(Math.PI * wk), dz: lerp(0.4, 0, wk), fade: ramp(t, 0.2, 0.5) * (t >= tW - 0.05 ? 1 : 0), tint: P.found, tintK: 0.45 * wk, color: wk > 0.5 ? P.foundInk : P.ink });
    const gap = t >= tM[2] + 0.5 && t < tW + 0.4;
    row.set(t, { n: NS, refDist: 9, idxOp: 1, nameOp: 1, vals, hot: gap ? AT : undefined, hotColor: P.found,
      slotTint: [0, 1, 2, 3, 4, 5, 6].map((i) => (i >= IN.before.length && t < tM[0] ? (theme === "dark" ? "#3A332C" : "#B7A68E") : undefined)) });
    // pointers
    const jAt = stepped(t, [[0, null], [tM[0] - 0.4, 5], [tM[1] - 0.4, 4], [tM[2] - 0.4, 3], [tW - 0.4, null]]);
    pi.set({ x: bx(AT), z: RZ + 1.75, fade: ramp(t, c("nogap", 10), 0.5), refDist: 9 });
    pj.set({ x: bx(jAt ?? 3), z: RZ + 1.75, fade: jAt === null ? 0 : 1, refDist: 9 });
    pin(W, note, [bx(3), 1.75, RZ], win(t, c("onwards", 13) + 0.4, c("overwrite", 25) - 0.1, 0.3), { refDist: 9 });

    // Arjun with his 8 (value plate) stands at the right; Tara on the left
    const arrive = ramp(t, 0.1, 1.4, E.out);
    arjun.set({ x: lerp(bx(NS - 1) + 4, bx(NS - 1) + 1.5, arrive), z: RZ + 0.9, face: -1, fade: 1, glow: 0.3, scale: 1.25, refDist: 9,
      value: t < tW ? String(IN.value) : undefined, hop: 0.06 * Math.abs(Math.sin(t * 6)) * (1 - arrive), nameOp: win(t, 0.2, c("room", 4), 0.3) + win(t, c("write", 40) - 0.6, c("three", 44), 0.3) });
    tara.set({ x: bx(0) - 1.6, z: RZ + 0.7, fade: ramp(t, c("room", 4), 0.6), glow: 0.3, scale: 1.25, refDist: 9, nameOp: win(t, c("tara", 20) - 0.3, c("last", 23), 0.3), hop: 0.05 * Math.abs(Math.sin(t * 7)) * win(t, c("tara", 20), c("tara", 20) + 1.4, 0.2) });

    // the gauge (right column): slots in use 5 / 7 -> 6 / 7, from the trace
    const used = t >= tW ? 6 : 5;
    gauge.set(`${cap("slots in use", P.ink3)}${mono(`${used} / ${NS}`, P.ink, 72)}`, 1830, 250, win(t, c("room", 4), 1e9, 0.3), { ax: -100, ay: 0 });
    const nMoved = tM.filter((x) => t >= x + 0.35).length;
    moved.set(`${cap("numbers moved", P.ink3)}${mono(String(nMoved), nMoved === 3 && t >= c("three", 44) ? P.coralInk : P.ink, 72)}`, 1830, 480, win(t, tM[0] - 0.3, 1e9, 0.3), { ax: -100, ay: 0, edge: t >= c("three", 44) ? P.coral : P.rule });
    // why from the back: copying from the front would overwrite the 4
    why.set(`<div style="font-size:48px;font-weight:650;color:${P.ink}">front first? <span style="color:${P.error}">9 overwrites the 4 ✕</span></div>`, 960, 175, win(t, c("overwrite", 25), tM[0] - 0.2, 0.3), { edge: P.error });
  }
  return { W, frame: frame_ };
}
