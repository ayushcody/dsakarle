// s02 "What you need first": two tools, each a callback. (1) The lantern tree from the Binary Trees film: six paper
// lanterns hung by ropes, one top lantern ('root') and at most two below each ('children'). (2) The locker corridor from
// the Arrays film: six lockers with indexes 0-5; a coral hop jumps straight to locker 4. Each tool card drops into Tara's
// satchel. On "the same thing" the camera pulls back to show both side by side.
import * as THREE from "three";
import { E, ramp, win, lerp, clamp, camRig, pin, pill, tag, tile, tara as mkTara } from "./lib.js";
import { setup, room, cord, tools, arc, dark } from "./clinic.js";

const LX = -4.2, LT = 5.6; // lantern tree anchor
const LP = [[0, 0], [-1.6, -1.4], [1.6, -1.4], [-2.4, -2.8], [-0.8, -2.8], [0.8, -2.8]].map(([x, y]) => [LX + x, LT + y, 0]);
const KX = (i) => 2.0 + i * 1.15;

export default function create(ctx) {
  const { W, P, DUR, c, brow, bd } = setup(ctx, { seed: 31 });
  const rm = room(W);
  const lmat = new THREE.MeshStandardMaterial({ color: new THREE.Color(P.amber), emissive: new THREE.Color(P.amber), emissiveIntensity: 0.6, roughness: 0.4, transparent: true });
  const lan = LP.map(() => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.36, 24, 16), lmat); m.scale.set(1, 1.25, 1); m.castShadow = true; W.scene.add(m); return m; });
  const ropes = LP.map(() => cord(W, { color: dark(W) ? "#D9CBB3" : "#6E5847" }));
  const top = cord(W, { color: dark(W) ? "#D9CBB3" : "#6E5847" });
  const pRoot = pill(W, "root", { size: 46, color: P.foundInk }), pKids = pill(W, "two children", { size: 46, color: P.coralInk });
  const lockers = [...Array(6)].map(() => tile(W, null, { w: 1.0, h: 2.2, d: 0.6 }));
  const idx = [...Array(6)].map((_, i) => tag(W, String(i), { font: "mono", size: 60, weight: 700, color: P.ink }));
  const hopper = tile(W, null, { w: 0.4, h: 0.4, d: 0.4 });
  const pJump = pill(W, "jump to index 4", { size: 46, color: P.coralInk });
  const T = mkTara(W, { lantern: false });
  const tl = tools(W);

  const cam = camRig([
    { t: 0, pos: [-3.4, 3.4, 10.6], look: [-4.0, 3.5, 0] },
    { t: 0.1, pos: [-3.8, 3.5, 10.0], look: [-4.0, 3.6, 0], d: 6 },
    { t: c("corridor", 14) - 0.4, pos: [4.6, 2.8, 10.4], look: [4.9, 1.7, 0], d: 4.07 },
    { t: c("same", 22) - 0.3, pos: [0.4, 3.6, 15.2], look: [0.4, 2.6, 0], d: 2.2 },
  ]);

  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: 0.5, aperture: 0.0005, bloom: 0.5 }); bd.set(t, { cloudFade: 0.5 });
    rm.set({ z: -3, glow: 0.4 });
    // lanterns appear on "lantern tree", sway gently; root glows green-ish ring via pill; children coral on "two"
    const on = ramp(t, c("lantern", 1.5) - 0.3, 0.6, E.outBack);
    const sway = (i) => 0.05 * Math.sin(t * 1.3 + i * 0.9);
    LP.forEach((p, i) => {
      const k = clamp(ramp(t, c("lantern", 1.5) - 0.3 + i * 0.12, 0.6, E.outBack));
      lan[i].position.set(p[0] + sway(i), p[1] + (1 - k) * 1.2, p[2]); lan[i].visible = k > 0.02;
      lan[i].scale.set(k, 1.25 * k, k);
    });
    lmat.emissiveIntensity = 0.5 + 0.5 * ramp(t, c("bt", 8), 0.6);
    top.set([LP[0][0], 7.6, 0], [LP[0][0] + sway(0), LP[0][1] + 0.4, 0], { fade: on > 0.05 ? 1 : 0, h: 0, r: 0.03 });
    LP.forEach((p, i) => {
      if (!i) return ropes[0].set([0, 0, 0], [0, 1, 0], { fade: 0 });
      const q = LP[(i - 1) >> 1];
      const k = ramp(t, c("parent", 4) + (i - 1) * 0.1, 0.5);
      ropes[i].set([q[0] + sway((i - 1) >> 1), q[1] - 0.42, 0], [p[0] + sway(i), p[1] + 0.42, 0], { fade: k, h: -0.1, r: 0.03, color: k > 0 && t >= c("two", 6) && t < c("bt", 8) + 1 && (i === 1 || i === 2) ? P.coral : undefined });
    });
    pin(W, pRoot, [LP[0][0] + 0.6, LP[0][1], 0.3], win(t, c("root", 10), c("corridor", 14), 0.3), { refDist: 11, ax: 0 });
    pin(W, pKids, [LX, LP[1][1] - 0.05, 0.4], win(t, c("two", 6), c("root", 10) - 0.2, 0.3), { refDist: 11 });
    // lockers
    lockers.forEach((L, i) => {
      const k = clamp(ramp(t, c("corridor", 14) + 0.2 + i * 0.08, 0.5, E.outBack));
      const hit = i === 4 ? win(t, c("jump", 18) + 0.6, c("same", 22) + 1, 0.3) : 0;
      L.set({ x: KX(i), z: 0, fade: k, tint: hit > 0.5 ? P.coral : P.indigo, tintK: hit > 0.5 ? 0.6 : 0.35, scale: lerp(0.6, 1, k) });
      pin(W, idx[i], [KX(i), 1.7, 0.35], k * ramp(t, c("zero", 16), 0.4), { refDist: 11 });
    });
    const hk = ramp(t, c("jump", 18), 0.7, E.inOut);
    const hp = arc([KX(0) - 1.3, 0.2, 1.0], [KX(4), 2.4, 0.5], hk, 1.4);
    hopper.set({ x: hp[0], y: hp[1], z: hp[2], fade: win(t, c("jump", 18) - 0.2, c("same", 22), 0.2), tint: P.coral, tintK: 0.8 });
    pin(W, pJump, [KX(4), 3.15, 0.4], win(t, c("jump", 18) + 0.6, c("same", 22), 0.3), { refDist: 11 });
    T.set({ x: lerp(-1.6, 0.2, ramp(t, c("corridor", 14), 2.0)), z: 1.8, face: 1, nameOp: 1, scale: 1.5, fade: ramp(t, c("corridor", 14), 0.5), refDist: 10 });
    tl(t, [c("root", 10) + 0.4, c("same", 22) + 0.1], { hold: 1.6, y: 260 });
  }
  return { W, frame };
}
