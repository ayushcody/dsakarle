// s08 "The other tracks": one shot per other Stage track. Subsets with a size limit (limit 2, data/prune/trace.json):
// the take-3 branch under [1, 2] is cut, 7 groups come back. N-Queens (4 queens, data/n-queens/trace.json): queens settle
// at columns 1, 3, 0, 2, one attacked try shown in error red. Memoization (fib(5)): the notebook replays, 9 calls.
import { E, ramp, win, lerp, clamp, camRig, tag, hud, pin, pill, text, THREE } from "./lib.js";
import { setup, stall, lantern, cast, box, cap, mono, mazeTree, walkOrder, subsetOf, isDark } from "./fair.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, c, brow, back, DUR, mood, dark } = setup(ctx, { backZ: -12 });
  const st = stall(W);
  const { ta, ar } = cast(W); lantern(ta, false); lantern(ar, false);
  const NUMS = D.nums, LIM = D.prune.limit;
  const MX = -16;
  const mz = mazeTree(W, { n: 3, x: MX, z0: -4.2, dz: 2.3, span: 14.4, leafSize: 46 });
  const moves = walkOrder(3, LIM);
  // chessboard at the origin, 4 x 4
  const QN = D.queens.length, SQ = 1.0, BX = 0, BZ = 0.3;
  const sqA = new THREE.MeshStandardMaterial({ color: new THREE.Color(dark ? "#C9B79A" : "#EADBC0"), roughness: 0.8, transparent: true });
  const sqB = new THREE.MeshStandardMaterial({ color: new THREE.Color(dark ? "#6E5643" : "#8F6E52"), roughness: 0.8, transparent: true });
  const board = new THREE.Group(); W.scene.add(board);
  for (let r = 0; r < QN; r++) for (let q = 0; q < QN; q++) { const m = new THREE.Mesh(new THREE.BoxGeometry(SQ, 0.12, SQ), (r + q) % 2 ? sqB : sqA); m.position.set(BX + (q - 1.5) * SQ, 0.06, BZ + (r - 1.5) * SQ); m.receiveShadow = true; board.add(m); }
  const queenMat = (col) => new THREE.MeshStandardMaterial({ color: new THREE.Color(col), roughness: 0.45, transparent: true });
  const mkQueen = (mat) => { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.3, 0.5, 24), mat); b.position.y = 0.25; const h = new THREE.Mesh(new THREE.SphereGeometry(0.17, 20, 14), mat); h.position.y = 0.62; const cr = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.2, 5), mat); cr.position.y = 0.82; [b, h, cr].forEach((m) => { m.castShadow = true; g.add(m); }); W.scene.add(g); return g; };
  const qMat = queenMat(dark ? "#A69E92" : "#3A3330"), gMat = queenMat(P.error);
  const queens = D.queens.map(() => mkQueen(qMat)), ghost = mkQueen(gMat);
  const ringMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(P.found), transparent: true, depthWrite: false });
  const rings = D.queens.map(() => { const m = new THREE.Mesh(new THREE.RingGeometry(0.34, 0.44, 40), ringMat); m.rotation.x = -Math.PI / 2; W.scene.add(m); return m; });
  const track = tag(W, "", { size: 44 }), side = tag(W, "", { size: 44 }), book = tag(W, "", { size: 44 });

  const T = { more: c("more", 0.5), prune: c("prune", 3), full: c("full", 5), never: c("never", 8), seven: c("seven", 10), q: c("q", 13), bt: c("bt", 16), memo: c("memo", 21) };
  const shot = (t) => (t < T.q - 0.4 ? 0 : t < T.memo - 0.4 ? 1 : 2);
  const cam = camRig([
    { t: 0, pos: [MX, 15.5, 7.0], look: [MX, 0, -1.0] },
    { t: 0.2, pos: [MX, 15.0, 6.6], look: [MX, 0, -1.0], d: T.q - 1 },
    { cut: true, t: T.q - 0.9, pos: [BX + 0.4, 7.4, BZ + 7.0], look: [BX, 0.2, BZ]},
    { t: T.q + 0.6, pos: [BX + 0.8, 6.9, BZ + 6.4], look: [BX, 0.2, BZ], d: Math.max(2, T.memo - T.q - 2) },
    { t: T.memo - 0.9, pos: [0.2, 2.4, 6.6], look: [0.2, 1.6, -6], d: 2.24 },
  ]);
  const stallZ = -6;

  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    mood({ sun: 0.75, dusk: 0.45, aperture: 0.0008, bloom: 0.42 });
    back.set(t, { glow: dark ? 0.6 : 0.1 });
    st.set(t, { z: stallZ, lamps: dark ? 1 : 0.4 });
    ta.set({ x: -1.6, z: stallZ + 1.4, scale: 1.7, face: 1, refDist: 8, nameOp: 0, fade: 1 });
    ar.set({ x: 1.9, z: stallZ + 1.4, scale: 1.8, face: -1, refDist: 8, nameOp: 0, fade: 1 });
    // shot 1: the pruned tree, the string runs the whole walk; [1, 2] is full so "take 3" is cut
    const s0 = Math.max(0, T.prune - 0.3), span = Math.max(3, T.never - s0), steps = moves.length, dt = span / steps;
    const fillOf = (k) => { let f = 0; moves.forEach((m, i) => { if (m.k === k) f = m.dir > 0 ? ramp(t, s0 + i * dt, dt) : 1 - ramp(t, s0 + i * dt, dt); }); return f; };
    const seen = (k) => moves.findIndex((m) => m.save === k);
    mz.set(t, { refDist: 19, fade: 1 - ramp(t, T.q - 0.6, 0.4), fill: fillOf,
      cut: { key: "111", op: win(t, T.full, T.q - 0.5, 0.3) },
      leaf: (k) => { const i = seen(k); const sub = subsetOf(k, NUMS); return { op: i >= 0 && t >= s0 + i * dt ? 1 : 0, text: sub.length ? `[${sub.join(",")}]` : "[ ]" }; } });
    const nSaved = moves.filter((m, i) => m.save && t >= s0 + i * dt).length;
    // shot 2: the queens settle one row at a time; an attacked try flashes red and lifts away
    const qT = (r) => T.q + 0.4 + r * 0.8;
    board.visible = shot(t) === 1; sqA.opacity = sqB.opacity = ramp(t, T.q - 1.2, 0.5);
    D.queens.forEach((col, r) => {
      const k = ramp(t, r >= 2 ? Math.max(qT(r), T.bt + 1.2 + (r - 2) * 0.8) : qT(r), 0.5, E.outBack);
      queens[r].visible = k > 0.01 && shot(t) === 1; queens[r].position.set(BX + (col - 1.5) * SQ, 0.12 + (1 - k) * 1.2, BZ + (r - 1.5) * SQ);
      rings[r].visible = t > T.memo - 2.5 && shot(t) === 1 && k > 0.95; rings[r].position.set(queens[r].position.x, 0.13, queens[r].position.z); ringMat.opacity = ramp(t, T.memo - 2.5, 0.4) * 0.9;
    });
    qMat.opacity = 1;
    // the attacked try: row 2, column 2 is attacked on the diagonal by row 1's queen (column 3), so it lifts away
    const gk = win(t, T.bt - 0.2, T.bt + 1.3, 0.25);
    ghost.visible = gk > 0.01 && shot(t) === 1; ghost.position.set(BX + (2 - 1.5) * SQ, 0.12 + (1 - gk) * 0.6, BZ + (2 - 1.5) * SQ); gMat.opacity = gk;
    // shot 3: the memo notebook replays
    const ent = [[2, 1], [3, 2], [4, 3], [5, 5]];
    const nE = Math.floor(clamp((t - T.memo) / 2.4) * ent.length + 0.001);
    text(book, box(P, `${cap("memo · fib(5)", P.ink3, 30)}<div style="display:flex;gap:26px;margin-top:8px">${ent.map(([k, v], i) => `<div style="opacity:${i < nE ? 1 : 0.15}">${mono(`fib(${k})=`, P.ink2, 50, 600)}${mono(v, P.foundInk, 72)}</div>`).join("")}</div><div style="font-size:46px;font-weight:650;color:${P.ink};margin-top:8px">${mono(D.fib.memo, P.foundInk, 72)} calls, not ${mono(D.fib.plain, P.error, 72)}</div>`, { edge: P.found, bw: 3, pad: "16px 40px" }));
    hud(book, 960, 600, win(t, T.memo, 1e9, 0.35), { ax: -50, ay: -50 });
    // the track name (top centre) and the shot's count (right column)
    const names = ["Subsets with a size limit", "N-Queens: place, check, backtrack", "Memoization: never solve twice"];
    text(track, box(P, `<span style="font-size:30px;font-weight:650;letter-spacing:0.1em;text-transform:uppercase;color:${P.ink3};margin-right:18px">track</span><span style="font-size:52px;font-weight:700;color:${P.ink}">${names[shot(t)]}</span>`));
    hud(track, 960, 132, win(t, T.prune - 0.4, 1e9, 0.3) * (1 - win(t, T.q - 0.45, T.q - 0.35, 0.05)) * (1 - win(t, T.memo - 0.45, T.memo - 0.35, 0.05)), { ax: -50, ay: 0 });
    const sideHtml = shot(t) === 0 ? `${cap("groups", P.ink3, 30)}${mono(nSaved, nSaved === 7 ? P.foundInk : P.ink, 88)}<div style="font-size:44px;color:${P.ink2}">limit ${LIM}</div>`
      : `${cap("columns, row by row", P.ink3, 30)}${mono(D.queens.join(", "), P.foundInk, 72)}`;
    text(side, box(P, sideHtml, { edge: shot(t) === 0 && nSaved === 7 ? P.found : P.rule, pad: "10px 34px" }));
    hud(side, 1660, 330, (shot(t) === 0 ? win(t, T.full, T.q - 0.5, 0.3) : shot(t) === 1 ? win(t, T.memo - 2.5, T.memo - 0.5, 0.3) : 0), { ax: -50, ay: -50 });
  }
  return { W, frame };
}
