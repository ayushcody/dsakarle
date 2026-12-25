// s04 "Name it": the wooden letter tiles morph into the lesson page's own picture (content/topics/strings.json "shape"):
// nine cells labelled s, indexes 0 to 8, the space drawn as ␣, a left pointer (teal) on cell 0 and a right pointer
// (indigo) on cell 8, as in trace frame 0. Letters and digits are lit for comparing; the space and "!" are skipped.
import { E, ramp, win, lerp, clamp, bump, camRig, studio, eyebrow, tag, hud, pin, text, tile, pointer, pill } from "./lib.js";
import { cinematic, backdrop } from "./cine.js";
import { letterRow, hudHtml, marker, isDark, mix , ground } from "./tiles.js";
import D from "./data.js";

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }));
  ground(W);
  const P = W.P, cue = info.cues, DUR = info.dur;
  const c = (k, d = 1e9) => cue[k] ?? d;
  const brow = eyebrow(W, info.index, info.title, "Strings");
  const bd = backdrop(W, { cx: 0, z: -10 });
  const row = letterRow(W, D.cells);
  const X = row.X;
  const cells = D.cells.map((ch) => tile(W, ch, { w: 1.18, h: 1.18, d: 0.5, size: 104, font: "mono", weight: 700, ...(isDark(W) ? { color: "#1C1917" } : {}) }));
  const face = isDark(W) ? "#CDBE9F" : "#E6E1D9";
  const idx = D.cells.map((_, i) => tag(W, String(i), { font: "mono", size: 58, weight: 700, color: P.ink }));
  const sLab = tag(W, "s", { font: "mono", size: 170, weight: 700, color: P.ink });
  const pl = marker(W, "left", P.teal), pr = marker(W, "right", P.indigo);
  const skipped = [4, 8].map(() => pill(W, "skipped", { size: 44, color: P.ink3 }));
  const cmp = tag(W, "", { size: 40 });

  const cam = camRig([
    { t: 0, pos: [0, 3.6, 15.5], look: [0, 1.6, 0] },
    { t: c("drawn", 2) - 0.2, pos: [0, 6.4, 13.8], look: [0, 0.7, 0.9], d: 2.4 },
    { t: c("left", 12) - 0.4, pos: [0, 6.2, 14.4], look: [0, 0.6, 1.2], d: 2.6 },
    { t: c("letters", 18) - 0.4, pos: [0, 6.6, 14.6], look: [0, 0.7, 1.0], d: 2.4 },
  ]);

  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t); brow(t, DUR);
    W.mood({ sun: 0.1, aperture: 0.0003, bloom: 0.4 });
    bd.set(t, { cloudFade: 0.7 });
    // the morph: wooden tiles sink and fade while the site's cells rise in their place
    const m = ramp(t, c("drawn", 2), 1.4, E.inOut);
    row.set(t, { fade: 1 - m, scale: lerp(1, 0.8, m), dy: -0.6 * m, idxOp: 0 });
    const tw = D.cells.map((_, i) => ramp(t, c("drawn", 2) + 0.4 + i * 0.07, 0.6, E.outBack));
    const isJunk = (ch) => !/[A-Za-z0-9]/.test(ch);
    const lit = ramp(t, c("letters", 18), 0.5), skip = ramp(t, c("skipped", 21), 0.5);
    cells.forEach((cl, i) => {
      const junk = isJunk(D.cells[i]);
      const spaceK = i === 4 ? win(t, c("space", 9), c("left", 12), 0.3) : 0;
      cl.set({ x: X(i), y: 0, z: 0, tintK: 1, fade: tw[i] * (junk ? lerp(1, 0.38, skip) : 1), scale: 1 + 0.12 * spaceK, tint: mix(face, P.coral, junk ? 0.4 * spaceK : 0.22 * lit), edge: !junk && lit > 0.5 ? P.coral : P.edge, refDist: 14 });
      pin(W, idx[i], [X(i), 0.02, 0.95], tw[i] * ramp(t, c("nine", 6) + i * 0.12, 0.3), { refDist: 14 });
    });
    pin(W, sLab, [X(0) - 1.3, 0.6, 0.3], ramp(t, c("called", 4), 0.5), { refDist: 14 });
    const kl = ramp(t, c("left", 12), 0.6, E.outBack), kr = ramp(t, c("right", 14), 0.6, E.outBack);
    pl.set({ x: X(0), z: 1.85 + (1 - kl) * 0.8, fade: kl, refDist: 14 });
    pr.set({ x: X(8), z: 1.85 + (1 - kr) * 0.8, fade: kr, refDist: 14 });
    [4, 8].forEach((i, k) => pin(W, skipped[k], [X(i), 1.95, 0], skip, { refDist: 13 }));
    text(cmp, hudHtml(W, "", `Letters and digits: <span style="color:${P.coralInk}">compared</span>`, { size: 50 }));
    hud(cmp, 960, 128, win(t, c("letters", 18), 1e9, 0.4), { ax: -50, ay: 0 });
  }
  return { W, frame };
}
