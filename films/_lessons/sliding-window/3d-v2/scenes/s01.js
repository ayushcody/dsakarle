// s01 "The busiest three hours" (cold open): dawn, the train runs through the valley (the scenery scrolls past a
// train that stays at x = 0); the camera pushes into the hero carriage, whose near wall dissolves (cut-away) to Tara
// and Arjun. Auntie's 24 hours (code/examples.json hours) as a phone strip; brackets sweep 0-2, 1-3, 2-4; counter
// 22 stretches / 66 additions (hook.paragraphs[0]); hours 3-5 and 4-6 share two hours (hook.paragraphs[1]); title.
import { E, ramp, win, lerp, clamp, camRig, studio, eyebrow, tag, hud, text, tara, arjun } from "./lib.js";
import { cinematic, sunDisc } from "./cine.js";
import { carriage, track, scenery, seat, CAR, strip, panel, mono } from "./rail.js";
import D from "./data.js";

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }), { fogNear: 40, fogFar: 170 });
  const P = W.P, cue = info.cues, DUR = info.dur;
  const c = (k, d) => cue[k] ?? d;
  const brow = eyebrow(W, info.index, info.title);
  const WX = 1.8, ZW = -CAR.ZW / 2;
  const hero = carriage(W, { len: 12, windows: [[-5.4, -3.6], [-WX, WX], [3.6, 5.4]], interior: true, benches: [-2.75, 2.75] });
  const front = carriage(W, { len: 10, windows: [[-4, -2.4], [-1.6, 0], [0.8, 2.4]], engine: true });
  const back = carriage(W, { len: 12, windows: [[-5.4, -3.6], [-2.6, -0.8], [0.8, 2.6], [3.6, 5.4]] });
  const rails = track(W, { x0: -90, x1: 90 });
  const scen = scenery(W, { n: 46, z0: -6, z1: -26, poles: 10, poleZ: -3.4, seed: 3, x0: -45, x1: 45 });
  const near = scenery(W, { n: 14, z0: 6, z1: 14, poles: 0, seed: 11, x0: -45, x1: 45 });
  const sun = sunDisc(W);
  const T = tara(W, { lantern: false }), A = arjun(W, { lantern: false });
  const phone = tag(W, "", { size: 40 });
  const q = tag(W, "", { size: 40 });
  const count = tag(W, "", { size: 40 });
  const title = tag(W, `<div style="text-align:center"><div style="font-size:30px;font-weight:600;letter-spacing:0.14em;text-transform:uppercase;color:${P.ink3}">today's lesson</div><div style="font-family:Fraunces,Georgia,serif;font-size:112px;font-weight:600;letter-spacing:-0.02em;color:${P.ink};text-shadow:0 2px 24px ${theme === "dark" ? "rgba(0,0,0,.6)" : "rgba(255,255,255,.7)"}">Sliding Window</div></div>`, { size: 40 });

  // brisk outside, gentler once we're inside. At 9 units/s the sleepers by the lens moved ~55 px a frame (a third of their
  // spacing) and strobed; 3.6 keeps them under 24 px a frame
  const speed = (t) => 3.6 * t - 1.3 * Math.max(0, t - 4);
  const pushT = c("seat", 5);
  const cam = camRig([
    { t: 0, pos: [14, 1.5, 9.5], look: [1, 2.4, 0] },
    { t: 0.2, pos: [9, 2.9, 12], look: [0, 2.1, 0], d: Math.max(2, pushT - 0.4) },
    { t: pushT, pos: [0.4, 2.7, 8.2], look: [0, 2.1, -1.4], d: 3.2 },
    { t: c("phone", 12) - 0.3, pos: [0, 3.2, 8.6], look: [0, 1.65, -1.4], d: 2.2 },
    { t: c("title", 36) - 0.5, pos: [0, 2.9, 7.6], look: [0, 2.2, -1.4], d: 3 },
  ]);

  function frame_(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const dawn = 0.75 - 0.4 * ramp(t, 3, 14, E.inOutSine);
    W.mood({ sun: 0.85 * dawn, aperture: 0.0005, bloom: 0.5 });
    sun.set({ k: 0.9 * dawn, x: -30, y: 6, z: -90 });
    const shift = speed(t);
    scen.set(shift, {}); near.set(shift, { fade: 1 - ramp(t, pushT, 1.5) });
    rails.set({ shift });
    const cut = ramp(t, pushT + 0.6, 1.6);               // the near wall dissolves: a cut-away carriage
    hero.set({ x: 0, near: 1 - cut });
    front.set({ x: 12.3, near: 1 }); back.set({ x: -12.3, near: 1 });
    const rock = 0.012 * Math.sin(t * 7.3) + 0.008 * Math.sin(t * 11.1);
    seat(T, { x: -WX - 0.45, y: CAR.FY + 0.33 + rock, z: ZW + 0.85, scale: 1.55, ry: 0.75, refDist: 7, nameOp: cut * (1 - win(t, c("phone", 12) - 0.3, c("title", 1e9) - 0.4, 0.4)) });
    seat(A, { x: WX + 0.45, y: CAR.FY + 0.33 + rock, z: ZW + 0.85, scale: 1.65, ry: -0.75, refDist: 7, nameOp: cut * (1 - win(t, c("phone", 12) - 0.3, c("title", 1e9) - 0.4, 0.4)) });

    // the phone strip: 24 hours; brackets sweep the first stretches, then the two neighbours that share two hours
    const pk = win(t, c("phone", 12), c("title", 1e9) - 0.4, 0.5);
    const sw0 = c("zero", 1e9), sw1 = c("one", 1e9), sw2 = c("two", 1e9), sh = c("share", 1e9), lk = c("look", 1e9);
    let w = null, tint = {};
    if (t >= sw0 && t < lk) { w = t < sw1 ? [0, 2] : t < sw2 ? [1, 3] : [2, 4]; }
    if (t >= sw2 + 1.2 && t < lk) { const k = Math.floor((t - sw2 - 1.2) / 0.12) + 3; w = k < 22 ? [k, k + 2] : null; }
    if (t >= lk) { w = t < lk + 1.4 ? [3, 5] : [4, 6]; if (t >= sh) { tint = { 4: P.coral, 5: P.coral }; w = [3, 6]; } }
    text(phone, strip(P, D.hours, { cell: 96, font: 56, gap: 8, perRow: 12, win: w, tint, caption: "Auntie's orders · hour by hour", idxFont: 26 }));
    hud(phone, 960, 1040, pk, { ax: -50, ay: -100, scale: lerp(0.96, 1, ramp(t, c("phone", 12), 0.6, E.out)) });
    // the question, then the counter
    text(q, panel(P, `<div style="font-size:56px;font-weight:700;color:${P.ink}">The busiest <span style="color:${P.coralInk}">3 hours</span> in a row?</div>`));
    hud(q, 960, 120, win(t, c("busiest", 16), c("zero", 1e9) - 0.2, 0.4), { ax: -50, ay: 0 });
    const n22 = t >= c("n22", 1e9), n66 = t >= c("n66", 1e9);
    text(count, panel(P, `<div style="display:flex;gap:44px;align-items:baseline;justify-content:center">
      <div><div style="font-family:'JetBrains Mono',monospace;font-size:84px;font-weight:700;color:${P.ink}">${n22 ? 22 : "&nbsp;&nbsp;"}</div><div style="font-size:30px;font-weight:600;letter-spacing:.08em;text-transform:uppercase;color:${P.ink3}">stretches</div></div>
      <div style="font-size:56px;color:${P.ink3}">×3 =</div>
      <div><div style="font-family:'JetBrains Mono',monospace;font-size:84px;font-weight:700;color:${P.coralInk}">${n66 ? 66 : "&nbsp;&nbsp;"}</div><div style="font-size:30px;font-weight:600;letter-spacing:.08em;text-transform:uppercase;color:${P.ink3}">additions</div></div></div>`));
    hud(count, 960, 110, win(t, c("n22", 1e9) - 0.2, c("look", 1e9) - 0.2, 0.4), { ax: -50, ay: 0 });
    text(title, title.innerHTML);
    hud(title, 960, 120, win(t, c("title", 1e9), DUR - 0.3, 0.6), { ax: -50, ay: 0, scale: lerp(0.95, 1, ramp(t, c("title", 1e9), 1.4, E.out)) });
    void mono; void clamp;
  }
  return { W, frame: frame_ };
}
