// s12 "The top of the fort" (recap + self-test + the series finale + end card): dusk. Tara reaches the top of the fort
// and looks back over the valley where every earlier film happened (the village, the forest, the station, lights coming
// on). Three recap lines; the Recursion tool card comes back out of the satchel. Self-test: "And if the fort had eleven
// stairs?" held through the pause; then a new stair rises beside stair 10 and lights with 144 = 89 + 55
// (code/examples.json "selfTest"). End card: Step through it yourself, on the stairs track (One dimension: stairs).
import { E, ramp, win, lerp, clamp, camRig, tag, hud, pin, pill, text, line } from "./lib.js";
import { THREE } from "./lib.js";
import { setup, fort, cast, lantern, box, cap, mono, plaque, satchel, toolCard, stairX, stairTop, N, FACE_Z, RUN, SD } from "./fort.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, c, brow, back, DUR, mood, dark } = setup(ctx);
  const F = fort(W);
  const { ta, ar } = cast(W); lantern(ta, true); lantern(ar, true);
  const bag = satchel(W);
  // stair 11: a new stone that rises on the platform beside stair 10
  const s11 = new THREE.Mesh(new THREE.BoxGeometry(RUN - 0.02, 1, SD + 0.5), new THREE.MeshStandardMaterial({ color: new THREE.Color(dark ? "#9C7A55" : "#D0A271"), emissive: new THREE.Color(P.found), emissiveIntensity: 0, roughness: 0.9, transparent: true }));
  s11.castShadow = true; W.scene.add(s11);
  const X11 = stairX(N + 1), H11 = stairTop(N + 1);
  const p11 = tag(W, "", { size: 84 });
  const arcPts = (a, h) => [...Array(15)].map((_, k) => { const u = k / 14; return [lerp(stairX(a), X11, u), lerp(stairTop(a), H11, u) * 0.55 + 0.35 + Math.sin(Math.PI * u) * h, FACE_Z + 0.45]; });
  const a10 = line(W, arcPts(10, 0.5), { color: P.amber, r: 0.045 }), a9 = line(W, arcPts(9, 0.9), { color: P.amber, r: 0.045 });
  const recap = tag(W, "", { size: 44 }), q = tag(W, "", { size: 44 }), ans = tag(W, "", { size: 44 }), card = toolCard(W);
  const track = D.n === 10 ? "One dimension: stairs" : "";
  const end = tag(W, `<div style="text-align:center;background:${P.raised};border-radius:24px;padding:26px 70px;box-shadow:0 18px 50px rgba(0,0,0,.2)"><div style="font-size:96px;font-weight:700;color:${P.coralInk};letter-spacing:-0.02em">Step through it yourself</div><div style="font-size:44px;color:${P.ink2};margin-top:6px">on the <span style="border:2px solid ${P.coral};border-radius:999px;padding:2px 18px;color:${P.ink};font-weight:650">${track}</span> track</div></div>`, { size: 44 });
  const mark = tag(W, `<span style="font-family:Fraunces,Georgia,serif;font-weight:600;font-size:44px;color:${P.ink}">DSA <span style="color:${P.coral}">Karle</span></span>`, { size: 44 });
  const T = { top: c("top", 0.5), valley: c("valley", 3), learn: c("learn", 6.5), l1: c("l1", 8), l2: c("l2", 11), l3: c("l3", 14), q: c("q", 21), pause: c("pause", 24), ans: c("ans", 30), below: c("below", 33), end: c("end", 35) };
  const TX = F.PX - 1.0, TY = F.PH;
  const cam = camRig([
    { t: 0, pos: [TX + 0.9, TY + 2.2, 4.4], look: [TX - 0.6, TY + 0.6, -2.0] },
    { t: 0.05, pos: [TX + 0.6, TY + 3.6, 5.2], look: [TX - 2.5, TY - 0.4, -12.0], d: 3.0 },
    { t: T.valley - 0.2, pos: [TX + 0.3, TY + 4.6, 4.4], look: [TX - 8.0, 0.0, -26.0], d: 3.6 },
    { t: T.q - 0.5, pos: [stairX(8.2), TY + 2.4, 11.6], look: [stairX(9.4), TY - 1.4, 0], d: 2.2 },
    { t: T.end - 0.4, pos: [1.0, 4.6, 15.5], look: [1.0, 3.4, 0], d: 2.6 },
  ]);

  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    mood({ sun: 1, dusk: 1, aperture: 0.0016, bloom: 0.46, fillAt: [TX, TY + 3, 4] });
    back.set(t, { glow: 1, cloudFade: 0.5, dark: dark ? 0 : 0.2 });
    const lit = D.dp.map((_, k) => (k >= 9 && t >= T.q ? 0.8 : 0.45));
    const hi = D.dp.map((_, k) => (k >= 9 && t >= T.ans ? P.amber : null));
    F.set(t, { vals: D.dp, lit, refDist: 8, plaqueEdge: hi.map((h) => h ?? P.amber), plaqueColor: hi.map((h) => (h ? P.amberInk : P.ink)), torches: 1 });
    // Tara at the top, looking out over the valley (her back to us), then turning to the stairs
    const turned = ramp(t, T.q - 0.6, 0.6);
    ta.set({ x: lerp(TX, TX + 1.05, ramp(t, T.q - 0.8, 0.8)), y: TY, z: 0.35, scale: 1.45, face: 1, refDist: 6, glow: 1, nameOp: win(t, T.q - 0.2, T.pause + 1, 0.3), hop: 0.1 * Math.max(0, Math.sin((t - T.q) * 7)) * win(t, T.q, T.q + 1.6, 0.2) });
    ta.group.rotation.y = lerp(Math.PI, 0, turned);
    ar.set({ x: TX + 1.9, y: TY, z: 0.1, scale: 1.45, face: -1, refDist: 6, glow: 1, nameOp: 0 });
    bag.set({ x: TX + 0.45, y: TY + 0.14, z: 0.6, scale: 1.6, open: win(t, T.l1 - 0.6, T.l3, 0.4) });
    // recap (top left) and the tool card
    const lines = [["Find the smaller question.", T.l1], ["Solve each one once; write it in a table.", T.l2], ["Build up, inputs filled first.", T.l3]];
    text(recap, box(P, lines.map(([s, k], i) => (t < k ? "" : `<div style="font-size:50px;font-weight:650;color:${i === 1 ? P.foundInk : P.ink};margin:4px 0">${s}</div>`)).join(""), { align: "left", pad: "16px 36px" }));
    hud(recap, 70, 130, win(t, T.l1 - 0.2, T.q - 0.5, 0.3), { ax: 0, ay: 0 });
    hud(card, 1850, 760, win(t, T.l1, T.q - 0.5, 0.4), { ax: -100, ay: -50, scale: lerp(0.3, 1, ramp(t, T.l1, 0.8, E.outBack)) });
    // the self-test: the question held through the pause; the new stair rises with the answer
    text(q, box(P, `${cap("self-test", P.ink3, 30)}<div style="font-size:56px;font-weight:700;color:${P.ink}">${mono(D.selfTest.n, P.coralInk, 64)} stairs: how many ways?</div>`, { edge: P.coral, bw: 3 }));
    hud(q, 960, 130, win(t, T.q, T.end - 0.4, 0.3), { ax: -50, ay: 0 });
    const rise = ramp(t, T.q + 0.4, 1.0, E.outBack), lit11 = ramp(t, T.ans, 0.5);
    s11.scale.y = Math.max(0.01, H11 * rise); s11.position.set(X11, (H11 * rise) / 2, 0.25); s11.visible = rise > 0.01;
    s11.material.opacity = lerp(0.55, 1, lit11); s11.material.emissiveIntensity = 0.4 * lit11;
    text(p11, plaque(P, t >= T.ans ? D.selfTest.answer : "?", { edge: t >= T.ans ? P.found : P.coral, color: t >= T.ans ? P.foundInk : P.coralInk, px: 84, w: 120 }));
    pin(W, p11, [X11, Math.max(0.42, H11 * rise * 0.55), 0.25 + (SD + 0.5) / 2 + 0.05], rise > 0.6 ? win(t, T.q + 0.8, 1e9, 0.3) : 0, { refDist: 8, minPx: 44, scale: lerp(0.7, 1, ramp(t, T.ans, 0.45, E.outBack)) });
    a10.draw(ramp(t, T.ans + 0.3, 0.6), win(t, T.ans, T.end - 0.3, 0.3)); a9.draw(ramp(t, T.ans + 0.5, 0.6), win(t, T.ans, T.end - 0.3, 0.3));
    text(ans, box(P, `${mono(D.selfTest.a, P.amberInk, 72)} ${mono("+", P.ink2, 64)} ${mono(D.selfTest.b, P.amberInk, 72)} ${mono("=", P.ink2, 64)} ${mono(D.selfTest.answer, P.foundInk, 96)}`, { edge: P.found, bw: 3 }));
    hud(ans, 560, 560, win(t, T.ans, T.end - 0.4, 0.3), { ax: -50, ay: -50, scale: lerp(0.94, 1, ramp(t, T.ans, 0.5, E.outBack)) });
    hud(end, 960, 400, win(t, T.end, 1e9, 0.5), { ax: -50, ay: -50, scale: lerp(0.95, 1, ramp(t, T.end, 1.2, E.out)) });
    hud(mark, 1840, 1030, win(t, T.end + 0.4, 1e9, 0.5), { ax: -100, ay: -100 });
  }
  return { W, frame };
}
