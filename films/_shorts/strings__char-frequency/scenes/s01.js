// s01 "Same letters?" (frame 0): the notice board under bunting: "Round two · same letters?" and the preset's two words,
// s = "anagram" and t = "nagaram", an arrow between them. As the narration names it, the same letters ring coral in both.
// Tara steps up with her question (s01b).
import { camRig, card } from "./lib.js";
import { noticeBoard, bunting } from "./tiles.js";
import { setup, member, E, ramp, tag, pin, text, clamp } from "./ana.js";
import D from "./data.js";

export const BZ = -6.0; // the notice board stands behind the back shelf
export const HEAD = `<div style="text-align:center;font-family:Fraunces,Georgia,serif;color:#1C1917"><div style="font-size:50px;font-weight:650;letter-spacing:0.16em;text-transform:uppercase;color:#A83A1D">Round two</div><div style="font-size:104px;font-weight:600">Same letters?</div></div>`;
export const WORDS = (k = 0, coral = "#C2410C") => `<div style="font-size:112px;font-weight:700;color:#1C1917;font-family:Inter,sans-serif">${D.s} <span style="color:${coral};opacity:${(0.4 + 0.6 * k).toFixed(2)}">→</span> ${D.t}</div>`;
export default function create(ctx) {
  const { W, P, DUR, brow, c, world } = setup(ctx, { bunting: false });
  const nb = noticeBoard(W, { w: 10, h: 4.8, base: 1.0 });
  const flags = bunting(W, [-5.4, 7.15, BZ + 0.5], [5.4, 7.15, BZ + 0.5], { n: 13, sag: 0.5 });
  const paper = "#FFFDF7";
  const poster = card(W, { color: paper }), entry = card(W, { color: paper });
  const head = tag(W, HEAD, { size: 72 }), ent = tag(W, "", { size: 112 });
  const tara = member(W, "Tara", "s");
  const cam = camRig([
    { t: 0, pos: [-0.6, 4.2, BZ + 12.0], look: [-0.2, 3.9, BZ] },
    { t: 0.1, pos: [0.2, 3.9, BZ + 11.2], look: [0.2, 3.5, BZ], d: c("same", 8) },
    { t: c("tara", 11) - 0.6, pos: [-0.8, 3.6, BZ + 15.2], look: [-0.6, 2.7, BZ + 0.6], d: 2.6 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    world(t, { sun: 0.25 * (1 - ramp(t, 3, 6)) });
    flags.set(t);
    nb.set({ z: BZ });
    poster.set({ x: 0, y: 4.55, z: BZ + 0.16, w: 5.6, h: 1.6, d: 0.04, rz: -0.01 });
    entry.set({ x: 0, y: 2.55, z: BZ + 0.16, w: 8.6, h: 1.7, d: 0.04, rz: 0.012 });
    pin(W, head, [0, 4.55, BZ + 0.2], 1, { refDist: 9 });
    text(ent, WORDS(ramp(t, c("same"), 0.6)));
    pin(W, ent, [0, 2.55, BZ + 0.2], ramp(t, c("turned", 2) - 0.2, 0.4), { refDist: 9 });
    const th = c("tara"), hop = t > th && t < th + 0.6 ? Math.sin(Math.PI * (t - th) / 0.6) * 0.3 : 0;
    tara.set({ x: -4.4, z: BZ + 1.8, y: hop, face: 1, scale: 1.8, fade: ramp(t, c("tara", 9) - 0.6, 0.4), nameOp: 0 });
    void E; void clamp; void P;
  }
  return { W, frame };
}
