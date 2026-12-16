// s07 "A million papers" (SIGNATURE): golden dusk in the school courtyard. Left, the card method: exam papers rain
// into a glass column forever, the pile barely grows, and the moves counter races to 249,999,750,000 with the clock
// past 4 minutes (code/examples.json big.slow, slowS). Right, split and merge: the same papers land in 20 neat levels,
// one per halving, then stop: 19,931,569 steps, 0.02 s (big.fast, big.levels, fastS). Then "n²" and "n log n".
import { THREE, E, ramp, win, lerp, clamp, rng, camRig, studio, eyebrow, tag, hud, pin, text, pill, bar, frame as winFrame, tara as mkTara, arjun as mkArjun } from "./lib.js";
import { cinematic, backdrop, sunDisc } from "./cine.js";
import { paper, docked, cardHtml, cap, dark } from "./desk.js";
import D from "./data.js";

const LX = -4.2, RX = 4.2, LV = D.big.levels, LH = 0.17; // column x, levels, level height
const fmt = (n) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");

/** papers raining in a column: n thin sheets falling and tumbling; pure in t. When the speed changes over time pass
 *  travel (how far the rain has fallen: the integral of its speed), not just speed: t × speed surges while the speed
 *  ramps (at "billion" the papers fell up to 185 px a frame and strobed) */
