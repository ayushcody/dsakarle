// s02 "What memory is": memory as a long street of identical plots, each with an address on its gate (1000, 1001, ...).
// Data sits on plots. Given an address, the computer goes straight to it, near (1003) or far (1040), in the same time.
// It can't guess where data is: it needs the address. (RAM: any location in about the same time; byte addresses.)
import { E, ramp, win, lerp, clamp, camRig, studio, eyebrow, tag, hud, pin, text, note } from "./lib.js";
import { cinematic, cloudField, village } from "./cine.js";
import { street, card2, mono, cap } from "./world.js";

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }), { fogNear: 30, fogFar: 120 });
  const P = W.P, cue = info.cues, DUR = info.dur, c = (k, d) => cue[k] ?? d;
  const brow = eyebrow(W, info.index, info.title, "Arrays");
  const st = street(W, { n: 48, a0: 996 });
  const vil = village(W, { x0: -10, x1: 70, z: -9, n: 14, seed: 31 });
  const clouds = cloudField(W, 7, 12);
  const goto = card2(W), watch = card2(W, { size: 40 }), q = note(W, "where is my data?", { size: 64, color: P.coralInk });
  const X = st.X, NEAR = 1003, FAR = 1040, FL = 1.1;
  const tNear = c("near", 17), tFar = tNear + FL + 0.5;

  const cam = camRig([
    { t: 0, pos: [0.2, 1.7, 4.6], look: [7, 0.45, -0.2] },
    { t: c("addr", 3) - 0.3, pos: [X(1001), 2.3, 6.2], look: [X(1001), 0.4, 0], d: 2.2 },
    { t: c("holds", 9) - 0.3, pos: [X(1006), 4.2, 10.5], look: [X(1006), 0.2, 0], d: 2.75 },
    { t: c("give", 14) - 0.4, pos: [X(989), 4.8, 7.5], look: [X(1012), 0.3, -0.6], d: 2.97 },
    { t: c("guess", 23) - 0.3, pos: [X(1016), 6.0, 15], look: [X(1018), 0.2, -1], d: 2.4 },
  ]);

  function frame_(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.25, aperture: 0.0005, bloom: 0.3 });
    clouds.set(t, { fade: 0.8, y: 12, x0: -20, x1: 80, z0: -40, z1: -16, wind: 0.3, scale: 1.5 });
    vil.set({ glow: theme === "dark" ? 0.8 : 0 });
    // which gate is being read out: 1000, 1001, 1002 in turn
    const reading = t >= c("a2", 7.5) ? 1002 : t >= c("a1", 6.5) ? 1001 : t >= c("a0", 5.5) ? 1000 : null;
    const beamA = t < tFar - 0.25 ? NEAR : FAR;
    const wide = t >= c("give", 14) - 0.4;
    st.set(t, {
      op: ramp(t, 0.1, 0.5), refDist: 7,
      from: wide ? 996 : Math.round(cm.look.x / 1.2 + 996) - 9, to: wide ? 1043 : Math.round(cm.look.x / 1.2 + 996) + 9,
      opOf: (a) => (wide ? (a === NEAR || a === FAR || (a % 10 === 0 && a < 1030) ? 1 : 0) : clamp(1.5 - Math.abs(X(a) - cm.pos.x - (cm.look.x > cm.pos.x + 4 ? 4.5 : 0)) / 4)) * (reading === null || a === reading ? 1 : 0.55),
      hot: reading ?? (t >= tNear ? beamA : null),
      crates: [1001, 1005, 1010, 1023, 1031, 1040].map((a, i) => ({ a, k: ramp(t, c("holds", 9) + 0.15 * i, 0.6, E.outBack), glow: a === 1023 ? win(t, c("guess", 23), c("needs", 27), 0.3) : 0 })),
      beam: { a: beamA, k: t < tFar - 0.25 ? win(t, tNear - 0.1, tFar - 0.3, 0.2) : win(t, tFar - 0.1, c("guess", 23) - 0.2, 0.2), top: 9 },
    });
    // "go to" card and the stopwatch: near and far take the same time
    const isFar = t >= tFar - 0.25;
    goto.set(`${cap("go to address", P.ink3)}${mono(isFar ? FAR : NEAR, P.coralInk, 84)}`, 960, 180, win(t, c("give", 14) + 0.2, c("guess", 23) - 0.2, 0.3), { edge: P.coral });
    const j1 = ramp(t, tNear - 0.1, FL, E.linear), j2 = ramp(t, tFar - 0.1, FL, E.linear), same = t >= c("same", 20.5);
    const rowH = (label, k, on) => `<div style="display:flex;align-items:center;gap:16px;margin-top:8px;opacity:${on ? 1 : 0.25}"><span style="width:150px;text-align:left;font-family:'JetBrains Mono',monospace;font-size:44px;font-weight:700;color:${P.ink}">${label}</span><span style="display:inline-block;width:160px;height:20px;border-radius:10px;background:${P.sunken};overflow:hidden"><span style="display:block;height:20px;width:${(160 * k).toFixed(0)}px;background:${same ? P.found : P.coral}"></span></span></div>`;
    watch.set(`${cap(same ? "same time" : "time", same ? P.foundInk : P.ink3)}${rowH(NEAR, j1, true)}${rowH(FAR, j2, t >= tFar - 0.1)}`, 1860, 300,
      win(t, tNear - 0.2, c("guess", 23) - 0.2, 0.3), { ax: -100, ay: 0, pad: "16px 26px", edge: same ? P.found : P.rule });
    // it can't guess: a question over the street
    pin(W, q, [X(1018), 3.2, -0.5], win(t, c("guess", 23), DUR - 0.5, 0.4), { refDist: 15 });
  }
  return { W, frame: frame_ };
}
