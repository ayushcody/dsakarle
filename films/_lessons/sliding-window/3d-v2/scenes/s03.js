// s03 "The train window" (SIGNATURE): inside the cut-away carriage, numbered trees glide past the coral window.
// Trees carry Auntie's hours 5..14 (code/examples.json hours); the window holds hours 8-10 = 10 14 11 = 35, then slides
// three times: +9 -10 = 34, +7 -14 = 27, +8 -11 = 24 (sigSums). Tara watches the back edge, Arjun the front.
import { E, ramp, win, lerp, clamp, camRig, studio, eyebrow, tag, hud, text, frame, tara, arjun } from "./lib.js";
import { cinematic } from "./cine.js";
import { carriage, track, scenery, numTrees, screenX, seat, CAR, statCard, panel } from "./rail.js";
import D from "./data.js";

const H0 = 5;                                  // first tree = hour 5
const VALS = D.hours.slice(H0, 15);            // 8 5 6 10 14 11 9 7 8 13
const START = 3;                               // the window first holds trees 3..5 (hours 8-10)

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }), { fogNear: 40, fogFar: 160 });
  const P = W.P, cue = info.cues, DUR = info.dur;
  const c = (k, d) => cue[k] ?? d;
  const brow = eyebrow(W, info.index, info.title);
  const WX = 1.8, ZW = -CAR.ZW / 2;               // hero window spans x -1.8..1.8 on the far wall
  const car = carriage(W, { len: 12, windows: [[-5.4, -3.6], [-WX, WX], [3.6, 5.4]], interior: true, benches: [-2.75, 2.75] });
  const rails = track(W, {});
  const scen = scenery(W, { n: 40, z0: -8, z1: -24, poles: 0, seed: 7 });
  const CAMZ = 5.6, ZT = -5.6, ratio = (CAMZ - ZT) / (CAMZ - ZW);
  const S = (2 * WX * ratio) / 3;
  const trees = numTrees(W, VALS, { S, z: ZT, x0: 0, s: 1.25, labelY: 2.2 });
  const rim = frame(W, { r: 0.1 });
  const T = tara(W, { lantern: false }), A = arjun(W, { lantern: false });
  const total = tag(W, "", { size: 40 });
  const plus = tag(W, "", { font: "mono", size: 84, weight: 800, color: P.indigo });
  const minus = tag(W, "", { font: "mono", size: 84, weight: 800, color: P.teal });
  const click = tag(W, "", { size: 40 });
  const edgeF = tag(W, "front edge", { size: 44, weight: 650, color: P.ink, style: `background:${P.raised};border:3px solid ${P.indigo};border-radius:999px;padding:6px 22px` });
  const edgeB = tag(W, "back edge", { size: 44, weight: 650, color: P.ink, style: `background:${P.raised};border:3px solid ${P.teal};border-radius:999px;padding:6px 22px` });

  // window state k: holds trees START+k .. START+k+2; the middle tree sits at world x = 0
  const shiftOf = (k) => (START + k + 1) * S;
  const SL = 1.6;                                   // a slide takes 1.6 s; its middle is when a tree crosses each edge
  const t1 = c("enter", 8), s1 = c("came", 30) - SL / 2, s2 = Math.max(s1 + SL + 0.2, c("again1", 36) - 0.2), s3 = Math.max(s2 + SL + 0.2, c("again2", 38) - 0.1);
  const keys = [[0, shiftOf(-2.2)], [t1 - SL / 2, shiftOf(-1)], [t1 + SL / 2, shiftOf(0)], [s1, shiftOf(0)], [s1 + SL, shiftOf(1)], [s2, shiftOf(1)], [s2 + SL, shiftOf(2)], [s3, shiftOf(2)], [s3 + SL, shiftOf(3)], [Math.max(DUR, s3 + SL + 1), shiftOf(3.25)]];
  const shiftAt = (t) => {
    for (let i = 1; i < keys.length; i++) if (t < keys[i][0]) { const [a, va] = keys[i - 1], [b, vb] = keys[i]; return lerp(va, vb, E.inOutSine(clamp((t - a) / (b - a)))); }
    return keys[keys.length - 1][1];
  };
  // the three counted slides: [mid time, value in, value out, new total]
  const SLIDES = [[s1 + SL / 2, VALS[START + 3], VALS[START], D.sigSums[1]], [s2 + SL / 2, VALS[START + 4], VALS[START + 1], D.sigSums[2]], [s3 + SL / 2, VALS[START + 5], VALS[START + 2], D.sigSums[3]]];

  const cam = camRig([
    { t: 0, pos: [-4.2, 3.1, 7.8], look: [-0.6, 2.0, -1.6] },
    { t: 0.3, pos: [-2.4, 2.8, 6.8], look: [-0.3, 2.1, -1.6], d: Math.max(2, c("middle", 14) - 1) },
    { t: c("orders", 22) - 0.8, pos: [0, 2.45, CAMZ], look: [0, 2.3, -3], d: 2.2 },
    { t: c("never", 40) - 0.4, pos: [0, 2.6, CAMZ + 0.9], look: [0, 2.2, -3], d: 2.4 },
  ]);

  function frame_(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.45, aperture: 0.0004, bloom: 0.4 });
    const shift = shiftAt(t);
    car.set({ x: 0, near: 0 }); rails.set({ shift });
    scen.set(shift, {});
    // the coral rails are the window itself
    const rimK = ramp(t, c("window", 1), 0.9, E.outBack);
    rim.set({ fade: clamp(rimK), x0: -WX, x1: WX, y: CAR.SILL - 0.02, h: CAR.TOP - CAR.SILL + 0.06, z: ZW + 0.06, d: 0.02, glass: 0.0 });
    // window edges on screen, at the trees' depth
    const sxL = screenX(W, [-WX, 2.3, ZW]), sxR = screenX(W, [WX, 2.3, ZW]);
    const numK = ramp(t, c("orders", 22), 0.6);
    const midK = win(t, c("middle", 14), c("arjun", 18), 0.4);
    trees.set(shift, {
      op: (i, x) => { const sx = screenX(W, [x, 2.2, ZT + 0.6]); return numK * clamp((sx - sxL - 30) / 50) * clamp((sxR - 30 - sx) / 50); },
      pop: (i) => Math.max(...SLIDES.map(([m], j) => (i === START + 3 + j ? Math.sin(Math.PI * clamp((t - m) / 0.8)) : 0)), midK * (Math.abs(trees.X(i, shift)) < S * 0.6 ? 1 : 0)),
      color: (i) => (midK > 0.5 && Math.abs(trees.X(i, shift)) < S * 0.6 ? P.coralInk : null),
    });
    // Tara at the back edge, Arjun at the front edge, turned to each other and the window
    const talkA = Math.max(0, Math.sin((t - c("arjun", 18)) * 9)) * win(t, c("arjun", 18), c("arjun", 18) + 3, 0.2);
    seat(T, { x: -WX - 0.45, y: CAR.FY + 0.33, z: ZW + 0.85, scale: 1.55, ry: 0.75, refDist: 7, nameOp: 1 });
    seat(A, { x: WX + 0.45, y: CAR.FY + 0.33 + 0.05 * talkA, z: ZW + 0.85, scale: 1.65, ry: -0.75, refDist: 7, nameOp: 1 });
    // edge labels while the idea is named
    hud(edgeF, sxR, 300, win(t, c("enter", 8) - 0.6, c("orders", 22) - 0.4, 0.3), { ax: -50, ay: -50 });
    hud(edgeB, sxL, 300, win(t, c("back", 10) - 0.4, c("orders", 22) - 0.4, 0.3), { ax: -50, ay: -50 });
    // the running total and the + / − pops
    let tot = D.sigSums[0], pi = -1;
    SLIDES.forEach(([m, , , v], j) => { if (t >= m) { tot = v; pi = j; } });
    const totK = win(t, c("total", 26), DUR - 0.5, 0.4);
    const bumpK = pi >= 0 ? Math.sin(Math.PI * clamp((t - SLIDES[pi][0]) / 0.5)) : 0;
    text(total, statCard(P, "window total", tot, { size: 96, edge: P.coral, bw: 3 }));
    hud(total, 960, 120, totK, { ax: -50, ay: 0, scale: 1 + 0.08 * bumpK });
    let pv = "", mv = "", pk = 0;
    SLIDES.forEach(([m, vin, vout]) => { const k = win(t, m - 0.35, m + 1.4, 0.25); if (k > pk) { pk = k; pv = `+${vin}`; mv = `−${vout}`; } });
    text(plus, `<span style="background:${P.raised};border:3px solid ${P.indigo};border-radius:14px;padding:0 16px">${pv}</span>`);
    text(minus, `<span style="background:${P.raised};border:3px solid ${P.teal};border-radius:14px;padding:0 16px">${mv}</span>`);
    hud(plus, sxR + 30, 330 - 40 * pk, pk, { ax: 0, ay: -50 });
    hud(minus, sxL - 30, 330 - 40 * pk, pk, { ax: -100, ay: -50 });
    // the click sentence
    text(click, panel(P, `<div style="font-size:54px;font-weight:700;color:${P.ink}">Never recompute the window.</div><div style="font-size:44px;font-weight:600;color:${P.ink2};margin-top:6px"><span style="color:${P.indigo}">+ what came in</span> &nbsp;·&nbsp; <span style="color:${P.teal}">− what left</span></div>`, { edge: P.coral }));
    hud(click, 960, 1010, win(t, c("never", 40), DUR - 0.4, 0.5), { ax: -50, ay: -100, scale: lerp(0.96, 1, ramp(t, c("never", 40), 0.6, E.out)) });
  }
  return { W, frame: frame_ };
}
