// table.js: the 2-D table shorts' set-up, rig and HUD (LCS, edit distance), in the Dynamic Programming film's fort world
// (fort.js, unchanged). A slate board stands in front of the fort wall: the dp table as stone tiles, word a down the side
// (Tara's, teal), word b across the top (Arjun's, indigo). The rig draws the trace (data.js) at a FRACTIONAL frame
// position: rig.set(t, fpos) blends frame floor(fpos) into the next, so every value, read and arrow on screen is a real
// tracer step. Roles: the cell being filled coral ("?" until written), the cells it reads amber, the Stage's found marks
// found-green, a freshly written cell warm yellow; arrows show which earlier cell the value came from.
import { THREE, E, ramp, win, lerp, clamp, tag, pin, hud, text, line } from "./lib.js";
import { setup as fortSetup, fort, cast, lantern } from "./fort.js";
import { counter, ruleCard, predictCard, stepPill, line1, mono } from "./cards.js";
import D from "./data.js";

export const R = D.R, C = D.C, PITCH = 0.84, CELL = 0.76, Y0 = 1.0;
export const cx = (c) => (c + 1 - C / 2) * PITCH;          // c = -1: the header column (word a)
export const cy = (r) => Y0 + (R - 1 - r) * PITCH;         // r = -1: the header row (word b)
export const cellP = (r, c, z = 0.14) => [cx(c), cy(r), z];

export function setup(ctx, o = {}) {
  const S = fortSetup(ctx, { fov: 32, ...o });
  const cue = ctx.info.cues;
  const F = fort(S.W, { torchX: o.torchX ?? [-6.4, 0] });   // two wall torches, clear of the banners and the board
  const { ta, ar } = cast(S.W); lantern(ta, false); lantern(ar, false);
  const world = (t, s = {}) => {
    S.mood({ sun: s.sun ?? 0.4, dusk: s.dusk ?? 0.12, aperture: 0.0008, bloom: 0.4 });
    S.back.set(t, { glow: s.glow ?? 0, cloudFade: 0.7 });
    F.set(t, { stairs: false, towerFade: 1, torches: s.torches ?? 0.2 });
  };
  return { ...S, F, ta, ar, world, c: (k, d = 1e9) => cue[k] ?? d };
}

/** fpos at time t from steps [[t0, frame], ...]: starts at the first frame, each later key ramps on to its frame. */
export function fposAt(t, keys, d = 0.5) {
  let f = keys[0][1];
  for (let i = 1; i < keys.length; i++) f += (keys[i][1] - keys[i - 1][1]) * ramp(t, keys[i][0], d, E.inOut);
  return f;
}
/** Keys from cues f<a>..f<b> (a missing cue is skipped). */
export const cueKeys = (c, a, b, start) => [[0, start ?? a], ...Array.from({ length: b - a + 1 }, (_, k) => [c("f" + (a + k)), a + k]).filter(([t]) => t < 1e8)];

/** A camera pose that frames cells r0..r1 x c0..c1 (r/c = -1 are the headers) between the top HUD and the bottom line. */
export function view(r0, c0, r1, c1, o = {}) {
  const x0 = cx(c0) - PITCH / 2, x1 = cx(c1) + PITCH / 2, y0 = cy(r1) - PITCH / 2, y1 = cy(r0) + PITCH / 2;
  const w = x1 - x0, h = y1 - y0, xc = (x0 + x1) / 2, yc = (y0 + y1) / 2;
  const d = Math.max(h / (0.5735 * (o.fill ?? 0.6)), w / (1.0196 * (o.fillW ?? 0.84)), o.min ?? 6);
  const ly = yc + 0.5735 * d * (o.up ?? 0.055);
  return { pos: [xc + (o.dx ?? 0), ly + (o.dy ?? 0.25), d + 0.14], look: [xc, ly, 0] };
}

const std = (c, o = {}) => new THREE.MeshStandardMaterial({ color: new THREE.Color(c), roughness: o.r ?? 0.8, transparent: true, ...(o.e ? { emissive: new THREE.Color(o.e), emissiveIntensity: 0 } : {}) });

/** The board rig. r.set(t, fpos, s) with s: { fade, boardK, hdrOp, hdrPos(kind,k)->[x,y,z]|null, hdrHi(kind,k)->css|null,
 *  tint(r,c)->{col,k}|null, valOp, refDist, ta:{...}, ar:{...} (cast poses, null hides) } */
