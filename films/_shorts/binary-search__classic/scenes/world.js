// world.js (Binary Search film only): the valley station, the site's array picture, the signature's 100 cards, HUD helpers.
// Everything is a pure function of the values passed in (seeded layouts; no Math.random, Date or rAF).
//   station(W, o)   stone platform with a yellow edge, iron canopy on posts, a split-flap departure board, lanterns,
//                   a bench, the bookstall, tracks behind the platform, the village and hills beyond.
//   train(W)        a small locomotive and two carriages with a headlamp (the recap's arrival).
//   row(W, o)       the site's picture: sorted tiles, index under each, lo / hi arrows, the mid marker, the coral window.
//   deck(W, o)      the signature: cards 1..100 in mid-air that fold away half by half.
import { THREE, clamp, lerp, rng, tag, pill, pin, hud, text, tile, frame as rangeFrame, E, ramp, win } from "./lib.js";
import { backdrop } from "./cine.js";

const dark = (W) => W.P.ink === "#F5F5F4";
export const PY = -0.6; // the track bed (studio floor); the platform top is y = 0
const COL = (W) => dark(W)
  ? { stone: "#5E554C", edge: "#C9A13B", post: "#3A3D44", roof: "#4A3A30", board: "#16130F", frame: "#2A2622", bench: "#6B4E36", rail: "#8A8F96", sleeper: "#3B2E24", stall: "#7A3F2E", stallTop: "#E9DFC9", book: "#B0842E" }
  : { stone: "#B4A48C", edge: "#E0B23A", post: "#4E535C", roof: "#8C5A44", board: "#1E1B17", frame: "#3A342E", bench: "#7A5A3E", rail: "#6E737A", sleeper: "#5A4636", stall: "#A4523A", stallTop: "#F1E8D4", book: "#C9952E" };
const std = (c, o = {}) => new THREE.MeshStandardMaterial({ color: new THREE.Color(c), roughness: o.r ?? 0.8, metalness: o.m ?? 0, transparent: !!o.t, ...(o.e ? { emissive: new THREE.Color(o.e), emissiveIntensity: o.ei ?? 1 } : {}) });
const box = (W, g, c, w, h, d, x, y, z, o = {}) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), typeof c === "string" ? std(c, o) : c); m.position.set(x, y, z); m.castShadow = o.shadow ?? true; m.receiveShadow = true; (g ?? W.scene).add(m); return m; };

// ---------------------------------------------------------------- the departure board (canvas texture, redrawn only on change)
function boardFace(W, o = {}) {
  const cv = document.createElement("canvas"); cv.width = 1024; cv.height = 384;
  const g = cv.getContext("2d"), tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  let last = null;
  const draw = (s) => {
    const key = JSON.stringify(s); if (key === last) return; last = key;
    g.fillStyle = "#14110E"; g.fillRect(0, 0, 1024, 384);
    // flap cells
    g.strokeStyle = "rgba(255,255,255,0.06)"; g.lineWidth = 2;
    for (let x = 0; x < 1024; x += 48) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 384); g.stroke(); }
    g.beginPath(); g.moveTo(0, 96); g.lineTo(1024, 96); g.stroke();
    g.fillStyle = "#F2B84B"; g.font = "700 54px monospace"; g.textBaseline = "middle";
    g.fillText(s.top ?? "", 30, 50);
    g.fillStyle = s.bigColor ?? "#F2B84B"; g.font = `700 ${s.bigSize ?? 170}px monospace`; g.textAlign = "center";
    g.fillText(s.big ?? "", 512, 236); g.textAlign = "left";
    tex.needsUpdate = true;
  };
  draw({ top: "", big: "" });
  return { tex, draw };
}

