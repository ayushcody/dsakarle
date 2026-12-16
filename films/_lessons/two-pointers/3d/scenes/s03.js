// s03 "Both ends of the shelf": the lesson's mental model (mentalModel.metaphor) as a lived moment. Arjun takes the pricey
// end, Tara the cheap end; they lift $1 and $15: 1 + 15 = 16, two short of 18 (data/converging/trace.json frame 1).
// The $1 gift's best partner is the $15, and even that falls short, so all 6 of its pairs go (code/examples.json
// collapse[0]); Tara steps in. The click sentence (mentalModel.click) lands as the docked rule.
import { E, ramp, win, lerp, clamp, bump, camRig, line, tara as mkTara, arjun as mkArjun } from "./lib.js";
import { setup, stall, gifts, X, CH, CZ, giftH, hudCard, mono, giftCard, SIDE } from "./market.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, c, brow, back, DUR } = setup(ctx);
  const st = stall(W), gf = gifts(W, D.nums);
  const tara = mkTara(W, { lantern: false }), arjun = mkArjun(W, { lantern: false });
  const sum = hudCard(W), top = hudCard(W), rule = hudCard(W), gc = giftCard(W);
  // pair links hang like garlands in front of the counter, from gift 0 to gift j
  const ARC = (j, col) => {
    const z = CZ + 0.75, a = [X(0), CH + 0.05, z], b = [X(j), CH + 0.05, z], sag = 0.12 + j * 0.06;
    return line(W, [a, [lerp(a[0], b[0], 0.25), CH - sag * 0.75, z], [lerp(a[0], b[0], 0.5), CH - sag, z], [lerp(a[0], b[0], 0.75), CH - sag * 0.75, z], b], { r: 0.05, color: col, seg: 60 });
  };
  const arcs = [1, 2, 3, 4, 5, 6].map((j) => ARC(j, P.error));
  const TZ = 1.45;
  const tStep = c("steps", 30);
  const cam = camRig([
    { t: 0, pos: [3.0, 3.0, 12.6], look: [1.2, 1.3, 0] },
    { t: 0.1, pos: [2.0, 3.2, 12.0], look: [0.6, 1.3, 0], d: 2.4 },
    { t: c("tara", 6) - 0.4, pos: [0, 3.2, 12.4], look: [0, 1.4, 0], d: 1.8 },
    { t: c("ask", 11) - 0.4, pos: [X(0) - 0.2, 2.1, 7.0], look: [X(0) - 0.6, 1.2, 0.6], d: 2 },
    { t: c("think", 15) - 0.3, pos: [-0.6, 3.6, 12.4], look: [-0.4, 1.9, 0], d: 2.0 },
    { t: c("idea", 34) - 0.3, pos: [0, 3.4, 12.8], look: [0, 1.5, 0], d: 2.4 },
  ]);

  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.12, aperture: t > c("ask", 11) - 0.4 && t < c("think", 15) - 0.3 ? 0.0016 : 0.0005, bloom: 0.32 });
    back.set(t, {}); st.set(t);
    gc("$18", 1, { scale: 0.85, y: 120 });
    // Arjun runs to the pricey end; Tara is already at the cheap end
    const aw = ramp(t, 0.15, 2.0, E.inOut), walk = aw > 0 && aw < 1;
    const ax = lerp(X(3) + 0.8, X(6) + SIDE, aw);
    arjun.set({ x: ax, z: TZ, scale: 1.45, face: -1, hop: walk ? Math.abs(Math.sin(t * 9)) * 0.08 : 0, fade: 1, refDist: 9, nameOp: 1 });
    const tw = ramp(t, tStep, 1.4, E.inOut);
    const tx = lerp(X(0) - SIDE, X(1) - SIDE, tw);
    tara.set({ x: tx, z: TZ, scale: 1.45, hop: tw > 0 && tw < 1 ? Math.abs(Math.sin(t * 9)) * 0.08 : 0.06 * bump(t, c("ask", 11), 0.5), fade: 1, refDist: 9, nameOp: 1 });
    // the two ends are lifted, then the $1 is put back, out of play
    const up0 = ramp(t, c("tara", 6), 0.6, E.outBack) * (1 - ramp(t, c("out", 24), 0.7, E.inOut));
    const up6 = ramp(t, c("arjun", 8), 0.6, E.outBack) * (1 - ramp(t, c("idea", 34), 0.7, E.inOut));
    const out = ramp(t, c("out", 24), 0.7, E.inOut);
    gf.set(t, {
      each: (i) => i === 0 ? { lift: 0.55 * up0, dim: out, z: CZ - 0.35 * out, edge: up0 > 0.3 ? P.teal : undefined }
        : i === 6 ? { lift: 0.55 * up6, edge: up6 > 0.3 ? P.indigo : undefined } : { dim: 0 },
    });
    // 1 + 15 = 16, two short
    const short = t >= c("short", 9);
    sum.set(`<div style="font-size:72px;font-weight:700">${mono("1", P.teal, 76)} ${mono("+", P.ink3, 72)} ${mono("15", P.indigo, 76)} ${mono("=", P.ink3, 72)} ${mono("16", P.coralInk, 76)}${short ? `<span style="font-size:52px;color:${P.ink2};margin-left:24px">too small</span>` : ""}</div>`,
      960, 900, win(t, c("together", 8), c("idea", 34) - 0.3, 0.35), { edge: short ? P.coral : P.rule });
    // every pair of the $1 gift: its best partner glows, then all six fall away
    const best = win(t, c("best", 17), c("out", 24) + 1.2, 0.3);
    arcs.forEach((a, k) => {
      const j = k + 1, isBest = j === 6;
      a.mesh.material.color.set(isBest && t < c("out", 24) ? P.coral : P.error);
      const drawK = isBest ? ramp(t, c("best", 17), 0.8) : ramp(t, c("out", 24) - 0.6 + 0.1 * k, 0.5);
      a.draw(drawK, (isBest ? best : win(t, c("out", 24) - 0.6, c("out", 24) + 1.6, 0.3)) * (isBest ? 1 : 0.9));
    });
    top.set(`<div style="font-size:52px;font-weight:650;color:${P.ink}">${t >= c("out", 24) ? `the ${mono("$1", P.error, 56)} is out, with all ${mono("6", P.error, 56)} pairs` : `${mono("$1", P.teal, 56)}'s best partner: ${mono("$15", P.indigo, 56)}`}</div>`,
      960, 175, win(t, c("best", 17), c("idea", 34) - 0.3, 0.3), { edge: t >= c("out", 24) ? P.error : P.rule });
    // the click: the docked rule
    rule.set(`<div style="text-align:left;font-size:54px;font-weight:650;line-height:1.35;color:${P.ink}">
      <div>too small → <span style="color:${P.teal}">left</span> steps in</div>
      ${t >= c("big", 40) ? `<div>too big → <span style="color:${P.indigo}">right</span> steps in</div>` : ""}</div>`,
      960, 880, win(t, c("small", 37), 1e9, 0.4), { edge: P.coral, pad: "16px 40px" });
    top.el.style.zIndex = 2;
    if (t >= c("idea", 34)) top.set(`<div style="font-size:54px;font-weight:700;color:${P.coralInk}">Sorted makes every move safe</div>`, 960, 175, win(t, c("idea", 34), 1e9, 0.4), { edge: P.coral });
  }
  return { W, frame };
}
