// s07 "The other track": the Stage's anagram track in one shot (data/anagram/trace.json via code/examples.json).
// The letters of "anagram" drop one by one into count boxes (a 3, n 1, g 1, r 1, m 1); then "nagaram" spends them,
// each letter taking one count away, until every box reads 0 (found green) and the answer is true.
import { E, ramp, win, lerp, clamp, bump, camRig, studio, eyebrow, tag, hud, pin, text, THREE } from "./lib.js";
import { cinematic, backdrop } from "./cine.js";
import { letterRow, letterTile, bunting, hudHtml, TC, isDark , ground } from "./tiles.js";
import D from "./data.js";

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }));
  ground(W);
  const P = W.P, cue = info.cues, DUR = info.dur;
  const c = (k, d = 1e9) => cue[k] ?? d;
  const brow = eyebrow(W, info.index, info.title, "Strings");
  const bd = backdrop(W, { cx: 0, z: -10, seed: 41 });
  const flags = bunting(W, [-11, 6.6, -3.2], [11, 6.6, -3.2], { n: 18, sag: 0.9 });
  const S = [...D.anaS], Tw = [...D.anaT], keys = Object.keys(D.counts);
  const rowS = letterRow(W, S, { cx: 0, z: -0.6, gap: 1.3 });
  const rowT = letterRow(W, Tw, { cx: 0, z: -0.6, gap: 1.3 });
  const BX = (k) => (k - (keys.length - 1) / 2) * 2.3;
  const C = TC(W);
  const boxMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(C.woodTop), roughness: 0.8, transparent: true });
  const boxes = keys.map(() => { const m = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.9, 1.2), boxMat); m.castShadow = true; m.receiveShadow = true; W.scene.add(m); return m; });
  const boxL = keys.map((k) => tag(W, k, { font: "mono", size: 76, weight: 700, color: isDark(W) ? "#F3E7CE" : "#FFF8EA" }));
  const boxN = keys.map(() => tag(W, "", { font: "mono", size: 88, weight: 700, color: P.ink }));
  const flyer = letterTile(W, "a", { w: 0.8, h: 0.9, d: 0.25, size: 80 });
  const q = tag(W, "", { size: 40 });
  // when each letter of s lands (count up) and each letter of t is spent (count down)
  const stU = clamp((c("spend", 12) - c("count", 5) - 1.4) / 7, 0.25, 0.5), stD = clamp((c("zero", 18) - c("spend", 12) - 1.0) / 7, 0.22, 0.45);
  const tUp = (i) => c("count", 5) + 0.6 + i * stU, tDn = (i) => c("spend", 12) + 0.7 + i * stD;

  const cam = camRig([
    { t: 0, pos: [0, 6.6, 15.5], look: [0, 1.2, 0.8] },
    { t: 0.2, pos: [0, 7.6, 14.6], look: [0, 1.0, 1.0], d: 4 },
    { t: c("zero", 18) - 0.4, pos: [0, 7.0, 13.8], look: [0, 0.9, 1.4], d: 2.2 },
  ]);

  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t); brow(t, DUR);
    W.mood({ sun: 0.18, aperture: 0.0004, bloom: 0.45 });
    bd.set(t, { cloudFade: 0.8 }); flags.set(t);
    const swap = ramp(t, c("spend", 12), 0.7, E.inOut);
    rowS.set(t, { fade: 1 - swap, dy: -0.8 * swap, idxOp: 0, ring: P.teal, ringK: S.map((_, i) => 0.7 * bump(t, tUp(i) - 0.35, 0.5)), lift: S.map((_, i) => 0.25 * bump(t, tUp(i) - 0.4, 0.4)) });
    rowT.set(t, { fade: swap, idxOp: 0, ring: P.indigo, ringK: Tw.map((_, i) => 0.7 * bump(t, tDn(i) - 0.35, 0.5)), lift: Tw.map((_, i) => 0.25 * bump(t, tDn(i) - 0.4, 0.4)), ghost: Tw.map((_, i) => 0.5 * ramp(t, tDn(i), 0.3)) });
    const done = ramp(t, c("zero", 18), 0.5);
    keys.forEach((k, j) => {
      let n = 0;
      S.forEach((ch, i) => { if (ch === k && t >= tUp(i)) n++; });
      Tw.forEach((ch, i) => { if (ch === k && t >= tDn(i)) n--; });
      const pop = Math.max(...S.map((ch, i) => (ch === k ? bump(t, tUp(i), 0.35) : 0)), ...Tw.map((ch, i) => (ch === k ? bump(t, tDn(i), 0.35) : 0)));
      const kin = ramp(t, c("count", 5) - 0.2 + j * 0.08, 0.5, E.outBack);
      boxes[j].position.set(BX(j), 0.45, 2.6); boxes[j].scale.set(1, kin, 1); boxes[j].visible = kin > 0.01; boxMat.opacity = 1;
      pin(W, boxL[j], [BX(j), 0.45, 3.22], kin, { refDist: 14 });
      text(boxN[j], `<span style="background:${P.raised};border:3px solid ${done > 0.5 ? P.found : pop > 0.1 ? P.coral : P.rule};border-radius:14px;padding:0 20px;color:${done > 0.5 ? P.foundInk : P.ink}">${n}</span>`);
      pin(W, boxN[j], [BX(j), 1.55, 2.6], kin * ramp(t, c("count", 5) + 0.3, 0.3), { refDist: 14, scale: 1 + 0.18 * pop });
    });
    // one flying letter shows each drop / spend
    let fk = -1, from = 0, to = 0, ch = "a", y0 = 1.3;
    S.forEach((s, i) => { const u = (t - (tUp(i) - 0.4)) / 0.4; if (u >= 0 && u < 1) { fk = u; from = rowS.X(i); to = BX(keys.indexOf(s)); ch = s; } });
    Tw.forEach((s, i) => { const u = (t - (tDn(i) - 0.4)) / 0.4; if (u >= 0 && u < 1) { fk = u; from = rowT.X(i); to = BX(keys.indexOf(s)); ch = s; } });
    flyer.set({ x: lerp(from, to, E.inOut(Math.max(0, fk))), y: lerp(y0, 1.0, Math.max(0, fk)) + Math.sin(Math.PI * Math.max(0, fk)) * 1.2, z: lerp(-0.6, 2.6, Math.max(0, fk)), fade: fk >= 0 ? 1 : 0, text: ch, refDist: 14 });
    text(q, hudHtml(W, done > 0.5 ? "anagram?" : "same letters?", done > 0.5 ? `<span style="font-family:'JetBrains Mono',monospace;font-size:80px;font-weight:700;color:${P.foundInk}">true</span>` : `<span style="font-family:'JetBrains Mono',monospace">${D.anaS} · ${D.anaT}</span>`, { size: 64, edge: done > 0.5 ? P.found : P.rule }));
    hud(q, 960, 120, win(t, c("same", 2), 1e9, 0.4), { ax: -50, ay: 0 });
  }
  return { W, frame };
}
