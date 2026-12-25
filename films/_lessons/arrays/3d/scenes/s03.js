// s03 "The locker corridor": same-width lockers bolted side by side, numbered from 0 at the door. Tara walks 7 widths
// (a glowing tape measure) and locker 7 opens. The formula: door + number × width. Then the SIGNATURE: from the door,
// "one jump" is a CUT, straight to locker 3; back at the door, the same "one multiply, one add" and the same cut lands on
// locker 7,342. Both bars fill in the same time. (It used to be a flight: a whip round to the corridor, then a rush down
// 7,342 lockers in 1.5 s. Its locker edges and floor lines strobed and crawled the wrong way: the "warping lines".)
import { E, ramp, win, lerp, clamp, camRig, studio, eyebrow, tag, hud, pin, text, v3, tara as mkTara, pill } from "./lib.js";
import { cinematic, cloudField } from "./cine.js";
import { corridor, tape, card2, mono, cap, LW, follow } from "./world.js";
import D from "./data.js";

const fmt = (n) => n.toLocaleString("en-US");

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }), { fogNear: 16, fogFar: 80 });
  const P = W.P, cue = info.cues, DUR = info.dur, c = (k, d) => cue[k] ?? d;
  const brow = eyebrow(W, info.index, info.title, "Arrays");
  const cor = corridor(W, { n: D.corridor.n });
  const clouds = cloudField(W, 6, 4);
  const tm = tape(W);
  const fol = follow(W);
  const tara = mkTara(W, { size: 40 });
  const formula = card2(W), watch = card2(W, { size: 40 }), click = card2(W);
  const width = pill(W, "1 width", { color: P.coralInk });
  const GOAL = D.corridor.goal, NEAR = D.corridor.near, K7 = 7;

  // ---- timing
  const tWalk = c("walk", 14), tThere = c("there", 17);
  const tThree = c("three", 40), tNow = c("now", 46), tSame = c("same", 52);
  const tLook = c("watchw", c("watch", 36) + 0.6) - 0.15;                    // cut to the door on "Watch."
  const tM1 = c("mult1", tThree + 1), tJ1 = c("jump1", tThree + 2.4) + 0.2;  // "one multiply ... one jump": cut to locker 3
  const tBack = tNow + 0.4;                                                 // "Now," : cut back to the door
  const tM2 = c("mult2", tNow + 3.3), tJ2 = c("jump2", tNow + 4.7) + 0.2;    // the same for locker 7,342

  // ---- camera: authored shots; the signature is three cuts with a slow push-in at the door between them
  const front = (k) => ({ pos: [k * LW, 1.5, 3.35], look: [k * LW, 1.45, 0] });
  const door = { pos: [-0.95, 1.55, 3.0], look: [14, 1.15, 0.4] }, doorIn = { pos: [-0.5, 1.55, 3.0], look: [14.5, 1.15, 0.4] };
  const cam = camRig([
    { t: 0, pos: [3.0, 2.2, 9.8], look: [2.6, 1.0, 0.8] },
    { t: tWalk - 0.6, pos: [3.4, 2.1, 10.0], look: [3.3, 0.95, 0.8], d: 2.2 },
    { t: tThere - 0.2, pos: [7.6, 1.7, 6.0], look: [6.6, 1.1, 0.6], d: 2.2 },
    { t: c("formula", 20) - 0.3, pos: [3.6, 2.1, 8.8], look: [3.4, 0.9, 0.6], d: 2.4 },
    { t: c("tara", 28) - 0.3, pos: [6.9, 1.6, 5.6], look: [6.45, 1.1, 1.8], d: 2.2 },
    { t: tLook, cut: true, ...door },
    { t: tLook, ...doorIn, d: Math.max(1, tJ1 - tLook) },
    { t: tJ1, cut: true, ...front(NEAR) },
    { t: tBack, cut: true, ...door },
    { t: tBack, ...doorIn, d: Math.max(1, tJ2 - tBack) },
    { t: tJ2, cut: true, ...front(GOAL) },
    // then a slow pull back to show the neighbours: slide right to the middle of the gap between the pillars at
    // GOAL + 0.5 and GOAL + 3.5, then back out through it (straight back went through a pillar: a beige flash)
    { t: tSame + 0.6, pos: [GOAL * LW + 2.0, 1.55, 3.35], look: [GOAL * LW + 0.3, 1.42, 0.05], d: 3.0 },
    { t: tSame + 2.4, pos: [GOAL * LW + 2.0, 1.9, 6.2], look: [GOAL * LW + 0.2, 1.35, 0.2], d: 3.0 },
  ]);
  const inSig = (t) => t >= tLook;

  function frame_(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t); fol(cm.pos.x);
    brow(t, DUR);
    W.mood({ sun: 0.35, aperture: 0.0005, bloom: 0.5 });
    clouds.set(t, { fade: 0.8, y: 11, x0: cm.pos.x - 30, x1: cm.pos.x + 40, z0: -30, z1: -14, wind: 0.25, scale: 1.4 });

    // ---- heroes: locker 7 opens on "she is there"; in the signature locker 3, then 7,342, each on its cut
    const sig = inSig(t);
    const heroes = [];
    if (!sig) heroes.push({ k: K7, open: ramp(t, tThere, 0.7, E.outBack) * (1 - ramp(t, c("watch", 36) - 0.6, 0.5)), glow: win(t, tThere - 0.1, c("watch", 36) - 0.4, 0.3) });
    else {
      heroes.push({ k: NEAR, open: ramp(t, tJ1 + 0.1, 0.6, E.outBack), glow: win(t, tJ1, 1e9, 0.3) });
      heroes.push({ k: GOAL, open: ramp(t, tJ2 + 0.1, 0.6, E.outBack), glow: ramp(t, tJ2, 0.3) });
    }
    // number labels: around whatever the camera faces
    const lx = Math.max(0, Math.round(cm.look.x < cm.pos.x + 2 ? cm.look.x : cm.pos.x));
    const corridorView = cm.look.x > cm.pos.x + 4;
    const lab = corridorView
      ? { from: Math.max(0, Math.round(cm.pos.x) + 1), to: Math.round(cm.pos.x) + 6, refDist: 5, opOf: (k) => clamp(1.6 - (k - cm.pos.x) / 5) }
      : { from: lx - 5, to: lx + 5, refDist: 6 };
    const hot = [];
    if (!sig && t >= tThere) hot.push(K7);
    if (sig && t >= tJ1) hot.push(NEAR);
    if (sig && t >= tJ2) hot.push(GOAL);
    cor.set(t, { camX: cm.pos.x, heroes, clock: 58, labels: { ...lab, op: t < 0.5 ? ramp(t, 0, 0.5) : 1, hot } });

    // ---- the first lesson: Tara walks 7 widths from the door, the tape unrolls under her
    const wkT = ramp(t, tWalk, Math.max(1.2, tThere - tWalk - 0.2), E.inOutSine);
    const tx = lerp(-0.55, K7 * LW - 0.55, wkT);
    const step = Math.abs(Math.sin(wkT * Math.PI * 7)) * 0.07 * (wkT > 0 && wkT < 1 ? 1 : 0);
    tara.set({ x: tx, z: 2.0, hop: step, fade: 1 - ramp(t, c("watch", 36) - 0.5, 0.4), glow: 0.4, scale: 1.3, refDist: 6, nameOp: win(t, 0.3, tThere + 0.5, 0.3) + win(t, c("tara", 28) - 0.2, c("watch", 36) - 0.6, 0.3) });
    tm.set({ x0: -0.5, x1: lerp(-0.5, K7 * LW, wkT), z: 1.05, fade: win(t, tWalk - 0.2, c("watch", 36) - 0.6, 0.3), tick0: 0.5 });
    // "1 width" over locker 0, while the narrator says "same width"
    pin(W, width, [0, LH_TOP, 0.4], win(t, c("width", 3), tWalk - 0.3, 0.3), { refDist: 9 });

    // ---- the formula (docked bottom centre): door + number × width
    const sigK = !sig ? K7 : t < tNow ? NEAR : GOAL;
    const mult = ramp(t, c("mult", 23), 0.4), noCount = t >= c("nocount", 25);
    const opHi = (s) => `<span style="color:${mult > 0.5 ? P.coralInk : P.ink2}">${s}</span>`;
    formula.set(`<div style="font-size:56px;font-weight:650;color:${P.ink}">door ${opHi("+")} ${mono(fmt(sigK), P.coralInk, 72)} ${opHi("×")} width</div>` +
      (noCount && !sig ? `<div style="font-size:44px;font-weight:650;color:${P.foundInk};margin-top:4px">no counting</div>` : ""),
      960, 860, !sig ? win(t, c("formula", 20), c("tara", 28) - 0.4, 0.4) : ramp(t, tThree - 0.4, 0.3),
      { edge: P.amber });
    // the click sentence (top), once the formula has landed
    click.set(`<div style="font-size:48px;font-weight:700;color:${P.ink}">Same size, no gaps: <span style="color:${P.foundInk}">go straight there.</span></div>`,
      960, 175, win(t, c("nocount", 25) + 0.3, c("tara", 28) - 0.2, 0.4));

    // ---- the stopwatch: locker 3 and locker 7,342 take the same time: one multiply, one add, one jump
    const j1 = ramp(t, tM1, Math.max(0.5, tJ1 - tM1), E.linear), j2 = ramp(t, tM2, Math.max(0.5, tJ2 - tM2), E.linear), same = t >= tSame;
    const rowH = (label, k, on) => `<div style="display:flex;align-items:center;gap:16px;margin-top:8px;opacity:${on > 0 ? 1 : 0.25}">
        <span style="width:250px;text-align:left;font-family:'JetBrains Mono',monospace;font-size:44px;font-weight:700;color:${P.ink}">${label}</span>
        <span style="display:inline-block;width:150px;height:20px;border-radius:10px;background:${P.sunken};overflow:hidden"><span style="display:block;height:20px;width:${(150 * k).toFixed(0)}px;background:${same ? P.found : P.coral}"></span></span>
        <span style="font-size:44px;font-weight:700;color:${same ? P.foundInk : P.ink2};opacity:${k >= 1 ? 1 : 0}">1 jump</span></div>`;
    watch.set(`${cap("time to get there", P.ink3)}${rowH("#" + NEAR, j1, 1)}${rowH("#" + fmt(GOAL), j2, t >= tNow)}`,
      1880, 260, win(t, tThree - 0.2, 1e9, 0.35), { ax: -100, ay: 0, pad: "16px 26px", edge: same ? P.found : P.rule });
  }
  const LH_TOP = 2.65;
  return { W, frame: frame_ };
}
