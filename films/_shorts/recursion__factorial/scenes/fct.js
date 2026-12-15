// fct.js: the Factorial short's set-up, rig and HUD, in the Recursion film's fair world (fair.js, unchanged).
// Left: the site's call tree (call boxes fact(4) .. fact(1); active coral, returned found-green with its value). Right:
// the call stack as sticky notes on a wooden crate, newest on top. The rig draws the trace (data.js) at a FRACTIONAL
// frame position: rig.set(t, fpos) blends frame floor(fpos) into the next, so every call, every note pushed or torn off
// and every return on screen is a real tracer step. The answer chip (found-green) drops from a torn-off note onto the
// note below it: the signature of s04.
import { THREE, E, ramp, win, lerp, clamp, pill, pin, tag, hud, text } from "./lib.js";
import { setup as fairSetup, stall, callNode, rod, note, doll, paintOf, CH } from "./fair.js";
import { member, counter, ruleCard, predictCard, line1, mono } from "./cards.js";
import D from "./data.js";

export const N = D.n, TX = -2.55, TZ = 1.2, SX = 2.25, SZ = 1.2, CRATE = 0.4, NH = 0.38, NG = 0.42;
export const NY = (i) => 2.35 - i * 0.66;                 // call-tree row i (fact(N - i)), box centre
export const SY = (i) => CRATE + i * NG;                  // stack slot i from the bottom (fact(N) at 0), note bottom
export const name = (i) => `fact(${N - i})`;

export function setup(ctx, o = {}) {
  const S = fairSetup(ctx, { backZ: -12, ...o });
  const cue = ctx.info.cues;
  return { ...S, c: (k, d = 1e9) => cue[k] ?? d };
}
/** fpos at time t from steps [[t0, frame], ...]: starts at the first frame, each later key ramps on to its frame. */
export function fposAt(t, keys, d = 0.6) {
  let f = keys[0][1];
  for (let i = 1; i < keys.length; i++) f += (keys[i][1] - keys[i - 1][1]) * ramp(t, keys[i][0], d, E.inOut);
  return f;
}
const std = (c) => new THREE.MeshStandardMaterial({ color: new THREE.Color(c), roughness: 0.8, transparent: true });
/** the fair: the toy stall behind, with a few painted dolls on its counter; mood */
export function world(W, mood, back) {
  const st = stall(W);
  const SZ0 = -3.4;
  const dolls = [[-2.6, 0, 0.34], [-1.9, 1, 0.28], [-1.4, 2, 0.22], [1.6, 3, 0.3], [2.3, 1, 0.26]].map(([x, k, s]) => ({ d: doll(W, paintOf(W, k)), x, s }));
  return (t, s = {}) => {
    mood({ sun: s.sun ?? 0.3, dusk: s.dusk ?? 0, aperture: 0.0008, bloom: 0.4 });
    back.set(t, { glow: s.glow ?? 0 });
    st.set(t, { z: SZ0, lamps: s.lamps ?? 0.2 });
    dolls.forEach((o, i) => o.d.set({ x: o.x, y: CH, z: SZ0 - 0.1 + (i % 2) * 0.12, s: o.s, ry: 0.3 - i * 0.2 }));
  };
}

