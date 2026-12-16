// s08 "Slow vs smart": trying every plan against one sorted pass (code: race). Left, a tower of plan slabs climbs while its
// counter runs to 4,096 plans for 12 requests; right, greedy's 12 checks tick green one by one after one sort. Then 30
// requests: 1,073,741,824 plans (the tower leaves the frame) against 30 checks. Cost: O(n log n), keeps two numbers.
import { E, ramp, win, lerp, clamp, camRig, studio, eyebrow, THREE } from "./lib.js";
import { cinematic } from "./cine.js";
import { fort, lane, stone, card2, mono, cap, moodOf, COL } from "./world.js";
import D from "./data.js";

const fmtN = (n) => Math.round(n).toLocaleString("en-US");
export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }), { fogNear: 40, fogFar: 160 });
  const P = W.P, C = COL(W), cue = info.cues, DUR = info.dur, c = (k, d) => cue[k] ?? d;
  const brow = eyebrow(W, info.index, info.title, "Greedy");
  const ft = fort(W, { z: -13 });
  const Rc = D.race, Y = D.day;
  const L = lane(W, { h0: Y.h0, h1: Y.h1, HW: 1.0, z: -5.0 });
  const kept = Y.kept.map(() => stone(W, { size: 40 }));
  // the tower of plans (instanced slabs)
  const NT = 90, slabG = new THREE.BoxGeometry(2.2, 0.1, 1.3), slabM = new THREE.MeshStandardMaterial({ roughness: 0.8 });
  const tower = new THREE.InstancedMesh(slabG, slabM, NT); tower.castShadow = true; tower.frustumCulled = false; W.scene.add(tower);
  const M = new THREE.Matrix4(), V = new THREE.Vector3(), Q = new THREE.Quaternion(), S = new THREE.Vector3(1, 1, 1), col = new THREE.Color();
  // greedy's checks: 30 small blocks in rows of 10
  const blkG = new THREE.BoxGeometry(0.46, 0.46, 0.46), blkM = new THREE.MeshStandardMaterial({ roughness: 0.6 });
  const blocks = new THREE.InstancedMesh(blkG, blkM, Rc.checks30); blocks.castShadow = true; blocks.frustumCulled = false; W.scene.add(blocks);
  const left = card2(W), right = card2(W), cost = card2(W);
  const tEvery = c("every", 3), t4096 = c("n4096", 7), tSorts = c("sorts", 10), t12 = c("c12", 13.5);
  const t30 = c("thirty", 16), tBil = c("billion", 18), tC30 = c("c30", 20), tCost = c("cost", 23), tTwo = c("two", 27);
  const TX = -3.6, BX = 0.9;
  const cam = camRig([
    { t: 0, pos: [0, 3.6, 12.5], look: [0, 2.2, -1.5] },
    { t: 0.1, pos: [-0.3, 3.8, 13.2], look: [-0.2, 2.4, -1.5], d: 8 },
    { t: tBil - 0.4, pos: [-0.8, 4.6, 14.0], look: [-0.8, 3.4, -1.5], d: 2.4 },
    { t: tCost - 0.3, pos: [0, 3.8, 13.6], look: [0, 2.4, -1.5], d: 2.2 },
  ]);

  function frame_(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const lamp = moodOf(W, 0.5);
    ft.set(t, { lamp });
    L.set(t, { open: null, refDist: 14, labelOp: 0.0 });
    Y.kept.forEach((iv, i) => kept[i].set({ L, s: iv[0], e: iv[1], z: -5.0, role: "keep", refDist: 14, h: 0.4, labelOp: 0 }));
    // plans tried: 0 -> 4,096 (12 requests), then -> 1,073,741,824 (30 requests)
    const p1 = ramp(t, tEvery, Math.max(0.8, t4096 - tEvery), E.in), p2 = ramp(t, tBil - 0.2, 1.4, E.in);
    const big = t >= tBil, plans = big ? Rc.plans30 : p1 * Rc.plans;
    const nT = Math.floor(lerp(0, 34, p1) + lerp(0, NT - 34, p2));
    for (let i = 0; i < NT; i++) {
      const on = i < nT, wob = 0.04 * Math.sin(i * 1.7 + t * 1.3);
      V.set(TX + wob, 0.06 + i * 0.125, 1.0); S.set(on ? 1 : 0.0001, 1, on ? 1 : 0.0001); M.compose(V, Q, S); tower.setMatrixAt(i, M);
      col.set(i % 2 ? C.stone : (theme === "dark" ? "#D9C7A2" : "#E3CFA6")); if (i >= nT - 2 && on) col.set(P.error); tower.setColorAt(i, col);
    }
    tower.instanceMatrix.needsUpdate = true; tower.instanceColor.needsUpdate = true;
    // greedy: one sort, then one check per request
    const n = t < t30 + 0.3 ? Rc.checks : Rc.checks30;
    const sortK = ramp(t, tSorts, 0.8);
    const done = t < t30 + 0.3 ? Math.floor(Rc.checks * ramp(t, tSorts + 0.9, Math.max(0.6, t12 - tSorts - 0.9), E.linear)) : Rc.checks + Math.floor((Rc.checks30 - Rc.checks) * ramp(t, t30 + 0.4, Math.max(0.6, tC30 - t30 - 0.4), E.linear));
    for (let i = 0; i < Rc.checks30; i++) {
      const on = i < n, r = Math.floor(i / 6), k = i % 6;
      const shuffle = (1 - sortK) * 0.25 * Math.sin(i * 2.3);
      V.set(BX + k * 0.66, 0.23 + shuffle * 0.5, 1.4 - r * 0.66); S.setScalar(on ? (i >= Rc.checks ? ramp(t, t30 + 0.1 + 0.02 * i, 0.3, E.outBack) : ramp(t, 0.2 + 0.03 * i, 0.4, E.outBack)) || 0.0001 : 0.0001);
      M.compose(V, Q, S); blocks.setMatrixAt(i, M);
      col.set(i < done ? P.found : C.stone); blocks.setColorAt(i, col);
    }
    blocks.instanceMatrix.needsUpdate = true; blocks.instanceColor.needsUpdate = true;
    const reqs = t < t30 + 0.3 ? Rc.n : Rc.n30;
    left.set(`${cap(`try every plan · ${big ? Rc.n30 : Rc.n} requests`, P.ink3, 30)}${mono(fmtN(plans), plans >= Rc.plans - 0.5 ? P.error : P.ink, big ? 72 : 96)}<div style="font-size:44px;font-weight:650;color:${P.ink2}">plans</div>`,
      560, 380, win(t, tEvery - 0.2, 1e9, 0.3), { edge: P.error, pad: "14px 34px" });
    right.set(`${cap(`greedy · ${reqs} requests`, P.ink3, 30)}${mono(String(done), done === n && t > t12 - 0.2 ? P.foundInk : P.ink, 96)}<div style="font-size:44px;font-weight:650;color:${P.ink2}">checks, after ${mono("1", P.ink, 48)} sort</div>`,
      1380, 380, win(t, tSorts - 0.2, 1e9, 0.3), { edge: P.found, pad: "14px 34px" });
    if (t < tTwo) cost.set(`<div style="font-size:56px;font-weight:650">${mono("O(n log n)", P.coralInk, 64)} · the sort costs the most</div>`, 960, 178, ramp(t, tCost, 0.3), { edge: P.coral });
    else cost.set(`<div style="font-size:52px;font-weight:650">${mono("O(n log n)", P.coralInk, 60)} · keeps ${mono("2", P.ink, 58)} numbers: ${mono("last end", P.amberInk, 50)}, ${mono("removed", P.ink2, 50)}</div>`, 960, 178, 1, { edge: P.coral });
  }
  return { W, frame: frame_ };
}
