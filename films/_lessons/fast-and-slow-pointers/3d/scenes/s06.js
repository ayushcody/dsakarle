// s06 "A notebook, or two lanterns" (slow vs smart; template.notes): left, Tara with a notebook (a hash set) writes
// down every stone; the page stack grows with the track and its counter climbs to 10,000 lines (code: a 10,000-stone
// track, every stone written before the first repeat). Right, Arjun with the two lanterns: slow and fast, 2 things
// remembered, however long the track. Time O(n) both; memory O(n) vs O(1).
import { tag, hud, pin, text, camRig, THREE } from "./lib.js";
import { station, sheets, counter, line1, mono, isDark, NW, NH, ND, NY } from "./world.js";
import { setup, member, E, ramp, win, clamp, lerp } from "./film.js";
import D from "./data.js";

export default function create(ctx) {
  const { W, P, DUR, brow, c, haze, theme } = setup(ctx);
  const NB = D.notebook;
  const st = station(W, {});
  const pages = sheets(W, { n: 46 });
  const tara = member(W, "Tara"), arjun = member(W, "Arjun");
  // a long line of stones running off into the haze (the 10,000-stone track)
  const n = 70, sm = new THREE.MeshStandardMaterial({ color: new THREE.Color(isDark(W) ? "#6E665E" : "#FFFFFF").multiplyScalar(isDark(W) ? 1 : 0.86), roughness: 0.75 });
  const row = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), sm, n); row.castShadow = row.receiveShadow = true; W.scene.add(row);
  const Mx = new THREE.Matrix4(), Q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, -0.55, 0));
  for (let i = 0; i < n; i++) Mx.compose(new THREE.Vector3(-1.0 + i * 1.15, NY + NH * 0.3, -2.2 - i * 1.25), Q, new THREE.Vector3(NW * 0.6, NH * 0.6, ND * 0.6)), row.setMatrixAt(i, Mx);
  // two lanterns on posts (slow, fast)
  const lan = [P.teal, P.indigo].map((col, k) => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.6, 10), new THREE.MeshStandardMaterial({ color: new THREE.Color(theme === "dark" ? "#2E2A27" : "#3A302A") }));
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.26, 20, 14), new THREE.MeshStandardMaterial({ color: new THREE.Color(col), emissive: new THREE.Color(col), emissiveIntensity: 1.2, transparent: true }));
    post.position.set(3.4 + k * 1.5, 0.8, 1.2); bulb.position.set(3.4 + k * 1.5, 1.75, 1.2); post.castShadow = bulb.castShadow = true; W.scene.add(post, bulb);
    const el = tag(W, k ? "fast" : "slow", { font: "mono", size: 48, weight: 700, color: col, style: `background:${P.raised};border:3px solid ${col};padding:2px 14px;border-radius:12px` });
    return { post, bulb, el, x: 3.4 + k * 1.5 };
  });
  const left = tag(W, "", { size: 40 }), right = tag(W, "", { size: 40 }), bot = tag(W, "", { size: 40 });
  const pen = tag(W, "", { font: "hand", size: 54, color: P.ink2 });

  const cam = camRig([
    { t: 0, pos: [-3.4, 3.6, 10.5], look: [-3.0, 1.4, -1] },
    { t: 0.1, pos: [-3.0, 3.8, 11.2], look: [-2.8, 1.4, -1.2], d: c("grows", 12) },
    { t: c("grows", 12) - 0.3, pos: [-1.0, 5.2, 14.5], look: [-0.4, 1.2, -3.5], d: 2.6 },
    { t: c("nothing", 22) - 0.4, pos: [2.6, 3.8, 11.5], look: [3.0, 1.4, 0], d: 2.4 },
    { t: c("time", 28) - 0.4, pos: [0.4, 4.4, 14.0], look: [0.4, 1.4, -0.5], d: 2.4 },
  ]);

  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    W.mood({ sun: W.theme === "dark" ? 0 : 0.1, aperture: 0.0006, bloom: 0.5 }); haze(0.3);
    st.set(t, { glow: 0.3 });
    // the notebook fills as she writes; the counter climbs to N lines on "ten thousand lines"
    const w0 = c("write", 1e9), w1 = c("lines", 1e9);
    const k = clamp((t - w0) / Math.max(0.5, w1 - w0)), kk = E.inOut(k) ** 1.6;
    pages.set({ x: -4.2, z: 0.9, k: 0.05 + 0.95 * kk, fade: ramp(t, c("nb", 1e9) - 0.4, 0.4) });
    const lines = Math.round(NB.lines * kk);
    text(left, counter(P, "notebook · lines", lines.toLocaleString("en-US"), { color: P.coralInk, edge: P.coral, min: 380 }));
    hud(left, 150, 170, win(t, c("write", 1e9) - 0.2, 1e9, 0.3));
    text(pen, t < c("again", 1e9) ? "write every stone" : "seen it? a loop!");
    pin(W, pen, [-1.9, pages.top(0.05 + 0.95 * kk) + 0.6, 0.9], win(t, c("write", 1e9), c("works", 1e9) + 0.5, 0.3), { refDist: 15 });
    tara.set({ x: -5.6, z: 1.2, glow: 0.4, hop: t > c("again", 1e9) && t < c("again", 1e9) + 0.5 ? Math.sin(Math.PI * (t - c("again", 1e9)) / 0.5) * 0.25 : 0 });
    // the two lanterns: two things remembered, however long the track
    const on = ramp(t, c("nothing", 1e9) - 0.4, 0.5);
    lan.forEach((l, i) => { l.bulb.material.opacity = on; l.bulb.visible = on > 0.01; l.post.visible = on > 0.01; l.bulb.material.emissiveIntensity = 0.8 + 0.4 * Math.sin(t * 2 + i); pin(W, l.el, [l.x, 2.45, 1.2], on, { refDist: 11 }); });
    arjun.set({ x: 5.9, z: 1.6, fade: on, glow: 0.5, face: -1 });
    text(right, counter(P, "pointers · remembered", String(NB.pointers), { color: P.foundInk, edge: P.found, min: 380 }));
    hud(right, 1770, 170, win(t, c("two", 1e9) - 0.2, 1e9, 0.3), { ax: -100 });
    // the cost, in big O
    const mem = t >= c("o1", 1e9) - 0.2, tm = t >= c("time", 1e9) - 0.2;
    const html = !tm ? `notebook memory: ${mono("O(n)", P.coralInk)}`
      : `<div>time: ${mono("O(n)", P.ink)} both</div><div style="margin-top:6px">memory: ${mono("O(n)", P.coralInk)}${mem ? ` vs ${mono("O(1)", P.foundInk)}` : ""}</div>`;
    text(bot, line1(P, html, { size: 50 }));
    hud(bot, 960, 960, win(t, c("on", 1e9) - 0.2, c("nothing", 1e9) - 0.4, 0.3) + win(t, c("time", 1e9) - 0.2, 1e9, 0.3), { ax: -50, ay: -100 });
  }
  return { W, frame };
}
