// s09 "Three traps", each shown failing (error red) and then fixed (found green):
// 1. counting from one: the last of 5 boxes is index 4 (D.lastIndex), not 5.
// 2. past the end: index 5 (D.pastEnd) has no box; check i < length. Python raises IndexError; C doesn't check.
// 3. insert isn't free: inserting at the front of 100 numbers moves all 100 (D.frontInsert); adding at the end moves 0.
import { THREE, E, ramp, win, lerp, clamp, camRig, studio, eyebrow, tag, hud, pin, text, pill, pointer, tile } from "./lib.js";
import { cinematic } from "./cine.js";
import { corridor, arrayRow, card2, mono, cap, LW } from "./world.js";
import D from "./data.js";

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }), { fogNear: 18, fogFar: 90 });
  const P = W.P, cue = info.cues, DUR = info.dur, c = (k, d) => cue[k] ?? d;
  const brow = eyebrow(W, info.index, info.title, "Arrays");
  const cor = corridor(W, { n: 60 });
  const RZ = 5.4, row = arrayRow(W, { cx: 2 * LW, z: RZ, name: "nums" });
  const N = D.nums.length, bx = (i) => row.X(i, N);
  const wrong = [...Array(N)].map((_, i) => tag(W, String(i + 1), { font: "mono", size: 44, weight: 700, color: P.error, style: "text-decoration:line-through;text-decoration-thickness:4px" }));
  const ghost = tile(W, "", { w: 0.9, h: 0.9, d: 0.7, size: 64 });
  const ptr = pointer(W, "i = 5", P.error, { flat: true, size: 44 });
  const errPill = pill(W, "IndexError", { color: P.error }), doorPill = pill(W, "next door", { color: P.ink2 });
  const title = card2(W), fix = card2(W, { size: 44 }), counter = card2(W, { size: 40 });
  // trap 3: a long row of 100 small boxes
  const M = 100, sw = 0.1, longZ = RZ - 0.2, lx = (i) => 2 - ((M - 1) / 2) * sw + i * sw;
  const bm = new THREE.MeshStandardMaterial({ color: new THREE.Color("#FFFFFF"), roughness: 0.7 });
  const longRow = new THREE.InstancedMesh(new THREE.BoxGeometry(sw * 0.86, sw * 0.86, sw * 0.86), bm, M + 2); longRow.castShadow = true; longRow.frustumCulled = false; W.scene.add(longRow);
  const Mx = new THREE.Matrix4(), col = new THREE.Color();

  const t1 = c("t1", 1), t2 = c("t2", 10), t3 = c("t3", 24);
  const cam = camRig([
    { t: 0, pos: [2.0, 3.0, 12.4], look: [2.0, 0.35, RZ] },
    { t: t2 - 0.3, pos: [3.4, 2.9, 12.4], look: [3.3, 0.35, RZ], d: 1.6 },
    { t: t3 - 0.3, pos: [2.0, 3.6, 16.5], look: [2.0, -0.1, RZ], d: 2.0 },
  ]);

  function frame_(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.18, aperture: 0.0014, bloom: 0.3 });
    cor.set(t, { camX: 2, clock: 40 });
    const ph = t < t2 - 0.2 ? 1 : t < t3 - 0.2 ? 2 : 3;
    const rowFade = 1 - ramp(t, t3 - 0.3, 0.6);
    // ---- trap 1: 1..5 in red, struck through; then 0..4 and the last box is index 4
    const fixed1 = t >= c("fix1", 6);
    row.set(t, { n: N, refDist: 8, fade: rowFade, nameOp: 1, idxOp: ph === 1 ? ramp(t, c("zero", 4), 0.4) : 1,
      vals: D.nums.map((v, i) => ({ v, x: i, tint: ph === 1 && fixed1 && i === D.lastIndex ? P.found : undefined, tintK: 0.45, color: ph === 1 && fixed1 && i === D.lastIndex ? P.foundInk : undefined })),
      hot: ph === 1 && fixed1 ? D.lastIndex : undefined, hotColor: P.found });
    wrong.forEach((el, i) => pin(W, el, [bx(i), 0.02, RZ + 1.45], ph === 1 ? win(t, t1 + 0.3, c("zero", 4) + 0.6, 0.3) : 0, { refDist: 8 }));
    // ---- trap 2: index 5 points past the end
    const g = ph === 2 ? ramp(t, c("past", 13), 0.4) : 0, isC = t >= c("cee", 20);
    ghost.set({ x: bx(D.pastEnd), z: RZ, y: 0.22, fade: g * 0.55, text: isC ? "?" : "", tint: isC ? P.ink3 : P.error, tintK: 0.5, edge: P.error, refDist: 8 });
    ptr.set({ x: bx(D.pastEnd), z: RZ + 1.75, fade: g, refDist: 8 });
    pin(W, errPill, [bx(D.pastEnd), 1.6, RZ], ph === 2 ? win(t, c("python", 18), c("cee", 20) - 0.1, 0.3) : 0, { refDist: 8 });
    pin(W, doorPill, [bx(D.pastEnd), 1.6, RZ], ph === 2 ? win(t, c("cee", 20) + 0.3, t3 - 0.3, 0.3) : 0, { refDist: 8 });
    // ---- trap 3: 100 boxes; inserting at the front moves all of them; at the end, none
    const lf = ramp(t, t3 - 0.1, 0.8);
    const sh = ramp(t, c("front", 27), 1.6, E.inOutSine), app = ramp(t, c("end", 32), 0.6, E.outBack);
    for (let i = 0; i < M + 2; i++) {
      let x, y = sw / 2, s = lf, k = 0;
      if (i < M) { x = lx(i) + sw * sh; k = sh > 0 && sh < 1 ? 1 : 0; col.set(sh > 0 && t < c("end", 32) ? P.coral : (theme === "dark" ? "#3A3530" : "#E2D8C4")).lerp(new THREE.Color(theme === "dark" ? "#3A3530" : "#E2D8C4"), t >= c("end", 32) ? 1 : 0); y += 0.12 * Math.sin(Math.PI * clamp((sh * M - (M - 1 - i)) / 6)) * k; }
      else if (i === M) { x = lx(0); s = lf * ramp(t, c("front", 27) + 1.5, 0.4, E.outBack); col.set(P.coral); y += (1 - s) * 0.6; }
      else { x = lx(M) + sw; s = lf * app; col.set(P.found); y += (1 - app) * 0.6; }
      Mx.makeScale(Math.max(0.0001, s), Math.max(0.0001, s), Math.max(0.0001, s)); Mx.setPosition(x, y, longZ); longRow.setMatrixAt(i, Mx); longRow.setColorAt(i, col);
    }
    longRow.instanceMatrix.needsUpdate = true; longRow.instanceColor.needsUpdate = true; longRow.visible = lf > 0.01;

    // ---- docked text: the trap's name (top), the fix (bottom), the counter (right)
    const names = ["counting from one", "going past the end", "thinking insert is free"];
    title.set(`<div style="font-size:52px;font-weight:700;color:${P.ink}">${mono(String(ph), P.error, 56)}&nbsp; ${names[ph - 1]}</div>`, 960, 175, win(t, [t1, t2, t3][ph - 1], [t2, t3, 1e9][ph - 1] - 0.25, 0.3), { edge: P.error });
    const fx = ph === 1 ? [fixed1, `last box: index ${mono(String(D.lastIndex), P.foundInk, 56)}`]
      : ph === 2 ? [t >= c("check", 15), `check: ${mono("i < length", P.foundInk, 52)}`]
      : [t >= c("end", 32), `add at the end: ${mono("0", P.foundInk, 56)} move`];
    fix.set(`<div style="font-size:48px;font-weight:650;color:${P.ink}">✓ ${fx[1]}</div>`, 960, 870, fx[0] ? win(t, [c("fix1", 6), c("check", 15), c("end", 32)][ph - 1], [t2, t3, 1e9][ph - 1] - 0.25, 0.3) : 0, { edge: P.found });
    const nm = t >= c("end", 32) ? 0 : Math.round(D.frontInsert["100"] * sh);
    counter.set(`${cap("numbers moved", P.ink3)}${mono(String(nm), t >= c("end", 32) ? P.foundInk : sh > 0 ? P.error : P.ink, 72)}`, 1830, 300, ph === 3 ? win(t, c("front", 27) - 0.3, 1e9, 0.3) : 0, { ax: -100, ay: 0, edge: t >= c("end", 32) ? P.found : P.error });
  }
  return { W, frame: frame_ };
}
