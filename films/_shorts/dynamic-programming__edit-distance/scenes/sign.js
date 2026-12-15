// sign.js (edit-distance short): the fort's stone sign, five sandstone letter blocks (word a, Tara's, teal letters) on the
// ground in front of the board, and where the target word (b, Arjun's, indigo) floats above it in s01. In the signature
// the blocks are re-carved by the edits of code/examples.json (replace: the block turns over and shows its new letter;
// delete: the block sinks into the ground, error-red; then the blocks left slide together, found-green).
import { THREE, E, ramp, clamp, lerp, tag, pin, text } from "./lib.js";
import { isDark } from "./fort.js";
import D from "./data.js";

const A = D.ex.a, SB = D.ex.b;
export const SIGN = { z: 6.0, s: 0.78, gap: 0.94, y: 0.39 };
export const signX = (k, n = A.length) => (k - (n - 1) / 2) * SIGN.gap;
/** where target letter k (1..) floats above the sign (s01) */
export const targetP = (k) => [(k - 1 - (SB.length - 1) / 2) * SIGN.gap, 1.95, SIGN.z];
/** the letter on block k (0..) of the sign, at its face */
export const blockP = (k) => [signX(k), SIGN.y, SIGN.z + SIGN.s * 0.32 + 0.05];

export function sign(W) {
  const P = W.P, dark = isDark(W);
  const sand = new THREE.Color(dark ? "#9C7A55" : "#D0A271");
  const blocks = [...A].map((ch, k) => {
    const g = new THREE.Group(); W.scene.add(g);
    const mat = new THREE.MeshStandardMaterial({ color: sand.clone(), roughness: 0.9, transparent: true, emissive: new THREE.Color(P.amber), emissiveIntensity: 0 });
    const m = new THREE.Mesh(new THREE.BoxGeometry(SIGN.s, SIGN.s, SIGN.s * 0.64), mat); m.castShadow = true; m.receiveShadow = true; g.add(m);
    const el = tag(W, "", { size: 80 });
    return { g, m, mat, el, ch };
  });
  const tmp = new THREE.Color();
  return {
    /** s: { op, letterOp, edits: [{k (block), op, to, t (start time)}], settle (time), green } */
    set(t, s = {}) {
      const op = s.op ?? 1;
      // the blocks still standing, in order, for the slide together
      let gone = new Set();
      (s.edits ?? []).forEach((e) => { if (e.op === "delete" && t >= e.t + 0.9) gone.add(e.k); });
      const keep = blocks.map((_, k) => k).filter((k) => !gone.has(k));
      const sl = s.settle ? E.inOut(ramp(t, s.settle, 1.0)) : 0;
      blocks.forEach((b, k) => {
        let x = signX(k), y = SIGN.y, rx = 0, sink = 0, ch = b.ch, col = null, ck = 0, lop = 1;
        (s.edits ?? []).forEach((e) => {
          if (e.k !== k) return;
          const u = ramp(t, e.t, 0.9, E.inOut);
          if (e.op === "replace") { rx = u * Math.PI * 2; if (u >= 0.5) ch = e.to; ck = Math.sin(Math.PI * clamp(u * 1.2)) * 0.9; col = P.coral; lop = Math.abs(Math.cos(rx / 2)) ; }
          if (e.op === "delete") { sink = u; col = P.error; ck = clamp(u * 3); lop = 1 - clamp(u * 1.6); }
        });
        const ki = keep.indexOf(k);
        if (ki >= 0 && sl > 0) x = lerp(x, signX(ki, keep.length), sl);
        if (s.green && ki >= 0) { col = P.found; ck = Math.max(ck, s.green * 0.75); }
        b.g.position.set(x, y - sink * (SIGN.s + 0.1), SIGN.z); b.g.rotation.x = rx;
        b.g.visible = op > 0.01 && sink < 0.99;
        tmp.copy(sand); if (col) tmp.lerp(new THREE.Color(col), ck * 0.8);
        b.mat.color.copy(tmp); b.mat.opacity = op;
        const ink = s.green && ki >= 0 && s.green > 0.5 ? P.foundInk : P.teal;
        text(b.el, `<span style="font-family:'JetBrains Mono',monospace;font-weight:800;color:${ink}">${ch}</span>`);
        pin(W, b.el, [x, y - sink * (SIGN.s + 0.1), SIGN.z + SIGN.s * 0.32 + 0.05], op * lop * (s.letterOp ?? 1) * (1 - clamp(sink * 1.4)), { refDist: s.refDist ?? 9, minPx: 48 });
      });
    },
  };
}
