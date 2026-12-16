// s02 "What you need first": the array, recalled from the arrays film's locker corridor. Six numbered lockers slide in,
// locker 3 lights up ("walk straight to any one"); the tool card "Array: numbered slots" drops into Tara's satchel.
// The lockers fold down into the shelf of nine letter tiles ("Race car!"), indexes 0..8; tile 0 (R) and tile 8 (!) are named.
// Then the two-ends glance: Tara takes the left end and Arjun the right ("Race you to the middle!").
import { E, ramp, win, lerp, clamp, bump, camRig, studio, eyebrow, tag, hud, pin, text, bar, card, tara, arjun, THREE } from "./lib.js";
import { cinematic, backdrop } from "./cine.js";
import { letterRow, bunting, isDark, TC , ground } from "./tiles.js";
import D from "./data.js";

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }));
  ground(W);
  const P = W.P, cue = info.cues, DUR = info.dur;
  const c = (k, d = 1e9) => cue[k] ?? d;
  const brow = eyebrow(W, info.index, info.title, "Strings");
  const bd = backdrop(W, { cx: 0, z: -9, seed: 17 });
  const flags = bunting(W, [-11, 6.4, -3.2], [11, 6.4, -3.2], { n: 18, sag: 0.9 });
  const row = letterRow(W, D.cells);
  const X = row.X;
  const LK = 6, lockX = (i) => (i - (LK - 1) / 2) * 1.6;
  const lockers = [...Array(LK)].map(() => bar(W, { w: 1.4, d: 0.9 }));
  const lockNum = [...Array(LK)].map((_, i) => tag(W, String(i), { font: "mono", size: 72, weight: 700, color: "#FFFFFF", style: "text-shadow:0 2px 8px rgba(0,0,0,.35)" }));
  const T = tara(W, { refDist: 14 }), A = arjun(W, { refDist: 14 });
  const detMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(isDark(W) ? "#2B3740" : "#3F5563"), roughness: 0.5, transparent: true });
  const dets = [...Array(LK)].map(() => { const g = new THREE.Group(); const h = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.42, 0.08), detMat); h.position.set(0.48, 1.25, 0.48); g.add(h);
    for (let v = 0; v < 3; v++) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.05, 0.04), detMat); m.position.set(0, 2.45 - v * 0.13, 0.46); g.add(m); } W.scene.add(g); return g; });
  const tool = card(W, { edge: P.coral });
  const toolL = tag(W, `<span style="font-family:'JetBrains Mono',monospace;color:${P.coral};margin-right:14px">1</span>Array: numbered slots`, { size: 48, weight: 650, color: P.ink });
  const bagMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(TC(W).wood), roughness: 0.8 });
  const bag = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.42, 0.22), bagMat); bag.castShadow = true; W.scene.add(bag);
  const strap = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.025, 6, 24), bagMat); W.scene.add(strap);
  const arrows = [tag(W, "→", { size: 110, weight: 700, color: P.teal }), tag(W, "←", { size: 110, weight: 700, color: P.indigo })];
  const lockerCol = isDark(W) ? "#4F6472" : "#6F8A9A";

  const cam = camRig([
    { t: 0, pos: [-2.4, 3.8, 14.2], look: [-0.6, 1.9, 0] },
    { t: 0.2, pos: [-0.8, 3.5, 13.6], look: [-0.6, 1.8, 0], d: 3 },
    { t: c("tiles", 9) - 0.6, pos: [0, 3.4, 14.2], look: [0, 1.5, 0], d: 2.4 },
    { t: c("ends", 22) - 0.4, pos: [0, 4.0, 18.6], look: [0, 1.8, 0], d: 2.6 },
  ]);

  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t); brow(t, DUR);
    W.mood({ sun: 0.1, aperture: 0.0005, bloom: 0.45 });
    bd.set(t, { cloudFade: 0.85 }); flags.set(t);

    // lockers: slide in at once, numbers on "numbered", locker 3 lights on "any one", then fold down into tiles
    const fold = ramp(t, c("tiles", 9), 1.2, E.inOut);
    lockers.forEach((lk, i) => {
      const k = ramp(t, 0.05 + i * 0.08, 0.6, E.outBack), hi = win(t, c("anyone", 5), c("array", 7) + 1.2, 0.3) * (i === 3 ? 1 : 0);
      lk.set({ x: lockX(i) + (1 - k) * 6, h: lerp(2.8, 0.1, fold) + 0.25 * hi, fade: k * (1 - fold), color: hi > 0.5 ? P.coral : lockerCol, edge: P.ink3 });
      dets[i].position.set(lockX(i) + (1 - k) * 6, 0, 0); dets[i].scale.set(1, lerp(1, 0.04, fold), 1); dets[i].visible = k * (1 - fold) > 0.05;
      pin(W, lockNum[i], [lockX(i) + (1 - k) * 6, lerp(1.75, 0.1, fold), 0.48], k * (1 - fold) * ramp(t, c("numbered", 2) + i * 0.1, 0.3), { refDist: 12 });
    });

    // the letter tiles rise from the folded lockers
    const rise = D.cells.map((_, i) => ramp(t, c("tiles", 9) + 0.5 + i * 0.08, 0.6, E.outBack));
    const named0 = ramp(t, c("zero", 13), 0.4), named8 = ramp(t, c("eight", 15), 0.4);
    row.set(t, {
      fade: ramp(t, c("tiles", 9), 0.6), tileFade: rise, scale: rise.map((k) => lerp(0.3, 1, k)),
      ring: P.coral, ringK: D.cells.map((_, i) => (i === 0 ? named0 : i === 8 ? named8 : 0)),
      lift: D.cells.map((_, i) => (i === 0 ? 0.18 * bump(t, c("zero", 13), 0.6) : i === 8 ? 0.18 * bump(t, c("eight", 15), 0.6) : 0)),
      idxOp: D.cells.map((_, i) => ramp(t, c("slot", 11) + i * 0.1, 0.3)),
    });

    // Tara (with her satchel) watches from the left; the tool card drops in on "array"
    const tx = lerp(-6.3, X(0) - 2.3, ramp(t, c("tiles", 9) - 0.3, 1.0, E.inOut));
    T.set({ x: tx, z: 0.7, scale: 2.0, face: 1, fade: ramp(t, 0.2, 0.6), glow: 0.2, hop: Math.abs(Math.sin(t * 7)) * 0.06 * win(t, c("tiles", 9) - 0.3, c("tiles", 9) + 0.7, 0.1) + 0.14 * bump(t, c("ends", 22), 0.5) + 0.12 * bump(t, c("race", 1e9), 0.5), nameOp: win(t, c("ends", 22) - 0.3, 1e9, 0.4) });
    bag.position.set(tx + 0.42, 0.75, 0.95); strap.position.set(tx + 0.2, 1.0, 0.85); strap.rotation.set(0, 0, 0.5);
    const tin = ramp(t, c("array", 7), 0.6, E.outBack), tdrop = ramp(t, c("array", 7) + 2.6, 0.9, E.in);
    const cx0 = 3.6, cy0 = 3.6;
    tool.set({ x: lerp(cx0, tx + 0.42, tdrop), y: lerp(lerp(6, cy0, tin), 0.95, tdrop), z: lerp(1.5, 0.95, tdrop), w: lerp(4.6, 0.35, tdrop), h: lerp(1.15, 0.12, tdrop), d: 0.08, rx: -0.15, fade: tin * (1 - ramp(t, c("array", 7) + 3.4, 0.2)) });
    pin(W, toolL, [lerp(cx0, tx + 0.42, tdrop), lerp(lerp(6, cy0, tin), 0.95, tdrop), 1.6], tin * (1 - ramp(t, c("array", 7) + 3.2, 0.3)), { refDist: 12, scale: lerp(1, 0.2, tdrop) });

    // the two ends
    const ak = ramp(t, c("arjun", 25) - 0.4, 1.2, E.out);
    A.set({ x: lerp(10.5, X(8) + 2.3, ak), z: 0.7, scale: 2.0, face: -1, fade: clamp(ak * 3), glow: 0.2, hop: Math.abs(Math.sin(t * 7)) * 0.06 * (ak > 0 && ak < 1 ? 1 : 0) + 0.12 * bump(t, c("race", 1e9), 0.5), nameOp: win(t, c("arjun", 25) - 0.3, 1e9, 0.4) });
    const go = ramp(t, c("race", 1e9), 0.8, E.out);
    pin(W, arrows[0], [lerp(X(0), X(2), go), 0.18, 1.6], win(t, c("race", 1e9), 1e9, 0.3), { refDist: 12 });
    pin(W, arrows[1], [lerp(X(8), X(6), go), 0.18, 1.6], win(t, c("race", 1e9), 1e9, 0.3), { refDist: 12 });
  }
  return { W, frame };
}
