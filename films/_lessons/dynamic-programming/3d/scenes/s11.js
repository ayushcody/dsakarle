// s11 "Spot it" (recognise + examples): in the courtyard at sunset Tara and Arjun sort six cards into two crates.
// Reach for a table: the lesson's examples (Climbing Stairs, Unique Paths, Coin Change). Not this (recognise.notWhen
// and the quiz): most meetings with no overlaps -> greedy; list every subset -> recursion; fewest steps through a maze
// -> breadth-first search. The signal (how many ways, fewest or most, repeats) docks at the top.
import { E, ramp, win, lerp, clamp, camRig, tag, hud, pin, pill, text, card } from "./lib.js";
import { THREE } from "./lib.js";
import { setup, courtyard, cast, lantern, box, cap, mono, ctX, ctZ } from "./fort.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, c, brow, back, DUR, mood, dark } = setup(ctx);
  const C = courtyard(W);
  const { ta, ar } = cast(W); lantern(ta, true); lantern(ar, true);
  const wood = new THREE.MeshStandardMaterial({ color: new THREE.Color(dark ? "#7A5A40" : "#9C7656"), roughness: 0.85 });
  const crate = (x, z) => { const g = new THREE.Group(); W.scene.add(g); g.position.set(x, 0, z);
    [[0, 0.06, 0, 1.9, 0.12, 1.3], [0, 0.45, 0.6, 1.9, 0.8, 0.1], [0, 0.45, -0.6, 1.9, 0.8, 0.1], [0.9, 0.45, 0, 0.1, 0.8, 1.3], [-0.9, 0.45, 0, 0.1, 0.8, 1.3]].forEach(([a, b, cc, w, h, d]) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wood); m.position.set(a, b, cc); m.castShadow = m.receiveShadow = true; g.add(m); });
    return g; };
  const LX = -2.6, RX = 2.6, CZ = 1.4;
  crate(LX, CZ); crate(RX, CZ);
  const cards = [...Array(6)].map((_, k) => card(W, { color: dark ? "#EFE6D6" : "#FFFFFF", edge: k < 3 ? P.found : P.error }));
  const sig = tag(W, "", { size: 44 }), left = tag(W, "", { size: 44 }), right = tag(W, "", { size: 44 });
  const T = { reach: c("reach", 1), ways: c("ways", 3), most: c("most", 5), back: c("back", 7.5), cs: c("cs", 9.5), up: c("up", 10.5), cc: c("cc", 11.5),
    not: c("not", 13), greedy: c("greedy", 17), subset: c("subset", 19), rec: c("rec", 20), maze: c("maze", 22), bfs: c("bfs", 24.5) };
  const lands = [T.cs, T.up, T.cc, T.greedy, T.rec, T.bfs];
  const cam = camRig([
    { t: 0, pos: [0, 5.4, 12.2], look: [0, 0.9, 0.6] },
    { t: 0.05, pos: [0, 5.0, 11.4], look: [0, 0.95, 0.9], d: 4 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    mood({ sun: 1, dusk: 0.9, aperture: 0.0012, bloom: 0.42, fillAt: [0, 4, 6] });
    back.set(t, { glow: dark ? 0.85 : 0.5, cloudFade: 0.5 });
    C.set(t, { refDist: 9 });
    ta.set({ x: LX - 1.7, y: 0, z: CZ + 0.2, scale: 1.5, face: 1, refDist: 8, glow: 0.8, nameOp: 0 });
    ar.set({ x: RX + 1.7, y: 0, z: CZ + 0.2, scale: 1.5, face: -1, refDist: 8, glow: 0.8, nameOp: 0 });
    // each card flies from a sorter's hand into its crate on its word
    cards.forEach((cd, k) => {
      const L = k < 3, t0 = lands[k] - 0.6, u = ramp(t, t0, 0.7, E.inOut);
      const sx = L ? LX - 1.4 : RX + 1.4, ex = (L ? LX : RX) + ((k % 3) - 1) * 0.35;
      cd.set({ x: lerp(sx, ex, u), y: lerp(1.2, 0.35 + (k % 3) * 0.1, u) + Math.sin(Math.PI * u) * 0.9, z: lerp(CZ + 0.3, CZ, u), w: 0.9, h: 0.6, d: 0.05, rx: lerp(0, -1.4, u), rz: Math.sin(t * 2 + k) * 0.08 * (1 - u), fade: ramp(t, t0 - 0.3, 0.3) });
    });
    text(sig, box(P, `<span style="font-size:50px;font-weight:650;color:${P.ink}">${t >= T.ways ? "how many ways?" : ""}${t >= T.most ? ` <span style="color:${P.ink3}">·</span> fewest or most?` : ""}${t >= T.back ? ` <span style="color:${P.ink3}">·</span> <span style="color:${P.coralInk}">repeats</span>` : ""}</span>`, { edge: P.coral, bw: 3 }));
    hud(sig, 960, 120, win(t, T.ways, 1e9, 0.3), { ax: -50, ay: 0 });
    const row = (s, on) => (on ? `<div style="font-size:46px;font-weight:650;color:${P.ink};margin:6px 0">${s}</div>` : "");
    text(left, box(P, `${cap("reach for a table", P.foundInk, 32)}${row(D.reach[0], t >= T.cs)}${row(D.reach[1], t >= T.up)}${row(D.reach[2], t >= T.cc)}`, { edge: P.found, bw: 3, align: "left", pad: "14px 32px" }));
    hud(left, 70, 300, win(t, T.cs - 0.2, 1e9, 0.3), { ax: 0, ay: 0 });
    const arrow = (a, b) => `${a} <span style="color:${P.ink3}">→</span> <span style="color:${P.coralInk}">${b}</span>`;
    text(right, box(P, `${cap("not this", P.error, 32)}${row(arrow("most meetings", "greedy"), t >= T.greedy)}${row(arrow("every subset", "recursion"), t >= T.rec)}${row(arrow("maze steps", "BFS"), t >= T.bfs)}`, { edge: P.error, bw: 3, align: "left", pad: "14px 32px" }));
    hud(right, 1850, 300, win(t, T.greedy - 0.2, 1e9, 0.3), { ax: -100, ay: 0 });
  }
  return { W, frame };
}
