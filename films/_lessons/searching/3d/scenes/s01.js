// s01 "Phone vs drawer" (cold open): morning in Grandma's courtyard. Arjun's phone jumps to P and Priya lights up in
// about two seconds; Tara reads Grandma's shuffled slips one at a time, the counter climbing toward 500 (the hook).
// Then "the storage did", and the title card.
import { E, ramp, win, lerp, clamp, camRig, studio, eyebrow, tag, hud, pin, pill, text, tara as mkTara, arjun as mkArjun } from "./lib.js";
import { cinematic, backdrop } from "./cine.js";
import { phone, drawer, statCard, chip, titleCard, CONTACTS, SLIPS } from "./home.js";
import D from "./data.js";

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }), { fogNear: 30, fogFar: 140 });
  const P = W.P, cue = info.cues, DUR = info.dur, c = (k, d = 1e9) => cue[k] ?? d;
  const brow = eyebrow(W, info.index, info.title, "Searching");
  const bd = backdrop(W, { clouds: 6, z: -8 });
  const ph = phone(W), dr = drawer(W);
  const tara = mkTara(W, { lantern: false }), arjun = mkArjun(W, { lantern: false });
  const pri = pill(W, "Priya ✓", { size: 50, color: P.foundInk, style: `border:3px solid ${P.found}` });
  const timeC = tag(W, "", { size: 40 }), slipsC = tag(W, "", { size: 40 }), q = tag(W, "", { size: 40 }), title = tag(W, titleCard(P, theme, "same question, different storage", "Searching"), { size: 40 });
  const PI = CONTACTS.indexOf("Priya");
  const PX = -3.2, PZ = -0.4, DX = 3.0, DZ = 0.6;

  const tP = c("phone", 3), tL = c("P", 5), tThere = c("there", 6.5), tG = c("grandma", 9), tRead = c("reads", 15), tAll = c("all", 20), tSame = c("same", 25), tSt = c("storage", 30), tTitle = c("title", 33);
  const cam = camRig([
    { t: 0, pos: [DX - 0.6, 2.2, DZ + 6.6], look: [DX - 1.4, 0.9, DZ + 0.9] },
    { t: tP - 0.4, pos: [PX + 1.3, 2.7, 6.4], look: [PX + 0.1, 2.4, PZ], d: 3.2 },
    { t: tG - 0.3, pos: [DX - 1.4, 3.3, 6.8], look: [DX - 0.4, 0.8, DZ + 0.4], d: 3.91 },
    { t: tSame - 0.4, pos: [0, 2.6, 9.6], look: [0, 1.3, 0.4], d: 2.0 },
    { t: tTitle - 0.6, pos: [0, 5.0, 17], look: [0, 1.8, -2], d: 3.5 },
  ]);

  function frame_(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.3 * (1 - ramp(t, 3, 10)), aperture: 0.0008, bloom: 0.4 });
    bd.set(t, { cloudFade: 0.85 });
    // the phone: idle list, then a flick to P and Priya
    const scroll = lerp(0, PI - 5, ramp(t, tL, 0.9, E.inOut));
    const found = ramp(t, tThere - 0.2, 0.4);
    ph.set({ x: PX, z: PZ, ry: 0.25, s: 0.85, scroll, hi: PI, hiK: found, letter: t > tL ? "P" : "", fade: 1 });
    pin(W, pri, ph.rowAt(PI, scroll, ph.SW / 2 + 0.15), win(t, tThere, tSame + 1.0, 0.3), { refDist: 7, ax: 0 });
    text(timeC, statCard(P, "phone", t < tThere ? `${Math.min(2, (t - tP) * (2 / Math.max(0.5, tThere - tP))).toFixed(1)} s` : "≈ 2 s", { color: t >= tThere ? P.foundInk : P.ink, edge: t >= tThere ? P.found : P.rule, size: 72 }));
    hud(timeC, 230, 300, win(t, tP, tSame + 1.5, 0.35), { ax: -50, ay: 0 });
    arjun.set({ x: PX + 1.35, z: PZ + 1.2, face: -1, fade: 1, refDist: 7, nameOp: win(t, tP - 0.3, tL + 2.5, 0.3) });

    // the drawer: Tara lifts slips one at a time
    const r0 = tRead - 0.6, per = 0.95;
    const nRead = t < r0 ? 0 : Math.floor((t - r0) / per) + 1, ph2 = t < r0 ? 0 : ((t - r0) % per) / per;
    const reading = t > r0 && t < tSame + 0.8;
    dr.set(t, { x: DX, z: DZ, fade: 1, read: reading ? Math.sin(Math.PI * clamp(ph2 * 1.15)) : 0, slipName: SLIPS[(nRead - 1 + SLIPS.length) % SLIPS.length], refDist: 7 });
    tara.set({ x: DX - 1.9, z: DZ + 0.9, face: 1, fade: 1, refDist: 7, hop: reading ? 0.03 * Math.abs(Math.sin(t * 6)) : 0, nameOp: Math.max(win(t, 0.3, tP - 0.4, 0.3), win(t, tG - 0.2, tAll + 2, 0.3)) });
    const capped = t >= tAll;
    text(slipsC, statCard(P, "slips read", capped ? `up to ${D.hookN}` : `${nRead}`, { color: capped ? P.error : P.ink, edge: capped ? P.error : P.rule, size: 72, minW: 300 }));
    hud(slipsC, 1660, 300, win(t, tRead - 0.4, tSame + 1.5, 0.35), { ax: -50, ay: 0 });
    text(q, t < tSt ? chip(P, `<span style="color:${P.coralInk}">Same question.</span> Why so slow?`, { size: 52, edge: P.coral }) : chip(P, `Same question. <span style="color:${P.coralInk}">Different storage.</span>`, { size: 52, edge: P.coral }));
    hud(q, 960, 140, win(t, tSame, tTitle - 0.4, 0.3), { ax: -50, ay: 0 });
    hud(title, 960, 470, win(t, tTitle, 1e9, 0.6), { ax: -50, ay: -50, scale: lerp(0.95, 1, ramp(t, tTitle, 2, E.out)) });
  }
  return { W, frame: frame_ };
}
