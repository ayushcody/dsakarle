// qns.js: the N-Queens short's set-up, its rig and its HUD, in the Recursion film's fair world (fair.js, unchanged).
// A 4 x 4 board lies on the fairground in front of Arjun's toy stall. The rig draws the trace (data.js) at a FRACTIONAL
// frame position: rig.set(t, fpos) blends frame floor(fpos) into the next one, so every queen placed, every attacked
// square and every backtrack on screen is a real tracer step.
//   the square being tried: a coral ring; an attacked square: an error-red X, a red rod from the queen that attacks it
//   and an "attacked" pill (shape + label, never colour alone); a queen just placed coral, then settled (dark);
//   a queen taken off (backtrack) lifts away coral; the solution found-green with green rings.
import { THREE, E, ramp, win, lerp, clamp, pill, pin, tag, hud, text } from "./lib.js";
import { setup as fairSetup, stall, rod, mono } from "./fair.js";
import { member, counter, ruleCard, predictCard, stepPill, line1 } from "./cards.js";
import D from "./data.js";

export const N = D.n, SQ = 1.25, BZ = 0.4, TOPY = 0.12;
export const X = (c) => (c - (N - 1) / 2) * SQ;
export const Z = (r) => BZ + (r - (N - 1) / 2) * SQ;

export function setup(ctx, o = {}) {
  const S = fairSetup(ctx, { backZ: -12, ...o });
  const cue = ctx.info.cues;
  return { ...S, c: (k, d = 1e9) => cue[k] ?? d };
}
/** fpos at time t from steps [[t0, frame], ...]: starts at the first frame, each later key ramps on to its frame. */
export function fposAt(t, keys, d = 0.5) {
  let f = keys[0][1];
  for (let i = 1; i < keys.length; i++) f += (keys[i][1] - keys[i - 1][1]) * ramp(t, keys[i][0], d, E.inOut);
  return f;
}
/** the fair: stall behind the board, mood */
export function world(W, mood, back) {
  const st = stall(W);
  return (t, s = {}) => {
    mood({ sun: s.sun ?? 0.35, dusk: s.dusk ?? 0, aperture: 0.0008, bloom: 0.4 });
    back.set(t, { glow: s.glow ?? 0 });
    st.set(t, { z: -5.2, lamps: s.lamps ?? 0.2 });
  };
}

const std = (c) => new THREE.MeshStandardMaterial({ color: new THREE.Color(c), roughness: 0.6, transparent: true });
export function mkQueen(W) {
  const mat = std("#3A3330"), g = new THREE.Group();
  const parts = [[new THREE.CylinderGeometry(0.3, 0.38, 0.16, 28), 0.08], [new THREE.CylinderGeometry(0.17, 0.27, 0.5, 28), 0.4], [new THREE.SphereGeometry(0.2, 24, 16), 0.74], [new THREE.ConeGeometry(0.15, 0.26, 6), 0.98]];
  parts.forEach(([geo, y]) => { const m = new THREE.Mesh(geo, mat); m.position.y = y; m.castShadow = true; g.add(m); });
  W.scene.add(g);
  return { g, mat };
}

