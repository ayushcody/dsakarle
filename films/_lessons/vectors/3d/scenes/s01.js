// s01 "A cousin at the door" (cold open): Tara's family flat of 4 rooms, one person per room, grey neighbours on both
// sides (someone else's memory). Cousin Meera walks up with a suitcase within the first second. Tara asks where she
// sleeps; the hook question docks top centre; "one block" over the flat, "taken" over the neighbours; title card.
import { E, ramp, win, lerp, clamp, camRig, studio, eyebrow, tag, hud, pin, text, pill, tara as mkTara, arjun as mkArjun } from "./lib.js";
import { cinematic, backdrop, sunDisc } from "./cine.js";
import { lift } from "./flats.js";
import { flat, neighbour, person, RW, RH, RD, FAMILY } from "./flats.js";


export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }));
  const P = W.P, cue = info.cues, DUR = info.dur, c = (k, d = 1e9) => cue[k] ?? d;
  const brow = eyebrow(W, info.index, info.title, "Dynamic arrays");
  const bd = backdrop(W, { seed: 31 });
  const sun = sunDisc(W);
  const X0 = -3, home = flat(W, 4), nl = neighbour(W), nr = neighbour(W);
  const T = mkTara(W), A = mkArjun(W, { name: "Arjun" });
  const par = FAMILY.map((col) => person(W, col));
  const meera = person(W, "#A0567A", { name: "Meera" });
  const block = pill(W, "one block: 4 rooms", { size: 46, color: P.coralInk });
  const q = tag(W, "", { size: 40 });
  const title = tag(W, `<div style="text-align:center"><div style="font-size:30px;font-weight:600;letter-spacing:0.14em;text-transform:uppercase;color:${P.ink3}">today's lesson</div><div style="font-family:Fraunces,Georgia,serif;font-size:112px;font-weight:600;letter-spacing:-0.02em;color:${P.ink};text-shadow:0 2px 24px ${theme === "dark" ? "rgba(0,0,0,.6)" : "rgba(255,255,255,.75)"}">Dynamic Arrays</div></div>`, { size: 40 });
  const hx = (i) => X0 + (i + 0.5) * RW, door = RD / 2 + 0.45;

  const cam = camRig([
    { t: 0, pos: [3.5, 2.6, 10.5], look: [0.6, 1.1, 0] },
    { t: 0.2, pos: [1.2, 2.3, 9.2], look: [0.2, 1.1, 0.5], d: c("knock", 9) - 0.2 },
    { t: c("tara", 14) - 0.5, pos: [hx(0) + 1.6, 1.5, 6.6], look: [hx(1) + 0.2, 0.9, 1], d: 2.2 },
    { t: c("python", 22) - 0.4, pos: [0, 4.2, 14.5], look: [0, 1.2, 0], d: 3 },
    { t: c("title", 40) - 1.2, pos: [0, 5.2, 16.5], look: [0, 2.2, 0], d: 3 },
  ]);

  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.35, aperture: 0.0006, bloom: 0.45 }); lift(W);
    sun.set({ k: 0.6, x: -22, y: 12, z: -70 }); bd.set(t, { cloudFade: 0.8 });
    // the family flat (lit windows: every room taken) and the neighbours on both sides
    home.set({ x0: X0, z: 0, occ: [1, 1, 1, 1], glow: 0.35 });
    const nOp = win(t, c("else", 30) - 0.2, c("title", 1e9) - 0.6, 0.4);
    nl.set({ x0: X0 - 3 * RW - 0.35, labelOp: Math.max(win(t, c("sides", 6), c("knock", 9), 0.4), nOp) });
    nr.set({ x0: X0 + 4 * RW + 0.35, labelOp: Math.max(win(t, c("sides", 6), c("knock", 9), 0.4), nOp) });
    // one person at each door: Tara, Arjun and the parents
    T.set({ x: hx(0), z: door, fade: 1, glow: 0.6, refDist: 10, nameOp: 1 });
    A.set({ x: hx(1), z: door, fade: 1, glow: 0.6, refDist: 10, nameOp: 1, face: -1 });
    par.forEach((p, i) => p.set({ x: hx(i + 2), z: door, face: i ? -1 : 1 }));
    // Meera walks up the lane with her suitcase from the first second, and stops at the door
    const mk = ramp(t, 0.05, 2.2, E.out), mk2 = ramp(t, c("knock", 8) - 0.6, 1.2, E.inOut);
    const mx = lerp(lerp(hx(3) + 5.5, hx(3) + 2.3, mk), hx(3) + 1.5, mk2);
    meera.set({ x: mx, z: door + 0.9, hop: (mk < 1 || (mk2 > 0 && mk2 < 1)) ? Math.abs(Math.sin(t * 7)) * 0.06 : 0, face: -1, case: true, nameOp: ramp(t, c("meera", 9), 0.4), refDist: 10 });
    // the hook: one block, and the next door is taken
    pin(W, block, [X0 + 2 * RW, RH + 0.75, 0], win(t, c("block", 1e9), c("title", 1e9) - 0.6, 0.4), { refDist: 13 });
    const qk = win(t, c("where", 1e9) - 0.1, c("title", 1e9) - 0.3, 0.4);
    text(q, `<div style="text-align:center;background:${P.raised};border:2px solid ${P.coral};border-radius:18px;padding:16px 36px;box-shadow:0 18px 50px rgba(0,0,0,.18);font-size:58px;font-weight:650;color:${P.ink}">Where does the new item go?</div>`);
    hud(q, 960, 140, qk, { ax: -50, ay: 0 });
    hud(title, 960, 150, win(t, c("title", 1e9), 1e9, 0.6), { ax: -50, ay: 0, scale: lerp(0.95, 1, ramp(t, c("title", 1e9), 2, E.out)) });
  }
  return { W, frame };
}
