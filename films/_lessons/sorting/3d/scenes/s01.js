// s01 "Ten cards, a million papers" (cold open): morning on the school veranda. Tara's ten cards (data.js cards)
// sort themselves the card way, one key at a time, sliding left past bigger cards; a moves counter ticks to 24
// (code/examples.json cards.slides). Arjun walks in with a crate; a tower of exam papers rises: "1,000,000 exam scores".
// Tara asks her question; the question card and the title "Sorting" close the scene, unanswered.
import { E, ramp, win, lerp, clamp, camRig, studio, eyebrow, tag, hud, pin, text, pill, tara as mkTara, arjun as mkArjun } from "./lib.js";
import { cinematic, backdrop } from "./cine.js";
import { veranda, desk, crate, pcard, stack, arc, docked, cardHtml, cap } from "./desk.js";
import D from "./data.js";

const CARDS = D.cards.cards, N = CARDS.length, CG = 0.66, CX = (i) => (i - (N - 1) / 2) * CG, CY = 1.25;

// the card method on ten cards: after step k (k = 0..9) the first k + 1 cards are sorted
const states = [...Array(N)].map((_, k) => [...CARDS.slice(0, k + 1)].sort((a, b) => a - b).concat(CARDS.slice(k + 1)));
const posOf = (k, v) => states[k].indexOf(v);
let slidesAt = [0];
for (let k = 1; k < N; k++) slidesAt.push(slidesAt[k - 1] + (k - states[k].indexOf(CARDS[k])));

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }));
  const P = W.P, cue = info.cues, DUR = info.dur, c = (k, d = 1e9) => cue[k] ?? d;
  const brow = eyebrow(W, info.index, info.title, "Sorting");
  const bd = backdrop(W, { seed: 14 });
  const ver = veranda(W);
  const dk = desk(W, { w: 7.4, d: 2.2 });
  const cards = CARDS.map(() => pcard(W, { w: 0.6, h: 0.86, d: 0.05, size: 60 }));
  const box = crate(W);
  const tower = stack(W, 46, { w: 1.1, d: 0.8 });
  const T = mkTara(W, { lantern: false }), A = mkArjun(W, { lantern: false });
  const mil = pill(W, "1,000,000 exam scores", { size: 50, color: P.indigo });
  const moves = docked(W), q = docked(W);
  const title = tag(W, `<div style="text-align:center"><div style="font-size:30px;font-weight:600;letter-spacing:0.14em;text-transform:uppercase;color:${P.ink3}">today's lesson</div><div style="font-family:Fraunces,Georgia,serif;font-size:128px;font-weight:600;letter-spacing:-0.02em;color:${P.ink};text-shadow:0 2px 24px ${theme === "dark" ? "rgba(0,0,0,.6)" : "rgba(255,255,255,.7)"}">Sorting</div></div>`, { size: 40 });

  const sortT0 = c("slide", 3), sortT1 = c("done", 12);
  const stepT = (k) => lerp(sortT0, sortT1 - 0.6, (k - 1) / (N - 2));
  const cam = camRig([
    { t: 0, pos: [-0.6, 2.1, 9.2], look: [0, 1.15, 0] },
    { t: 0.1, pos: [0.2, 2.0, 8.4], look: [0, 1.2, 0], d: sortT1 },
    { t: c("arjun", 14) - 0.3, pos: [0.6, 3.2, 12.2], look: [0.4, 1.5, 0], d: 2.4 },
    { t: c("tara", 20) - 0.4, pos: [-1.2, 2.2, 7.2], look: [-1.6, 1.3, 0.4], d: 2.0 },
    { t: c("hold", 26) - 0.4, pos: [0.4, 3.0, 12.4], look: [0.4, 1.7, 0], d: 2.4 },
  ]);

  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.15, aperture: 0.0007, bloom: 0.42 }); bd.set(t, { cloudFade: 0.8 });
    ver.set({ z: -3.4 });
    dk.set({ x: 0, z: 0 });
    // the cards: dealt within the first second, then sorted one key at a time
    let k = 0; for (let s = 1; s < N; s++) if (t >= stepT(s)) k = s;
    const p = k > 0 ? clamp((t - stepT(k)) / 0.7) : 1;
    const allDone = t >= sortT1 - 0.2;
    CARDS.forEach((v, i) => {
      const deal = ramp(t, 0.05 + i * 0.05, 0.45, E.outBack);
      const a = posOf(Math.max(0, k - 1), v), b = posOf(k, v), isKey = k > 0 && v === CARDS[k];
      const e = E.inOut(p);
      const pt = isKey ? arc([CX(a), CY, 0.15], [CX(b), CY, 0.15], e, 0.55) : [lerp(CX(a), CX(b), e), CY, 0];
      const settled = allDone ? ramp(t, sortT1 - 0.2 + i * 0.04, 0.3) : 0;
      cards[i].set({ x: pt[0], y: pt[1] + (1 - deal) * 1.5, z: pt[2] + 0.15, fade: clamp(deal), tint: isKey && p < 1 ? P.coral : settled > 0.5 ? P.found : null, tintK: 0.35, text: v, refDist: 9 });
    });
    const shown = slidesAt[k];
    moves(cardHtml(P, `${cap(P, "little moves")}<div style="font-family:'JetBrains Mono',monospace;font-size:76px;font-weight:700;color:${allDone ? P.foundInk : P.ink}">${allDone ? D.cards.slides : shown}</div>`, { edge: allDone ? P.found : P.rule }), 1830, 160, win(t, sortT0, c("arjun", 14) - 0.3, 0.4), { ax: -100 });
    // Tara at the desk; Arjun walks in with the crate
    T.set({ x: -3.4, z: 0.9, face: 1, scale: 1.5, fade: 1, refDist: 9, hop: 0.12 * Math.max(0, Math.sin((t - c("tara", 1e9)) * 7)) * win(t, c("tara", 1e9), c("tara", 1e9) + 1.2, 0.2) });
    const aw = ramp(t, c("arjun", 14) - 0.6, 2.2, E.out), down = ramp(t, c("arjun", 14) + 1.6, 0.6, E.inOut);
    const ax = lerp(8.5, 4.4, aw);
    A.set({ x: ax, z: 0.9, face: -1, scale: 1.5, fade: ramp(t, c("arjun", 14) - 0.6, 0.4), refDist: 9, hop: aw < 1 ? Math.abs(Math.sin(t * 7)) * 0.06 : 0 });
    const bx = lerp(ax - 0.7, 2.9, down), by = lerp(0.6, 0.72, down);
    box.set({ x: bx, y: by + Math.sin(Math.PI * down) * 0.4, z: lerp(1.0, 0.1, down), fade: ramp(t, c("arjun", 14) - 0.6, 0.4), lid: 1 - ramp(t, c("arjun", 14) + 2.2, 0.4) });
    // the papers rise out of the crate: a tower far taller than the cards
    const rise = ramp(t, c("million", c("arjun", 14) + 2.6), 1.8, E.out);
    tower.set({ x: 2.9, y: 1.52, z: 0.1, count: Math.round(46 * rise), th: 0.075, fade: rise > 0.01 ? 1 : 0 });
    pin(W, mil, [2.9, 1.52 + 46 * 0.075 * rise + 0.5, 0.1], win(t, c("million", c("arjun", 14) + 2.6) + 0.6, c("title", 1e9) - 0.4, 0.4), { refDist: 11 });
    // the question, left unanswered; then the title
    q(cardHtml(P, `<div style="font-size:52px;font-weight:650;color:${P.ink}">Why is the card way <span style="color:${P.error}">hopeless</span> for a million?</div>`, { edge: P.coral, bw: 3 }), 960, 120, win(t, c("hopeless", 1e9), c("title", 1e9) - 0.3, 0.4));
    hud(title, 960, 150, win(t, c("title", 1e9), DUR + 1, 0.6), { ax: -50, ay: 0, scale: lerp(0.94, 1, ramp(t, c("title", 1e9), 2, E.out)) });
  }
  return { W, frame };
}
