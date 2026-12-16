// s03 "The canteen plates" (mentalModel.metaphor): Tara stacks five clean plates, a blue-rimmed one at the bottom
// (code/examples.json plates = 5). Each lands on top; one is taken from the top and put back. Arjun asks for the blue
// plate; plates 1, 2, 3, 4 come off the top onto a second pile, then the blue one reaches him. The click sentence lands.
import { E, ramp, win, lerp, clamp, camRig, studio, eyebrow, tag, hud, pin, text, pill, tara, arjun } from "./lib.js";
import { cinematic, backdrop } from "./cine.js";
import { canteen, plate, noLantern } from "./world.js";
import D from "./data.js";

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }));
  const P = W.P, cue = info.cues, DUR = info.dur, c = (k, d) => cue[k] ?? d;
  const brow = eyebrow(W, info.index, info.title, "Stacks");
  const bd = backdrop(W, { z: -9 });
  const cant = canteen(W);
  const RIMS = [P.water, P.amber, "#8C6A56", P.coral, "#9A7B4F"];          // bottom (blue) first
  const N = D.plates, PX = -1.2, PZ = -1.2, TOPY = 0.98, PH = 0.11, AX = 0.25; // pile x, z; counter top; plate pitch; Arjun's pile x
  const plates = RIMS.slice(0, N).map((r) => plate(W, r, { r: 0.6, h: 0.1 }));
  const ta = noLantern(tara(W)), ar = noLantern(arjun(W));
  const onTop = pill(W, "on top", { size: 46, color: P.coralInk, style: `border:2px solid ${P.coral}` });
  const blue = pill(W, "blue plate", { size: 46, color: P.waterInk, style: `border:2px solid ${P.water}` });
  const off = tag(W, "", { size: 40 });
  const click = tag(W, "", { size: 40 });

  const land = (i) => c("stacks", 2) + 0.3 + i * 0.75;              // plate i lands on the pile
  const offAt = (k) => [c("one", 30), c("two", 31), c("three", 32), c("four", 33)][k]; // the k-th plate off the top
  const cam = camRig([
    { t: 0, pos: [-1.3, 2.0, 3.2], look: [-1.25, 1.05, -1.0] },
    { t: 0.3, pos: [-1.1, 1.9, 2.4], look: [-1.15, 1.15, -1.2], d: 7 },
    { t: c("arjun", 12) - 0.6, pos: [-0.5, 2.2, 5.6], look: [-0.5, 0.95, -0.6], d: 1.8 },
    { t: c("every", 16) - 0.3, pos: [-0.5, 1.85, 2.5], look: [-0.5, 1.2, -1.2], d: 2.2 },
    { t: c("click", 30) - 0.5, pos: [-0.4, 2.3, 5.2], look: [-0.4, 1.15, -0.8], d: 2.6 },
  ]);

  function frame_(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.25, aperture: 0.0012, bloom: 0.4 });
    bd.set(t, { dark: 0, glow: 0 });
    cant.set(t, { glow: 0.1, laptop: 0 });

    // Tara dries and stacks; a little bob on every landing
    const bob = plates.reduce((a, _, i) => a + Math.max(0, Math.sin(Math.PI * clamp((t - land(i) + 0.5) / 0.5))) * 0.05, 0);
    ta.set({ x: -2.35, z: -0.35, scale: 1.7, hop: bob, fade: 1, glow: 0, refDist: 5.5, nameOp: win(t, 0.2, c("arjun", 1e9) + 3) });
    const ak = ramp(t, c("arjun", 12) - 0.9, 1.0);
    ar.set({ x: lerp(2.8, 1.3, ak), z: -0.3, scale: 1.7, face: -1, hop: Math.abs(Math.sin(t * 7)) * 0.05 * (ak > 0 && ak < 1 ? 1 : 0), fade: ak, glow: 0, refDist: 5.5 });

    // plates: land one by one; the top one is lifted and put back on "from the top"; then four come off for Arjun
    let topIdx = -1;
    plates.forEach((p, i) => {
      const k = ramp(t, land(i) - 0.45, 0.45, E.outBack);
      let x = lerp(-2.1, PX, ramp(t, land(i) - 0.9, 0.5)), y = TOPY + i * PH + (1 - k) * 0.7, z = PZ, rz = (1 - k) * 0.25;
      if (i === N - 1) y += 0.35 * Math.sin(Math.PI * clamp((t - c("fromTop", 9)) / 1.4));       // taken from the top, put back
      const kOff = N - 1 - i;                                                                   // 0 for the top plate
      if (kOff < 4) {
        const m = ramp(t, offAt(kOff) - 0.35, 0.55, E.inOut);
        const arc = Math.sin(Math.PI * m) * 0.45;
        x = lerp(x, AX, m); y = lerp(y, TOPY + kOff * PH, m) + arc; rz = lerp(rz, 0, m);
      } else {                                                                                  // the blue one goes to Arjun
        const m = ramp(t, c("blueOne", 34), 0.8, E.inOut);
        x = lerp(x, 1.3 - 0.5, m); y = lerp(y, 0.62, m) + Math.sin(Math.PI * m) * 0.3; z = lerp(z, 0.25, m);
      }
      const visible = t >= land(i) - 0.95;
      if (visible && t >= land(i) - 0.2 && (kOff >= 4 || t < offAt(kOff) - 0.35)) topIdx = Math.max(topIdx, i);
      p.set({ x, y, z, rz, fade: visible ? ramp(t, land(i) - 0.95, 0.3) : 0, tint: P.coral, tintK: 0 });
    });
    // "on top" marks the newest plate while she stacks; "blue plate" when Arjun names it
    if (topIdx >= 0) pin(W, onTop, [PX + 0.72, TOPY + topIdx * PH + 0.05, PZ + 0.3], win(t, c("onTop", 5), c("arjun", 12) - 0.6, 0.3), { refDist: 3, ax: 0 });
    else pin(W, onTop, [0, 0, 0], 0);
    pin(W, blue, [PX + 0.72, TOPY + 0.05, PZ + 0.35], win(t, c("blue", 14), c("every", 34) + 0.6, 0.3), { refDist: 4, ax: 0 });

    // counter of plates taken off (right column), then the click sentence (bottom centre)
    const nOff = [0, 1, 2, 3].filter((k) => t >= offAt(k)).length;
    text(off, `<div style="text-align:center;background:${P.raised};border:2px solid ${P.rule};border-radius:16px;padding:12px 32px;box-shadow:0 18px 50px rgba(0,0,0,.16)"><div style="font-size:30px;font-weight:650;letter-spacing:0.08em;text-transform:uppercase;color:${P.ink3}">plates off first</div><div style="font-family:'JetBrains Mono',monospace;font-size:88px;font-weight:700;color:${P.coralInk}">${nOff}</div></div>`);
    hud(off, 1700, 330, win(t, c("every", 1e9), c("click", 1e9) - 0.4, 0.3), { ax: -50, ay: -50, scale: 1 + 0.08 * Math.sin(Math.PI * clamp((t - offAt(Math.max(0, nOff - 1))) / 0.4)) });
    text(click, `<div style="text-align:center;background:${P.raised};border:2px solid ${P.coral};border-radius:20px;padding:18px 44px;box-shadow:0 18px 50px rgba(0,0,0,.18)"><div style="font-family:Fraunces,Georgia,serif;font-size:64px;font-weight:600;color:${P.ink}">Last thing in, <span style="color:${P.coralInk}">first thing out</span>.</div></div>`);
    hud(click, 960, 860, win(t, c("click", 1e9), 1e9, 0.5), { ax: -50, ay: -50, scale: lerp(0.95, 1, ramp(t, c("click", 1e9), 0.6, E.outBack)) });
  }
  return { W, frame: frame_ };
}
