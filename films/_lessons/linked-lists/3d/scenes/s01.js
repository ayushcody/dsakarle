// s01 "The treasure hunt" (cold open, content/topics hook): the fairground; clue cards on posts, each with an arrow
// to the next (red bench, oak tree); nobody holds the route. Arjun brings a new clue for between clue 2 and clue 3.
// In a row of boxes every later clue would shift (ghost); here only two notes change: which two?
import { tag, hud, pin, text, camRig, E, ramp, win, lerp, clamp, tree, THREE } from "./lib.js";
import { arrow, cluePost, fair, line1 } from "./fair.js";
import { setup, member } from "./film.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c } = setup(ctx);
  const fr = fair(W, { z: -8.5, tents: 5 });
  const PX = [-7.2, -2.6, 2.6, 7.2], PZ = [0.6, -0.4, -0.4, 0.6];
  const posts = PX.map((_, i) => cluePost(W, { label: String(i + 1) }));
  const arrows = [0, 1, 2].map(() => arrow(W, { r: 0.07 }));
  const newPost = cluePost(W, { label: "new" });
  const bench = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.18, 0.55), new THREE.MeshStandardMaterial({ color: new THREE.Color(P.error), roughness: 0.7 }));
  const legs = [-0.65, 0.65].map((x) => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.45, 0.5), new THREE.MeshStandardMaterial({ color: new THREE.Color("#5A4434") })); m.position.set(PX[1] + x, 0.22, PZ[1] + 0.9); m.castShadow = true; W.scene.add(m); return m; });
  bench.position.set(PX[1], 0.5, PZ[1] + 0.9); bench.castShadow = true; W.scene.add(bench); void legs;
  const oak = tree(W, { s: 1.9, color: W.theme === "dark" ? "#3F7F5A" : "#4F8F5E" });
  const arjun = member(W, "Arjun");
  const q = tag(W, "", { size: 40 });
  const nBench = tag(W, "red bench", { font: "hand", size: 56, color: P.ink2 });
  const nOak = tag(W, "oak tree", { font: "hand", size: 56, color: P.ink2 });
  const ghost = tag(W, "shift every clue?", { font: "hand", size: 60, color: P.error });
  const which = tag(W, "?", { font: "serif", size: 140, weight: 700, color: P.coralInk });

  const cam = camRig([
    { t: 0, pos: [-10, 4.6, 15], look: [-6, 1.4, 0] },
    { t: 0.2, pos: [-5.5, 3.6, 12.5], look: [-4.5, 1.5, 0], d: c("c2", 6) },
    { t: c("oak", 8) - 0.4, pos: [0.0, 3.6, 12.5], look: [0.0, 1.5, 0], d: 3 },
    { t: c("nobody", 13) - 0.3, pos: [0, 6.2, 19], look: [0, 1.2, 0], d: 3 },
    { t: c("arjun", 18) - 0.4, pos: [0, 3.0, 10.5], look: [0, 1.5, 0.6], d: 2.2 },
    { t: c("boxes", 24) - 0.3, pos: [1.5, 4.4, 15.5], look: [1.5, 1.3, 0], d: 2.2 },
    { t: c("here", 29) - 0.3, pos: [0, 3.2, 11.0], look: [0, 1.5, 0.6], d: 2.2 },
  ]);

  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ aperture: 0.0006, bloom: 0.4 }); fr.set(t, {});
    oak.set({ x: PX[2] + 1.0, z: PZ[2] - 1.2, scale: 1 });
    // clues rise as they're named; a ghost shift to the right on "a row of boxes"
    const up = [Math.min(0.5, c("c1", 3)), c("c2", 6), c("c3", 9), c("soon", 11)];
    const sh = win(t, c("shift", 1e9), c("here", 1e9) - 0.2, 0.5);
    const two = win(t, c("here", 1e9), 1e9, 0.3);
    posts.forEach((p, i) => p.set({ x: PX[i] + (i >= 2 ? 1.6 * sh : 0), z: PZ[i], k: ramp(t, up[i] - 0.2, 0.7, E.outBack), tint: i >= 2 && sh > 0.3 ? "#F3C9C0" : undefined, color: i >= 2 && sh > 0.3 ? P.error : P.ink }));
    const at = [c("c2", 6), c("oak", 8), c("soon", 11)];
    const pulse = (i) => win(t, c("each", 1e9) + i * 0.45, c("each", 1e9) + i * 0.45 + 0.6, 0.2);
    arrows.forEach((a, i) => {
      const hot = (i === 1 && two > 0.5) || pulse(i) > 0.5;
      const A = posts[i].card(), B = posts[i + 1].card();
      a.set({ a: [A[0] + 0.7, A[1], A[2]], b: [B[0] - 0.7, B[1], B[2]], bend: 0.7, k: ramp(t, at[i], 1.0, E.out), color: hot ? P.coral : P.ink2, fade: 1 - 0.7 * sh });
    });
    pin(W, nBench, [PX[1] + 1.3, 0.35, PZ[1] + 1.6], win(t, c("bench", 1e9), c("nobody", 1e9), 0.3), { refDist: 12 });
    pin(W, nOak, [PX[2] + 1.0, 3.6, PZ[2] - 1.2], win(t, c("oak", 1e9), c("nobody", 1e9), 0.3), { refDist: 12 });
    // the question (on screen within the first second)
    text(q, line1(P, `Slip a new clue into the <span style="color:${P.coralInk}">middle</span>?`, { size: 52 }));
    hud(q, 960, 150, win(t, 0.3, c("arjun", 1e9) - 0.2, 0.4) + win(t, c("which", 1e9) + 0.6, 1e9, 0.4), { ax: -50 });
    // Arjun with the new clue, between clue 2 and 3
    const ak = ramp(t, c("arjun", 1e9) - 0.6, 0.7, E.out);
    arjun.set({ x: lerp(-3.5, -0.9, ak), z: 2.0, fade: ak, hop: ak < 1 ? Math.abs(Math.sin(t * 7)) * 0.08 : 0 });
    const nk = ramp(t, c("between", 1e9), 0.8, E.outBack);
    newPost.set({ x: 0.4, z: 1.4, k: nk, tint: P.changed, color: P.ink });
    pin(W, ghost, [PX[3] - 0.6, 3.2, 0], sh, { refDist: 14 });
    pin(W, which, [0.4, 3.3, 1.4], win(t, c("which", 1e9), 1e9, 0.3), { refDist: 11, scale: 1 + 0.08 * Math.sin(t * 3) });
  }
  return { W, frame };
}