/** The station. api.set(t, {board: {top, big, bigColor}, lantern 0..1, glow (stall), book: {open 0..1, flips}, fade}) */
export function station(W, o = {}) {
  const C = COL(W), P = W.P, g = new THREE.Group(); W.scene.add(g);
  const bd = backdrop(W, { cx: o.cx ?? 0, z: -9.5, seed: 23 });
  // platform slab with a yellow safety edge at the track side, and paving lines
  const pcv = document.createElement("canvas"); pcv.width = pcv.height = 256; const pg = pcv.getContext("2d");
  pg.fillStyle = "#ffffff"; pg.fillRect(0, 0, 256, 256); pg.strokeStyle = "rgba(0,0,0,0.13)"; pg.lineWidth = 3;
  for (let i = 0; i <= 4; i++) { pg.beginPath(); pg.moveTo(i * 64, 0); pg.lineTo(i * 64, 256); pg.stroke(); pg.beginPath(); pg.moveTo(0, i * 64); pg.lineTo(256, i * 64); pg.stroke(); }
  const ptex = new THREE.CanvasTexture(pcv); ptex.wrapS = ptex.wrapT = THREE.RepeatWrapping; ptex.repeat.set(30, 5); ptex.colorSpace = THREE.SRGBColorSpace; ptex.anisotropy = 8;
  const pm = std(C.stone, { r: 0.92 }); pm.map = ptex;
  box(W, g, pm, 70, -PY, 11, 5, PY / 2, 3.3, { shadow: false });
  box(W, g, std(C.edge, { r: 0.6 }), 70, 0.02, 0.35, 5, 0.012, -2.0, { shadow: false });
  // tracks behind the platform
  const railM = std(C.rail, { r: 0.35, m: 0.6 });
  [-3.2, -4.6].forEach((z) => box(W, g, railM, 90, 0.12, 0.1, 5, PY + 0.16, z, { shadow: false }));
  const sl = new THREE.InstancedMesh(new THREE.BoxGeometry(0.28, 0.08, 2.2), std(C.sleeper, { r: 0.95 }), 120); sl.receiveShadow = true; W.scene.add(sl);
  { const M = new THREE.Matrix4(); for (let i = 0; i < 120; i++) { M.makeTranslation(-40 + i * 0.75, PY + 0.05, -3.9); sl.setMatrixAt(i, M); } sl.instanceMatrix.needsUpdate = true; }
  // canopy: posts at the back, a pitched iron roof
  const postM = std(C.post, { r: 0.5, m: 0.4 });
  for (let x = -18; x <= 30; x += 6) box(W, g, postM, 0.16, 5.0, 0.16, x, 2.5, -1.6);
  const roof = box(W, g, C.roof, 56, 0.12, 5.2, 6, 5.25, 0.6, { shadow: false }); roof.rotation.x = 0.1;
  box(W, g, postM, 56, 0.1, 0.12, 6, 4.95, -1.6, { shadow: false });
  // lanterns hanging from the canopy's front
  const lanM = std(P.amber, { r: 0.4, e: "#FFB347", ei: 0.3 });
  const lanterns = [];
  for (let x = -16; x <= 28; x += 4) {
    const cord = box(W, g, "#2B231D", 0.02, 0.55, 0.02, x, 4.75, 2.6, { shadow: false });
    const l = new THREE.Mesh(new THREE.SphereGeometry(0.14, 16, 10), lanM); l.position.set(x, 4.4, 2.6); g.add(l); lanterns.push(l);
  }
  const lampLights = [-6, 6].map((x) => { const l = new THREE.PointLight(new THREE.Color("#FFB86B"), 0, 9, 1.4); l.position.set(x, 4.1, 2.6); W.scene.add(l); return l; });
  // the departure board on two posts
  const face = boardFace(W);
  const BW = 7.2, BH = 2.7, BY = 3.15, BZ = -1.45;
  box(W, g, C.frame, BW + 0.3, BH + 0.3, 0.22, 0, BY, BZ - 0.08);
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(BW, BH), new THREE.MeshStandardMaterial({ map: face.tex, emissiveMap: face.tex, emissive: new THREE.Color("#ffffff"), emissiveIntensity: 0.55, roughness: 0.6 }));
  scr.position.set(0, BY, BZ + 0.04); g.add(scr);
  // a bench
  const benchM = std(C.bench, { r: 0.8 });
  box(W, g, benchM, 2.6, 0.08, 0.6, -4.2, 0.55, 0.1); box(W, g, benchM, 2.6, 0.5, 0.08, -4.2, 0.85, -0.18);
  [-5.3, -3.1].forEach((x) => box(W, g, postM, 0.08, 0.55, 0.5, x, 0.27, 0.1));
  // the bookstall, to the left
  const sg = new THREE.Group(); sg.position.set(-11, 0, -0.2); g.add(sg);
  box(W, sg, C.stall, 3.2, 2.4, 1.8, 0, 1.2, 0);
  box(W, sg, C.stallTop, 3.0, 0.9, 0.04, 0, 1.95, 0.92, { shadow: false });
  const awn = box(W, sg, P.coral, 3.6, 0.08, 1.2, 0, 2.55, 1.2); awn.rotation.x = 0.25;
  box(W, sg, C.stallTop, 3.0, 0.08, 0.6, 0, 0.95, 1.15);
  const br = rng(31), bookCols = ["#2F6B5F", "#8C3B2E", "#3A4E8C", "#C9952E", "#5A3E2A", "#6E4F7A"];
  for (let i = 0; i < 16; i++) box(W, sg, bookCols[i % 6], 0.12, 0.34 + br() * 0.12, 0.26, -1.35 + i * 0.18, 1.18, 1.08, { shadow: false });
  return {
    C, face, BW, BH, BY, BZ, bd,
    set(t, s = {}) {
      bd.set(t, { glow: s.lantern ?? 0, cloudFade: s.clouds ?? 0.85, dark: s.cloudDark ?? 0 });
      if (s.board) face.draw(s.board);
      const lk = s.lantern ?? (dark(W) ? 1 : 0.1);
      lanM.emissiveIntensity = 0.25 + 1.7 * lk;
      lampLights.forEach((l) => (l.intensity = 6 * lk));
    },
  };
}

