// s02 "What you need first" (prereqs linked-lists, two-pointers). Tool 1: the fair train from the linked lists film
// (carriages joined by couplings) morphs into the race stones 3, 2, 0, -4 (the cycle preset's values); the last arrow
// points to null, then swings back to an earlier stone: a track that never ends. Tool 2: two pointers: Tara and
// Arjun on the first stone, moved by a rule (one step, two steps). Tool cards drop into Tara's satchel (bottom left).
import { tag, hud, pin, text, camRig, THREE } from "./lib.js";
import { node, arrow, cinder, station, nullBox, line1, mono } from "./world.js";
import { setup, member, XS, hopAt, E, ramp, win, clamp, lerp } from "./film.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c, haze, theme } = setup(ctx);
  const V = D.cycle.values;
  const st = station(W, {});
  const trk = cinder(W);
  const rails = [-0.42, 0.42].map(() => { const m = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ color: new THREE.Color(theme === "dark" ? "#8A8580" : "#6E6660"), roughness: 0.4, metalness: 0.4, transparent: true })); m.receiveShadow = true; W.scene.add(m); return m; });
  const roofs = [P.coral, P.amber, P.teal, P.indigo];
  const nodes = V.map((_, i) => node(W, { roof: roofs[i] }));
  const arrows = [0, 1, 2].map(() => arrow(W));
  const last = arrow(W);
  const nul = nullBox(W);
  const tara = member(W, "Tara"), arjun = member(W, "Arjun");
  const card = (n, name, sub) => tag(W, `<div style="background:${P.raised};border:3px solid ${P.coral};border-radius:18px;padding:14px 30px;box-shadow:0 18px 50px rgba(0,0,0,.18)">
      <div style="font-size:40px;font-weight:650;letter-spacing:0.08em;text-transform:uppercase;color:${P.coralInk}">tool ${n}</div>
      <div style="font-size:52px;font-weight:700;color:${P.ink}">${name}</div><div style="font-size:40px;color:${P.ink2}">${sub}</div></div>`, { size: 40 });
  const t1 = card(1, "Linked list", "each one knows who's next"), t2 = card(2, "Two pointers", "two markers, one rule each");
  const bag = tag(W, "", { size: 40 });
  const never = tag(W, "never ends", { font: "hand", size: 60, color: P.coralInk });
  const r1 = tag(W, "+1", { font: "mono", size: 56, weight: 700, color: P.teal, style: `background:${P.raised};border:3px solid ${P.teal};padding:2px 16px;border-radius:12px` });
  const r2 = tag(W, "+2", { font: "mono", size: 56, weight: 700, color: P.indigo, style: `background:${P.raised};border:3px solid ${P.indigo};padding:2px 16px;border-radius:12px` });

  const cam = camRig([
    { t: 0, pos: [-1.0, 3.4, 12.0], look: [-0.6, 1.0, 0] },
    { t: 0.1, pos: [-0.4, 3.6, 12.6], look: [-0.2, 1.0, 0], d: c("stones", 8) },
    { t: c("stones", 8) - 0.2, pos: [0.6, 5.0, 14.4], look: [0.6, 0.8, -0.4], d: 2.4 },
    { t: c("back", 16) - 0.4, pos: [0.4, 7.4, 15.0], look: [0.2, 0.4, -1.6], d: 2.4 },
    { t: c("both", 28) - 0.4, pos: [-2.8, 4.2, 11.6], look: [-2.6, 1.2, 0], d: 2.4 },
  ]);

  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.3, storm: 0.1, aperture: 0.0006, bloom: 0.48 }); haze(0.35);
    st.set(t, { glow: 0.7, dark: 0.05 });
    // the train rolls in on rails; on "these stones" the carriages become stones on the cinder track
    const morph = ramp(t, c("stones", 1e9), 1.2, E.inOut), car = 1 - morph;
    const roll = (1 - ramp(t, 0, 2.6, E.out)) * -6;
    rails.forEach((m, i) => { m.scale.set(22, 0.07, 0.07); m.position.set(0, 0.08, i ? 0.42 : -0.42); m.material.opacity = car; m.visible = car > 0.01; });
    trk.set({ path: (u) => [lerp(-9, 9, u), 0], fade: morph });
    V.forEach((v, i) => nodes[i].set({ x: XS[i] + roll * car, value: v, car, roll: (XS[i] + roll) / 0.17, y: 0 }));
    arrows.forEach((a, i) => a.set({ a: nodes[i].out(), b: nodes[i + 1].in(), bend: 0.25 + 0.15 * car, color: win(t, c("next", 1e9), c("next", 1e9) + 1.4, 0.2) > 0.5 ? P.coral : P.ink2 }));
    // the last arrow: to null, then it swings back to the first stone (and the track never ends)
    const sw = ramp(t, c("back", 1e9), 1.4, E.inOut);
    const nk = ramp(t, c("straight", 1e9) - 0.2, 0.8, E.out);
    nul.set({ x: XS[3] + 2.5, fade: nk * (1 - 0.7 * sw), labelOp: 1, color: t > c("null", 1e9) && sw < 0.5 ? P.coralInk : P.ink2 });
    const A = nodes[3].back(), Bn = nul.in(), Bb = nodes[0].back();
    last.set({ a: sw > 0 ? A : nodes[3].out(), b: sw > 0 ? Bb : Bn, bend: sw > 0 ? 0.5 : 0.2, bz: sw > 0 ? -5.5 * sw : 0, k: sw > 0 ? sw : nk, color: sw > 0 ? P.coral : P.ink2, glow: sw > 0 ? 0.3 : 0.12 });
    pin(W, never, [-0.4, 0.5, -3.4], win(t, c("never", 1e9), c("tp", 1e9) - 0.3, 0.3), { refDist: 13 });
    // tool cards: centre-top, then into the satchel (bottom left)
    const into = (k0, k1) => ramp(t, k1 - 0.6, 0.7, E.inOut);
    const a1 = ramp(t, c("ll", 1e9) - 0.2, 0.4, E.out), i1 = into(0, c("tp", 1e9)), a2 = ramp(t, c("tp", 1e9) + 0.2, 0.4, E.out), i2 = ramp(t, c("both", 1e9) - 0.5, 0.7, E.inOut);
    hud(t1, lerp(960, 180, i1), lerp(140, 980, i1), a1 * (1 - i1), { ax: -50, scale: lerp(1, 0.3, i1) });
    hud(t2, lerp(960, 180, i2), lerp(140, 980, i2), a2 * (1 - i2), { ax: -50, scale: lerp(1, 0.3, i2) });
    const chip = (s, on) => (on ? `<span style="display:inline-block;margin-left:12px;padding:4px 14px;border-radius:10px;border:2px solid ${P.coral};font-size:40px;font-weight:650;color:${P.ink}">${s}</span>` : "");
    text(bag, `<div style="background:${P.raised};border:2px solid ${P.rule};border-radius:14px;padding:8px 18px;box-shadow:0 10px 30px rgba(0,0,0,.15);font-size:40px;font-weight:650;color:${P.ink3}">SATCHEL${chip("linked list", i1 > 0.95)}${chip("two pointers", i2 > 0.95)}</div>`);
    hud(bag, 76, 1000, win(t, c("tp", 1e9) - 0.2, 1e9, 0.3), { ay: -100 });
    // tool 2: Tara and Arjun on the first stone; one step, two steps
    const on = ramp(t, c("both", 1e9) - 0.3, 0.5);
    const tk = ramp(t, c("tara", 1e9), 0.6, E.inOut), ak1 = ramp(t, c("arjun", 1e9), 0.42, E.inOut), ak2 = ramp(t, c("arjun", 1e9) + 0.42, 0.42, E.inOut);
    // each keeps a side of the stones (Tara left, Arjun right): hopping stone centre to stone centre, Arjun landed inside Tara
    // on stone 1 and the two z-fought (1:22.2), and each hop began with a 0.35-unit jump to the centre
    const tp = tk > 0 ? hopAt([XS[0] - 0.33, 0], [XS[1] - 0.33, 0], tk) : { x: XS[0] - 0.33, y: 1.11, z: 0 };
    const ap = ak2 > 0 ? hopAt([XS[1] + 0.38, 0], [XS[2] + 0.38, 0], ak2) : ak1 > 0 ? hopAt([XS[0] + 0.38, 0], [XS[1] + 0.38, 0], ak1) : { x: XS[0] + 0.38, y: 1.11, z: 0 };
    tara.set({ x: tp.x, y: tp.y, z: 0.05, fade: on, scale: 1.3, glow: 0.7 });
    arjun.set({ x: ap.x, y: ap.y, z: 0.05, fade: on, scale: 1.3, ny: tk > 0 && ak1 === 0 ? 0.45 : tk === 0 ? 1.0 : 0.45, glow: 0.7 });
    pin(W, r1, [XS[1], 0.55, 1.2], win(t, c("tara", 1e9) + 0.4, 1e9, 0.3), { refDist: 11 });
    pin(W, r2, [XS[2], 0.55, 1.2], win(t, c("arjun", 1e9) + 0.8, 1e9, 0.3), { refDist: 11 });
    void mono; void line1; void clamp;
  }
  return { W, frame };
}
