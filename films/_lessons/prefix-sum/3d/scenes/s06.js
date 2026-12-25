// s06 "Re-add or subtract?" (template.notes[0], conceptQuiz[2]): a year of steps (365 days) and 1,000 questions of
// 18 days each (code/examples.json race). Arjun's column of work climbs to 18,000 additions; Tara's prefix column is
// 365 (build, teal) + 1,000 (one subtraction per question, amber) = 1,365. Then: build O(n), each question O(1), n + q.
import { E, ramp, win, lerp, clamp, camRig, studio, eyebrow, tag, hud, pin, text, pill, tara, arjun, bar } from "./lib.js";
import { cinematic, backdrop } from "./cine.js";
import { road, noLantern, cardHTML, mono, fmt } from "./world.js";
import D from "./data.js";

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }));
  const P = W.P, cue = info.cues, DUR = info.dur, c = (k, d) => cue[k] ?? d;
  const brow = eyebrow(W, info.index, info.title, "Prefix sum");
  const bd = backdrop(W, { z: -9 });
  const rd = road(W);
  const ar = noLantern(arjun(W)), ta = noLantern(tara(W));
  const R = D.race, HMAX = 5.2, H = (v) => (v / R.slow) * HMAX;
  const LX = -2.6, RX = 2.6, BZ = 0.6;
  const slowB = bar(W, { w: 1.5, d: 1.2 }), buildB = bar(W, { w: 1.5, d: 1.2 }), qB = bar(W, { w: 1.5, d: 1.2 });
  const cL = tag(W, "", { size: 40 }), cR = tag(W, "", { size: 40 }), big = tag(W, "", { size: 40 });
  const T = { year: c("year", 1.5), q: c("thousandQ", 3.5), readd: c("readd", 6), all: c("all", 9), once: c("once", 11), build: c("build", 14), single: c("single", 16),
    total: c("total", 20.5), on: c("on", 24), o1: c("o1", 27), more: c("more", 31) };
  const cam = camRig([
    { t: 0, pos: [0, 3.0, 13.5], look: [0, 1.8, 0.6] },
    { t: 0.1, pos: [0, 3.4, 15.0], look: [0, 2.3, 0.6], d: Math.max(2, T.all) },
    { t: T.on - 0.4, pos: [0, 3.6, 15.8], look: [0, 2.4, 0.6], d: 2 },
  ]);

  function frame_(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.25, aperture: 0.0008, bloom: 0.4 });
    bd.set(t, { dark: 0, glow: 0 });
    rd.set({});
    const kS = ramp(t, T.readd, Math.max(1, T.all - T.readd + 0.4), E.inOut);
    const kB = ramp(t, T.once, Math.max(0.8, T.build - T.once + 0.4), E.inOut);
    const kQ = ramp(t, T.single, 1.4, E.inOut);
    const vS = Math.round(R.slow * kS), vB = Math.round(R.build * kB), vQ = Math.round(R.q * kQ);
    slowB.set({ x: LX, z: BZ, h: H(vS), color: P.indigo, fade: vS > 0 ? 1 : 0 });
    buildB.set({ x: RX, z: BZ, h: H(vB), color: P.teal, fade: vB > 0 ? 1 : 0 });
    qB.set({ x: RX, z: BZ, y: H(vB), h: H(vQ), color: P.amber, fade: vQ > 0 ? 1 : 0 });
    const tk = (s) => Math.abs(Math.sin(t * 9)) * 0.04 * s;
    ar.set({ x: LX - 1.6, z: 1.6, scale: 1.6, face: 1, refDist: 9, nameOp: win(t, 0.3, T.on), hop: tk(kS > 0 && kS < 1 ? 1 : 0) });
    ta.set({ x: RX + 1.6, z: 1.6, scale: 1.6, face: -1, refDist: 9, nameOp: win(t, 0.3, T.on), hop: tk((kB > 0 && kB < 1) || (kQ > 0 && kQ < 1) ? 1 : 0) });
    const lab = (s) => `<div style="font-size:30px;font-weight:650;letter-spacing:0.08em;text-transform:uppercase;color:${P.ink3}">${s}</div>`;
    text(cL, cardHTML(W, `${lab("re-add every question")}${mono(fmt(vS), 80, P.indigo)}`, { edge: P.indigo, pad: "10px 34px" }));
    text(cR, cardHTML(W, `${lab("build once, then subtract")}${mono(`${fmt(vB)}${vQ > 0 ? ` + ${fmt(vQ)}` : ""}${kQ >= 1 && t >= T.total ? ` = ${fmt(R.fast)}` : ""}`, 72, P.teal)}`, { edge: P.teal, pad: "10px 34px" }));
    hud(cL, 560, 250, win(t, T.readd - 0.2, 1e9, 0.3), { ax: -50, ay: -50 });
    hud(cR, 1360, 250, win(t, T.once - 0.2, 1e9, 0.3), { ax: -50, ay: -50, scale: 1 + 0.05 * Math.sin(Math.PI * clamp((t - T.total) / 0.5)) });
    const row1 = [[T.on, `build ${mono("O(n)", 60)}`], [T.o1, `each question ${mono("O(1)", 60, P.foundInk)}`]].filter(([k]) => t >= k).map(([, h]) => h).join(`<span style="color:${P.ink3}"> · </span>`);
    const row2 = t >= T.more ? `<div style="margin-top:6px">${mono("n + q", 60, P.foundInk)} <span style="color:${P.ink3}">not</span> ${mono("n × q", 60, P.ink3)}</div>` : "";
    const shown = row1 ? [row1] : [];
    text(big, cardHTML(W, row1 + row2, { size: 50, edge: P.found, pad: "12px 34px" }));
    hud(big, 960, 900, shown.length ? win(t, T.on, 1e9, 0.3) : 0, { ax: -50, ay: -50 });
  }
  return { W, frame: frame_ };
}
