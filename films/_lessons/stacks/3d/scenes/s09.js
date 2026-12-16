// s09 "Three traps" (dusk; the lanterns come on). Each mistake fails in error red, then the fix in found green.
//  1 pop on an empty pile: underflow (Python and Java throw an error, C++ is undefined: template.notes[1]); fix: check empty first
//  2 peek vs pop: peek lifts 3 and puts it back; pop takes it away
//  3 leftover openers: "(()" (code/examples.json leftover) leaves one "(" on the pile: false; valid = empty at the end
import { E, ramp, win, lerp, clamp, camRig, studio, eyebrow, tag, hud, pin, text, pill, arjun, THREE } from "./lib.js";
import { cinematic, backdrop } from "./cine.js";
import { canteen, noLantern } from "./world.js";
import { stackPic, shudder } from "./stackpic.js";
import D from "./data.js";

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }));
  const P = W.P, cue = info.cues, DUR = info.dur, c = (k, d) => cue[k] ?? d;
  const brow = eyebrow(W, info.index, info.title, "Stacks");
  const bd = backdrop(W, { z: -9 });
  const cant = canteen(W);
  const SX = 0.6, SZ = 4.4;
  const sp = stackPic(W, { cap: 3, x: SX, z: SZ, w: 2.0, h: 0.62, gap: 0.08 });
  const ar = noLantern(arjun(W), true);
  const n9 = sp.slab("9"), n3 = sp.slab("3");
  const LO = D.leftover.s;                       // "(()"
  const b0 = sp.slab(LO[0], { size: 84 }), b1 = sp.slab(LO[1], { size: 84 }), b2 = sp.slab(LO[2], { size: 84 });
  const trap = tag(W, "", { size: 40 });
  const bad = pill(W, "", { size: 48, color: P.error, style: `border:2px solid ${P.error}` });
  const good = pill(W, "", { size: 48, color: P.foundInk, style: `border:2px solid ${P.found}` });
  const strip = tag(W, "", { size: 40 });
  const flashMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(P.error), transparent: true, depthWrite: false });
  const flash = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.04, 1.1), flashMat); W.scene.add(flash);

  const T = { ask: c("ask", 1), first: c("first", 4), langs: c("langs", 6), check: c("check", 10), second: c("second", 13), peek: c("peekOnly", 15), pop: c("popTakes", 17),
    third: c("third", 19), never: c("never", 23), no: c("false", 25), valid: c("valid", 27) };
  const cam = camRig([
    { t: 0, pos: [-0.8, 2.6, 11.6], look: [-0.4, 1.0, SZ] },
    { t: T.first - 0.3, pos: [0.4, 2.9, 11.4], look: [0.4, 1.1, SZ], d: 2 },
    { t: T.second - 0.3, pos: [1.2, 2.8, 11.0], look: [0.9, 1.2, SZ], d: 2 },
    { t: T.third - 0.3, pos: [0.8, 3.2, 12.0], look: [0.6, 1.2, SZ], d: 2 },
  ]);

  function frame_(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const dusk = ramp(t, 0, 6, E.inOutSine);
    W.mood({ sun: lerp(0.6, 0.9, dusk), storm: 0.15 * dusk, aperture: 0.0022, bloom: 0.55 });
    bd.set(t, { dark: 0.2 * dusk, glow: 0.6 * dusk });
    cant.set(t, { glow: lerp(0.4, 1, dusk), laptop: 0 });
    const phase = t < T.second - 0.2 ? 1 : t < T.third - 0.2 ? 2 : 3;

    // 1: Arjun pops the empty pile
    const reach = Math.sin(Math.PI * clamp((t - T.ask - 0.4) / 1.2));
    ar.set({ x: SX - 2.4 + 0.25 * reach, z: SZ + 0.4, scale: 1.7, fade: win(t, 0, T.second, 0.4), glow: 1, refDist: 9, hop: 0.05 * reach });
    const fk = Math.max(0, Math.sin(Math.PI * clamp((t - T.first) / 0.9)));
    flash.visible = fk > 0.01 && phase === 1; flash.position.set(SX, 0.1, SZ); flashMat.opacity = 0.7 * fk;
    const fixed1 = t >= T.check;
    // 2: peek vs pop on 9, 3
    const in2 = ramp(t, T.second - 0.2, 0.5, E.outBack) * (1 - ramp(t, T.third - 0.3, 0.4));
    const peekK = Math.sin(Math.PI * clamp((t - T.peek) / 1.4)), popK = ramp(t, T.pop + 0.2, 0.8, E.inOut);
    n9.set({ x: SX, y: sp.slotY(0) + (1 - in2) * 1, z: SZ, fade: in2, tintK: 0, edge: popK > 0.5 ? P.coral : P.edge, color: popK > 0.5 ? P.coralInk : P.ink, refDist: 10 });
    n3.set({ x: SX + popK * 2.8, y: sp.slotY(1) + (1 - in2) * 1 + 0.45 * peekK + Math.sin(Math.PI * popK) * 0.5, z: SZ, fade: in2 * (1 - ramp(t, T.pop + 1.6, 0.4)),
      tint: P.found, tintK: peekK > 0.2 ? 0.25 : 0, edge: P.coral, color: P.coralInk, refDist: 10 });
    // 3: "(()" leaves one opener
    const lo = D.leftover.log, at = [T.third + 0.6, T.third + 1.3, T.third + 2.1];
    const k0 = ramp(t, at[0], 0.4, E.outBack), k1 = ramp(t, at[1], 0.4, E.outBack), m2 = ramp(t, at[2], 0.4, E.in), lift = ramp(t, at[2] + 0.45, 0.9, E.in);
    const redK = win(t, T.never, T.valid - 0.1, 0.2), sh = shudder(t, T.never, 0.07, 0.8);
    const on3 = phase === 3 ? 1 : 0;
    b0.set({ x: SX + sh, y: sp.slotY(0) + (1 - k0) * 1.2, z: SZ, fade: on3 * k0, tint: P.error, tintK: 0.5 * redK, edge: redK > 0 ? P.error : P.coral, color: redK > 0.5 ? "#FFFFFF" : P.coralInk, refDist: 10 });
    b1.set({ x: SX, y: lerp(sp.slotY(1) + 1.2, sp.slotY(1), k1) + lift * 3, z: SZ, fade: on3 * k1 * (1 - lift), tint: P.found, tintK: 0.4 * m2, edge: m2 > 0 ? P.found : P.coral, refDist: 10 });
    b2.set({ x: SX, y: lerp(sp.slotY(2) + 1.2, sp.slotY(2), m2) + lift * 3, z: SZ, fade: on3 * ramp(t, at[2] - 0.5, 0.3) * (1 - lift), tint: P.found, tintK: 0.4 * m2, edge: P.found, refDist: 10 });
    const n = phase === 2 ? (popK > 0.5 ? 1 : 2) * (in2 > 0.5 ? 1 : 0) : phase === 3 ? (k0 > 0.5 ? 1 : 0) + (k1 > 0.5 && lift < 0.5 ? 1 : 0) : 0;
    const okK = ramp(t, T.valid, 0.5);
    sp.set({ fade: 1, dx: sh * 0.7, n, top: n - 1, topOp: n > 0 ? 1 : 0, idxOp: 0.7, refDist: 10, wallColor: (phase === 1 && !fixed1 && t > T.first) || redK > 0.5 ? P.error : fixed1 && phase === 1 ? P.found : undefined });

    // labels: one red, one green, docked beside the pile
    const L = [[T.first, T.check, "underflow: nothing to pop", T.check, T.second - 0.3, "check: is it empty?"],
      [T.peek, T.pop - 0.1, "", T.peek, T.third - 0.3, ""],
      [T.never, T.valid, "1 opener left: false", T.valid, 1e9, "valid = empty at the end"]][phase - 1];
    text(bad, phase === 2 ? "pop: 3 is removed" : L[2]);
    text(good, phase === 2 ? "peek: 3 stays" : L[5]);
    const badOp = phase === 2 ? win(t, T.pop + 0.2, T.third - 0.3, 0.3) : win(t, L[0], L[1], 0.3);
    const goodOp = phase === 2 ? win(t, T.peek, T.pop + 0.1, 0.3) : win(t, L[3], L[4], 0.3);
    hud(bad, 960, 880, badOp, { ax: -50, ay: -50 });
    hud(good, 960, 972, goodOp, { ax: -50, ay: -50 });
    // which trap (top left, under the eyebrow), and the languages note in trap 1
    const names = ["pop on an empty stack", "peek vs pop", "openers left at the end"];
    text(trap, `<div style="background:${P.raised};border:2px solid ${P.rule};border-radius:16px;padding:10px 30px;box-shadow:0 18px 50px rgba(0,0,0,.16)"><span style="font-family:'JetBrains Mono',monospace;font-size:52px;font-weight:700;color:${P.error};margin-right:18px">trap ${phase}</span><span style="font-size:48px;font-weight:650;color:${P.ink}">${names[phase - 1]}</span>${phase === 1 && t >= T.langs ? `<div style="font-size:40px;font-weight:600;color:${P.ink2};margin-top:6px">Python, Java: error · C++: undefined</div>` : ""}</div>`);
    hud(trap, 960, 120, win(t, T.first - 0.3, 1e9, 0.3), { ax: -50, ay: 0 });
    // the bracket string in trap 3
    text(strip, `<div style="display:flex;gap:12px;background:${P.raised};border:2px solid ${P.rule};border-radius:16px;padding:10px 18px">${[...LO].map((ch, i) => `<div style="width:86px;height:100px;border:3px solid ${redK > 0 && i === 0 ? P.error : t >= at[Math.min(i, 2)] ? (i === 0 ? P.coral : P.found) : P.rule};border-radius:12px;display:flex;align-items:center;justify-content:center;font-family:'JetBrains Mono',monospace;font-size:76px;font-weight:700;color:${P.ink}">${ch}</div>`).join("")}</div>`);
    hud(strip, 300, 560, phase === 3 ? win(t, T.third, 1e9, 0.3) : 0, { ax: -50, ay: -50 });
  }
  return { W, frame: frame_ };
}
