// s05 "Watch it run" (main track, data/cycle): 3, 2, 0, -4, the tail linked back to 2, hidden in the fog.
// Tara is slow, Arjun is fast. Lap 1: slow 2, fast 0. Lap 2: slow 0; fast runs to -4, into the fog round the
// return, and comes out on 2 behind slow (gap 2 -> 1). Predict pause (the trace's frame-7 predict: fast from 2).
// Lap 3: slow -4, fast 0 then -4: the same node (gap 0). Return true. SIGNATURE: the fog lifts in slow motion
// and the hidden arrow from -4 back to 2 is revealed, drawn on in coral, then proved green.
import { tag, hud, pin, text, camRig, THREE } from "./lib.js";
import { node, arrow, cinder, fogBank, station, line1, mono, counter } from "./world.js";
import { setup, member, XS, UZ, rhoPath, stepPos, E, ramp, win, clamp, lerp } from "./film.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c, haze } = setup(ctx);
  const R = D.cycle, V = R.values;
  const st = station(W, {});
  const trk = cinder(W);
  const fog = fogBank(W, { x0: -9, x1: 14, z0: -11, z1: 3.5 });
  const nodes = V.map(() => node(W));
  const arrows = [0, 1, 2].map(() => arrow(W));
  const back = arrow(W, { r: 0.075, hl: 0.5, hr: 0.22 });
  const tara = member(W, "Tara", "slow"), arjun = member(W, "Arjun", "fast");
  const top = tag(W, "", { size: 40 }), side = tag(W, "", { size: 40 }), pred = tag(W, "", { size: 40 });
  const path = rhoPath();
  // the signature's spark: a lantern-light that runs once round the proved loop (2 -> 0 -> -4 -> back to 2)
  const sparkM = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.8, 1.4, 0.7), toneMapped: false, transparent: true });
  const spark = new THREE.Mesh(new THREE.SphereGeometry(0.16, 20, 14), sparkM); W.scene.add(spark);
  const idx = (v) => V.indexOf(v);

  // moves: [cue, from, to, duration]; values from code/examples.json (slow / fast per lap, fast's link-by-link path)
  const slowMoves = () => [[c("s1", 1e9), 0, 1, 0.7], [c("s2", 1e9), 1, 2, 0.7], [c("s3", 1e9), 2, 3, 0.7]];
  const fastMoves = () => {
    const f1 = c("f1", 1e9), f2 = c("f2a", 1e9), fog0 = c("f2fog", 1e9), out = c("f2b", 1e9);
    return [[f1, 0, 1, 0.45], [f1 + 0.45, 1, 2, 0.45], [f2, 2, 3, 0.6], [Math.max(f2 + 0.6, fog0 - 0.1), 3, 1, Math.max(1.2, out - fog0 + 0.1)],
      [c("f3a", 1e9), 1, 2, 0.6], [c("f3b", 1e9), 2, 3, 0.6]];
  };
  const where = (t, moves, start) => {
    let at = start, mv = null;
    for (const m of moves) { if (t >= m[0] + m[3]) at = m[2]; else if (t >= m[0]) { mv = m; break; } }
    return mv ? { idx: null, p: stepPos(mv[1], mv[2], E.inOut(clamp((t - mv[0]) / mv[3]))), from: mv[1], to: mv[2] } : { idx: at };
  };

  const cam = camRig([
    { t: 0, pos: [-0.6, 7.6, 16.2], look: [-0.6, 1.9, -1.0] },
    { t: c("l1", 5) - 0.3, pos: [-1.6, 6.4, 13.6], look: [-1.6, 2.0, -0.6], d: 2.2 },
    { t: c("l2", 12) - 0.3, pos: [0.8, 8.8, 17.2], look: [0.8, 1.4, -2.2], d: 2.6 },
    { t: c("ask", 24) - 0.3, pos: [2.2, 6.4, 13.6], look: [2.2, 2.0, -0.6], d: 2.4 },
    { t: c("same", 34) - 1.2, pos: [4.4, 4.2, 10.4], look: [4.2, 2.0, 0], d: 2.2 },
    // signature: crane high and look down, so the row plus the revealed arrow close into a ring
    { t: c("lift", 44) - 0.2, pos: [1.4, 22.0, -0.2], look: [1.4, 0.0, -2.4], d: 4.2, e: E.inOutSine },
    { t: Math.max(c("laps", 50) - 0.3, c("pback", 47) + 3.4), pos: [2.2, 10.5, 10.0], look: [2.2, 0.6, -1.6], d: 2.4 },
  ]);

  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const lift = ramp(t, c("lift", 1e9) - 0.1, 3.8, E.inOutSine);
    const ovK = win(t, c("lift", 1e9) + 0.6, Math.max(c("laps", 1e9) - 0.3, c("pback", 1e9) + 3.4), 0.5); // overhead ring shot
    W.mood({ sun: lerp(0.3, W.theme === "dark" ? 0 : 0.12, lift), storm: lerp(0.15, 0, lift), aperture: 0.0006, bloom: 0.5 }); haze(lerp(0.6, 0.12, lift));
    st.set(t, { glow: lerp(0.8, 0.25, lift), dark: lerp(0.1, 0, lift) });
    trk.set({ path });
    fog.set(t, { op: W.theme === "dark" ? 0.38 : 0.45, mask: (x, z) => clamp((-z - 1.3) / 1.4) + clamp((x - XS[3] - 1.0) / 1.2), lift });
    // where the runners are
    const S = where(t, slowMoves(), 0), F = where(t, fastMoves(), 0);
    const met = t >= c("same", 1e9) - 0.2, found = ramp(t, c("same", 1e9), 0.5);
    V.forEach((v, i) => nodes[i].set({ x: XS[i], value: v, tint: i === 3 && met ? P.found : undefined, tintK: i === 3 ? 0.7 * found : 0, edge: i === 3 && met ? P.found : undefined, color: i === 3 && met ? P.foundInk : P.ink, labelScale: lerp(1.3, 2.0, ovK) }));
    arrows.forEach((a, i) => a.set({ a: nodes[i].out(), b: nodes[i + 1].in(), bend: 0.25 }));
    // the hidden link, revealed by the lift
    const bk = ramp(t, c("loop", 1e9) - 0.3, 1.8, E.inOut), proved = ramp(t, c("pback", 1e9) + 0.6, 0.6);
    back.set({ a: nodes[3].back(), b: nodes[1].back(), bend: 0.35, bx: 1.5, bz: UZ, k: bk, color: proved > 0.5 ? P.found : P.coral, glow: 0.35 });
    // the spark: fades in on 2, runs the whole ring (2 -> 0 -> -4 -> back to 2) at full brightness, fades out on 2
    const sk = clamp((t - c("pback", 1e9) - 0.2) / 3.0);
    spark.visible = sk > 0 && sk < 1; sparkM.opacity = clamp(Math.min(sk, 1 - sk) / 0.06); spark.scale.setScalar(1 + 0.9 * ovK);
    if (spark.visible) { const seg = sk * 3, k = seg % 1, a = [arrows[1], arrows[2], back][Math.min(2, Math.floor(seg))].at(k); spark.position.set(a[0], a[1] + 0.12, a[2]); }
    const same = S.idx !== null && S.idx === F.idx;
    const posOf = (R0, dx) => (R0.idx !== null ? { x: XS[R0.idx] + (same ? dx : 0), z: 0.05, y: 1.11 } : { x: R0.p.x, z: R0.p.z, y: R0.p.y });
    const sp0 = posOf(S, -0.36), fp0 = posOf(F, 0.38);
    const cheer = met ? Math.abs(Math.sin((t - c("same", 1e9)) * 7)) * 0.18 * win(t, c("same", 1e9), c("same", 1e9) + 1.4, 0.2) : 0;
    // pills step aside for the overhead ring shot, so the -4 junction stays clear
    const over = 1 - win(t, c("lift", 1e9) + 0.6, Math.max(c("laps", 1e9) - 0.3, c("pback", 1e9) + 3.4), 0.5);
    // ...and the runners hop down in front of -4, so the node stays visible from above
    const down = (q) => ({ ...q, y: lerp(q.y, 0, 1 - over), z: lerp(q.z, 1.5, 1 - over) });
    const sp = down(sp0), fp = down(fp0);
    tara.set({ ...sp, scale: 1.3, hop: cheer, glow: 0.8, face: 1, ndx: same ? -125 : 0, nameOp: over });
    const inFog = F.idx === null && F.from === 3 && F.to === 1;
    arjun.set({ ...fp, scale: 1.3, ndx: same ? 130 : 0, hop: cheer, glow: inFog ? 1.4 : 0.8, face: inFog && F.p.z < -1 ? -1 : 1, nameOp: (inFog ? 0.55 : 1) * over });
    // values and the gap (right column)
    const sv = S.idx !== null ? V[S.idx] : null, fv = F.idx !== null ? V[F.idx] : null;
    const gapK = t >= c("same", 1e9) ? R.gaps[2] : t >= c("gap1", 1e9) ? R.gaps[1] : R.gaps[0];
    const row = (cap, v, col) => `<div style="display:flex;justify-content:space-between;gap:30px;align-items:baseline"><span style="font-size:40px;font-weight:650;color:${col};font-family:'JetBrains Mono',monospace">${cap}</span><span style="font-family:'JetBrains Mono',monospace;font-size:72px;font-weight:700;color:${P.ink}">${v === null ? "&nbsp;&nbsp;" : String(v).replace("-", "−")}</span></div>`;
    const gapRow = t >= c("gap2", 1e9) ? `<div style="border-top:2px solid ${P.rule};margin-top:6px;padding-top:4px">${row("gap", gapK, P.coralInk)}</div>` : "";
    text(side, `<div style="background:${P.raised};border:3px solid ${P.rule};border-radius:18px;padding:10px 30px;box-shadow:0 18px 50px rgba(0,0,0,.18);min-width:300px">${row("slow", sv, P.teal)}${row("fast", fv, P.indigo)}${gapRow}</div>`);
    hud(side, 1880, 270, win(t, c("start", 1e9) - 0.2, c("lift", 1e9) - 0.2, 0.3), { ax: -100, ay: 0 });
    // the status line (top): lap by lap, then the verdict
    const lap = t >= c("s3", 1e9) - 0.3 ? 3 : t >= c("l2", 1e9) - 0.2 ? 2 : t >= c("l1", 1e9) - 0.2 ? 1 : 0;
    let msg = lap ? `Lap <b>${lap}</b>` : `start: both on the head`;
    if (lap === 1 && t >= c("diff1", 1e9)) msg = `Lap <b>1</b> · different nodes`;
    if (lap === 2 && t >= c("f2b", 1e9)) msg = `Lap <b>2</b> · fast came out <b>behind</b> slow`;
    if (t >= c("same", 1e9)) msg = `<span style="color:${P.foundInk}">same node: they met</span>`;
    if (t >= c("ret", 1e9)) msg = `<span style="color:${P.foundInk}">cycle → ${mono("return true")}</span>`;
    if (t >= c("laps", 1e9)) msg = `${R.laps} laps · 2 pointers · no map`;
    text(top, line1(P, msg, { size: 52, edge: t >= c("same", 1e9) ? P.found : P.rule, bw: 3 }));
    const showTop = win(t, 0.3, c("ask", 1e9) - 0.3, 0.3) + win(t, c("same", 1e9) - 0.1, c("lift", 1e9) + 0.2, 0.3) + win(t, c("laps", 1e9) - 0.1, 1e9, 0.3);
    hud(top, 960, 140, showTop, { ax: -50 });
    // the predict pause (Tara asks; held through the gap; answered on "the same node")
    const ans = ramp(t, c("same", 1e9), 0.3);
    text(pred, `<div style="background:${P.raised};border:3px solid ${P.coral};border-radius:18px;padding:16px 36px;box-shadow:0 18px 50px rgba(0,0,0,.18);text-align:center">
      <div style="font-size:40px;font-weight:650;letter-spacing:0.08em;text-transform:uppercase;color:${P.coralInk}">${t < c("pause", 1e9) ? "Predict" : "Pause · what happens next?"}</div>
      <div style="font-size:48px;font-weight:650;color:${P.ink};margin-top:6px">${mono("slow", P.teal)} on ${mono("0")}, ${mono("fast", P.indigo)} on ${mono("2")}: where do they land?</div></div>`);
    hud(pred, 960, 130, win(t, c("ask", 1e9), c("same", 1e9) - 0.15, 0.3), { ax: -50 });
    void ans; void idx;
  }
  return { W, frame };
}
