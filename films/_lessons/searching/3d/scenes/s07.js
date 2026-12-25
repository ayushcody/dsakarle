// s07 "The other track: the minimum": Arjun asks; the Stage's min track (data/min/trace.json, all 11 frames) on the
// lesson's picture 4 5 6 7 0 1 2: compare mid with the last cell; three rounds; 0 at index 4 turns found green.
import { E, ramp, win, lerp, clamp, camRig, studio, eyebrow, tag, hud, text, stepped, arjun as mkArjun } from "./lib.js";
import { cinematic, backdrop } from "./cine.js";
import { arrRow, frameState, chip, mono } from "./home.js";
import TR from "./traces.js";

const TRK = TR.min, F = TRK.frames, NUMS = TRK.preset.value.nums;
function status(f, P) {
  const v = f.vars, ann = f.scene.annotations?.[0]?.text, m = mono;
  switch (f.at) {
    case "init": return `${m(`lo = ${v.lo}`)}  ·  ${m(`hi = ${v.hi}`)}`;
    case "mid": return `${m(`mid = ${v.mid}`)} holds ${m(NUMS[v.mid])} · last cell ${m(NUMS[v.hi])}`;
    case "compare": return NUMS[v.mid] > NUMS[v.hi] ? `${m(ann)} → <span style="color:${P.coralInk}">the drop is right of mid</span>` : `${m(ann)} → <span style="color:${P.coralInk}">mid may be the minimum</span>`;
    case "go-right": return `${m(`lo = mid + 1 = ${v.lo}`)}`;
    case "go-left": return `${m(`hi = mid = ${v.hi}`)}`;
    case "done": return `<span style="color:${P.foundInk}">minimum ${m(TRK.result)} at index ${m(v.lo)}</span>`;
  }
  return "";
}

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }), { fogNear: 28, fogFar: 130 });
  const P = W.P, cue = info.cues, DUR = info.dur, c = (k, d = 1e9) => cue[k] ?? d;
  const brow = eyebrow(W, info.index, info.title, "Searching");
  const bd = backdrop(W, { clouds: 5, z: -9 });
  const row = arrRow(W, NUMS);
  const arjun = mkArjun(W, { lantern: false });
  const st = tag(W, "", { size: 40 }), endC = tag(W, "", { size: 40 });
  const tQ = c("q", 0.3), tSec = c("second", 6), tCmp = c("compare", 8), tBig = c("bigger", 10), tJ = c("jumps", 12), tSm = c("smaller", 14), tMv = c("moves", 17), tOn = c("on", 19), tR = c("rounds", 23), tIdx = c("idx", 25);
  const FT = [tSec, tCmp, tBig, tJ, tSm, tSm + 1.3, tMv, tOn, tOn + 1.6, tR, tIdx];
  const cam = camRig([
    { t: 0, pos: [3.0, 2.6, 9.2], look: [2.6, 0.9, 0.8] },
    { t: tSec - 0.3, pos: [0, 4.4, 13.0], look: [0, 0.7, 0.9], d: 1.8 },
    { t: tOn - 0.3, pos: [row.cellX(4.5), 3.4, 10.2], look: [row.cellX(4.5), 0.7, 0.8], d: 1.8 },
  ]);

  function frame_(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.14, aperture: 0.0006, bloom: 0.42 });
    bd.set(t, { cloudFade: 0.8 });
    const fi = stepped(t, FT.map((x, i) => [x, i])), f = F[fi], S = frameState(f);
    const roles = S.roles.slice();
    (f.scene.marks ?? []).forEach((mk) => { if (mk.role === "compare") roles[mk.index] = "focus"; });
    row.set(t, { roles, rise: ramp(t, 0, 0.7, E.outBack), lo: t >= tSec ? S.lo : null, hi: t >= tSec ? S.hi : null, mid: S.mid, sorted: null, sinkK: ramp(t, FT[fi], 0.5, E.outBack), refDist: 11 });
    arjun.set({ x: row.cellX(6) + 1.3, z: 2.5, face: -1, fade: 1, refDist: 8, nameOp: win(t, 0.2, tSec + 1, 0.3) });
    const q = t < tSec ? `the smallest number?` : status(f, P);
    text(st, chip(P, q, { size: 50 }));
    hud(st, 960, 120, win(t, 0.3, 1e9, 0.3), { ax: -50, ay: 0 });
    text(endC, chip(P, `▶ Stage: <b>Find the minimum</b>`, { size: 48, edge: P.coral, color: P.coralInk }));
    hud(endC, 960, 900, win(t, tIdx + 0.6, 1e9, 0.4), { ax: -50, ay: 0 });
  }
  return { W, frame: frame_ };
}
