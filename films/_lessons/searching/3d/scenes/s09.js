// s09 "Spot it": the lesson's examples land on the green table ("reach for it"); recognise.notWhen on the red one.
import { THREE, E, ramp, win, lerp, clamp, camRig, studio, eyebrow, tag, hud, pin, pill, text, card, tara as mkTara } from "./lib.js";
import { cinematic, backdrop } from "./cine.js";
import { chip } from "./home.js";

const YES = ["Search in Rotated Sorted Array", "Find Minimum in Rotated Sorted Array", "Search a 2D Matrix"];
const NO = ["unsorted data", "a linked list"];

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }), { fogNear: 28, fogFar: 130 });
  const P = W.P, cue = info.cues, DUR = info.dur, c = (k, d = 1e9) => cue[k] ?? d;
  const brow = eyebrow(W, info.index, info.title, "Searching");
  const bd = backdrop(W, { clouds: 5, z: -9 });
  const TA = new THREE.Color(P.ink === "#F5F5F4" ? "#1E4A2E" : "#B9D3BE"), TB = new THREE.Color(P.ink === "#F5F5F4" ? "#5A2424" : "#E2BBB5");
  const tA = card(W, { color: TA, edge: P.found }), tB = card(W, { color: TB, edge: P.error });
  const hA = pill(W, "✓ reach for it", { size: 50, color: P.foundInk, style: `border:3px solid ${P.found}` }), hB = pill(W, "✗ not this", { size: 50, color: P.error, style: `border:3px solid ${P.error}` });
  const yes = YES.map((s) => pill(W, s, { size: 46, color: P.ink })), no = NO.map((s) => pill(W, s, { size: 46, color: P.ink }));
  const tara = mkTara(W, { lantern: false });
  const q = tag(W, "", { size: 40 });
  const AX = -2.9, BX = 3.3;
  const tW = c("when", 0.3), tS = c("sorted", 2.5), tP = [c("p1", 7), c("p2", 9), c("p3", 11)], tN = [c("not", 15), c("list", 17)], tJ = c("jump", 18.5), tScan = 1e9;
  const cam = camRig([
    { t: 0, pos: [0, 7.5, 11.5], look: [0, 0, 0.6] },
    { t: tP[0] - 0.4, pos: [-0.4, 7.2, 11.6], look: [-0.3, 0, 0.4], d: 1.6 },
    { t: tN[0] - 0.4, pos: [0.2, 7.4, 12.0], look: [0.2, 0, 0.4], d: 1.6 },
    { t: tJ + 1.2, pos: [0.4, 7.5, 11.8], look: [0.4, 0, 0.6], d: 1.8 },
  ]);
  function frame_(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.2, aperture: 0.0006, bloom: 0.4 });
    bd.set(t, { cloudFade: 0.8 });
    const ka = ramp(t, 0.1, 0.7, E.outBack), kb = ramp(t, tN[0] - 0.6, 0.7, E.outBack);
    tA.set({ x: AX, y: 0.08, z: 0.4, w: 5.6, h: 4.0, d: 0.12, rx: -Math.PI / 2, fade: ka, color: TA, edge: P.found });
    tB.set({ x: BX, y: 0.08, z: 0.4, w: 3.8, h: 4.0, d: 0.12, rx: -Math.PI / 2, fade: kb, color: TB, edge: P.error });
    pin(W, hA, [AX, 0.2, -1.9], ka, { refDist: 10 });
    pin(W, hB, [BX, 0.2, -1.9], kb, { refDist: 10 });
    YES.forEach((_, i) => { const k = ramp(t, tP[i] - 0.2, 0.6, E.outBack); pin(W, yes[i], [AX, 0.2 + (1 - k) * 2, -0.8 + i * 1.15], clamp(k * 2), { refDist: 10, scale: lerp(0.8, 1, k) }); });
    NO.forEach((_, i) => { const k = ramp(t, tN[i] - 0.2, 0.6, E.outBack); pin(W, no[i], [BX, 0.2 + (1 - k) * 2, -0.8 + i * 1.15], clamp(k * 2), { refDist: 10, scale: lerp(0.8, 1, k) }); });
    tara.set({ x: 0.2, z: 3.2, face: 1, fade: 1, refDist: 9, nameOp: win(t, 0.2, tP[0], 0.3) });
    const Q = t < tS ? `when should you reach for it?` : t < tN[0] ? `sorted, or rotated from sorted → <span style="color:${P.foundInk}">O(log n)</span>` : t < tScan ? `<span style="color:${P.error}">no order, or no way to jump to the middle</span>` : `only searching once? <span style="color:${P.foundInk}">just scan</span>`;
    text(q, chip(P, Q, { size: 50 }));
    hud(q, 960, 120, win(t, tW, 1e9, 0.3), { ax: -50, ay: 0 });
  }
  return { W, frame: frame_ };
}
