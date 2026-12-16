// s03 "Glued-down tiles": the metaphor (mentalModel). The tiles are glued (an amber glue line glints under each).
// Reading is free (a teal glint runs along the letters). Arjun tugs a tile: it shudders but won't move ("glued").
// To change one letter, the row is copied tile by tile into a whole new row ("Race car!" -> "Race bar!", the new b coral).
// Then the better habit: loose tiles collect on a tray, slide into a row, and one amber flash glues it once.
// The click sentence lands in three short lines.
import { E, ramp, win, lerp, clamp, bump, camRig, studio, eyebrow, tag, hud, pin, text, pill, arjun, THREE } from "./lib.js";
import { cinematic, backdrop } from "./cine.js";
import { letterRow, letterTile, tray, bunting, hudHtml, isDark , ground } from "./tiles.js";
import D from "./data.js";

const NEW = ["R", "a", "c", "e", "␣", "b", "a", "r", "!"];          // the one-letter change, laid out as a whole new row
const BUILD = ["r", "a", "c", "e", "c", "a", "r"];                  // collected on the tray, glued once

export default function create({ canvas, overlay, theme, info }) {
  const W = cinematic(studio({ canvas, overlay, theme }));
  ground(W);
  const P = W.P, cue = info.cues, DUR = info.dur;
  const c = (k, d = 1e9) => cue[k] ?? d;
  const brow = eyebrow(W, info.index, info.title, "Strings");
  const bd = backdrop(W, { cx: 0, z: -10, seed: 5 });
  const flags = bunting(W, [-11, 6.4, -3.2], [11, 6.4, -3.2], { n: 18, sag: 0.9 });
  const row = letterRow(W, D.cells, { idxSize: 46 });
  const row2 = letterRow(W, NEW, { z: 2.7 });
  const X = row.X;
  const glueMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(P.amber), transparent: true, toneMapped: false });
  const glue = D.cells.map(() => { const m = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.05, 0.4), glueMat); W.scene.add(m); return m; });
  const gluedPill = pill(W, "glued", { size: 46, color: P.coralInk });
  const A = arjun(W, { refDist: 14 });
  const tr = tray(W);
  const loose = BUILD.map((ch) => letterTile(W, ch, { w: 0.95, h: 1.0, d: 0.28, size: 88 }));
  const onceL = pill(W, "glued once", { size: 46, color: P.foundInk });
  const newL = pill(W, "a whole new row", { size: 46, color: P.coralInk });
  const lines = [0, 1, 2].map(() => tag(W, "", { size: 40 }));
  // seeded scatter on the tray (pure)
  const sc = BUILD.map((_, i) => [((i * 0.618) % 1) - 0.5, (((i * 0.37) + 0.2) % 1) - 0.5, ((i * 0.77) % 1 - 0.5) * 0.8]);

  const cam = camRig([
    { t: 0, pos: [-2.5, 3.4, 15.5], look: [0, 1.6, 0] },
    { t: 0.2, pos: [0, 3.4, 16.2], look: [0, 1.7, 0], d: 3 },
    { t: c("change", 9) - 0.5, pos: [0, 7.6, 18.6], look: [0, 1.0, 1.3], d: 2.4 },
    { t: c("tray", 15) - 0.4, pos: [0, 5.8, 13.5], look: [0, 0.8, 2.8], d: 2.4 },
    { t: c("arjun", 22) - 0.4, pos: [3.6, 3.0, 12.5], look: [4.2, 1.6, 0], d: 2.2 },
    { t: c("idea", 27) - 0.4, pos: [0, 3.0, 19.5], look: [0, 1.5, 0], d: 3 },
  ]);

  function frame(t) {
    const cm = cam(t); W.look(cm.pos, cm.look, t); brow(t, DUR);
    W.mood({ sun: 0.08, aperture: 0.0005, bloom: 0.5 });
    bd.set(t, { cloudFade: 0.85 }); flags.set(t);

    // phases: the glued row; a whole new row is laid in front of it; both clear for the tray; the row returns for the idea
    const clearK = ramp(t, c("tray", 15) - 0.6, 0.6), back = ramp(t, c("arjun", 22) - 0.8, 0.8, E.out), dim = win(t, c("change", 9) + 0.6, c("tray", 15) - 0.6, 0.4);
    const origFade = Math.max(1 - clearK, back);
    const tug = bump(t, c("cant", 5), 1.1) + bump(t, c("move", 24), 1.0);
    const shake = Math.sin(t * 46) * 0.05 * tug;
    const read = (i) => bump(t, c("read", 3) + i * 0.12, 0.5);
    const TG = 8;
    row.set(t, {
      fade: origFade, tileFade: lerp(1, 0.55, dim),
      rz: D.cells.map((_, i) => (i === TG ? shake : 0)), lift: D.cells.map((_, i) => (i === TG ? 0.06 * tug : 0)),
      ring: D.cells.map((_, i) => (i === TG && tug > 0.05 ? P.error : t > c("change", 9) ? P.amber : P.teal)), ringK: D.cells.map((_, i) => Math.max(0.8 * read(i), i === TG ? 0.9 * tug : 0, 0.8 * bump(t, c("change", 9) + 0.75 + i * 0.22, 0.5))),
      idxOp: ramp(t, c("idea", 27) + 0.6, 0.6) * back,
    });
    glue.forEach((m, i) => { m.position.set(X(i), 0.63, 0.18); m.visible = origFade > 0.05; });
    glueMat.color.setRGB(1.4 + 1.2 * bump(t, c("glued", 1), 0.8), 0.95 + 0.6 * bump(t, c("glued", 1), 0.8), 0.35);
    pin(W, gluedPill, [X(TG), 2.55, 0.3], win(t, c("cant", 5), c("change", 9) - 0.2, 0.3) + win(t, c("move", 24), c("idea", 27) - 0.2, 0.3), { refDist: 13 });

    // the whole new row, copied tile by tile from the row above; the changed letter is coral
    const copyK = NEW.map((_, i) => ramp(t, c("change", 9) + 0.9 + i * 0.22, 0.5, E.outBack));
    row2.set(t, {
      fade: ramp(t, c("change", 9) + 0.6, 0.4) * (1 - clearK), tileFade: copyK, scale: copyK.map((k) => lerp(0.2, 1, k)),
      ring: P.coral, ringK: NEW.map((_, i) => (i === 5 ? copyK[i] : 0)), color: NEW.map((_, i) => (i === 5 ? P.coralInk : undefined)), idxOp: 0,
    });
    pin(W, newL, [0, 0.12, 4.0], win(t, c("change", 9) + 2.6, c("tray", 15) - 0.6, 0.3), { refDist: 12 });

    // the tray: tiles drop in loose, then slide into a row and are glued once
    const trayK = win(t, c("tray", 15) - 0.3, c("arjun", 22) - 0.8, 0.5);
    tr.set({ x: 0, y: 0, z: 2.8, w: 8.6, d: 2.4, fade: trayK });
    const line = ramp(t, c("once", 19) - 0.4, 0.8, E.inOut), flash = bump(t, c("once", 19) + 0.4, 0.6);
    loose.forEach((tl, i) => {
      const k = ramp(t, c("tray", 15) + 0.2 + i * 0.2, 0.5, E.outBack);
      const sx = sc[i][0] * 6.4, sz = 2.8 + sc[i][1] * 1.2, lx = (i - 3) * 1.12;
      tl.set({ x: lerp(sx, lx, line), y: 0.08 + (1 - k) * 3, z: lerp(sz, 2.8, line), rz: lerp(sc[i][2], 0, line), fade: k * trayK, ring: P.amber, ringK: flash, refDist: 12 });
    });
    pin(W, onceL, [0, 1.5, 3.6], win(t, c("once", 19) + 0.3, c("arjun", 22) - 0.8, 0.3), { refDist: 12 });

    // Arjun tries to move a tile
    const ak = ramp(t, c("cant", 5) - 1.0, 0.8, E.out) * (1 - win(t, c("change", 9), c("arjun", 22) - 1.2, 0.4));
    A.set({ x: X(8) + 2.1, z: 0.7, scale: 2.0, face: -1, fade: ak, glow: 0.2, hop: 0.08 * tug, nameOp: win(t, c("arjun", 22) - 0.4, c("idea", 27), 0.4) });

    // the click: three short lines
    const L = [
      ["l1", `A string is an <b style="color:${P.coralInk}">array of characters</b>`],
      ["l2", `Every array trick works on text`],
      ["l3", `Twist: you can't edit it in place`],
    ];
    L.forEach(([k, html], i) => {
      text(lines[i], `<div style="background:${isDark(W) ? "rgba(27,26,24,.92)" : "rgba(255,255,255,.94)"};border-radius:16px;padding:10px 30px;font-size:${i === 0 ? 60 : 50}px;font-weight:${i === 0 ? 700 : 600};color:${P.ink};box-shadow:0 12px 36px rgba(0,0,0,.18)">${html}</div>`);
      hud(lines[i], 960, 120 + i * (i === 0 ? 0 : 1) * 100 + (i > 0 ? 20 : 0), win(t, c(k), 1e9, 0.45), { ax: -50, ay: 0, scale: lerp(0.94, 1, ramp(t, c(k), 0.5, E.out)) });
    });
  }
  return { W, frame };
}
