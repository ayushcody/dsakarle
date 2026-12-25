// climb.js: the LIS short's set-up, rig and HUD, in the Dynamic Programming film's fort world (fort.js, unchanged).
// Six sandstone pillars stand by the fort wall, each as tall as its number (the Stage's a row); a flat stone dp tile lies
// in front of each (the Stage's dp row). The rig draws the trace (data.js) at a FRACTIONAL frame position:
// rig.set(t, fpos) blends frame floor(fpos) into the next, so every look, skip and extend on screen is a real tracer step.
// Roles: the pillar being filled (i) coral with an indigo "i" pill, the earlier one it looks at (j) amber with a teal "j"
// pill; a skipped look greys j with a "not smaller" cross; an extend draws an amber arc from j to i and the dp tile of i
// pops its new value; the walk-back and the answer found-green.
import { THREE, E, ramp, win, lerp, clamp, tag, pill, pin, hud, text, line } from "./lib.js";
import { setup as fortSetup, fort, cast, lantern, isDark } from "./fort.js";
import { counter, ruleCard, predictCard, stepPill, line1, mono } from "./cards.js";
import D from "./data.js";

export const N = D.N, GAP = 1.3, PW = 0.95, PZ = 0.4, DZ = 2.15;
export const A = D.ex.a;
export const px = (i) => (i - (N - 1) / 2) * GAP;
export const ph = (i) => 0.3 + 0.32 * A[i];
export const TARA0 = { x: px(0) - 1.55, z: 1.7 }, ARJUN0 = { x: px(N - 1) + 1.35, z: 2.5 };

export function setup(ctx, o = {}) {
  const S = fortSetup(ctx, { fov: 32, ...o });
  const cue = ctx.info.cues;
  const F = fort(S.W, { torchX: [-6.4, 0.6] });
  const { ta, ar } = cast(S.W); lantern(ta, false); lantern(ar, false);
  const world = (t, s = {}) => {
    S.mood({ sun: s.sun ?? 0.4, dusk: s.dusk ?? 0.12, aperture: 0.0008, bloom: 0.4 });
    S.back.set(t, { glow: s.glow ?? 0, cloudFade: 0.7 });
    F.set(t, { stairs: false, towerFade: 1, torches: s.torches ?? 0.15 });
  };
  return { ...S, F, ta, ar, world, c: (k, d = 1e9) => cue[k] ?? d };
}
/** fpos at time t from steps [[t0, frame], ...]: starts at the first frame, each later key ramps on to its frame. */
export function fposAt(t, keys, d = 0.5) {
  let f = keys[0][1];
  for (let i = 1; i < keys.length; i++) f += (keys[i][1] - keys[i - 1][1]) * ramp(t, keys[i][0], d, E.inOut);
  return f;
}
export const cueKeys = (c, a, b, start) => [[0, start ?? a], ...Array.from({ length: b - a + 1 }, (_, k) => [c("f" + (a + k)), a + k]).filter(([t]) => t < 1e8)];

export const WIDE = { pos: [0, 3.3, 14.4], look: [0, 2.0, 0.8] };
export const NEAR = { pos: [0.1, 3.3, 13.6], look: [0.1, 2.12, 0.8] };

const std = (c, o = {}) => new THREE.MeshStandardMaterial({ color: new THREE.Color(c), roughness: o.r ?? 0.85, transparent: true, emissive: new THREE.Color(o.e ?? "#000000"), emissiveIntensity: 0 });

