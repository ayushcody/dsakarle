// s02 "What you need first" (beat 2; prereqs: arrays, plus stacks as the opposite order).
// Lockers 0-5 (the arrays film): jump straight to box 4; take the front item and the other five shift left (red).
// The "array" tool card drops by Tara's satchel. Canteen plates (the stacks film): five plates pile up, the newest lifts
// off the top ("last in, first out"); the "stack" card drops. The pile then lays itself out as a line and the OLDEST
// leaves first: the "queue: first in, first out" card.
import { E, ramp, win, lerp, clamp, camRig, studio, eyebrow, tag, hud, pin, text, card, bar, tile, tara, THREE, line } from "./lib.js";
import { cinematic, backdrop } from "./cine.js";
import { fair, cardCss, cap, mono, col } from "./fair.js";

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }));
  const P = W.P, cue = info.cues, DUR = info.dur;
  const c = (k, d = 1e9) => cue[k] ?? d;
  const brow = eyebrow(W, info.index, info.title, "Queues");
  const bd = backdrop(W, { z: -12 });
  const fr = fair(W, { stalls: [[-12, -7], [12, -8]] });
  const LX = (i) => -7.6 + i * 1.05, NL = 6;
  const lockers = [...Array(NL)].map(() => tile(W, null, { w: 0.95, h: 1.7, d: 0.6 }));
  const items = [...Array(NL)].map(() => card(W, {}));
  const itemL = [...Array(NL)].map((_, i) => tag(W, String(i + 1), { font: "mono", size: 44, weight: 700, color: P.ink }));
  const lidx = [...Array(NL)].map((_, i) => tag(W, String(i), { font: "mono", size: 44, weight: 600, color: P.ink2 }));
  const jump = line(W, [[LX(0), 2.2, 0.4], [LX(2), 3.3, 0.4], [LX(4), 2.2, 0.4]], { color: P.coral, r: 0.05 });
  // plates (cylinders)
  const PN = 4, plateMat = (col) => new THREE.MeshStandardMaterial({ color: new THREE.Color(col), roughness: 0.5, transparent: true });
  const plates = [...Array(PN)].map((_, i) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.7, 0.16, 48), plateMat(theme === "dark" ? "#CFC8BE" : "#E6E0D6")); m.castShadow = true; W.scene.add(m); return m; });
  const plateN = [...Array(PN)].map((_, i) => tag(W, String(i + 1), { font: "mono", size: 46, weight: 700, color: P.ink, style: `background:${P.raised};border-radius:10px;padding:0 12px` }));
  const T = tara(W);
  const bag = bar(W, { w: 0.7, d: 0.4 });
  const tools = [card(W, { edge: P.coral }), card(W, { edge: P.coral })];
  const toolL = ["array", "stack"].map((s) => tag(W, s, { font: "mono", size: 46, weight: 700, color: P.ink, style: `background:${P.raised};border:3px solid ${P.coral};border-radius:12px;padding:2px 16px` }));
  const note = tag(W, "", { size: 48 });
  const big = tag(W, "", { size: 48 });
  const PX = 3.4;

  const cam = camRig([
    { t: 0, pos: [-4.6, 3.4, 10.6], look: [-4.2, 1.0, 0.6] },
    { t: 0.3, pos: [-3.8, 3.3, 10.2], look: [-3.6, 1.0, 0.8], d: Math.max(2, c("printer", 12) - 0.3) },
    { t: c("plates", 13) - 0.6, pos: [1.6, 3.4, 9.6], look: [1.8, 0.9, 0.8], d: 2.65 },
    { t: c("opposite", 22) - 0.3, pos: [2.6, 4.0, 11.4], look: [2.8, 0.8, 0.8], d: 2.0 },
  ]);

  function frame_(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.1, aperture: 0.0012, bloom: 0.45 }); bd.set(t, {}); fr.set(t, {});
    // lockers
    const lk = (i) => ramp(t, 0.1 + i * 0.08, 0.5, E.outBack);
    const out0 = ramp(t, c("front", 7), 0.8, E.inOut);
    const sh = (i) => ramp(t, c("shift", 9) + (i - 1) * 0.12, 0.45, E.inOut);
    const lockOut = 1 - ramp(t, c("opposite", 1e9), 0.6);
    for (let i = 0; i < NL; i++) {
      lockers[i].set({ x: LX(i), z: 0, fade: lk(i) * lockOut, tint: theme === "dark" ? "#4E6B78" : "#8FB0BF", tintK: 1 });
      pin(W, lidx[i], [LX(i), 0.05, 0.75], lk(i) * lockOut * ramp(t, c("lockers", 1) - 0.3, 0.5), { refDist: 10, minPx: 56 });
      let x = LX(i), y = 0.95, op = lk(i);
      if (i === 0) { x = LX(0) - 1.8 * out0; y = 0.95 + 0.8 * Math.sin(Math.PI * 0.5 * out0); op *= 1 - ramp(t, c("front", 7) + 0.6, 0.4); }
      else x = lerp(LX(i), LX(i - 1), sh(i));
      const red = i > 0 ? win(t, c("shift", 9) + (i - 1) * 0.12, c("printer", 12) + 0.6, 0.2) : 0;
      items[i].set({ x, y, z: 0.34, w: 0.6, h: 0.7, d: 0.04, fade: op * lockOut, color: col(red > 0.3 ? P.error : P.raised), edge: red > 0.3 ? P.error : P.edge });
      pin(W, itemL[i], [x, y, 0.42], op * lockOut, { refDist: 10 });
      itemL[i].style.color = red > 0.3 ? "#fff" : P.ink;
    }
    jump.draw(ramp(t, c("jump", 4), 0.6), win(t, c("jump", 4), c("front", 7), 0.3));
    text(note, `<div style="${cardCss(P, P.error, "text-align:center")}"><div style="font-size:48px;font-weight:650;color:${P.error}">everyone behind shifts</div></div>`);
    hud(note, 960, 112, win(t, c("shift", 9), c("plates", 13) - 0.3, 0.3), { ax: -50, ay: 0 });

    // plates: pile up, newest lifts off the top; then the pile becomes a line and the oldest leaves
    const toLine = ramp(t, c("opposite", 1e9), 1.4, E.inOut);
    for (let i = 0; i < PN; i++) {
      const k = ramp(t, c("plates", 13) + i * 0.3, 0.5, E.outBack);
      let x = PX, y = 0.08 + i * 0.2 + (1 - k) * 2.5, z = 0;
      if (i === PN - 1) { const up = win(t, c("newest", 16), c("opposite", 1e9) - 0.3, 0.5); y += up * 1.3; x += up * 0.6; }
      // line: oldest (1) at the front (left), newest at the back
      const lx = PX - 2.6 + i * 1.9;
      const leave = i === 0 ? ramp(t, c("oldest", 1e9), 1.0, E.inOut) : 0;
      x = lerp(x, lx - leave * 2.2, toLine); y = lerp(y, 0.07 + leave * 1.2, toLine); z = lerp(z, 0.4, toLine);
      const op = k * (1 - ramp(t, c("oldest", 1e9) + 0.7, 0.4) * (i === 0 ? 1 : 0));
      plates[i].position.set(x, y, z); plates[i].material.opacity = op; plates[i].visible = op > 0.01;
      const tintC = i === PN - 1 && t < c("opposite", 1e9) ? P.coral : i === 0 && t >= c("opposite", 1e9) ? P.teal : (theme === "dark" ? "#CFC8BE" : "#E6E0D6");
      plates[i].material.color.set(tintC);
      const showN = toLine > 0.5 ? 1 : (i === PN - 1 ? ramp(t, c("plates", 13) + 1.3, 0.4) : 0);
      pin(W, plateN[i], [x, y + 0.35, z + 0.4], op * showN, { refDist: 9 });
    }
    // Tara, her satchel, and the tool cards that drop into it
    T.set({ x: -1.0, z: 2.2, fade: ramp(t, 0.2, 0.6), scale: 1.3, glow: 0.3, face: 1 });
    bag.set({ x: -0.35, y: 0, z: 2.3, h: 0.45, fade: ramp(t, 0.2, 0.6), color: theme === "dark" ? "#6B5747" : "#9A6B45" });
    const drops = [c("printer", 12), c("lifo", 21)];
    tools.forEach((cd, i) => {
      const k = ramp(t, drops[i], 0.7, E.outBack);
      cd.set({ x: lerp(i ? PX : LX(2.5), 0.3 + i * 1.45, k), y: lerp(2.6, 0.06 + i * 0.02, k), z: lerp(0, 2.9, k), w: 1.3, h: 0.85, d: 0.06, rx: -Math.PI / 2 * k, fade: ramp(t, drops[i] - 0.2, 0.3) });
      pin(W, toolL[i], [lerp(i ? PX : LX(2.5), 0.3 + i * 1.45, k), lerp(2.6, 0.12, k), lerp(0, 2.9, k)], ramp(t, drops[i] - 0.2, 0.3), { refDist: 10 });
    });
    const fifo = t >= c("oldest", 1e9);
    text(big, `<div style="${cardCss(P, fifo ? P.teal : P.coral, "text-align:center")}">${cap(P, fifo ? "a queue" : "a stack")}<div style="font-size:64px;font-weight:700;color:${fifo ? P.teal : P.coralInk}">${fifo ? "first in, first out" : "last in, first out"}</div></div>`);
    hud(big, 960, 112, win(t, c("lifo", 1e9) - 0.2, 1e9, 0.3), { ax: -50, ay: 0, scale: lerp(0.94, 1, ramp(t, fifo ? c("oldest") : c("lifo"), 0.4, E.outBack)) });
  }
  return { W, frame: frame_ };
}