/** The rig. r.set(t, fpos, {fade, cast, green, sweep, ...}) */
export function rig(W, o = {}) {
  const P = W.P, F = D.frames, LAST = F.length - 1;
  const light = std("#E3D2B2"), darkSq = std("#A58260"), rim = std("#7C5D44");
  const board = new THREE.Group(); W.scene.add(board);
  const base = new THREE.Mesh(new THREE.BoxGeometry(N * SQ + 0.3, 0.1, N * SQ + 0.3), rim); base.position.set(0, 0.05, BZ); base.receiveShadow = true; base.castShadow = true; board.add(base);
  for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(SQ, 0.04, SQ), (r + c) % 2 ? darkSq : light); m.position.set(X(c), 0.1, Z(r)); m.receiveShadow = true; board.add(m);
  }
  const rowL = [...Array(N)].map((_, r) => tag(W, String(r), { font: "mono", size: 48, weight: 600, color: P.ink3 }));
  const colL = [...Array(N)].map((_, c) => tag(W, String(c), { font: "mono", size: 48, weight: 600, color: P.ink3 }));
  const rowT = tag(W, "row", { size: 44, weight: 600, color: P.ink3 }), colT = tag(W, "col", { size: 44, weight: 600, color: P.ink3 });
  const queens = [...Array(N)].map(() => mkQueen(W));
  const offQ = mkQueen(W);
  const ringG = new THREE.RingGeometry(0.38, 0.56, 48);
  const tryMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(P.coral), transparent: true, depthWrite: false });
  const tryRing = new THREE.Mesh(ringG, tryMat); tryRing.rotation.x = -Math.PI / 2; W.scene.add(tryRing);
  const discMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(P.coral), transparent: true, depthWrite: false });
  const tryDisc = new THREE.Mesh(new THREE.CircleGeometry(0.38, 40), discMat); tryDisc.rotation.x = -Math.PI / 2; W.scene.add(tryDisc);
  const foundMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(P.found), transparent: true, depthWrite: false });
  const rings = queens.map(() => { const m = new THREE.Mesh(ringG, foundMat); m.rotation.x = -Math.PI / 2; W.scene.add(m); return m; });
  // the X on an attacked square
  const xMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(P.error), roughness: 0.5, transparent: true });
  const xG = new THREE.Group(); [1, -1].forEach((s) => { const b = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.06, 0.13), xMat); b.rotation.y = s * Math.PI / 4; xG.add(b); }); W.scene.add(xG);
  const atkRod = rod(W, P.error, 0.06);
  const atkPill = pill(W, "", { size: 44, weight: 700, color: P.error, style: `border:3px solid ${P.error}` });
  // attack lines for the signature sweep: per queen, 4 directions x 2 sides, thin strips on the board surface
  const lineMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(P.coral), transparent: true, depthWrite: false });
  const DIRS = [[0, 1], [0, -1], [1, 0], [-1, 0], [1, 1], [-1, -1], [1, -1], [-1, 1]];
  const lines = queens.map(() => DIRS.map(() => { const m = new THREE.Mesh(new THREE.BoxGeometry(1, 0.03, 0.16), lineMat); W.scene.add(m); return m; }));
  const tara = member(W, "Tara", null), arjun = member(W, "Arjun", null);
  const qPos = (r, c, y = TOPY) => [X(c), y, Z(r)];
  return {
    qPos,
    set(t, fpos, s = {}) {
      const fade = s.fade ?? 1, fp = clamp(fpos, 0, LAST), k = Math.min(Math.floor(fp + 1e-6), LAST), u = k === LAST ? 0 : clamp(fp - k);
      const A = F[k], B = F[Math.min(k + 1, LAST)], uu = E.inOut(u);
      board.visible = fade > 0.01; [light, darkSq, rim].forEach((m) => (m.opacity = fade));
      const lab = fade * (s.lblOp ?? 1);
      rowL.forEach((el, r) => pin(W, el, [X(0) - SQ / 2 - 0.45, TOPY, Z(r)], lab, { refDist: 11 }));
      colL.forEach((el, c) => pin(W, el, [X(c), TOPY, Z(N - 1) + SQ / 2 + 0.45], lab, { refDist: 11 }));
      pin(W, rowT, [X(0) - SQ / 2 - 0.45, TOPY, Z(0) - SQ / 2 - 0.45], lab, { refDist: 11 });
      pin(W, colT, [X(N - 1) + SQ / 2 + 0.55, TOPY, Z(N - 1) + SQ / 2 + 0.45], lab, { refDist: 11 });
      // queens: present in A and/or B; a new one drops in, a removed one is drawn by offQ lifting away
      queens.forEach((q, r) => {
        const inA = A.cols.length > r, inB = B.cols.length > r;
        const cA = inA ? A.cols[r] : null, cB = inB ? B.cols[r] : null;
        let pres = inA && inB && cA === cB ? 1 : inB && !inA ? uu : 0;
        if (inA && !inB) pres = 0; // drawn by offQ
        const c = cB ?? cA;
        const extra = s.queen ? s.queen(r) : null;
        if (extra) { pres = extra.op; }
        const qc = extra?.col ?? c;
        q.g.visible = pres > 0.01 && fade > 0.01;
        if (!q.g.visible) { rings[r].visible = false; return; }
        const drop = extra ? (extra.dy ?? 0) : (1 - E.out(pres)) * 1.4;
        const pp = qPos(r, qc, TOPY + drop);
        q.g.position.set(...pp); q.g.scale.setScalar(1.25);
        // colour: coral on the frame it is placed, settled ink after; found-green at the end
        const hotA = A.at === "place" && A.row === r ? 1 : 0, hotB = B.at === "place" && B.row === r ? 1 : 0;
        const hot = lerp(hotA, hotB, uu);
        const g = clamp(s.allGreen !== undefined ? s.allGreen : A.found.length ? 1 : 0);
        q.mat.color.set("#3A3330").lerp(new THREE.Color(P.coral), hot).lerp(new THREE.Color(P.found), g);
        q.mat.opacity = fade * clamp(pres * 1.5);
        rings[r].visible = g > 0.01; rings[r].position.set(pp[0], TOPY + 0.01, pp[2]); foundMat.opacity = 0.9 * fade * g;
      });
      // backtrack: the queen taken off on B (unplace) lifts away coral
      const offF = B.at === "unplace" && k < LAST ? B : null;
      if (offF) {
        const [r, c] = offF.off, k2 = uu;
        offQ.g.visible = fade > 0.01; offQ.g.position.set(...qPos(r, c, TOPY + k2 * 1.6)); offQ.g.scale.setScalar(1.25);
        offQ.mat.color.set(P.coral); offQ.mat.opacity = fade * (1 - k2);
      } else offQ.g.visible = false;
      // the square being tried
      const trA = A.tryAt && A.at !== "place" ? A.tryAt : null, trB = B.tryAt && B.at !== "place" ? B.tryAt : null;
      const same = trA && trB && trA[0] === trB[0] && trA[1] === trB[1];
      const tr = trB && u >= 0.5 ? trB : trA ?? trB;
      const trOp = same ? 1 : trA && trB ? (u < 0.5 ? 1 - uu * 2 : uu * 2 - 1) : trA ? 1 - uu : trB ? uu : 0;
      tryRing.visible = !!tr && trOp > 0.01 && fade > 0.01;
      tryDisc.visible = tryRing.visible;
      if (tr) { tryRing.position.set(X(tr[1]), TOPY + 0.012, Z(tr[0])); tryDisc.position.set(X(tr[1]), TOPY + 0.011, Z(tr[0])); tryMat.opacity = fade * clamp(trOp) * (s.ptrOp ?? 1); discMat.opacity = 0.22 * tryMat.opacity; }
      // the attacked square: X + rod from the attacker + pill
      const cf = B.at === "conflict" ? B : A.at === "conflict" ? A : null;
      const cfOp = cf ? (cf === B && A.at !== "conflict" ? uu : cf === A && B.at !== "conflict" ? 1 - uu : 1) : 0;
      if (cf && cfOp > 0.01) {
        const [r, c] = cf.tryAt, [ar, ac, why] = cf.attacker;
        xG.visible = fade > 0.01; xG.position.set(X(c), TOPY + 0.05, Z(r)); xG.scale.setScalar(lerp(0.6, 1, cfOp)); xMat.opacity = fade * cfOp;
        atkRod.set([X(ac), 0.75, Z(ar)], [X(c), 0.2, Z(r)], cfOp, fade * cfOp);
        text(atkPill, `attacked <span style="font-weight:500;color:${P.ink2}">· same ${why}</span>`);
        const back = r === N - 1; // on the last row the pill goes behind the square, clear of the col labels
        pin(W, atkPill, [X(c), TOPY, Z(r) + (back ? -1 : 1) * (SQ * 0.5 + 0.05)], fade * cfOp * (s.ptrOp ?? 1), { refDist: 11, ay: back ? -100 : 0 });
      } else { xG.visible = false; atkRod.set([0, 0, 0], [0, 0, 1], 0, 0); pin(W, atkPill, [0, 0, 0], 0); }
      // the signature sweep: s.sweep(r) -> 0..1 length of queen r's attack lines, s.lineOp(r) -> opacity
      lines.forEach((L, r) => {
        const kk = s.sweep ? clamp(s.sweep(r)) : 0, op = s.lineOp ? s.lineOp(r) : kk > 0 ? 1 : 0;
        const c = D.result[r];
        L.forEach((m, j) => {
          const [dr, dc] = DIRS[j];
          // how far this ray runs on the board
          let n = 0; while (r + dr * (n + 1) >= 0 && r + dr * (n + 1) < N && c + dc * (n + 1) >= 0 && c + dc * (n + 1) < N) n++;
          const len = n * SQ * Math.hypot(dr, dc) * kk;
          m.visible = len > 0.02 && op > 0.01 && fade > 0.01; if (!m.visible) return;
          const ang = Math.atan2(dr, dc);
          m.scale.set(len, 1, 1); m.rotation.set(0, -ang, 0);
          m.position.set(X(c) + Math.cos(ang) * len / 2, TOPY + 0.03, Z(r) + Math.sin(ang) * len / 2);
        });
        if (r === 0) lineMat.opacity = 0.9 * fade * (s.lineOp ? Math.max(...queens.map((_, q) => s.lineOp(q))) : 1);
      });
      const cast = s.cast ?? 1;
      tara.set({ x: -4.6, z: 0.6, pz: 0.6, face: 1, scale: 1.55, fade: fade * cast, hop: s.taraHop ?? 0, nameOp: s.nameOp ?? 1 });
      arjun.set({ x: 4.6, z: 0.6, pz: 0.6, face: -1, scale: 1.55, fade: fade * cast * (s.arjunOp ?? 1), hop: s.arjunHop ?? 0, nameOp: s.nameOp ?? 1 });
    },
  };
}

