// s01 "A race in the fog" (cold open, content/topics hook): dawn at the station square; a track of numbered stones
// (the cycle preset's first two, 3 and 2) runs into thick ground fog; Tara and Arjun stand on the first stone with
// lanterns. The hook question docks top centre within the first second and stays unanswered.
import { tag, hud, pin, text, camRig } from "./lib.js";
import { node, arrow, cinder, fogBank, station, line1 } from "./world.js";
import { setup, member, XS, rhoPath, E, ramp, win, clamp, lerp } from "./film.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c, haze } = setup(ctx);
  const V = D.cycle.values;
  const st = station(W, {});
  const trk = cinder(W);
  const fog = fogBank(W, { x0: -9, x1: 14, z0: -11, z1: 3.5 });
  const nodes = V.map(() => node(W));
  const arrows = [0, 1].map(() => arrow(W));
  const tara = member(W, "Tara"), arjun = member(W, "Arjun");
  const q = tag(W, "", { size: 40 });
  const x1 = tag(W, "×1", { font: "mono", size: 52, weight: 700, color: P.teal, style: `background:${P.raised};border:3px solid ${P.teal};padding:2px 16px;border-radius:12px` });
  const x2 = tag(W, "×2", { font: "mono", size: 52, weight: 700, color: P.indigo, style: `background:${P.raised};border:3px solid ${P.indigo};padding:2px 16px;border-radius:12px` });
  const what = tag(W, "?", { font: "serif", size: 150, weight: 700, color: P.coralInk });
  const path = rhoPath();

  const cam = camRig([
    { t: 0, pos: [-10.5, 3.2, 9.5], look: [-3.5, 1.6, -1.5] },
    { t: 0.1, pos: [-9.8, 3.0, 8.6], look: [-2.8, 1.5, -1.8], d: c("past", 9) },
    { t: c("past", 9) - 0.3, pos: [-8.6, 2.6, 6.6], look: [1.5, 0.9, -2.0], d: 3.2 },
    { t: c("tara", 14) - 0.4, pos: [-7.0, 3.0, 7.6], look: [-5.4, 2.2, 0], d: 2.78 },
    { t: c("two", 18) - 0.3, pos: [-9.4, 3.4, 8.8], look: [-3.2, 1.2, -1.2], d: 2.6 },
    { t: c("tell", 26) - 0.6, pos: [-8.0, 4.4, 11.5], look: [0.5, 0.8, -3.0], d: 3.0 },
  ]);

  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.35, storm: 0.2, aperture: 0.0006, bloom: 0.5 }); haze(0.75);
    st.set(t, { glow: 0.85, dark: 0.15 });
    trk.set({ path });
    // the fog: thick everywhere past the second stone; thin around the first two stones
    const clear = (x, z) => clamp((x - (XS[1] + 0.8)) / 2.0) + clamp((-z - 1.4) / 1.6) + clamp((x + 9.5) / -1);
    fog.set(t, { mask: (x, z) => clamp(0.15 + clear(x, z)) });
    V.forEach((v, i) => nodes[i].set({ x: XS[i], value: v, fade: i < 2 ? 1 : 0 }));
    arrows[0].set({ a: nodes[0].out(), b: nodes[1].in(), bend: 0.25, k: ramp(t, c("arrow", 3) - 0.2, 0.9, E.out) });
    arrows[1].set({ a: nodes[1].out(), b: [XS[2] - 0.8, 0.6, 0], bend: 0.25, k: ramp(t, c("arrow", 3) + 0.4, 0.9, E.out) * 0.85 });
    // the runners on the first stone, lanterns up
    const ready = ramp(t, c("two", 1e9), 0.4);
    const bob = (ph) => Math.abs(Math.sin(t * 6 + ph)) * 0.06 * ready;
    tara.set({ x: XS[0] - 0.33, y: 1.11, z: 0.1, fade: ramp(t, 0.05, 0.4), hop: bob(0) + (t > c("tara", 1e9) && t < c("tara", 1e9) + 0.5 ? Math.sin(Math.PI * (t - c("tara", 1e9)) / 0.5) * 0.25 : 0), glow: 0.9, scale: 1.35, ndx: -70 });
    arjun.set({ x: XS[0] + 0.38, y: 1.11, z: 0.1, ndx: 75, fade: ramp(t, 0.05, 0.4), hop: bob(1.3) + (t > c("twice", 1e9) && t < c("twice", 1e9) + 0.5 ? Math.sin(Math.PI * (t - c("twice", 1e9)) / 0.5) * 0.3 : 0), glow: 0.9, scale: 1.35 });
    pin(W, x1, [XS[0] - 0.6, 0.55, 1.15], win(t, c("twice", 1e9), c("tell", 1e9) + 1.5, 0.3), { refDist: 10 });
    pin(W, x2, [XS[0] + 0.6, 0.55, 1.15], win(t, c("twice", 1e9) + 0.25, c("tell", 1e9) + 1.5, 0.3), { refDist: 10 });
    pin(W, what, [XS[2] + 1.0, 2.2, -1.2], win(t, c("nothing", 1e9), c("tara", 1e9) - 0.3, 0.4) + win(t, c("tell", 1e9) + 0.6, 1e9, 0.4), { refDist: 12, scale: 1 + 0.06 * Math.sin(t * 3) });
    // the hook question: on screen within the first second
    const head = t < c("puzzle", 1e9) - 0.3 ? `Straight to the gate, or a <span style="color:${P.coralInk}">loop</span>?` : `Does fast ever <span style="color:${P.coralInk}">catch</span> slow?`;
    text(q, line1(P, head, { size: 52 }));
    hud(q, 960, 150, win(t, 0.3, c("puzzle", 1e9) - 0.4, 0.4) + win(t, c("catch", 1e9) - 0.2, 1e9, 0.4), { ax: -50 });
  }
  return { W, frame };
}
