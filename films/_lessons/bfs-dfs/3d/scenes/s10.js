// s10 "Spot it": two signboards at the fair's gate, beside the hedge maze at dusk. 'reach for it' (found green) takes
// the lesson's recognise.useWhen in short and its three examples (Flood Fill, Number of Islands, Rotting Oranges);
// 'not this' (error red) takes recognise.notWhen: roads with lengths (Dijkstra), overlapping pieces (dynamic
// programming), every subset (backtracking).
import * as THREE from "three";
import { E, ramp, win, lerp, clamp, camRig, pin, pill, card, bar, tag, hud, tara as mkTara, arjun as mkArjun } from "./lib.js";
import { setup, meadow, plot, docked, cardHtml, wood, woodTop, dark } from "./valley.js";
import D from "./data.js";

const EX = D.spot.examples; // Flood Fill, Number of Islands, Rotting Oranges
const YES = [["fewest", "Fewest steps, equal costs"], ["flood", EX[0]], ["islands", EX[1]], ["rotting", EX[2]]];
const NO = [["roads", "Roads with lengths?", "Dijkstra"], ["overlap", "Overlapping pieces?", "dynamic programming"], ["subset", "Every subset?", "backtracking"]];

export default function create(ctx) {
  const { W, P, DUR, c, brow, bd } = setup(ctx, { seed: 52 });
  const mw = meadow(W, { laneZ: 5.4 });
  const mz = plot(W, D.field.rows, { kind: "maze", cx: 0, cz: -5.2, cs: 1.0 });
  const boards = [bar(W, { w: 5.6, d: 0.16 }), bar(W, { w: 5.6, d: 0.16 })], posts = [0, 1, 2, 3].map(() => bar(W, { w: 0.18, d: 0.18 }));
  const lmat = new THREE.MeshStandardMaterial({ color: new THREE.Color(P.amber), emissive: new THREE.Color(P.amber), emissiveIntensity: 1.1, roughness: 0.3 });
  const lamps = [0, 1, 2, 3].map(() => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 12), lmat); W.scene.add(m); return m; });
  const items = [...YES, ...NO].map(() => tag(W, "", { size: 40 }));
  const hd = [tag(W, "", { size: 40 }), tag(W, "", { size: 40 })];
  const q = docked(W);
  const T = mkTara(W, { lantern: true }), A = mkArjun(W, { lantern: true });

  const cam = camRig([
    { t: 0, pos: [0, 4.6, 13.6], look: [0, 2.2, -1.0] },
    { t: 0.1, pos: [0, 4.4, 12.8], look: [0, 2.2, -1.0], d: DUR },
  ]);

  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: dark(W) ? 0.95 : 0.9, storm: 0.1, aperture: 0.0004, bloom: 0.5 }); bd.set(t, { cloudFade: 0.5, glow: 0.8 });
    mw.set({}); mz.set(t, { refDist: 14 });
    boards.forEach((b, i) => b.set({ x: i ? 3.4 : -3.4, y: 0.9, z: -0.6, h: 3.6, color: wood(W) }));
    posts.forEach((p, i) => p.set({ x: (i < 2 ? -3.4 : 3.4) + (i % 2 ? 2.6 : -2.6), y: 0, z: -0.5, h: 4.7, color: woodTop(W) }));
    lamps.forEach((m, i) => m.position.set((i < 2 ? -3.4 : 3.4) + (i % 2 ? 2.6 : -2.6), 4.85 + 0.04 * Math.sin(t * 1.4 + i), -0.4));
    const hh = (s, col) => `<div style="background:${P.raised};border:3px solid ${col};border-radius:14px;padding:6px 26px;font-size:52px;font-weight:700;color:${col}">${s}</div>`;
    hd.forEach((el, i) => { const html = i ? hh("not this ✗", P.error) : hh("reach for it ✓", P.foundInk); if (el.__t !== html) { el.__t = html; el.innerHTML = html; } hud(el, i ? 1420 : 500, 230, ramp(t, 0.3 + i * 0.15, 0.4), { ax: -50, ay: 0 }); });
    [...YES, ...NO].forEach((it, j) => {
      const yes = j < YES.length, i = yes ? j : j - YES.length, t0 = c(it[0], 3 + j * 2.5), d = ramp(t, t0, 0.5, E.outBack);
      const html = yes
        ? cardHtml(P, `<div style="font-size:46px;font-weight:650;color:${P.ink}">${it[1]}</div>`, { edge: P.found, bw: 3, pad: "8px 26px" })
        : cardHtml(P, `<div style="font-size:44px;font-weight:650;color:${P.ink}">${it[1]}</div><div style="font-size:42px;font-weight:600;color:${P.error}">→ ${it[2]}</div>`, { edge: P.error, bw: 3, pad: "6px 26px" });
      if (items[j].__t !== html) { items[j].__t = html; items[j].innerHTML = html; }
      const ghost = yes ? 0 : 0.35 * ramp(t, 0.6, 0.6) * (1 - clamp(d));
      hud(items[j], yes ? 500 : 1420, (yes ? 340 + i * 112 : 330 + i * 132) + (yes ? (1 - clamp(d)) * -50 : 0), Math.max(clamp(d), ghost), { ax: -50, ay: 0, scale: yes ? lerp(0.9, 1, clamp(d)) : 1 });
      items[j].style.filter = !yes && d < 1 ? `grayscale(${(1 - clamp(d)).toFixed(2)})` : "";
    });
    q(cardHtml(P, `<div style="font-size:52px;font-weight:650;color:${P.ink}">When do you reach for BFS or DFS?</div>`, { edge: P.coral, bw: 3 }), 960, 128, win(t, 0.3, c("fewest", 3) + 0.5, 0.4) * 0 + win(t, 0.3, DUR + 1, 0.4) * (t < c("fewest", 3) ? 1 : 0));
    T.set({ x: -7.2, z: 1.8, face: 1, scale: 1.5, fade: 1, glow: 0.8, refDist: 10 });
    A.set({ x: 7.2, z: 1.8, face: -1, scale: 1.5, fade: 1, glow: 0.8, refDist: 10 });
  }
  return { W, frame };
}
