// s06 "Brackets on the pile" (code/examples.json wrong/right; the Stage's parentheses track rule):
//  ([)]  ( and [ are pushed; ) arrives while [ is on top: mismatch, the whole pile shudders red, answer false.
//        (the SIGNATURE). Tara: two openers, two closers, why wrong? Counting forgets the order.
//  ([])  swap the last two: ] clicks onto [ and the pair lifts away, ) onto (, the pile is empty: valid.
import { E, ramp, win, lerp, clamp, camRig, studio, eyebrow, tag, hud, pin, text, pill, tara, THREE } from "./lib.js";
import { cinematic, backdrop } from "./cine.js";
import { canteen, noLantern } from "./world.js";
import { stackPic, shudder } from "./stackpic.js";
import D from "./data.js";

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }));
  const P = W.P, cue = info.cues, DUR = info.dur, c = (k, d) => cue[k] ?? d;
  const brow = eyebrow(W, info.index, info.title, "Stacks");
  const bd = backdrop(W, { z: -9 });
  const cant = canteen(W);
  const SX = 0.9, SZ = 4.4;
  const sp = stackPic(W, { cap: 4, x: SX, z: SZ, w: 2.0, h: 0.64, gap: 0.08 });
  const WRONG = D.wrong.s, RIGHT = D.right.s;          // "([)]" and "([])"
  const mk = (ch) => sp.slab(ch, { size: 84 });
  const o1 = mk(WRONG[0]), o2 = mk(WRONG[1]), cw = mk(WRONG[2]), r1 = mk(RIGHT[2]), r2 = mk(RIGHT[3]);
  const ta = noLantern(tara(W));
  const strip = tag(W, "", { size: 40 });
  const rule = tag(W, "", { size: 40 });
  const answer = tag(W, "", { size: 40 });
  const counts = pill(W, "", { size: 48, color: P.ink });
  const ringMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(P.error), transparent: true, depthWrite: false, side: THREE.DoubleSide });
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.92, 1.0, 64), ringMat); ring.rotation.x = -Math.PI / 2; W.scene.add(ring);
  const glowMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(P.found), transparent: true, depthWrite: false, side: THREE.DoubleSide });
  const glow = new THREE.Mesh(new THREE.RingGeometry(0.0, 1.0, 64), glowMat); glow.rotation.x = -Math.PI / 2; W.scene.add(glow);

  // event times (from the narration)
  const T = {
    read: c("read", 8), op: c("opener", 10), cl: c("closer", 14),
    w1: c("w1", 22), w2: c("w2", 24), w3: c("w3", 26), w4: c("w4", 27.5), hit: c("hit", 29), no: c("false", 30),
    tara: c("tara", 32), order: c("order", 36), swap: c("swap", 41), m1: c("m1", 43), m1b: c("m1b", 44.5), m2: c("m2", 46), m2b: c("m2b", 47), ok: c("ok", 49),
  };
  const cam = camRig([
    { t: 0, pos: [0.2, 3.5, 16.8], look: [0.2, 1.4, 0.0] },
    { t: 0.3, pos: [0.6, 3.2, 14.6], look: [0.5, 1.6, SZ], d: Math.max(2, T.read - 0.5) },
    { t: T.w1 - 0.4, pos: [1.0, 3.0, 12.6], look: [SX, 1.55, SZ], d: 2.2 },
    { t: T.hit - 0.15, pos: [1.0, 2.9, 12.0], look: [SX, 1.5, SZ], d: 0.5, e: E.out },
    { t: T.tara - 0.6, pos: [-0.3, 3.0, 13.4], look: [-0.2, 1.5, SZ], d: 1.8 },
    { t: T.swap - 0.4, pos: [1.0, 3.0, 12.6], look: [SX, 1.55, SZ], d: 2 },
    { t: T.ok - 0.3, pos: [0.9, 3.3, 13.2], look: [SX, 1.4, SZ], d: 2 },
  ]);

  function frame_(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    // a hard jolt on the hit
    if (t > T.hit && t < T.hit + 0.5) { W.camera.position.x += shudder(t, T.hit, 0.05, 0.5); W.camera.updateMatrixWorld(); }
    brow(t, DUR);
    const red = win(t, T.hit, T.swap - 0.3, 0.15);
    W.mood({ sun: 0.55, aperture: 0.0022, bloom: 0.42 });
    bd.set(t, { dark: 0.05, glow: 0.1 });
    cant.set(t, { glow: 0.35, laptop: 0 });

    const sh = shudder(t, T.hit, 0.11, 1.1);
    const y = (i) => sp.slotY(i);
    const hover = (i) => y(i) + 1.35;
    // openers: pushed in the wrong run; they stay for the right run (the first two characters are the same)
    const p1 = ramp(t, T.w1, 0.5, E.outBack), p2 = ramp(t, T.w2, 0.5, E.outBack);
    const lift1 = ramp(t, T.m1b, 1.2, E.in), lift2 = ramp(t, T.m2b, 1.2, E.in);
    const tintOf = (base, isTop, matched) => matched > 0 ? [P.found, 0.5 * matched, P.found] : red > 0 ? [P.error, 0.5 * red, P.error] : isTop ? [P.coral, 0, P.coral] : [P.raised, 0, P.edge];
    const topIs = (k) => (k === 2 ? t >= T.w2 && t < T.m1b + 0.3 : k === 1 ? (t >= T.w1 && t < T.w2) || (t >= T.m1b + 0.3 && t < T.m2b + 0.3) : false);
    const g1 = ramp(t, T.m2b - 0.6, 0.3), g2 = ramp(t, T.m1b - 0.6, 0.3);
    let [tc, tk, te] = tintOf(0, topIs(1), g1);
    o1.set({ x: SX + sh, y: lerp(hover(0), y(0), p1) + lift2 * 4, z: SZ, fade: (t >= T.w1 - 0.3 ? 1 : 0) * (1 - lift2), tint: tc, tintK: tk, edge: te, color: red > 0.5 ? "#FFFFFF" : topIs(1) && g1 === 0 ? P.coralInk : P.ink, refDist: 9 });
    [tc, tk, te] = tintOf(0, topIs(2), g2);
    const pulse = 1 + 0.06 * Math.sin(Math.PI * clamp((t - T.w4) / 0.5));
    o2.set({ x: SX + sh * 1.3, y: lerp(hover(1), y(1), p2) + lift1 * 4, z: SZ, scale: t > T.w4 && t < T.w4 + 0.5 ? pulse : 1, fade: (t >= T.w2 - 0.3 ? 1 : 0) * (1 - lift1), tint: tc, tintK: tk, edge: te, color: red > 0.5 ? "#FFFFFF" : topIs(2) && g2 === 0 ? P.coralInk : P.ink, refDist: 9 });
    // the wrong closer: hovers, drops, hits; falls away when the string is swapped
    const dropW = ramp(t, T.hit - 0.25, 0.25, E.in), away = ramp(t, T.swap - 0.2, 0.8, E.in);
    cw.set({ x: SX + sh * 1.6 + away * 3.2, y: lerp(hover(2), y(2), dropW) - away * 1.2, z: SZ, rz: -away * 0.9, fade: win(t, T.w3, T.swap + 0.5, 0.3),
      tint: P.error, tintK: 0.5 * red, color: red > 0.5 ? "#FFFFFF" : P.ink, edge: red > 0 ? P.error : P.edge, refDist: 9 });
    // the right closers: hover, click onto their partner, lift away together
    const d1 = ramp(t, T.m1b - 0.7, 0.3, E.in), d2 = ramp(t, T.m2b - 0.7, 0.3, E.in);
    r1.set({ x: SX, y: lerp(hover(2), y(2), d1) + lift1 * 4, z: SZ, fade: win(t, T.m1, 1e9, 0.3) * (1 - lift1), tint: P.found, tintK: 0.55 * g2, edge: g2 > 0 ? P.found : P.edge, refDist: 9, scale: 1 + 0.08 * Math.sin(Math.PI * clamp((t - T.m1b + 0.4) / 0.3)) });
    r2.set({ x: SX, y: lerp(hover(1), y(1), d2) + lift2 * 4, z: SZ, fade: win(t, T.m2, 1e9, 0.3) * (1 - lift2), tint: P.found, tintK: 0.55 * g1, edge: g1 > 0 ? P.found : P.edge, refDist: 9, scale: 1 + 0.08 * Math.sin(Math.PI * clamp((t - T.m2b + 0.4) / 0.3)) });

    const nItems = t < T.w1 ? 0 : t < T.w2 ? 1 : t < T.m1b + 0.3 ? 2 : t < T.m2b + 0.3 ? 1 : 0;
    const okK = ramp(t, T.ok, 0.6);
    sp.set({ dx: sh * 0.8, fade: ramp(t, 0.2, 0.8), n: nItems, top: nItems - 1 + (t > T.hit && t < T.swap ? 0 : 0), topOp: nItems > 0 && red < 0.5 ? 1 : 0, idxOp: 0.7, refDist: 9,
      wallColor: red > 0.5 ? P.error : okK > 0.5 ? P.found : undefined });
    // the error ring pulses out from the pile; the green glow when the pile is empty
    const rk = clamp((t - T.hit) / 0.9);
    ring.visible = t > T.hit && rk < 1; ring.position.set(SX, 0.02, SZ); ring.scale.setScalar(lerp(1.2, 3.2, E.out(rk))); ringMat.opacity = 0.8 * (1 - rk);
    glow.visible = okK > 0.01; glow.position.set(SX, 0.015, SZ); glow.scale.setScalar(1.7); glowMat.opacity = 0.35 * okK;

    // Tara asks (left of the pile)
    const taK = win(t, T.tara - 0.8, T.swap + 1, 0.5);
    ta.set({ x: SX - 2.9, z: SZ + 0.3, scale: 1.7, fade: taK, hop: Math.max(0, Math.sin((t - T.tara) * 6)) * 0.06 * taK, glow: 0, refDist: 7 });
    text(counts, `<span style="color:${P.teal}">2 openers</span> · <span style="color:${P.indigo}">2 closers</span>`);
    pin(W, counts, [SX - 2.9, 2.2, SZ + 0.3], win(t, c("counts", T.tara + 1), T.swap - 0.4, 0.3), { refDist: 7 });

    // the string strip (top centre): which character we are reading
    const s = t < T.swap + 0.3 ? WRONG : RIGHT;
    const curI = t < T.w1 ? -1 : t < T.w2 ? 0 : t < T.w3 ? 1 : t < T.swap + 0.3 ? 2 : t < T.m2 ? 2 : 3;
    const state = (i) => {
      if (s === WRONG) return i < curI ? "done" : i === curI ? (red > 0 ? "bad" : "cur") : "wait";
      if (i <= 1) return t >= T.m2b ? "ok" : t >= T.m1b && i === 1 ? "ok" : "done";
      return i < curI ? "ok" : i === curI ? (t >= (i === 2 ? T.m1b : T.m2b) ? "ok" : "cur") : "wait";
    };
    const col = { done: P.ink2, cur: P.coralInk, bad: P.error, wait: P.ink3, ok: P.foundInk };
    const bord = { done: P.rule, cur: P.coral, bad: P.error, wait: P.rule, ok: P.found };
    const swapK = ramp(t, T.swap, 0.6);
    text(strip, `<div style="display:flex;gap:14px;background:${P.raised};border:2px solid ${P.rule};border-radius:18px;padding:12px 22px;box-shadow:0 18px 50px rgba(0,0,0,.16)">${[...s].map((ch, i) => `<div style="width:96px;height:110px;border:3px solid ${bord[state(i)]};border-radius:12px;display:flex;align-items:center;justify-content:center;font-family:'JetBrains Mono',monospace;font-size:84px;font-weight:700;color:${col[state(i)]};${i >= 2 && swapK > 0 && swapK < 1 ? `transform:translateY(${(-40 * Math.sin(Math.PI * swapK)).toFixed(1)}px)` : ""}">${ch}</div>`).join("")}</div>`);
    hud(strip, 960, 118, win(t, T.read - 0.2, 1e9, 0.4), { ax: -50, ay: 0 });
    // the rule, bottom centre, while it is explained
    const r = t < T.cl ? `<b style="color:${P.teal}">opener</b> → push it on the pile` : `<b style="color:${P.indigo}">closer</b> → must match the top`;
    text(rule, `<div style="background:${P.raised};border:2px solid ${P.rule};border-radius:16px;padding:12px 34px;font-size:52px;font-weight:600;color:${P.ink}">${r}</div>`);
    hud(rule, 960, 900, win(t, T.op, T.w1 - 0.2, 0.3), { ax: -50, ay: -50 });
    // the answer
    const isOk = t >= T.ok;
    text(answer, `<div style="background:${P.raised};border:3px solid ${isOk ? P.found : P.error};border-radius:18px;padding:10px 34px;text-align:center"><div style="font-size:30px;font-weight:650;letter-spacing:0.08em;text-transform:uppercase;color:${P.ink3}">answer</div><div style="font-family:'JetBrains Mono',monospace;font-size:84px;font-weight:700;color:${isOk ? P.foundInk : P.error}">${isOk ? "valid" : "false"}</div></div>`);
    hud(answer, 1690, 420, Math.max(win(t, T.no, T.swap - 0.3, 0.3), ramp(t, T.ok, 0.4)), { ax: -50, ay: -50, scale: 1 + 0.08 * Math.sin(Math.PI * clamp((t - (isOk ? T.ok : T.no)) / 0.45)) });
  }
  return { W, frame: frame_ };
}
