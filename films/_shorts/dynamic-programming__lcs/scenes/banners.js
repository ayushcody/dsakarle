// banners.js (LCS short): the two cloth banners on the fort wall, Tara's word (teal band) and Arjun's (indigo band).
// Their letters are the table's header letters (table.js), pinned at the banner by hdrPos() until they fly to the board.
import { THREE, clamp } from "./lib.js";
import { isDark } from "./fort.js";
import D from "./data.js";

export const BAN = { y: 4.15, z: -0.68, w: 3.9, h: 1.35, gap: 0.88, x: { row: -2.6, col: 2.6 } };
/** where letter k (1..) of a word sits on its banner */
export const banLetter = (kind, k) => [BAN.x[kind] + (k - (D.R - 1) / 2 - 0.5) * BAN.gap, BAN.y - 0.1, BAN.z + 0.12];
export function banners(W) {
  const P = W.P, dark = isDark(W);
  const mk = (kind) => {
    const g = new THREE.Group(); W.scene.add(g); g.position.set(BAN.x[kind], 0, BAN.z);
    const geo = new THREE.PlaneGeometry(BAN.w, BAN.h, 10, 4), base = geo.attributes.position.array.slice();
    const cloth = new THREE.MeshStandardMaterial({ color: new THREE.Color(dark ? "#3A3530" : "#DCCDB4"), roughness: 1, side: THREE.DoubleSide, transparent: true });
    const m = new THREE.Mesh(geo, cloth); m.position.y = BAN.y; m.castShadow = true; g.add(m);
    const bandM = new THREE.MeshStandardMaterial({ color: new THREE.Color(kind === "row" ? P.teal : P.indigo), roughness: 0.8, side: THREE.DoubleSide, transparent: true });
    const band = new THREE.Mesh(new THREE.PlaneGeometry(BAN.w, 0.22), bandM); band.position.set(0, BAN.y + BAN.h / 2 - 0.11, 0.012); g.add(band);
    const rodM = new THREE.MeshStandardMaterial({ color: new THREE.Color("#5A4636"), transparent: true });
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, BAN.w + 0.3, 8), rodM); rod.rotation.z = Math.PI / 2; rod.position.y = BAN.y + BAN.h / 2 + 0.06; g.add(rod);
    return { g, geo, base, mats: [cloth, bandM, rodM], k: kind === "row" ? 0 : 1.3 };
  };
  const bs = [mk("row"), mk("col")];
  return {
    set(t, s = {}) {
      const op = clamp(s.op ?? 1);
      bs.forEach((b) => {
        b.g.visible = op > 0.01; b.mats.forEach((m) => (m.opacity = op));
        const a = b.geo.attributes.position.array;
        for (let i = 0; i < a.length; i += 3) { const v = (BAN.h / 2 - b.base[i + 1]) / BAN.h; a[i + 2] = Math.sin(b.base[i] * 1.6 + t * 1.7 + b.k) * 0.05 * v; }
        b.geo.attributes.position.needsUpdate = true;
      });
    },
  };
}
