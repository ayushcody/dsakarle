// s01 "A book that never sits still" (cold open): morning at the village post office. The phone book as eight name tiles in
// sorted order on the counter (lesson hook). Divya moves in: the four names after her spot slide along (code: slides 4).
// Tara: a chain of cards instead? The tiles pull apart into a chain; finding Hari flips all nine cards (code: 9).
// The question is left open under the title.
import { E, ramp, win, lerp, clamp, camRig, studio, eyebrow, tag, hud, text, tile, line, tara as mkTara, arjun as mkArjun } from "./lib.js";
import { cinematic } from "./cine.js";
import { garden, postOffice, card2, mono, cap, moodOf, COL } from "./world.js";
import D from "./data.js";

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }), { fogNear: 34, fogFar: 140 });
  const P = W.P, C = COL(W), cue = info.cues, DUR = info.dur, c = (k, d) => cue[k] ?? d;
  const brow = eyebrow(W, info.index, info.title, "Binary search trees");
  const gd = garden(W, { cz: -6, r: 16, seed: 3 });
  const po = postOffice(W, { x: 0, z: -3.2 });
  const H = D.hook, names = H.after, NEWI = H.pos, N = names.length, TY = po.top, TZ = po.z;
  const tiles = names.map((nm) => tile(W, nm, { w: 1.28, h: 0.72, d: 0.3, font: "sans", size: 46, weight: 650 }));
  const links = names.slice(1).map((_, i) => line(W, [[0, 0, 0], [1, 0, 0]], { color: P.ink2, r: 0.035 }));
  const tara = mkTara(W, { lantern: false }), arjun = mkArjun(W, { lantern: false });
  const top = card2(W), counter = card2(W), title = tag(W, "", { size: 40 });
  const tSorted = c("sorted", 3), tQuick = c("quick", 6), tDivya = c("divya", 8), tSlide = c("slide", 10), tFour = c("four", 12);
  const tChain = c("chain", 15), tFlip = c("flip", 20), tHari = c("hari", 21), tQ = c("question", 25), tBoth = c("both", 27);
  const S1 = 1.42, S2 = 1.62;
  const xSorted = (i, n) => (i - (n - 1) / 2) * S1;
  const cam = camRig([
    { t: 0, pos: [0, 3.2, 10.6], look: [0, 1.9, -2.0] },
    { t: 0.2, pos: [0.4, 3.4, 11.4], look: [0.3, 1.8, -2.0], d: 5 },
    { t: tChain - 0.4, pos: [0, 3.5, 13.0], look: [0, 1.75, -1.6], d: 2.2 },
    { t: tQ - 0.3, pos: [0, 4.4, 14.5], look: [0, 2.3, -2.4], d: 2.6 },
  ]);

  function frame_(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const lan = moodOf(W, 0.05);
    gd.set(t, { lantern: lan, pool: 0.6 });
    po.set(t, { refDist: 12, signOp: 1 });
    // the eight names drop onto the counter; Divya arrives and the four after her slide one slot along
    const slide = ramp(t, tSlide, 1.0, E.inOut), chainK = ramp(t, tChain, 1.2, E.inOut);
    const flipN = t >= tFlip ? Math.min(N, 1 + Math.floor((t - tFlip) / Math.max(0.3, (tHari + 0.4 - tFlip) / N))) : 0;
    names.forEach((nm, i) => {
      const isNew = i === NEWI, old = i < NEWI ? i : i - 1;
      let x = isNew ? xSorted(NEWI, N) : lerp(xSorted(old, N - 1), xSorted(i, N), i > NEWI ? ramp(t, tSlide + (i - NEWI) * 0.12, 0.7, E.inOut) : 1);
      if (i < NEWI) x = lerp(xSorted(old, N - 1), xSorted(i, N), slide);
      x = lerp(x, (i - (N - 1) / 2) * S2, chainK);
      const drop = isNew ? ramp(t, tDivya, 0.8, E.outBack) : ramp(t, 0.15 + i * 0.1, 0.6, E.outBack);
      let y = TY + (1 - drop) * 1.6 + (isNew ? 0.9 * (1 - ramp(t, tSlide + 0.5, 0.6, E.inOut)) : 0);
      const flipped = flipN > i, flipping = flipN === i + 1;
      const tint = isNew && t < tChain ? P.coral : flipping ? P.coral : flipped && t < tQ ? (i === N - 1 ? P.found : (theme === "dark" ? "#6B6560" : "#B5AEA6")) : (theme === "dark" ? "#E9DFC9" : "#F1E8D4");
      const col = (isNew && t < tChain) || flipping || (flipped && i === N - 1 && t < tQ) ? "#FFFFFF" : "#1C1917";
      tiles[i].set({ x, y: y + (flipping ? 0.25 : 0), z: TZ, fade: drop > 0.01 ? 1 : 0, tint, tintK: 1, color: col, refDist: 10, rx: flipping ? -0.25 : 0 });
    });
    // the chain's links
    links.forEach((ln, i) => {
      const x0 = (i - (N - 1) / 2) * S2 + 0.66, x1 = (i + 1 - (N - 1) / 2) * S2 - 0.66;
      ln.mesh.scale.set(Math.max(0.001, x1 - x0), 1, 1); ln.mesh.position.set(x0, TY + 0.36, TZ);
      ln.draw(1, ramp(t, tChain + 0.6 + i * 0.06, 0.4) * (1 - ramp(t, DUR - 0.8, 0.4)));
    });
    tara.set({ x: -2.2, z: TZ + 2.6, scale: 1.45, fade: 1, glow: 0.2, refDist: 9, nameOp: win(t, 0.6, tQ - 0.4, 0.3), hop: 0.08 * Math.abs(Math.sin(t * 7.5)) * win(t, tChain - 0.2, c("right", tChain + 4) - 0.2, 0.2) });
    arjun.set({ x: 2.4, z: TZ + 2.8, face: -1, scale: 1.45, fade: 1, glow: 0.2, refDist: 9, nameOp: win(t, 0.6, tQ - 0.4, 0.3) });
    // top: what the moment is about; right: the work counter
    const tq = t >= tQ;
    top.set(tq ? `<div style="font-size:54px;font-weight:700">Quick to ${mono("find", P.teal, 58)} <span style="color:${P.ink3}">and</span> quick to ${mono("add", P.indigo, 58)}?</div>`
      : t < tChain ? `<div style="font-size:52px;font-weight:650">a sorted list: ${mono("A → Z", P.ink2, 56)}</div>` : `<div style="font-size:52px;font-weight:650">a chain of cards</div>`,
      960, 165, win(t, tSorted, 1e9, 0.3), { edge: tq ? P.coral : P.rule });
    const slid = Math.round(H.slides * slide);
    const cnt = t < tChain - 0.3 ? `${cap("names slid", P.ink3)}${mono(String(slid), slid === H.slides ? P.error : P.ink, 96)}<div style="font-size:44px;font-weight:650;color:${P.ink2}">for ${mono("1", P.coralInk, 48)} new name</div>`
      : `${cap("cards flipped", P.ink3)}${mono(String(flipN), flipN === N ? P.error : P.ink, 96)}<div style="font-size:44px;font-weight:650;color:${P.ink2}">to find Hari</div>`;
    counter.set(cnt, 1690, 300, win(t, tSlide, tChain - 0.3, 0.3) + win(t, tFlip, tQ - 0.3, 0.3), { edge: P.rule, pad: "14px 32px" });
    text(title, `<div style="text-align:center;background:${theme === "dark" ? "rgba(18,17,16,.74)" : "rgba(250,250,249,.84)"};padding:22px 56px 26px;border-radius:26px">
      <div style="font-size:34px;font-weight:600;letter-spacing:0.14em;text-transform:uppercase;color:${P.ink3}">Quick at both jobs?</div>
      <div style="font-family:Fraunces,Georgia,serif;font-size:112px;font-weight:600;letter-spacing:-0.02em;color:${P.ink}">Binary Search Trees</div></div>`);
    hud(title, 960, 880, win(t, tBoth, 1e9, 0.6), { ax: -50, ay: -50, scale: lerp(0.95, 1, ramp(t, tBoth, 1.6, E.out)) });
  }
  return { W, frame: frame_ };
}