/** The recap's train: a locomotive and two carriages on the far track with a glowing headlamp. tr.set({x, lamp}) */
export function train(W) {
  const g = new THREE.Group(); W.scene.add(g);
  const body = dark(W) ? "#2F4E7A" : "#3D5F8F", trim = "#E9DFC9";
  box(W, g, body, 3.2, 1.9, 1.7, 0, PY + 1.25, 0); box(W, g, "#2B231D", 0.9, 0.5, 0.5, -1.0, PY + 2.4, 0);
  for (let c = 1; c <= 2; c++) { box(W, g, c === 1 ? "#8C3B2E" : "#3A6B4F", 4.4, 2.0, 1.8, 3.9 * c + 0.1, PY + 1.3, 0); for (let w = 0; w < 4; w++) box(W, g, std("#3a2a10", { e: "#FFB347", ei: 0.6 }), 0.6, 0.5, 0.02, 3.9 * c - 1.4 + w * 0.95, PY + 1.6, 0.91, { shadow: false }); }
  box(W, g, trim, 3.2, 0.12, 1.72, 0, PY + 1.85, 0, { shadow: false });
  const lampM = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 1.9, 1.3), toneMapped: false });
  const lamp = new THREE.Mesh(new THREE.CircleGeometry(0.22, 24), lampM); lamp.rotation.y = -Math.PI / 2; lamp.position.set(-1.62, PY + 1.3, 0); g.add(lamp);
  const beamL = new THREE.SpotLight(new THREE.Color("#FFE2A8"), 0, 30, 0.5, 0.6, 1.2); beamL.position.set(-1.7, PY + 1.3, 0); g.add(beamL); g.add(beamL.target); beamL.target.position.set(-12, PY, 0);
  return { set(s) { g.position.set(s.x ?? 0, 0, s.z ?? -3.9); g.visible = (s.fade ?? 1) > 0.01; lamp.visible = (s.lamp ?? 1) > 0.01; beamL.intensity = 40 * (s.lamp ?? 1); } };
}

// ---------------------------------------------------------------- the site's array picture
/**
 * row(W, {S, cx, z, max}) → api.set(t, {vals, n, fade, refDist, lo, hi, mid, loOp, hiOp, midOp, win: [a, b] | null, winOp,
 *   state(i) → "live" | "gone" | "cmp" | "found" | "bad", idxOp, nameOp, lift(i)})
 */
