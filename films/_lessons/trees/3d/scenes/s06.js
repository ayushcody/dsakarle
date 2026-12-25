// s06 "Lanterns, level by level" (SIGNATURE, the hook answered): night falls; the crew tree 3, 9, 20, null, null, 15, 7
// (data/level/trace.json) hangs as paper lanterns from the giant tree's bough. Tara keeps the waiting line (the queue)
// on the bench: front on the left, back on the right. Each row lights together, with a ring of light at its height:
// 3; then 9 and 20; then 15 and 7. Frames f0–f20 of the trace, each on its words.
import { E, ramp, win, lerp, clamp, camRig, studio, eyebrow, pill, tile, THREE, tara as mkTara, arjun as mkArjun } from "./lib.js";
import { cinematic } from "./cine.js";
import { forest, btree, card2, mono, cap, moodOf, dark, pin } from "./world.js";
import D from "./data.js";

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }), { fogNear: 40, fogFar: 140 });
  const P = W.P, cue = info.cues, DUR = info.dur, c = (k, d) => cue[k] ?? d;
  const brow = eyebrow(W, info.index, info.title, "Binary trees");
  const fo = forest(W);
  const TR = btree(W, D.lvl_layout, { cx: 0, top: 6.6, dy: 1.65, span: 8.0, z: -0.6 });
  const LF = D.lvl_frames, NF = LF.length, vals = D.lvl_layout.map((n) => n.v);
  // the bench and the queue's lantern tags on it (front = left)
  const wood = new THREE.MeshStandardMaterial({ color: new THREE.Color(dark(W) ? "#7A5A40" : "#8A6748"), roughness: 0.85 });
  const BZ = 3.4, BY = 0.85;
  [[0, BY - 0.06, BZ, 6.0, 0.12, 1.0], [-2.7, BY / 2 - 0.06, BZ, 0.14, BY - 0.1, 0.9], [2.7, BY / 2 - 0.06, BZ, 0.14, BY - 0.1, 0.9]].forEach(([x, y, z, w, h, d]) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wood); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; W.scene.add(m); });
  const QX = (k) => -1.6 + k * 1.25;
  const qt = vals.map((v) => tile(W, String(v), { w: 1.05, h: 0.8, d: 0.5, size: 60 }));
  const front = pill(W, "front", { font: "mono", size: 42, color: P.teal }), back = pill(W, "back", { font: "mono", size: 42, color: P.indigo });
  const qname = pill(W, "queue", { font: "mono", size: 44, color: P.ink2 });
  // rings of light, one per level, that expand when the row lights
  const rings = [0, 1, 2].map(() => { const m = new THREE.Mesh(new THREE.TorusGeometry(1, 0.022, 8, 96), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.3, 1.0, 0.5), transparent: true, toneMapped: false, depthWrite: false })); m.rotation.x = Math.PI / 2; W.scene.add(m); return m; });
  const tara = mkTara(W, { lantern: false }), arjun = mkArjun(W, { lantern: false });
  const size = card2(W), rows = card2(W), top = card2(W);
  const key = { 0: "f0", 1: "f1", 2: "f2", 3: "f3", 4: "f4", 6: "f6", 7: "f7", 8: "f8", 9: "f9", 11: "f11", 12: "f12", 13: "f13", 14: "f14", 16: "f16", 18: "f18" };
  const FT = [];
  for (let i = 0; i < NF; i++) FT[i] = key[i] ? c(key[i], 3 + i * 2.5) : null;
  FT[5] = FT[4] + 1.6; FT[10] = FT[9] + 0.7; FT[15] = FT[14] + 0.3; FT[17] = FT[16] + 0.5; FT[19] = FT[18] + 0.4; FT[20] = FT[19] + 0.4;
  const fIdx = (t) => FT.reduce((k, ft, i) => (t >= ft ? i : k), -1);
  // each level lights at once: row 1 on "lights its lantern", row 2 on "glow together", row 3 on "the line is empty"
  const levelLit = [FT[3], FT[12], FT[18]];
  const tR = [c("r1", 60), c("r2", 61), c("r3", 62)], tArj = c("arjun", 66);
  const cam = camRig([
    { t: 0, pos: [3.5, 6.0, 20.0], look: [0, 4.4, -0.6] },
    { t: 0.1, pos: [1.2, 4.0, 17.0], look: [0, 3.0, 0.4], d: 5.0 },
    { t: FT[6] - 0.5, pos: [0.0, 3.8, 16.2], look: [0.2, 3.0, 0.4], d: 2.4 },
    { t: FT[18] - 0.6, pos: [0.0, 4.4, 17.6], look: [0, 3.6, -0.2], d: 2.8 },
    { t: tArj - 0.4, pos: [1.0, 3.6, 15.4], look: [0.6, 2.8, 0.8], d: 2.0 },
  ]);

  function frame_(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const night = ramp(t, 0, 6, E.inOut);
    moodOf(W, lerp(0.55, 1, night), { bloom: 0.55, warm: 0.4 + 0.6 * ramp(t, FT[3], 1.0) });
    fo.set(t, { fireflies: dark(W) ? 1 : ramp(t, FT[12], 2) * 0.8 });
    const f = fIdx(t), Fr = f >= 0 ? LF[f] : { queue: [], size: null, level: [], curr: null };
    const litK = (i) => ramp(t, levelLit[D.lvl_layout[i].d], 0.7, E.out);
    const curr = Fr.curr;
    TR.set(t, {
      mode: "lantern", ropes: 1, ropeTop: 10.2, refDist: 14,
      lit: (i) => Math.max(litK(i), curr === vals[i] ? 0.45 : 0),
      role: (i) => (curr === vals[i] && f < 18 ? "focus" : null),
      scale: (i) => 1 + 0.15 * Math.sin(Math.PI * clamp((t - levelLit[D.lvl_layout[i].d]) / 0.6)),
    });
    D.lvl_layout.forEach((n, i) => { if (i === 0) return; }); // (links stay as ropes between lanterns)
    rings.forEach((m, L) => {
      const k = clamp((t - levelLit[L]) / 1.6), on = t >= levelLit[L] && k < 1;
      m.visible = on; m.position.set(0, 6.6 - L * 1.65, -0.6); m.scale.setScalar(lerp(0.6, 6.5, E.out(k))); m.material.opacity = 0.55 * (1 - k);
    });
    // the queue tags on the bench, from the trace's queue (front first)
    const q = Fr.queue ?? [];
    vals.forEach((v, i) => {
      const k = q.indexOf(v), inQ = k >= 0;
      const joined = inQ ? FT[LF.findIndex((F) => F.queue.includes(v))] : null;
      const a = inQ ? ramp(t, joined, 0.5, E.outBack) : 0;
      const slide = inQ && f > 0 && LF[f - 1].queue.indexOf(v) > k ? ramp(t, FT[f], 0.5) : 1;
      const prevK = inQ && f > 0 ? LF[f - 1].queue.indexOf(v) : k;
      const x = QX(lerp(prevK >= 0 ? prevK : k, k, slide));
      qt[i].set({ x, y: BY, z: BZ, lift: 1.2 * (1 - a), fade: inQ ? clamp(a * 1.5) : 0, tint: P.amber, tintK: 0.35, color: "#1C1917", refDist: 13 });
    });
    const showQ = f >= 0 ? 1 : 0;
    pin(W, front, [QX(0), 0.35, BZ + 0.75], showQ * (q.length ? 1 : 0), { refDist: 13 });
    pin(W, back, [QX(Math.max(0, q.length - 1)), 0.35, BZ + 0.75], showQ * (q.length > 1 ? 1 : 0), { refDist: 13, dy: q.length > 1 ? 0 : 0 });
    pin(W, qname, [QX(0) - 1.4, BY + 0.4, BZ], showQ * win(t, FT[0], 1e9, 0.3), { refDist: 13, ax: -100 });
    tara.set({ x: -3.6, z: BZ + 0.7, scale: 1.6, fade: 1, glow: 0.5, refDist: 11, nameOp: win(t, 0.5, FT[2], 0.3), hop: 0.08 * Math.abs(Math.sin(t * 6)) * (win(t, FT[2], FT[2] + 0.6, 0.15) + win(t, FT[7], FT[7] + 0.6, 0.15) + win(t, FT[9], FT[9] + 0.6, 0.15)) });
    arjun.set({ x: 3.8, z: BZ + 0.7, face: -1, scale: 1.6, fade: 1, glow: 0.5, refDist: 11, nameOp: win(t, tArj - 0.3, 1e9, 0.3), hop: 0.08 * Math.abs(Math.sin(t * 7)) * win(t, tArj, DUR, 0.2) });
    // right column: the size snapshot for this row
    const sz = Fr.size;
    size.set(`${cap("this row", P.ink3, 40)}<div>${mono("size", P.ink2, 48, 650)} ${mono(sz == null ? "" : String(sz), P.coralInk, 80)}</div>`, 1700, 380, sz == null ? 0 : win(t, FT[1], FT[18] + 0.4, 0.3), { edge: P.coral, pad: "14px 30px" });
    // the finished rows (left column), one per level
    const res = D.lvl_result, shown = res.map((r, L) => ramp(t, L === 0 ? FT[5] : L === 1 ? FT[12] : FT[18], 0.4));
    rows.set(`${cap("rows", P.ink3, 40)}${res.map((r, L) => `<div style="font-size:52px;font-weight:650;text-align:left;opacity:${shown[L].toFixed(2)};${t >= tR[L] && t < tR[L] + 1.2 ? `color:${P.foundInk}` : ""}">${mono(String(L + 1), P.amberInk, 40)}&nbsp; ${r.map((v) => mono(String(v), P.ink, 60)).join(mono(", ", P.ink3, 50))}</div>`).join("")}`,
      70, 420, win(t, FT[5] - 0.2, 1e9, 0.3), { ax: 0, pad: "16px 30px", edge: f >= 18 ? P.found : P.amber });
    top.set(`<div style="font-size:52px;font-weight:650">rows need a ${mono("waiting line", P.coralInk, 56)}</div>`, 960, 985, win(t, c("queue", 6), FT[1] - 0.2, 0.3), { edge: P.coral });
  }
  return { W, frame: frame_ };
}
