// s07 "A whole day at the fort" (SIGNATURE): the whole day, 8 to 20, as one long sunlit lane. Twelve request stones
// (code: day.reqs) hang above it, sorted by end (lowest row first). Tara takes them in turn: each yes drops into the day
// like a stone with a dust ring, the sun moves on, and the amber "last end" post moves to its end while the lane after it
// stays lit and open; each no flashes red and lifts away. Six kept of twelve; brute force over 4,096 plans finds no more.
import { E, ramp, win, lerp, clamp, camRig, studio, eyebrow, tara as mkTara } from "./lib.js";
import { THREE } from "./lib.js";
import { cinematic, sunDisc } from "./cine.js";
import { fort, lane, stone, dust, dropY, card2, mono, cap, moodOf, pill, pin, text } from "./world.js";
import D from "./data.js";

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }), { fogNear: 45, fogFar: 170 });
  const P = W.P, cue = info.cues, DUR = info.dur, c = (k, d) => cue[k] ?? d;
  const brow = eyebrow(W, info.index, info.title, "Greedy");
  const ft = fort(W, { z: -12 });
  const Y = D.day, n = Y.order.length;
  const L = lane(W, { h0: Y.h0, h1: Y.h1, HW: 1.5, z: 0, every: 2, labelSize: 48 });
  const st = Y.order.map(() => stone(W, { size: 46 })), dd = Y.order.map(() => dust(W));
  const sun = sunDisc(W);
  const tara = mkTara(W, { lantern: false });
  const counter = card2(W), top = card2(W);
  // the amber last-end post
  const postM = new THREE.MeshStandardMaterial({ color: new THREE.Color(P.amber), emissive: new THREE.Color(P.amber), emissiveIntensity: 0.5, transparent: true });
  const post = new THREE.Mesh(new THREE.BoxGeometry(0.09, 1.7, 0.09), postM); W.scene.add(post);
  const tReq = c("reqs", 3), tSun = c("sun", 6), tOpen = c("open", 7.5), tSorted = c("sorted", 10);
  const tNamed = [c("e89", 12), c("e910", 16), c("e811", 18)], tDec = [c("y1", 12.8), c("y2", 16.8), c("no", 19)];
  const tAfter = c("after", 20), tSix = c("six", 30), tNoPlan = c("noplan", 33);
  const T = [...tNamed], DEC = [...tDec];
  const rest = n - 3, span0 = Math.max(tAfter + 0.2, tDec[2] + 0.9), span1 = tSix - 0.9;
  for (let i = 0; i < rest; i++) { const a = span0 + ((span1 - span0) * i) / rest; T.push(a); DEC.push(a + Math.min(0.6, (span1 - span0) / rest * 0.5)); }
  const rowY = (r) => L.top + 0.85 + r * 0.42;
  const lastEndAt = (t) => { let le = null, k = 0; Y.order.forEach((iv, i) => { if (Y.keep[i] && t >= DEC[i] + 0.45) { le = iv[1]; k++; } }); return { le, k }; };
  const cam = camRig([
    { t: 0, pos: [0, 4.8, 22.5], look: [0, 3.6, 0] },
    { t: 0.1, pos: [0, 5.0, 24.5], look: [0, 3.6, 0], d: 7 },
    { t: tNamed[0] - 0.6, pos: [-5.2, 3.6, 13.8], look: [-5.0, 2.3, 0], d: 2.0 },
    { t: tAfter - 0.2, pos: [-0.6, 4.6, 23.5], look: [-0.6, 3.0, 0], d: 3.0 },
    { t: span0 + (span1 - span0) * 0.45, pos: [0, 4.6, 23.5], look: [0, 3.0, 0], d: 4.0 },
    { t: tSix - 0.4, pos: [-0.6, 4.2, 22.0], look: [-0.6, 2.6, 0], d: 2.4 },
  ]);

  function frame_(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t);
    brow(t, DUR);
    const { le, k } = lastEndAt(t);
    const dayK = le === null ? 0 : (le - Y.h0) / (Y.h1 - Y.h0);
    const lamp = moodOf(W, lerp(0.35, 0.8, dayK), { bloom: 0.5 });
    ft.set(t, { lamp });
    sun.set({ k: theme === "dark" ? 0 : 0.75 * ramp(t, tSun - 0.6, 1.6, E.out), x: lerp(-38, 34, lerp(0.1, 0.95, dayK)), y: 12 + 8 * Math.sin(Math.PI * lerp(0.15, 0.9, dayK)), z: -70 });
    L.set(t, { open: le ?? Y.h0, openK: ramp(t, tOpen, 0.8), refDist: 18 });
    Y.order.forEach((iv, i) => {
      const keep = Y.keep[i], show = ramp(t, 0.15 + i * 0.08, 0.5, E.outBack);
      let y = rowY(i) + (1 - show) * 1.2, z = -0.2, role = "wait", fade = show > 0.01 ? 1 : 0, labelOp = 0, pop = 1;
      if (t >= T[i]) { role = "cmp"; labelOp = 1; pop = 1 + 0.06 * ramp(t, T[i], 0.25, E.outBack); }
      if (t >= DEC[i]) {
        if (keep) { role = "keep"; y = dropY(t, DEC[i], rowY(i), L.top); z = lerp(-0.2, 0, ramp(t, DEC[i], 0.4)); labelOp = 1; pop = 1; }
        else { role = "drop"; const q = ramp(t, DEC[i] + 0.45, 0.8, E.inOut); y = rowY(i) + 0.15 * q; z = -0.2 - 0.6 * q; labelOp = 1 - q; if (q > 0.98) role = "gone"; }
      }
      st[i].set({ L, s: iv[0], e: iv[1], y, z, fade, role, labelOp, refDist: 18, h: 0.34, pop });
      dd[i].set({ x: (L.X(iv[0]) + L.X(iv[1])) / 2, y: L.top, z: 0, k: keep ? (t - DEC[i] - 0.45) / 0.8 : 0, r: 1.2 + 0.5 * (iv[1] - iv[0]), sx: 1.3 });
    });
    // last end post
    const pk = le === null ? 0 : 1, px = L.X(le ?? Y.h0);
    post.visible = pk > 0; post.position.set(px, L.top + 0.85, 0.55); postM.opacity = pk;
    tara.set({ x: L.X(Y.h0) - 0.9, z: 1.9, scale: 2.0, fade: 1, glow: lamp, refDist: 14, nameOp: win(t, tSorted - 0.3, tSix, 0.3), hop: 0.08 * Math.abs(Math.sin(t * 7)) * win(t, tSix, DUR, 0.2) });
    counter.set(`${cap("kept", P.ink3)}${mono(String(k), k === Y.count && t >= tSix ? P.foundInk : P.ink, 104)}<div style="font-size:44px;font-weight:650;color:${P.ink2}">of ${mono(String(n), P.ink, 50)} requests</div>` +
      `<div style="margin-top:10px;border-top:2px solid ${P.rule};padding-top:8px">${cap("last end", P.amberInk, 30)}${mono(le === null ? "−∞" : String(le), P.ink, 72)}</div>`,
      1710, 340, win(t, tSorted, 1e9, 0.3), { edge: t >= tSix ? P.found : P.rule, pad: "14px 34px" });
    if (t < tSix - 0.2) top.set(`<div style="font-size:50px;font-weight:650">sorted by ${mono("end", P.coralInk, 54)} · keep if it fits</div>`, 960, 1000, win(t, tSorted, tSix - 0.3, 0.3), { edge: P.coral });
    else top.set(`<div style="font-size:54px;font-weight:700;color:${P.foundInk}">${mono(String(Y.count), P.foundInk, 62)} meetings · no plan fits more</div>`, 960, 160, ramp(t, tNoPlan - 0.2, 0.4), { edge: P.found });
  }
  return { W, frame: frame_ };
}
