// s01 "Locker 7,342" (cold open): the village school's new corridor of 10,000 lockers in early morning light.
// Tara is handed a slip, "Locker 7,342", before the bell. Then the lesson's hook: the phone that starts song 7,342 at once.
import { E, ramp, win, lerp, clamp, camRig, studio, eyebrow, tag, hud, pin, text, tara as mkTara } from "./lib.js";
import { cinematic, cloudField } from "./cine.js";
import { corridor, card2, mono, cap } from "./world.js";
import D from "./data.js";

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }), { fogNear: 18, fogFar: 95 });
  const P = W.P, cue = info.cues, DUR = info.dur, c = (k, d) => cue[k] ?? d;
  const brow = eyebrow(W, info.index, info.title, "Arrays");
  const cor = corridor(W, { n: D.corridor.n });
  const clouds = cloudField(W, 6, 4);
  const tara = mkTara(W, { size: 40 });
  const slip = card2(W), phone = card2(W, { size: 40 }), ask = card2(W);
  const G = D.corridor.goal.toLocaleString("en-US");

  const cam = camRig([
    { t: 0, pos: [7.5, 2.6, 13.5], look: [3.5, 1.4, 0.5] },
    { t: 0.1, pos: [5.5, 2.2, 11], look: [3, 1.3, 0.5], d: 3.2 },
    { t: c("tenk", 4) - 0.2, pos: [-0.9, 1.55, 3.0], look: [16, 1.05, 0.4], d: 6.26 },
    { cut: true, t: c("slip", 8) - 0.4, pos: [3.4, 1.55, 4.4], look: [-0.6, 1.2, 1.9] },
    { t: c("tara", 13) - 0.3, pos: [0.5, 1.45, 5.6], look: [-0.45, 1.05, 2.0], d: 1.6 },
    { t: c("phone", 17) - 0.3, pos: [-0.2, 3.0, 8.2], look: [14, 0.9, 0.2], d: 10.14 },
    { cut: true, t: c("peek", 28) - 0.2, pos: [3, 2.0, 2.4], look: [3, 1.6, 0.0] },
  ]);
  const TX = -0.45, TZ = 2.1;

  function frame_(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.55, aperture: t > c("slip", 8) - 0.4 && t < c("phone", 17) ? 0.0016 : 0.0005, bloom: 0.5 });
    clouds.set(t, { fade: 0.85, y: 11, x0: -20, x1: 40, z0: -30, z1: -14, wind: 0.25, scale: 1.4 });
    // Tara: by the door, a little bounce of impatience; she turns to the corridor on her line
    const bob = Math.abs(Math.sin(t * 5.2)) * 0.05 * win(t, c("tara", 13), c("tara", 13) + 2.2, 0.2);
    tara.set({ x: TX, z: TZ, hop: bob, fade: 1, glow: 0.4, scale: 1.3, refDist: 5, nameOp: win(t, c("slip", 8) - 0.2, c("phone", 17), 0.3) });
    // the clock above the door creeps toward the bell
    cor.set(t, { camX: cm.look.x * 0.3, clock: lerp(57, 59, clamp(t / DUR)), lantern: theme === "dark" ? 1 : 0.15,
      labels: { from: 0, to: 7, op: win(t, c("tenk", 4) + 0.6, c("slip", 8) - 0.6, 0.4), refDist: 6, opOf: (k) => clamp(1.6 - k / 5) } });

    // the slip: Locker 7,342
    slip.set(`${cap("Tara's slip", P.ink3)}${mono("Locker " + G, P.coralInk, 84)}<div style="font-size:40px;color:${P.ink2};margin-top:4px">before the bell</div>`,
      960, 190, win(t, c("slip", 8) + 0.3, c("phone", 17) - 0.2, 0.35), { edge: P.coral, scale: lerp(0.92, 1, ramp(t, c("slip", 8) + 0.3, 0.5, E.outBack)) });
    // the phone: song 7,342 starts at once
    const pk = ramp(t, c("phone", 17), 0.6, E.outBack), tap = t >= c("tap", 20);
    const row = (n, hot) => `<div style="display:flex;align-items:center;gap:16px;padding:10px 18px;border-radius:12px;margin-top:6px;background:${hot ? (tap ? P.coral : P.sunken) : "transparent"};color:${hot && tap ? "#fff" : P.ink}"><span style="font-size:40px">${hot && tap ? "▶" : "♪"}</span><span style="font-size:44px;font-weight:650">Song ${n}</span></div>`;
    phone.set(`${cap("10,000 songs", P.ink3)}<div style="text-align:left;margin-top:6px">${row("7,341")}${row(G, true)}${row("7,343")}</div>`,
      1560, 520, win(t, c("phone", 17), c("peek", 28) - 0.3, 0.4), { pad: "18px 26px", scale: lerp(0.9, 1, pk), style: "border-radius:36px;border-width:3px" });
    // the question, left unanswered
    ask.set(`<div style="font-size:52px;font-weight:700;color:${P.ink}">How, without counting past <span style="font-family:'JetBrains Mono',monospace;color:${P.coralInk}">7,341</span>?</div>`,
      780, 190, win(t, c("ask", 23), c("peek", 28) + 1.2, 0.4));
  }
  return { W, frame: frame_ };
}
