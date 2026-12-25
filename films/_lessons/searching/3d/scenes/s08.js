// s08 "Three traps" (code/examples.json): each shown failing (error red), then fixed (found green).
//  1 plain binary search on 6 7 8 1 2 3 4 5 for 7: mids 3, 5, 6, 7, all "go right" → not found; 7 sits at index 1
//  2 duplicates 1 0 1 1 1: lo, mid and hi all hold 1, so neither half can be trusted; trim one cell at a time → O(n)
//  3 the wrong yardstick: min of 1 2 3 4 5 by comparing with the FIRST cell returns 4; the last cell gives 1
import { E, ramp, win, lerp, clamp, camRig, studio, eyebrow, tag, hud, pin, pill, text, stepped } from "./lib.js";
import { cinematic, backdrop } from "./cine.js";
import { arrRow, chip, mono } from "./home.js";
import D from "./data.js";

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }), { fogNear: 28, fogFar: 130 });
  const P = W.P, cue = info.cues, DUR = info.dur, c = (k, d = 1e9) => cue[k] ?? d;
  const brow = eyebrow(W, info.index, info.title, "Searching");
  const bd = backdrop(W, { clouds: 7, z: -9 });
  const r1 = arrRow(W, D.nums), r2 = arrRow(W, D.dup), r3 = arrRow(W, D.trap3);
  const head = tag(W, "", { size: 40 }), verdict = tag(W, "", { size: 40 }), fix = tag(W, "", { size: 40 }), tgt = tag(W, "", { size: 40 });
  const qs = [pill(W, "in order?", { size: 46, color: P.coralInk }), pill(W, "in order?", { size: 46, color: P.coralInk })];

  const t1 = c("first", 2), tSev = c("seven", 5), tGo = c("goes", 8), tNev = c("never", 10), tSays = c("says", 12), tIdx = c("idx1", 14), tFix = c("fix", 16);
  const t2 = c("second", 22), tAll = c("all", 26), tCant = c("cant", 28), tTrim = c("trim", 31), tWorst = c("worst", 33);
  const t3 = c("third", 36), tLast = c("last", 38), tFirst = c("first3", 41), tWalk = c("walk", 44);
  const cam = camRig([
    { t: 0, pos: [0, 4.4, 13.2], look: [0, 0.7, 0.9] },
    { t: t2 - 0.4, pos: [0, 3.8, 11.4], look: [0, 0.7, 0.9], d: 1.6 },
  ]);
  const ok = (s) => chip(P, `✓ ${s}`, { size: 48, edge: P.found, color: P.foundInk, bw: 3 });
  const bad = (s) => chip(P, `✗ ${s}`, { size: 48, edge: P.error, color: P.error, bw: 3 });

  function frame_(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ storm: 0.25 * win(t, t1, tFix, 1) + 0.2 * win(t, t2, tWorst + 2, 1), aperture: 0.0005, bloom: 0.42 });
    bd.set(t, { cloudFade: 0.85, dark: 0.3 });
    const f1 = win(t, 0.1, t2 - 0.5, 0.4), f2 = win(t, t2 - 0.3, t3 - 0.5, 0.4), f3 = win(t, t3 - 0.3, 1e9, 0.4);

    // trap 1: plain binary search marches right
    const steps = D.trap1Steps, sT = steps.map((_, i) => lerp(tGo - 0.8, tNev + 0.8, i / (steps.length - 1)));
    const si = t < sT[0] ? -1 : stepped(t, sT.map((x, i) => [x, i]));
    const lo1 = si < 0 ? 0 : steps[si] + (t > sT[si] + 0.5 ? 1 : 0);
    const roles1 = D.nums.map((_, i) => (i < lo1 ? "discarded" : null));
    if (si >= 0 && t < tSays) roles1[steps[si]] = "focus";
    if (t >= tIdx) roles1[D.trap1Index] = t >= tFix ? "found" : "error";
    if (t >= tFix) for (let i = 0; i < D.nums.length; i++) if (i !== D.trap1Index) roles1[i] = null;
    r1.set(t, { roles: roles1, fade: f1, rise: ramp(t, 0.1, 0.6, E.outBack), sinkK: 1, lo: t >= tSev && t < tSays ? Math.min(lo1, 7) : null, mid: si >= 0 && t < tSays ? steps[si] : null, hi: t >= tSev && t < tSays ? 7 : null, refDist: 11 });

    // trap 2: duplicates
    const trimK = t < tTrim ? 0 : Math.min(2, Math.floor((t - tTrim) / 0.9) + 1);
    const roles2 = D.dup.map((_, i) => (i > 4 - trimK ? "discarded" : null));
    if (t >= tAll && t < tTrim) [0, D.dupMid, 4].forEach((i) => (roles2[i] = "focus"));
    r2.set(t, { roles: roles2, fade: f2, rise: ramp(t, t2 - 0.3, 0.6, E.outBack), sinkK: 1, lo: t >= tAll ? 0 : null, mid: t >= tAll && t < tTrim ? D.dupMid : null, hi: t >= tAll ? 4 - trimK : null, refDist: 11 });
    const qk = win(t, tCant, tTrim, 0.3) * f2;
    pin(W, qs[0], [r2.cellX(1) - 0.6, 2.1, 0.2], qk, { refDist: 11 });
    pin(W, qs[1], [r2.cellX(3), 2.1, 0.2], qk, { refDist: 11 });

    // trap 3: the wrong yardstick (compare with the first cell) walks past the minimum
    const wrong = t >= tFirst, end = t >= tWalk;
    const roles3 = D.trap3.map(() => null);
    if (wrong && !end) { roles3[0] = "focus"; roles3[2] = "focus"; }
    if (end) { for (let i = 0; i < 3; i++) roles3[i] = "discarded"; roles3[D.trap3.indexOf(D.trap3Wrong)] = "error"; if (t >= tWalk + 2.0) roles3[D.trap3.indexOf(D.trap3Right)] = "found"; }
    r3.set(t, { roles: roles3, fade: f3, rise: ramp(t, t3 - 0.3, 0.6, E.outBack), sinkK: 1, mid: wrong && !end ? 2 : null, refDist: 11 });

    // docked text: the trap's name (top), what went wrong and the fix (bottom)
    const H = t < t2 - 0.4 ? `<span style="color:${P.coral};font-family:'JetBrains Mono',monospace">1</span>  plain binary search, rotated list` : t < t3 - 0.4 ? `<span style="color:${P.coral};font-family:'JetBrains Mono',monospace">2</span>  duplicates` : `<span style="color:${P.coral};font-family:'JetBrains Mono',monospace">3</span>  the wrong yardstick`;
    text(head, chip(P, H, { size: 50 }));
    hud(head, 960, 120, win(t, t1 - 0.2, 1e9, 0.3) * (1 - win(t, t2 - 0.5, t2 - 0.3, 0.2)) * (1 - win(t, t3 - 0.5, t3 - 0.3, 0.2)), { ax: -50, ay: 0 });
    text(tgt, chip(P, `target ${mono(D.trap1T)}`, { size: 50 }));
    hud(tgt, 1720, 250, win(t, tSev, t2 - 0.5, 0.3), { ax: -50, ay: 0 });
    let v = "", fx = "";
    if (t >= tSays && t < t2 - 0.4) v = bad(`plain search: ${D.trap1T} not found`);
    if (t >= tFix && t < t2 - 0.4) fx = ok(`ask which half is in order → index ${D.trap1Index}`);
    if (t >= tWorst && t < t3 - 0.4) v = bad(`trim one cell at a time: worst case O(n)`);
    if (t >= tCant && t < tWorst) v = chip(P, `${mono("1 = 1 = 1")}: which half is sorted?`, { size: 48, edge: P.coral });
    if (t >= tLast) fx = ok(`compare mid with the last cell`);
    if (t >= tWalk) v = bad(`compare with the first: returns ${D.trap3Wrong}, not ${D.trap3Right}`);
    text(verdict, v); text(fix, fx);
    hud(verdict, 960, 800, v ? 1 : 0, { ax: -50, ay: 0 });
    hud(fix, 960, 920, fx ? 1 : 0, { ax: -50, ay: 0 });
  }
  return { W, frame: frame_ };
}