/** The run HUD: rule card top centre (the Stage's anchor for the frame on screen), "Queens placed" top right,
 *  the fast-forward step counter bottom centre, and the predict card in the rule card's place. */
export function hudRun(W) {
  const P = W.P;
  const rule = tag(W, "", { size: 40 }), cnt = tag(W, "", { size: 40 }), step = tag(W, "", { size: 40 }), pred = tag(W, "", { size: 40 });
  return (t, f, o = {}) => {
    const err = f.at === "conflict" || f.at === "unplace";
    text(rule, ruleCard(P, D.anchors[f.at], { size: 46, code: 42, maxW: 1060, color: err ? P.error : f.at === "solved" || f.at === "done" ? P.found : P.coral, ink: err ? P.error : P.coralInk }));
    hud(rule, 960, 124, o.ruleOp ?? 1, { ax: -50 });
    const full = f.placed === D.gaugeMax;
    text(cnt, counter(P, D.gaugeLabel, `${f.placed} <span style="color:${P.ink3};font-size:52px">/ ${D.gaugeMax}</span>`, { size: 72, color: full ? P.foundInk : P.ink, edge: full ? P.found : P.rule }));
    hud(cnt, 1850, 124, o.cntOp ?? 1, { ax: -100 });
    text(step, stepPill(P, f.i, D.frames.length - 1));
    hud(step, 960, 1010, o.stepOp ?? 0, { ax: -50, ay: -100 });
    if (o.predict) {
      const q = D.predicts.find((p) => p.frame === o.predict.frame);
      text(pred, predictCard(P, q.prompt, `${q.answer}`, o.predict.answered, 1100));
      hud(pred, 960, 124, o.predict.op, { ax: -50 });
    } else hud(pred, 960, 124, 0);
  };
}
export { E, ramp, win, clamp, lerp, mono, line1 };
