// s08 "The other tracks": one shot per Stage track, each playing its own trace frames (data.js other.<track>.frames)
// across the sentence that names it: bubble (5 1 4 2 8), selection (29 10 14 37 13), quick (4 7 1 6 2 8 3 5) and heap
// (4 10 3 5 1 7). A changed cell flashes coral; the last frame turns found green. The track's name docks at the top.
import { E, ramp, win, lerp, clamp, camRig, studio, eyebrow, tag, hud, pin, text } from "./lib.js";
import { cinematic, backdrop } from "./cine.js";
import { veranda, row, docked, cardHtml, board } from "./desk.js";
import D from "./data.js";

const TRACKS = ["bubble", "selection", "quick", "heap"], G = 1.3;
const LINE = { bubble: "swap neighbours until a pass has no swap", selection: "smallest left goes to the front", quick: "pivot lands in its final place", heap: "biggest comes off the top" };

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }));
  const P = W.P, cue = info.cues, DUR = info.dur, c = (k, d = 1e9) => cue[k] ?? d;
  const brow = eyebrow(W, info.index, info.title, "Sorting");
  const bd = backdrop(W, { seed: 22 });
  const ver = veranda(W);
  const R = row(W, 8, { gap: G, w: 1.08, h: 1.08, size: 84 });
  const head = docked(W), foot = docked(W);
  const chalk = board(W, { w: 14, h: 4.2 });
  const T0 = TRACKS.map((k) => c(k, 1)), T1 = [...T0.slice(1), c("own", DUR - 3)];

  const cam = camRig([
    { t: 0, pos: [0, 4.4, 11.2], look: [0, 0.7, 1.0] },
    { t: 0.1, pos: [0, 4.0, 10.6], look: [0, 0.7, 1.0], d: DUR },
  ]);

  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.35, aperture: 0.0005, bloom: 0.42 }); bd.set(t, { cloudFade: 0.7 });
    ver.set({ z: -7.5 });
    chalk.set({ x: 0, y: 0, z: -0.6 });
    let k = 0; T0.forEach((t0, i) => { if (t >= t0 - 0.35) k = i; });
    const tr = D.other[TRACKS[k]], F = tr.frames, n = F[0].cells.length;
    const a = T0[k] + 0.3, b = T1[k] - 0.7;
    const fi = Math.max(0, Math.min(F.length - 1, Math.floor(((t - a) / Math.max(0.5, b - a)) * F.length)));
    const fr = F[fi], pv = F[Math.max(0, fi - 1)];
    const out = k === 3 ? 0 : ramp(t, T1[k] - 0.45, 0.3), inn = k === 0 ? ramp(t, 0.05, 0.5, E.outBack) : ramp(t, T0[k] - 0.35, 0.35, E.outBack);
    const fin = fi === F.length - 1 && t > b;
    const x0 = -((n - 1) * G) / 2;
    R.set({ x0, z: 1.0, cells: [...fr.cells, null, null, null].slice(0, 8), show: [...Array(8)].map((_, i) => (i < n ? clamp(inn) * (1 - out) : 0)),
      tint: [...Array(8)].map((_, i) => (fin ? P.found : i < n && fr.cells[i] !== pv.cells[i] ? P.coral : null)), tintK: 0.45,
      lift: [...Array(8)].map((_, i) => (i < n && fr.cells[i] !== pv.cells[i] ? 0.3 * (1 - clamp((t - (a + (fi / F.length) * (b - a))) / 0.3)) : 0)), refDist: 11 });
    head(cardHtml(P, `<div style="font-size:30px;font-weight:600;letter-spacing:0.1em;text-transform:uppercase;color:${P.ink3}">another Stage track</div><div style="font-size:64px;font-weight:700;color:${P.ink}">${tr.label}</div>`, { edge: P.coral }), 960, 110, clamp(inn) * (1 - out));
    foot(cardHtml(P, `<div style="font-size:46px;font-weight:600;color:${P.ink2}">${LINE[TRACKS[k]]}</div>`), 960, 990, clamp(inn) * (1 - out), { ay: -100 });
  }
  return { W, frame };
}
