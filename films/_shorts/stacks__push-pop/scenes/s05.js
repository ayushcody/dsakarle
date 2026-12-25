// s05 "What came back" (frame 12, done), the SIGNATURE: the camera glides low round the empty pile while the five reads
// (every pop and peek, from the trace) arc out of the open top one by one, on the words that name them, and land in a row
// in front: 7, 3, 1, 3 light found-green in a wave, and the underflow's "nothing" is an error-red ring with no plate.
// The cost card (lesson: O(1) per push, pop or peek; O(n) space). Arjun's line lifts the second 3 (pushed first, out last).
import { camRig, THREE } from "./lib.js";
import { paperTile } from "./stackpic.js";
import { setup, member, hopAt, costCard, F, E, ramp, win, tag, hud, text, pin, pill, clamp, lerp } from "./stk.js";
import { rigOf, taraOf, hudOf, TARA, BASE, SX, SZ, readsAt } from "./pp.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c, world } = setup(ctx);
  const r = rigOf(W), tara = taraOf(W), H = hudOf(W), arjun = member(W, "Arjun", "");
  const R = readsAt(F[12]);                                     // ["7", "3", "1", "3", "nothing"]
  const tiles = R.map((v) => (v === "nothing" ? null : paperTile(W, v, { w: 1.05, h: 1.05, d: 0.6, size: 84 })));
  const none = pill(W, "nothing", { size: 48, color: P.error, style: `border:3px solid ${P.error}` });
  const ringMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(P.error), transparent: true, depthWrite: false, side: THREE.DoubleSide });
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.46, 0.54, 48), ringMat); ring.rotation.x = -Math.PI / 2; W.scene.add(ring);
  const cost = tag(W, "", { size: 40 });
  const RX = (j) => SX - 1.2 + j * 1.25, RZ = SZ + 1.4;
  const lands = ["r0", "r1", "r2", "r3", "r4"].map((k, j) => c(k, 2 + j));
  const cam = camRig([
    { t: 0, pos: BASE.pos, look: BASE.look },
    { t: 0.3, pos: [-2.4, 3.3, 15.4], look: [1.2, 1.0, SZ + 0.9], d: 5.0, e: E.inOut },
    { t: c("arjun", 14) - 0.6, pos: [-0.6, 3.4, 15.6], look: [1.3, 1.1, SZ + 0.9], d: 2.6 },
  ]);
  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const warm = ramp(t, 0, 6);
    world(t, { sun: 0.5 + 0.3 * warm, lamps: 0.2 + 0.3 * warm });
    r.set(t, 12, { idxOp: 0 });
    const wave = c("wave", 6);
    R.forEach((v, j) => {
      const k = ramp(t, lands[j] - 0.15, 0.75, E.inOut);
      const [x0, y0, z0] = [SX, r.sp.slotY(4) + 0.2, SZ], x1 = RX(j), z1 = RZ;
      const x = lerp(x0, x1, k), z = lerp(z0, z1, k), y = lerp(y0, 0, E.in(k)) + Math.sin(Math.PI * k) * 0.8;
      const g = ramp(t, wave + j * 0.22, 0.35);
      if (tiles[j]) {
        const lift = j === 3 ? 0.5 * Math.sin(Math.PI * clamp((t - c("arjun")) / 1.6)) : 0;
        tiles[j].set({ x, y: y + Math.max(0, lift), z, fade: ramp(t, lands[j] - 0.15, 0.25), tint: P.found, tintK: 0.12 * g, edge: g > 0.5 ? P.found : P.edge, color: P.ink, refDist: 11, scale: 1 + 0.08 * Math.sin(Math.PI * clamp((t - wave - j * 0.22) / 0.4)) });
      } else {
        const rk = ramp(t, lands[j] + 0.4, 0.4);
        ring.visible = rk > 0.01; ring.position.set(x1, 0.02, z1); ringMat.opacity = 0.85 * rk;
        pin(W, none, [x1, 0.15, z1 + 0.75], rk, { refDist: 11 });
      }
    });
    tara.set({ x: TARA.x, z: TARA.z, scale: 1.55, nameOp: 0, face: 1 });
    arjun.set({ x: RX(4) + 1.5, z: RZ - 0.3, scale: 1.55, face: -1, y: hopAt(t, c("arjun")), fade: ramp(t, c("cost", 8) - 0.5, 0.6), nameOp: 0 });
    H.reads(F[12], win(t, c("r0") + 0.4, 1e9, 0.3), { edge: t >= wave ? P.found : P.rule });
    text(cost, costCard(P, "per push, pop or peek"));
    hud(cost, 960, 100, win(t, c("cost") - 0.1, 1e9, 0.4), { ax: -50 });
  }
  return { W, frame };
}