export function rig(W, o = {}) {
  const P = W.P, F = D.frames, LAST = F.length - 1;
  const g = new THREE.Group(); W.scene.add(g);
  const BW = (C + 1) * PITCH + 0.5, BH = (R + 1) * PITCH + 0.5, BX = (cx(-1) + cx(C - 1)) / 2, BY = (cy(R - 1) + cy(-1)) / 2;
  const slate = std("#5E5953", { r: 0.9 }), frameM = std("#C79C6A", { r: 0.85 }), postM = std("#9C7A55", { r: 0.9 });
  const add = (m, x, y, z) => { m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; g.add(m); return m; };
  add(new THREE.Mesh(new THREE.BoxGeometry(BW, BH, 0.18), slate), BX, BY, -0.12);
  [[0, BH / 2 + 0.06, BW + 0.24, 0.14], [0, -BH / 2 - 0.06, BW + 0.24, 0.14]].forEach(([dx, dy, w, h]) => add(new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.3), frameM), BX + dx, BY + dy, -0.1));
  [-1, 1].forEach((s) => add(new THREE.Mesh(new THREE.BoxGeometry(0.14, BH + 0.26, 0.3), frameM), BX + s * (BW / 2 + 0.05), BY, -0.1));
  const postH = BY - BH / 2 - 0.12;
  [-1, 1].forEach((s) => add(new THREE.Mesh(new THREE.BoxGeometry(0.34, postH, 0.4), postM), BX + s * (BW / 2 - 0.4), postH / 2, -0.12));
  const boardMats = [slate, frameM, postM];
  // the tiles: dp cells, plus the header tiles (teal row headers, indigo column headers)
  const stone = new THREE.Color("#EEE2CB"), tmp = new THREE.Color();
  const cells = [];
  for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
    const m = add(new THREE.Mesh(new THREE.BoxGeometry(CELL, CELL, 0.12), std("#EEE2CB", { e: P.amber })), cx(c), cy(r), 0.04);
    const el = tag(W, "", { size: 72 });
    cells.push({ r, c, m, el });
  }
  const hdr = (kind, k) => {
    const col = kind === "row" ? P.teal : P.indigo;
    const m = add(new THREE.Mesh(new THREE.BoxGeometry(CELL, CELL, 0.08), std(kind === "row" ? "#D3EAE4" : "#DADCF4")), kind === "row" ? cx(-1) : cx(k), kind === "row" ? cy(k) : cy(-1), 0.02);
    const lab = (kind === "row" ? D.rowLabels : D.colLabels)[k];
    const el = tag(W, "", { size: 76 });
    return { kind, k, m, el, col, lab, home: [m.position.x, m.position.y, 0.14] };
  };
  const rowH = D.rowLabels.map((_, k) => hdr("row", k)), colH = D.colLabels.map((_, k) => hdr("col", k));
  const hdrs = [...rowH, ...colH];
  // arrows: one arc per (from -> to) the trace draws, built once
  const arrows = new Map();
  const arc = (a) => { const [r0, c0, r1, c1] = a, pts = []; for (let k = 0; k <= 16; k++) { const u = k / 16; pts.push([lerp(cx(c0), cx(c1), u), lerp(cy(r0), cy(r1), u), 0.2 + Math.sin(Math.PI * u) * 0.42]); } return pts; };
  F.forEach((f) => f.arrows.forEach((a) => {
    const key = a.join(",");
    if (arrows.has(key)) return;
    const pts = arc(a), ln = line(W, pts, { color: P.amber, r: 0.045 });
    const head = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.24, 14), new THREE.MeshStandardMaterial({ color: new THREE.Color(P.amber), roughness: 0.5, transparent: true }));
    W.scene.add(head);
    const p1 = ln.at(1), p0 = ln.at(0.9); head.position.copy(p1); head.lookAt(p1.clone().add(p1.clone().sub(p0))); head.rotateX(Math.PI / 2);
    arrows.set(key, { ln, head });
  }));
  const roleCol = { focus: P.coral, compare: P.amber, found: P.found, changed: P.changed };
  const roleInk = { focus: P.coralInk, compare: P.amberInk, found: P.foundInk };
  const roleOf = (f, r, c) => {
    const has = (L) => L.some(([a, b]) => a === r && b === c);
    return f.focus && f.focus[0] === r && f.focus[1] === c ? "focus" : has(f.found) ? "found" : has(f.compare) ? "compare" : has(f.changed) ? "changed" : null;
  };
  const cA = new THREE.Color(), cB = new THREE.Color();
  return {
    BX, BY, BW, BH,
    home: (kind, k) => (kind === "row" ? rowH : colH)[k].home,
    set(t, fpos, s = {}) {
      const fade = s.fade ?? 1, fp = clamp(fpos, 0, LAST), k = Math.min(Math.floor(fp + 1e-6), LAST), u = k === LAST ? 0 : clamp(fp - k);
      const A = F[k], B = F[Math.min(k + 1, LAST)], uu = E.inOut(u);
      const bk = clamp(s.boardK ?? 1) * fade;
      g.visible = bk > 0.002; boardMats.forEach((m) => (m.opacity = bk));
      const rd = s.refDist ?? 14;
      cells.forEach((q) => {
        const { r, c, m, el } = q;
        const appear = clamp(ramp(bk, (r + c) / (R + C) * 0.6, 0.4, E.out));
        m.visible = appear > 0.01; m.scale.setScalar(lerp(0.3, 1, E.outBack(appear))); m.material.opacity = appear;
        const ra = roleOf(A, r, c), rb = roleOf(B, r, c);
        const ov = s.tint ? s.tint(r, c) : null;
        cA.copy(stone); if (ra && roleCol[ra]) cA.lerp(tmp.set(roleCol[ra]), ra === "changed" ? 0.75 : 0.55);
        cB.copy(stone); if (rb && roleCol[rb]) cB.lerp(tmp.set(roleCol[rb]), rb === "changed" ? 0.75 : 0.55);
        cA.lerp(cB, uu);
        if (ov) cA.lerp(tmp.set(ov.col), clamp(ov.k) * 0.6);
        m.material.color.copy(cA);
        const roleNow = u < 0.5 ? ra : rb;
        m.material.emissive.set(roleCol[roleNow] ?? P.amber); m.material.emissiveIntensity = roleNow === "focus" ? 0.12 : 0;
        const vA = A.rows[r][c], vB = B.rows[r][c], v = u < 0.5 ? vA : vB;
        const isNew = vA === null && vB !== null;
        const pop = isNew ? clamp((u - 0.5) * 2) : 1;
        const q2 = roleNow === "focus" && v === null;
        const ink = ov && ov.k > 0.5 && ov.ink ? ov.ink : roleInk[roleNow] ?? P.ink;
        text(el, q2 ? mono("?", P.coralInk) : v === null ? "" : `<span style="font-family:'JetBrains Mono',monospace;font-weight:700;color:${ink}">${v}</span>`);
        pin(W, el, [cx(c), cy(r), 0.14], (q2 || v !== null) ? appear * (s.valOp ?? 1) * (isNew && u >= 0.5 ? pop : 1) : 0, { refDist: rd, minPx: 48, scale: isNew && u >= 0.5 ? lerp(1.35, 1, E.out(pop)) : 1 });
      });
      // headers: letters of the two words; the pair being compared is raised
      const fr = u < 0.5 ? A : B;
      const live = ["check", "match", "mismatch", "edit"].includes(fr.at);
      hdrs.forEach((h) => {
        const on = live && ((h.kind === "row" && fr.vi === h.k) || (h.kind === "col" && fr.vj === h.k));
        const hi = s.hdrHi ? s.hdrHi(h.kind, h.k) : null;
        const tileK = clamp(ramp(bk, 0.05, 0.4, E.out));
        h.m.visible = tileK > 0.01; h.m.material.opacity = tileK * (h.lab ? 1 : 0.55); h.m.scale.setScalar(lerp(0.3, 1, E.outBack(tileK)));
        if (!h.lab) { h.el.style.opacity = 0; return; }
        const col = hi ?? h.col;
        text(h.el, `<span style="display:inline-block;min-width:68px;text-align:center;font-family:'JetBrains Mono',monospace;font-weight:800;color:${col};${on || hi ? `background:#FFFFFF;border:4px solid ${col};border-radius:14px;padding:0 10px` : ""}">${h.lab}</span>`);
        const p = s.hdrPos ? s.hdrPos(h.kind, h.k) ?? h.home : h.home;
        pin(W, h.el, p, fade * (typeof s.hdrOp === "function" ? s.hdrOp(h.kind, h.k) : s.hdrOp ?? 1), { refDist: rd, minPx: 52, scale: on ? 1.12 : 1 });
      });
      // arrows of A fade out, arrows of B draw in
      const showA = new Set(A.arrows.map((a) => a.join(","))), showB = new Set(B.arrows.map((a) => a.join(",")));
      arrows.forEach((q, key) => {
        const inA = showA.has(key), inB = showB.has(key) && k < LAST;
        let dk = 0, op = 0;
        if (inA && inB) { dk = 1; op = 1; } else if (inA) { dk = 1; op = 1 - uu; } else if (inB) { dk = ramp(u, 0.15, 0.55, E.out); op = 1; }
        op *= fade * (s.arrowOp ?? 1);
        q.ln.draw(dk, op); q.head.visible = dk > 0.97 && op > 0.02; q.head.material.opacity = op;
      });
      // the cast stands either side of the board
      const pose = (w, p, x, face) => { if (!p) { w.set({ fade: 0 }); return; } w.set({ x: p.x ?? x, y: p.y ?? 0, z: p.z ?? 1.0, scale: p.scale ?? 1.55, face: p.face ?? face, hop: p.hop ?? 0, refDist: p.refDist ?? 12, fade: fade * (p.fade ?? 1), nameOp: p.nameOp ?? 1 }); };
      pose(o.ta, s.ta, cx(-1) - 1.4, 1); pose(o.ar, s.ar, cx(C - 1) + 1.4, -1);
    },
  };
}

