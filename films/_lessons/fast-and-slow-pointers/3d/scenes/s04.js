// s04 "Name it": back on the fogged track. The stones are the site's node boxes 3, 2, 0, -4 (cycle preset) with next
// arrows; the lesson page's words land one at a time: linked list, node, head, slow, fast (with the Stage's own
// annotations "1 step a lap" / "2 steps a lap"), cycle. The tail's arrow leads into the fog: null, or back?
import { tag, hud, pin, text, camRig } from "./lib.js";
import { node, arrow, cinder, fogBank, station, flatPin, nullBox, line1, mono } from "./world.js";
import { setup, member, XS, UZ, rhoPath, E, ramp, win, clamp, lerp } from "./film.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c, haze } = setup(ctx);
  const V = D.cycle.values, tr = D.cycle;
  const st = station(W, {});
  const trk = cinder(W);
  const fog = fogBank(W, { x0: -9, x1: 14, z0: -11, z1: 3.5 });
  const nodes = V.map(() => node(W));
  const arrows = [0, 1, 2].map(() => arrow(W));
  const stub = arrow(W, { color: P.coral });
  const nul = nullBox(W);
  const tara = member(W, "Tara", "slow"), arjun = member(W, "Arjun", "fast");
  const head = flatPin(W, "head", P.ink2);
  const top = tag(W, "", { size: 40 }), bot = tag(W, "", { size: 40 });
  const nodeL = tag(W, "node", { font: "hand", size: 60, color: P.coralInk });
  const what = tag(W, "?", { font: "serif", size: 140, weight: 700, color: P.coralInk });
  const path = rhoPath();

  const cam = camRig([
    { t: 0, pos: [-1.5, 5.2, 13.5], look: [-1.0, 0.8, -0.5] },
    { t: 0.1, pos: [-1.2, 5.6, 14.2], look: [-0.8, 0.8, -0.6], d: 3 },
    { t: c("node", 4) - 0.3, pos: [-3.6, 3.6, 9.6], look: [-3.6, 1.0, 0], d: 2.2 },
    { t: c("tara", 9) - 0.3, pos: [-5.0, 3.0, 8.2], look: [-5.6, 1.5, 0], d: 2.2 },
    { t: c("lap", 14) - 0.3, pos: [-2.6, 4.6, 11.8], look: [-2.6, 1.0, 0], d: 2.2 },
    { t: c("fog", 20) - 0.4, pos: [-1.0, 6.2, 16.4], look: [-0.7, 1.0, -1.2], d: 2.6 },
  ]);

  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.3, storm: 0.15, aperture: 0.0006, bloom: 0.5 }); haze(0.6);
    st.set(t, { glow: 0.8, dark: 0.1 });
    trk.set({ path });
    // fog over the return and past the tail; the row itself is clear
    fog.set(t, { op: W.theme === "dark" ? 0.36 : 0.4, mask: (x, z) => clamp((-z - 1.3) / 1.4) + clamp((x - XS[3] - 1.0) / 1.2) });
    V.forEach((v, i) => nodes[i].set({ x: XS[i], value: v,
      tint: i === 1 && t > c("node", 1e9) && t < c("tara", 1e9) ? P.coral : face0, tintK: 0.22 * win(t, c("node", 1e9), c("tara", 1e9), 0.3),
      edge: (i === 1 && t > c("node", 1e9) && t < c("tara", 1e9)) ? P.coral : undefined }));
    arrows.forEach((a, i) => a.set({ a: nodes[i].out(), b: nodes[i + 1].in(), bend: 0.25 }));
    // the tail's next: into the fog
    const fk = ramp(t, c("fog", 1e9), 1.0, E.out);
    stub.set({ a: nodes[3].out(), b: [XS[3] + 1.9, 0.6, -2.8], bend: 0.15, bx: 0.6, k: fk, color: P.coral, glow: 0.3 });
    nul.set({ x: XS[3] + 2.9, z: 0.6, fade: 0.55 * win(t, c("null", 1e9) - 0.3, 1e9, 0.4), labelOp: 1 });
    pin(W, what, [XS[3] + 1.4, 2.6, -2.6], win(t, c("back", 1e9), 1e9, 0.4), { refDist: 12, scale: 1 + 0.06 * Math.sin(t * 3) });
    pin(W, nodeL, [XS[1], 1.75, 0.6], 0); // the handwritten "node" sat under the 40 px floor; the top line names it
    head.set({ x: XS[0], z: 1.05, fade: win(t, c("head", 1e9), 1e9, 0.3), lz: 0.85 });
    // the cast stand on the head node
    const hp = (k) => (t > c(k, 1e9) && t < c(k, 1e9) + 0.5 ? Math.sin(Math.PI * (t - c(k, 1e9)) / 0.5) * 0.3 : 0);
    tara.set({ x: XS[0] - 0.33, y: 1.11, z: 0.05, scale: 1.3, hop: hp("tara"), nameOp: ramp(t, c("tara", 1e9), 0.3), glow: 0.8, ndx: -108 });
    arjun.set({ x: XS[0] + 0.38, y: 1.11, z: 0.05, scale: 1.3, hop: hp("arjun"), nameOp: ramp(t, c("arjun", 1e9), 0.3), glow: 0.8, ndx: 112 });
    // docked words: top = the term, bottom = the rule
    const term = t < c("cycle", 1e9) - 0.2 ? `a <b>linked list</b> of <b>nodes</b>` : `loops back = a <span style="color:${P.coralInk}"><b>cycle</b></span>`;
    text(top, line1(P, term, { size: 52 }));
    hud(top, 960, 150, win(t, c("ll", 1e9), c("fog", 1e9) - 0.3, 0.3) + win(t, c("cycle", 1e9) - 0.2, c("fog", 1e9) - 0.3, 0.3) * 0, { ax: -50 });
    text(bot, line1(P, `each lap: ${mono("slow", P.teal)} <b>1</b> step · ${mono("fast", P.indigo)} <b>2</b> steps`, { size: 50 }));
    hud(bot, 960, 900, win(t, c("lap", 1e9), c("fog", 1e9) - 0.3, 0.3), { ax: -50, ay: -50 });
    void tr; void UZ; void lerp;
  }
  const face0 = undefined;
  return { W, frame };
}