/** The rig. r.set(t, fpos, s) with s: { fade, dpK (0..1 tiles slide out), ptrOp, valOp, green(i)->0..1, glow(i)->0..1, ta, ar } */
export function rig(W, o = {}) {
  const P = W.P, F = D.frames, LAST = F.length - 1, dark = isDark(W);
  const sand = new THREE.Color(dark ? "#9C7A55" : "#D0A271"), tileC = new THREE.Color(dark ? "#B39470" : "#EEE2CB"), grey = new THREE.Color("#A39C93"), tmp = new THREE.Color();
  const pillars = A.map((v, i) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(PW, ph(i), PW), std(sand, { e: P.amber })); m.position.set(px(i), ph(i) / 2, PZ); m.castShadow = true; m.receiveShadow = true; W.scene.add(m);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(PW + 0.08, 0.07, PW + 0.08), std(dark ? "#B39470" : "#E6C495")); cap.position.set(px(i), ph(i) + 0.035, PZ); cap.castShadow = true; W.scene.add(cap);
    const el = tag(W, "", { size: 76 });
    return { m, cap, el };
  });
  const tiles = A.map((_, i) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.12, 0.86), std(tileC)); m.position.set(px(i), 0.06, DZ); m.castShadow = true; m.receiveShadow = true; W.scene.add(m);
    const el = tag(W, "", { size: 72 });
    return { m, el };
  });
  const lbA = pill(W, `<span style="font-family:'JetBrains Mono',monospace">a</span>`, { size: 48, weight: 700, color: P.ink2 });
  const lbD = pill(W, `<span style="font-family:'JetBrains Mono',monospace">dp</span>`, { size: 48, weight: 700, color: P.ink2 });
  const pI = pill(W, `<span style="font-family:'JetBrains Mono',monospace">i</span>`, { size: 52, weight: 800, color: P.indigo, style: `border:4px solid ${P.indigo}` });
  const pJ = pill(W, `<span style="font-family:'JetBrains Mono',monospace">j</span>`, { size: 52, weight: 800, color: P.teal, style: `border:4px solid ${P.teal}` });
  const no = pill(W, `✗ not smaller`, { size: 44, weight: 700, color: P.ink2, style: `border:3px solid #A39C93` });
  // arcs from pillar j to pillar i, one per extend the trace makes
  const arcs = new Map();
  F.forEach((f) => {
    if (f.at !== "extend") return;
    const key = `${f.pj},${f.pi}`; if (arcs.has(key)) return;
    const a = [px(f.pj), ph(f.pj) + 0.25, PZ + 0.5], b = [px(f.pi), ph(f.pi) + 0.25, PZ + 0.5], top = Math.max(a[1], b[1]) + 0.9, pts = [];
    for (let k = 0; k <= 20; k++) { const u = k / 20; pts.push([lerp(a[0], b[0], u), lerp(a[1], b[1], u) + Math.sin(Math.PI * u) * (top - Math.max(a[1], b[1]) + Math.abs(a[1] - b[1]) * 0.5), a[2]]); }
    const ln = line(W, pts, { color: P.amber, r: 0.05 });
    const head = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.26, 14), new THREE.MeshStandardMaterial({ color: new THREE.Color(P.amber), roughness: 0.5, transparent: true })); W.scene.add(head);
    const p1 = ln.at(1), p0 = ln.at(0.92); head.position.copy(p1); head.lookAt(p1.clone().add(p1.clone().sub(p0))); head.rotateX(Math.PI / 2);
    arcs.set(key, { ln, head });
  });
  const roleCol = { focus: P.coral, compare: P.amber, found: P.found, changed: P.changed };
  const roleInk = { focus: P.coralInk, compare: P.amberInk, found: P.foundInk };
  const colOf = (role, base) => { tmp.copy(base); if (role === "discarded") tmp.lerp(grey, 0.75); else if (roleCol[role]) tmp.lerp(new THREE.Color(roleCol[role]), role === "changed" ? 0.75 : 0.55); return tmp.clone(); };
  return {
    set(t, fpos, s = {}) {
      const fade = s.fade ?? 1, fp = clamp(fpos, 0, LAST), k = Math.min(Math.floor(fp + 1e-6), LAST), u = k === LAST ? 0 : clamp(fp - k);
      const A0 = F[k], B0 = F[Math.min(k + 1, LAST)], uu = E.inOut(u), cur = u < 0.5 ? A0 : B0;
      const rd = s.refDist ?? 13;
      pillars.forEach((q, i) => {
        const ca = colOf(A0.markA[i], sand), cb = colOf(B0.markA[i], sand);
        ca.lerp(cb, uu);
        const g = s.green ? clamp(s.green(i)) : 0;
        if (g > 0) ca.lerp(new THREE.Color(P.found), g * 0.55);
        q.m.material.color.copy(ca); q.m.material.opacity = fade; q.cap.material.opacity = fade;
        q.m.material.emissive.set(g > 0 ? P.found : P.amber); q.m.material.emissiveIntensity = (s.glow ? clamp(s.glow(i)) : 0) * 0.5;
        const role = cur.markA[i];
        const ink = g > 0.5 ? P.foundInk : role === "discarded" ? P.ink3 : roleInk[role] ?? P.ink;
        text(q.el, `<span style="display:inline-block;min-width:70px;text-align:center;background:rgba(255,255,255,.9);border-radius:12px;padding:0 10px;font-family:'JetBrains Mono',monospace;font-weight:800;color:${ink}">${A[i]}</span>`);
        pin(W, q.el, [px(i), Math.max(0.42, ph(i) - 0.42), PZ + PW / 2 + 0.04], fade * (s.aOp ?? 1), { refDist: rd, minPx: 52 });
      });
      const dk = clamp(s.dpK ?? 1);
      tiles.forEach((q, i) => {
        const ca = colOf(A0.markD[i], tileC), cb = colOf(B0.markD[i], tileC);
        ca.lerp(cb, uu);
        const g = s.green ? clamp(s.green(i)) : 0;
        if (g > 0) ca.lerp(new THREE.Color(P.found), g * 0.55);
        const appear = clamp(ramp(dk, i * 0.08, 0.5, E.out));
        q.m.material.color.copy(ca); q.m.material.opacity = fade * appear; q.m.visible = appear > 0.01;
        q.m.position.z = lerp(PZ + 0.3, DZ, E.out(appear));
        const vA = A0.dp[i], vB = B0.dp[i], v = u < 0.5 ? vA : vB, changed = vA !== vB, pop = changed && u >= 0.5 ? clamp((u - 0.5) * 2) : 1;
        const role = cur.markD[i];
        const ink = g > 0.5 ? P.foundInk : roleInk[role] ?? P.ink;
        text(q.el, `<span style="font-family:'JetBrains Mono',monospace;font-weight:800;color:${ink}">${v}</span>`);
        pin(W, q.el, [px(i), 0.2, q.m.position.z + 0.1], fade * appear * (s.valOp ?? 1) * (changed && u >= 0.5 ? pop : 1), { refDist: rd, minPx: 52, scale: changed && u >= 0.5 ? lerp(1.4, 1, E.out(pop)) : 1 });
      });
      pin(W, lbA, [px(0) - 0.95, 0.5, PZ + 0.6], fade * (s.lblOp ?? 1), { refDist: rd, ax: -100 });
      pin(W, lbD, [px(0) - 0.7, 0.15, DZ], fade * (s.lblOp ?? 1) * dk, { refDist: rd, ax: -100 });
      // pointers: i over the pillar being filled, j over the one it looks back at
      const ptr = (el, key) => {
        const a = A0[key], b = B0[key];
        if (a === null && b === null) { pin(W, el, [0, 0, 0], 0); return; }
        const ia = a ?? b, ib = b ?? a, kk = a === null ? 1 : b === null ? 0 : uu;
        const x = lerp(px(ia), px(ib), kk), y = lerp(ph(ia), ph(ib), kk) + 0.55 + Math.sin(Math.PI * kk) * (ia !== ib ? 0.4 : 0);
        const op = a === null ? uu : b === null ? 1 - uu : 1;
        pin(W, el, [x, y, PZ], fade * op * (s.ptrOp ?? 1), { refDist: rd, minPx: 52 });
      };
      ptr(pI, "pi"); ptr(pJ, "pj");
      // a skipped look: "not smaller" on pillar j
      const sk = (f) => f.at === "skip";
      const skOp = sk(A0) && sk(B0) ? 1 : sk(A0) ? 1 - uu : sk(B0) ? uu : 0;
      const sf = sk(B0) && u >= 0.5 ? B0 : sk(A0) ? A0 : B0;
      if (skOp > 0.01) pin(W, no, [px(sf.pj) - 0.2, Math.max(0.9, ph(sf.pj) - 1.2), PZ + PW / 2 + 0.1], fade * skOp * (s.ptrOp ?? 1), { refDist: rd, minPx: 44 }); else no.style.opacity = 0;
      // extends: an arc from j to i
      const kA = A0.at === "extend" ? `${A0.pj},${A0.pi}` : null, kB = B0.at === "extend" && k < LAST ? `${B0.pj},${B0.pi}` : null;
      arcs.forEach((q, key) => {
        let d = 0, op = 0;
        if (key === kA && key === kB) { d = 1; op = 1; } else if (key === kA) { d = 1; op = 1 - uu; } else if (key === kB) { d = ramp(u, 0.1, 0.6, E.out); op = 1; }
        op *= fade * (s.ptrOp ?? 1);
        q.ln.draw(d, op); q.head.visible = d > 0.97 && op > 0.02; q.head.material.opacity = op;
      });
      const pose = (w, p, d0, face) => { if (!p) { w.set({ fade: 0 }); return; } w.set({ x: p.x ?? d0.x, y: p.y ?? 0, z: p.z ?? d0.z, scale: p.scale ?? 1.55, face: p.face ?? face, hop: p.hop ?? 0, refDist: p.refDist ?? 12, fade: fade * (p.fade ?? 1), nameOp: p.nameOp ?? 1 }); };
      pose(o.ta, s.ta, TARA0, 1); pose(o.ar, s.ar, ARJUN0, -1);
    },
  };
}

