// s01 "Who goes next?" (cold open): evening at the valley clinic. Two benches of calm patients, each holding a priority
// card (data.js bench: the first ten of the forty in data.js room); a counter '40 waiting'. Legend: 1 = most urgent.
// 'first come, first served' is struck in red. The doctor's door lamp lights. A new card '2' slides onto the triage
// desk; Tara asks her question; the cards sweep amber twice (re-sorting); the question stays open; title "Heaps".
import { E, ramp, win, lerp, clamp, camRig, hud, pin, tag, pill, bar, tara as mkTara, arjun as mkArjun } from "./lib.js";
import { setup, room, bench, person, pcard, counters, docked, cardHtml, cap, wood, woodTop } from "./clinic.js";
import D from "./data.js";

const B = D.bench; // ten cards: two benches of five
const SX = (i) => -6.2 + (i % 5) * 1.25 + (i < 5 ? 0 : 0.62), SZ = (i) => (i < 5 ? 1.2 : -0.9);

export default function create(ctx) {
  const { W, P, DUR, c, brow, bd } = setup(ctx, { seed: 14 });
  const theme = ctx.theme;
  const rm = room(W);
  const benches = [bench(W, { w: 6.6 }), bench(W, { w: 6.6 })];
  const people = B.map((_, i) => person(W, i));
  const cards = B.map(() => pcard(W, { w: 0.6, h: 0.62, d: 0.05, size: 56 }));
  const desk = bar(W, { w: 3.0, d: 1.2 }), deskTop = bar(W, { w: 3.2, d: 1.35 });
  const nc = pcard(W, { w: 0.8, h: 1.0, d: 0.06, size: 76 });
  const T = mkTara(W, { lantern: false });
  const cnt = counters(W), legend = docked(W), q = docked(W);
  const fc = pill(W, `first come, first served <span style="color:${P.error}">✗</span>`, { size: 46, color: P.ink });
  const title = tag(W, `<div style="text-align:center"><div style="font-size:30px;font-weight:600;letter-spacing:0.14em;text-transform:uppercase;color:${P.ink3}">today's lesson</div><div style="font-family:Fraunces,Georgia,serif;font-size:128px;font-weight:600;letter-spacing:-0.02em;color:${P.ink};text-shadow:0 2px 24px ${theme === "dark" ? "rgba(0,0,0,.6)" : "rgba(255,255,255,.7)"}">Heaps</div></div>`, { size: 40 });

  const two = c("two", 22);
  const cam = camRig([
    { t: 0, pos: [-2.6, 3.0, 10.4], look: [-3.0, 1.2, 0] },
    { t: 0.1, pos: [-2.0, 3.1, 10.0], look: [-2.8, 1.2, 0], d: 10 },
    { t: c("door", 14) - 0.5, pos: [1.6, 3.4, 12.6], look: [1.8, 1.9, -0.5], d: 2.2 },
    { t: two - 0.4, pos: [4.8, 2.6, 8.4], look: [5.2, 1.4, 0.4], d: 1.8 },
    { t: c("works", 28) - 0.3, pos: [-1.0, 3.6, 12.8], look: [-1.0, 1.6, 0], d: 2.48 },
  ]);

  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const eve = ramp(t, 0, DUR, E.linear);
    W.mood({ sun: lerp(0.55, 0.75, eve), aperture: 0.0006, bloom: 0.45 }); bd.set(t, { cloudFade: 0.5 });
    const door = win(t, c("door", 14), two + 1.0, 0.4);
    rm.set({ z: -3, glow: 0.35 + 0.3 * eve, door, sign: door });
    benches[0].set({ x: -3.7, z: 1.0 }); benches[1].set({ x: -3.7, z: -1.1 });
    // the re-sort sweeps (s01c): every card flickers amber left to right, twice
    const sw = (i) => Math.max(...[c("works", 1e9), c("redo", 1e9)].map((t0) => Math.sin(Math.PI * clamp((t - t0 - i * 0.09) / 0.5))));
    B.forEach((v, i) => {
      const x = SX(i), z = SZ(i) - 0.15;
      people[i].set({ x, y: i < 5 ? 0.5 : 0.62, z, face: 1, scale: 1.25, fade: 1, refDist: 12 });
      const deal = ramp(t, c("card", 4) - 1.4 + i * 0.06, 0.5, E.outBack);
      const k = sw(i);
      cards[i].set({ x: x + 0.05, y: (i < 5 ? 0.62 : 0.84) + 0.04 * Math.sin(t * 1.3 + i), z: z + 0.45, fade: clamp(ramp(t, 0.05 + i * 0.04, 0.4)), scale: 1 + 0.12 * clamp(deal - 1), tint: k > 0.1 ? P.amber : v <= 3 ? null : null, tintK: 0.6 * k, text: v, refDist: 11 });
    });
    // the triage desk, Tara behind it; the new card slides on
    desk.set({ x: 4.6, z: 0.4, h: 0.95, color: wood(W) }); deskTop.set({ x: 4.6, y: 0.95, z: 0.4, h: 0.1, color: woodTop(W) });
    T.set({ x: 6.5, z: 1.0, face: -1, scale: 1.5, fade: 1, refDist: 9, hop: 0.13 * Math.max(0, Math.sin((t - two) * 7)) * win(t, two, two + 1.3, 0.2) });
    const slide = ramp(t, two - 0.6, 0.8, E.out);
    nc.set({ x: lerp(1.5, 4.2, slide), y: 1.08, z: 0.6, rx: -0.15, fade: slide > 0.01 ? 1 : 0, tint: P.amber, tintK: 0.55, text: D.arrival, refDist: 9 });
    // HUD
    cnt([["waiting", D.room.length, P.ink]], win(t, c("forty", 1.5), c("title", 1e9) - 0.3, 0.4), { vsize: 80 });
    legend(cardHtml(P, `${cap(P, "priority card")}<div style="font-size:52px;font-weight:650;color:${P.ink}"><span style="font-family:'JetBrains Mono',monospace;color:${P.coralInk}">1</span> = most urgent</div>`, { edge: P.coral }), 1830, 470, win(t, c("one", 6), two - 0.4, 0.4), { ax: -100 });
    pin(W, fc, [-3.7, 2.75, 0.2], win(t, c("fcfs", 9), c("door", 14) + 1.0, 0.35), { refDist: 11 });
    q(cardHtml(P, `<div style="font-size:52px;font-weight:650;color:${P.ink}">Re-sort all <span style="color:${P.coralInk}">${D.room.length}</span>, every time someone arrives?</div>`, { edge: P.coral, bw: 3 }), 960, 110, win(t, c("resort", 24), c("title", 1e9) - 0.3, 0.4));
    hud(title, 960, 150, win(t, c("title", 1e9), DUR + 1, 0.6), { ax: -50, ay: 0, scale: lerp(0.94, 1, ramp(t, c("title", 1e9), 2, E.out)) });
  }
  return { W, frame };
}