/** The rig. r.set(t, fpos, {fade, treeOp, stackOp, cast, taraHop, arjunHop, nameOp, chipBig, green}) */
export function rig(W) {
  const P = W.P, F = D.frames, LAST = F.length - 1;
  // the crate the notes pile on
  const wood = std("#9C7656"), woodTop = std("#C29A72");
  const crate = new THREE.Group(); W.scene.add(crate);
  const cb = new THREE.Mesh(new THREE.BoxGeometry(2.2, CRATE - 0.04, 1.1), wood); cb.position.y = (CRATE - 0.04) / 2; cb.castShadow = cb.receiveShadow = true; crate.add(cb);
  const ct = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.04, 1.2), woodTop); ct.position.y = CRATE - 0.02; ct.receiveShadow = true; crate.add(ct);
  for (const dx of [-0.55, 0, 0.55]) { const s = new THREE.Mesh(new THREE.BoxGeometry(0.03, CRATE - 0.1, 0.02), std("#86624A")); s.position.set(dx, CRATE / 2 - 0.02, 0.56); crate.add(s); }
  crate.position.set(SX, 0, SZ);
  const nodes = [...Array(N)].map((_, i) => callNode(W, name(i), { w: 2.0, h: 0.56, size: 52, resSize: 52 }));
  const rods = [...Array(N - 1)].map(() => rod(W, P.ink3, 0.05));
  const notes = [...Array(N)].map((_, i) => note(W, name(i), { w: 1.8, h: NH, d: 0.85, size: 46 }));
  const chip = pill(W, "", { font: "mono", size: 56, weight: 700, color: "#fff", style: `background:${P.found};border:3px solid ${P.found}` });
  const lblT = pill(W, "call tree", { size: 44, weight: 650, color: P.ink2 });
  const lblS = pill(W, "call stack", { size: 44, weight: 700, color: P.coralInk, style: `border:3px solid ${P.coral}` });
  const tara = member(W, "Tara", null), arjun = member(W, "Arjun", null);
  const inStack = (f, i) => F[f].stack.includes(name(i));
  const callOf = (f, i) => F[f].calls.find((c) => c.label === name(i));
  return {
    set(t, fpos, s = {}) {
      const fade = s.fade ?? 1, fp = clamp(fpos, 0, LAST), k = Math.min(Math.floor(fp + 1e-6), LAST), u = k === LAST ? 0 : clamp(fp - k);
      const uu = E.inOut(u), a = k, b = Math.min(k + 1, LAST), S = u < 0.5 ? a : b;
      const treeOp = fade * (s.treeOp ?? 1), stackOp = fade * (s.stackOp ?? 1);
      // the call tree: a box appears when its call is made; active coral, returned found-green with its value
      for (let i = 0; i < N; i++) {
        const ca = callOf(a, i), cb2 = callOf(b, i), cs = callOf(S, i);
        const show = ca ? 1 : cb2 ? uu : 0;
        const green = s.green !== undefined && s.green >= i;
        nodes[i].set({ x: TX, y: NY(i) - 0.28, z: TZ, fade: treeOp * clamp(show * 1.4), scale: lerp(0.6, 1, E.outBack(clamp(show))),
          status: green ? "returned" : cs ? cs.status : "pending", value: green ? callOf(LAST, i).result : cs && cs.result ? cs.result : "", refDist: 8 });
        if (i > 0) rods[i - 1].set([TX, NY(i - 1) - 0.28, TZ], [TX, NY(i) + 0.28, TZ], clamp(show), treeOp * (show > 0 ? 1 : 0),
          cs && cs.status === "returned" || green ? P.found : P.ink3);
      }
      pin(W, lblT, [TX, 0.02, TZ + 0.75], treeOp * (s.lblOp ?? 1), { refDist: 8 });
      // the call stack: a note per open call, newest on top; a returned call's note tears off up and to the right
      crate.visible = stackOp > 0.01; [wood, woodTop].forEach((m) => (m.opacity = stackOp));
      let top = -1;
      for (let i = 0; i < N; i++) if (inStack(S, i)) top = i;
      for (let i = 0; i < N; i++) {
        const ia = inStack(a, i), ib = inStack(b, i);
        const inK = (ia ? 1 : ib ? E.outBack(clamp(u * 1.3)) : 0) * E.outBack(clamp(s.noteK ?? 1));
        const off = ia && !ib ? uu : 0;
        const gone = !ia && !ib;
        const isTop = i === top && !gone;
        notes[i].set({ x: SX + off * 1.6, y: SY(i) + (1 - inK) * 0.9 + off * 0.9, z: SZ, rz: -off * 0.6, fade: stackOp * (gone ? 0 : clamp(inK * 1.5) * (1 - clamp((off - 0.55) / 0.45))),
          strip: isTop ? P.coral : P.ink3, edge: isTop ? P.coral : undefined, tint: s.lastGreen && i === 0 ? P.found : undefined, tintK: s.lastGreen && i === 0 ? s.lastGreen * 0.6 : 0, refDist: 8 });
      }
      pin(W, lblS, [SX, 0.02, SZ + 0.85], stackOp * (s.lblOp ?? 1) * (s.lblSOp ?? 1), { refDist: 8 });
      // the answer chip: the value a call returned, dropping from its torn-off note onto the note below
      const ret = (f) => { const at = F[f].at; return at === "base" || at === "combine" ? F[f].vars.result : null; };
      const leaving = (f0, f1) => { for (let i = N - 1; i >= 0; i--) if (inStack(f0, i) && !inStack(f1, i)) return i; return -1; };
      let chipOp = 0, cx = SX - 1.0, cy = 0, val = null;
      if (k < LAST && leaving(a, b) >= 0) { // a note is tearing off now: the chip falls from it to the note below
        const i = leaving(a, b); val = ret(b);
        const y0 = SY(i) + NH / 2, y1 = i > 0 ? SY(i - 1) + NH / 2 : CRATE + 0.1;
        cy = lerp(y0, y1, E.inOut(clamp((u - 0.25) / 0.75))); chipOp = clamp(u * 4);
      } else if (ret(k) !== null) { // resting on the note it was handed to (or on the empty crate)
        const i = leaving(k - 1, k); val = ret(k);
        cy = i > 0 ? SY(i - 1) + NH / 2 : CRATE + 0.1; chipOp = 1;
      }
      if (val !== null) text(chip, String(val));
      const big = s.chipBig ?? 0;
      pin(W, chip, [cx + big * 0.55, cy + big * 0.6, SZ + 0.5], stackOp * chipOp * (s.chipOp ?? 1), { refDist: 8, scale: 1 + big * 0.7, ax: lerp(-100, -50, big) });
      const cast = fade * (s.cast ?? 1);
      tara.set({ x: -3.5, z: 0.3, pz: 0.6, face: 1, scale: 1.4, fade: cast * (s.taraOp ?? 1), hop: s.taraHop ?? 0, nameOp: s.nameOp ?? 1 });
      arjun.set({ x: 3.5, z: 0.3, pz: 0.6, face: -1, scale: 1.45, fade: cast * (s.arjunOp ?? 1), hop: s.arjunHop ?? 0, nameOp: s.nameOp ?? 1 });
    },
  };
}

