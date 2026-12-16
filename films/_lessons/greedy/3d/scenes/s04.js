// s04 "Why it can't lose": the exchange argument (lesson hook.aha, template.notes[2]) on a small day, 1 to 8 (code:
// exchange). Arjun's best plan 2–4, 4–6, 6–8 drops into the lane in indigo, on its words. Swap his first meeting for the one
// that ends earliest: 2–4 lifts out, 1–3 drops in (green). 1–3 ends at 3, no later than 4 (amber marks), so 4–6 and
// 6–8 still fit: still 3 meetings. "Swap in the greedy pick: never worse."
import { E, ramp, win, lerp, clamp, camRig, studio, eyebrow, pill, pin, tara as mkTara, arjun as mkArjun, THREE } from "./lib.js";
import { cinematic } from "./cine.js";
import { fort, lane, stone, dust, dropY, card2, mono, cap, moodOf } from "./world.js";
import D from "./data.js";

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }), { fogNear: 40, fogFar: 160 });
  const P = W.P, cue = info.cues, DUR = info.dur, c = (k, d) => cue[k] ?? d;
  const brow = eyebrow(W, info.index, info.title, "Greedy");
  const ft = fort(W, { z: -11 });
  const X = D.exchange, L = lane(W, { h0: 1, h1: 8, HW: 1.45, z: 0 });
  const R = X.reqs, isA = (iv) => X.arjun.some((a) => a[0] === iv[0] && a[1] === iv[1]), g = X.greedy_first;
  const st = R.map(() => stone(W)), dd = R.map(() => dust(W));
  const tara = mkTara(W, { lantern: false }), arjun = mkArjun(W, { lantern: false });
  const top = card2(W), counter = card2(W), cmp = pill(W, "", { font: "mono", size: 52, weight: 700, color: P.amberInk });
  const markM = new THREE.MeshStandardMaterial({ color: new THREE.Color(P.amber), emissive: new THREE.Color(P.amber), emissiveIntensity: 0.6, transparent: true });
  const marks = [0, 1].map(() => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.5, 0.1), markM); W.scene.add(m); return m; });
  const tTara = c("tara", 1), tEx = c("ex", 6), tA = [c("a0", 9), c("a1", 10.5), c("a2", 12)], tSwap = c("swap", 14), tG = c("g", 16.5);
  const tEnds = c("ends", 19), tFit = c("fit", 22), tThree = c("three", 24), tSafe = c("safe", 27);
  const rowOf = (iv) => R.findIndex((r) => r[0] === iv[0] && r[1] === iv[1]);
  const rowY = (r) => L.top + 1.1 + r * 0.75;
  const cam = camRig([
    { t: 0, pos: [-0.8, 3.6, 15.2], look: [-0.6, 2.1, 0.2] },
    { t: tEx - 0.5, pos: [0, 3.8, 15.8], look: [0, 2.3, 0], d: 2.0 },
    { t: tEnds - 0.4, pos: [-1.2, 3.0, 11.6], look: [-1.0, 1.4, 0], d: 1.8 },
    { t: tSafe - 0.3, pos: [0, 3.8, 15.6], look: [0, 2.2, 0], d: 2.2 },
  ]);

  function frame_(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const lamp = moodOf(W, 0.24);
    ft.set(t, { lamp });
    L.set(t, { open: null, refDist: 12 });
    const out = ramp(t, tSwap + 0.3, 0.9, E.inOut);
    R.forEach((iv, i) => {
      const r = rowOf(iv), show = ramp(t, 0.1 + 0.12 * i, 0.5, E.outBack);
      let y = rowY(r) + (1 - show) * 1.4, z = -0.15, role = "wait", fade = show > 0.01 ? 1 : 0, pop = 1;
      if (isA(iv)) {
        const k = X.arjun.findIndex((a) => a[0] === iv[0]);
        if (t >= tA[k]) { role = "arjun"; y = dropY(t, tA[k], rowY(r), L.top); z = 0; }
        if (k === 0 && t >= tSwap + 0.3) { role = out > 0.98 ? "gone" : "arjun"; y = lerp(L.top, rowY(3) + 0.6, out); z = lerp(0, -1.0, out); }
        if (k > 0 && t >= tFit && t < tThree + 1) pop = 1 + 0.06 * Math.abs(Math.sin((t - tFit) * 5));
      } else if (iv[0] === g[0] && iv[1] === g[1]) {
        if (t >= tSwap) role = "cmp";
        if (t >= tG) { role = "keep"; y = dropY(t, tG, rowY(r), L.top); z = 0; }
      }
      st[i].set({ L, s: iv[0], e: iv[1], y, z, role, fade, refDist: 12, pop, labelOp: role === "gone" ? 0.3 : 1 });
      dd[i].set({ x: (L.X(iv[0]) + L.X(iv[1])) / 2, y: L.top, k: iv[0] === g[0] ? (t - tG - 0.45) / 0.8 : 0, r: 1.8, sx: 1.3 });
    });
    // "ends at 3, no later than 4": two amber marks and the comparison
    const mk = win(t, tEnds, tSafe, 0.3);
    [g[1], X.arjun[0][1]].forEach((h, i) => { marks[i].visible = mk > 0.01; marks[i].position.set(L.X(h), L.top + 0.75, 0.75); markM.opacity = mk; });
    pin(W, cmp, [(L.X(g[1]) + L.X(X.arjun[0][1])) / 2, L.top + 1.9, 0.75], mk, { refDist: 12 });
    cmp.innerHTML = `${g[1]} ≤ ${X.arjun[0][1]}`;
    tara.set({ x: -5.7, z: 1.6, scale: 1.6, fade: 1, glow: 0.2, refDist: 9, nameOp: win(t, 0.2, tEx, 0.3), hop: 0.06 * Math.abs(Math.sin(t * 7)) * win(t, tTara, tTara + 2, 0.2) });
    arjun.set({ x: 5.7, z: 1.6, face: -1, scale: 1.65, fade: 1, glow: 0.2, refDist: 9, nameOp: win(t, tA[0] - 1.2, tSwap + 1, 0.3), hop: 0.05 * Math.abs(Math.sin(t * 6)) * win(t, tA[0] - 1, tA[2] + 0.5, 0.2) });
    if (t < tSafe - 0.2) top.set(`<div style="font-size:52px;font-weight:650">${mono("exchange argument", P.coralInk, 54)}: swap in the greedy pick</div>`, 960, 160, win(t, tEx, tSafe - 0.3, 0.3), { edge: P.coral });
    else top.set(`<div style="font-size:54px;font-weight:700;color:${P.foundInk}">swap in the greedy pick: never worse</div>`, 960, 160, ramp(t, tSafe, 0.4), { edge: P.found });
    const n = t >= tSwap + 0.3 && t < tG + 0.45 ? 2 : X.arjun.filter((_, k) => t >= tA[k] + 0.45).length;
    counter.set(`${cap("meetings", P.ink3)}${mono(String(n), t >= tThree ? P.foundInk : P.ink, 110)}`, 1700, 360, win(t, tA[0] + 0.4, 1e9, 0.3), { edge: t >= tThree ? P.found : P.rule, pad: "14px 40px" });
  }
  return { W, frame: frame_ };
}
