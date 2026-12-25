// s01 "The word contest" (cold open): morning in the hill village. The notice board, under swaying bunting, has a new
// poster: a word contest, "same backwards?". Two entries are pinned: "Racecar!" and "race car" (the lesson's hook).
// The junk (capital, "!", the space) is circled in coral as the rules name it. Tara steps up with her question.
// Then the title card "Strings" and the promise: no copies.
import { E, ramp, win, lerp, clamp, bump, camRig, studio, eyebrow, tag, hud, pin, text, card, tara } from "./lib.js";
import { cinematic, backdrop } from "./cine.js";
import { noticeBoard, bunting, isDark , ground } from "./tiles.js";

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }));
  ground(W);
  const P = W.P, cue = info.cues, DUR = info.dur;
  const c = (k, d = 1e9) => cue[k] ?? d;
  const brow = eyebrow(W, info.index, info.title, "Strings");
  const bd = backdrop(W, { cx: 0, z: -9, seed: 31 });
  const nb = noticeBoard(W, { w: 10, h: 4.8, base: 1.0 });
  const flags = bunting(W, [-5.4, 7.15, 0.3], [5.4, 7.15, 0.3], { n: 13, sag: 0.5 });
  const flags2 = bunting(W, [-14, 6.2, -2.5], [-5.4, 6.9, 0.2], { n: 9, sag: 0.8 });
  const T = tara(W, { refDist: 11 });
  const paper = isDark(W) ? "#EDE4D3" : "#FFFDF7", inkP = "#1C1917";
  const sheets = [card(W, { color: paper }), card(W, { color: paper }), card(W, { color: paper })];
  const head = tag(W, `<div style="text-align:center;font-family:Fraunces,Georgia,serif;color:${inkP}"><div style="font-size:34px;font-weight:650;letter-spacing:0.16em;text-transform:uppercase;color:#A83A1D">Word contest</div><div style="font-size:76px;font-weight:600;letter-spacing:-0.01em">Same backwards?</div></div>`, { size: 76 });
  const entry = (i) => tag(W, "", { font: "sans", size: 104, weight: 700, color: inkP });
  const e1 = entry(0), e2 = entry(1);
  const rule = tag(W, "", { size: 46 });
  const title = tag(W, `<div style="text-align:center;background:${isDark(W) ? "rgba(27,26,24,.94)" : "rgba(255,253,247,.96)"};border-radius:26px;padding:18px 70px 26px;box-shadow:0 24px 60px rgba(0,0,0,.25)"><div style="font-size:30px;font-weight:600;letter-spacing:0.14em;text-transform:uppercase;color:${P.ink3}">a DSA Karle lesson</div><div style="font-family:Fraunces,Georgia,serif;font-size:120px;font-weight:600;letter-spacing:-0.02em;color:${P.ink};text-shadow:0 2px 24px ${isDark(W) ? "rgba(0,0,0,.6)" : "rgba(255,255,255,.75)"}">Strings</div></div>`, { size: 40 });
  const promise = tag(W, "", { size: 48 });

  const cam = camRig([
    { t: 0, pos: [-1.4, 4.4, 10.4], look: [-0.9, 4.1, 0] },
    { t: 0.1, pos: [-0.6, 4.5, 9.0], look: [-0.4, 4.2, 0], d: c("two", 10) - 0.8 },
    { t: c("two", 10) - 0.6, pos: [0, 3.9, 10.6], look: [0, 3.5, 0], d: 2.2 },
    { t: c("tara", 24) - 0.8, pos: [-1.3, 3.4, 12.6], look: [-1.0, 2.9, 0.4], d: 2.2 },
    { t: c("hold", 30) - 0.2, pos: [0, 3.6, 15.5], look: [0, 3.2, 0], d: 4 },
  ]);
  const circ = (s, k) => `<span style="position:relative;display:inline-block">${s}<span style="position:absolute;left:50%;top:52%;width:${s === "&nbsp;" ? 70 : 84}px;height:120px;transform:translate(-50%,-50%) scale(${(0.6 + 0.4 * k).toFixed(2)});border:6px solid ${P.coral};border-radius:50%;opacity:${k.toFixed(2)}"></span></span>`;

  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t); brow(t, DUR);
    W.mood({ sun: 0.25 * (1 - ramp(t, 3, 6)), aperture: 0.0007, bloom: 0.45 });
    bd.set(t, { cloudFade: 0.9 }); nb.set({ z: -0.2 }); flags.set(t, { fade: 1 }); flags2.set(t, { fade: 1 });

    // the poster is already up at t=0; the two entries are pinned on "two entries"
    const pin1 = ramp(t, c("two", 6) - 0.1, 0.6, E.outBack), pin2 = ramp(t, c("two", 6) + 0.4, 0.6, E.outBack);
    const p0 = ramp(t, 0, 0.5, E.outBack);
    sheets[0].set({ x: 0, y: 4.85 + (1 - p0) * 0.4, z: 0.0, w: 5.8, h: 1.45, d: 0.04, rz: 0.04 * (1 - p0) });
    sheets[1].set({ x: -2.35, y: 2.55 + (1 - pin1) * 0.6, z: 0.02, w: 4.3, h: 1.75, d: 0.04, rz: 0.03, fade: pin1 });
    sheets[2].set({ x: 2.45, y: 2.45 + (1 - pin2) * 0.6, z: 0.02, w: 4.3, h: 1.75, d: 0.04, rz: -0.025, fade: pin2 });
    pin(W, head, [0, 4.85, 0.1], ramp(t, 0, 0.5), { refDist: 11 });
    // the junk gets circled as the narration names it
    const kBang = ramp(t, c("bang", 9), 0.5, E.outBack), kSpace = ramp(t, c("space", 11), 0.5, E.outBack), kCap = ramp(t, c("rules", 16), 0.5, E.outBack);
    const capR = (ch) => `<span style="color:${kCap > 0.5 ? P.coralInk : inkP};${kCap > 0.5 ? `text-decoration:underline;text-decoration-color:${P.coral};text-decoration-thickness:6px;text-underline-offset:10px` : ""}">${ch}</span>`;
    text(e1, `${capR("R")}acecar${circ("!", kBang)}`);
    text(e2, `race${circ("&nbsp;", kSpace)}car`);
    pin(W, e1, [-2.35, 2.55 + (1 - pin1) * 0.6, 0.1], pin1, { refDist: 11 });
    pin(W, e2, [2.45, 2.45 + (1 - pin2) * 0.6, 0.1], pin2, { refDist: 11 });
    text(rule, `<div style="background:${P.raised};border:3px solid ${P.coral};border-radius:18px;padding:12px 32px;font-weight:650;color:${P.ink};box-shadow:0 14px 40px rgba(0,0,0,.2)">Capitals, spaces, punctuation: <span style="color:${P.coralInk}">don't count</span></div>`);
    hud(rule, 960, 930, win(t, c("rules", 16), c("tara", 24) - 0.3, 0.4), { ax: -50, ay: -100 });

    // Tara steps up to the board
    // Tara is there from the start, reading the poster; she steps closer when she speaks
    const tk = ramp(t, c("tara", 24) - 1.0, 1.1, E.out), arrive = ramp(t, 0, 1.4, E.out);
    T.set({ x: lerp(-6.8, -5.3, arrive) + 0.4 * tk, z: 1.8, scale: 2.2, face: 1, hop: Math.abs(Math.sin(t * 7)) * 0.07 * ((arrive > 0 && arrive < 1) || (tk > 0 && tk < 1) ? 1 : 0) + 0.1 * bump(t, c("bang", 13) + 0.2, 0.4), fade: 1, glow: 0.2, nameOp: win(t, c("tara", 24) - 0.6, 1e9, 0.4) });

    // title + promise
    hud(title, 960, 150, win(t, c("title", 34), 1e9, 0.6), { ax: -50, ay: 0, scale: lerp(0.95, 1, ramp(t, c("title", 34), 2, E.out)) });
    text(promise, `<div style="background:${P.raised};border:3px solid ${P.found};border-radius:18px;padding:12px 34px;font-weight:650;color:${P.ink};box-shadow:0 14px 40px rgba(0,0,0,.2)">Check it with <span style="color:${P.foundInk}">no copies</span></div>`);
    hud(promise, 960, 930, win(t, c("nocopy", 31), 1e9, 0.4), { ax: -50, ay: -100, scale: 1 + 0.05 * bump(t, c("nocopy", 31), 0.5) });
  }
  return { W, frame };
}
