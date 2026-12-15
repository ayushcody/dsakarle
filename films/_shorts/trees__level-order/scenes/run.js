// run.js: the Level-by-level short's running picture (s02-s06): the lantern tree at a fractional trace frame (visited
// lanterns lit), Tara's waiting line as amber tags on a bench in front (the trace's "queue", front on the left), the
// rows HUD (every finished row from the trace's "group" frames, the row being built from "level") and the size card.
import { rig, tag, text, hud, pill, pin, mono, cap, clamp, lerp, ramp, E, frameAt, dock, counterHtml, TREE } from "./tk.js";
import { THREE, tile } from "./lib.js";
import D from "./data.js";

export const BZ = 1.7, BY = 0.85, BX = TREE.cx - 2.9;
export const QX = (k) => BX - 0.65 + k * 1.3;
const vals = D.layout.map((n) => n.v);
export const written = (F, i) => (F.parts.output.includes(vals[i]) ? 1 : 0);
/** rows finished by frame F (the trace's group frames up to F), and the row being built */
export const rowsAt = (F) => D.frames.filter((G) => G.at === "group" && G.i <= F.i).map((G) => G.vars.level);
export function run(W) {
  const P = W.P, r = rig(W);
  const wood = new THREE.MeshStandardMaterial({ color: new THREE.Color("#8A6748"), roughness: 0.85, transparent: true });
  const bench = [[0, BY - 0.06, 0, 3.2, 0.12, 1.0], [-1.4, BY / 2 - 0.06, 0, 0.14, BY - 0.1, 0.9], [1.4, BY / 2 - 0.06, 0, 0.14, BY - 0.1, 0.9]].map(([x, y, z, w, h, d]) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wood); m.position.set(BX + x, y, BZ + z); m.castShadow = m.receiveShadow = true; W.scene.add(m); return m; });
  const qt = vals.map((v) => tile(W, String(v), { w: 1.05, h: 0.8, d: 0.5, size: 60 }));
  const front = pill(W, "front", { font: "mono", size: 42, color: P.teal }), back = pill(W, "back", { font: "mono", size: 42, color: P.indigo });
  const qname = pill(W, "queue", { font: "mono", size: 44, color: P.ink2 });
  const rows = dock(W), size = dock(W);
  return {
    r,
    set(t, fp, s = {}) {
      const Fr = r.set(t, fp, { nullOp: 0.8, lit: written, ...s });
      const k = clamp(Math.floor(fp + 1e-6), 0, D.frames.length - 1), u = clamp(fp - k), A = D.frames[k], B = D.frames[Math.min(k + 1, D.frames.length - 1)];
      const bf = s.benchOp ?? 1;
      wood.opacity = bf; bench.forEach((m) => (m.visible = bf > 0.01));
      vals.forEach((v, i) => {
        const ia = A.parts.queue.indexOf(v), ib = B.parts.queue.indexOf(v);
        if (ia < 0 && ib < 0) { qt[i].set({ fade: 0, labelOp: 0 }); return; }
        const n = r.pos(i);
        let x, y = BY, z = BZ, lift = 0, op = 1;
        if (ia >= 0 && ib >= 0) x = QX(lerp(ia, ib, E.inOut(u)));
        else if (ib >= 0) { x = QX(ib); lift = 1.6 * (1 - E.out(u)); op = clamp(u * 2); } // joins the back: drops onto the bench
        else { const kk = E.inOut(u); x = lerp(QX(ia), n[0], kk); y = lerp(BY, n[1] - 0.4, kk); z = lerp(BZ, n[2] + 0.4, kk); op = 1 - clamp((u - 0.6) / 0.4); } // leaves the front: flies up to its lantern
        qt[i].set({ x, y, z, lift, fade: op * bf, tint: P.amber, tintK: 0.35, color: "#1C1917", refDist: 13 });
      });
      const q = (u < 0.5 ? A : B).parts.queue;
      pin(W, front, [QX(0), 0.3, BZ + 0.75], bf * (s.pillOp ?? 1) * (q.length ? 1 : 0), { refDist: 13 });
      pin(W, back, [QX(Math.max(1, q.length - 1)), 0.3, BZ + 0.75], bf * (s.pillOp ?? 1) * (q.length > 1 ? 1 : 0), { refDist: 13 });
      pin(W, qname, [0, 0, 0], 0); // the "front"/"back" pills name the line; the narration names the queue
      const F = frameAt(fp), done = rowsAt(F), cur = F.at === "group" || F.at === "check" || F.at === "done" ? null : F.vars.level;
      const rowHtml = (r_, L, live) => `<span style="display:inline-flex;align-items:center;gap:10px;margin:0 14px;opacity:${live ? 0.75 : 1}">${mono("row " + (L + 1), live ? P.coralInk : P.ink3, 36, 650)}${r_.length ? r_.map((v) => `<span style="display:inline-block;min-width:76px;padding:4px 10px;border-radius:12px;border:3px solid ${s.green ? P.found : live ? P.amber : P.rule};background:${s.green ? P.found : P.sunken}">${mono(String(v), s.green ? "#fff" : P.ink, 56)}</span>`).join("") : `<span style="display:inline-block;min-width:76px;padding:4px 10px;border-radius:12px;border:3px dashed ${P.amber}">${mono("&nbsp;", P.ink, 56)}</span>`}</span>`;
      const all = done.map((r_, L) => rowHtml(r_, L, false)).concat(cur ? [rowHtml(cur, done.length, true)] : []);
      rows.set(`<div style="background:${P.raised};border:3px solid ${s.green ? P.found : P.rule};border-radius:18px;padding:10px 20px;box-shadow:0 18px 50px rgba(0,0,0,.18);white-space:nowrap">${all.join("")}</div>`, 960, 990, (s.rowsOp ?? 1) * (all.length ? 1 : 0));
      const sz = F.vars.size;
      size.set(counterHtml(P, "this row", sz == null ? "–" : `size ${sz}`, { size: 64, color: P.coralInk, edge: P.coral, sub: s.step ?? "" }), 1880, 330, (s.sizeOp ?? 1) * (sz == null ? 0 : 1), { ax: -100 });
      void tag; void text; void hud; void cap; void ramp;
      return Fr;
    },
  };
}
