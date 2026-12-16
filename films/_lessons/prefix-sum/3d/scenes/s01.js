// s01 "Day three to day twenty" (hook.question, hook.paragraphs[0]): morning on the road to the market. Twenty paving
// slabs, one per day, hold Tara's steps (thousands, code/examples.json days). Arjun asks for days 3..20: a coral
// bracket spans them and the slabs light one by one while "additions" climbs to 18. Then days 5..12: the same slabs
// light again (amber "again"), the counter reaches 26. The question is left open; title card "Prefix Sum".
import { E, ramp, win, lerp, clamp, camRig, studio, eyebrow, tag, hud, pin, text, pill, tara, arjun, frame as winFrame } from "./lib.js";
import { cinematic, backdrop } from "./cine.js";
import { road, milestone, paperTile, odometer, noLantern, cardHTML, mono } from "./world.js";
import D from "./data.js";

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }));
  const P = W.P, cue = info.cues, DUR = info.dur, c = (k, d) => cue[k] ?? d;
  const brow = eyebrow(W, info.index, info.title, "Prefix sum");
  const bd = backdrop(W, { z: -9 });
  const rd = road(W);
  const ms = [milestone(W), milestone(W)];
  const N = D.days.length, PITCH = 1.15, SZ = 1.0, sx = (i) => (i - (N - 1) / 2) * PITCH;
  const slabs = D.days.map((v) => paperTile(W, String(v), { w: 0.98, h: 0.5, d: 0.9, size: 64 }));
  const ta = noLantern(tara(W)), ar = noLantern(arjun(W));
  const bracket = winFrame(W, { color: P.coral });
  const od = odometer(W, { digits: 6, size: 46, label: "Tara's steps" });
  const pA = pill(W, "", { size: 44 }), pB = pill(W, "", { size: 44 });
  const count = tag(W, "", { size: 40 });
  const again = pill(W, "again!", { font: "hand", size: 56, weight: 500, color: P.amberInk, style: `border:2px solid ${P.amber}` });
  const unit = pill(W, "thousand steps a day", { size: 44, color: P.ink2 });
  const many = pill(W, "× thousands of questions", { size: 48, color: P.coralInk, style: `border:2px solid ${P.coral}` });
  const title = tag(W, `<div style="text-align:center;background:${theme === "dark" ? "rgba(18,17,16,.8)" : "rgba(250,250,249,.88)"};border-radius:26px;padding:18px 64px 12px;box-shadow:0 18px 50px rgba(0,0,0,.18)"><div style="font-size:40px;font-weight:600;letter-spacing:0.1em;text-transform:uppercase;color:${P.ink2}">the odometer trick</div><div style="font-family:Fraunces,Georgia,serif;font-size:124px;font-weight:600;letter-spacing:-0.02em;color:${P.ink}">Prefix Sum</div></div>`, { size: 40 });

  const T = { road: c("road", 1.2), counter: c("counter", 3), row: c("row", 10), arjun: c("arjun", 14), ask: c("ask", 17), adds: c("adds", 23),
    d3: c("d3", 25), eighteen: c("eighteen", 28), again: c("again", 31), d5: c("d5", 32), same: c("same", 34), thousands: c("thousands", 38), title: c("title", 41) };
  const [a1, b1] = D.q1, [a2, b2] = D.q2;
  // first stretch: one slab per ~0.17 s from "Day three" up to "eighteen additions"
  const step1 = Math.max(0.12, (T.eighteen - T.d3 + 0.4) / (b1 - a1 + 1));
  const step2 = Math.max(0.12, (T.thousands - 0.6 - T.d5) / (b2 - a2 + 1));
  const lit1 = (i, t) => (i + 1 >= a1 && i + 1 <= b1 ? ramp(t, T.d3 + (i + 1 - a1) * step1, 0.25, E.out) : 0);
  const lit2 = (i, t) => (i + 1 >= a2 && i + 1 <= b2 ? ramp(t, T.d5 + 0.3 + (i + 1 - a2) * step2, 0.25, E.out) : 0);
  const CX = -11.0; // characters stand by day 1
  const cam = camRig([
    { t: 0, pos: [-19.5, 2.6, 8.4], look: [-11.0, 0.9, 1.2] },
    { t: 0.1, pos: [-18.6, 2.5, 8.0], look: [-10.2, 0.9, 1.2], d: Math.max(2, T.arjun - 0.5) },
    { t: T.arjun - 0.3, pos: [-16.0, 2.0, 7.4], look: [-11.6, 1.0, 1.9], d: 1.8 },
    { t: T.adds - 0.4, pos: [-3.0, 6.2, 26.0], look: [-0.7, 0.4, 0.8], d: 3.58 },
    { t: T.title - 0.5, pos: [-2.8, 6.4, 26.6], look: [-0.7, 1.6, 0.8], d: 2.6 },
  ]);

  function frame_(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: theme === "dark" ? 0.12 : 0.75, aperture: t < T.adds ? 0.0026 : 0.0008, bloom: 0.42 });
    bd.set(t, { dark: 0, glow: 0.1 });
    rd.set({});
    ms[0].set({ x: -12.2, z: -0.95 }); ms[1].set({ x: 12.0, z: -0.95 });
    // Tara walks in to day 1, then turns to Arjun
    const walk = ramp(t, 0.1, Math.max(1, T.counter + 2), E.inOut);
    const tx = lerp(-14.6, CX - 1.6, walk), bob = Math.abs(Math.sin(t * 7.5)) * 0.05 * (walk < 1 ? 1 : 0);
    const named = win(t, 0.4, T.adds - 0.4);
    ta.set({ x: tx, z: 2.0, hop: bob, scale: 1.6, face: 1, refDist: 6, nameOp: named });
    const arIn = ramp(t, T.arjun - 0.4, 1.0, E.out);
    ar.set({ x: lerp(-14.5, CX - 3.0, arIn), z: 2.6, scale: 1.75, face: 1, fade: arIn, hop: 0.06 * Math.max(0, Math.sin((t - T.ask) * 6)) * win(t, T.ask, T.ask + 1.6), refDist: 6, nameOp: named * arIn });
    // Tara's step counter: rolls up while she walks (the reading after day 20 plus this morning's steps)
    const base = D.pDays[N] * 1000, rolled = base + 37 * clamp(t / (T.row + 1));
    od.set(rolled);
    pin(W, od.el, [tx + 0.1, 2.05, 2.0], win(t, T.counter - 0.2, T.arjun + 0.4, 0.3), { refDist: 6, minPx: 64 });

    // the twenty slabs pop up along the road, left to right, on "twenty numbers in a row"
    slabs.forEach((s, i) => {
      const up = ramp(t, T.row - 1.2 + i * 0.07, 0.5, E.outBack);
      const k1 = lit1(i, t), k2 = lit2(i, t), back = ramp(t, T.again - 0.2, 0.5);
      const hot1 = k1 * (1 - back), hot2 = k2;
      const role = hot2 > 0.02 ? P.amber : hot1 > 0.02 ? P.coral : null;
      s.set({ x: sx(i), z: SZ, fade: up > 0 ? Math.min(1, up * 2) : 0, scale: lerp(0.5, 1, clamp(up)), lift: 0.12 * Math.sin(Math.PI * clamp((t - T.d3 - (i + 1 - a1) * step1) / 0.35)) * (i + 1 >= a1) + 0.12 * Math.sin(Math.PI * clamp((t - T.d5 - 0.3 - (i + 1 - a2) * step2) / 0.35)) * (i + 1 >= a2 && i + 1 <= b2),
        tint: role ?? undefined, tintK: role ? 0.35 * Math.max(hot1, hot2) : 0, edge: role ?? P.edge, refDist: 18 });
    });
    pin(W, unit, [sx(0) + 1.8, 0.05, SZ + 1.35], win(t, T.row + 0.4, T.adds + 0.5), { refDist: 11 });
    // the bracket: days 3..20, then days 5..12
    const toQ2 = ramp(t, T.d5 - 0.1, 0.6, E.inOut);
    const x0 = lerp(sx(a1 - 1), sx(a2 - 1), toQ2) - 0.56, x1 = lerp(sx(b1 - 1), sx(b2 - 1), toQ2) + 0.56;
    bracket.set({ x0, x1, z: SZ, h: 0.75, d: 1.1, fade: win(t, T.d3 - 0.5, T.title - 0.3) * (1 - 0.6 * bump(t, T.d5 - 0.2)) });
    text(pA, `day ${Math.round(lerp(a1, a2, toQ2))}`); text(pB, `day ${Math.round(lerp(b1, b2, toQ2))}`);
    pin(W, pA, [x0 + 0.5, 1.25, SZ], win(t, T.d3 - 0.4, T.title - 0.3), { refDist: 18 });
    pin(W, pB, [x1 - 0.5, 1.25, SZ], win(t, T.d3 - 0.4, T.title - 0.3), { refDist: 18 });
    pin(W, again, [sx(a2 - 1 + 3.5), 1.95, SZ], win(t, T.same, T.title - 0.3), { refDist: 18, scale: lerp(0.8, 1, ramp(t, T.same, 0.4, E.outBack)) });
    // additions counter (right column)
    const n1 = Math.min(D.adds1, Math.floor(clamp((t - T.d3) / step1 + 0.0001, 0, 99))), n2 = Math.min(D.adds2, Math.floor(clamp((t - T.d5 - 0.3) / step2 + 0.0001, 0, 99)));
    const nAdd = (t >= T.d3 ? Math.max(1, n1) : 0) + (t >= T.d5 + 0.3 ? Math.max(1, n2) : 0);
    text(count, cardHTML(W, `<div style="font-size:30px;font-weight:650;letter-spacing:0.08em;text-transform:uppercase;color:${P.ink3}">additions</div>${mono(String(nAdd), 88, n2 > 0 ? P.amberInk : P.coralInk)}`, { pad: "10px 40px" }));
    hud(count, 1690, 300, win(t, T.d3 - 0.2, T.title - 0.3), { ax: -50, ay: -50, scale: 1 + 0.04 * Math.sin(Math.PI * clamp((t - T.eighteen) / 0.4)) });
    pin(W, many, [sx(10), 2.6, SZ], win(t, T.thousands, T.title - 0.2), { refDist: 18, scale: lerp(0.85, 1, ramp(t, T.thousands, 0.4, E.outBack)) });
    hud(title, 960, 175, win(t, T.title, 1e9, 0.6), { ax: -50, ay: 0, scale: lerp(0.95, 1, ramp(t, T.title, 1.5, E.out)) });
  }
  return { W, frame: frame_ };
}
const bump = (t, t0, d = 0.6) => Math.sin(Math.PI * clamp((t - t0) / d));
