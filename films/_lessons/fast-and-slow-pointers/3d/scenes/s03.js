// s03 "The tortoise and the hare" (mentalModel metaphor + click): a straight cinder road to the station gate. Tara
// (tortoise, one step) and Arjun (hare, two steps) set off together: Arjun reaches the gate while Tara is exactly
// halfway. Then the road bends into a ring (same length); Arjun comes round behind Tara and catches her. The click
// sentence docks top centre; "runs off the end: no loop" docks at the bottom.
import { tag, hud, pin, text, camRig, THREE } from "./lib.js";
import { cinder, station, line1 } from "./world.js";
import { setup, member, E, ramp, win, clamp, lerp } from "./film.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c, haze } = setup(ctx);
  const L = 18, R = L / (2 * Math.PI), ZC = -0.6, X0 = -9;
  const st = station(W, {});
  const trk = cinder(W, { n: 160 });
  const tara = member(W, "Tara", "tortoise"), arjun = member(W, "Arjun", "hare");
  // the gate at the end of the straight road
  const gm = new THREE.MeshStandardMaterial({ color: new THREE.Color(P.error), roughness: 0.6, transparent: true });
  const gate = new THREE.Group();
  [-1.1, 1.1].forEach((z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.2, 2.2, 0.2), gm); m.position.set(0, 1.1, z); m.castShadow = true; gate.add(m); });
  const beamM = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.28, 2.5), gm); beamM.position.set(0, 2.0, 0); beamM.castShadow = true; gate.add(beamM);
  W.scene.add(gate);
  const endL = tag(W, "the end", { font: "hand", size: 60, color: P.error });
  const half = tag(W, "halfway", { font: "hand", size: 60, color: P.teal });
  const caught = tag(W, "caught!", { font: "hand", size: 66, color: P.coralInk });
  const top = tag(W, "", { size: 40 }), bot = tag(W, "", { size: 40 });

  const straightP = (s) => [X0 + s, 0];
  const ringP = (s) => { const a = -Math.PI / 2 + s / R; return [R * Math.cos(a), ZC - R * Math.sin(a)]; };
  const roadAt = (s, m) => { const a = straightP(s), b = ringP(((s % L) + L) % L); return [lerp(a[0], b[0], m), lerp(a[1], b[1], m)]; };

  const cam = camRig([
    { t: 0, pos: [-5.4, 3.0, 8.6], look: [-7.2, 1.2, 0] },
    { t: 0.1, pos: [-5.0, 3.1, 9.0], look: [-6.8, 1.2, 0], d: c("road", 6) },
    { t: c("road", 6) - 0.2, pos: [-0.8, 6.6, 19.0], look: [0.0, 0.8, -0.5], d: 2.6 },
    { t: c("end", 9) - 1.6, pos: [3.0, 5.2, 15.0], look: [3.0, 0.8, 0], d: 2.0 },
    { t: c("bend", 14) - 0.2, pos: [0, 7.6, 11.6], look: [0, 0.2, -0.8], d: 2.4 },
    { t: c("arj", 22) - 0.3, pos: [0.8, 4.4, 9.2], look: [0.4, 0.9, -0.6], d: 2.2 },
    { t: c("idea", 26) - 0.3, pos: [0, 8.4, 12.6], look: [0, 0.0, -0.8], d: 2.6 },
  ]);

  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.25, storm: 0.05, aperture: 0.0006, bloom: 0.45 }); haze(0.25);
    st.set(t, { glow: 0.5 });
    const m = ramp(t, c("bend", 1e9), 1.6, E.inOut);
    trk.set({ path: (u) => roadAt(u * L, m) });
    gate.position.set(X0 + L + 0.2, 0, 0); gate.scale.setScalar(Math.max(0.01, 1 - m)); gate.visible = m < 0.99;
    gm.opacity = 1 - m;
    // part A: the straight road. Arjun covers L while Tara covers L / 2.
    const a0 = c("ahead", 1e9) - 0.4, a1 = c("end", 1e9) + 0.2, s0 = 0.9;
    const kA = clamp((t - a0) / (a1 - a0));
    let sT = s0 + (L / 2 - s0 / 2) * kA * 1, sA = s0 + (L - 0.3 - s0) * kA;
    sT = s0 + (sA - s0) / 2; // exactly half of the hare's distance
    // part B: the ring. Both go back to the start, then run: the hare gains one lap and catches her.
    const b0 = c("run", 1e9) - 0.2, b1 = c("catch", 1e9) + 0.1, back = ramp(t, c("bend", 1e9), 1.0, E.inOut);
    const v = L / (b1 - b0), tb = clamp(t - b0, 0, b1 - b0);
    let sTb = 0.3 + v * tb, sAb = 0.3 + 2 * v * tb;
    if (back > 0) { sT = lerp(sT, sTb, back); sA = lerp(sA, sAb, back); }
    const runA = t > a0 && t < a1, runB = t > b0 && t < b1;
    const pos = (s) => roadAt(s, m);
    // on the ring Arjun also runs half a unit behind his count, so at the start line and at the catch he stands beside Tara
    // (a lane apart alone, he hid behind her from the front)
    const sA2 = sA - 0.5 * m, pT = pos(sT), pA = pos(sA2);
    const dir = (s) => { const a = pos(s - 0.05), b = pos(s + 0.05); return b[0] >= a[0] ? 1 : -1; };
    // two lanes all the way round (Tara outside, Arjun inside on the ring). On the ring they used to share one line, so from
    // the catch on they stood in one spot and their bodies z-fought (blue and green swapping every frame, 1:55.8)
    const lane = (s, p, k) => { const a = pos(s - 0.05), b = pos(s + 0.05), dx = b[0] - a[0], dz = b[1] - a[1], n = Math.hypot(dx, dz) || 1; return [p[0] - (dz / n) * k, p[1] + (dx / n) * k]; };
    const lT = lane(sT, pT, 0.35), lA = lane(sA2, pA, -0.35);
    const run = (ph) => (runA || runB ? Math.abs(Math.sin(t * 9 + ph)) * 0.12 : 0);
    const cheer = win(t, c("catch", 1e9) + 0.1, c("catch", 1e9) + 1.6, 0.2) * Math.abs(Math.sin(t * 8)) * 0.25;
    tara.set({ x: lT[0], z: lT[1], hop: run(0), face: dir(sT), glow: 0.6, ny: 0.45 });
    arjun.set({ x: lA[0], z: lA[1], hop: run(1.7) + cheer, face: dir(sA), glow: 0.6, ny: Math.hypot(pA[0] - pT[0], pA[1] - pT[1]) < 3.0 ? 1.05 : 0.45 });
    pin(W, endL, [X0 + L + 0.2, 2.7, 0], win(t, c("end", 1e9), c("bend", 1e9), 0.3) * (1 - m), { refDist: 14 });
    pin(W, half, [pT[0], 0.1, pT[1] + 1.3], win(t, c("half", 1e9) - 0.2, c("bend", 1e9), 0.3), { refDist: 14 });
    pin(W, caught, [pA[0], 3.6, pA[1]], win(t, c("catch", 1e9) + 0.1, c("idea", 1e9), 0.3), { refDist: 12 });
    // the click (top), and the other half of the rule (bottom)
    text(top, line1(P, `Different speeds meet again <span style="color:${P.coralInk}">only on a loop</span>`, { size: 52, edge: P.coral, bw: 3 }));
    hud(top, 960, 140, win(t, c("click", 1e9) - 0.2, 1e9, 0.4), { ax: -50 });
    text(bot, line1(P, `fast runs off the end → <b>no loop</b>`, { size: 50 }));
    hud(bot, 960, 900, win(t, c("off", 1e9) - 0.1, 1e9, 0.4), { ax: -50, ay: -50 });
  }
  return { W, frame };
}