function paperRain(W, n, o = {}) {
  const g = new THREE.BoxGeometry(0.62, 0.015, 0.44);
  const mat = new THREE.MeshStandardMaterial({ color: new THREE.Color(paper(W)).multiplyScalar(dark(W) ? 1.1 : 0.85), roughness: 0.8, transparent: true });
  const im = new THREE.InstancedMesh(g, mat, n); im.frustumCulled = false; im.castShadow = true; W.scene.add(im);
  const r = rng(o.seed ?? 5), Dd = [...Array(n)].map(() => ({ x: r() - 0.5, z: r() - 0.5, ph: r(), v: 0.7 + 0.5 * r(), rx: r() * 6, ry: r() * 6 }));
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), Eu = new THREE.Euler(), S = new THREE.Vector3(), Pp = new THREE.Vector3();
  return {
    set(t, s = {}) {
      const fade = s.fade ?? 1, top = s.top ?? 9, floor = s.floor ?? 0.3, span = top - floor, sp = s.speed ?? 2.2;
      im.visible = fade > 0.01; mat.opacity = fade;
      Dd.forEach((d, i) => {
        const y = top - ((((s.travel ?? t * sp) * d.v) + d.ph * span) % span);
        const on = i / n < (s.density ?? 1);
        Eu.set(d.rx + t * 1.7 * d.v, d.ry + t * 0.9, Math.sin(t * 2 + d.ph * 6) * 0.6); Q.setFromEuler(Eu);
        S.setScalar(on ? 1 : 0.0001); Pp.set((s.x ?? 0) + d.x * (s.w ?? 1.6) + Math.sin(t * 1.3 + d.ph * 9) * 0.15, y, (s.z ?? 0) + d.z * 1.0);
        M.compose(Pp, Q, S); im.setMatrixAt(i, M);
      });
      im.instanceMatrix.needsUpdate = true;
    },
  };
}

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }));
  const P = W.P, cue = info.cues, DUR = info.dur, c = (k, d = 1e9) => cue[k] ?? d;
  const brow = eyebrow(W, info.index, info.title, "Sorting");
  const bd = backdrop(W, { seed: 19 });
  const sun = sunDisc(W);
  const rainL = paperRain(W, 260, { seed: 3 });
  const glass = winFrame(W, { color: theme === "dark" ? "#8A8178" : "#6B6560" });
  const pileL = bar(W, { w: 2.0, d: 1.3 });
  const levels = [...Array(LV)].map(() => bar(W, { w: 2.6, d: 1.4 }));
  const flyR = paperRain(W, 40, { seed: 9 });
  const lvlL = tag(W, "", { font: "mono", size: 44, weight: 700, color: P.foundInk });
  const T = mkTara(W, { lantern: false }), A = mkArjun(W, { lantern: false });
  const tagL = pill(W, "one at a time", { size: 50, color: P.ink }), tagR = pill(W, "split and merge", { size: 50, color: P.foundInk });
  const pillBg = `background:${theme === "dark" ? "rgba(18,17,16,.85)" : "rgba(255,255,255,.92)"};padding:4px 30px;border-radius:18px;box-shadow:0 8px 30px rgba(0,0,0,.18)`;
  const bigL = tag(W, `<span style="font-family:'JetBrains Mono',monospace;font-size:96px;font-weight:700;color:${P.error};${pillBg}">n²</span>`, { size: 96 });
  const bigR = tag(W, `<span style="font-family:'JetBrains Mono',monospace;font-size:96px;font-weight:700;color:${P.foundInk};${pillBg}">n log n</span>`, { size: 96 });
  const cl = docked(W), cr = docked(W), head = docked(W);

  const tA = c("left", 3), tMil = c("billion", 14), tClock = c("clock", 20), tR = c("right", 28), tLv = c("levels", 31), tM = c("million2", 36), tArj = c("blink", 46), tGap = c("gap", 50);
  // the left rain speeds up from 1.6 to 3.2 at "billion": how far it has fallen by t (the integral of that speed)
  const rainSp = (t) => lerp(1.6, 3.2, ramp(t, tMil, 3));
  const fallen = (t) => {
    const a = clamp(t - tMil, 0, 3), n = 48;
    let s = 1.6 * Math.min(t, tMil) + 3.2 * Math.max(0, t - tMil - 3);
    for (let i = 0; i < n; i++) s += (rainSp(tMil + ((i + 0.5) * a) / n) * a) / n;
    return s;
  };
  const cam = camRig([
    { t: 0, pos: [0, 5.6, 17.5], look: [0, 3.0, 0] },
    { t: 0.1, pos: [0, 5.4, 16.6], look: [0, 3.0, 0], d: tA },
    { t: tA - 0.2, pos: [LX + 1.4, 4.2, 10.6], look: [LX + 0.6, 3.2, 0], d: 2.4 },
    { t: tR - 0.4, pos: [RX - 1.2, 3.6, 10.2], look: [RX - 0.4, 2.2, 0], d: 3.22 },
    { t: tArj - 0.6, pos: [0, 4.6, 15.8], look: [0, 2.6, 0], d: 2.2 },
  ]);

  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const dusk = ramp(t, 0, 8, E.inOutSine);
    W.mood({ sun: lerp(0.55, 0.85, dusk), aperture: 0.0005, bloom: 0.5 });
    sun.set({ k: 0.9, x: -26, y: lerp(9, 6, dusk), z: -72 }); bd.set(t, { glow: 0.2 * dusk, cloudFade: 0.7 });
    // LEFT: the card method. Papers keep raining; the pile barely grows.
    const lon = ramp(t, 0.1, 0.8);
    glass.set({ x0: LX - 1.3, x1: LX + 1.3, y: 0, z: 0, h: 7.4, d: 1.6, fade: lon, glass: 0.05 });
    rainL.set(t, { x: LX, z: 0, top: 7.2, floor: 0.4, w: 1.9, travel: fallen(t), fade: lon, density: lerp(0.35, 1, ramp(t, tA, 4)) });
    pileL.set({ x: LX, z: 0, h: 0.12 + 0.12 * ramp(t, tA, DUR), fade: lon, color: paper(W) });
    pin(W, tagL, [LX, 8.0, 0], lon * (1 - ramp(t, tGap, 0.4)), { refDist: 14 });
    const kMoves = ramp(t, tA + 0.6, Math.max(1, tClock - tA + 1.5), E.in);
    const moves = D.big.slow * kMoves, secs = D.big.slowS * ramp(t, tClock - 0.4, 2.4, E.in);
    const over = t >= tClock + 2;
    cl(cardHtml(P, `${cap(P, "moves")}<div style="font-family:'JetBrains Mono',monospace;font-size:64px;font-weight:700;color:${P.error}">${fmt(moves)}</div>
      <div style="font-size:30px;font-weight:600;letter-spacing:0.08em;text-transform:uppercase;color:${P.ink3};margin-top:8px">at a billion a second</div>
      <div style="font-family:'JetBrains Mono',monospace;font-size:64px;font-weight:700;color:${P.error};opacity:${ramp(t, tClock - 0.4, 0.3).toFixed(2)}">${over ? "over 4 min" : Math.floor(secs / 60) + " min " + String(Math.floor(secs % 60)).padStart(2, "0") + " s"}</div>`, { edge: P.error, align: "left" }), 70, 150, win(t, tA + 0.2, tGap - 0.3, 0.4), { ax: 0 });
    // RIGHT: split and merge. The same papers land as 20 neat levels, one per halving, and stop.
    const ron = ramp(t, 0.3, 0.8);
    let landed = 0;
    levels.forEach((L, i) => {
      const t0 = tLv + i * 0.16, k = ramp(t, t0, 0.35, E.outBack);
      if (t >= t0 + 0.2) landed = i + 1;
      L.set({ x: RX, y: i * LH + (1 - clamp(k)) * 2.2, z: 0, h: LH * 0.86, fade: clamp(k * 3) * ron, color: i === LV - 1 && t > t0 + 0.6 ? P.found : (i % 2 ? paper(W) : (dark(W) ? "#2F6B5F" : "#7FB39C")), edge: P.edge });
    });
    flyR.set(t, { x: RX, z: 0, top: 7.2, floor: LV * LH + 0.2, w: 1.6, speed: 3, fade: win(t, tLv - 0.6, tLv + LV * 0.16, 0.3), density: 0.8 });
    pin(W, lvlL, [RX + 2.0, Math.max(1, landed) * LH, 0.4], landed > 0 ? ron * (1 - ramp(t, tGap, 0.4)) : 0, { refDist: 14 });
    text(lvlL, `<span style="background:${P.raised};border:2px solid ${P.found};border-radius:12px;padding:4px 16px">${landed} level${landed === 1 ? "" : "s"}</span>`);
    pin(W, tagR, [RX, 8.0, 0], ron * (1 - ramp(t, tGap, 0.4)), { refDist: 14 });
    const fast = t >= tM;
    cr(cardHtml(P, `${cap(P, "steps")}<div style="font-family:'JetBrains Mono',monospace;font-size:64px;font-weight:700;color:${P.foundInk}">${fast ? fmt(D.big.fast) : "…"}</div>
      <div style="font-size:30px;font-weight:600;letter-spacing:0.08em;text-transform:uppercase;color:${P.ink3};margin-top:8px">at a billion a second</div>
      <div style="font-family:'JetBrains Mono',monospace;font-size:64px;font-weight:700;color:${P.foundInk};opacity:${ramp(t, c("fiftieth", tM + 2), 0.3).toFixed(2)}">${D.big.fastS.toFixed(2)} s</div>`, { edge: P.found, align: "left" }), 1850, 150, win(t, tR, tGap - 0.3, 0.4), { ax: -100 });
    // the two of them watch; Arjun reacts
    T.set({ x: -0.7, z: -1.6, face: 1, scale: 1.6, fade: 1, refDist: 12 });
    A.set({ x: 0.7, z: -1.6, face: -1, scale: 1.6, fade: 1, refDist: 12, hop: 0.14 * Math.max(0, Math.sin((t - tArj) * 7)) * win(t, tArj, tArj + 1.3, 0.2) });
    // the gap: n² against n log n
    const gk = ramp(t, tGap, 0.6, E.outBack);
    pin(W, bigL, [LX, 4.6, 0.8], clamp(gk), { refDist: 14, scale: lerp(0.8, 1, clamp(gk)) });
    pin(W, bigR, [RX, 4.6, 0.8], clamp(ramp(t, tGap + 0.5, 0.6, E.outBack)), { refDist: 14 });
    head(cardHtml(P, `<div style="font-size:52px;font-weight:650;color:${P.ink}">Same papers. <span style="color:${P.foundInk}">Split the job.</span></div>`, { edge: P.found }), 960, 150, ramp(t, c("matters", tGap + 3), 0.4));
  }
  return { W, frame };
}
