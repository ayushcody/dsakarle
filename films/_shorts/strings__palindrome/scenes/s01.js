// s01 "Same backwards?" (frame 0): morning in the hill village. The notice board under swaying bunting: the poster
// "Word contest · same backwards?" and tonight's entry, the preset's own text "Race car!". As the narration names the
// things that don't count, they ring coral: the capital, the space, the mark. Tara steps up with her question (s01b).
import { camRig, card } from "./lib.js";
import { noticeBoard, bunting } from "./tiles.js";
import { setup, member, E, ramp, win, tag, pin, text, clamp } from "./str.js";
import D from "./data.js";

export const BZ = -2.6;
export const HEAD = (P) => `<div style="text-align:center;font-family:Fraunces,Georgia,serif;color:#1C1917"><div style="font-size:50px;font-weight:650;letter-spacing:0.16em;text-transform:uppercase;color:#A83A1D">Word contest</div><div style="font-size:104px;font-weight:600">Same backwards?</div></div>`; // the notice board's z (the shelf stands in front of it in s02)
export default function create(ctx) {
  const { W, P, DUR, brow, c, world } = setup(ctx, { bunting: false });
  const nb = noticeBoard(W, { w: 10, h: 4.8, base: 1.0 });
  const flags = bunting(W, [-5.4, 7.15, BZ + 0.5], [5.4, 7.15, BZ + 0.5], { n: 13, sag: 0.5 });
  const paper = "#FFFDF7", inkP = "#1C1917";
  const poster = card(W, { color: paper }), entry = card(W, { color: paper });
  const head = tag(W, HEAD(P), { size: 72 });
  const ent = tag(W, "", { size: 120, weight: 700, color: inkP });
  const tara = member(W, "Tara", "left");
  const cam = camRig([
    { t: 0, pos: [-0.6, 4.2, 9.4], look: [-0.2, 3.9, BZ] },
    { t: 0.1, pos: [0.2, 3.9, 8.6], look: [0.2, 3.5, BZ], d: c("caps", 8) },
    { t: c("tara", 11) - 0.6, pos: [-0.8, 3.6, 12.6], look: [-0.6, 2.7, BZ + 0.6], d: 2.6 },
  ]);
  const ring = (ch, k, col) => `<span style="position:relative;display:inline-block;min-width:${ch === " " ? 40 : 0}px">${ch === " " ? "&nbsp;" : ch}<span style="position:absolute;left:50%;top:55%;width:${ch === " " ? 64 : 92}px;height:126px;transform:translate(-50%,-50%) scale(${(0.6 + 0.4 * k).toFixed(2)});border:7px solid ${col};border-radius:50%;opacity:${k.toFixed(2)}"></span></span>`;
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    world(t, { sun: 0.25 * (1 - ramp(t, 3, 6)) });
    flags.set(t);
    nb.set({ z: BZ });
    poster.set({ x: 0, y: 4.55, z: BZ + 0.16, w: 5.6, h: 1.6, d: 0.04, rz: -0.01 });
    entry.set({ x: 0, y: 2.55, z: BZ + 0.16, w: 6.2, h: 1.7, d: 0.04, rz: 0.012 });
    pin(W, head, [0, 4.55, BZ + 0.2], 1, { refDist: 9 });
    // the entry, character by character; the capital, the space and the mark ring coral as they are named
    const kc = ramp(t, c("caps"), 0.4, E.outBack), ks = ramp(t, c("spaces"), 0.4, E.outBack), km = ramp(t, c("marks"), 0.4, E.outBack);
    text(ent, [...D.text].map((ch, i) => (i === 0 ? ring(ch, clamp(kc), P.coral) : ch === " " ? ring(ch, clamp(ks), P.coral) : /[^A-Za-z0-9]/.test(ch) ? ring(ch, clamp(km), P.coral) : ch)).join(""));
    pin(W, ent, [0, 2.55, BZ + 0.2], ramp(t, c("entry", 2) - 0.2, 0.4), { refDist: 9 });
    const th = c("tara"), hop = t > th && t < th + 0.6 ? Math.sin(Math.PI * (t - th) / 0.6) * 0.3 : 0;
    tara.set({ x: -4.4, z: -0.8, y: hop, face: 1, scale: 1.8, fade: ramp(t, c("tara", 9) - 1.6, 0.5), nameOp: 0 });
  }
  return { W, frame };
}
