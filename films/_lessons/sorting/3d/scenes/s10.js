// s10 "Spot it": two trays on the desk. "reach for it" (found green) gets the lesson's examples Sort an Array and
// Merge Intervals; "not this" (error red) gets Sort Colors (only 0, 1, 2: count them) and "only the top few" (a heap),
// from topic recognise.notWhen. Each card flies in on the words that name it.
import { THREE, E, ramp, win, lerp, clamp, camRig, studio, eyebrow, tag, hud, pin, text, pill, card as card3, tara as mkTara } from "./lib.js";
import { cinematic, backdrop } from "./cine.js";
import { veranda, desk, arc, docked, cardHtml } from "./desk.js";

const ITEMS = [
  ["yes1", "Sort an Array", true, "", -1],
  ["yes2", "Merge Intervals", true, "overlaps sit side by side", -1],
  ["no1", "Sort Colors", false, "only 0, 1, 2: count them", 1],
  ["no2", "Only the top few", false, "a heap does less", 1],
];
const TX = 3.2, DY = 0.72;

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }));
  const P = W.P, cue = info.cues, DUR = info.dur, c = (k, d = 1e9) => cue[k] ?? d;
  const brow = eyebrow(W, info.index, info.title, "Sorting");
  const bd = backdrop(W, { seed: 24 });
  const ver = veranda(W);
  const dk = desk(W, { w: 10, d: 3.4 });
  const trays = [card3(W), card3(W)];
  const trayL = [pill(W, "reach for it ✓", { size: 50, color: P.foundInk }), pill(W, "not this ✗", { size: 50, color: P.error })];
  const cards = ITEMS.map(() => card3(W));
  const labels = ITEMS.map(([, s, yes, why]) => tag(W, `<div style="text-align:center"><div style="font-size:46px;font-weight:700;color:${P.ink}">${s}</div>${why ? `<div style="font-size:40px;font-weight:550;color:${yes ? P.foundInk : P.error}">${why}</div>` : ""}</div>`, { size: 46 }));
  const q = docked(W);
  const T = mkTara(W, { lantern: false });

  const cam = camRig([
    { t: 0, pos: [0, 7.6, 10.4], look: [0, 0.6, 0.6] },
    { t: 0.1, pos: [0, 7.8, 10.0], look: [0, 0.6, 0.6], d: DUR },
  ]);

  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.5, aperture: 0.0005, bloom: 0.42 }); bd.set(t, { cloudFade: 0.7 });
    ver.set({ z: -3.6 });
    dk.set({ x: 0, z: 0.4 });
    trays.forEach((tr, i) => {
      const k = ramp(t, 0.05 + i * 0.15, 0.5, E.outBack);
      tr.set({ x: (i ? 1 : -1) * TX, y: DY + 0.06, z: 0.4, w: 4.4, h: 0.08, d: 2.9, fade: clamp(k), color: "#" + new THREE.Color(i ? P.error : P.found).lerp(new THREE.Color(P.raised), 0.5).getHexString(), edge: i ? P.error : P.found });
      pin(W, trayL[i], [(i ? 1 : -1) * TX, DY + 0.1, 2.25], clamp(k), { refDist: 9 });
    });
    const slotZ = [-0.45, 1.15];
    ITEMS.forEach(([k, , yes, , side], i) => {
      const t0 = c(k, 3 + i * 3), f = ramp(t, t0, 0.9, E.inOut);
      const slot = yes ? i : i - 2;
      const p = arc([0, 3.4, 2.2], [side * TX, DY + 0.16, slotZ[slot]], f, 0.6);
      cards[i].set({ x: p[0], y: p[1], z: p[2], w: 4.0, h: 0.06, d: 1.1, fade: ramp(t, t0, 0.25), color: "#" + new THREE.Color(P.raised).lerp(new THREE.Color(P.ink3), theme === "dark" ? 0.25 : 0).getHexString(), edge: yes ? P.found : P.error });
      pin(W, labels[i], [p[0], p[1] + 0.08, p[2]], ramp(t, t0, 0.25), { refDist: 9 });
    });
    q(cardHtml(P, `<div style="font-size:52px;font-weight:650;color:${P.ink}">When should you reach for a sort?</div>`, { edge: P.coral }), 960, 110, win(t, 0.1, c("yes1", 3) + 4, 0.4));
    T.set({ x: -6.0, z: 1.4, face: 1, scale: 1.5, fade: 1, refDist: 9 });
  }
  return { W, frame };
}
