// s03 "A tree, upside down" (the idea, in the world): a family tree hung upside down from the bough: Grandma's lantern at
// the top, her children, theirs (mentalModel.metaphor). Arjun flips a little paper tree: the root is up in the sky.
// Tara holds only the root; a coral path walks down, left or right, one step at a time. The click line lands while each
// subtree's top glows as the root of its own smaller tree (mentalModel.click).
import { E, ramp, win, lerp, clamp, camRig, studio, eyebrow, pill, THREE, tara as mkTara, arjun as mkArjun } from "./lib.js";
import { cinematic } from "./cine.js";
import { forest, btree, card2, mono, cap, moodOf, dark, pin } from "./world.js";
import D from "./data.js";

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }), { fogNear: 40, fogFar: 140 });
  const P = W.P, cue = info.cues, DUR = info.dur, c = (k, d) => cue[k] ?? d;
  const brow = eyebrow(W, info.index, info.title, "Binary trees");
  const fo = forest(W);
  // a fuller family tree: 7 lanterns, three generations (layout only, no values)
  const lay = [{ d: 0, p: 0, parent: null }, { d: 1, p: 0, parent: 0, side: "left" }, { d: 1, p: 1, parent: 0, side: "right" },
    { d: 2, p: 0, parent: 1, side: "left" }, { d: 2, p: 1, parent: 1, side: "right" }, { d: 2, p: 2, parent: 2, side: "left" }, { d: 2, p: 3, parent: 2, side: "right" }].map((n) => ({ v: "", ...n }));
  const TR = btree(W, lay, { cx: -1.2, top: 5.0, dy: 1.75, span: 8.2, z: 0, R: 0.55 });
  const fam = [pill(W, "Grandma", { size: 46, color: P.ink }), pill(W, "her children", { size: 46, color: P.ink2 }), pill(W, "their children", { size: 46, color: P.ink2 })];
  const rootP = pill(W, "root", { font: "mono", size: 48, color: P.coralInk }), leafP = pill(W, "leaves", { font: "mono", size: 48, color: P.foundInk });
  const holdP = pill(W, "you hold only this", { size: 44, color: P.teal });
  // Arjun's little paper tree that flips over: trunk, canopy, roots
  const nt = new THREE.Group(); W.scene.add(nt);
  const bark = new THREE.MeshStandardMaterial({ color: new THREE.Color(dark(W) ? "#7A5E48" : "#6E5040"), roughness: 0.9 });
  const leafM = new THREE.MeshStandardMaterial({ color: new THREE.Color(dark(W) ? "#4F8A6C" : "#5E9C72"), roughness: 0.9, flatShading: true });
  const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.14, 1.0, 8), bark); tr.position.y = 0; nt.add(tr);
  [[0, 0.85, 0, 0.55], [-0.35, 0.6, 0, 0.38], [0.36, 0.62, 0.05, 0.4]].forEach(([x, y, z, r]) => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), leafM); m.position.set(x, y, z); m.castShadow = true; nt.add(m); });
  [-0.5, 0, 0.5].forEach((a) => { const m = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.5, 6), bark); m.position.set(Math.sin(a) * 0.18, -0.7, 0); m.rotation.z = Math.PI + a * 0.8; nt.add(m); });
  const skyP = pill(W, "root ↑", { font: "mono", size: 44, color: P.coralInk });
  // subtree panels: translucent coral cards behind 'her children' subtrees
  const panels = [1, 2].map(() => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: new THREE.Color(P.coral), transparent: true, depthWrite: false })); W.scene.add(m); return m; });
  const subP = [pill(W, "root", { font: "mono", size: 44, color: P.coralInk }), pill(W, "root", { font: "mono", size: 44, color: P.coralInk })];
  const tara = mkTara(W, { lantern: false }), arjun = mkArjun(W, { lantern: false });
  const click = card2(W);
  const tFam = c("family", 1), tDown = c("down", 2), tKids = c("kids", 4), tTheirs = c("theirs", 5), tRoot = c("root", 9), tLeaves = c("leaves", 11);
  const tArj = c("arjun", 14), tFlip = c("flipped", 15), tHold = c("hold", 19), tWalk = c("walk", 21), tStep = c("step", 23), tKey = c("key", 26), tEvery = c("every", 27), tSame = c("same", 31);
  const cam = camRig([
    { t: 0, pos: [0.0, 3.6, 15.5], look: [0.0, 3.2, 0] },
    { t: tArj - 0.5, pos: [1.0, 4.0, 17.0], look: [1.2, 3.4, 0.4], d: 2.0 },
    { t: tHold - 0.6, pos: [-0.6, 3.5, 14.0], look: [-0.4, 3.0, 0], d: 2.2 },
  ]);

  function frame_(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    moodOf(W, 0.3);
    fo.set(t, {});
    // lanterns hang in, top to bottom, on "family tree"
    const gen = [Math.min(tFam, 0.6), tKids, tTheirs];
    const nodeK = (i) => ramp(t, gen[lay[i].d] + (lay[i].p % 2) * 0.15, 0.6, E.outBack);
    // the walk down: root → left child → its right child (one step at a time)
    const path = [0, 1, 4], stepAt = [tWalk, tWalk + 1.0, tStep];
    const onPath = (i) => path.indexOf(i);
    const walkK = (i) => (onPath(i) >= 0 ? win(t, stepAt[onPath(i)], tKey, 0.3) : 0);
    TR.set(t, {
      mode: "lantern", ropes: 1, ropeTop: 10.2, refDist: 14, labelOp: () => 0,
      nodeOp: (i) => clamp(nodeK(i) * 1.5), scale: (i) => lerp(0.4, 1, nodeK(i)),
      linkK: (i) => ramp(t, gen[lay[i].d] + 0.2, 0.5),
      lit: (i) => 0.35 * walkK(i) + (t >= tEvery && (i === 1 || i === 2) ? 0.6 * ramp(t, tEvery + (i - 1) * 0.5, 0.5) : 0) + (i === 0 ? 0.5 * win(t, tHold, tKey, 0.3) : 0),
      role: (i) => (i === 0 && t >= tHold && t < tKey ? "focus" : walkK(i) > 0.5 ? "focus" : t >= tEvery && (i === 1 || i === 2) ? "changed" : null),
      linkColor: (i) => (onPath(i) > 0 && t >= stepAt[onPath(i)] && t < tKey ? P.coral : null),
    });
    pin(W, fam[0], [TR.pos(0)[0], TR.pos(0)[1] + 0.95, 0], win(t, tFam + 0.3, tRoot - 0.2, 0.3), { refDist: 14 });
    pin(W, fam[1], [TR.pos(2)[0] + 2.1, TR.pos(2)[1], 0], win(t, tKids, tRoot - 0.2, 0.3), { refDist: 14 });
    pin(W, fam[2], [TR.pos(6)[0] + 0.2, TR.pos(6)[1] - 1.0, 0], win(t, tTheirs, tRoot - 0.2, 0.3), { refDist: 14 });
    pin(W, rootP, [TR.pos(0)[0], TR.pos(0)[1] + 0.95, 0], win(t, tRoot, tHold - 0.3, 0.3), { refDist: 14 });
    pin(W, leafP, [TR.pos(5)[0], TR.pos(5)[1] - 1.0, 0], win(t, tLeaves, tHold - 0.3, 0.3), { refDist: 14 });
    pin(W, holdP, [TR.pos(0)[0] + 2.3, TR.pos(0)[1] + 0.5, 0], win(t, tHold + 0.3, tKey, 0.3), { refDist: 14 });
    // Arjun's paper tree, flipping over on "flipped over"
    const flip = ramp(t, tFlip - 0.3, 1.0, E.outBack);
    nt.position.set(4.9, 2.0 + 0.4 * Math.sin(Math.PI * clamp((t - tFlip + 0.3) / 1.0)), 1.1); nt.rotation.set(0, 0.3 * Math.sin(t * 0.8), Math.PI * flip);
    nt.visible = t > tArj - 1.0 && t < tHold; nt.scale.setScalar(1.2 * ramp(t, tArj - 1.0, 0.5, E.outBack));
    pin(W, skyP, [4.9, 3.3, 1.1], win(t, tFlip + 0.7, tHold - 0.2, 0.3), { refDist: 10 });
    arjun.set({ x: 4.4, z: 1.2, face: -1, scale: 1.6, fade: 1, glow: 0.3, refDist: 10, nameOp: win(t, tArj - 0.6, tHold, 0.3), hop: 0.07 * Math.abs(Math.sin(t * 6)) * win(t, tArj, tHold - 0.4, 0.2) });
    tara.set({ x: -5.2, z: 1.2, scale: 1.6, fade: 1, glow: 0.3, refDist: 12, nameOp: win(t, tHold, tKey, 0.3) });
    // subtrees glow as their own smaller trees
    panels.forEach((m, k) => {
      const i = k + 1, [x, y] = TR.pos(i), op = win(t, tEvery + k * 0.5, 1e9, 0.4);
      m.visible = op > 0.01; m.material.opacity = 0.16 * op; m.position.set(x, y - 0.95, -0.45); m.scale.set(4.0, 3.2, 1);
      pin(W, subP[k], [x + (k ? 1.0 : -1.0), y + 0.2, 0], op, { refDist: 14 });
    });
    click.set(`<div style="font-size:54px;font-weight:700">Every node: the root of a ${mono("smaller tree", P.coralInk, 56)}</div>`, 960, 965, win(t, tEvery, 1e9, 0.4), { edge: P.coral, pad: "16px 34px" });
  }
  return { W, frame: frame_ };
}
