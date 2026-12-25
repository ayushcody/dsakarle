// s03 "The odometer" (mentalModel.metaphor, click; SIGNATURE). The village bus drives to the market under its rolling
// odometer: 48,213 at the start, 48,240 at the end, a 27 km trip (code/examples.json bus). Tara asks if her step counter
// works the same way. Then the road unrolls like a carpet, one day's stretch at a time (length = that day's steps),
// under a giant odometer. At the end of day 2 a reading card drops (13,000); at the end of day 20 another (142,000).
// Two measuring bars show what each reading covers; the shared part before day 3 cancels, days 3..20 glow green:
// 142,000 - 13,000 = 129,000. The click sentence docks at the top.
import { E, ramp, win, lerp, clamp, camRig, studio, eyebrow, tag, hud, pin, text, pill, tara, plate, beam, THREE } from "./lib.js";
import { cinematic, backdrop } from "./cine.js";
import { road, bus as mkBus, odometer, noLantern, cardHTML, mono, fmt } from "./world.js";
import D from "./data.js";

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }));
  const P = W.P, cue = info.cues, DUR = info.dur, c = (k, d) => cue[k] ?? d;
  const brow = eyebrow(W, info.index, info.title, "Prefix sum");
  const bd = backdrop(W, { z: -10 });
  const rd = road(W, { z0: -0.4, z1: 2.4 });
  const bs = mkBus(W);
  const ta = noLantern(tara(W));
  const busOd = odometer(W, { digits: 6, size: 58, label: "odometer", unit: "km" });
  const pStart = pill(W, "", { size: 46 }), pEnd = pill(W, "", { size: 46 });
  const busEq = tag(W, "", { size: 40 });
  const tOd = odometer(W, { digits: 6, size: 46, label: "Tara's steps" });
  // the unrolling road: one carpet segment per day, length proportional to that day's steps
  const K = 0.15, XS = -10.6, ZC = 1.0, N = D.days.length;
  const B = D.pDays.map((v) => XS + K * v);           // B[d] = x at the end of day d
  const segMats = [], segs = D.days.map((_, i) => {
    const m = new THREE.MeshStandardMaterial({ color: new THREE.Color(theme === "dark" ? (i % 2 ? "#6B5D4E" : "#5E5244") : (i % 2 ? "#D9C29E" : "#CDB48D")), roughness: 0.9, transparent: true });
    segMats.push(m); const s = new THREE.Mesh(new THREE.BoxGeometry(1, 0.06, 1.6), m); s.receiveShadow = true; W.scene.add(s); return s;
  });
  const rollMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(theme === "dark" ? "#6B5D4E" : "#CDB48D"), roughness: 0.85, transparent: true });
  const roll = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1.6, 32), rollMat); roll.rotation.x = Math.PI / 2; roll.castShadow = true; W.scene.add(roll);
  const ticks = [...Array(N + 1)].map(() => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.08, 1.7), new THREE.MeshStandardMaterial({ color: new THREE.Color(P.ink3), transparent: true })); W.scene.add(m); return m; });
  const big = odometer(W, { digits: 6, size: 64, label: "steps so far" });
  const dayPill = pill(W, "", { size: 46 });
  const r2 = plate(W, "end of day 2", { w: 3.0, h: 1.6, accent: P.amber }), r20 = plate(W, "end of day 20", { w: 3.0, h: 1.6, accent: P.amber });
  const bar20 = beam(W, P.amber, { r: 0.12 }), bar2 = beam(W, P.amber, { r: 0.12 });
  const glow = new THREE.Mesh(new THREE.BoxGeometry(1, 0.08, 1.75), new THREE.MeshBasicMaterial({ color: new THREE.Color(P.found), transparent: true, depthWrite: false })); W.scene.add(glow);
  const dimM = new THREE.Mesh(new THREE.BoxGeometry(1, 0.09, 1.75), new THREE.MeshBasicMaterial({ color: new THREE.Color(theme === "dark" ? "#0D0C0B" : "#6B6560"), transparent: true, depthWrite: false })); W.scene.add(dimM);
  const cancel = pill(W, "cancels", { font: "hand", size: 80, weight: 500, color: P.ink2 });
  const keep = pill(W, "days 3 to 20", { size: 48, color: P.foundInk, style: `border:2px solid ${P.found}` });
  const eq = tag(W, "", { size: 40 }), click = tag(W, "", { size: 40 }), one = pill(W, "", { size: 48, color: P.coralInk, style: `border:2px solid ${P.coral}` });

  const T = {
    bus: c("bus", 1.5), odo: c("odo", 4), resets: c("resets", 7.5), trip: c("trip", 9.5), ends: c("ends", 13), started: c("started", 16), subtract: c("subtract", 19),
    tara: c("tara", 23), can: c("can", 29), evening: c("evening", 30), unroll: c("unroll", 35), day2: c("day2", 37), day20: c("day20", 40),
    before: c("before", 43), dont: c("dont", 46), sub: c("sub", 49), left: c("left", 50.5), trick: c("trick", 55), cancels: c("cancels", 59), one: c("one", 62), thousand: c("thousand", 65),
  };
  // bus: waits at the village end, drives during "never resets ... trip", stops before "trip ends"
  const BX0 = -9, BX1 = 7;
  const drive = (t) => ramp(t, T.resets - 0.6, Math.max(2, T.ends - T.resets - 0.2), E.inOut);
  // unrolled days (fractional): 0 -> 2 by "end of day two", hold, -> 20 by "end of day twenty"
  const days = (t) => lerp(0, 2, ramp(t, T.unroll - 0.4, Math.max(0.8, T.day2 - T.unroll + 0.4), E.inOut)) + lerp(0, 18, ramp(t, T.day2 + 1.1, Math.max(1.2, T.day20 - T.day2 - 1.0), E.inOut));
  const xAt = (d) => { const i = Math.min(N - 1, Math.floor(d)); return d >= N ? B[N] : lerp(B[i], B[i + 1], d - i); };
  const front = (t) => xAt(days(t));
  const steps = (t) => { const d = days(t), i = Math.min(N - 1, Math.floor(d)); return d >= N ? D.pDays[N] : lerp(D.pDays[i], D.pDays[i + 1], d - i); };
  const ROADT = T.can - 0.3; // the carpet part starts
  const camA = camRig([
    { t: 0, pos: [BX0 + 0.5, 3.0, 13.5], look: [BX0 + 0.5, 1.7, 1] },
    { t: T.resets - 0.5, pos: [BX1 - 0.5, 3.0, 13.5], look: [BX1 - 0.5, 1.7, 1], d: 5.59 },
    { t: T.started - 0.4, pos: [(BX0 + BX1) / 2, 4.6, 19.5], look: [(BX0 + BX1) / 2, 1.4, 1], d: 2.27 },
    { t: T.tara - 0.4, pos: [-1.0, 2.0, 7.4], look: [0.4, 1.05, 1.4], d: 1.6 },
  ]);
  const WIDE = { pos: [-0.3, 9.2, 27.6], look: [-0.3, 0.9, 0.0] };

  function frame_(t) {
    let pos, look;
    if (t < ROADT) { const cm = camA(t); pos = cm.pos; look = cm.look; }
    else {
      const fx = front(t), kWide = t >= T.day2 + 1.0 ? 1 : 0, kIn = ramp(t, ROADT, 1.4, E.inOut); // cut to the wide shot before days 2-20 unroll: following that front ran 29 units/s
      const follow = { pos: new THREE.Vector3(fx - 2.5, 3.4, 10.5), look: new THREE.Vector3(fx + 0.5, 1.0, 0.8) };
      const start = { pos: new THREE.Vector3(XS - 1.5, 3.2, 10.2), look: new THREE.Vector3(XS + 2, 1.0, 0.8) };
      pos = start.pos.clone().lerp(follow.pos, kIn).lerp(new THREE.Vector3(...WIDE.pos), kWide);
      look = start.look.clone().lerp(follow.look, kIn).lerp(new THREE.Vector3(...WIDE.look), kWide);
    }
    W.look(pos, look, t);
    brow(t, DUR);
    W.mood({ sun: 0.3, aperture: t < ROADT ? 0.0016 : 0.0006, bloom: 0.42 });
    bd.set(t, { dark: 0, glow: 0 });
    const roadPart = t >= ROADT;
    rd.set({ fade: 1 });
    // ---- part A: the bus and its odometer
    const k = drive(t), bx = lerp(BX0, BX1, k);
    bs.set({ x: bx, z: 0.9, fade: roadPart ? 0 : ramp(t, 0.1, 0.5), bounce: 0.02 * Math.sin(t * 13) * (k > 0 && k < 1 ? 1 : 0) });
    busOd.set(D.bus.start + D.bus.trip * k);
    pin(W, busOd.el, [bx, 3.15, 0.9], roadPart ? 0 : win(t, T.odo - 0.2, T.tara - 0.6, 0.3), { refDist: 12, minPx: 0 });
    text(pStart, `start ${mono(fmt(D.bus.start), 46)}`); text(pEnd, `end ${mono(fmt(D.bus.end), 46)}`);
    pin(W, pStart, [BX0, 0.3, 2.6], roadPart ? 0 : win(t, T.started, T.tara - 0.6, 0.3), { refDist: 12 });
    pin(W, pEnd, [BX1, 0.3, 2.6], roadPart ? 0 : win(t, T.ends + 0.3, T.tara - 0.6, 0.3), { refDist: 12 });
    text(busEq, cardHTML(W, `${mono(fmt(D.bus.end), 72)} <span style="color:${P.ink3}">−</span> ${mono(fmt(D.bus.start), 72)} <span style="color:${P.ink3}">=</span> ${mono(D.bus.trip + " km", 72, P.foundInk)}`, { edge: P.found }));
    hud(busEq, 960, 900, roadPart ? 0 : win(t, T.subtract, T.tara - 0.6, 0.3), { ax: -50, ay: -50, scale: lerp(0.94, 1, ramp(t, T.subtract, 0.5, E.outBack)) });
    // Tara's question: close on her with her step counter
    const tk = roadPart ? 0 : win(t, T.tara - 0.6, ROADT, 0.3);
    // in the road part she stays at the start of the road, so the roll is never alone, until the unrolling is under way
    if (roadPart) ta.set({ x: XS + 0.2, z: ZC + 1.9, scale: 1.5, face: 1, fade: win(t, ROADT, T.unroll + 0.6, 0.35), refDist: 8, hop: 0.05 * Math.max(0, Math.sin((t - T.can) * 5)) * win(t, T.can, T.can + 1.2) });
    else ta.set({ x: 0.2, z: 1.6, scale: 1.6, fade: tk, refDist: 5, hop: 0.05 * Math.max(0, Math.sin((t - T.tara) * 5)) * win(t, T.tara, T.tara + 1.4) });
    tOd.set(D.pDays[N] * 1000);
    pin(W, tOd.el, [0.9, 1.75, 1.6], tk, { refDist: 5, minPx: 64, ax: 0 });

    // ---- part B: the road unrolls under the odometer (signature)
    const rp = roadPart, d = days(t), fx = front(t);
    segs.forEach((s, i) => { const a = B[i], b = Math.min(B[i + 1], fx), len = b - a; s.visible = rp && len > 0.01; s.scale.set(Math.max(0.01, len), 1, 1); s.position.set(a + len / 2, 0.06, ZC); });
    const rr = 0.42 * (1 - 0.35 * d / N);
    roll.visible = rp && d < N - 0.02; roll.scale.set(rr, 1, rr); roll.position.set(fx + rr * 0.6, rr + 0.03, ZC);
    rollMat.opacity = 1;
    ticks.forEach((m, i) => { m.visible = rp && (i === 0 || B[i] <= fx + 0.01); m.position.set(B[i], 0.08, ZC); m.material.opacity = i === 2 || i === N ? 1 : 0.55; });
    big.set(steps(t) * 1000);
    const bigOp = rp * win(t, ROADT + 0.2, T.before + 0.4, 0.4);
    pin(W, big.el, [fx + 0.4, 2.45, ZC], bigOp, { refDist: 10.5, minPx: 0 });
    text(dayPill, `day ${Math.min(N, Math.max(1, Math.ceil(d - 1e-3)))}`);
    pin(W, dayPill, [fx - 0.4, 0.15, ZC + 1.6], rp * win(t, T.unroll, T.before, 0.3), { refDist: 10.5 });
    // reading cards drop from the odometer onto the road at the day boundaries
    const drop = (pl, x, t0, val) => {
      const kd = ramp(t, t0, 0.75, E.outBack), op = rp * ramp(t, t0 - 0.05, 0.25);
      pl.set({ x, y: lerp(4.2, 1.45, kd), z: ZC - 1.6, value: fmt(val * 1000), fade: op, refDist: 14, rx: -0.05, scale: 1 });
    };
    drop(r2, B[2], T.day2 + 0.15, D.pDays[2]); drop(r20, B[N], T.day20 + 0.25, D.pDays[N]);
    // what each reading covers: two bars from the start of the road
    const kb = rp * ramp(t, T.before - 0.2, 0.8);
    bar20.set({ x0: XS, x1: lerp(XS, B[N], kb), y: 0.6, z: ZC - 1.1, fade: kb });
    const slide = ramp(t, T.sub, 0.9, E.inOut);
    bar2.set({ x0: XS, x1: lerp(XS, B[2], kb), y: lerp(1.15, 0.6, slide), z: ZC - 1.1, fade: kb * (1 - 0.5 * slide) });
    const dk = rp * ramp(t, T.dont, 0.6);
    dimM.visible = dk > 0.01; dimM.scale.set(B[2] - XS, 1, 1); dimM.position.set((XS + B[2]) / 2, 0.07, ZC); dimM.material.opacity = 0.45 * dk;
    pin(W, cancel, [(XS + B[2]) / 2 + 0.3, 0.3, ZC + 1.5], rp * win(t, T.sub + 0.6, 1e9, 0.3), { refDist: 26 });
    const gk = rp * ramp(t, T.left - 0.2, 0.7);
    glow.visible = gk > 0.01; glow.scale.set(B[N] - B[2], 1, 1); glow.position.set((B[2] + B[N]) / 2, 0.075, ZC); glow.material.opacity = 0.78 * gk * (0.85 + 0.15 * Math.sin(t * 3));
    pin(W, keep, [(B[2] + B[N]) / 2, 0.2, ZC + 1.6], rp * win(t, T.left, 1e9, 0.3), { refDist: 20 });
    text(eq, cardHTML(W, `${mono(fmt(D.pDays[N] * 1000), 72)} <span style="color:${P.ink3}">−</span> ${mono(fmt(D.pDays[2] * 1000), 72)} <span style="color:${P.ink3}">=</span> ${mono(fmt(D.ans1 * 1000), 72, P.foundInk)}`, { edge: P.found }));
    hud(eq, 960, 905, rp * win(t, T.sub + 0.2, 1e9, 0.3), { ax: -50, ay: -50, scale: lerp(0.94, 1, ramp(t, T.sub + 0.2, 0.5, E.outBack)) });
    text(click, cardHTML(W, `total up to the end <span style="color:${P.coral}">−</span> total before the start`, { size: 50, edge: P.coral, bw: 3 }));
    hud(click, 960, 140, rp * win(t, T.trick + 0.3, 1e9, 0.4), { ax: -50, ay: 0, scale: lerp(0.94, 1, ramp(t, T.trick + 0.3, 0.5, E.outBack)) });
    text(one, t >= T.thousand ? "18 days or 18,000: 1 subtraction" : "1 subtraction");
    pin(W, one, [(B[2] + B[N]) / 2, 3.6, ZC - 1.6], rp * win(t, T.one, 1e9, 0.3), { refDist: 20 });
  }
  return { W, frame: frame_ };
}
