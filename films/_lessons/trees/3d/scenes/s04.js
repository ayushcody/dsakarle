// s04 "Name it: a binary tree": the lanterns morph into the site's picture (lesson shape.scene): 3 at the root, 9 and 20,
// 20 is the parent of 15 and 7. Callouts in the lesson's own words: "root: no parent", "parent of 15 and 7",
// "leaf: no children" (on 15); left / right child; null children; 20's subtree outlined in coral.
import { E, ramp, win, lerp, clamp, camRig, studio, eyebrow, pill, THREE } from "./lib.js";
import { cinematic } from "./cine.js";
import { forest, btree, card2, mono, cap, moodOf, pin } from "./world.js";
import D from "./data.js";

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }), { fogNear: 40, fogFar: 140 });
  const P = W.P, cue = info.cues, DUR = info.dur, c = (k, d) => cue[k] ?? d;
  const brow = eyebrow(W, info.index, info.title, "Binary trees");
  const fo = forest(W);
  const TR = btree(W, D.lvl_layout, { cx: -0.6, top: 4.45, dy: 1.6, span: 8.4, z: 0, R: 0.62, size: 72 });
  const ix = Object.fromEntries(D.lvl_layout.map((n, i) => [n.v, i]));
  const P_ = (v) => TR.pos(ix[v]);
  const nodeP = pill(W, "node", { font: "mono", size: 46, color: P.ink2 });
  const rootP = pill(W, "root: no parent", { size: 46, color: P.coralInk });
  const leftP = pill(W, "left", { font: "mono", size: 44, color: P.teal }), rightP = pill(W, "right", { font: "mono", size: 44, color: P.indigo });
  const parP = pill(W, "parent of 15 and 7", { size: 46, color: P.ink });
  const leafP = pill(W, "leaf: no children", { size: 46, color: P.foundInk });
  const subP = pill(W, "subtree", { font: "mono", size: 48, color: P.coralInk });
  const panel = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: new THREE.Color(P.coral), transparent: true, depthWrite: false })); W.scene.add(panel);
  // a solid coral frame (4 thin bars, 4.6 x 3.6) instead of a 1-px line, so the outline reads on a phone
  const edgeM = new THREE.MeshBasicMaterial({ color: new THREE.Color(P.coral), transparent: true, depthWrite: false });
  const edge = new THREE.Group(); W.scene.add(edge);
  [[0, 1.8, 4.68, 0.08], [0, -1.8, 4.68, 0.08], [-2.3, 0, 0.08, 3.68], [2.3, 0, 0.08, 3.68]].forEach(([x, y, w, h]) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), edgeM); m.position.set(x, y, 0); edge.add(m); });
  const title = card2(W);
  const tName = c("name", 1.5), tNode = c("node", 4), tRoot = c("root", 7), tLR = c("lr", 10), tTwo = c("two", 12), tPar = c("parent", 14);
  const tLeaf = c("leaf", 18), tNull = c("null", 20), tSub = c("subtree", 24);
  const cam = camRig([
    { t: 0, pos: [0.0, 4.4, 15.5], look: [-0.4, 3.6, 0] },
    { t: 0.3, pos: [-0.2, 3.0, 12.6], look: [-0.4, 2.5, 0], d: 3.0 },
    { t: tSub - 0.5, pos: [0.8, 3.1, 12.6], look: [0.6, 2.5, 0], d: 2.2 },
  ]);

  function frame_(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    moodOf(W, 0.35);
    fo.set(t, {});
    const morph = ramp(t, 0.2, 1.4, E.inOut); // lanterns → the site's picture
    const v = (i) => D.lvl_layout[i].v;
    TR.set(t, {
      mode: morph < 0.5 ? "lantern" : "diagram", ropes: 1 - morph, ropeTop: 10.2, refDist: 12, nullOp: ramp(t, tNull, 0.5),
      lit: () => 0.3 * (1 - morph),
      role: (i) => (v(i) === 3 && t >= tRoot && t < tLR ? "focus" : v(i) === 20 && t >= tPar && t < tLeaf ? "focus" : v(i) === 15 && t >= tLeaf && t < tSub ? "found" : (t >= tSub && (v(i) === 20 || v(i) === 15 || v(i) === 7)) ? "focus" : null),
      scale: (i) => 1 + (v(i) === 9 ? 0.12 * Math.sin(Math.PI * clamp((t - tNode) / 0.5)) : 0),
      nullRole: (i) => (v(i) === 15 && t >= tNull && t < tSub ? "hot" : null),
      linkColor: (i) => (t >= tLR && t < tPar && (v(i) === 15 || v(i) === 7) ? (v(i) === 15 ? P.teal : P.indigo) : null),
    });
    title.set(`<div style="font-size:56px;font-weight:700">a ${mono("binary tree", P.coralInk, 60)}</div>`, 1630, 975, win(t, tName, 1e9, 0.3), { edge: P.coral });
    const [x3, y3] = P_(3), [x9, y9] = P_(9), [x20, y20] = P_(20), [x15, y15] = P_(15), [x7, y7] = P_(7);
    pin(W, nodeP, [x9 - 1.3, y9, 0], win(t, tNode, tRoot + 0.5, 0.3), { refDist: 12 });
    pin(W, rootP, [x3 + 2.4, y3 + 0.2, 0], win(t, tRoot, tLeaf, 0.3), { refDist: 12 });
    pin(W, leftP, [(x20 + x15) / 2 - 0.55, (y20 + y15) / 2, 0.2], win(t, tLR, tPar, 0.3), { refDist: 12 });
    pin(W, rightP, [(x20 + x7) / 2 + 0.6, (y20 + y7) / 2, 0.2], win(t, tLR, tPar, 0.3), { refDist: 12 });
    pin(W, parP, [x20 + 2.6, y20 + 0.2, 0], win(t, tPar, tLeaf, 0.3), { refDist: 12 });
    pin(W, leafP, [x15 - 2.4, y15, 0], win(t, tLeaf, tSub, 0.3), { refDist: 12 });
    // 20's subtree: a coral outline behind 20, 15 and 7
    const sk = win(t, tSub, 1e9, 0.4); // outline + rings only: no fill over the nodes
    panel.visible = edge.visible = sk > 0.01; panel.material.opacity = 0; edgeM.opacity = 0.9 * sk;
    panel.position.set(x20, (y20 + y15) / 2 - 0.25, -0.4); panel.scale.set(4.6, 3.6, 1); edge.position.copy(panel.position);
    pin(W, subP, [x20 + 2.9, y20 + 0.4, 0], sk, { refDist: 12 });
  }
  return { W, frame: frame_ };
}