export function row(W, o = {}) {
  const P = W.P, MAX = o.max ?? 9, S = o.S ?? 1.15, z = o.z ?? 2.4;
  let cx = o.cx ?? 0;
  const X = (i, n) => cx + (i - (n - 1) / 2) * S;
  const CREAM = dark(W) ? "#C2B49A" : "#E2D6BC", GONE = dark(W) ? "#2A2622" : "#8E8780";
  const tiles = [...Array(MAX)].map(() => tile(W, "", { w: S * 0.9, h: 0.9, d: 0.8, size: 72 }));
  const idx = [...Array(MAX)].map((_, i) => tag(W, String(i), { font: "mono", size: 44, weight: 600, color: P.ink3 }));
  const name = pill(W, o.name ?? "nums", { font: "mono", size: 46, color: P.ink2 });
  const mk = (col) => {
    const m = std(col, { r: 0.5, e: col, ei: 0.2, t: true });
    const tri = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.52, 3), m); tri.castShadow = true; W.scene.add(tri); return { m, tri };
  };
  const lo = mk(P.teal), hi = mk(P.indigo), mid = mk(P.coral);
  const loL = pill(W, "lo", { font: "mono", size: 44, color: P.teal }), hiL = pill(W, "hi", { font: "mono", size: 44, color: P.indigo }), midL = pill(W, "mid", { font: "mono", size: 44, color: P.coral });
  const fr = rangeFrame(W, { color: P.coral });
  const flat = (k, x, zz, op) => { k.tri.position.set(x, 0.06, zz); k.tri.rotation.set(-Math.PI / 2, 0, Math.PI); k.tri.scale.set(1, 1, 0.3); k.m.opacity = op; k.tri.visible = op > 0.01; };
  return {
    X, S, setCx(v) { cx = v; },
    set(t, s = {}) {
      const n = s.n ?? s.vals.length, fade = s.fade ?? 1, rd = s.refDist ?? 10;
      tiles.forEach((tl, i) => {
        if (i >= n) { tl.set({ fade: 0, labelOp: 0 }); idx[i].style.opacity = 0; return; }
        const st = s.state ? s.state(i) : "live";
        const tint = s.tintOf?.(i) ?? ({ live: CREAM, gone: GONE, cmp: P.coral, found: P.found, bad: P.error }[st] ?? CREAM);
        const col = st === "gone" ? (dark(W) ? "#6B6560" : "#57514C") : st === "cmp" ? P.coralInk : st === "found" ? P.foundInk : st === "bad" ? P.error : (s.tintOf || !dark(W) ? P.ink : "#1C1917");
        const lift = (s.lift ? s.lift(i) : 0) + (st === "gone" ? -0.22 : 0);
        const xi = s.xs ? s.xs[i] : X(i, n), zi = z + (s.dz ? s.dz(i) : 0);
        tl.set({ x: xi, z: zi, y: lift, fade: fade * (st === "gone" ? 0.85 : 1), text: String(s.vals[i]), tint, tintK: st === "live" ? 1 : st === "gone" ? 1 : 0.55, color: col, refDist: rd, edge: st === "cmp" ? P.coral : undefined, ...(s.labelOp ? { labelOp: s.labelOp(i) } : {}) });
        pin(W, idx[i], [X(i, n), 0.02, z + 0.95], fade * (s.idxOp ?? 1), { refDist: rd });
        if (s.text === false) tl.el.style.opacity = 0;
        idx[i].style.color = s.mid === i && (s.midOp ?? 0) > 0.5 ? P.coralInk : P.ink3;
      });
      pin(W, name, [X(0, n) - S * 0.75, 0.55, z], fade * (s.nameOp ?? 0), { refDist: rd, ax: -100 });
      // lo / hi arrows in front of the row (side by side when they share a cell)
      const same = s.lo === s.hi, zA = z + (s.dzA ?? 2.05);
      const lx = s.loX ?? (s.lo !== undefined ? X(s.lo, n) : 0), hx = s.hiX ?? (s.hi !== undefined ? X(s.hi, n) : 0);
      const lop = fade * (s.loOp ?? 0) * (s.lo === undefined ? 0 : 1), hop = fade * (s.hiOp ?? 0) * (s.hi === undefined ? 0 : 1);
      flat(lo, lx - (same ? 0.3 : 0), zA, lop); flat(hi, hx + (same ? 0.3 : 0), zA, hop);
      pin(W, loL, [lx - (same ? 0.45 : 0), 0.02, zA + 0.6], lop, { refDist: rd, ax: same ? -100 : -50 });
      pin(W, hiL, [hx + (same ? 0.45 : 0), 0.02, zA + 0.6], hop, { refDist: rd, ax: same ? 0 : -50 });
      // mid: a coral marker hovering above the tile
      const mop = fade * (s.midOp ?? 0) * (s.mid === undefined || s.mid === null ? 0 : 1);
      const mx = s.midX ?? (s.mid != null ? X(s.mid, n) : 0), bob = 0.06 * Math.sin(t * 3);
      mid.tri.position.set(mx, 1.55 + bob + (s.lift && s.mid != null ? s.lift(s.mid) : 0), z); mid.tri.rotation.set(Math.PI, 0, 0); mid.tri.scale.set(1, 1, 1); mid.m.opacity = mop; mid.tri.visible = mop > 0.01;
      pin(W, midL, [mx, 2.15 + bob + (s.lift && s.mid != null ? s.lift(s.mid) : 0), z], mop, { refDist: rd });
      // the window around [lo, hi]
      const w = s.win, wop = fade * (s.winOp ?? 0);
      if (w && wop > 0.01) fr.set({ x0: (s.winX0 ?? X(w[0], n)) - S / 2 + 0.02, x1: (s.winX1 ?? X(w[1], n)) + S / 2 - 0.02, z, h: 1.25, d: 1.2, fade: wop, glass: 0.03 });
      else fr.set({ x0: 0, x1: 0.1, fade: 0 });
    },
  };
}

