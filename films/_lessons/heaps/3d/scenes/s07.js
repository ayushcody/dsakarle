// s07 "One path, not forty" (slow vs smart): left, the forty cards of the waiting room (data.js room) in four rows;
// re-sorting sweeps every card, 'cards touched' counts to 40. Right, the same forty as a heap (data.js race.heap):
// six levels of tokens; a new card 1 joins at index 40 and climbs one coral path (race.path: 40 19 9 4 1 0), 'swaps'
// counts to 5. Then: a million cards = 20 levels; double = one more level (cost.double_levels: 80 cards, 7 levels).
// Cost card: push and pop O(log n), peek O(1) = read heap[0].
import * as THREE from "three";
import { E, ramp, win, lerp, clamp, camRig, pin, pill, tile, bar, tara as mkTara, arjun as mkArjun } from "./lib.js";
import { setup, room, pcard, counters, docked, cardHtml, cap, dark } from "./clinic.js";
import D from "./data.js";

const R = D.room, HP = D.race.heap, PATH = D.race.path, C = D.cost;
const N = HP.length + 1; // 41 with the newcomer
const CX = 3.9, TOP = 5.55, DY = 0.8, WID = 6.6;
const lv = (i) => Math.floor(Math.log2(i + 1));
const TPOS = (i) => { const k = lv(i), j = i - (2 ** k - 1); return [CX + WID * ((j + 0.5) / 2 ** k - 0.5), TOP - k * DY, 0]; };
const LX = (i) => -7.4 + (i % 10) * 0.62, LY = (i) => 4.7 - Math.floor(i / 10) * 1.05;