/** The run HUD: rule card top centre (the Stage's anchor for the frame on screen), "Cells filled" top right, the sum
 *  (or the fast-forward step counter) bottom centre, and the predict card in the rule card's place. */
export function hudRun(W) {
  const P = W.P;
  const rule = tag(W, "", { size: 40 }), cnt = tag(W, "", { size: 40 }), sum = tag(W, "", { size: 40 }), step = tag(W, "", { size: 40 }), pred = tag(W, "", { size: 40 });
  const L = (s, col) => `<span style="font-family:'JetBrains Mono',monospace;font-weight:800;color:${col}">${s}</span>`;
  const n = (v, col = P.amberInk) => mono(String(v), col);
  return (t, f, o = {}) => {
    const at = f.at;
    const col = at === "done" || at === "match" || at === "trace" ? P.found : P.coral;
    text(rule, ruleCard(P, D.anchors[at], { size: 46, code: 42, maxW: 1180, color: col, ink: at === "done" || at === "trace" || at === "match" ? P.foundInk : P.coralInk }));
    hud(rule, 960, 118, o.ruleOp ?? 1, { ax: -50 });
    const g = f.gauge ?? 0, full = g === D.gaugeMax;
    text(cnt, counter(P, D.gaugeLabel, `${g} <span style="color:${P.ink3};font-size:50px">/ ${D.gaugeMax}</span>`, { size: 72, color: full ? P.foundInk : P.ink, edge: full ? P.found : P.rule }));
    hud(cnt, 1850, 118, o.cntOp ?? 1, { ax: -100 });
    const cc = f.calc;
    let html = "";
    if (cc) {
      const pair = cc.kind === "check" ? `${L(cc.ra, P.teal)} <span style="color:${P.ink3}">vs</span> ${L(cc.cb, P.indigo)}` : `${L(cc.ra, P.teal)} ${cc.kind === "plus" || cc.kind === "copy" ? "=" : "≠"} ${L(cc.cb, P.indigo)}`;
      const v = (x) => mono(String(x), cc.kind === "plus" || cc.kind === "copy" ? P.foundInk : P.coralInk);
      const sep = `<span style="color:${P.ink3}">&nbsp;·&nbsp;</span>`;
      if (cc.kind === "check") html = pair;
      if (cc.kind === "max") html = `${pair}${sep}max(${n(cc.up)}, ${n(cc.left)}) = ${v(cc.v)}`;
      if (cc.kind === "plus") html = `${pair}${sep}${n(cc.diag)} + 1 = ${v(cc.v)}`;
      if (cc.kind === "copy") html = `${pair}${sep}copy ${n(cc.diag)}`;
      if (cc.kind === "min") html = `${pair}${sep}1 + min(${n(cc.diag)}, ${n(cc.up)}, ${n(cc.left)}) = ${v(cc.v)}${sep}<span style="color:${P.coralInk}">${cc.op}</span>`;
    }
    if (html) text(sum, line1(P, html, { size: 54 }));
    hud(sum, 960, 1012, html ? o.sumOp ?? 0 : 0, { ax: -50, ay: -100 });
    text(step, stepPill(P, f.i, D.frames.length - 1));
    hud(step, 960, 1012, o.stepOp ?? 0, { ax: -50, ay: -100 });
    if (o.predict) {
      const q = D.predicts.find((p) => p.frame === o.predict.frame);
      text(pred, predictCard(P, q.prompt, q.answer, o.predict.answered, 1160));
      hud(pred, 960, 118, o.predict.op, { ax: -50 });
    } else hud(pred, 960, 118, 0);
  };
}
/** Screen position (1080p px) of a world point, for things that fly from the scene into the HUD. */
const _v = new THREE.Vector3();
export function screenOf(W, p) { _v.set(p[0], p[1], p[2]).project(W.camera); return [(_v.x * 0.5 + 0.5) * 1920, (-_v.y * 0.5 + 0.5) * 1080]; }
export { E, ramp, win, clamp, lerp, mono, line1, tag, pin, hud, text };