// ---------------------------------------------------------------- the signature deck: 1..100 in mid-air, folded away half by half
/**
 * deck(W, {game, y, z}) → api.set(t, {fold: [time of each fold], ask: [time each question is asked], appear, fade, spread})
 * game: code/examples.json "game" (q, yes, lo, hi, nlo, nhi). Each fold swings the dead half over the hinge toward the camera,
 * then it tumbles down to the platform and fades; the live cards then spread out larger.
 */
export function deck(W, o = {}) {
  const P = W.P, G = o.game, Y = o.y ?? 2.3, Z = o.z ?? 0.4, L = o.L ?? 15.5;
  const ranges = [[1, 100], ...G.map((g) => [g.nlo, g.nhi])];
  const geo = new THREE.BoxGeometry(1, 1, 0.04);
  const cream = dark(W) ? "#E9DFC9" : "#F1E8D4";
  const cards = [...Array(100)].map((_, i) => {
    const m = new THREE.MeshStandardMaterial({ color: new THREE.Color(cream), roughness: 0.75, transparent: true, emissive: new THREE.Color(P.coral), emissiveIntensity: 0 });
    const mesh = new THREE.Mesh(geo, m); mesh.castShadow = true; W.scene.add(mesh); return { mesh, m, v: i + 1 };
  });
  const POOL = 14, labels = [...Array(POOL)].map(() => tag(W, "", { font: "mono", size: 64, weight: 700, color: "#1C1917" }));
  const ends = [pill(W, "", { font: "mono", size: 48, color: P.teal }), pill(W, "", { font: "mono", size: 48, color: P.indigo })];
  const cw = (s) => Math.min(1.5, L / (ranges[s][1] - ranges[s][0] + 1));
  const xOf = (v, s) => (v - (ranges[s][0] + ranges[s][1]) / 2) * cw(s);
  const deadAt = (v) => { for (let k = 0; k < G.length; k++) if (v < G[k].nlo || v > G[k].nhi) return k; return -1; };
  const tmpC = new THREE.Color(), coral = new THREE.Color(P.coral), found = new THREE.Color(P.found), grey = new THREE.Color(dark(W) ? "#5A5550" : "#9A938B");
  return {
    ranges, cw, xOf,
    /** the stage (0..7) and the blend toward the next layout at time t */
    stage(t, s) { let k = 0; s.fold.forEach((tf, i) => { if (t >= tf) k = i + 1; }); return k; },
    set(t, s) {
      const appear = s.appear ?? 1, fade = s.fade ?? 1;
      // layout: after fold k finishes (tf + 1.3 s), spread from stage k to k+1 over 0.9 s
      let st = 0, blend = 0;
      s.fold.forEach((tf, i) => { const b = ramp(t, tf + 1.2, 0.9, E.inOut); if (b > 0) { st = i; blend = b; } });
      if (blend >= 1) { st += 1; blend = 0; }
      const nowW = lerp(cw(st), cw(Math.min(7, st + 1)), blend), h = lerp(0.95, 1.5, clamp((nowW - 0.15) / 1.0));
      let used = 0;
      const curAsk = s.ask.reduce((k, ta, i) => (t >= ta ? i : k), -1);
      cards.forEach((c, i) => {
        const v = c.v, dk = deadAt(v);
        const x0 = lerp(xOf(v, st), xOf(v, Math.min(7, st + 1)), blend);
        // entrance: cards rise from the board in a ripple
        const rise = ramp(t, (s.appearAt ?? 0) + (i % 100) * 0.012, 0.8, E.outBack) * appear;
        let x = x0, y = lerp(s.fromY ?? 3.2, Y, rise), z = lerp(s.fromZ ?? -1.4, Z, rise), ry = 0, rx = 0, op = fade * clamp(rise * 1.4);
        if (dk >= 0 && t >= s.fold[dk]) {
          // fold about the hinge (the edge between kept and dead) at the stage-dk layout
          const g = G[dk], hx = g.yes ? (xOf(g.nlo, dk) - cw(dk) / 2) : (xOf(g.nhi, dk) + cw(dk) / 2);
          const xd = xOf(v, dk), dx = xd - hx, th = Math.PI * ramp(t, s.fold[dk], 0.75, E.inOut);
          x = hx + dx * Math.cos(th); z = Z + Math.abs(dx) * Math.sin(th) * 0.6 + 0.05 * (th / Math.PI); ry = (dx > 0 ? -1 : 1) * th;
          const fall = ramp(t, s.fold[dk] + 0.75, 0.9, E.in);
          y = Y - 3.2 * fall; rx = 1.4 * fall; op = fade * (1 - ramp(t, s.fold[dk] + 1.0, 0.7));
        }
        c.mesh.visible = op > 0.01;
        if (!c.mesh.visible) return;
        c.mesh.position.set(x, y, z); c.mesh.rotation.set(rx, ry, 0);
        const ww = dk >= 0 && t >= s.fold[dk] ? cw(dk) : nowW;
        c.mesh.scale.set(Math.max(0.02, ww * 0.86), h, 1);
        // colour: the asked card glows coral; a dying half greys as it folds; the last card is found green
        const asked = curAsk >= 0 && G[curAsk].q === v && (curAsk >= G.length || t < s.fold[curAsk] + 1.2);
        const last = st >= 7 || (st === 6 && blend > 0.5);
        tmpC.set(cream); if (v % 2) tmpC.multiplyScalar(0.86);
        if (dk >= 0 && t >= s.fold[dk]) tmpC.lerp(grey, ramp(t, s.fold[dk], 0.4));
        else if (last && v === s.secret) tmpC.lerp(found, 0.85);
        else if (asked) tmpC.lerp(coral, ramp(t, s.ask[curAsk], 0.3));
        c.m.color.copy(tmpC); c.m.opacity = op;
        c.m.emissive.copy(last && v === s.secret ? found : coral); c.m.emissiveIntensity = (asked || (last && v === s.secret)) ? 0.35 : 0;
        // labels: only when the cards are wide enough to read, plus the asked card
        // a dying card keeps its number while it starts to fold, so a cut half never reads as blank cards
        const live = dk < 0 || t < s.fold[dk], lop = live ? 1 : 1 - ramp(t, s.fold[dk], 0.5);
        if (used < POOL && op > 0.3 && lop > 0.02 && (nowW >= 0.95 || (asked && rise >= 1))) {
          const el = labels[used++]; text(el, String(v));
          el.style.color = live && (asked || (last && v === s.secret)) ? "#FFFFFF" : "#1C1917";
          el.style.background = asked && nowW < 0.95 ? P.coral : "transparent"; el.style.padding = asked && nowW < 0.95 ? "2px 14px" : "0"; el.style.borderRadius = "12px";
          el.style.fontSize = (last && v === s.secret ? 96 : 64) + "px"; el.__size = last && v === s.secret ? 96 : 64;
          pin(W, el, asked && nowW < 0.95 ? [x, y + h / 2 + 0.45, z + 0.06] : [x, y, z + 0.06], op * lop, { refDist: s.refDist ?? 12 });
        }
      });
      for (; used < POOL; used++) labels[used].style.opacity = 0;
      // the ends of the live range as teal / indigo pills, while the cards are too thin to label
      const r = ranges[blend > 0.5 ? Math.min(7, st + 1) : st], showEnds = nowW < 0.95 && appear > 0.9;
      text(ends[0], String(r[0])); text(ends[1], String(r[1]));
      const ex0 = xOf(r[0], st) * (1 - blend) + xOf(r[0], Math.min(7, st + 1)) * blend, ex1 = xOf(r[1], st) * (1 - blend) + xOf(r[1], Math.min(7, st + 1)) * blend;
      pin(W, ends[0], [ex0 - nowW / 2, Y - h / 2 - 0.35, Z], showEnds ? fade * ramp(t, (s.appearAt ?? 0) + 1.5, 0.4) : 0, { refDist: s.refDist ?? 12, ax: -10 });
      pin(W, ends[1], [ex1 + nowW / 2, Y - h / 2 - 0.35, Z], showEnds ? fade * ramp(t, (s.appearAt ?? 0) + 1.5, 0.4) : 0, { refDist: s.refDist ?? 12, ax: -90 });
      return { st, blend, nowW };
    },
  };
}