export default function create(ctx) {
  const { W, P, DUR, c, brow, bd } = setup(ctx, { seed: 33 });
  const rm = room(W);
  const left = R.map(() => pcard(W, { w: 0.5, h: 0.66, d: 0.06, size: 44 }));
  const tokMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(dark(W) ? "#B9AE9E" : "#E8DECB"), roughness: 0.7 });
  const toks = [...Array(N)].map(() => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.17, 18, 12), tokMat.clone()); m.castShadow = true; W.scene.add(m); return m; });
  const lg = new THREE.BufferGeometry(); const pts = [];
  for (let i = 1; i < N; i++) { const a = TPOS((i - 1) >> 1), b = TPOS(i); pts.push(...a, ...b); }
  lg.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
  const lmat = new THREE.LineBasicMaterial({ color: new THREE.Color(dark(W) ? "#D9CBB3" : "#5E5146"), transparent: true });
  W.scene.add(new THREE.LineSegments(lg, lmat));
  const panelL = bar(W, { w: 7.2, d: 0.1 }), panelR = bar(W, { w: 7.6, d: 0.1 });
  const newc = pcard(W, { w: 0.6, h: 0.6, d: 0.1, size: 52 });
  const pLev = pill(W, "6 levels", { size: 50, color: P.ink });
  const cntL = counters(W), cntR = counters(W), big = docked(W), cost = docked(W);
  const T = mkTara(W, { lantern: false }), A = mkArjun(W, { lantern: false });

  const climb0 = c("five", 8) - 0.6, step = 0.55;
  const cam = camRig([
    { t: 0, pos: [-0.4, 3.4, 15.4], look: [-0.3, 3.2, 0] },
    { t: 0.1, pos: [-0.3, 3.4, 15.8], look: [-0.3, 3.2, 0], d: 4 },
    { t: c("never", 6) - 0.3, pos: [-0.3, 3.5, 16.0], look: [-0.3, 3.2, 0], d: 1.6 },
    { t: c("logn", 22) - 0.4, pos: [-0.3, 3.0, 16.8], look: [-0.3, 2.8, 0], d: 2.0 },
  ]);

  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.6, aperture: 0.0003, bloom: 0.45 }); bd.set(t, { cloudFade: 0.6 });
    rm.set({ z: -3, glow: 0.5 });
    panelL.set({ x: -4.6, y: 0.85, z: -0.45, h: 5.1, color: dark(W) ? "#5A4A3C" : "#C9B28E" });
    panelR.set({ x: CX, y: 0.85, z: -0.45, h: 5.1, color: dark(W) ? "#3E5A62" : "#3F5C66" });
    // left: re-sorting sweeps every card, twice; the counter counts every touch
    const sweeps = [c("every", 2), c("forty", 4)];
    let touched = 0;
    R.forEach((v, i) => {
      const k = Math.max(...sweeps.map((t0) => Math.sin(Math.PI * clamp((t - t0 - i * 0.035) / 0.4))));
      if (t >= sweeps[0] + i * 0.035) touched = i + 1;
      left[i].set({ x: LX(i), y: LY(i) - 0.33, z: 0, fade: clamp(ramp(t, 0.05 + i * 0.008, 0.4)), tint: k > 0.05 ? P.error : null, tintK: 0.55 * k, text: v, refDist: 14, lift: 0.15 * k });
    });
    cntL([["re-sort: cards touched", touched, touched >= 40 ? P.error : P.ink]], ramp(t, sweeps[0], 0.4), { x: 160, y: 820, ax: 0, vsize: 64, minW: 420 });
    // right: the heap's tokens, level by level; the newcomer climbs one path
    const pathIdx = (i) => PATH.indexOf(i);
    const sw = clamp(Math.floor((t - climb0) / step));
    for (let i = 0; i < N; i++) {
      const p = TPOS(i), k = clamp(ramp(t, 0.1 + lv(i) * 0.12, 0.5, E.outBack));
      const m = toks[i]; m.position.set(...p); m.scale.setScalar(Math.max(0.001, k)); m.visible = i < N - 1 || t >= climb0 - 0.5;
      const on = pathIdx(i) >= 0 && t >= climb0 && pathIdx(i) <= Math.floor((t - climb0) / step);
      m.material.color.set(on ? P.coral : dark(W) ? "#B9AE9E" : "#E8DECB"); m.material.emissive = new THREE.Color(on ? P.coral : "#000000"); m.material.emissiveIntensity = on ? 0.4 : 0;
    }
    lmat.opacity = ramp(t, 0.4, 0.6);
    const s = Math.min(PATH.length - 1, Math.max(0, Math.floor((t - climb0) / step))), sk = E.inOut(clamp((t - climb0 - s * step) / step));
    const a = TPOS(PATH[s]), b = TPOS(PATH[Math.min(PATH.length - 1, s + 1)]);
    newc.set({ x: lerp(a[0], b[0], sk), y: lerp(a[1], b[1], sk) - 0.3, z: 0.45, fade: win(t, climb0 - 0.4, c("million", 11) - 0.2, 0.3), tint: P.amber, tintK: 0.6, text: 1, refDist: 14 });
    const swaps = t < climb0 ? 0 : Math.min(D.race.swaps, Math.floor((t - climb0) / step));
    cntR([["heap: swaps", swaps, swaps >= D.race.swaps ? P.foundInk : P.ink]], ramp(t, climb0 - 0.4, 0.4), { x: 1780, y: 820, vsize: 64, minW: 300 });
    pin(W, pLev, [CX + WID / 2 + 0.2, TOP - 2.5 * DY, 0.3], win(t, c("six", 7), c("million", 11) - 0.2, 0.3), { refDist: 14, ax: 0 });
    // a million, and doubling
    const mil = t >= c("million", 11) && t < c("double", 16) - 0.2, dbl = t >= c("double", 16) && t < c("logn", 22) - 0.3;
    if (mil) big(cardHtml(P, `${cap(P, "a million cards")}<div style="font-family:'JetBrains Mono',monospace;font-size:80px;font-weight:700;color:${P.foundInk}">${C.million_levels} levels</div>`, { edge: P.found }), 960, 96, ramp(t, c("twenty", 12) - 0.3, 0.4));
    else if (dbl) big(cardHtml(P, `${cap(P, `${C.n} → ${C.n * 2} cards`)}<div style="font-family:'JetBrains Mono',monospace;font-size:80px;font-weight:700;color:${P.ink}">${C.levels} → ${C.double_levels} levels</div>`, { edge: P.coral }), 960, 96, ramp(t, c("onelevel", 17) - 0.3, 0.4));
    else big("", 960, 96, 0);
    cost(cardHtml(P, `<div style="font-family:'JetBrains Mono',monospace;font-size:60px;font-weight:700;color:${P.ink}">push, pop: <span style="color:${P.coralInk}">O(log n)</span></div><div style="font-family:'JetBrains Mono',monospace;font-size:60px;font-weight:700;color:${P.ink};opacity:${ramp(t, c("peek", 25), 0.4).toFixed(2)}">peek: <span style="color:${P.foundInk}">O(1)</span> = heap[0]</div>`, { edge: P.coral, bw: 3 }), 960, 96, win(t, c("logn", 22), DUR + 1, 0.4));
    T.set({ x: -1.2, z: 2.2, face: -1, scale: 1.4, fade: 1, refDist: 12 });
    A.set({ x: 0.0, z: 2.2, face: 1, scale: 1.4, fade: 1, refDist: 12 });
  }
  return { W, frame };
}
