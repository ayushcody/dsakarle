// s09 "Spot it" (content/topics recognise + examples + practice): two columns. Reach for it: a list that may loop back;
// the middle in one pass; Linked List Cycle; Middle of the Linked List; Linked List Cycle II; Happy Number. Not this:
// an array's middle -> index n // 2; memory to spare -> a hash set; k-th from the end -> a gap, not two speeds.
// The proved track waits behind, out of focus.
import { tag, hud, text, camRig } from "./lib.js";
import { node, arrow, cinder, station } from "./world.js";
import { setup, member, XS, UZ, rhoPath, E, ramp, win } from "./film.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c, haze, theme } = setup(ctx);
  const V = D.cycle.values;
  const st = station(W, {});
  const trk = cinder(W);
  const nodes = V.map(() => node(W)), arrows = [0, 1, 2].map(() => arrow(W)), back = arrow(W, { r: 0.075, color: P.found });
  const tara = member(W, "Tara", "slow"), arjun = member(W, "Arjun", "fast");
  const path = rhoPath();
  const L = [["loop", "a list that might <b>loop back</b>"], ["mid", "its <b>middle</b>, in one pass"], ["lc", "Linked List Cycle"], ["ml", "Middle of the Linked List"], ["c2", "Linked List Cycle II"], ["happy", "Happy Number"]];
  const Rn = [["arr", "an array's middle", "index n // 2"], ["hash", "memory to spare", "a hash set"], ["kth", "k-th from end", "a gap, not two speeds"]];
  const left = tag(W, "", { size: 40 }), right = tag(W, "", { size: 40 });
  const panel = theme === "dark" ? "rgba(27,26,24,.94)" : "rgba(255,255,255,.95)";
  const cam = camRig([
    { t: 0, pos: [0, 3.0, 12.5], look: [0, 2.6, -1] },
    { t: 0.2, pos: [0.8, 3.3, 14.0], look: [0.6, 2.8, -1], d: 20 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: W.theme === "dark" ? 0 : 0.15, aperture: 0.002, bloom: 0.42 }); haze(0.2);
    W._focus = 30;
    st.set(t, { glow: 0.2 });
    trk.set({ path });
    V.forEach((v, i) => nodes[i].set({ x: XS[i], value: v, labelOp: 0.6 }));
    arrows.forEach((a, i) => a.set({ a: nodes[i].out(), b: nodes[i + 1].in(), bend: 0.25 }));
    back.set({ a: nodes[3].back(), b: nodes[1].back(), bend: 0.35, bx: 1.5, bz: UZ });
    tara.set({ x: XS[3] - 0.36, y: 1.11, z: 0.05, scale: 1.3, nameOp: 0, glow: 0.3 });
    arjun.set({ x: XS[3] + 0.38, y: 1.11, z: 0.05, scale: 1.3, nameOp: 0, glow: 0.3 });
    const item = (k, html, col) => { const o = ramp(t, c(k, 1e9) - 0.15, 0.4, E.out); return `<div style="opacity:${o.toFixed(2)};transform:translateX(${((1 - o) * -30).toFixed(0)}px);margin-top:12px;padding:8px 20px;border-radius:14px;background:${panel};border:3px solid ${col};font-size:44px;font-weight:600;color:${P.ink}">${html}</div>`; };
    text(left, `<div style="width:740px"><div style="font-size:40px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:${P.teal};padding:6px 12px;background:${panel};border-radius:12px;display:inline-block">✓ reach for it</div>${L.map(([k, s]) => item(k, s, P.teal)).join("")}</div>`);
    hud(left, 110, 160, win(t, c("when", 0.4) - 0.1, 1e9, 0.3));
    text(right, `<div style="width:920px"><div style="font-size:40px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:${P.error};padding:6px 12px;background:${panel};border-radius:12px;display:inline-block">✗ not this</div>${Rn.map(([k, s, a]) => item(k, `${s} <span style="color:${P.ink3}">→</span> <span style="color:${P.coralInk}">${a}</span>`, P.error)).join("")}</div>`);
    hud(right, 900, 160, win(t, c("arr", 1e9) - 0.4, 1e9, 0.3));
  }
  return { W, frame };
}
