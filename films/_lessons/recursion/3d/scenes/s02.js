// s02 "What you need first": the one prerequisite (curriculum prereqs: stacks). Callback to the Stacks film's canteen
// plates: three plates on a pile, only the top one moves. The plates turn into sticky notes ("big job", "smaller job",
// "smallest job"); a job that waits for a smaller job puts a note on top; the finished top note is torn off: the call stack.
// The Stacks tool card drops into Tara's satchel.
import { E, ramp, win, lerp, clamp, camRig, tag, hud, pin, pill, text, THREE } from "./lib.js";
import { setup, stall, lantern, cast, box, cap, note, satchel, toolCard, CH, isDark } from "./fair.js";

function plateMesh(W, rim) {
  const dark = isDark(W), g = new THREE.Group(); W.scene.add(g);
  const mat = new THREE.MeshStandardMaterial({ color: new THREE.Color(dark ? "#D9D4CC" : "#E6E1D8"), roughness: 0.35, transparent: true });
  const rimMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(rim), roughness: 0.4, transparent: true });
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.5, 0.1, 40), mat); body.castShadow = body.receiveShadow = true; g.add(body);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.6, 0.035, 8, 48), rimMat); ring.rotation.x = Math.PI / 2; ring.position.y = 0.05; g.add(ring);
  return { set(s) { const f = s.fade ?? 1; g.visible = f > 0.002; mat.opacity = rimMat.opacity = f; g.position.set(s.x, s.y + 0.05, s.z); g.rotation.z = s.rz ?? 0; g.scale.set(s.sx ?? 1, s.sy ?? 1, s.sx ?? 1); } };
}

export default function create(ctx) {
  const { W, P, c, brow, back, DUR, mood, dark } = setup(ctx);
  const st = stall(W);
  const { ta } = cast(W); lantern(ta, false);
  const bag = satchel(W);
  const PX = 0.5, PZ = 0.15;
  const plates = ["#6F93B8", "#7FA37A", "#C08A2B"].map((r) => plateMesh(W, r));
  const jobs = ["big job", "smaller job", "smallest job"];
  const notes = jobs.map((j) => note(W, j, { w: 2.3, h: 0.36, d: 0.9, font: "sans", size: 46 }));
  const lab = tag(W, "", { size: 44 });
  const csL = pill(W, "the call stack", { size: 54, weight: 700, color: P.coralInk, style: `border:3px solid ${P.coral}` });
  const waitL = pill(W, "waits", { font: "hand", size: 54, weight: 500, color: P.ink2 });
  const card = toolCard(W);

  const T = { rem: c("rem", 2), top: c("top", 4), on: c("on", 6), off: c("off", 7), stack: c("stack", 8.5), notes: c("notes", 10.5), wait: c("wait", 13),
    newtop: c("newtop", 16), done: c("done", 18.5), tear: c("tear", 20), call: c("call", 24) };
  const cam = camRig([
    { t: 0, pos: [-0.2, 2.25, 5.2], look: [-0.2, 1.4, 0.3] },
    { t: 0.2, pos: [0.0, 2.2, 4.6], look: [0.0, 1.35, 0.3], d: 6 },
    { t: T.notes - 0.3, pos: [0.3, 2.3, 5.0], look: [0.2, 1.55, 0.3], d: 1.8 },
    { t: T.call - 0.6, pos: [-0.1, 2.35, 5.6], look: [-0.1, 1.5, 0.4], d: 2 },
  ]);

  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    mood({ sun: 0.2, aperture: 0.0022, bloom: 0.4 });
    back.set(t, { glow: dark ? 0.6 : 0 });
    st.set(t, {});
    ta.set({ x: -1.45, z: 1.25, scale: 1.7, face: 1, refDist: 6, nameOp: win(t, 0.3, T.notes, 0.4), fade: 1 });
    // satchel at Tara's side; it opens when the tool card drops in
    const drop = ramp(t, T.call + 0.8, 1.0, E.inOut);
    bag.set({ x: -1.17, y: 0.62, z: 1.45, scale: 1.7, open: win(t, T.call + 0.4, T.call + 2.2, 0.4) });
    // plates: the top plate lifts off and goes back ("put one on, take one off"); then they flatten into notes
    const mk = ramp(t, T.notes, 1.2, E.inOut);
    const lift = Math.sin(Math.PI * clamp((t - T.on + 0.2) / 1.8)) * 0.6;
    plates.forEach((p, i) => p.set({ x: PX + (i === 2 ? lift * 0.6 : 0), y: CH + i * 0.13 + (i === 2 ? lift : 0), z: PZ, fade: (1 - mk) * ramp(t, 0.1 + i * 0.25, 0.5), sx: lerp(1, 1.2, mk), sy: lerp(1, 0.3, mk) }));
    // notes: big job on the counter; each job that waits gets a smaller job on top; the top one is torn off
    const inT = [T.notes + 0.4, T.wait + 0.6, T.newtop];
    notes.forEach((n, i) => {
      const k = ramp(t, inT[i], 0.55, E.outBack), tear = i === 2 ? ramp(t, T.tear, 0.9, E.inOut) : 0;
      const top = i === (t >= T.tear + 0.5 ? 1 : t >= inT[2] ? 2 : t >= inT[1] ? 1 : 0);
      n.set({ x: PX + tear * 0.55, y: CH + i * 0.4 + (1 - k) * 0.6 + tear * 0.15, z: PZ + tear * 0.2, rz: -tear * 0.35, fade: clamp(k * 1.4) * (i === 2 ? 1 - ramp(t, T.tear + 0.3, 0.45) : 1), strip: top ? P.coral : P.ink3, edge: top ? P.coral : undefined, refDist: 5 });
    });
    pin(W, waitL, [PX - 1.3, CH + 0.25, PZ + 0.3], win(t, T.wait + 0.8, T.done, 0.3), { refDist: 4.2, ax: -100 });
    // the pile's name
    text(lab, box(P, `<span style="font-size:54px;font-weight:700;color:${P.ink}">only the top: <span style="color:${P.coralInk}">that's a stack</span></span>`));
    hud(lab, 640, 150, win(t, T.stack - 0.2, T.notes + 1, 0.3), { ax: -50, ay: 0 });
    pin(W, csL, [PX + 0.2, CH + 1.05, PZ], win(t, T.call, 1e9, 0.3), { refDist: 4.2 });
    // the tool card: shown from "Remember the canteen plates", then it drops into the satchel
    const bagP = new THREE.Vector3(-1.17, 0.9, 1.45).project(W.camera);
    const bx = (bagP.x * 0.5 + 0.5) * 1920, by = (-bagP.y * 0.5 + 0.5) * 1080;
    hud(card, lerp(1500, bx, drop), lerp(190, by, drop), win(t, T.rem, 1e9, 0.4) * (1 - ramp(t, T.call + 1.6, 0.3)), { ax: -50, ay: -50, scale: lerp(1, 0.25, drop) });
  }
  return { W, frame };
}