/** The HUD: the rule card (the Stage's anchor for the frame on screen), the 'stack depth' counter (the trace's gauge),
 *  the predict card in the rule card's place, and one line at the bottom. */
export function hudRun(W) {
  const P = W.P;
  const rule = tag(W, "", { size: 40 }), cnt = tag(W, "", { size: 40 }), pred = tag(W, "", { size: 40 }), low = tag(W, "", { size: 40 });
  return (t, f, o = {}) => {
    const done = f.at === "base" || f.at === "combine";
    text(rule, ruleCard(P, D.anchors[f.at], { size: 50, code: 46, color: done ? P.found : P.coral, ink: done ? P.foundInk : P.coralInk }));
    hud(rule, 960, 118, o.ruleOp ?? 1, { ax: -50 });
    const deep = f.depth === D.maxDepth;
    text(cnt, counter(P, "stack depth", String(f.depth), { size: 88, color: f.depth === 0 ? P.foundInk : deep ? P.coralInk : P.ink, edge: f.depth === 0 ? P.found : deep ? P.coral : P.rule }));
    hud(cnt, 1850, 118, o.cntOp ?? 1, { ax: -100 });
    if (o.predict) {
      const q = D.predicts.find((p) => p.frame === o.predict.frame);
      const why = q.why.replace("n × smaller = ", "").replace(/\.$/, "");
      text(pred, predictCard(P, q.prompt, mono(why, P.foundInk), o.predict.answered, 980));
      hud(pred, 1050, 118, o.predict.op, { ax: -50 });
    } else hud(pred, 960, 118, 0);
    if (o.low) { text(low, line1(P, o.low.html, { size: 52, edge: o.low.edge ?? P.rule, bw: 3 })); hud(low, 960, 1010, o.low.op, { ax: -50, ay: -100 }); }
    else hud(low, 960, 1010, 0);
  };
}
export { E, ramp, win, clamp, lerp, mono };
