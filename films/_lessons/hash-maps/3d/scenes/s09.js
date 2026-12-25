// s09 "Spot it": the lesson's examples (Two Sum, Valid Anagram, Longest Consecutive Sequence) slide onto the green
// "reach for it" table; recognise.notWhen (keys in order, ranges, keys only a to z) onto the red "not this" table.
// The three trigger questions dock at the top one at a time (recognise.useWhen).
import { THREE, E, ramp, win, lerp, clamp, camRig, studio, eyebrow, tag, hud, pin, pill, text, card, tara as mkTara, arjun as mkArjun } from "./lib.js";
import { cinematic, backdrop } from "./cine.js";
import { shelfField } from "./library.js";

const YES = ["Two Sum", "Valid Anagram", "Longest Consecutive Sequence"];
const NO = ["Keys in order → sorted map", "Ranges 10 to 20 → sorted list", "Keys a to z → array of 26"];
const Q = ["Have I seen this before?", "How many times?", "Where is the partner?"];

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }), { fogNear: 26, fogFar: 120 });
  const P = W.P, cue = info.cues, DUR = info.dur, c = (k, d = 1e9) => cue[k] ?? d;
  const brow = eyebrow(W, info.index, info.title, "Hash maps");
  const field = shelfField(W, { seed: 21, rows: 14, z0: -9, c0: 50 });
  const bd = backdrop(W, { village: false, clouds: 5 });
  // colours go in as THREE.Color: the kit's card() copies a bare string in dark, which gives NaN and a black frame
  const tables = [card(W, {}), card(W, {})];
  const heads = [pill(W, "✓ reach for it", { size: 52, weight: 700, color: P.foundInk, style: `border:3px solid ${P.found}` }), pill(W, "✗ not this", { size: 52, weight: 700, color: P.error, style: `border:3px solid ${P.error}` })];
  const cards = [...YES, ...NO].map(() => card(W, {}));
  const labels = [...YES, ...NO].map((s) => pill(W, s, { size: 44, weight: 650, color: P.ink }));
  const tara = mkTara(W), arjun = mkArjun(W);
  const qEl = tag(W, "", { size: 40 });

  const qT = [c("q1", 2), c("q2", 4), c("q3", 6)];
  const yT = [c("y1", 8), c("y2", 9), c("y3", 10)], nT = [c("n1", 14), c("n2", 16), c("n3", 18)];
  const TX = [-4.4, 4.4];
  const cam = camRig([
    { t: 0, pos: [0, 11.5, 13.0], look: [0, 0.4, 0.4] },
    { t: yT[0] - 0.4, pos: [-3.2, 8.2, 8.6], look: [-3.6, 0.4, 0.2], d: 2.2 },
    { t: nT[0] - 0.6, pos: [3.2, 8.2, 8.6], look: [3.6, 0.4, 0.2], d: 2.74 },
    { t: nT[2] + 1.2, pos: [0, 11.5, 13.0], look: [0, 0.4, 0.4], d: 2.0 },
  ]);

  function frame_(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.45, aperture: 0.0006, bloom: 0.45 });
    bd.set(t, { cloudFade: 0 }); field.set({ dim: 0.35 }); // no clouds: the top-down camera sits above the cloud layer
    [0, 1].forEach((s) => {
      tables[s].set({ x: TX[s], y: 0.5, z: 0.55, w: 7.2, h: 5.0, d: 0.14, rx: -Math.PI / 2, color: new THREE.Color(theme === "dark" ? (s ? "#4E2A27" : "#22432F") : (s ? "#E6C4BE" : "#BFD9C6")), edge: s ? P.error : P.found, fade: ramp(t, 0.1 + s * 0.15, 0.5) });
      pin(W, heads[s], [TX[s], 0.6, -2.95], ramp(t, 0.2 + s * 0.1, 0.4), { refDist: 15 });
    });
    [...YES, ...NO].forEach((_, i) => {
      const s = i < 3 ? 0 : 1, k = i % 3, t0 = 0.35 + (s * 3 + k) * 0.12, a = ramp(t, t0, 0.7, E.outBack), hi = win(t, (s ? nT : yT)[k], (s ? nT : yT)[k] + 1.6, 0.25);
      const x = TX[s], z = -1.0 + k * 1.55, y = lerp(3.2, 0.62, a) + 0.25 * hi;
      cards[i].set({ x: lerp(x + (s ? 6 : -6), x, a), y, z, w: 6.4, h: 1.05, d: 0.08, rx: -Math.PI / 2, rz: (1 - a) * (s ? -0.4 : 0.4), color: new THREE.Color(theme === "dark" ? "#3A3532" : P.raised), edge: s ? P.error : P.found, fade: clamp(a * 3) });
      pin(W, labels[i], [lerp(x + (s ? 6 : -6), x, a), y + 0.08, z], clamp(a * 2), { refDist: 12 + 1.5 * hi });
    });
    tara.set({ x: TX[0] - 3.4, z: -3.9, scale: 1.6, face: 1, fade: 1, refDist: 9, nameOp: 1, hop: 0.06 * Math.max(0, Math.sin((t - yT[0]) * 7)) * win(t, yT[0], yT[2] + 1, 0.2) });
    arjun.set({ x: TX[1] + 3.4, z: -3.9, scale: 1.6, face: -1, fade: 1, refDist: 9, nameOp: 1 });
    const qi = t < qT[1] ? 0 : t < qT[2] ? 1 : 2;
    text(qEl, `<div style="background:${P.raised};border:2px solid ${P.coral};border-radius:18px;padding:12px 34px;font-size:54px;font-weight:650;color:${P.ink}">“${Q[qi]}”</div>`);
    hud(qEl, 960, 120, win(t, qT[0], yT[2] + 1.5, 0.3), { ax: -50, ay: 0, scale: lerp(0.94, 1, ramp(t, qT[qi], 0.4, E.outBack)) });
  }
  return { W, frame: frame_ };
}