/** The run HUD: rule card top centre (the Stage's anchor for the frame on screen), "Looks back" top right, the comparison
 *  (or the fast-forward step counter) bottom centre, and the predict card in the rule card's place. */
export function hudRun(W) {
  const P = W.P;
  const rule = tag(W, "", { size: 40 }), cnt = tag(W, "", { size: 40 }), sum = tag(W, "", { size: 40 }), step = tag(W, "", { size: 40 }), pred = tag(W, "", { size: 40 });
  const n = (v, col) => mono(String(v), col);
  return (t, f, o = {}) => {
    const at = f.at, good = at === "extend" || at === "trace" || at === "done";
    text(rule, ruleCard(P, D.anchors[at], { size: 46, code: 42, maxW: 1180, color: good ? P.found : P.coral, ink: good ? P.foundInk : P.coralInk }));
    hud(rule, 960, 118, o.ruleOp ?? 1, { ax: -50 });
    const full = f.looks === D.looksMax;
    text(cnt, counter(P, "Looks back", `${f.looks} <span style="color:${P.ink3};font-size:50px">/ ${D.looksMax}</span>`, { size: 72, color: full ? P.foundInk : P.ink, edge: full ? P.found : P.rule }));
    hud(cnt, 1850, 118, o.cntOp ?? 1, { ax: -100 });
    const cc = f.calc, sep = `<span style="color:${P.ink3}">&nbsp;·&nbsp;</span>`;
    let html = "";
    if (cc) {
      const pair = (op) => `${n(cc.aj, P.teal)} ${op} ${n(cc.ai, P.indigo)}`;
      if (cc.kind === "check") html = `${pair(`<span style="color:${P.ink3}">vs</span>`)}`;
      if (cc.kind === "skip") html = `${pair("≥")}${sep}<span style="color:${P.ink2}">skip</span>`;
      if (cc.kind === "extend") html = `${pair("&lt;")}${sep}max(${n(cc.old, P.ink)}, ${n(cc.dpj, P.amberInk)} + 1) = ${n(cc.new, P.coralInk)}`;
    }
    if (html) text(sum, line1(P, html, { size: 56 }));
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
export { E, ramp, win, clamp, lerp, mono, line1, tag, pin, hud, text, pill };