// ---------------------------------------------------------------- HUD helpers (docked cards)
/** A docked HUD card with consistent style. html set each frame via text(). */
export function card2(W, o = {}) {
  const P = W.P;
  const el = tag(W, "", { size: o.size ?? 48, weight: o.weight ?? 600, color: P.ink });
  return {
    el,
    set(html, x, y, op, opt = {}) {
      text(el, `<div style="background:${P.raised};border:2px solid ${opt.edge ?? P.rule};border-radius:18px;padding:${opt.pad ?? "16px 34px"};box-shadow:0 18px 50px rgba(0,0,0,.2);text-align:center;${opt.style ?? ""}">${html}</div>`);
      hud(el, x, y, op, { ax: opt.ax ?? -50, ay: opt.ay ?? -50, scale: opt.scale ?? 1 });
    },
  };
}
export const mono = (s, c, px = 72, w = 700) => `<span style="font-family:'JetBrains Mono',monospace;font-size:${px}px;font-weight:${w};color:${c}">${s}</span>`;
export const cap = (s, c, px = 30) => `<div style="font-size:${px}px;font-weight:650;letter-spacing:0.08em;text-transform:uppercase;color:${c}">${s}</div>`;
/** The variables panel (right column): lo, hi, mid in their role colours, and the candidates gauge. */
export function varsHtml(P, v, gauge, gaugeLabel = "candidates left") {
  const cell = (k, val, col) => `<div style="display:flex;justify-content:space-between;gap:28px;align-items:baseline">${mono(k, col, 44, 650)}${mono(val ?? "", P.ink, 64)}</div>`;
  return `${cell("lo", v.lo, P.teal)}${cell("hi", v.hi, P.indigo)}${v.mid != null ? cell("mid", v.mid, P.coral) : ""}` +
    (gauge != null ? `<div style="margin-top:10px;border-top:2px solid ${P.rule};padding-top:8px">${cap(gaugeLabel, P.ink3, 28)}${mono(String(gauge), P.ink, 72)}</div>` : "");
}
/** Hold-ring for predict pauses. */
export const ring = (P, k) => `<svg width="56" height="56" viewBox="0 0 56 56" style="vertical-align:middle;margin-right:14px"><circle cx="28" cy="28" r="22" stroke="${P.rule}" stroke-width="6" fill="none"/><circle cx="28" cy="28" r="22" stroke="${P.coral}" stroke-width="6" fill="none" stroke-dasharray="138.2" stroke-dashoffset="${(138.2 * (1 - clamp(k))).toFixed(1)}" transform="rotate(-90 28 28)"/></svg>`;
/** The scene's mood by theme: golden afternoon (k = 0) to dusk (k = 1); dark theme is night with lanterns. */
export function moodOf(W, k, o = {}) {
  const d = dark(W);
  W.mood({ sun: d ? 0.35 * k : lerp(0.35, 1, k), aperture: o.aperture ?? 0.0012, bloom: o.bloom ?? 0.4 });
  return d ? 1 : lerp(0.15, 0.85, k); // lantern level
}
