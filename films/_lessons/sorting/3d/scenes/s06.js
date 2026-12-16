// s06 "Split, then merge": the Stage's merge track (data/merge/trace.json; levels re-run in code/examples.py ->
// data.js mergeLevels). Eight papers 5 2 4 7 1 3 2 6 split down a tree to eight piles of one, then merge back up the
// same rows: pairs 25 47 13 26, fours 2457 1236, and the last merge 1 2 2 3 4 5 6 7, read out paper by paper. Three
// levels; a found-green bar under each merged level: "all 8 merged once".
import { E, ramp, win, lerp, clamp, camRig, studio, eyebrow, tag, hud, pin, text, pill, beam } from "./lib.js";
import { cinematic, backdrop } from "./cine.js";
import { veranda, pcard, arc, docked, cardHtml, counters, board, chalk as chalkInk } from "./desk.js";
import D from "./data.js";

const ROWY = [4.6, 3.3, 2.0, 0.7], LV = D.mergeLevels; // LV[0] = final row, LV[3] = singles
const SEP = (L, i) => { let x = -0.4 + (i - 3.5) * 0.92; for (let l = 1; l <= L; l++) x += (((i >> (3 - l)) & 1) ? 1 : -1) * 0.7 / l; return x; };

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }));
  const P = W.P, cue = info.cues, DUR = info.dur, c = (k, d = 1e9) => cue[k] ?? d;
  const brow = eyebrow(W, info.index, info.title, "Sorting");
  const bd = backdrop(W, { seed: 20 });
  const ver = veranda(W);
  const rows = ROWY.map(() => D.eight.map(() => pcard(W, { w: 0.86, h: 0.98, d: 0.06, size: 72 })));
  const bars = [0, 1, 2].map(() => beam(W, P.found, { r: 0.05 }));
  const lvl = ROWY.map((_, L) => tag(W, L === 0 ? "nums" : `level ${L}`, { font: "mono", size: 46, weight: 600, color: chalkInk(W) }));
  const cnt = counters(W), card = docked(W), card2 = docked(W);
  const chalk = board(W, { w: 15.5, h: 6.0 });

  const tS = [c("split1", 4), c("split2", 6), c("ones", 8)];
  const tPairs = c("pairs", 12), tFours = c("fours", 14), tLast = c("lastmerge", 16), tRead0 = c("gives", 19), tRead1 = c("three", 26);
  const readT = (k) => lerp(tRead0 + 0.3, tRead1 - 0.6, k / 7);
  const cam = camRig([
    { t: 0, pos: [-1.8, 4.95, 10.8], look: [-1.8, 4.4, 0] },
    { t: 0.1, pos: [-1.8, 4.9, 10.2], look: [-1.8, 4.4, 0], d: Math.max(1, tS[0] - 0.4) },
    { t: tS[0] - 0.3, pos: [-1.4, 4.3, 12.0], look: [-1.4, 3.8, 0], d: 1.4 },
    { t: tS[1] - 0.3, pos: [-0.9, 3.8, 12.8], look: [-0.9, 3.2, 0], d: 1.4 },
    { t: tS[2] - 0.3, pos: [-0.9, 3.2, 15.0], look: [-0.9, 2.6, 0], d: 1.4 },
    { t: tLast - 0.3, pos: [-0.9, 3.5, 14.6], look: [-0.9, 2.7, 0], d: 2.0 },
    { t: tRead1 - 0.4, pos: [-0.9, 3.4, 14.8], look: [-0.9, 2.6, 0], d: 2.2 },
  ]);
  // what each row shows: the split values until its merge, then the merged runs
  const splitVals = D.eight;
  const merged = (L) => LV[L].flat();

  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.2, aperture: 0.0005, bloom: 0.42 }); bd.set(t, { cloudFade: 0.7 });
    ver.set({ z: -9, fade: 0 });
    chalk.set({ x: -0.3, y: -0.1, z: -0.6 });
    const mT = [tLast, tFours, tPairs, -1]; // when row L becomes merged
    rows.forEach((r, L) => {
      const k = L === 0 ? ramp(t, 0.05, 0.5, E.outBack) : ramp(t, tS[L - 1], 0.6, E.outBack);
      const isM = L < 3 && t >= mT[L];
      const flip = L < 3 ? ramp(t, mT[L], 0.5, E.inOut) : 0;
      r.forEach((cd, i) => {
        const from = [L === 0 ? SEP(0, i) : SEP(L - 1, i), ROWY[Math.max(0, L - 1)], 0], to = [SEP(L, i), ROWY[L], 0];
        // merged rows close their gaps back to the parent's spacing
        const p = L === 0 ? to : arc(from, to, clamp(k), 0.15);
        let v = isM ? merged(L)[i] : splitVals[i], tint = null, show = 1;
        if (L === 0 && isM) { show = t >= readT(i) ? 1 : 0; tint = show ? P.found : null; }
        else if (isM) tint = P.teal;
        if (L === 3) tint = t >= tS[2] + 0.6 ? P.found : null;
        const dim = L === 3 ? ramp(t, tPairs, 0.6) * 0.5 : 0;
        const y = p[1] + (L === 0 ? (1 - clamp(k)) * 1.2 : 0) + (flip > 0 && flip < 1 ? Math.sin(Math.PI * flip) * 0.25 : 0);
        const ghost = L === 0 && isM && !show;
        cd.set({ x: p[0], y, z: 0.3 * (1 - L * 0.1), fade: clamp(k * 2) * lerp(1, 0.5, dim) * (ghost ? 0.25 : 1), tint, tintK: 0.4, text: ghost ? "" : v, refDist: 12, ry: flip > 0 && flip < 1 ? Math.PI * 2 * E.inOut(flip) : 0 });
      });
      pin(W, lvl[L], [-6.4, ROWY[L] + 0.49, 0.3], L === 0 ? ramp(t, 0.3, 0.4) : ramp(t, tS[L - 1] + 0.3, 0.4), { refDist: 12 });
    });
    // each level merges all eight once
    bars.forEach((b, L) => {
      const k = ramp(t, c("each", tRead1 + 2) + L * 0.35, 0.6, E.inOut);
      b.set({ x0: SEP(L, 0) - 0.5, x1: lerp(SEP(L, 0) - 0.5, SEP(L, 7) + 0.5, k), y: ROWY[L] - 0.08, z: 0.6, fade: k > 0 ? 1 : 0 });
    });
    cnt([["levels", t >= tRead1 ? 3 : t >= tS[2] ? 3 : t >= tS[1] ? 2 : t >= tS[0] ? 1 : 0, t >= tRead1 ? P.foundInk : P.ink]], ramp(t, tS[0], 0.4), { vsize: 72, minW: 220, y: 880 });
    card(cardHtml(P, `<div style="font-size:48px;font-weight:650;color:${P.ink}">compare only the <span style="color:${P.coralInk}">fronts</span></div>`, { edge: P.coral }), 960, 1000, win(t, tLast, tRead1, 0.4), { ay: -100 });
    card2(cardHtml(P, `<div style="font-size:48px;font-weight:650;color:${P.ink}">each level: <span style="color:${P.foundInk}">all 8 merged once</span></div>`, { edge: P.found }), 960, 1000, ramp(t, c("each", tRead1 + 2) + 0.4, 0.4), { ay: -100 });
  }
  return { W, frame };
}
