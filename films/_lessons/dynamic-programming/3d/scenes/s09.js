// s09 "More tables to fill" (the other Stage tracks, one shot each): five cloth banners hang from the fort wall, one per
// track, each with its preset and its answer from the traces (code/examples.json "other"): coin change (coins 1, 3, 4,
// make 6: 3 + 3, 2 coins), knapsack (capacity 5: best value 7), LCS (ABCB, BCAB: 3), edit distance (horse -> ros:
// 3 edits), LIS (10 9 2 5 3 7: 3). The camera glides along the wall as each one is named.
import { E, ramp, win, lerp, clamp, camRig, keyed, tag, hud, pin, pill, text } from "./lib.js";
import { THREE } from "./lib.js";
import { setup, fort, cast, lantern, box, cap, mono, isDark, stairTop } from "./fort.js";
import D from "./data.js";

const SHORT = { coins: "Coin change", knapsack: "Knapsack", lcs: "Longest common subsequence", "edit-distance": "Edit distance", lis: "Longest increasing subsequence" };
export default function create(ctx) {
  const { W, P, c, brow, back, DUR, mood, dark } = setup(ctx);
  const F = fort(W);
  const { ta, ar } = cast(W); lantern(ta, dark);
  // banners hang on the wall's face (z = -0.75), above the stairs' back edge, spaced along x
  const BXs = [-6.2, -3.65, -1.1, 1.45, 4.0], BY = 3.0, BZ = -0.7;
  const cloth = [P.teal, P.indigo, P.coral, P.amber, P.found];
  const banners = BXs.map((x, k) => {
    const g = new THREE.Group(); W.scene.add(g); g.position.set(x, 0, BZ);
    const geo = new THREE.PlaneGeometry(2.3, 3.4, 6, 6), base = geo.attributes.position.array.slice();
    const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: new THREE.Color(dark ? "#3A3530" : "#E2D5BF"), roughness: 0.9, side: THREE.DoubleSide }));
    m.position.y = BY; m.castShadow = true; g.add(m);
    const band = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 0.32), new THREE.MeshStandardMaterial({ color: new THREE.Color(cloth[k]), roughness: 0.8, side: THREE.DoubleSide }));
    band.position.set(0, BY + 1.54, 0.01); g.add(band);
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.6, 8), new THREE.MeshStandardMaterial({ color: new THREE.Color("#5A4636") })); rod.rotation.z = Math.PI / 2; rod.position.y = BY + 1.74; g.add(rod);
    const el = tag(W, "", { size: 44 });
    return { g, m, geo, base, el, x };
  });
  const T = { more: c("more", 1), coin: c("coin", 3), two: c("two", 6), knap: c("knap", 8), words: c("words", 12), lcs: c("lcs", 14), edit: c("edit", 16.5), lis: c("lis", 18), climb: c("climb", 20) };
  const showT = [T.coin, T.knap, T.lcs, T.edit, T.lis];
  // camera: starts wide (it used to pull back from close-up in the first 0.6 s at 30 units/s), then in to the coin banner
  // and along to the words banner; camRig keeps every move under the speed limit (no warping lines)
  const cam = camRig([
    { t: 0, pos: [-1.1, 3.6, 15.5], look: [-1.1, 3.0, -0.7] },
    { t: T.coin - 0.6, pos: [-3.65, 3.3, 9.2], look: [-3.65, 2.95, -0.7], d: 1.6 },
    { t: T.words - 0.3, pos: [1.45, 3.3, 9.2], look: [1.45, 2.95, -0.7], d: 2.4 },
  ]);
  function frame(t) {
    const wide = 1 - ramp(t, T.coin - 0.6, 0.6, E.in);
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    mood({ sun: 0.7, dusk: 0.55, aperture: 0.0008, bloom: 0.4 });
    back.set(t, { glow: dark ? 0.7 : 0.15, cloudFade: 0.6 });
    F.set(t, { stairs: false, towerFade: 0, torches: dark ? 1 : 0.45 });
    ta.set({ x: -7.7, y: 0, z: 0.6, scale: 1.5, face: 1, refDist: 8, nameOp: 0, fade: 0 });
    ar.set({ x: 7.7, y: 0, z: 0.6, scale: 1.5, face: -1, refDist: 8, nameOp: 0, fade: 0 });
    banners.forEach((b, k) => {
      // cloth sways a little in the wind
      const a = b.geo.attributes.position.array;
      for (let i = 0; i < a.length; i += 3) { const v = (1.7 - b.base[i + 1]) / 3.4; a[i + 2] = Math.sin(b.base[i] * 2.2 + t * 1.8 + k) * 0.06 * v; }
      b.geo.attributes.position.needsUpdate = true;
      const o = D.other[k], on = t >= showT[k];
      const lit = on ? 1 : 0.35;
      text(b.el, `<div style="width:270px;text-align:center;opacity:${lit * (1 - wide)}"><div style="font-size:44px;font-weight:700;color:${dark ? P.ink : "#1C1917"};line-height:1.1;white-space:normal">${SHORT[o.id]}</div><div style="font-size:44px;font-weight:600;color:${dark ? P.ink2 : "#44403C"};margin-top:12px;white-space:normal">${o.line}</div><div style="margin-top:14px;font-family:'JetBrains Mono',monospace;font-size:48px;font-weight:600;line-height:1.15;white-space:normal;color:${k === 0 ? P.foundInk : P.coralInk}">${o.value.length > 9 ? o.value.replace(" ", "<br>") : o.value}</div>${o.note ? `<div style="font-family:'JetBrains Mono',monospace;font-size:44px;color:${P.ink2}">${o.note}</div>` : ""}</div>`);
      pin(W, b.el, [b.x, BY + 0.1, BZ + 0.1], win(t, 0.2 + k * 0.12, 1e9, 0.4), { refDist: 8.3, minPx: 44, scale: lerp(0.94, 1, ramp(t, showT[k], 0.5, E.outBack)) });
    });
  }
  return { W, frame };
}
