// s10 "Spot it": two trays on the triage desk. 'reach for it' (found green) takes the lesson's three examples (topic
// examples: Kth Largest Element in an Array, Kth Largest Element in a Stream, Last Stone Weight); 'not this' (error red)
// takes recognise.notWhen: sorted once (just sort), next larger than x (a search tree), arrival order (a queue).
import { E, ramp, win, lerp, clamp, camRig, pin, pill, card, bar, tag, hud, tara as mkTara, arjun as mkArjun } from "./lib.js";
import { setup, room, pcard, docked, cardHtml, cap, wood, woodTop } from "./clinic.js";

const YES = [["e1", "Kth Largest Element in an Array"], ["e2", "Kth Largest Element in a Stream"], ["e3", "Last Stone Weight"]];
const NO = [["but", "Sorted once?", "just sort"], ["search", "One value?", "search tree"], ["queue", "Arrival order?", "plain queue"]];

export default function create(ctx) {
  const { W, P, DUR, c, brow, bd } = setup(ctx, { seed: 39 });
  const rm = room(W);
  const top = bar(W, { w: 12, d: 3.2 }), body = bar(W, { w: 11.6, d: 3.0 });
  const trays = [card(W, { color: P.found }), card(W, { color: P.error })];
  const tl = [pill(W, "reach for it ✓", { size: 48, color: P.foundInk }), pill(W, "not this ✗", { size: 48, color: P.error })];
  const items = [...YES, ...NO].map(() => tag(W, "", { size: 40 }));
  const q = docked(W);
  const T = mkTara(W, { lantern: false }), A = mkArjun(W, { lantern: false });

  const cam = camRig([
    { t: 0, pos: [0, 5.8, 13.4], look: [0, 1.9, 0] },
    { t: 0.1, pos: [0, 5.6, 12.8], look: [0, 1.9, 0], d: DUR },
  ]);

  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.8, storm: 0.1, aperture: 0.0004, bloom: 0.45 }); bd.set(t, { cloudFade: 0.6 });
    rm.set({ z: -3, glow: 0.7 });
    body.set({ x: 0, y: 0, z: 0.6, h: 0.95, color: wood(W) }); top.set({ x: 0, y: 0.95, z: 0.6, h: 0.1, color: woodTop(W) });
    const dk = P.ink === "#F5F5F4";
    trays.forEach((tr, i) => tr.set({ x: i ? 3.0 : -3.0, y: 1.12, z: 0.6, w: 5.0, h: 0.12, d: 2.5, fade: ramp(t, 0.1 + i * 0.1, 0.4), color: i ? (dk ? "#8A4A46" : "#E2A59E") : (dk ? "#3F7A55" : "#A8D3AF") }));
    tl.forEach((el, i) => pin(W, el, [i ? 3.0 : -3.0, 1.2, 2.25], ramp(t, 0.3, 0.4), { refDist: 11 }));
    // every card sits over its mat within about a second; each one lights up when the narration names it
    const all = [...YES.map(([k]) => k), ...NO.map(([k]) => k)];
    all.forEach((k, j) => {
      const yes = j < 3, i = j % 3, d = ramp(t, 0.25 + j * 0.1, 0.45, E.outBack);
      const t0 = c(k, 4 + j * 3), on = t >= t0 - 0.1, hot = win(t, t0 - 0.1, t0 + 2.2, 0.3);
      const edge = yes ? P.found : P.error, bw = on ? 4 : 2;
      const html = yes
        ? cardHtml(P, `<div style="font-size:42px;font-weight:650;color:${P.ink}">${YES[i][1]}</div>`, { edge, bw, pad: "8px 24px" })
        : cardHtml(P, `<div style="font-size:42px;font-weight:650;color:${P.ink}">${NO[i][1]} <span style="color:${P.error}">→ ${NO[i][2]}</span></div>`, { edge, bw, pad: "8px 24px" });
      if (items[j].__t !== html) { items[j].__t = html; items[j].innerHTML = html; }
      hud(items[j], yes ? 520 : 1400, 330 + i * 112 + (1 - clamp(d)) * -40, clamp(d) * (on ? 1 : 0.8), { ax: -50, ay: 0, scale: lerp(0.9, 1, clamp(d)) * (1 + 0.05 * hot) });
    });
    q(cardHtml(P, `<div style="font-size:52px;font-weight:650;color:${P.ink}">${t < c("changing", 2.5) ? "When do you reach for a heap?" : `Smallest or largest of <span style="color:${P.coralInk}">something that keeps changing</span>`}</div>`, { edge: P.coral, bw: 3 }), 960, 96, win(t, 0.3, DUR + 1, 0.4));
    T.set({ x: -6.6, z: 2.2, face: 1, scale: 1.5, fade: 1, refDist: 10 });
    A.set({ x: 6.6, z: 2.2, face: -1, scale: 1.5, fade: 1, refDist: 10 });
  }
  return { W, frame };
}
